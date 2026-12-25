// R&D screen: the tech tree as branch columns with prerequisite links, project states, staged vaccine trials,
// and the manufacturing / allocation controls.
import { h, T, t, icon, fmtNum, fmtPct, fmtCompact, funds, costChips, reasonText, Bar, sig } from './util.js';
import { svg } from '../kit/dom.js';
import { Modal } from '../kit/overlay.js';
import { uiSound } from '../kit/sound.js';

const BRANCH_ORDER = ['dx', 'ops', 'tx', 'vx', 'mfg', 'log'];
const BRANCH_ICON = { dx: 'microscope', ops: 'radar', tx: 'pill', vx: 'syringe', mfg: 'box', log: 'truck' };

export function TechPanel(ctx) {
  const { game, sim } = ctx;
  let selected = null; let graphSig = ''; const nodes = new Map();
  const wires = svg('svg', { class: 'tech-wires', 'aria-hidden': 'true' });
  const cols = h('div', { class: 'tech-cols' });
  const graph = h('div', { class: 'tech-graph' }, wires, cols);
  const detail = h('aside', { class: 'tech-detail', 'aria-live': 'polite' });
  const supply = h('section', { class: 'tech-supply' });
  const head = h('div', { class: 'tech-status' });

  function depth(view, id, seen = new Set()) {
    const tk = view.tech[id]; if (!tk || seen.has(id)) return 0; seen.add(id);
    let d = 0; for (const r of tk.requires || []) if (view.tech[r]) d = Math.max(d, 1 + depth(view, r, seen));
    return d;
  }

  function buildGraph(view) {
    nodes.clear();
    const ids = Object.keys(view.tech);
    const branches = [...new Set([...BRANCH_ORDER, ...ids.map((id) => view.tech[id].branch)])].filter((b) => ids.some((id) => view.tech[id].branch === b));
    cols.replaceChildren(...branches.map((b) => {
      const list = ids.filter((id) => view.tech[id].branch === b).sort((x, y) => depth(view, x) - depth(view, y));
      return h('section', { class: 'tech-col', dataset: { branch: b } }, h('h3', { class: 'tech-col-title' }, icon(BRANCH_ICON[b] || 'flask'), T(`sim.branch.${b}`)), list.map((id) => {
        const tk = view.tech[id];
        const state = h('span', { class: 'tech-state' }); const fill = h('span', { class: 'tech-fill' });
        const stages = tk.stages ? h('span', { class: 'tech-stages', 'aria-hidden': 'true' }, tk.stages.map(() => h('i'))) : null;
        const el = h('button', { type: 'button', class: 'tech-node', dataset: { tech: id, status: tk.status }, 'aria-pressed': 'false', on: { click: () => { uiSound('ui.click'); select(id); } } },
          h('span', { class: 'tech-name' }, T(tk.nameKey)), stages, state, h('span', { class: 'tech-bar' }, fill));
        nodes.set(id, { el, state, fill, stages });
        return el;
      }));
    }));
    requestAnimationFrame(drawWires);
  }

  function drawWires() {
    if (!graph.isConnected) return;
    const view = game.view(); const g = graph.getBoundingClientRect();
    wires.setAttribute('viewBox', `0 0 ${Math.max(1, graph.scrollWidth)} ${Math.max(1, graph.scrollHeight)}`);
    wires.style.width = `${graph.scrollWidth}px`; wires.style.height = `${graph.scrollHeight}px`;
    const paths = [];
    for (const [id, n] of nodes) {
      for (const req of view.tech[id]?.requires || []) {
        const from = nodes.get(req); if (!from) continue;
        const a = from.el.getBoundingClientRect(); const b = n.el.getBoundingClientRect();
        const ox = graph.scrollLeft - g.left; const oy = graph.scrollTop - g.top;
        let d;
        if (Math.abs(a.left - b.left) < 4) { const x = a.left + ox + 10; d = `M${x} ${a.bottom + oy}L${x} ${b.top + oy}`; }
        else { const right = b.left > a.left; const x1 = (right ? a.right : a.left) + ox; const y1 = a.top + a.height / 2 + oy; const x2 = (right ? b.left : b.right) + ox; const y2 = b.top + b.height / 2 + oy; const mx = (x1 + x2) / 2; d = `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`; }
        const done = view.tech[req].status === 'done';
        paths.push(svg('path', { d, class: ['tech-wire', done && 'is-done', (selected === id || selected === req) && 'is-hot'] }));
      }
    }
    wires.replaceChildren(...paths);
  }

  function stateText(tk) {
    if (tk.status === 'active') return `${fmtPct(tk.progress, 0)} · ${t('hud.daysShort', { n: tk.daysLeft ?? 0 })}${tk.stage ? ` · ${t(`sim.stage.${tk.stage}`)}` : ''}`;
    if (tk.status === 'available') return t('hud.tech.available', { cost: funds(tk.cost) });
    if (tk.status === 'locked') return t('hud.tech.locked');
    if (tk.status === 'stalled') return `${t('sim.techst.stalled')} · ${t(`sim.stage.${tk.stage}`)}`;
    return t(`sim.techst.${tk.status}`);
  }

  function drawDetail(view, acts) {
    const tk = selected ? view.tech[selected] : null;
    if (!tk) { detail.replaceChildren(h('div', { class: 'tech-hint' }, icon('flask'), h('p', null, T('hud.tech.pick')))); return; }
    const opt = (id) => acts.find((d) => d.id === id)?.options?.find((o) => o.value === selected);
    const start = opt('rd.start'); const boost = opt('rd.boost'); const cancel = opt('rd.cancel');
    const bar = Bar({ label: T('hud.tech.progress'), tone: tk.status === 'done' ? 'green' : 'cyan' }); bar.set(tk.progress);
    const btn = (o, labelKey, ic, type, variant = 'secondary') => (o ? h('div', { class: 'tech-act' },
      h('button', { type: 'button', class: ['btn', 'btn-sm', `btn-${variant}`], 'aria-disabled': o.available ? undefined : 'true', dataset: { techAct: type },
        on: { click: async () => { if (!o.available) { uiSound('ui.error'); return; } uiSound('ui.click'); await game.perform({ type, tech: selected }, { id: type, nameKey: `sim.action.${type}.name`, cat: 'research' }); update(true); } } }, icon(ic), h('span', { class: 'btn-label' }, T(labelKey))),
      o.available ? h('span', { class: 'act-cost' }, costChips(o.cost, { showFree: false })) : h('span', { class: 'act-why' }, reasonText(o.reason))) : null);
    const startLabel = tk.status === 'stalled' ? 'hud.tech.resume' : tk.status === 'failed' ? 'hud.tech.retry' : tk.status === 'done' ? 'hud.tech.again' : 'hud.tech.start';
    detail.replaceChildren(
      h('header', { class: 'tech-d-head' }, h('div', { class: 'kicker' }, T(`sim.branch.${tk.branch}`)), h('h3', null, T(tk.nameKey)), h('span', { class: 'tag', dataset: { status: tk.status } }, tk.status === 'available' ? T('hud.tech.ready') : tk.status === 'locked' ? T('hud.tech.locked') : T(`sim.techst.${tk.status}`))),
      h('p', { class: 'tech-desc' }, T(tk.descKey)),
      tk.stages ? h('ol', { class: 'tech-trial' }, tk.stages.map((s, i) => h('li', { dataset: { state: tk.status === 'done' || i < tk.stageIndex ? 'done' : i === tk.stageIndex ? (tk.status === 'failed' ? 'failed' : tk.status === 'active' ? 'run' : tk.status === 'stalled' ? 'stalled' : 'next') : 'next' } }, h('i'), h('span', null, T(`sim.stage.${s}`))))) : null,
      tk.status === 'active' ? h('div', { class: 'tech-prog' }, bar, h('span', { class: 'num' }, `${fmtPct(tk.progress, 0)} · ${t('hud.tech.daysLeft', { n: tk.daysLeft ?? 0 })}`), tk.boosted ? h('span', { class: 'tag tag-good' }, T('hud.tech.boosted')) : null) : null,
      h('div', { class: 'kvs' },
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.cost')), h('b', { class: 'num' }, funds(tk.totalCost))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.time')), h('b', { class: 'num' }, t('hud.sit.days', { n: fmtNum(tk.days) }))),
        tk.requires?.length ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.requires')), h('span', { class: 'tech-reqs' }, tk.requires.map((r) => h('button', { type: 'button', class: ['chip', 'chip-btn', view.tech[r]?.status === 'done' && 'chip-done'], on: { click: () => select(r) } }, view.tech[r]?.status === 'done' ? icon('check') : null, T(view.tech[r]?.nameKey || `sim.tech.${r}.name`))))) : null,
        tk.status === 'locked' && tk.reason ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.blocked')), h('span', { class: 'act-why' }, T(tk.reason))) : null),
      h('div', { class: 'tech-acts' }, tk.status !== 'active' ? btn(start, startLabel, 'play', 'rd.start', 'primary') : null, tk.status === 'active' ? btn(boost, 'hud.tech.boost', 'fast', 'rd.boost', 'primary') : null, tk.status === 'active' || tk.status === 'stalled' ? btn(cancel, 'hud.tech.cancel', 'close', 'rd.cancel', 'ghost') : null));
  }

  function drawSupply(view, acts) {
    const vx = view.global.vaccine; const tx = view.global.therapeutic; const pol = acts.find((d) => d.id === 'vax.policy');
    const s = sig(vx.ready, vx.policy, vx.dosesPerDay, vx.stock, Math.round(vx.coverage * 1000), vx.efficacy, vx.coldChain, vx.escape, tx.ready, pol?.options?.map((o) => `${o.available}${o.cooldown || ''}`).join());
    if (s === supply.__s) return; supply.__s = s;
    const cov = Bar({ label: T('hud.ctx.vax'), tone: 'green' }); cov.set(vx.coverage);
    supply.replaceChildren(h('h3', { class: 'ctx-h' }, T('hud.tech.supply')),
      h('div', { class: 'kvs kvs-2' },
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.vaccine')), h('b', { class: vx.ready ? 'is-green' : '' }, vx.ready ? t('hud.tech.vaxReady', { ve: fmtPct(vx.efficacy, 0) }) : t('hud.ctx.vaccineOff'))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.rate')), h('b', { class: 'num' }, fmtCompact(vx.dosesPerDay, 1))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.stock')), h('b', { class: 'num' }, fmtCompact(vx.stock, 1))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.cold')), h('b', { class: 'num' }, fmtPct(vx.coldChain, 0))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.tech.escape')), h('b', { class: ['num', vx.escape > 0.2 && 'is-amber'] }, fmtPct(vx.escape, 0))),
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.ctx.therapeutic')), h('b', { class: tx.ready ? 'is-green' : '' }, tx.ready ? t('hud.ctx.txOn', { n: fmtPct(tx.mortalityReduction, 0) }) : t('hud.ctx.txOff')))),
      h('div', { class: 'mrow' }, h('span', { class: 'mrow-k' }, T('hud.ctx.vax')), cov, h('span', { class: 'mrow-v num' }, fmtPct(vx.coverage, 1))),
      pol ? h('div', { class: 'tech-policy' }, h('h4', null, T(pol.nameKey)), h('div', { class: 'policy-opts', role: 'radiogroup', 'aria-label': T(pol.nameKey) }, pol.options.map((o) => {
        const on = vx.policy === o.value && !!view.flags[`policy_${o.value}`];
        return h('button', { type: 'button', role: 'radio', class: ['policy-opt', on && 'is-on', !o.available && !on && 'is-off'], 'aria-checked': String(on), title: T(`sim.vaxpol.${o.value}.desc`), dataset: { policy: o.value },
          on: { click: async () => { if (on) return; if (!o.available) { uiSound('ui.error'); game.notify({ tone: 'warning', title: T(pol.nameKey), message: reasonText(o.reason, o.cooldown) }); return; } uiSound('ui.click'); await game.perform({ type: 'vax.policy', policy: o.value }, pol); update(true); } } },
        h('b', null, T(o.labelKey)), h('span', null, T(`sim.vaxpol.${o.value}.desc`)));
      }))) : null);
  }

  function select(id) { selected = id; for (const [k, n] of nodes) n.el.setAttribute('aria-pressed', String(k === id)); update(true); drawWires(); }

  function update(force = false) {
    const view = game.view();
    const gs = sig(Object.keys(view.tech).join());
    if (gs !== graphSig) { graphSig = gs; buildGraph(view); }
    for (const [id, n] of nodes) {
      const tk = view.tech[id]; if (!tk) continue;
      if (n.el.dataset.status !== tk.status) n.el.dataset.status = tk.status;
      const s = stateText(tk); if (n.state.__s !== s) { n.state.__s = s; n.state.textContent = s; }
      const p = Math.round(tk.progress * 100); if (n.__p !== p) { n.__p = p; n.fill.style.transform = `scaleX(${p / 100})`; }
      if (n.stages) [...n.stages.children].forEach((el, i) => { const st = tk.status === 'done' || i < tk.stageIndex ? 'done' : i === tk.stageIndex && tk.status !== 'available' && tk.status !== 'locked' ? tk.status : ''; if (el.dataset.state !== st) el.dataset.state = st; });
    }
    const r = view.resources;
    const hs = sig(r.researchActive, r.researchSlots, Math.round(r.funds));
    if (hs !== head.__s) { head.__s = hs; head.replaceChildren(h('span', { class: 'chip' }, icon('flask'), t('hud.tech.slots', { active: r.researchActive, slots: r.researchSlots })), h('span', { class: 'chip chip-funds' }, icon('coins'), funds(r.funds))); }
    const acts = sim.listActions(game.state, game.world, { kind: 'global' });
    const ds = sig(selected, selected ? JSON.stringify(view.tech[selected]) : '', Math.round(r.funds), r.researchActive);
    if (force || ds !== detail.__s) { detail.__s = ds; drawDetail(view, acts); }
    drawSupply(view, acts);
  }

  const body = h('div', { class: 'tech', dataset: { hud: 'tech' } }, h('div', { class: 'tech-main' }, head, graph), h('div', { class: 'tech-side' }, detail, supply));
  const onResize = () => drawWires();
  const off = ctx.app.bus.on('ui:resize', onResize);
  const modal = Modal({ title: T('hud.panel.tech'), kicker: T('hud.tech.kicker'), size: 'xl', class: 'modal-hud modal-tech', body, onClose: () => { off(); nodes.clear(); } });
  update(true);
  // open on the most useful node: something running, else the first startable project
  const v0 = game.view(); const first = Object.keys(v0.tech).find((id) => v0.tech[id].status === 'active') || Object.keys(v0.tech).find((id) => v0.tech[id].status === 'stalled') || Object.keys(v0.tech).find((id) => v0.tech[id].status === 'available');
  if (first) select(first);
  return { modal, update, select };
}

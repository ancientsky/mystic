// HUD of 「幽靈疫情」: the Two Curves, the Integrity Board, incident cards with an hour countdown, the statement composer,
// generic message skins and the lever desk. Every lever goes through story.cyber.useLever (→ runner.useLever).
// Only assessed states are drawn; numbers that arrive through a system not assessed as trusted are dimmed and
// dot-underlined (class `untrusted`).
import { h, T, t, icon, txt, cls, data, setKids, getLang, fmtNum } from '../hud/util.js';
import { Button, Segmented, Slider, Toggle } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';
import { loc, locNow } from '../../campaign/loc.js';
import { card, paragraphs } from './present.js';
import { redraw } from './board.js';

const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/* ------------------------------------------------------------------ message skins (no platform marks) */
/** Skin('chat'|'post'|'fax'|'alert', { from?, meta?, body }) → element. `body`: text / tri-lingual object / Node. */
export function Skin(kind, { from, meta, body, tone } = {}) {
  const inner = body instanceof Node ? body : paragraphs(body, 'skin-text');
  const head = from || meta ? h('header', { class: 'skin-head' }, kind === 'post' ? h('span', { class: 'skin-avatar', 'aria-hidden': 'true' }) : kind === 'alert' ? icon('warning') : kind === 'fax' ? icon('newspaper') : null,
    from ? h('b', { class: 'skin-from' }, from) : null, meta ? h('span', { class: 'skin-meta num' }, meta) : null) : null;
  return h('div', { class: ['skin', `skin-${kind}`], dataset: { skin: kind, tone: tone || '' } }, head, inner,
    kind === 'post' ? h('footer', { class: 'skin-foot', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) : null);
}

/* ------------------------------------------------------------------ Two Curves */
function paint(canvas, series, { color, fill = false, dashed = null, dots = false, max = null }) {
  const dpr = Math.min(2, window.devicePixelRatio || 1); const w = canvas.clientWidth || 280; const hgt = canvas.clientHeight || 44;
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr); }
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, hgt);
  g.strokeStyle = 'rgba(140,170,200,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, hgt - 0.5); g.lineTo(w, hgt - 0.5); g.stroke();
  const n = series.length; if (!n) return;
  const top = Math.max(1e-9, max ?? Math.max(...series)); const x = (i) => (n === 1 ? w - 2 : 2 + (i / (n - 1)) * (w - 4)); const y = (v) => hgt - 3 - (Math.max(0, v) / top) * (hgt - 8);
  if (dots) { g.fillStyle = color; let prev = -1; series.forEach((v, i) => { if (v !== prev) { g.beginPath(); g.arc(x(i), y(v), 2.1, 0, 6.3); g.fill(); prev = v; } }); return; }
  if (fill) { g.beginPath(); g.moveTo(x(0), hgt); series.forEach((v, i) => g.lineTo(x(i), y(v))); g.lineTo(x(n - 1), hgt); g.closePath(); g.globalAlpha = 0.22; g.fillStyle = color; g.fill(); g.globalAlpha = 1; }
  g.strokeStyle = color; g.lineWidth = 1.6; g.lineJoin = 'round';
  for (let i = 1; i < n; i++) { g.setLineDash(dashed?.[i] ? [2, 3] : []); g.beginPath(); g.moveTo(x(i - 1), y(series[i - 1])); g.lineTo(x(i), y(series[i])); g.stroke(); }
  g.setLineDash([]);
}
/** Lag (days) at which daily increases in `b` best match daily increases in `a` (0..8), or null without enough signal. */
export function lagOf(a, b) {
  const d = (s) => s.slice(1).map((v, i) => Math.max(0, v - s[i]));
  const x = d(a); const y = d(b);
  if (x.length < 5 || !x.some((v) => v > 0) || !y.some((v) => v > 0)) return null;
  let best = null; let bestR = 0.35;
  for (let lag = 0; lag <= 8 && lag < x.length - 3; lag++) {
    const n = x.length - lag; let sx = 0; let sy = 0;
    for (let i = 0; i < n; i++) { sx += x[i]; sy += y[i + lag]; }
    const mx = sx / n; const my = sy / n; let c = 0; let vx = 0; let vy = 0;
    for (let i = 0; i < n; i++) { c += (x[i] - mx) * (y[i + lag] - my); vx += (x[i] - mx) ** 2; vy += (y[i + lag] - my) ** 2; }
    const r = vx > 0 && vy > 0 ? c / Math.sqrt(vx * vy) : 0;
    if (r > bestR + 0.04) { bestR = r; best = lag; }
  }
  return best;
}

export function TwoCurves(story, ctx) {
  const C = story.cyber;
  const row = (id, labelKey) => { const value = h('b', { class: 'tc-value num' }); const canvas = h('canvas', { class: 'tc-canvas', 'aria-hidden': 'true' }); return { el: h('div', { class: 'tc-row', dataset: { row: id } }, h('div', { class: 'tc-head' }, h('span', { class: 'tc-k' }, T(labelKey)), value), canvas), value, canvas }; };
  const belief = row('belief', 'campaign.curves.belief'); const reported = row('reported', 'campaign.curves.reported'); const hand = row('hand', 'campaign.curves.hand');
  const lag = h('p', { class: 'tc-lag' });
  const el = h('section', { class: 'tcurves panel', dataset: { campaign: 'two-curves', hud: 'two-curves' }, 'aria-label': T('campaign.curves.title') },
    h('header', { class: 'tc-title' }, h('span', { class: 'kicker' }, T('campaign.curves.title')), h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('campaign.integrity.title'), title: T('campaign.integrity.title'), on: { click: () => { uiSound('ui.click'); ctx.hud.openPanel('integrity'); } } }, icon('shield'))),
    belief.el, reported.el, hand.el, lag);
  let sig = '';
  function update() {
    const c = C.curves(); const hist = c.history;
    const s = `${getLang()}|${hist.length}|${c.narrative?.belief}|${c.hand}|${c.evidence}|${c.untrusted}`;
    if (s === sig) return; sig = s;
    const b = hist.map((r) => r.b || 0); const r = hist.map((x) => x.r || 0); const hv = hist.map((x) => x.h || 0);
    const now = c.narrative?.belief ?? b[b.length - 1] ?? 0; const peak = Math.max(c.narrative?.peak ?? 0, ...b, 0);
    txt(belief.value, t('campaign.curves.beliefNow', { n: Math.round(now * 100), peak: Math.round(peak * 100) }));
    const rep = r[r.length - 1] || 0;
    txt(reported.value, c.untrusted ? t('campaign.curves.reportedDoubt', { n: fmtNum(rep) }) : fmtNum(rep));
    cls(reported.value, 'untrusted', c.untrusted); reported.value.title = c.untrusted ? t('campaign.untrusted.tip', { sys: locNow(C.sysName('nndss')) }) : '';
    txt(hand.value, t('campaign.curves.handNow', { n: c.hand, total: c.evidence }));
    paint(belief.canvas, b, { color: css('--amber', '#ffb347'), fill: true, max: Math.max(0.2, peak) });
    paint(reported.canvas, r, { color: css('--cyan', '#4fd8ff'), dashed: hist.map((x) => !!x.u) });
    paint(hand.canvas, hv, { color: '#e8f1f8', dots: true, max: Math.max(4, c.evidence) });
    const l = lagOf(b, r);
    data(lag, 'warn', l === 0 ? '1' : null);
    setKids(lag, l === 0 ? icon('warning') : icon('clock'), h('span', null, l === null ? t('campaign.curves.lagNone') : l === 0 ? t('campaign.curves.lagZero') : t('campaign.curves.lag', { n: l })));
    cls(document.documentElement, 'feeds-doubt', c.untrusted);
  }
  const off = story.onChange(update);
  update();
  return { el, update, destroy() { off?.(); document.documentElement.classList.remove('feeds-doubt'); } };
}

/* ------------------------------------------------------------------ Integrity Board */
const STATE_ICON = { unknown: 'help', trusted: 'check', degraded: 'warning', compromised: 'close' };
const reasonKey = (r) => (['cooldown', 'staff', 'funds', 'pc', 'commit'].includes(r) ? `campaign.reason.${r}` : 'campaign.reason.generic');

export function IntegrityPanel(story, ctx) {
  const C = story.cyber; const el = h('div', { class: 'integ', dataset: { campaign: 'integrity' } });
  let sig = ''; let destroyed = false;
  const fail = (r) => { if (r && !r.ok) ctx.app.ui.toasts.show({ tone: 'warn', title: T(reasonKey(r.reason)), timeout: 4200 }); };
  function build() {
    const rows = C.integrity(); const fog = C.fog(); const m = C.meters();
    setKids(el,
      h('header', { class: 'integ-head' },
        h('div', { class: 'integ-fog', dataset: { tone: fog > 60 ? 'red' : fog > 35 ? 'amber' : 'cyan' } }, h('span', null, T('campaign.meter.fog')), h('span', { class: 'eb-bar', 'aria-hidden': 'true' }, Array.from({ length: 10 }, (_, i) => h('i', { class: i < Math.round(fog / 10) ? 'is-on' : '' }))), h('b', { class: 'num' }, String(fog))),
        h('p', { class: 'integ-note' }, T('campaign.integrity.note')),
        h('div', { class: 'integ-res' }, h('span', null, icon('users'), h('span', null, T('campaign.ledger.staffN', { n: Math.round(m.staff) }))), h('span', null, icon('clock'), h('span', null, T('campaign.ledger.hoursN', { n: Math.round(m.hours) }))))),
      h('div', { class: 'integ-table', role: 'table', 'aria-label': T('campaign.integrity.title') }, rows.map((e) => {
        const state = e.offline ? 'paper' : e.assessed;
        return h('div', { class: ['integ-row', e.assumed && 'is-assumed'], role: 'row', dataset: { sys: e.id, state } },
          h('div', { class: 'integ-name', role: 'cell' }, h('b', null, loc(e.name)), e.carries ? h('span', null, loc(e.carries)) : null),
          h('div', { class: 'integ-state', role: 'cell' }, icon(e.offline ? 'newspaper' : STATE_ICON[e.assessed] || 'help'), h('span', null, T(e.offline ? 'campaign.integrity.state.paper' : e.assumed && e.assessed === 'trusted' ? 'campaign.integrity.state.assumed' : `campaign.integrity.state.${e.assessed}`))),
          h('div', { class: ['integ-age num', e.stale !== null && e.stale <= 0 && 'is-stale'], role: 'cell' }, e.age == null ? '—' : e.stale !== null && e.stale <= 0 ? T('campaign.integrity.stale', { n: e.age }) : e.stale !== null ? T('campaign.integrity.ageLeft', { n: e.age, left: e.stale }) : T('campaign.integrity.age', { n: e.age })),
          h('div', { class: 'integ-acts', role: 'cell' },
            e.levers.map((l) => { const b = Button({ label: T(() => `${locNow(l.name)} · ${t('campaign.hoursN', { n: l.hours })}`), size: 'sm', variant: 'secondary', disabled: !l.ok, title: l.ok ? undefined : T(reasonKey(l.reason)), onClick: () => { fail(C.useLever(l.id, e.id)); update(true); }, attrs: { 'data-fk': `v:${e.id}:${l.id}`, 'data-campaign-action': `verify-${e.id}` } }); return b; }),
            e.assessed === 'compromised' && !e.offline ? Button({ label: T('campaign.integrity.contain'), size: 'sm', variant: 'danger', icon: 'quarantine', onClick: () => { fail(C.contain(e.id)); update(true); }, attrs: { 'data-fk': `c:${e.id}` } }) : null,
            e.assessed === 'degraded' || e.offline ? Button({ label: T('campaign.integrity.restore'), size: 'sm', variant: 'secondary', icon: 'refresh', onClick: () => { fail(C.restore(e.id)); update(true); }, attrs: { 'data-fk': `r:${e.id}` } }) : null));
      })));
  }
  function update(force) {
    if (destroyed) return;
    const s = `${getLang()}|${JSON.stringify(C.integrity().map((e) => [e.assessed, e.age, e.assumed, e.offline, e.levers.map((l) => l.ok)]))}|${C.fog()}|${Math.round(C.meters().staff)}`;
    if (!force && s === sig) return; sig = s;
    redraw(el, build);
  }
  const off = story.onChange(() => update(false));
  update(true);
  return { el, update: () => update(false), destroy() { destroyed = true; off?.(); } };
}

/* ------------------------------------------------------------------ incidents */
const leftText = (hours) => { const m = Math.max(0, Math.round(hours * 60)); return t('campaign.incident.left', { h: Math.floor(m / 60), m: String(m % 60).padStart(2, '0') }); };

/** Blocking alert when an incident opens (or when its card is opened again). Resolves 'desk' | 'later'. */
export function incidentAlert(app, story, id) {
  const inc = story.cyber.incidents().find((i) => i.id === id); if (!inc) return Promise.resolve(null);
  const stamp = story.cyber.stampOf(inc.startHour);
  uiSound('phone.buzz');
  return card(app, {
    kicker: T('campaign.incident.kicker'), title: loc(inc.name), size: 'lg', skin: 'incident', dismissible: true,
    body: [
      Skin('alert', { from: t('campaign.incident.box', { n: Math.round(inc.deadlineHour - inc.startHour) }), meta: `${t('campaign.dayN', { n: stamp.day })} · ${stamp.text}`, body: h('p', null, inc.open ? leftText(inc.left) : T(`campaign.incident.${inc.outcome}`)), tone: inc.open ? 'warn' : inc.outcome === 'resolved' ? 'good' : 'bad' }),
      Skin('fax', { from: t('campaign.incident.sitrep'), body: inc.sitrep }),
      h('p', { class: 'inc-dilemma' }, loc(inc.dilemma)),
      h('div', { class: 'inc-meta' },
        h('div', null, h('span', { class: 'kicker' }, T('campaign.incident.systems')), h('ul', null, inc.systems.map((s) => h('li', null, loc(story.cyber.sysName(s)))))),
        h('div', null, h('span', { class: 'kicker' }, T('campaign.incident.need', { n: inc.need })), h('ul', null, inc.levers.map((l) => h('li', { class: l.used ? 'is-used' : '' }, l.used ? icon('check') : null, h('span', null, loc(l.name))))))),
    ],
    actions: inc.open ? [{ id: 'later', labelKey: 'campaign.incident.later' }, { id: 'desk', labelKey: 'campaign.incident.respond', primary: true, icon: 'target' }] : [{ id: 'later', labelKey: 'campaign.continue', primary: true }],
  });
}

export function IncidentStack(story, ctx) {
  const el = h('div', { class: 'incs', dataset: { campaign: 'incidents', hud: 'incidents' }, role: 'region', 'aria-label': T('campaign.incident.kicker') });
  let sig = ''; const parts = new Map(); let busy = false;
  function build(list) {
    parts.clear();
    setKids(el, list.slice(0, 3).map((i) => {
      const left = h('b', { class: 'inc-left num' }); const fill = h('i');
      parts.set(i.id, { left, fill, span: i.deadlineHour - i.startHour });
      return h('article', { class: 'inc panel', dataset: { incident: i.id } },
        h('header', null, icon('warning'), h('h3', null, loc(i.name))),
        h('div', { class: 'inc-clock' }, left, h('span', { class: 'inc-pips', 'aria-label': T('campaign.incident.progress', { used: i.used.length, need: i.need }) }, Array.from({ length: i.need }, (_, k) => h('i', { class: k < i.used.length ? 'is-on' : '' })))),
        h('span', { class: 'inc-bar', 'aria-hidden': 'true' }, fill),
        h('div', { class: 'inc-btns' },
          Button({ label: T('campaign.incident.details'), size: 'sm', variant: 'ghost', onClick: async () => { if (busy) return; busy = true; try { const p = await incidentAlert(ctx.app, story, i.id); if (p === 'desk') ctx.hud.openPanel('levers'); } finally { busy = false; } }, attrs: { 'data-campaign-action': 'incident-details' } }),
          Button({ label: T('campaign.incident.respond'), size: 'sm', variant: 'primary', icon: 'target', onClick: () => ctx.hud.openPanel('levers'), attrs: { 'data-campaign-action': 'incident-respond' } })));
    }), list.length > 3 ? h('p', { class: 'inc-more' }, T('campaign.incident.more', { n: list.length - 3 })) : null);
  }
  function tick() {
    const list = story.cyber.incidents().filter((i) => i.open);
    const s = `${getLang()}|${list.map((i) => `${i.id}:${i.used.length}`).join(',')}`;
    if (s !== sig) { sig = s; build(list); }
    for (const i of list) { const p = parts.get(i.id); if (!p) continue; txt(p.left, leftText(i.left)); const f = Math.min(1, Math.max(0, i.left / p.span)); p.fill.style.transform = `scaleX(${f.toFixed(3)})`; data(p.left, 'tone', f < 0.25 ? 'red' : f < 0.5 ? 'amber' : null); }
  }
  const off = story.onChange(tick); const timer = setInterval(tick, 500);
  tick();
  return { el, update: tick, destroy() { off?.(); clearInterval(timer); } };
}

/* ------------------------------------------------------------------ lever desk */
const CATS = ['verify', 'operate', 'platform', 'speak', 'heavy'];
const costLine = (c) => [c.hours ? t('campaign.hoursN', { n: c.hours }) : '', c.staff ? t('campaign.cost.staff', { n: c.staff }) : '', c.funds ? t('campaign.cost.funds', { n: c.funds }) : '', c.pc ? t('campaign.cost.pc', { n: c.pc }) : ''].filter(Boolean).join(' · ');

export function LeverDesk(story, ctx) {
  const C = story.cyber; const el = h('div', { class: 'levers', dataset: { campaign: 'levers' } });
  let cat = 'verify'; let sig = ''; let destroyed = false; const target = {};
  const fail = (r) => { if (r && !r.ok) ctx.app.ui.toasts.show({ tone: 'warn', title: T(reasonKey(r.reason)), timeout: 4200 }); };
  function build() {
    const all = C.levers(); const m = C.meters(); const open = C.incidents().filter((i) => i.open);
    const wanted = new Set(open.flatMap((i) => i.levers.filter((l) => !l.used).map((l) => l.id)));
    const hot = new Set(open.flatMap((i) => i.systems));
    const list = all.filter((l) => l.cat === cat);
    setKids(el,
      h('header', { class: 'lv-head' },
        Segmented({ label: T('campaign.levers.title'), options: CATS.map((c) => ({ value: c, label: T(`campaign.levers.cat.${c}`) })), value: cat, onChange: (v) => { cat = v; update(true); } }).el,
        h('div', { class: 'lv-res' }, h('span', null, icon('users'), h('span', { class: 'num' }, T('campaign.ledger.staffN', { n: Math.round(m.staff) }))), h('span', null, icon('coins'), h('span', { class: 'num' }, T('campaign.ledger.fundsN', { n: Math.round(m.funds) }))), h('span', null, icon('scales'), h('span', { class: 'num' }, T('campaign.ledger.pcN', { n: Math.round(m.pc) }))))),
      h('div', { class: 'lv-list', dataset: { keepScroll: 'lv' } }, list.map((l) => {
        let select = null;
        if (l.systems?.length) {
          if (!target[l.id] || !l.systems.includes(target[l.id])) target[l.id] = l.systems.find((s) => hot.has(s)) || l.systems[0];
          select = h('select', { class: 'scope-select lv-target', 'aria-label': T('campaign.levers.target'), dataset: { fk: `t:${l.id}` }, on: { change: (ev) => { target[l.id] = ev.target.value; } } }, l.systems.map((s) => h('option', { value: s }, locNow(C.sysName(s)))));
          select.value = target[l.id];
        }
        return h('article', { class: ['lv', !l.ok && 'is-off', wanted.has(l.id) && 'is-wanted'], dataset: { lever: l.id } },
          h('div', { class: 'lv-text' }, h('h4', null, loc(l.name), wanted.has(l.id) ? h('span', { class: 'lv-flag' }, T('campaign.levers.wanted')) : null), h('p', null, loc(l.desc)), h('span', { class: 'lv-cost num' }, costLine(l.cost) || t('campaign.cost.free'))),
          h('div', { class: 'lv-go' }, select, l.ok ? null : h('span', { class: 'lv-why' }, T(reasonKey(l.reason))),
            Button({ label: T(l.statement ? 'campaign.levers.say' : 'campaign.levers.order'), size: 'sm', variant: l.cat === 'heavy' ? 'danger' : 'primary', disabled: !l.ok, onClick: async () => {
              if (l.cat === 'heavy' || l.statement) { const ok = await ctx.app.ui.confirm({ title: T(() => locNow(l.name)), message: T('campaign.levers.confirm'), confirmLabel: T('campaign.levers.order'), danger: l.cat === 'heavy' }); if (!ok || destroyed) return; }
              fail(C.useLever(l.id, select ? target[l.id] : undefined)); update(true);
            }, attrs: { 'data-fk': `go:${l.id}`, 'data-campaign-action': `lever-${l.id}` } })));
      })));
  }
  function update(force) {
    if (destroyed) return;
    const m = C.meters();
    const s = `${getLang()}|${cat}|${C.levers().map((l) => (l.ok ? 1 : 0) + (l.reason || '')).join('')}|${Math.round(m.staff)}|${Math.round(m.funds)}|${Math.round(m.pc)}|${C.incidents().filter((i) => i.open).map((i) => i.id + i.used.length).join()}`;
    if (!force && s === sig) return; sig = s;
    redraw(el, build);
  }
  const off = story.onChange(() => update(false));
  update(true);
  return { el, update: () => update(false), destroy() { destroyed = true; off?.(); } };
}

/* ------------------------------------------------------------------ statement composer */
export function StatementComposer(story, ctx) {
  const C = story.cyber; let stance = 'verifying'; let conf = 0.7; let ledger = false; let destroyed = false;
  const preview = h('div', { class: 'st-preview', 'aria-live': 'polite' }); const past = h('div', { class: 'st-past' }); const note = h('p', { class: 'st-note' });
  const slider = Slider({ label: T('campaign.statement.conf'), value: conf, min: 0.5, max: 1, step: 0.05, onInput: (v) => { conf = v; draw(); } });
  const seg = Segmented({ label: T('campaign.statement.stance'), options: C.stances.map((s) => ({ value: s, label: T(`campaign.statement.stance.${s}`) })), value: stance, onChange: (v) => { stance = v; draw(); } });
  const tog = Toggle({ label: T('campaign.statement.ledger'), value: ledger, showLabel: true, onChange: (v) => { ledger = v; draw(); } });
  const go = Button({ label: T('campaign.statement.issue'), variant: 'primary', icon: 'megaphone', onClick: async () => {
    if (stance === 'confirm' || stance === 'deny') { const ok = await ctx.app.ui.confirm({ title: T(`campaign.statement.stance.${stance}`), message: T('campaign.statement.confirm', { n: Math.round(conf * 100) }), confirmLabel: T('campaign.statement.issue'), danger: true }); if (!ok || destroyed) return; }
    const r = C.statement(stance, stance === 'confirm' || stance === 'deny' ? conf : 0.5, ledger);
    if (r.ok) { ctx.hud.toast({ tone: 'info', title: T('campaign.statement.issued'), text: T(`campaign.statement.stance.${stance}`) }); ctx.hud.closePanel('statement'); }
  }, attrs: { 'data-campaign-action': 'statement-issue' } });
  const el = h('div', { class: 'stmt', dataset: { campaign: 'statement' } },
    h('div', { class: 'st-form' },
      h('div', { class: 'st-field' }, h('span', { class: 'kicker' }, T('campaign.statement.stance')), seg),
      h('div', { class: 'st-field st-conf' }, h('span', { class: 'kicker' }, T('campaign.statement.conf')), slider),
      h('div', { class: 'st-field' }, tog, h('p', { class: 'st-hint' }, T('campaign.statement.ledgerHint'))),
      note, h('div', { class: 'st-go' }, go)),
    h('div', { class: 'st-side' }, h('span', { class: 'kicker' }, T('campaign.statement.preview')), preview, h('span', { class: 'kicker' }, T('campaign.statement.past')), past));
  function draw() {
    const sure = stance === 'confirm' || stance === 'deny';
    slider.setDisabled(!sure); cls(slider.el, 'is-off', !sure);
    const hand = C.curves().hand;
    setKids(preview, Skin('post', { from: t('campaign.statement.from'), meta: story.act().clock || t('campaign.dayN', { n: story.act().day }), body: h('div', null,
      h('p', null, T(`campaign.statement.text.${stance}`, { n: Math.round(conf * 100) })),
      ledger ? h('p', { class: 'st-ledger' }, T('campaign.statement.text.ledger', { n: hand })) : null) }));
    txt(note, t(`campaign.statement.note.${stance}`));
    const list = C.statements();
    setKids(past, list.length ? h('ul', null, list.slice(-6).reverse().map((s) => h('li', null, h('span', { class: 'num' }, t('campaign.dayN', { n: s.day })), h('b', null, t(`campaign.statement.stance.${s.stance}`)), s.stance === 'confirm' || s.stance === 'deny' ? h('span', { class: 'num' }, `${Math.round(s.conf * 100)}%`) : null, s.ledger ? icon('book') : null))) : h('p', { class: 'ev-empty' }, T('campaign.statement.none')));
  }
  const off = story.onChange(draw);
  draw();
  return { el, update: draw, destroy() { destroyed = true; off?.(); } };
}

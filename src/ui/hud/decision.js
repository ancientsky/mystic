// Cinematic decision: letterbox, globe turned to the place, speaker and role, typewriter body, choices with their
// hint and price — then the immediate consequences before time moves again.
import { h, T, t, icon, costChips, reasonText, SEV_ICON, SEV_TONE, countryNameCi, dateOf, key, setKids, addKids } from './util.js';
import { insignia } from './insignia.js';
import { Modal } from '../kit/overlay.js';
import { Button } from '../kit/controls.js';
import { Typewriter } from '../kit/display.js';
import { uiSound } from '../kit/sound.js';
import { hasKey, fmtNum } from '../../i18n/index.js';
import { REASONS } from '../../sim/events.js';

const SPEAKER_INSIGNIA = { epi: 'epi', epi_intel: 'epi', lab: 'epi', data: 'epi', medical: 'epi', animal: 'epi', logistics: 'logistics', economy: 'logistics',
  comms: 'comms', digital: 'comms', education: 'comms', diplomat: 'diplomat', legal: 'diplomat', border: 'diplomat', local: 'ops', defense: 'ops', intel: 'ops', ops: 'ops' };
const keyOr = (k, fallback) => (hasKey(k) ? k : fallback);

/**
 * Present one pending decision. `resolve(choiceId)` must apply it and return { ok, reason?, events: LogEntry[] }.
 * Returns a promise that settles when the player has read the outcome and pressed Continue.
 */
export function presentDecision(ctx, d, { resolve, reason = null, index = 1, total = 1 }) {
  const { game, world } = ctx; const view = game.view();
  return new Promise((done) => {
    let chosen = false;
    const speaker = d.speaker || 'command';
    const where = Number.isInteger(d.ci) && world.countries[d.ci] ? countryNameCi(world, d.ci) : null;
    const params = { ...d.params };
    const tw = Typewriter({ text: T(d.bodyKey, params), cps: 58, class: 'dec-body' });
    const choices = h('div', { class: 'dec-choices', role: 'group', 'aria-label': T('hud.dec.choices') });
    const error = h('p', { class: 'dec-error', role: 'alert', hidden: true });
    // a choice that takes a large part of what is left (a quarter of the funds, ten points of political capital)
    // is confirmed by holding it down; a quick click, a number key or Enter arms it and the second one commits
    const res0 = view.resources || {};
    const weighty = (c) => !!c.available && ((c.cost?.funds > 0 && c.cost.funds >= Math.max(1, (res0.funds || 0) * 0.25)) || (c.cost?.pc || 0) >= 10);
    const body = h('div', { class: 'dec', dataset: { hud: 'decision', category: d.category || '' } },
      h('div', { class: 'dec-meta' },
        h('span', { class: 'dec-speaker' }, insignia(SPEAKER_INSIGNIA[speaker] || 'command'), h('span', null, h('b', null, T(keyOr(`hud.speaker.${speaker}`, 'hud.speaker.command'))), h('i', null, T(() => [dateOf(view, d.day), where].filter(Boolean).join(' · '))))),
        d.urgent ? h('span', { class: 'tag tag-urgent' }, icon('warning'), T('hud.dec.urgent')) : null,
        total > 1 ? h('span', { class: 'tag tag-quiet num' }, `${index}/${total}`) : null),
      tw, brief(), choices, error);

    /** Before a choice that matters: what is at stake, what there is to spend, and what pulls against what. */
    function brief() {
      const cat = d.category; if (cat === 'light' || cat === 'fruit' || !(d.major || d.urgent || d.choices.some(weighty))) return null;
      const k = hasKey(`hud.dec.goal.${cat}`) ? cat : 'ops'; const row = (label, value) => h('div', null, h('dt', null, T(label)), h('dd', null, value));
      return h('dl', { class: 'dec-brief', dataset: { hud: 'decision-brief' } }, row('hud.dec.brief.goal', T(`hud.dec.goal.${k}`)),
        row('hud.dec.brief.have', T('hud.dec.brief.haveLine', { funds: fmtNum(Math.round(res0.funds || 0)), pc: fmtNum(Math.round(res0.pc || 0)), n: res0.teamsIdle ?? 0 })), row('hud.dec.brief.tension', T(`hud.dec.tension.${k}`)));
    }
    /** After it: what mattered most? One tap, or none. The review sets it beside what followed. */
    function whyRow() {
      if (!reason || d.category === 'light' || d.category === 'fruit') return null;
      const said = h('p', { class: 'dec-why-said', role: 'status' });
      const chips = REASONS.map((id) => h('button', { type: 'button', class: 'dec-why-chip', 'aria-pressed': 'false', dataset: { why: id }, on: { click: () => { if (!reason(id)) return; uiSound('ui.click'); for (const b of chips) b.setAttribute('aria-pressed', String(b.dataset.why === id)); setKids(said, document.createTextNode(t('hud.dec.why.said'))); } } }, T(`hud.dec.why.${id}`)));
      return h('div', { class: 'dec-why', role: 'group', 'aria-label': T('hud.dec.why.ask') }, h('p', null, T('hud.dec.why.ask')), h('div', null, chips), said);
    }

    function drawChoices() {
      setKids(choices, ...d.choices.map((c, i) => {
        const heavy = weighty(c);
        const btn = h('button', { type: 'button', class: ['dec-choice', !c.available && 'is-off', heavy && 'is-weighty'], 'aria-disabled': c.available ? undefined : 'true', dataset: { choice: c.id, hud: `choice-${i + 1}` } },
          h('span', { class: 'dec-n num' }, String(i + 1)),
          h('span', { class: 'dec-c-main' }, h('b', null, T(c.labelKey, params)), c.hintKey ? h('span', { class: 'dec-hint' }, T(c.hintKey, params)) : null),
          h('span', { class: 'dec-c-side' }, c.available ? [costChips(c.cost, { showFree: false }), share(c), heavy ? h('span', { class: 'dec-chip', dataset: { tone: 'hold' } }, T('hud.dec.hold')) : null] : h('span', { class: 'act-why' }, icon('lock'), reasonText(c.reason))),
          heavy ? h('span', { class: 'dec-hold', 'aria-hidden': 'true' }) : null);
        bindChoice(btn, c, heavy);
        return btn;
      }));
    }

    const share = (c) => { const f = c.cost?.funds > 0 && res0.funds > 0 ? Math.round((c.cost.funds / res0.funds) * 100) : 0; return f >= 10 ? h('span', { class: 'dec-chip', dataset: { tone: f >= 25 ? 'heavy' : '' } }, T('hud.dec.share', { n: Math.min(999, f) })) : null; };
    let armed = null; let holdTimer = 0;
    const disarm = () => { clearTimeout(holdTimer); holdTimer = 0; for (const b of choices.querySelectorAll('.is-holding')) b.classList.remove('is-holding'); };
    function bindChoice(btn, c, heavy) {
      if (!heavy) { btn.addEventListener('click', () => pick(c)); return; }
      const HOLD = 900;
      btn.addEventListener('pointerdown', (ev) => {
        if (chosen || ev.button > 0) return;
        disarm(); btn.classList.add('is-holding');
        holdTimer = setTimeout(() => { holdTimer = 0; btn.dataset.held = '1'; btn.classList.remove('is-holding'); pick(c); }, HOLD);
      });
      for (const type of ['pointerup', 'pointerleave', 'pointercancel']) btn.addEventListener(type, () => { if (holdTimer) disarm(); });
      // click without a completed hold (a tap, Enter, Space, a number key, assistive tech): arm first, commit on the next
      btn.addEventListener('click', () => {
        if (chosen || btn.dataset.held) return;
        if (armed === c.id) { pick(c); return; }
        armed = c.id; tw.skip(); uiSound('ui.click');
        for (const b of choices.querySelectorAll('.is-armed')) b.classList.remove('is-armed');
        btn.classList.add('is-armed'); error.hidden = false; setKids(error, document.createTextNode(t('hud.dec.armed')));
      });
    }

    async function pick(c) {
      if (chosen) return;
      tw.skip();
      if (!c.available) { uiSound('ui.error'); return; }
      chosen = true; disarm(); error.hidden = true; uiSound('decision.choose');
      let res;
      try { res = await resolve(c.id); } catch (e) { res = { ok: false, reason: 'hud.error.generic' }; }
      if (!res?.ok) { chosen = false; error.hidden = false; setKids(error, document.createTextNode(t(res?.reason || 'hud.reason.unavailable'))); return; }
      showOutcome(c, res.events || []);
    }

    function showOutcome(c, events) {
      const lines = events.filter((e) => e.t !== 'decision' && e.t !== 'decisionResult').slice(0, 5);
      const go = Button({ label: T('hud.dec.continue'), variant: 'primary', icon: 'arrowRight', onClick: () => modal.close(), attrs: { 'data-hud': 'decision-continue' } });
      setKids(choices, 
        h('div', { class: 'dec-picked' }, icon('check'), h('div', null, h('span', { class: 'kicker' }, T('hud.dec.youChose')), h('b', null, T(c.labelKey, params))), h('span', { class: 'dec-c-side' }, costChips(c.cost, { showFree: false }))),
        h('div', { class: 'dec-outcome' }, h('span', { class: 'kicker' }, T('hud.dec.outcome')),
          lines.length ? h('ul', null, lines.map((e) => h('li', { dataset: { tone: SEV_TONE[e.s] || 'mute' } }, icon(SEV_ICON[e.s] || 'info'), h('span', null, T(e.k, e.p))))) : h('p', { class: 'dec-quiet' }, T('hud.dec.noNews'))),
        whyRow(), h('div', { class: 'dec-foot' }, go));
      body.classList.add('is-told'); go.el.focus({ preventScroll: true });
    }

    const onKey = (ev) => {
      if (chosen) return;
      if (ev.key === ' ' || ev.key === 'Enter') { if (!tw.done?.()) { /* first press completes the text */ } tw.skip(); return; }
      const n = Number(ev.key); if (n >= 1 && n <= d.choices.length) { ev.preventDefault(); const c = d.choices[n - 1]; if (weighty(c)) choices.children[n - 1]?.click(); else pick(c); }
    };
    const modal = Modal({ title: T(d.titleKey, params), kicker: T(keyOr(`hud.dec.cat.${d.category}`, 'hud.dec.cat.ops')), size: 'lg', dismissible: false, class: ['modal-hud', 'modal-decision', d.urgent && 'is-urgent'].filter(Boolean).join(' '), body,
      onClose: () => { disarm(); modal.card.removeEventListener('keydown', onKey); tw.destroy?.(); done(); } });
    modal.el.classList.add('backdrop-decision');
    modal.card.addEventListener('keydown', onKey);
    modal.card.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('button')) tw.skip(); });
    drawChoices();
    tw.play();
    void key;
  });
}

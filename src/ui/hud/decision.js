// Cinematic decision: letterbox, globe turned to the place, speaker and role, typewriter body, choices with their
// hint and price — then the immediate consequences before time moves again.
import { h, T, t, icon, costChips, reasonText, SEV_ICON, SEV_TONE, countryNameCi, dateOf, key } from './util.js';
import { insignia } from './insignia.js';
import { Modal } from '../kit/overlay.js';
import { Button } from '../kit/controls.js';
import { Typewriter } from '../kit/display.js';
import { uiSound } from '../kit/sound.js';
import { hasKey } from '../../i18n/index.js';

const SPEAKER_INSIGNIA = { epi: 'epi', epi_intel: 'epi', lab: 'epi', data: 'epi', medical: 'epi', animal: 'epi', logistics: 'logistics', economy: 'logistics',
  comms: 'comms', digital: 'comms', education: 'comms', diplomat: 'diplomat', legal: 'diplomat', border: 'diplomat', local: 'ops', defense: 'ops', intel: 'ops', ops: 'ops' };
const keyOr = (k, fallback) => (hasKey(k) ? k : fallback);

/**
 * Present one pending decision. `resolve(choiceId)` must apply it and return { ok, reason?, events: LogEntry[] }.
 * Returns a promise that settles when the player has read the outcome and pressed Continue.
 */
export function presentDecision(ctx, d, { resolve, index = 1, total = 1 }) {
  const { game, world } = ctx; const view = game.view();
  return new Promise((done) => {
    let chosen = false;
    const speaker = d.speaker || 'command';
    const where = Number.isInteger(d.ci) && world.countries[d.ci] ? countryNameCi(world, d.ci) : null;
    const params = { ...d.params };
    const tw = Typewriter({ text: T(d.bodyKey, params), cps: 58, class: 'dec-body' });
    const choices = h('div', { class: 'dec-choices', role: 'group', 'aria-label': T('hud.dec.choices') });
    const error = h('p', { class: 'dec-error', role: 'alert', hidden: true });
    const body = h('div', { class: 'dec', dataset: { hud: 'decision', category: d.category || '' } },
      h('div', { class: 'dec-meta' },
        h('span', { class: 'dec-speaker' }, insignia(SPEAKER_INSIGNIA[speaker] || 'command'), h('span', null, h('b', null, T(keyOr(`hud.speaker.${speaker}`, 'hud.speaker.command'))), h('i', null, T(() => [dateOf(view, d.day), where].filter(Boolean).join(' · '))))),
        d.urgent ? h('span', { class: 'tag tag-urgent' }, icon('warning'), T('hud.dec.urgent')) : null,
        total > 1 ? h('span', { class: 'tag tag-quiet num' }, `${index}/${total}`) : null),
      tw, choices, error);

    function drawChoices() {
      choices.replaceChildren(...d.choices.map((c, i) => h('button', { type: 'button', class: ['dec-choice', !c.available && 'is-off'], 'aria-disabled': c.available ? undefined : 'true', dataset: { choice: c.id, hud: `choice-${i + 1}` },
        on: { click: () => pick(c) } },
      h('span', { class: 'dec-n num' }, String(i + 1)),
      h('span', { class: 'dec-c-main' }, h('b', null, T(c.labelKey, params)), c.hintKey ? h('span', { class: 'dec-hint' }, T(c.hintKey, params)) : null),
      h('span', { class: 'dec-c-side' }, c.available ? costChips(c.cost, { showFree: false }) : h('span', { class: 'act-why' }, icon('lock'), reasonText(c.reason))))));
    }

    async function pick(c) {
      if (chosen) return;
      tw.skip();
      if (!c.available) { uiSound('ui.error'); return; }
      chosen = true; uiSound('decision.choose');
      let res;
      try { res = await resolve(c.id); } catch (e) { res = { ok: false, reason: 'hud.error.generic' }; }
      if (!res?.ok) { chosen = false; error.hidden = false; error.replaceChildren(document.createTextNode(t(res?.reason || 'hud.reason.unavailable'))); return; }
      showOutcome(c, res.events || []);
    }

    function showOutcome(c, events) {
      const lines = events.filter((e) => e.t !== 'decision' && e.t !== 'decisionResult').slice(0, 5);
      const go = Button({ label: T('hud.dec.continue'), variant: 'primary', icon: 'arrowRight', onClick: () => modal.close(), attrs: { 'data-hud': 'decision-continue' } });
      choices.replaceChildren(
        h('div', { class: 'dec-picked' }, icon('check'), h('div', null, h('span', { class: 'kicker' }, T('hud.dec.youChose')), h('b', null, T(c.labelKey, params))), h('span', { class: 'dec-c-side' }, costChips(c.cost, { showFree: false }))),
        h('div', { class: 'dec-outcome' }, h('span', { class: 'kicker' }, T('hud.dec.outcome')),
          lines.length ? h('ul', null, lines.map((e) => h('li', { dataset: { tone: SEV_TONE[e.s] || 'mute' } }, icon(SEV_ICON[e.s] || 'info'), h('span', null, T(e.k, e.p))))) : h('p', { class: 'dec-quiet' }, T('hud.dec.noNews'))),
        h('div', { class: 'dec-foot' }, go));
      go.el.focus({ preventScroll: true });
    }

    const onKey = (ev) => {
      if (chosen) return;
      if (ev.key === ' ' || ev.key === 'Enter') { if (!tw.done?.()) { /* first press completes the text */ } tw.skip(); return; }
      const n = Number(ev.key); if (n >= 1 && n <= d.choices.length) { ev.preventDefault(); pick(d.choices[n - 1]); }
    };
    const modal = Modal({ title: T(d.titleKey, params), kicker: T(keyOr(`hud.dec.cat.${d.category}`, 'hud.dec.cat.ops')), size: 'lg', dismissible: false, class: ['modal-hud', 'modal-decision', d.urgent && 'is-urgent'].filter(Boolean).join(' '), body,
      onClose: () => { modal.card.removeEventListener('keydown', onKey); tw.destroy?.(); done(); } });
    modal.el.classList.add('backdrop-decision');
    modal.card.addEventListener('keydown', onKey);
    modal.card.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('button')) tw.skip(); });
    drawChoices();
    tw.play();
    void key;
  });
}

// The debrief of a runner campaign: the ending the campaign earned, then — for the first time — the truth, the board
// replayed against it, what was found and missed, how well the commander was calibrated, what became of the people,
// and what the run unlocked. Driven entirely by the normalised model from the plugin's conclude().
// showDebrief(app, model, { seen, replay }) → Promise<'title' | { campaign: { id, options } }>
import { h, T, on, animate, trapFocus } from '../kit/dom.js';
import { Button, Segmented } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { FilmGrain, rollNumber } from '../hud/film.js';
import { CounterfactualBlock } from './counterfactual.js';
import { t, fmtNum, hasKey } from '../../i18n/index.js';
import { loc, locNow } from '../../campaign/loc.js';
import { paragraphs } from './present.js';
import { gradeChip } from './board.js';

const host = () => document.getElementById('ui-root') ?? document.body;
const optName = (axis, id) => axis.options.find((o) => o.id === id)?.name;

function boardGrid(model, alloc, { showTruth = true } = {}) {
  return h('div', { class: 'db-axes', dataset: { n: String(model.axes.length) } }, model.axes.map((a) => h('section', { class: 'db-axis' }, h('h4', null, loc(a.name)),
    a.options.map((o) => { const n = alloc?.[a.id]?.[o.id] ?? 0; const truth = showTruth && a.truth === o.id; return (n > 0 || truth) ? h('div', { class: ['db-opt', truth && 'is-truth'], dataset: { truth: truth ? '1' : null } }, h('span', { class: 'db-opt-name' }, truth ? icon('check') : null, h('span', null, loc(o.name))), h('span', { class: 'ax-pips', 'aria-hidden': 'true' }, Array.from({ length: model.chips }, (_, i) => h('i', { class: i < n ? 'is-on' : '' }))), h('span', { class: 'num db-n' }, String(n))) : null; }))));
}

const PAGES = {
  ending(model) {
    return h('div', { class: 'db-page db-ending', dataset: { tone: model.tone } },
      h('div', { class: 'db-kicker' }, T(model.titleKey), ' · ', T(`campaign.tone.${model.tone}`)),
      h('h1', { class: 'db-title' }, loc(model.title)), h('div', { class: 'db-rule', 'aria-hidden': 'true' }), paragraphs(model.text, 'db-prose'),
      h('dl', { class: 'db-stats' }, model.stats.map((s) => h('div', null, h('dt', null, T(s.labelKey)), h('dd', { class: 'num', dataset: typeof s.value === 'number' ? { roll: String(s.value) } : {} }, typeof s.value === 'number' ? fmtNum(s.value) : String(s.value))))));
  },
  truth(model) {
    return h('div', { class: 'db-page db-truth' },
      h('div', { class: 'db-kicker' }, T(model.revealed ? 'campaign.debrief.truthWas' : 'campaign.debrief.truthUnproven')),
      h('div', { class: 'db-code' }, String(model.truth.code || '')), h('h2', { class: 'db-truth-name' }, T(() => { const n = locNow(model.truth.name); return n.toLowerCase() === String(model.truth.code || '').toLowerCase() ? '' : n; })),
      h('p', { class: 'db-logline' }, loc(model.truth.logline)),
      h('div', { class: 'db-cols' },
        h('section', null, h('h3', null, T('campaign.debrief.whatHappened')), h('ol', { class: 'db-reveal' }, model.truth.reveal.map((r) => h('li', null, loc(r))))),
        model.truth.fingerprint.length ? h('section', null, h('h3', null, T('campaign.debrief.fingerprint')), h('dl', { class: 'db-fp' }, model.truth.fingerprint.map((f) => h('div', null, h('dt', null, T(f.labelKey)), h('dd', null, loc(f.text)))))) : null));
  },
  // decision, evidence, consequence, a colleague's answer: the run's own record, opened one exhibit at a time
  story(model) {
    const exhibits = (key, list) => (list.length ? h('div', { class: 'rc-ev', dataset: { k: key } }, h('h4', null, T(`campaign.recap.${key}`)), list.map((e) => h('details', null, h('summary', null, gradeChip(e.grade), h('span', null, loc(e.title))), e.text ? h('p', null, loc(e.text)) : null, e.why ? h('p', { class: 'rc-why' }, T(() => t(`campaign.recap.miss.${e.why.key}`, { name: e.why.name ? locNow(e.why.name) : '' }))) : null))) : null);
    return h('div', { class: 'db-page db-story' }, h('div', { class: 'db-kicker' }, T('campaign.recap.kicker')), h('h2', null, T('campaign.recap.title')),
      h('ol', { class: 'rc-list' }, model.story.map((n) => h('li', { dataset: { verdict: n.verdict } },
        h('p', { class: 'rc-when' }, n.act ? T('campaign.recap.act', { act: ['', 'I', 'II', 'III', 'IV', 'V'][n.act] ?? n.act }) : T('campaign.recap.never'), ' · ', loc(n.name)),
        h('h3', null, T(() => t(`campaign.recap.did.${n.verdict}`, { option: n.optionName ? locNow(n.optionName) : '—', truth: locNow(n.truthName) }))),
        n.basis === 'act' ? h('p', { class: 'rc-why' }, T('campaign.recap.basisAct')) : null, exhibits('before', n.before), exhibits('against', n.against), exhibits('later', n.later ?? []), exhibits('missed', n.missed),
        n.cred ? h('p', { class: 'rc-cost' }, T('campaign.recap.cred', { n: n.cred > 0 ? `+${n.cred}` : `−${Math.abs(n.cred)}` })) : null,
        n.who ? h('blockquote', null, h('p', null, T(n.line)), h('cite', null, loc(n.who.name), h('span', null, loc(n.who.role)))) : null))),
      h('p', { class: 'rc-note' }, T('campaign.recap.note')));
  },
  board(model) {
    let step = model.replay.length;                 // last = the final board
    const stage = h('div', { class: 'db-stage' });
    const steps = [...model.replay.map((r, i) => ({ value: i, label: loc(r.label) })), { value: model.replay.length, label: T('campaign.debrief.final') }];
    const draw = () => { const r = model.replay[step]; stage.replaceChildren(boardGrid(model, r ? r.board : Object.fromEntries(model.axes.map((a) => [a.id, a.final])))); };
    draw();
    return h('div', { class: 'db-page db-board' },
      h('div', { class: 'db-kicker' }, T('campaign.debrief.boardKicker')), h('h2', null, T('campaign.debrief.boardTitle')),
      h('div', { class: 'db-verdicts' }, model.axes.map((a) => {
        const right = a.commit ? a.commit.option === a.truth : null;
        return h('article', { class: 'db-verdict', dataset: { verdict: right === null ? 'none' : right ? 'right' : 'wrong' } },
          h('h4', null, loc(a.name)),
          h('p', { class: 'db-v-truth' }, h('span', null, T('campaign.debrief.itWas')), h('b', null, loc(optName(a, a.truth)))),
          h('p', { class: 'db-v-you' }, a.commit ? T(() => t(right ? 'campaign.debrief.committedRight' : 'campaign.debrief.committedWrong', { option: locNow(optName(a, a.commit.option)), act: a.commit.act }))
            : T(() => t('campaign.debrief.neverCommitted', { option: a.lean ? locNow(optName(a, a.lean.option)) : '—', n: a.lean?.chips ?? 0 }))),
          a.points != null ? h('span', { class: 'db-v-pts num' }, `${a.points > 0 ? '+' : ''}${a.points}`) : null);
      })),
      steps.length > 1 ? Segmented({ label: T('campaign.debrief.replay'), options: steps, value: step, onChange: (v) => { step = v; draw(); } }) : null, stage,
      h('div', { class: 'db-calib' }, h('div', { class: 'db-calib-n num' }, String(Math.round(model.score.calibration ?? 0))), h('div', null, h('b', null, T('campaign.debrief.calibration')), h('p', null, T((model.score.calibration ?? 0) >= 65 ? 'campaign.debrief.calib.good' : (model.score.calibration ?? 0) >= 45 ? 'campaign.debrief.calib.mid' : 'campaign.debrief.calib.poor')),
        model.score.wrongCommits ? h('p', { class: 'db-wrong' }, T('campaign.debrief.wrongCommits', { n: model.score.wrongCommits })) : null)));
  },
  evidence(model) {
    const col = (key, list, extra) => h('section', { class: 'db-evcol', dataset: { col: key } }, h('h3', null, T(`campaign.debrief.${key}`, { n: list.length })),
      list.length ? h('ul', null, list.map((e) => h('li', null, gradeChip(e.grade), h('div', null, h('b', null, loc(e.title)), extra && e.debunk ? h('p', null, loc(e.debunk)) : null)))) : h('p', { class: 'ev-empty' }, T('campaign.debrief.none')));
    return h('div', { class: 'db-page db-evidence' }, h('div', { class: 'db-kicker' }, T('campaign.debrief.evKicker')), h('h2', null, T('campaign.debrief.evTitle', { found: model.clues.length, total: model.clues.length + model.missed.length })),
      h('div', { class: 'db-evcols' }, col('clues', model.clues), col('missed', model.missed), col('herrings', model.herrings, true)),
      CounterfactualBlock(model.cf, { compact: true }));
  },
  response(model) {
    const tl = model.tools; const st = model.statements || [];
    return h('div', { class: 'db-page db-response' }, h('div', { class: 'db-kicker' }, T('campaign.debrief.respKicker')), h('h2', null, T('campaign.debrief.respTitle')),
      h('div', { class: 'db-cols' },
        h('section', null, h('h3', null, T('campaign.debrief.systems')),
          h('ul', { class: 'db-sys' }, model.integrity.map((s) => h('li', { dataset: { truth: s.truth, flag: s.blind ? 'blind' : s.falseAlarm ? 'false' : '' } }, h('b', null, loc(s.name)), h('span', null, T(`campaign.integrity.truth.${s.truth}`)), h('span', { class: 'db-sys-you' }, T('campaign.debrief.youSaid', { state: t(`campaign.integrity.state.${s.assessed}`) })), s.blind ? h('em', null, T('campaign.debrief.blind')) : s.falseAlarm ? h('em', null, T('campaign.debrief.falseAlarm')) : null))),
          h('h3', null, T('campaign.debrief.incidents')),
          h('ul', { class: 'db-inc' }, model.incidents.map((i) => h('li', { dataset: { outcome: i.outcome } }, h('b', null, loc(i.name)), h('span', null, T(`campaign.nature.${i.nature}`)), h('span', null, T(`campaign.incident.${i.outcome === 'resolved' ? 'resolved' : i.outcome === 'unresolved' ? 'unresolved' : 'open'}`)))))),
        h('section', null,
          tl ? h('div', { class: 'db-tools' }, h('h3', null, T('campaign.debrief.tools')), h('dl', null, ['decisive', 'helps', 'theatre', 'backfired'].map((k) => h('div', { dataset: { k } }, h('dt', null, T(`campaign.worth.${k}`)), h('dd', { class: 'num' }, String(tl[k] ?? 0)))))) : null,
          h('h3', null, T('campaign.debrief.statements', { n: st.length })),
          st.length ? h('ol', { class: 'db-stmts' }, st.slice(0, 40).map((s) => h('li', { dataset: { tone: s.points > 0 ? 'good' : s.points < 0 ? 'bad' : '' } }, h('span', { class: 'num' }, t('campaign.dayN', { n: s.day })), h('b', null, T(`campaign.statement.stance.${s.stance}`)), s.stance === 'confirm' || s.stance === 'deny' ? h('span', { class: 'num' }, `${Math.round(s.conf * 100)}%`) : h('span'), h('span', { class: 'num db-pts' }, `${s.points > 0 ? '+' : ''}${Math.round(s.points)}`)))) : h('p', { class: 'ev-empty' }, T('campaign.debrief.none')),
          model.pathogenPresent !== null ? h('p', { class: 'db-real' }, T(model.pathogenPresent ? 'campaign.debrief.realYes' : 'campaign.debrief.realNo')) : null)));
  },
  people(model) {
    return h('div', { class: 'db-page db-people' }, h('div', { class: 'db-kicker' }, T('campaign.debrief.peopleKicker')), h('h2', null, T('campaign.debrief.peopleTitle')),
      // set like end credits: the role, the name, then what became of them, one person at a time
      h('div', { class: 'db-fates' }, model.fates.map((f) => h('article', { class: 'db-fate' }, f.role ? h('span', { class: 'db-fate-role' }, loc(f.role)) : null, h('h4', { class: 'db-fate-name' }, loc(f.name)), h('p', { class: 'db-fate-text' }, loc(f.text))))),
      model.stings.length ? h('div', { class: 'db-stings' }, model.stings.map((s) => h('p', null, loc(s)))) : null);
  },
};

/** The ending's music: triumph only when the ending earned it; a hard-won or mixed ending gets the story's own theme, alone. */
export function endingScore(tone, kind) {
  const own = kind === 'cyber' ? 'phantom' : kind === 'mystery' ? 'unknown' : null;
  if (tone === 'triumphant') return { mood: 'victory', intensity: 0.6, theme: null, era: 'now' };
  if (tone === 'catastrophic' || tone === 'grim') return { mood: 'defeat', intensity: 0.4, theme: null, era: 'now' };
  if (tone === 'bittersweet') return { mood: 'hope', intensity: 0.25, theme: own, era: 'now' };
  return { mood: 'elegy', intensity: 0.15, theme: null, era: 'now' };
}

export function showDebrief(app, model, { seen = [], replay = [] } = {}) {
  return new Promise((resolve) => {
    const order = ['ending', 'truth', ...(model.story?.length ? ['story'] : []), 'board', 'evidence', ...(model.kind === 'cyber' && model.integrity ? ['response'] : []), 'people', 'unlocks'];
    let i = 0; let done = false;
    const body = h('div', { class: 'db-body' });
    const dots = h('ol', { class: 'db-dots', 'aria-hidden': 'true' }, order.map(() => h('li')));
    const back = Button({ label: T('campaign.debrief.back'), variant: 'ghost', icon: 'chevronLeft', onClick: () => go(i - 1), attrs: { 'data-campaign-action': 'debrief-back' } });
    const next = Button({ label: T('campaign.continue'), variant: 'primary', iconEnd: 'chevronRight', onClick: () => go(i + 1), attrs: { 'data-campaign-action': 'debrief-next', 'data-autofocus': '' } });
    const layer = h('div', { class: 'debrief', dataset: { campaign: 'debrief', kind: model.kind, tone: model.tone }, role: 'dialog', 'aria-modal': 'true', 'aria-label': T('campaign.debrief.label') },
      h('div', { class: 'db-frame' }, body, h('footer', { class: 'db-foot' }, back, dots, next)), FilmGrain());
    // pacing: the ending arrives in silence, a line at a time; any key or click lets an impatient reader have it all at once
    const timers = []; let settled = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const reduced = () => document.documentElement.dataset.motion === 'reduced';
    function settle() { if (settled) return; settled = true; layer.classList.add('is-settled'); for (const id of timers.splice(0)) clearTimeout(id); score(); for (const dd of body.querySelectorAll('[data-roll]')) dd.textContent = fmtNum(Number(dd.dataset.roll)); }
    let scored = false;
    function score() { if (scored || done) return; scored = true; try { app.audio.setAmbience?.({ kind: 'archive', level: 0.3 }); app.audio.setMusicState?.(endingScore(model.tone, model.kind)); } catch { /* optional */ } }
    const finish = (result) => { if (done) return; done = true; for (const id of timers.splice(0)) clearTimeout(id); release(); offKey(); animate(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).then(() => { layer.remove(); resolve(result); }); };

    function unlocks() {
      const fresh = seen.length < (model.unlocks.total || 0);
      const known = replay.filter((r) => r && seen.includes(r.id));
      return h('div', { class: 'db-page db-unlocks' }, h('div', { class: 'db-kicker' }, T('campaign.debrief.unlockKicker')), h('h2', null, T('campaign.debrief.unlockTitle', { n: seen.length, total: model.unlocks.total || seen.length })),
        h('p', { class: 'db-logline' }, T(fresh ? 'campaign.debrief.unlockMore' : 'campaign.debrief.unlockAll')),
        model.unlocks.archive?.length ? h('p', { class: 'db-archive' }, icon('book'), h('span', null, T('campaign.debrief.archive', { n: model.unlocks.archive.length }))) : null,
        h('div', { class: 'db-replays' },
          fresh ? h('button', { type: 'button', class: 'db-replay is-fresh', dataset: { campaignAction: 'replay-fresh' }, on: { click: () => { uiSound('ui.click'); finish({ campaign: { id: model.campaignId, options: { ...(model.replayOptions || {}) } } }); } } }, icon('help'), h('b', null, T('campaign.debrief.replayFresh')), h('span', null, T('campaign.debrief.replayFreshSub'))) : null,
          known.map((r) => h('button', { type: 'button', class: 'db-replay', dataset: { campaignAction: `replay-${r.id}` }, on: { click: () => { uiSound('ui.click'); finish({ campaign: { id: model.campaignId, options: { ...(model.replayOptions || {}), [model.kind === 'cyber' ? 'variant' : 'pkg']: r.id } } }); } } }, icon('refresh'), h('b', null, String(r.code || '')), h('span', null, T(() => { const n = locNow(r.name); return n.toLowerCase() === String(r.code || '').toLowerCase() ? '' : n; }))))),
        h('div', { class: 'db-end' }, (typeof app.meta?.showResult === 'function' && hasKey('pace.ui.toResult')
        ? Button({ label: T('pace.ui.toResult'), variant: 'primary', iconEnd: 'chevronRight', onClick: () => finish('title'), attrs: { 'data-campaign-action': 'debrief-title', 'data-autofocus': '' } })
        : Button({ label: T('campaign.debrief.toTitle'), variant: 'secondary', icon: 'home', onClick: () => finish('title'), attrs: { 'data-campaign-action': 'debrief-title' } }))));
    }
    function go(n) {
      if (n >= order.length) { finish('title'); return; }
      i = Math.max(0, n);
      const id = order[i];
      body.replaceChildren(id === 'unlocks' ? unlocks() : PAGES[id](model));
      body.scrollTop = 0;
      [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i));
      back.el.hidden = i === 0; next.el.hidden = id === 'unlocks';
      layer.dataset.page = id;
      animate(body, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, fill: 'both' });
      if (id === 'truth') uiSound('paper');
      if (id !== 'ending') settle();
      else if (!settled && !reduced()) later(() => { for (const dd of body.querySelectorAll('[data-roll]')) rollNumber(dd, 0, Number(dd.dataset.roll), { ms: 1600, fmt: (v) => fmtNum(Math.round(v)) }); }, 13200);
      else settle();
      (id === 'unlocks' ? body.querySelector('button') : next.el)?.focus({ preventScroll: true });
    }
    host().append(layer);
    const release = trapFocus(layer.firstChild, { initial: next.el });
    const offKey = on(window, 'keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
      if (!settled && order[i] === 'ending' && (ev.key === ' ' || ev.key === 'Enter') && !ev.target.closest?.('button')) { ev.preventDefault(); settle(); return; }
      if (ev.target.closest?.('button, [role="radio"], select, input')) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); if (order[i] !== 'unlocks') go(i + 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(i - 1); }
    }, true);
    // silence first: the room, nothing else; the score enters with the title
    try { app.ui.letterbox(false); app.audio.holdMusic?.(false); app.audio.stopSpeech?.(); app.audio.setMusicState?.({ mood: 'none', theme: null, era: 'now' }); app.audio.setAmbience?.({ kind: 'empty-room', level: 0.25 }); } catch { /* optional */ }
    if (reduced()) settle(); else later(score, 2400);
    on(layer, 'pointerdown', (ev) => { if (!ev.target.closest('button')) settle(); });
    animate(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'both' });
    go(0);
  });
}

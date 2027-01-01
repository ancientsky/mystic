// New Operation wizard: scenario → doctrine → command. The dossier rail always shows the current selection.
import { h, T, createScope, arrowNav, clear, animate } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { Button, Stars, TextField, Toggle, FieldRow, IconButton } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';
import { fmtNum, fmtPct, hasKey, t } from '../../i18n/index.js';
import { Page } from './chrome.js';
import { nameOf, descOf } from './catalog.js';
import { artCanvas, artKindFor } from './pathogen-art.js';

export const MAX_NAME = 24;
/** Strip control and bidi-override characters, collapse whitespace, cap at 24 characters. */
export const cleanName = (s) => [...String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim()].slice(0, MAX_NAME).join('');
const cleanSeed = (s) => String(s ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32);
const randomSeed = () => { const a = crypto.getRandomValues(new Uint32Array(2)); return (a[0].toString(36) + a[1].toString(36)).toUpperCase().slice(0, 10); };

/** Everyone gets the same operation on the same UTC date. */
export function dailyChallenge(catalogs, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  let x = 2166136261; for (const c of day) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  const list = catalogs.scenarios;
  return { day, seed: `DAILY-${day.replace(/-/g, '')}`, scenarioId: list[(x >>> 0) % list.length].id, difficulty: catalogs.difficulties.some((d) => d.id === 'commander') ? 'commander' : catalogs.difficulties[0].id };
}

const DOCTRINE_ICON = { geneva: 'handshake', atlanta: 'search', stockholm: 'radar', tokyo: 'microscope', taipei: 'shield' };
const artKind = (s) => artKindFor(`${s.id} ${(s.tags ?? []).join(' ')}`.replace(/^(\w+).*$/, (all, id) => (artKindFor(id) !== 'unknown' ? id : all)));

export function NewGameScreen(app) {
  const { scenarios, doctrines, difficulties } = app.catalogs;
  let daily = dailyChallenge(app.catalogs);
  const unlocked = (id) => app.isUnlocked(id, 'scenario');
  const sel = {
    scenario: scenarios.find((s) => unlocked(s.id)) ?? scenarios[0],
    doctrine: doctrines.find((d) => app.isUnlocked(d.id, 'doctrine')) ?? doctrines[0],
    difficulty: difficulties.find((d) => d.id === 'officer') ?? difficulties[0],
    daily: false, seed: '', commander: cleanName(app.profile.get('commander', '')),
  };
  let step = 0; let stepScope = createScope();
  const STEPS = ['scenario', 'doctrine', 'command'];

  const stage = h('div', { class: 'wiz-stage' });
  const dossier = h('aside', { class: 'wiz-dossier panel', 'aria-label': T('ui.new.dossier') });
  const stepper = h('ol', { class: 'stepper' });
  const nextBtn = Button({ label: T('ui.new.next'), variant: 'primary', size: 'lg', block: true, iconEnd: 'arrowRight', onClick: () => (step < 2 ? setStep(step + 1) : launch()) });
  const prevBtn = Button({ label: T('ui.new.prev'), variant: 'ghost', onClick: () => setStep(step - 1), sound: 'ui.close' });
  // On a phone the dossier is below fourteen cards: what was chosen is summed up beside the button, with a way down to the rest.
  const brief = h('button', { type: 'button', class: 'wiz-brief', on: { click: () => { uiSound('ui.click'); dossier.scrollIntoView({ block: 'start', behavior: app.settings.isReducedMotion() ? 'auto' : 'smooth' }); dossier.tabIndex = -1; dossier.focus({ preventScroll: true }); } } });
  const rail = h('div', { class: 'wiz-rail' }, dossier, h('div', { class: 'wiz-actions' }, brief, prevBtn, nextBtn));
  const page = Page({ app, title: T('ui.menu.new'), class: 'page-wizard', extra: stepper, onBack: () => (step ? setStep(step - 1) : app.ui.router.back()) }, stage, rail);

  /** Radio-style card. */
  const card = ({ cls, selected, locked, onPick, label }, ...kids) => h('button', {
    type: 'button', role: 'radio', class: ['card', cls, locked && 'is-locked'], 'aria-checked': String(selected), 'aria-disabled': locked ? 'true' : undefined, 'aria-label': label, tabIndex: selected ? 0 : -1,
    on: { click: (ev) => { if (locked) { uiSound('ui.error'); app.ui.toasts.show({ title: T('ui.new.lockedTitle'), message: T('ui.new.lockedHint'), icon: 'lock', tone: 'warning' }); return; } uiSound('ui.click'); onPick(ev.currentTarget); }, pointerenter: () => uiSound('ui.hover') },
  }, kids);
  const markSelected = (group, el) => { for (const c of group.querySelectorAll('.card')) { const on = c === el; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; } };

  function scenarioStep() {
    const group = h('div', { class: 'scenario-grid', role: 'radiogroup', 'aria-label': T('ui.new.step.scenario') }, scenarios.map((s) => {
      const locked = !unlocked(s.id);
      return card({ cls: 'scenario-card bracketed', selected: s === sel.scenario, locked, onPick: (el) => { sel.scenario = s; if (sel.daily && s.id !== daily.scenarioId) sel.daily = false; markSelected(group, el); drawDossier(true); } },
        artCanvas(artKind(s), 'card-art'), h('span', { class: 'card-shade' }), locked && h('span', { class: 'card-lock' }, icon('lock', { label: T('ui.new.locked') })),
        h('span', { class: 'card-text' }, h('span', { class: 'card-title' }, nameOf('sc', s)), Stars(s.difficulty ?? 3)));
    }));
    stepScope.add(arrowNav(group, '.card', { keys: 'both', select: true }));
    return group;
  }
  const bonusTexts = (d) => {
    const listed = d.bonusKeys ?? d.bonuses ?? d.perkKeys;
    if (Array.isArray(listed)) return listed.map((b) => (typeof b === 'string' ? b : b?.key ?? b?.descKey)).filter((k) => k && hasKey(k)).map((k) => T(k));
    return [`sim.doctrine.${d.id}.bonus`, d.bonusKey].filter((k) => k && hasKey(k)).slice(0, 1).map((k) => T(k));
  };
  function doctrineStep() {
    const group = h('div', { class: 'doctrine-list', role: 'radiogroup', 'aria-label': T('ui.new.step.doctrine') }, doctrines.map((d) => {
      const locked = !app.isUnlocked(d.id, 'doctrine');
      const bonuses = bonusTexts(d);
      return card({ cls: 'doctrine-card panel', selected: d === sel.doctrine, locked, onPick: (el) => { sel.doctrine = d; markSelected(group, el); drawDossier(); } },
        h('span', { class: 'doctrine-icon' }, icon(locked ? 'lock' : DOCTRINE_ICON[d.id] ?? 'flag')),
        h('span', { class: 'doctrine-text' }, h('span', { class: 'card-title' }, nameOf('doc', d)), h('span', { class: 'card-desc' }, descOf('doc', d))),
        bonuses.length ? h('span', { class: 'doctrine-bonus' }, bonuses.map((b) => h('span', null, b))) : null);
    }));
    stepScope.add(arrowNav(group, '.card', { keys: 'both', select: true }));
    return group;
  }
  function commandStep() {
    const group = h('div', { class: 'difficulty-grid', role: 'radiogroup', 'aria-label': T('ui.new.difficulty') }, difficulties.map((d, i) => card({ cls: 'difficulty-card panel', selected: d === sel.difficulty, onPick: (el) => { if (sel.daily && d.id !== daily.difficulty) { sel.daily = false; dailyToggle.set(false); syncSeed(); } sel.difficulty = d; markSelected(group, el); drawDossier(); } },
      h('span', { class: 'difficulty-rank', 'aria-hidden': 'true' }, Array.from({ length: i + 1 }, () => h('i'))), h('span', { class: 'card-title' }, nameOf('diff', d)), h('span', { class: 'card-desc' }, descOf('diff', d)))));
    stepScope.add(arrowNav(group, '.card', { keys: 'both', select: true }));
    const name = TextField({ label: T('ui.new.commander'), value: sel.commander, maxLength: MAX_NAME, placeholder: T('ui.new.commanderPh'), sanitize: cleanName, onInput: (v) => { sel.commander = v; drawDossier(); }, attrs: { name: 'commander' } });
    const seed = TextField({ label: T('ui.new.seed'), value: sel.seed, maxLength: 32, placeholder: T('ui.new.seedPh'), hint: T('ui.new.seedHint'), sanitize: cleanSeed, onInput: (v) => { sel.typed = !!v; sel.seed = v; drawDossier(); }, attrs: { name: 'seed' } });
    const dice = IconButton({ icon: 'dice', label: T('ui.new.seedRoll'), onClick: () => { sel.typed = false; sel.seed = randomSeed(); seed.set(sel.seed); drawDossier(); } });
    const syncSeed = () => { seed.input.disabled = sel.daily; dice.setDisabled(sel.daily); seed.set(sel.daily ? daily.seed : sel.seed); };
    const dailyToggle = Toggle({ label: T('ui.new.daily'), value: sel.daily, onChange: (v) => {
      sel.daily = v;
      if (v) { sel.scenario = scenarios.find((s) => s.id === daily.scenarioId); sel.difficulty = difficulties.find((d) => d.id === daily.difficulty); markSelected(group, group.children[difficulties.indexOf(sel.difficulty)]); } else if (!unlocked(sel.scenario.id)) sel.scenario = scenarios.find((s) => unlocked(s.id)) ?? scenarios[0];
      syncSeed(); drawDossier(true);
    } });
    syncSeed();
    return h('div', { class: 'command-step' }, h('section', null, h('h2', { class: 'section-title' }, T('ui.new.difficulty')), group),
      h('div', { class: 'command-fields' }, name, h('div', { class: 'seed-field' }, seed, dice)),
      h('div', { class: 'daily-box panel' }, FieldRow({ label: T('ui.new.daily'), hint: T('ui.new.dailyHint', { date: daily.day }), control: dailyToggle })));
  }

  const spec = (label, value) => h('div', { class: 'spec' }, h('dt', null, label), h('dd', null, value));
  const ROUTES = ['resp', 'air', 'contact', 'fluid', 'fecal', 'vector'];
  function drawDossier(swap = false) {
    const s = sel.scenario; const hidden = s.randomized || !s.r0Range; const c = s.counter;
    const routes = ROUTES.filter((k) => s.routes?.[k] >= 0.1).sort((a, b) => s.routes[b] - s.routes[a]);
    clear(dossier).append(...[
      h('div', { class: 'dossier-hero' }, artCanvas(artKind(s), 'card-art'), h('span', { class: 'card-shade' }), h('div', { class: 'dossier-name' }, h('h2', null, nameOf('sc', s)), s.agentKey && hasKey(s.agentKey) ? h('p', null, T(s.agentKey)) : null)),
      h('div', { class: 'dossier-body' },
        step === 0 ? h('p', { class: 'dossier-desc' }, descOf('sc', s)) : null,
        h('dl', { class: 'specs' },
          spec(T('ui.new.r0'), hidden ? T('ui.new.unknown') : T(() => `${fmtNum(s.r0Range[0], 1)}–${fmtNum(s.r0Range[1], 1)}`)),
          spec(T('ui.new.incub'), hidden ? T('ui.new.unknown') : T(() => t('ui.nDays', { n: fmtNum(s.incub, 1) }))),
          spec(T('ui.new.ifr'), hidden ? T('ui.new.unknown') : T(() => (s.ifrPoor ? `${fmtPct(s.ifr, 2)}–${fmtPct(s.ifrPoor, 2)}` : fmtPct(s.ifr, 2)))),
          step === 0 && (routes.length || hidden) ? spec(T('ui.new.routes'), hidden ? T('ui.new.unknown') : T(() => routes.map((k) => t(`ui.route.${k}`)).join(t('ui.listSep')))) : null,
          step === 0 && c ? spec(T('ui.new.tools'), T(() => [['dx', c.dx], ['vax', c.vax], ['tx', c.tx]].filter((x) => x[1]).map((x) => t(`ui.tool.${x[0]}`)).join(t('ui.listSep')) || t('ui.new.none'))) : null),
        step === 0 && s.strategyKey && hasKey(s.strategyKey) ? h('div', { class: 'dossier-note' }, h('h3', null, T('ui.new.strategy')), h('p', null, T(s.strategyKey))) : null,
        step > 0 ? h('dl', { class: 'specs specs-order' }, spec(T('ui.new.step.doctrine'), nameOf('doc', sel.doctrine)),
          step > 1 ? [spec(T('ui.new.difficulty'), nameOf('diff', sel.difficulty)), spec(T('ui.new.commander'), sel.commander || T('ui.new.commanderPh')), spec(T('ui.new.seed'), sel.daily ? daily.seed : sel.seed || T('ui.new.seedPh'))] : null) : null)]);
    brief.hidden = step !== 0;
    brief.replaceChildren(h('b', null, nameOf('sc', s)), h('span', null, T(() => (hidden ? t('ui.new.unknown') : [`${t('ui.new.r0')} ${fmtNum(s.r0Range[0], 1)}–${fmtNum(s.r0Range[1], 1)}`, `${t('ui.new.ifr')} ${fmtPct(s.ifr, 2)}`].join(' · ')))), h('em', null, T('ui.new.details')));
    if (swap) animate(dossier.querySelector('.dossier-hero'), [{ opacity: 0.25 }, { opacity: 1 }], { duration: 300 });
  }

  function setStep(n) {
    const back = n < step; step = n; stepScope.destroy(); stepScope = createScope();
    const content = [scenarioStep, doctrineStep, commandStep][n]();
    clear(stage).append(content); stage.scrollTop = 0;
    animate(content, [{ opacity: 0, transform: `translateX(${back ? -18 : 18}px)` }, { opacity: 1, transform: 'none' }], { duration: 280 });
    clear(stepper).append(...STEPS.map((k, i) => h('li', { class: ['step', i === n && 'is-current', i < n && 'is-done'] }, h('button', { type: 'button', 'aria-current': i === n ? 'step' : undefined, on: { click: () => { if (i !== step) { uiSound('ui.click'); setStep(i); } } } }, h('span', { class: 'step-n' }, i < n ? icon('check') : String(i + 1)), h('span', { class: 'step-label' }, T(`ui.new.step.${k}`))))));
    prevBtn.el.hidden = n === 0; nextBtn.setLabel(T(n === 2 ? 'ui.new.launch' : 'ui.new.next')); drawDossier();
    (content.querySelector('.card[aria-checked="true"]') ?? page.el.querySelector('h1')).focus({ preventScroll: true });
  }
  /** Midnight UTC has passed: today's challenge is another one. True when the player had the old one chosen and has to look again. */
  function newDay() {
    const next = dailyChallenge(app.catalogs); if (next.day === daily.day) return false;
    daily = next; const chosen = sel.daily;
    if (chosen) { sel.scenario = scenarios.find((s) => s.id === daily.scenarioId); sel.difficulty = difficulties.find((d) => d.id === daily.difficulty); app.ui.toasts.show({ tone: 'info', icon: 'calendar', title: T('ui.new.newDay'), message: T('ui.new.newDayHint', { date: daily.day }) }); }
    if (chosen || step === 2) setStep(step);
    return chosen;
  }
  const dayTimer = setInterval(() => { if (!launching) newDay(); }, 20000);
  let launching = false;
  async function launch() {
    if (launching || newDay()) return; launching = true; nextBtn.setDisabled(true);
    sel.commander = cleanName(sel.commander);
    try { app.profile.update({ commander: sel.commander }); } catch { /* a full profile must not block play */ }
    const config = { seed: sel.daily ? daily.seed : sel.seed || randomSeed(), seedTyped: !!sel.typed && !!sel.seed, scenarioId: sel.scenario.id, doctrine: sel.doctrine.id, difficulty: sel.difficulty.id, commander: sel.commander, daily: sel.daily };
    await app.startGame({ config });
    launching = false; nextBtn.setDisabled(false);
  }
  setStep(0);
  return { el: page.el, onEnter: () => stage.querySelector('.card[aria-checked="true"]')?.focus({ preventScroll: true }), destroy() { clearInterval(dayTimer); stepScope.destroy(); } };
}

// Demo mode: the game plays itself in front of an audience (docs/DEMO.md). It starts a mission, watches what is on
// screen, reads it for as long as a person would, and presses the same controls a player presses. The rules that decide
// are in brain.js, the pointer in hand.js, the strip along the bottom in src/ui/demo/bar.js.
// While a demo runs, the career and the save slots are held: nothing it does is written, and all is put back at the end.
import { T } from '../ui/kit/dom.js';
import { t, tl, hasKey } from '../i18n/index.js';
import { readingTime } from '../ui/kit/overlay.js';
import { DemoBar } from '../ui/demo/bar.js';
import { registerDemoStrings } from './strings.js';
import { PACES, configOf, programAfter, programById } from './programs.js';
import { chooseCourse, chooseInCase, createMemo, given, nextOrder } from './brain.js';
import { createHand, shown } from './hand.js';

/** Seconds without input after which the AI takes the controls back. */
export const HANDBACK = 20;
const NEXT_IN = 12;
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
class Stopped extends Error {}

let running = null;
export const isDemo = () => !!running;
/** startDemo(app, { program, pace, loop, seed }) → demo { stop(), pause(), resume(), done } */
export function startDemo(app, opts = {}) {
  // One at a time: the holds of a second demo must not be laid over those of a first that is still leaving.
  if (running) return running.stop().then(() => startDemo(app, opts));
  running = createDemo(app, opts); return running;
}

function createDemo(app, { program: first = 'global', pace: paceId = 'full', loop = false, seed = null }) {
  registerDemoStrings();
  const P = PACES[paceId] ?? PACES.full;
  let program = programById(first); let over = false; let paused = false; let yours = 0; let skip = false;
  let memo = createMemo(); let lastOrder = 0; let casesTaken = 0; let caseNow = null; let filmFrom = 0; let filmId = null; let toured = 0; let stuck = { sig: '', at: 0 };
  const release = [app.profile.hold(), app.storage.hold()]; const offs = [];
  app.profile.update((d) => { const m = d.meta ??= {}; m.flags = { ...m.flags, tutorial: 1 }; });   // the tutorial's prompts are for a player
  const now = () => performance.now() / 1000;
  const tick = () => new Promise((ok) => { setTimeout(ok, 100); });
  /** Presentation time: stands still while the demo is paused or a person has the controls. */
  async function wait(seconds, { cut = false } = {}) {
    let left = seconds; let at = now();
    do {
      if (over) throw new Stopped();
      if (left < 0.1) { if (left > 0) await new Promise((ok) => { setTimeout(ok, left * 1000); }); if (over) throw new Stopped(); return; }
      await tick(); const n = now(); const dt = Math.min(0.5, n - at); at = n;
      if (yours) { yours = Math.max(0, yours - dt); bar.yours(Math.ceil(yours)); if (!yours) takeBack(); }
      if (!paused && !yours && !document.hidden) left -= dt;
      if (cut && skip) { skip = false; return; }
    } while (left > 0 || paused || yours);
  }
  const read = (node, { min = 1.6, max = P.readMax } = {}) => wait(Math.min(max, Math.max(min, (readingTime((node?.innerText ?? '').slice(0, 900)) / 1000) * P.read)), { cut: true });

  const bar = DemoBar({ onPause: () => (paused || yours ? resume() : pause()), onSkip: skipPart, onExit: () => stop() });
  document.documentElement.classList.add('is-demo'); app.bus.emit('ui:resize', { w: innerWidth, h: innerHeight });
  const hand = createHand({ wait, still: () => app.settings.isReducedMotion() });
  const say = (key, params, why, whyParams) => bar.now(T(key, params), why ? T(why, whyParams) : null);

  // ---- a person at the controls: any real press outside the strip. Scripted clicks are not trusted events.
  const touch = (ev) => { if (!ev.isTrusted || over || paused || bar.el.contains(ev.target)) return; if (ev.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'F11', 'F5'].includes(ev.key)) return; yours = HANDBACK; app.game?.resume?.('demo'); hand.hide(); bar.yours(HANDBACK); };
  for (const type of ['pointerdown', 'keydown', 'wheel']) { window.addEventListener(type, touch, { capture: true, passive: true }); offs.push(() => window.removeEventListener(type, touch, { capture: true })); }
  offs.push(app.bus.on('casefile:open', (c) => { caseNow = c; casesTaken++; }), app.bus.on('cine:start', ({ id }) => { filmId = id; filmFrom = now(); }),
    app.bus.on('game:start', () => { lastOrder = now(); toured = 0; }));
  function takeBack() { yours = 0; app.game?.resume?.('user'); bar.running(); }
  function pause() { paused = true; app.game?.pause?.('demo'); bar.paused(); }
  function resume() { paused = false; app.game?.resume?.('demo'); takeBack(); }
  /** On to the next thing: a film or narration is cut, a page is turned. */
  function skipPart() { if (app.cine?.isPlaying?.()) app.cine.skip(); else { const beat = $('[data-campaign="beat-skip"]'); if (beat) beat.click(); else if ($('.ctitle')) $('.ctitle').click(); else skip = true; } }

  // ------------------------------------------------------------------ what is on screen, topmost first
  const topModal = () => $$('.modal-backdrop:not(.is-closing)').pop() ?? null;
  async function step() {
    if ($('.fatal')) { stop(); return; }
    if (document.documentElement.dataset.cine === 'on') { hand.hide(); say('demo.now.film'); if (P.film && now() - filmFrom > P.film && !/^ending:/.test(filmId ?? '')) app.cine?.skip?.(); await wait(0.4); return; }
    const modal = topModal(); if (modal) { await onModal(modal); return; }
    if ($('.cbeat')) { say('demo.now.story'); await wait(0.4); return; }
    if ($('.ctitle')) { await wait(0.4); return; }
    const review = $('.rv-layer'); if (review) { await onReview(review); return; }
    const result = $('[data-result="continue"]'); if (shown(result)) { say('demo.now.review'); await read(result.closest('section, .meta-layer'), { min: 6 }); await hand.press(result); await wait(0.8); return; }
    const debrief = $('.debrief'); if (debrief) { await onDebrief(debrief); return; }
    const cf = $('.cf'); if (cf) { await onCase(cf); return; }
    if (app.game) await onDesk(); else await wait(0.3);
  }

  async function onModal(m) {
    const cont = $('[data-hud="decision-continue"]', m); if (cont) { await read($('.dec-outcome', m), { min: 1.8, max: P.readMax * 0.6 }); await hand.press(cont); await wait(0.5); return; }
    if ($('[data-hud="decision"]', m)) { await onDecision(m); return; }
    const taking = $('[data-campaign-action="take"]', m);
    if (taking) {
      const take = casesTaken < P.cases; await read(m, { max: P.readMax * 0.7 }); if (!take) say('demo.now.delegate');
      await hand.press(take ? taking : $('[data-campaign-action="delegate"]', m)); await wait(0.7); return;
    }
    say('demo.now.read'); await read($('.modal-body', m));
    if (!m.isConnected || m !== topModal()) return;
    // a panel somebody opened (settings, the pause menu) is closed; a report or a card is answered with its main button
    const main = $('.modal-pause', m) ? null : $$('.modal-foot .btn-primary, .modal-foot .btn-danger', m).find((b) => shown(b) && !b.disabled);
    const btn = main ?? $('.modal-head .icon-btn', m) ?? $$('.modal-foot .btn, .act-opt:not(.is-off)', m).find(shown);
    if (!btn) { m.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(1); return; }
    await hand.press(btn); await wait(0.5);
  }

  async function onDecision(m) {
    const v = app.game?.view?.(); const ids = $$('.dec-choice', m).map((b) => b.dataset.choice);
    const d = v?.pendingDecisions?.find((x) => x.choices.length === ids.length && x.choices.every((c, i) => c.id === ids[i]));
    const pick = d && chooseCourse(d, v.resources); const id = pick?.choice.id ?? $('.dec-choice:not(.is-off)', m)?.dataset.choice;
    say('demo.now.decide'); await read($('.dec', m), { min: 3 }); if (!m.isConnected || !id) return;
    const btn = $$('.dec-choice', m).find((b) => b.dataset.choice === id); if (!btn) return;
    bar.now(T(() => t('demo.now.chose', { what: d && hasKey(pick?.choice.labelKey) ? t(pick.choice.labelKey, d.params) : $('b', btn)?.textContent ?? '' })), pick ? T(pick.why) : null);
    await hand.press(btn, { hover: 0.9 });
    if (btn.isConnected && btn.classList.contains('is-armed')) { await wait(0.5); await hand.press(btn, { hover: 0.1 }); }
    await wait(0.6);
  }

  async function onCase(cf) {
    say('demo.now.case'); const view = cf.dataset.view;
    if (view !== 'play') { const go = $$('.cf-card .btn-primary, .cf-deb-acts .btn-primary', cf).find(shown); if (!go) { await wait(0.5); return; } await read($('.cf-card', cf), { min: 3 }); await hand.press(go); await wait(1.2); return; }
    const next = $('.cf-next', cf); if (shown(next)) { await read($('.cf-narr', cf), { max: P.readMax * 0.8 }); await hand.press(next); await wait(0.8); return; }
    const node = caseNow?.node?.(); const commit = $('.cf-commit', cf);
    if (shown(commit) && node?.type === 'deduce') {
      await read($('.cf-narr', cf)); say('demo.now.answer'); const { answer } = chooseInCase(node);
      const option = (id) => $$('.cf-option', cf).find((o) => o.dataset.id === id);
      if (node.mode === 'order') for (const [i, id] of answer.entries()) for (let k = 0; k < 9 && option(id) && $$('.cf-option', cf).indexOf(option(id)) > i; k++) { await hand.press($('.cf-order-btns button', option(id)), { hover: 0.05 }); await wait(0.15); }
      else for (const id of answer) if (option(id)?.getAttribute('aria-checked') !== 'true') { await hand.press(option(id)); await wait(0.25); }
      await hand.press($('.cf-commit', cf)); await wait(1); return;
    }
    const roads = $$('.cf-choice', cf).filter((b) => shown(b) && !b.disabled);
    if (roads.length) {
      await read($('.cf-narr', cf)); const open = roads.filter((b) => !b.classList.contains('is-over')); const { choice } = chooseInCase(node, (open.length ? open : roads).map((b) => b.dataset.choice));
      await hand.press(roads.find((b) => b.dataset.choice === choice) ?? roads[0]); await wait(0.9); return;
    }
    await wait(1.5); if (!$('.cf-choice, .cf-commit, .cf-next', cf)) cf.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  }

  async function onDebrief(el) {
    say('demo.now.review'); const page = el.dataset.page; await read(el, { min: 4 });
    const btn = $$('[data-campaign-action="debrief-next"], [data-campaign-action="debrief-title"]', el).find(shown);
    if (btn && el.dataset.page === page) await hand.press(btn); await wait(0.9);
  }

  /** The after-action review: every tab, the fog lifted, the map played back, then home. */
  async function onReview(el) {
    say('demo.now.review'); await read(el, { min: 7 });
    for (const tab of $$('.rv-tabs [role="tab"]', el).slice(1, P.film ? 3 : 6)) {
      if (!el.isConnected) return; await hand.press(tab); await wait(1.2);
      const lift = $('.fog-btn', el); if (shown(lift)) { await wait(1.5); await hand.press(lift); await wait(2); }
      const play = $('.replay-bar-dock .btn, .replay-bar-dock .icon-btn', el); if (shown(play)) { await hand.press(play); await wait(6, { cut: true }); }
      await read(el, { min: 4, max: P.readMax * 0.7 });
    }
    const home = $$('.rv-foot > div:last-child .btn', el)[0]; if (home) await hand.press(home); await wait(1);
  }

  // ------------------------------------------------------------------ at the desk, time running
  const tempo = (n) => { if (app.game.getSpeed() !== n) app.game.setSpeed(n); };
  async function onDesk() {
    const game = app.game;
    if (game.ended()) { await wait(0.4); return; }
    if (game.busy()) { const early = $('[data-pace="incoming-now"]'); if (shown(early)) await wait(1.5); else await wait(0.3); return; }
    game.resume('user');
    const close = $('[data-pace="close"]'); if (shown(close)) { say('demo.now.close'); await wait(2.5); await hand.press(close); await wait(0.8); return; }
    const opts = $$('[data-pace-option]').filter(shown); if (opts.length) { say('demo.now.read'); await read(opts[0].closest('.pace-card'), { min: 2.5 }); if (shown(opts[0])) await hand.press(opts[0]); await wait(0.6); return; }
    const sheet = $('[data-hud="sheet"]'); if (shown(sheet)) { await hand.press($('.sheet-head .icon-btn', sheet)); await wait(0.3); return; }
    if (now() - lastOrder < P.gap) { await wait(0.3); return; }
    const o = nextOrder(game.view(), memo, (a) => app.sim.previewAction(game.state, game.world, a).ok);
    if (o) { tempo(P.speed); game.pause('demo'); try { await give(game, o); } finally { if (!paused) game.resume('demo'); } lastOrder = now(); return; }
    tempo(P.quiet); say('demo.now.watch'); if (now() - lastOrder > P.gap * 2.5) { await tour(game); lastOrder = now(); } else await wait(0.5);
  }

  function describe(game, action) {
    const scope = action.scope?.id ? { kind: 'country', id: action.scope.id } : action.country && !game.view().national ? { kind: 'country', id: action.country } : { kind: game.view().national ? 'home' : 'global' };
    try { return app.sim.listActions(game.state, game.world, scope).find((d) => d.id === action.type) ?? null; } catch { return null; }
  }
  /** The first order of a kind is given through its desk, so that the audience learns where it is; later ones go straight out. */
  async function give(game, o) {
    const d = describe(game, o.action) ?? { id: o.action.type, nameKey: `sim.action.${o.action.type}.name`, cat: '' };
    const place = o.place && game.world.countries[game.world.byId[o.place]]?.name;
    bar.now(T(() => [d.nameKey && hasKey(d.nameKey) ? t(d.nameKey) : tl(d.name) || '', place ? tl(place) : ''].filter(Boolean).join(' · ')), T(o.why, o.params));
    const k = memo.count[o.action.type] > 2 ? P.again : 1;                       // an order the audience has seen several times goes quicker
    const before = game.state.stats?.actions ?? 0; const sent = () => app.game === game && (game.state.stats?.actions ?? 0) > before;
    if (o.place) { game.select(o.place, { fly: true }); await wait(1.4 * k); } else if (!game.view().national) game.select(null);
    if (game.busy() || game.ended() || topModal()) return;                    // something more urgent has come up: the order waits
    if (!(memo.count[o.action.type] > 0) && await hand.order(o.action, d)) await wait(0.35);
    // a costly or irreversible order asks once more
    for (let i = 0; i < 2 && !sent(); i++) { const ask = topModal(); const yes = ask && !$('[data-hud="decision"]', ask) && $('.modal-foot .btn-primary, .modal-foot .btn-danger', ask); if (!yes) break; await wait(1); await hand.press(yes); await wait(0.5); }
    if (!sent() && app.game === game && !game.busy() && !game.ended()) {
      const done = game.act(o.action, d); await wait(0.3); const yes = topModal() && $('[role="alertdialog"] .btn-primary, [role="alertdialog"] .btn-danger', topModal()); if (yes) { await wait(1); await hand.press(yes); }
      await Promise.race([Promise.resolve(done).catch(() => {}), wait(2)]);
    }
    given(memo, o, game.view().day);
    await wait(0.9 * k); const sheet = $('[data-hud="sheet"]'); if (shown(sheet) && !topModal()) await hand.press($('.sheet-head .icon-btn', sheet));
  }
  /** Nothing to order: show the audience round the room. */
  async function tour(game) {
    const v = game.view(); const hot = v.countries.filter((c) => c.newCases7 > 0).sort((a, b) => b.newCases7 - a.newCases7);
    const stops = [
      async () => { if (hot[0]) { game.select(hot[0].id, { fly: true }); await wait(5); game.select(null); } },
      async () => { const ids = ['reported', 'trust', 'infection']; for (const id of ids) { if (game.busy() || topModal()) return; game.setLayer(id); await wait(2.6); } },
      async () => { const b = $('[data-hud="btn-tech"]'); if (shown(b)) { await hand.press(b); await wait(4.5); } },
      async () => { if (hot[1]) { game.select(hot[1].id, { fly: true }); await wait(5); game.select(null); } },
      async () => { const b = $('[data-hud="btn-log"]'); if (shown(b)) { await hand.press(b); await wait(3.5); } },
    ];
    await stops[toured++ % stops.length]();
  }

  /** The same picture for a minute and a half, with nobody at the controls: turn the page in whatever way it takes. */
  function unstick() {
    const sig = [app.game?.view?.().day, topModal()?.innerText.length, $('.cf')?.innerText.length, $('.debrief')?.dataset.page, $('.rv-layer [aria-selected="true"]')?.id, app.cine?.current?.()?.beat, $('#subtitle-root')?.textContent].join('|');
    if (sig !== stuck.sig || paused || yours) { stuck = { sig, at: now() }; return; }
    if (now() - stuck.at < 90) return;
    console.warn('[demo] nothing has moved for 90 s: skipping on'); stuck.at = now(); skipPart(); for (const r of app.game?.holds?.() ?? []) if (r !== 'flow') app.game.resume(r);
  }

  async function mission(p, n) {
    program = p; memo = createMemo(); casesTaken = 0; caseNow = null; say('demo.now.start');
    starting = app.startGame({ config: configOf(p, seed ? `${seed}-${n}` : `demo-${Date.now().toString(36)}`) });
    let session; try { session = await starting; } finally { starting = null; }
    if (!session) throw new Error('the mission did not start');
    // over when the title is back; a mission in two parts (境外起源) changes sessions on the way
    for (let idle = 0; idle < 8;) { if (app.session || document.documentElement.dataset.cine === 'on' || app.ui.router.current() !== 'title') { idle = 0; unstick(); await step(); } else { idle++; await wait(0.25); } }
  }
  async function run() {
    try {
      for (let n = 1; ; n++) {
        await mission(program, n);
        if (!loop) break;
        const next = programAfter(program.id); hand.hide();
        for (let s = NEXT_IN; s > 0; s--) { bar.now(T(() => t('demo.now.next', { n: s, what: t(next.labelKey) })), null); await wait(1); if (skip) { skip = false; break; } }
        program = next;
      }
      end(); app.ui.toasts.show({ tone: 'success', title: T('demo.over'), message: T('demo.over.note') });
    } catch (e) {
      if (e instanceof Stopped) return;
      console.error('[demo]', e); await leave(); app.ui.toasts.show({ tone: 'warning', title: T('demo.failed') });
    }
  }
  /** Put everything back. The title is drawn again so that it shows the real career and the real saves. */
  function end() {
    if (over) return; over = true;
    for (const off of offs.splice(0)) off?.(); hand.destroy(); bar.destroy(); document.documentElement.classList.remove('is-demo');
    for (const f of release) f(); if (running === demo) running = null;
    app.bus.emit('ui:resize', { w: innerWidth, h: innerHeight }); if (!app.session && app.ui.router.current() === 'title') app.ui.router.reset('title');
  }
  /**
   * The one way out while a mission may be open, whether somebody pressed Stop or something broke. The session is closed
   * first: its last autosave still belongs to the demo. Only then are the real career and the real saves let go.
   */
  let leaving = null; let starting = null;
  const leave = () => (leaving ??= close());
  async function stop() { if (!over) await leave(); }
  async function close() {
    bar.busy();
    await starting?.catch?.(() => {});   // a mission still being set up would otherwise open after the saves are let go
    app.cine?.skip?.(); $('[data-campaign="beat-skip"]')?.click();
    for (const m of $$('.modal-backdrop')) m.inert = true;
    try { await app.quitToTitle(); } finally { for (const m of $$('.modal-backdrop, .cf, .debrief, .rv-layer')) m.remove(); end(); }
  }
  const demo = { stop, pause, resume, skip: skipPart, program: () => program.id, state: () => ({ paused, yours, over, orders: { ...memo.count } }), done: null };
  demo.done = run();
  return demo;
}

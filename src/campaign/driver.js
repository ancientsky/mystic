// Generic driver for campaigns that are written as a RUNNER: a pure state machine that returns commands
// (src/data/mystery/runner.js, src/data/cyber/runner.js; MYSTERY_BIBLE §9, CYBER_BIBLE §14). The driver performs the
// commands through the controller's campaign context and never looks at the hidden truth: everything that is shown
// before the epilogue comes from runner.view().
//
//   createRunnerCampaign(app, {
//     id, kind,                         'mystery' | 'cyber' (only used for strings and data attributes)
//     runner, config, content,          the pack's runner and the complete createGame config / content
//     chapters: (id) => caseFile,       Case File definitions
//     beats, acts,                      the pack's BEATS and ACTS arrays
//     titleKey,                         campaign title (kicker of title cards)
//     hud,                              HUD contributions (docs/CAMPAIGN_API.md §3)
//     delegate: (id) => commands,       runner.skipChapter / runner.delegateChapter
//     observe: (view, hour) => obs,     extra fields for runner.tick
//     hourly: bool,                     forward the hour clock to runner.onClock
//     pace: (day, runnerView) => s,     seconds per day (optional)
//     present: { checkpoint, incident, incidentClosed, statement, interlude },   optional presenters (ctx, command)
//     conclude: (summary) => model,     normalised debrief model (first place the truth is named)
//     debrief: (ctx, model) => Promise<next>,
//     state,                            driver state from a save
//   }) → plugin (docs/CAMPAIGN_API.md §3) with `.story` for the campaign's panels
import { playEpilogue } from './epilogue.js';
import { counterfactualOf } from './counterfactual.js';
import { loc, locNow } from './loc.js';

const MAX_HISTORY = 400;

export function createRunnerCampaign(app, o) {
  const { runner } = o;
  const beatById = new Map((o.beats || []).map((b) => [b.id, b]));
  const actById = new Map((o.acts || []).map((a) => [a.id, a]));
  const saved = o.state && typeof o.state === 'object' ? o.state : {};
  // driver-side memory: what the panels need that the runner does not keep
  const mem = {
    history: Array.isArray(saved.history) ? saved.history.slice(-MAX_HISTORY) : [],     // [{ d, … }] one row per day
    guided: saved.guided === true,
    reports: Array.isArray(saved.reports) ? saved.reports.slice(-12) : [],             // checkpoint commands, as received
    seenEvidence: Array.isArray(saved.seenEvidence) ? saved.seenEvidence.slice(-400) : [],
    unread: Number.isFinite(saved.unread) ? saved.unread : 0,
    result: null,
  };
  let ctx = null; let offering = null; let concluded = false; let destroyed = false;
  const listeners = new Set();
  const changed = () => { for (const fn of [...listeners]) { try { fn(); } catch (e) { console.error(e); } } };

  const beatOf = (id) => {
    const b = beatById.get(id); if (!b) return { id };
    // the pack names a generic mood and room; the campaign's cue sheet (o.scoreBeat) may restate them in its own themes
    const sc = (o.scoreBeat && o.scoreBeat(id, b)) || {};
    return { id, lines: b.narration || [], shots: b.shots || [], music: sc.music || b.music || null, ambience: b.ambience || null, place: sc.place || b.ambience || null, placeLevel: sc.placeLevel, stinger: sc.stinger || null, cues: sc.cues || null,
      title: b.title || null, sub: b.sub || null, letterbox: b.letterbox !== false };
  };

  // ------------------------------------------------------------------ commands
  function perform(cmds) { if (destroyed || !ctx) return; for (const c of cmds || []) { try { one(c); } catch (e) { console.error(`[campaign:${o.id}] command ${c?.type}`, e); } } syncEvidence(); changed(); }
  function one(c) {
    switch (c?.type) {
      case 'beat': {
        const set = o.setBefore?.(c.id);                // a set piece that precedes this beat (docs/CINE_API.md)
        if (set) ctx.queue.beat({ id: set.id, ctx: set.ctx || {} });
        ctx.queue.beat(beatOf(c.id)); break;
      }
      case 'act': {
        const a = actById.get(c.id);
        ctx.queue.enqueue(async () => { ctx.audio?.sfx('sub.drop', { gain: 0.7 }); });
        const title = a ? loc(a.name) : ''; const sub = a?.premise ? loc(a.premise) : '';
        ctx.queue.titleCard({ kicker: loc(o.titleKey), title, sub, seconds: 4.6, tone: o.kind,
          cine: (c.index ?? 0) > 1 ? { id: `act:${o.id}-${c.index ?? c.id}`, ctx: { n: c.index, title: a ? locNow(a.name) : '', sub: a?.premise ? locNow(a.premise) : '', route: app.cine?.routeSoFar?.() ?? [] } } : null });
        if (a) ctx.hud.log({ key: 'campaign.log.act', params: { name: locNow(a.name) }, sev: 'info', type: 'news' });
        break;
      }
      case 'chapter': offer(c); break;
      case 'triggerEvent': ctx.sim.triggerEvent(c.id, { delay: c.delay || 0 }); break;
      case 'applyHook': ctx.sim.applyHook({ hook: c.hook, strength: c.strength }); break;
      case 'action': ctx.sim.apply(c.action, { soft: true }); break;
      case 'checkpoint': { const rep = JSON.parse(JSON.stringify(c)); if (!rep.board) { try { rep.board = JSON.parse(JSON.stringify(runner.view().board)); } catch { /* no snapshot */ } } try { rep.recap = JSON.parse(JSON.stringify(o.recap?.(c) ?? null)); } catch (e) { rep.recap = null; console.warn(`[campaign:${o.id}] recap`, e); } mem.reports.push(rep); c = rep; } if (mem.reports.length > 12) mem.reports.shift(); o.present?.checkpoint?.(ctx, c, api); break;
      case 'incident': o.present?.incident?.(ctx, c, api); break;
      case 'incidentClosed': o.present?.incidentClosed?.(ctx, c, api); break;
      case 'statement': o.present?.statement?.(ctx, c, api); break;
      case 'interlude': {
        o.present?.interlude?.(ctx, c, api);
        ctx.queue.enqueue(async () => { await ctx.clock.fastForward(c.toDay, {}); });
        break;
      }
      case 'revealBoard': {
        // the engine judges every standing commitment once, just before the epilogue (SIM_API §15); its verdict news
        // stays out of the feed (filterEvent): the debrief is where the truth is named
        try { if (typeof ctx.sim.api.revealBoard === 'function') { ctx.sim.api.revealBoard(ctx.sim.state, ctx.sim.world); ctx.hud.refresh(); } } catch (e) { console.warn(`[campaign:${o.id}] revealBoard`, e); }
        break;
      }
      case 'epilogue': ctx.queue.enqueue(() => finish()); break;
      default: break;
    }
  }

  function offer(c) {
    if (offering === c.id) return;
    offering = c.id;
    const def = o.chapters(c.id);
    ctx.queue.caseFile(def, { vars: c.vars, optional: !!c.optional, skipNote: c.skipNote, kicker: loc(o.titleKey), score: o.chapterScore ? o.chapterScore(c.id) : null }).then((result) => {
      if (offering === c.id) offering = null;
      if (destroyed || !result) return;
      if (result.delegated) { perform(o.delegate ? o.delegate(c.id) : []); ctx.save.autosave(); return; }
      if (result.unavailable || result.failed) {
        // the Case File player could not be loaded: never dead-end the story — the deputy's outcome, or a neutral one
        const cmds = o.delegate ? o.delegate(c.id) : [];
        perform(cmds.length ? cmds : runner.onChapterResult(c.id, { endingId: 'unknown', score: 0, effects: [] }));
      }
    });
  }

  function finish() {
    if (concluded || destroyed) return;
    concluded = true;
    let model = null;
    try { const sum = ctx.sim.summarize(); model = o.conclude(sum); if (model && !model.cf) model.cf = counterfactualOf(sum); } catch (e) { console.error(`[campaign:${o.id}] conclude`, e); }
    mem.result = model;
    ctx.finish(model ? { endingId: model.endingId, tone: model.tone } : null);
  }

  // ------------------------------------------------------------------ evidence notices
  function syncEvidence() {
    let v; try { v = runner.view(); } catch { return; }
    const fresh = (v.evidence || []).filter((e) => !mem.seenEvidence.includes(e.id));
    if (!fresh.length) return;
    for (const e of fresh) mem.seenEvidence.push(e.id);
    mem.unread = Math.min(99, mem.unread + fresh.length);
    if (!ctx || runner.phase !== 'running') return;
    // first evidence of a run: the board is taught once, before the first checkpoint scores it (never again in this run)
    if (!mem.guided && api.hud?.panels?.some((p) => p.id === 'board')) {
      mem.guided = true;
      ctx.queue.card({ kicker: loc('campaign.guide.kicker'), title: loc('campaign.guide.title'), size: 'sm', tone: 'info',
        body: [loc('campaign.guide.1'), loc('campaign.guide.2'), loc('campaign.guide.3')],
        actions: [{ id: 'open', labelKey: 'campaign.guide.open', primary: true, icon: 'search' }, { id: 'later', labelKey: 'campaign.guide.later' }] })
        .then((pick) => { if (pick === 'open') { try { ctx.hud.openPanel('board'); } catch { /* optional */ } } });
    }
    const first = fresh[0];
    ctx.audio?.sfx(o.evidenceSfx || 'paper', { gain: 0.7 });
    ctx.hud.log({ key: fresh.length > 1 ? 'campaign.log.evidenceN' : 'campaign.log.evidence', params: { title: locNow(first.title), n: fresh.length }, sev: 'info', type: 'intel' });
    ctx.hud.toast({ tone: 'info', title: loc(fresh.length > 1 ? 'campaign.toast.evidenceN' : 'campaign.toast.evidence', { n: fresh.length }), text: loc(first.title), timeout: 5200 });
  }

  const obsOf = (view, hour) => ({ day: view.day, hour, ended: !!view.ended, trigger: view.ended?.trigger ?? null, pending: view.pendingDecisions.length, ...(o.observe ? o.observe(view, hour) : {}) });
  function record(view) {
    if (!o.sample) return;
    const last = mem.history[mem.history.length - 1];
    if (last && last.d >= view.day) return;
    let row = null; try { row = o.sample(view, runner.view()); } catch { row = null; }
    if (row) { mem.history.push({ d: view.day, ...row }); if (mem.history.length > MAX_HISTORY) mem.history.shift(); }
  }
  function pace(view) { if (!o.pace) return; const s = o.pace(view.day, runner); if (Number.isFinite(s) && Math.abs(s - ctx.clock.secondsPerDay()) > 0.01) ctx.clock.setSecondsPerDay(s); }

  /** Run a runner call that returns { ok, reason?, commands } and perform its commands. */
  function run(fn) {
    let r;
    try { r = fn(); } catch (e) { console.error(`[campaign:${o.id}]`, e); return { ok: false, reason: 'error' }; }
    if (r?.commands?.length) perform(r.commands); else { syncEvidence(); changed(); }
    if (r?.ok) ctx?.hud.refresh();
    return r || { ok: false };
  }

  const api = {
    id: o.id, kind: o.kind, config: o.config, content: o.content, ownsEnding: true, briefing: false,
    hud: o.hud,
    /** What the campaign's panels use. Never exposes the runner's state, only its view. */
    story: {
      kind: o.kind, runner: { view: () => runner.view() }, result: () => mem.result,
      view: () => runner.view(), history: () => mem.history, reports: () => mem.reports,
      unread: () => mem.unread, markRead() { if (mem.unread) { mem.unread = 0; changed(); ctx?.hud.refresh(); } },
      onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
      run, perform,
      hour: () => ctx?.clock.hour() ?? 0,
      ctx: () => ctx,
    },

    /** Steps for the pacing director's suggestions and the H card (docs/PACING.md): the board comes first in a story. */
    nextSteps() {
      if (!api.hud?.panels?.some((p) => p.id === 'board') || runner.phase !== 'running') return [];
      return mem.unread > 0 ? [{ key: 'campaign.guide.step.unread', params: { n: mem.unread }, panel: 'board' }] : [{ key: 'campaign.guide.step.board', params: {}, panel: 'board' }];
    },

    onStart(c, { restored }) {
      ctx = c;
      pace(c.sim.view());
      if (!restored) { perform(runner.begin()); if (o.onFresh) { try { o.onFresh({ run }); } catch (e) { console.warn(`[campaign:${o.id}] onFresh`, e); } } return; }
      for (const e of runner.view().evidence || []) if (!mem.seenEvidence.includes(e.id)) mem.seenEvidence.push(e.id);
      if (runner.phase === 'epilogue' || runner.phase === 'done') { c.queue.enqueue(() => finish()); return; }
      // saves from before v0.5.4 may hold decisions the breather kept back for weeks: their text speaks of days long gone.
      // They leave the queue, and the runner asks again only what still fits today (#33)
      try {
        const q = c.sim.state?.events?.queue; const late = Array.isArray(q) ? q.filter((x) => x.day < c.sim.state.day - 1 && (runner.state.fired || []).includes(x.id)).map((x) => x.id) : [];
        if (late.length && runner.withdraw) { for (let i = q.length - 1; i >= 0; i--) if (late.includes(q[i].id)) q.splice(i, 1); runner.withdraw(late); }
      } catch (e) { console.warn(`[campaign:${o.id}] late decisions`, e); }
      // a chapter that was open when the game was saved is offered again (its progress is in the save)
      if (runner.blocked) perform([{ type: 'chapter', id: runner.blocked, vars: o.chapterVars?.() }]);
      changed();
    },

    onDay(c, simEvents) {
      ctx = c;
      const view = c.sim.view();
      let r = null;
      try { r = runner.onSimEvents(simEvents); } catch (e) { console.error(e); }
      if (o.afterSimEvents) { try { o.afterSimEvents(c, r, api); } catch (e) { console.error(e); } }
      if (runner.phase === 'running') { perform(runner.tick(obsOf(view, c.clock.hour()))); record(view); pace(view); }
      else syncEvidence();
    },

    onHour(c, hour) { ctx = c; if (o.hourly && runner.phase === 'running' && typeof runner.onClock === 'function') { const cmds = runner.onClock(hour); if (cmds.length) perform(cmds); else changed(); } },

    filterEvent: o.filterEvent,

    onDecision(c, eventId, choiceId) {
      ctx = c;
      let r = null;
      try { r = runner.onDecision(eventId, choiceId); } catch (e) { console.error(e); }
      if (r?.commands?.length) perform(r.commands); else { syncEvidence(); changed(); }
    },

    onCaseResult(c, caseId, result) {
      ctx = c;
      if (offering === caseId) offering = null;
      if (!result || result.aborted) return;
      perform(runner.onChapterResult(caseId, result));
    },

    async onEnd(c, summary) {
      ctx = c;
      let model = mem.result;
      if (!model) { try { model = o.conclude(summary); concluded = true; mem.result = model; } catch (e) { console.error(e); } }
      if (model && !model.cf) { try { model.cf = counterfactualOf(summary); } catch { /* optional */ } }
      if (!model) return { handled: true, next: 'title' };
      let next = 'title';
      if (model) await playEpilogue(app, model, { summary });
      try { next = await o.debrief(c, model, api); } catch (e) { console.error(`[campaign:${o.id}] debrief`, e); }
      return { endingId: model.endingId, tone: model.tone, handled: true, next: next || 'title' };
    },

    serialize() { return { v: 1, runner: JSON.parse(JSON.stringify(runner.state)), history: mem.history, reports: mem.reports, seenEvidence: mem.seenEvidence, unread: mem.unread, guided: !!mem.guided }; },
    destroy() { destroyed = true; listeners.clear(); },
  };
  return api;
}

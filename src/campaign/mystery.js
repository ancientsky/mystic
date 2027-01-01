// 「未明」 UNKNOWN as a campaign plugin (docs/CAMPAIGN_API.md): binds the mystery pack's runner to the generic driver.
// The hidden package id is read here only to rebuild the engine content and to settle the epilogue; it is never put
// into anything the HUD renders before the debrief.
import { storyNodes, interlude } from './recap.js';
import * as P from '../data/mystery/index.js';
import { t } from '../i18n/index.js';
import { createRunnerCampaign } from './driver.js';
import { registerStrings, loc, locNow } from './loc.js';
import { recapLines, recapVoice, delegatedOf, reachedAct, srcLabel, actRoman, seenList, rememberSeen, STORY_FILTER, toneMeter } from './shared.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const ACT_KEY = (a) => (typeof a === 'number' ? `act${a}` : a === 'prologue' ? 'act1' : a);
/** What a checkpoint may say before the reveal: how far the work has come, never whether it is right. The score itself would give the answer away. */
const progressOf = (e) => ({ n: e.evidence, c: e.committed, a: e.axes });
const actDef = (id) => P.ACTS.find((a) => a.id === id);
const VOICES = () => ['nwosu', 'hsu', 'haddad'].map((id) => { const { name, role } = P.CAST_BY_ID[id]; return { name, role }; });

export async function createMysteryCampaign(app, { seed, options = {}, state } = {}) {
  registerStrings(P.MYSTERY_TEXT);
  const s0 = state?.runner || null;
  const theSeed = String(s0?.campaign?.seed ?? seed ?? Date.now().toString(36));
  const seen = seenList(app, 'unknown');
  const want = typeof options.pkg === 'string' && seen.includes(options.pkg) ? options.pkg : undefined;      // only a truth already met may be chosen
  const built = P.buildMysteryConfig(theSeed, { pkg: s0?.campaign?.pkg ?? want, exclude: s0 || want ? undefined : seen.length < P.TRUTH_PACKAGES.length ? seen : undefined, difficulty: options.difficulty });
  const runner = P.createMysteryRunner(s0 ? { state: s0 } : { seed: theSeed, pkg: built.pkg });
  const notes = state?.notes && typeof state.notes === 'object' && Array.isArray(state.notes.bought) ? { bought: state.notes.bought.filter((x) => typeof x === 'string').slice(0, 64) } : { bought: [] };
  let plugin = null;
  const story = () => plugin.story;

  // ---- the Evidence Board model (what src/ui/campaign/board.js draws)
  /** The engine's purse ({ funds, pc }) while a game is running; null headless before the first view. */
  const engineRes = () => { try { const r = story().ctx()?.sim.view()?.resources; return r && Number.isFinite(r.funds) ? { funds: r.funds, pc: r.pc } : null; } catch { return null; } };
  const board = {
    axes: P.HYPOTHESIS_AXES, chips: P.BOARD_RULES.chips, minChips: P.BOARD_RULES.commit.minChips,
    state() {
      const v = runner.view(); const act = actDef(v.act); const key = ACT_KEY(v.act);
      const drift = !v.commits.route ? P.BOARD_RULES.drift[key] : null;
      const next = act && act.index >= 1 ? t('campaign.board.next', { act: locNow(act.name), day: act.days[1] }) + (drift?.cred ? ` ${t('campaign.board.nextDrift', { axis: locNow(P.HYPOTHESIS_AXES[0].name), n: Math.abs(drift.cred) })}` : '') : t('campaign.board.nextNone');
      return {
        alloc: v.board, cred: v.meters.cred, proof: Math.round(v.meters.proof), proofLevels: P.BOARD_RULES.proofLevels, next,
        locked: v.phase !== 'running' || !v.mandate || v.act === 'prologue',
        commits: Object.fromEntries(Object.entries(v.commits).map(([k, c]) => [k, { option: c.option, since: t('campaign.board.since', { act: actRoman(c.act) }) }])),
        // one budget: the engine is the treasury (the top bar shows it); the board repeats it so a price can be judged in place
        ledger: (() => { const r = engineRes(); return r ? [{ label: t('campaign.ledger.funds'), value: Math.round(r.funds) }, { label: t('campaign.ledger.pc'), value: Math.round(r.pc) }] : []; })(),
        unlocked: v.actions.map((a) => ({ id: a.id, axis: a.axis, name: a.name, desc: a.desc, buyable: true, done: notes.bought.includes(a.id),
          costLabel: [a.cost.funds ? t('campaign.cost.funds', { n: a.cost.funds }) : '', a.cost.pc ? t('campaign.cost.pc', { n: a.cost.pc }) : '', a.cost.days ? t('campaign.cost.days', { n: a.cost.days }) : ''].filter(Boolean).join(' · ') })),
        evidence: v.evidence.map((e) => ({ id: e.id, grade: e.grade, title: e.title, text: e.text, act: e.act, srcLabel: srcLabel(e.src), actLabel: e.act ? t('campaign.board.actN', { n: actRoman(e.act) }) : '' })),
        hasProvenance: false,
      };
    },
    setAllocation: (axis, chips) => story().run(() => runner.setAllocation(axis, chips)),
    commit(axis, opt) { const r = story().run(() => runner.commit(axis, opt)); if (r?.ok) story().ctx()?.audio?.sfx('stamp'); return r; },
    revoke: (axis) => story().run(() => runner.revoke(axis)),
    buy(id) { const r = story().run(() => runner.act(id, engineRes() || {})); if (r.ok && !notes.bought.includes(id)) notes.bought.push(id); return r; },
    commitTerms(axisId, optId) {
      const key = ACT_KEY(runner.view().act); const c = P.BOARD_RULES.commit;
      return {
        lines: [{ tone: 'good', text: t('campaign.board.commit.right', { n: c.credRight[key] ?? 0 }) }, { tone: 'bad', text: t('campaign.board.commit.wrong', { n: Math.abs(c.credWrong[key] ?? 0) }) }, { text: t('campaign.board.commit.later') }],
        unlocks: P.TARGETED_ACTIONS.filter((a) => a.axis === axisId && a.option === optId).map((a) => a.name),
      };
    },
    revokeTerms() { const c = P.BOARD_RULES.commit.revokeCost; return t('campaign.board.revoke.costMystery', { cred: Math.abs(c.cred), pc: Math.abs(c.pc), days: c.days }); },
    reasonKey: (r) => (['committed', 'invalid', 'confidence', 'locked', 'funds', 'pc', 'none'].includes(r) ? `campaign.reason.${r}` : 'campaign.reason.generic'),
    reports() {
      return story().reports().map((r) => {
        const a = actDef(r.act); const e = r.entry || {};
        const lines = Number.isFinite(e.evidence) ? [{ text: t('campaign.report.progress', progressOf(e)) }] : [];
        if (e.drift?.cred) lines.push({ tone: 'bad', text: t('campaign.report.drift', { n: Math.abs(e.drift.cred) }) });
        lines.push(...recapLines(r.recap)); const voice = recapVoice(r.recap); if (voice) lines.push({ text: voice.replace(/\n+/g, ' ') });
        lines.push({ text: t('campaign.report.sealed') });
        return { title: t('campaign.report.title', { act: a ? locNow(a.name) : '' }), sub: a ? t('campaign.dayN', { n: a.days[1] }) : '', lines };
      });
    },
  };

  function conclude(summary) {
    // settle on a copy: the live runner is not mutated, so a reload before the debrief cannot settle twice
    const r = P.createMysteryRunner({ state: clone(runner.state) }).conclude(summary);
    const reports = story().reports();
    const axes = P.HYPOTHESIS_AXES.map((a) => {
      const c = r.board.commits[a.id]; const top = Object.entries(r.board.final[a.id] || {}).sort((x, y) => y[1] - x[1])[0];
      return { id: a.id, name: a.name, options: a.options, truth: r.truth.answers[a.id], commit: c ? { option: c.option, act: actRoman(c.act) } : null, lean: top ? { option: top[0], chips: top[1] } : null, final: r.board.final[a.id], points: r.board.score.perAxis?.[a.id] ?? null };
    });
    const full = (list) => list.map((e) => P.EVIDENCE_BY_ID[e.id]).filter(Boolean);
    return {
      kind: 'mystery', campaignId: 'unknown', titleKey: 'campaign.unknown.title', endingId: r.ending.id, tone: r.tone, title: r.ending.title, text: r.ending.text,
      truth: { id: r.truth.id, code: r.truth.code, name: r.truth.name, logline: r.truth.logline, reveal: r.truth.reveal || [],
        fingerprint: Object.entries(r.truth.fingerprint || {}).map(([k, text]) => ({ labelKey: `campaign.fp.${k}`, text })) },
      // "proved": the decisive tool hit, or the proof ladder reached its top rung (the pack's flag covers only the first)
      revealed: !!r.revealed || (r.meters?.proof ?? 0) >= P.BOARD_RULES.proofLevels.length - 1,
      axes,
      story: storyNodes({ axes, commits: r.board.commits, found: runner.state.campaign.evidence.map((id) => P.EVIDENCE_BY_ID[id]).filter(Boolean), missed: full(r.missed), rules: P.BOARD_RULES.commit, speakers: VOICES(),
        reached: reachedAct(reports), delegated: delegatedOf(runner.state.campaign.flags, P.CHAPTERS.map((x) => x.id)), chapters: Object.fromEntries(P.CHAPTERS.map((x) => [x.id, x.title])) }),
      chips: P.BOARD_RULES.chips,
      replay: reports.filter((x) => x.board).map((x) => ({ label: actDef(x.act)?.name, board: x.board, points: x.entry?.points ?? null })),
      score: { calibration: r.board.calibration, points: r.board.score.points, max: r.board.score.max, wrongCommits: r.board.wrongCommits },
      clues: r.clues, herrings: r.herrings, missed: r.missed,
      fates: Object.entries(r.fates || {}).filter(([, f]) => f?.text).map(([id, f]) => ({ name: P.CAST_BY_ID[id]?.name, role: P.CAST_BY_ID[id]?.role, text: f.text })),
      stats: [
        { labelKey: 'campaign.meter.cred', value: Math.round(r.meters.cred) }, { labelKey: 'campaign.meter.believed', value: Math.round(r.meters.believed) },
        { labelKey: 'campaign.board.proof', value: locNow(P.BOARD_RULES.proofLevels[Math.round(r.meters.proof)] || '') },
        ...(summary?.deaths ? [{ labelKey: 'campaign.stat.deaths', value: Math.round(summary.deaths.actual), big: true }, { labelKey: 'campaign.stat.counterfactual', value: Math.round(summary.deaths.counterfactual), big: true }] : []),
      ],
      stings: (r.stings || []).filter(Boolean),
      unlocks: { archive: P.CHAPTERS.map((c) => c.id), total: P.TRUTH_PACKAGES.length },
      replayOptions: { ...(options?.difficulty ? { difficulty: options.difficulty } : {}), ...(options?.mode ? { mode: options.mode } : {}) },
    };
  }

  plugin = createRunnerCampaign(app, {
    recap: (c) => interlude({ axes: P.HYPOTHESIS_AXES, commits: runner.state.campaign.commits, found: runner.state.campaign.evidence.map((id) => P.EVIDENCE_BY_ID[id]).filter(Boolean), act: c.act, speakers: VOICES() }),
    setBefore: (id) => (id === 'beat.reveal' ? { id: 'set:reveal' } : null),
    id: 'unknown', kind: 'mystery', runner, config: built.config, content: built.content, state,
    chapters: (id) => P.CHAPTER_BY_ID[id], beats: P.BEATS, acts: P.ACTS, titleKey: 'campaign.unknown.title',
    delegate: (id) => runner.skipChapter(id),
    chapterVars: () => P.logic.packageVars(runner.state.campaign.pkg),
    filterEvent: STORY_FILTER,
    // the cue sheet: the UNKNOWN theme never cadences until the truth is proved; reversals land in silence first
    scoreBeat(id, b) {
      const x = b.music?.intensity ?? 0.3; const own = (mood, k = x) => ({ mood, intensity: k, theme: 'unknown' });
      switch (id) {
        case 'beat.cold-open': return { music: { mood: 'mystery', intensity: 0.12 }, place: 'space' };
        case 'beat.title': return { music: { mood: 'mystery', intensity: 0.3 }, stinger: 'question' };
        case 'beat.board': return { music: { mood: 'investigation', intensity: 0.25 }, cues: [{ sfx: 'paper', delay: 800 }] };
        case 'beat.second-point': return { music: { mood: 'mystery', intensity: 0.45 }, stinger: 'discovery' };
        case 'beat.conviction': return { music: { mood: 'investigation', intensity: 0.55 } };
        case 'beat.reversal-1': return { music: { mood: 'none', intensity: 0 }, place: 'empty-room', placeLevel: 0.4, stinger: 'badnews' };
        case 'beat.reversal-2': return { music: own('crisis'), stinger: 'badnews' };
        case 'beat.reveal': return { music: { mood: 'hope', intensity: 0.35, theme: 'unknown' }, stinger: 'reveal' };
        case 'beat.no-reveal': return { music: { mood: 'mystery', intensity: 0.2 }, stinger: 'question' };
        case 'beat.hearing': return { music: { mood: 'briefing', intensity: 0.4, theme: 'main' }, place: 'press-room' };
        case 'beat.run-out': return { music: { mood: 'mystery', intensity: 0.15 }, place: 'wind-coast', placeLevel: 0.4 };
        case 'beat.aar': return { music: { mood: 'elegy', intensity: 0.12 }, place: 'archive' };
        case 'beat.sting': return { music: { mood: 'none', intensity: 0 }, place: 'space', stinger: 'question' };
        default: return { music: own(b.music?.mood === 'calm' ? 'mystery' : b.music?.mood || 'mystery') };
      }
    },
    present: {
      checkpoint(ctx, c) {
        const a = actDef(c.act); const e = c.entry || {}; const name = a ? locNow(a.name) : '';
        ctx.hud.log({ key: 'campaign.log.checkpoint', params: { act: name }, sev: 'info', type: 'news' });
        ctx.queue.card({ kicker: loc('campaign.report.kicker'), title: loc(() => t('campaign.report.title', { act: a ? locNow(a.name) : '' })), skin: 'report', size: 'md',
          body: [Number.isFinite(e.evidence) ? loc('campaign.report.progress', progressOf(e)) : null, e.drift?.cred ? loc('campaign.report.drift', { n: Math.abs(e.drift.cred) }) : null, c.recap ? { report: recapLines(c.recap) } : null, recapVoice(c.recap), loc('campaign.report.sealed')] });
      },
    },
    conclude,
    debrief: async (ctx, model) => { rememberSeen(app, 'unknown', model.truth.id); const m = await import('../ui/campaign/debrief.js'); const sn = seenList(app, 'unknown'); try { const cf = await import('../casefile/index.js'); cf.unlockCases?.(app, model.unlocks.archive); } catch { /* archive optional */ } return m.showDebrief(app, model, { seen: sn, replay: P.TRUTH_PACKAGES.filter((p) => sn.includes(p.id)).map((p) => ({ id: p.id, code: p.code, name: p.name })) }); },
    hud: null,
  });
  plugin.story.board = board;
  // globe look: the unknown-pathogen grade until the proof ladder is climbed; missing data drains colour
  plugin.look = () => { const m = runner.view().meters; const top = P.BOARD_RULES.proofLevels.length - 1; return { grade: m.proof >= top ? null : 'mystery', amount: 0.8 - 0.12 * Math.min(top, m.proof || 0), fog: Math.max(0, 0.5 - 0.12 * (m.proof || 0)) }; };
  // the day's music: UNKNOWN theme with long silences, opening out as the proof ladder is climbed; the broken commander's
  // theme takes over when nobody believes the desk any more
  plugin.score = () => { const m = runner.view().meters; const top = P.BOARD_RULES.proofLevels.length - 1; const k = Math.min(1, (m.proof || 0) / top);
    return { mood: k >= 1 ? 'investigation' : 'mystery', theme: k >= 1 ? null : 'unknown', intensity: 0.12 + 0.2 * k, confidence: Math.min((m.cred ?? 100), (m.believed ?? 100)) / 100, place: 'ops-room' }; };
  plugin.story.titleKey = 'campaign.unknown.title';
  plugin.story.act = () => { const v = runner.view(); const a = actDef(v.act); return { name: a?.name, day: v.day, from: a?.days[0] ?? 0, to: a?.days[1] ?? 0, mandate: v.mandate }; };
  const baseSerialize = plugin.serialize;
  plugin.serialize = () => ({ ...baseSerialize(), notes });
  const ui = await import('../ui/campaign/panels.js');
  const m = (id, icon, bad) => toneMeter(id, icon, bad, () => runner.view().meters[id]);
  plugin.hud = {
    panels: [{ id: 'board', labelKey: 'campaign.board.title', kickerKey: 'campaign.unknown.title', icon: 'search', key: 'B', size: 'xl', badge: () => plugin.story.unread(), create: (ctx) => ui.BoardPanel(plugin.story, ctx) }],
    topbarMeters: [m('cred', 'award', 'low'), m('believed', 'megaphone', 'low'), m('heat', 'thermometer', 'high'), m('morale', 'heart', 'low')],
    widgets: [{ id: 'act', slot: 'left-top', create: (ctx) => ui.ActWidget(plugin.story, ctx) }],
  };
  return plugin;
}

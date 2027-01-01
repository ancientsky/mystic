// 「幽靈疫情」 PHANTOM OUTBREAK as a campaign plugin (docs/CAMPAIGN_API.md): binds the cyber pack's runner to the generic
// driver. The hidden variant is read here only to rebuild the engine content and to settle the epilogue. Everything
// the panels show comes from runner.view(): assessed states, never a system's true state or what a response was worth.
import { storyNodes, interlude } from './recap.js';
import * as P from '../data/cyber/index.js';
import { t } from '../i18n/index.js';
import { createRunnerCampaign } from './driver.js';
import { registerStrings, loc, locNow } from './loc.js';
import { recapLines, recapVoice, delegatedOf, reachedAct, srcLabel, actRoman, seenList, rememberSeen, STORY_FILTER, toneMeter } from './shared.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
const VOICES = () => ['mensah', 'hung', 'onodera'].map((id) => { const { name, role } = P.CAST_BY_ID[id]; return { name, role }; });
const actDef = (id) => P.ACTS.find((a) => a.id === id);
const sysDef = (id) => P.SYSTEMS.find((s) => s.id === id);
const CHANNEL = Object.fromEntries(P.CHANNELS.map((c) => [c.id, c]));
/** The campaign clock starts at 04:12 on day 0. */
export const CLOCK_START_H = 4.2;
const HOUR_PACE = 36;             // real seconds per day while the response runs by the hour (1.5 s per hour at ×1)
const QUIET_PACE = 2.5;

export async function createCyberCampaign(app, { seed, options = {}, state } = {}) {
  registerStrings(P.CYBER_TEXT);
  const s0 = state?.runner || null;
  const theSeed = String(s0?.campaign?.seed ?? seed ?? Date.now().toString(36));
  const mode = (s0?.campaign?.mode ?? options.mode) === 'national' ? 'national' : 'global';
  const seen = seenList(app, 'phantom');
  const want = typeof options.variant === 'string' && seen.includes(options.variant) ? options.variant : undefined;
  const exclude = s0 || want ? undefined : seen.length < P.VARIANT_IDS.length ? seen : undefined;
  const built = P.buildCyberConfig(theSeed, { variant: s0?.campaign?.variant ?? want, exclude, mode, difficulty: options.difficulty });
  const runner = P.createCyberRunner(s0 ? { state: s0 } : { seed: theSeed, variant: built.variant, mode });
  const sysName = (id) => { const s = sysDef(id); return s ? (mode === 'national' && s.taiwan ? s.taiwan : s.name) : id; };
  let plugin = null;
  const story = () => plugin.story;
  const stampOf = (hour) => { const h = hour + CLOCK_START_H; const day = Math.floor(h / 24); const hh = Math.floor(h - day * 24); const mm = Math.floor((h - Math.floor(h)) * 60); return { day, hh, mm, text: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` }; };

  // ---- Evidence Board model
  const board = {
    axes: P.HYPOTHESIS_AXES, chips: P.BOARD_RULES.chips, minChips: P.BOARD_RULES.commit.minChips,
    state() {
      const v = runner.view(); const act = actDef(v.act);
      const drift = !v.commits.pathogen ? P.BOARD_RULES.drift[v.act] : null;
      const next = act && act.index >= 1 && act.index <= 4 ? t('campaign.board.next', { act: locNow(act.name), day: act.days[1] }) + (drift?.cred ? ` ${t('campaign.board.nextDrift', { axis: locNow(P.HYPOTHESIS_AXES[0].name), n: Math.abs(drift.cred) })}` : '') : t('campaign.board.nextNone');
      const unlockedLevers = v.levers.filter((l) => l.unlockedBy);
      return {
        alloc: v.board, support: null, cred: v.meters.cred, proof: Math.round(v.meters.proof), proofLevels: P.BOARD_RULES.proofLevels, next,
        locked: v.phase !== 'running' || !v.mandate || v.act === 'prologue',
        commits: Object.fromEntries(Object.entries(v.commits).map(([k, c]) => [k, { option: c.option, since: t('campaign.board.since', { act: actRoman(c.act) }) }])),
        ledger: [{ label: t('campaign.ledger.staff'), value: Math.round(v.meters.staff) }, { label: t('campaign.ledger.pc'), value: Math.round(v.meters.pc) }],
        unlocked: Object.entries(v.commits).flatMap(([axis, c]) => unlockedLevers.filter((l) => l.unlockedBy.some(([a, o]) => a === axis && o === c.option)).map((l) => ({ id: l.id, axis, name: P.LEVER_BY_ID[l.id].name, desc: null, buyable: false, where: t('campaign.board.atDesk') }))),
        evidence: v.evidence.map((e) => ({
          id: e.id, grade: e.grade, title: e.title, text: e.text, act: e.act, prov: e.prov, weight: e.weight,
          provLabel: locNow(P.BOARD_RULES.provenance[e.prov] || P.BOARD_RULES.provenance.unknown).split(/[:：]/)[0],
          srcLabel: srcLabel(e.src), viaLabel: e.via ? t('campaign.board.via', { sys: locNow(sysName(e.via)) }) : '',
          viaTip: e.via && e.weight < 1 ? t('campaign.untrusted.tip', { sys: locNow(sysName(e.via)) }) : '',
          actLabel: e.act ? t('campaign.board.actN', { n: actRoman(e.act) }) : '',
        })),
        hasProvenance: true,
      };
    },
    setAllocation: (axis, chips) => story().run(() => runner.setAllocation(axis, chips)),
    commit(axis, opt) { const r = story().run(() => runner.commit(axis, opt)); if (r?.ok) story().ctx()?.audio?.sfx('stamp'); return r; },
    revoke: (axis) => story().run(() => runner.revoke(axis)),
    commitTerms(axisId, optId) {
      const key = runner.view().act === 'prologue' ? 'act1' : runner.view().act; const c = P.BOARD_RULES.commit;
      return {
        lines: [{ tone: 'good', text: t('campaign.board.commit.right', { n: c.credRight[key] ?? 0 }) }, { tone: 'bad', text: t('campaign.board.commit.wrong', { n: Math.abs(c.credWrong[key] ?? 0) }) }, { text: t('campaign.board.commit.later') }],
        unlocks: Object.entries(P.COMMIT_UNLOCKS).filter(([, need]) => need.some(([a, o]) => a === axisId && o === optId)).map(([lv]) => P.LEVER_BY_ID[lv]?.name).filter(Boolean),
      };
    },
    revokeTerms() { const c = P.BOARD_RULES.commit.revokeCost; return t('campaign.board.revoke.costCyber', { cred: Math.abs(c.cred), pc: Math.abs(c.pc), hours: c.hours }); },
    reasonKey: (r) => (/chips/.test(String(r)) ? 'campaign.reason.confidence' : /committed/.test(String(r)) ? 'campaign.reason.committed' : /invalid/.test(String(r)) ? 'campaign.reason.invalid' : 'campaign.reason.generic'),
    reports() { return story().reports().map(reportOf); },
  };
  const WORTH = { 2: ['good', 'campaign.worth.decisive', 'checkpoint.decisive'], 1: ['good', 'campaign.worth.helps', 'checkpoint.helped'], 0: ['', 'campaign.worth.theatre', 'checkpoint.theatre'], '-1': ['bad', 'campaign.worth.backfired', 'checkpoint.backfired'], '-2': ['bad', 'campaign.worth.backfired', 'checkpoint.backfired'] };
  function reportOf(r) {
    const a = actDef(r.act);
    // one line per response class used in the act: what it turned out to be worth (the truth is not named)
    const seenTool = new Set(); const lines = [];
    for (const x of r.report || []) {
      const k = `${x.src}`; if (seenTool.has(k)) continue; seenTool.add(k);
      const lv = P.LEVER_BY_ID[x.src]; const w = WORTH[String(x.worth)] || WORTH[0];
      const named = P.EVENT_BY_ID?.[x.src]?.title || P.CHAPTER_BY_ID?.[x.src]?.title;   // titles the player has already seen
      const kindOf = srcLabel(String(x.src || '').startsWith('cev.') ? 'event' : String(x.src || '').startsWith('cf.') ? 'chapter' : x.src);
      const what = lv ? locNow(lv.name) : named ? `${kindOf}: ${locNow(named)}` : kindOf;
      lines.push({ tone: w[0], text: `${what} — ${t(w[1])}`, sfx: w[2] });
      if (lines.length >= 14) break;
    }
    if (!lines.length) lines.push({ text: t('campaign.report.nothing') });
    const voice = recapVoice(r.recap); const told = recapLines(r.recap);
    return { title: t('campaign.report.title', { act: a ? locNow(a.name) : '' }), sub: t('campaign.dayN', { n: r.day ?? a?.days[1] ?? 0 }), lines: [...lines, ...told, ...(voice ? [{ text: voice.replace(/\n+/g, ' ') }] : [])], worth: lines, told, voice };
  }

  // ---- the cyber-specific model (levers, integrity, incidents, statements, curves)
  const cyber = {
    systems: P.SYSTEMS.map((s) => s.id), sysName, stampOf,
    meters: () => runner.view().meters,
    integrity() {
      const v = runner.view();
      return v.integrity.map((e) => {
        const s = sysDef(e.id); const stale = e.age != null && s?.ttl ? s.ttl - e.age : null;
        const levers = v.levers.filter((l) => l.channel && CHANNEL[l.channel]?.systems.includes(e.id));
        return { ...e, name: sysName(e.id), carries: s?.carries, paper: s?.paper, stale, levers: levers.map((l) => ({ id: l.id, ok: l.ok, reason: l.reason, name: P.LEVER_BY_ID[l.id].name, hours: l.cost.hours })) };
      });
    },
    fog: () => Math.round(runner.view().meters.fog),
    /** Is a number that comes through this system to be drawn as doubtful? */
    untrusted(sys) { const e = runner.view().integrity.find((x) => x.id === sys); return !e || e.assessed !== 'trusted' || e.assumed; },
    levers() {
      const v = runner.view();
      return v.levers.map((l) => { const d = P.LEVER_BY_ID[l.id]; return { ...l, name: d.name, desc: d.desc, systems: l.channel ? CHANNEL[l.channel]?.systems || [] : null, cooldown: d.cooldown, statement: (d.effects || []).some((e) => e.op === 'statement') }; });
    },
    useLever(id, target) {
      const r = story().run(() => runner.useLever(id, target));
      const c = story().ctx(); const lv = P.LEVER_BY_ID[id];
      if (r.ok && c) {
        c.save.mark('lastLever', { id, hour: c.clock.hour() });
        const res = r.result;
        let detail = t('campaign.lever.done');
        if (res?.kind === 'system') detail = t(res.reading ? `campaign.lever.reading.${res.reading}` : 'campaign.lever.reading.none', { sys: locNow(sysName(res.sys)) });
        // what the desk sounds like: a call that is answered or rings out, a fax, a stamp on paper, boots on a stair
        const heard = res?.kind === 'system' && !!res.reading && res.reading !== 'none' && res.reading !== 'inconclusive';
        if (lv.channel === 'phone' || lv.channel === 'callback' || lv.channel === 'ally' || lv.channel === 'sentinel') c.audio?.cue([['phone.dial', 0, { gain: 0.8 }], [heard || res?.kind !== 'system' ? 'phone.answered' : 'phone.unanswered', 1500, { gain: heard ? 0.9 : 0.6 }]]);
        else if (lv.channel === 'records') c.audio?.cue([['paper', 0], ['stamp', 700]]);
        else if (lv.channel === 'lab') c.audio?.sfx('centrifuge', { gain: 0.8 });
        else if (lv.channel === 'field') c.audio?.cue([['door', 0, { gain: 0.8 }], ['footsteps', 500]]);
        else if (id === 'lv.downtime' || id === 'lv.diversion') c.audio?.cue([['fax', 0, { gain: 0.8 }]]);
        else if ((lv.effects || []).some((e) => e.op === 'statement')) c.audio?.sfx('camera');
        else c.audio?.sfx('keyboard', { gain: 0.8 });
        c.hud.receipt({ ok: true, title: loc(lv.name), detail });
        c.hud.log({ key: 'campaign.log.lever', params: { name: locNow(lv.name) }, sev: 'info', type: 'action' });
      }
      return r;
    },
    contain: (sys) => story().run(() => runner.containSystem(sys)),
    restore: (sys) => story().run(() => runner.restoreSystem(sys)),
    statement(stance, conf, ledger) { return story().run(() => runner.statement(stance, conf, { ledger: !!ledger })); },
    statements: () => runner.view().statements,
    incidents() {
      const v = runner.view(); const now = story().hour();
      return v.incidents.map((i) => { const d = P.INCIDENT_BY_ID[i.id]; return { ...i, name: d.name, sitrep: d.sitrep, dilemma: d.dilemma, systems: d.systems, levers: d.levers.map((id) => ({ id, name: P.LEVER_BY_ID[id]?.name, used: i.used.includes(id) })), left: i.deadlineHour - now, open: !i.outcome }; });
    },
    curves() { const v = runner.view(); return { history: story().history(), narrative: v.narrative, evidence: v.evidence.length, hand: v.evidence.filter((e) => e.prov === 'hand' || e.prov === 'voice').length, untrusted: cyber.untrusted('nndss') }; },
    stances: ['verifying', 'deny', 'confirm', 'silent'],
  };

  function conclude(summary) {
    const r = P.createCyberRunner({ state: clone(runner.state) }).conclude(summary);
    const reports = story().reports();
    const commits = Array.isArray(r.board.commits) ? r.board.commits : Object.entries(r.board.commits || {}).map(([axis, c]) => ({ axis, ...c }));
    const live = runner.view().commits;
    const axes = P.HYPOTHESIS_AXES.map((a) => {
        const c = commits.find((x) => x.axis === a.id) || (live[a.id] ? { option: live[a.id].option, act: live[a.id].act } : null);
        const fin = r.board.final[a.id] || {}; const top = Object.entries(fin).sort((x, y) => y[1] - x[1])[0];
        return { id: a.id, name: a.name, options: a.options, truth: r.truth.answers[a.id], commit: c?.option ? { option: c.option, act: actRoman(c.act) } : null, lean: top ? { option: top[0], chips: top[1] } : null, final: fin, points: r.board.score?.axes?.[a.id]?.points ?? null };
      });
    return {
      kind: 'cyber', campaignId: 'phantom', titleKey: 'campaign.phantom.title', endingId: r.ending.id, tone: r.tone, title: r.ending.title, text: r.ending.text,
      truth: { id: r.truth.id, code: r.truth.code, name: r.truth.name, logline: r.truth.logline, reveal: r.truth.reveal || [],
        fingerprint: Object.entries(r.truth.fingerprint || {}).map(([k, text]) => ({ labelKey: `campaign.fp.${k}`, text })) },
      revealed: true,
      axes,
      story: storyNodes({ axes, commits: Object.fromEntries(axes.map((a) => [a.id, commits.some((x) => x.axis === a.id) ? { ...commits.find((x) => x.axis === a.id), had: live[a.id]?.had } : live[a.id]]).filter(([, c]) => c?.option)), found: runner.view().evidence.map((e) => P.EVIDENCE_BY_ID[e.id]).filter(Boolean), missed: r.missed.map((e) => P.EVIDENCE_BY_ID[e.id]).filter(Boolean), rules: P.BOARD_RULES.commit, speakers: VOICES(),
        reached: reachedAct(reports), delegated: delegatedOf(runner.state.campaign.flags, Object.keys(P.CHAPTER_BY_ID)), chapters: Object.fromEntries(Object.values(P.CHAPTER_BY_ID).map((x) => [x.id, x.title])) }),
      chips: P.BOARD_RULES.chips,
      replay: reports.filter((x) => x.board).map((x) => ({ label: actDef(x.act)?.name, board: x.board, points: null })),
      score: { calibration: r.board.calibration, points: r.score, wrongCommits: r.board.wrongCommits },
      clues: r.clues, herrings: r.herrings, missed: r.missed,
      fates: (r.fates || []).filter((f) => f.text).map((f) => ({ name: P.CAST_BY_ID[f.who]?.name, role: P.CAST_BY_ID[f.who]?.role, text: f.text })),
      stats: [
        { labelKey: 'campaign.meter.cred', value: Math.round(r.meters.cred) }, { labelKey: 'campaign.meter.trust', value: Math.round(r.meters.trust) },
        { labelKey: 'campaign.stat.beliefPeak', value: `${Math.round((r.engine?.narrative?.peak ?? runner.view().narrative?.peak ?? 0) * 100)}%` },
        { labelKey: 'campaign.meter.harm', value: Math.round(r.meters.harm) },
        ...(r.engine?.deaths != null ? [{ labelKey: 'campaign.stat.deaths', value: Math.round(r.engine.deaths), big: true }] : []),
        ...(r.engine ? [{ labelKey: 'campaign.stat.fabricated', value: Math.round(r.engine.fabricated || 0), big: true }] : []),
      ],
      stings: [r.sting?.text, ...(Array.isArray(r.stings) ? [] : [])].filter(Boolean),
      // cyber extras
      statements: (r.statements?.list || []).map((s) => ({ day: s.day, stance: s.stance, conf: s.conf, points: s.points })),
      statementScore: r.statements ? { points: r.statements.points, n: r.statements.n, ledgers: r.statements.ledgers } : null,
      tools: r.tools ? { decisive: r.tools.decisive, helps: r.tools.helps, theatre: r.tools.theatre, backfired: r.tools.backfired } : null,
      integrity: Object.entries(r.integrity?.truth || {}).map(([id, truth]) => ({ name: sysName(id), truth, assessed: runner.view().integrity.find((x) => x.id === id)?.assessed ?? 'unknown', blind: (r.integrity.blindSpots || []).includes(id), falseAlarm: (r.integrity.falseAlarms || []).includes(id) })),
      incidents: (r.incidents || []).map((i) => ({ name: P.INCIDENT_BY_ID[i.id]?.name, outcome: i.outcome, nature: i.nature })),
      curves: story().history(), heeded: r.heeded, pathogenPresent: r.engine ? !!r.engine.pathogenPresent : null,
      unlocks: { archive: P.ARCHIVE.afterCompletion, total: P.VARIANT_IDS.length },
      replayOptions: { mode, ...(options.difficulty ? { difficulty: options.difficulty } : {}) },
    };
  }

  const present = {
    checkpoint(ctx, c) {
      const rep = reportOf(c);
      ctx.hud.log({ key: 'campaign.log.checkpoint', params: { act: locNow(actDef(c.act)?.name) }, sev: 'info', type: 'news' });
      ctx.queue.card({ kicker: loc('campaign.report.kicker'), title: rep.title, skin: 'report', size: 'md', body: [{ report: rep.worth }, loc('campaign.report.worthNote'), rep.told.length ? { report: rep.told } : null, rep.voice] });
    },
    incident(ctx, c) {
      const d = P.INCIDENT_BY_ID[c.id]; if (!d) return;
      ctx.hud.log({ key: 'campaign.log.incident', params: { name: locNow(d.name) }, sev: 'warn', type: 'news' });
      ctx.fx?.glitch?.(0.8);   // every incident alike: the effect must not hint at what the incident really is
      import('../ui/campaign/cyber.js').then((m) => ctx.queue.enqueue(async () => { const pick = await m.incidentAlert(app, plugin.story, c.id); if (pick === 'desk') ctx.hud.openPanel('levers'); }));
    },
    incidentClosed(ctx, c) {
      if (c.outcome !== 'resolved') ctx.audio?.stinger('badnews');
      const d = P.INCIDENT_BY_ID[c.id]; const ok = c.outcome === 'resolved';
      ctx.hud.log({ key: ok ? 'campaign.log.incidentOk' : 'campaign.log.incidentLate', params: { name: locNow(d?.name) }, sev: ok ? 'good' : 'bad', type: 'news' });
      ctx.hud.toast({ tone: ok ? 'success' : 'danger', title: loc(ok ? 'campaign.incident.resolved' : 'campaign.incident.unresolved'), text: loc(d?.name) });
    },
    statement(ctx, c) {
      ctx.audio?.cue([['camera', 0], ['camera', 380, { gain: 0.6, pan: 0.4 }]]);
      ctx.hud.log({ key: `campaign.log.statement.${c.stance}`, params: { conf: Math.round((c.conf ?? 0.5) * 100) }, sev: c.stance === 'confirm' ? 'warn' : 'info', type: 'action' });
    },
    interlude(ctx, c) {
      ctx.queue.titleCard({ kicker: loc('campaign.phantom.title'), title: loc('campaign.interlude.title', { n: c.toDay }), sub: loc('campaign.interlude.sub'), seconds: 5 });
    },
  };

  plugin = createRunnerCampaign(app, {
    recap: (c) => { const v = runner.view(); return interlude({ axes: P.HYPOTHESIS_AXES, commits: v.commits, found: v.evidence.map((e) => P.EVIDENCE_BY_ID[e.id]).filter(Boolean), act: c.act, speakers: VOICES() }); },
    // the hijacked page is the first thing the player meets; the real cases are found on foot (act III)
    setBefore: (id) => { const o = (() => { try { const w = app.game?.world; const i = w?.countryIndex?.TWN ?? w?.countries?.findIndex((x) => x.id === 'TWN'); return i >= 0 && i != null ? { ci: i } : { lat: 25.04, lon: 121.52 }; } catch { return { lat: 25.04, lon: 121.52 }; } })(); return id === 'beat.two-curves' ? { id: 'set:hijacked-site', ctx: o } : id === 'beat.on-foot' ? { id: 'set:real-cases', ctx: o } : null; },
    id: 'phantom', kind: 'cyber', runner, config: built.config, content: built.content, state,
    chapters: (id) => (typeof P.chapterFor === 'function' ? P.chapterFor(id, runner.state.campaign.variant) : null) || P.CHAPTER_BY_ID[id], beats: P.BEATS, acts: P.ACTS, titleKey: 'campaign.phantom.title',
    delegate: (id) => runner.delegateChapter(id),
    chapterVars: () => P.logic.variantVars(runner.state.campaign.variant),
    filterEvent: STORY_FILTER,
    evidenceSfx: 'notify',
    // the board opens on an even spread ("I do not know yet"), all ten chips down on every question: the player moves
    // chips rather than first having to discover that an unfilled row does not count
    onFresh(api) {
      for (const ax of P.HYPOTHESIS_AXES) {
        if (Object.keys(runner.view().board[ax.id] || {}).length) continue;
        const n = ax.options.length; const base = Math.floor(P.BOARD_RULES.chips / n); let rest = P.BOARD_RULES.chips - base * n;
        api.run(() => runner.setAllocation(ax.id, Object.fromEntries(ax.options.map((op) => [op.id, base + (rest-- > 0 ? 1 : 0)]))));
      }
    },
    // the cue sheet (CYBER_BIBLE §9.4): the Phantom theme carries the acts; three passages have no music at all
    scoreBeat(id, b) {
      const x = b.music?.intensity ?? 0.3; const own = (mood, k = x) => ({ mood, intensity: k, theme: 'phantom' });
      switch (id) {
        case 'beat.cold-open': return { music: { mood: 'none', intensity: 0 }, place: 'empty-room', placeLevel: 0.35, cues: [{ sfx: 'notify', delay: 1400 }, { sfx: 'notify', delay: 3300, opts: { pan: 0.4, pitch: 1.06 } }, { sfx: 'notify', delay: 4300, opts: { pan: -0.5, pitch: 0.94 } }, { sfx: 'notify.swarm', delay: 5000 }] };
        case 'beat.title': return { music: { mood: 'phantom', intensity: 0.3 }, stinger: 'question' };
        case 'beat.two-curves': return { music: { mood: 'phantom', intensity: 0.4 } };
        case 'beat.blind': return { music: own('crisis'), place: 'server-room', stinger: 'badnews', cues: [{ sfx: 'static', delay: 300 }] };
        case 'beat.on-foot': return { music: { mood: 'none', intensity: 0 }, place: 'street', placeLevel: 0.7, cues: [{ sfx: 'footsteps', delay: 1200 }, { sfx: 'doorbell', line: 1, delay: 600 }] };
        case 'beat.statement': return { music: own('tension'), place: 'press-room', cues: [{ sfx: 'camera', delay: 900 }] };
        case 'beat.reveal': return { music: { mood: 'phantom', intensity: 0.12 }, place: 'archive', stinger: 'reveal', cues: [{ sfx: 'paper', delay: 400 }] };
        case 'beat.day-56': return { music: { mood: 'none', intensity: 0 }, place: 'empty-room', placeLevel: 0.75, cues: [{ sfx: 'phone.ring', delay: 1600 }, { sfx: 'phone.dial', line: 1, delay: 900 }, { sfx: 'phone.answered', line: 1, delay: 2600 }] };
        default: return { music: own(b.music?.mood === 'calm' ? 'phantom' : b.music?.mood || 'phantom'), stinger: /reversal/.test(id) ? 'badnews' : null };
      }
    },
    // chapter 3 is walked door to door with no score; chapter 4 is a night on paper
    chapterScore: (id) => (/ph-03/.test(id) ? { silent: true, place: 'street', level: 0.65 } : /ph-04/.test(id) ? { place: 'archive', level: 0.5 } : null),
    hourly: true,
    observe: (view) => ({ info: view.info }),
    pace: (day) => (day <= P.RESPONSE_END ? HOUR_PACE : QUIET_PACE),
    sample: (view, rv) => ({ b: +(rv.narrative?.belief ?? view.info?.narrative?.mean ?? 0).toFixed(3), r: Math.round(view.global?.repCases || 0), h: rv.evidence.filter((e) => e.prov === 'hand' || e.prov === 'voice').length, u: cyber.untrusted('nndss') ? 1 : 0 }),
    afterSimEvents(ctx, r) {
      for (const x of r?.verified || []) {
        const state = runner.view().integrity.find((e) => e.id === x.sys)?.assessed || 'unknown';
        ctx.hud.log({ key: 'campaign.log.verified', params: { sys: locNow(sysName(x.sys)), state: t(`campaign.integrity.state.${state}`) }, sev: state === 'trusted' ? 'good' : 'warn', type: 'intel' });
        ctx.audio?.sfx(state === 'trusted' ? 'stamp' : 'static', { gain: state === 'trusted' ? 1 : 0.6 });   // verified by hand: a rubber stamp
        ctx.hud.toast({ tone: state === 'trusted' ? 'success' : 'warn', title: loc('campaign.toast.verified'), text: loc(() => `${locNow(sysName(x.sys))} — ${t(`campaign.integrity.state.${state}`)}`) });
      }
    },
    present, conclude,
    debrief: async (ctx, model) => { rememberSeen(app, 'phantom', model.truth.id); try { const cf = await import('../casefile/index.js'); cf.unlockCases?.(app, model.unlocks.archive); } catch { /* archive optional */ } const m = await import('../ui/campaign/debrief.js'); const sn = seenList(app, 'phantom'); return m.showDebrief(app, model, { seen: sn, replay: P.TRUTH_VARIANTS.filter((v) => sn.includes(v.id)).map((v) => ({ id: v.id, code: v.code, name: v.name })) }); },
    hud: null,
  });
  plugin.story.board = board;
  // globe look: compromised-data grade, amber belief haze with handsets; cream "paper" grade while systems run on paper
  plugin.look = () => {
    const v = runner.view(); const onPaper = (v.integrity || []).filter((e) => e.offline).length;
    return { grade: onPaper >= 2 ? 'paper' : 'phantom', amount: onPaper >= 2 ? 0.85 : 0.35 + 0.5 * Math.min(1, (v.meters.fog || 0) / 80), belief: true, handsets: true, fog: Math.min(1, (v.meters.fog || 0) / 100) };
  };
  // the day's music: the Phantom theme over its pulse; the commander's theme breaks when credibility collapses; after the
  // response window (day 22 →) the room empties: no music until day 56, one telephone
  plugin.score = (view) => {
    const v = runner.view(); const onPaper = (v.integrity || []).filter((e) => e.offline).length;
    if (view.day > P.RESPONSE_END) return { silent: true, place: 'empty-room', placeLevel: 0.6, noTick: true };
    return { mood: 'phantom', theme: 'phantom', intensity: 0.2 + 0.25 * Math.min(1, (v.meters.panic || 0) / 100), confidence: (v.meters.cred ?? 100) / 100, place: onPaper >= 2 ? 'archive' : (v.meters.fog || 0) > 85 ? 'server-room' : 'ops-room', noTick: true };
  };
  plugin.story.cyber = cyber;
  plugin.story.titleKey = 'campaign.phantom.title';
  plugin.story.act = () => { const v = runner.view(); const a = actDef(v.act); return { name: a?.name, day: v.day, from: a?.days[0] ?? 0, to: a?.days[1] ?? 0, mandate: v.mandate, clock: v.day <= P.RESPONSE_END ? stampOf(story().hour()).text : null }; };
  const [ui, cy] = await Promise.all([import('../ui/campaign/panels.js'), import('../ui/campaign/cyber.js')]);
  const m = (id, icon, bad) => toneMeter(id, icon, bad, () => runner.view().meters[id]);
  plugin.hud = {
    panels: [
      { id: 'board', labelKey: 'campaign.board.title', kickerKey: 'campaign.phantom.title', icon: 'search', key: 'B', size: 'xl', badge: () => plugin.story.unread(), create: (ctx) => ui.BoardPanel(plugin.story, ctx) },
      { id: 'integrity', labelKey: 'campaign.integrity.title', kickerKey: 'campaign.phantom.title', icon: 'shield', key: 'N', size: 'lg', badge: () => cyber.integrity().filter((e) => e.stale !== null && e.stale <= 0).length, create: (ctx) => cy.IntegrityPanel(plugin.story, ctx) },
      { id: 'statement', labelKey: 'campaign.statement.title', kickerKey: 'campaign.phantom.title', icon: 'megaphone', key: 'M', size: 'lg', create: (ctx) => cy.StatementComposer(plugin.story, ctx) },
    ],
    dockDesks: [{ id: 'levers', labelKey: 'campaign.levers.title', icon: 'target', create: (ctx) => cy.LeverDesk(plugin.story, ctx) }],
    hiddenDesks: ['surveillance', 'comms'],
    hiddenActionCategories: ['cyber-director', 'info', 'cyber'],
    hiddenPanels: ['intel'],
    topbarMeters: [m('cred', 'award', 'low'), m('trust', 'heart', 'low'), m('panic', 'megaphone', 'high'), m('fog', 'eye', 'high')],
    // one ledger: the response desk's own budget, mandate and people stand where the engine's purse would be
    topbarResources: Object.assign([
      { id: 'c-funds', labelKey: 'campaign.res.funds', icon: 'coins', tipKey: 'campaign.res.funds.tip', read: () => { const x = runner.view().meters; return { value: x.funds, low: x.funds < 10 }; } },
      { id: 'c-pc', labelKey: 'campaign.res.pc', icon: 'scales', tipKey: 'campaign.res.pc.tip', read: () => { const x = runner.view().meters; return { value: x.pc, sub: '/100', low: x.pc < 10 }; } },
    ], { replaceAll: false }),
    situation: false, objectives: false, saved: false,
    widgets: [
      { id: 'act', slot: 'left-top', create: (ctx) => ui.ActWidget(plugin.story, ctx) },
      { id: 'curves', slot: 'left-bottom', create: (ctx) => cy.TwoCurves(plugin.story, ctx) },
      { id: 'incidents', slot: 'right-top', create: (ctx) => cy.IncidentStack(plugin.story, ctx) },
    ],
  };
  return plugin;
}

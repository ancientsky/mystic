// After-action review: a full-screen layer over the globe. showAAR(...) resolves with 'title' | 'retry' | 'next'.
import { perDay } from '../cine/days.js';
import { reelOf } from '../cine/reel.js';
import { h, T, text, createScope, trapFocus, animate, clear } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { Button, IconButton, Slider } from '../ui/kit/controls.js';
import { Tabs, ProgressBar, AnimatedNumber, Panel } from '../ui/kit/display.js';
import { LineChart } from '../ui/kit/chart.js';
import { tooltip } from '../ui/kit/overlay.js';
import { t, tl, fmtNum, fmtCompact, fmtPct, fmtDate, hasKey } from '../i18n/index.js';
import { sunFor } from '../cine/lib.js';
import { coachNotes } from './coach.js';
import { outlook, reasonOutcome } from './outlook.js';
import { rankProgress, insignia } from './progression.js';
import { ACHIEVEMENTS } from './achievements.js';
import { shareCard, exportReport } from './share.js';
import { awardsFor, lightEnough } from './awards.js';
import { drawMeme, saveMeme, memeBadge } from './meme.js';
import { Modal } from '../ui/kit/overlay.js';
import { resultPage } from './resultview.js';
import { scName, diffName, endingTitle, rankName, countryName, dayText, unlockName, UNLOCK_ICON, gradeStamp } from './labels.js';

const COMPONENTS = ['lives', 'speed', 'economy', 'trust', 'equity', 'credibility', 'objectives', 'calibration'];
const MEDAL_ICON = { seven17: 'clock', zero_overload: 'hospital', equity_champion: 'handshake', truth_teller: 'eye', hundred_days: 'syringe', light_touch: 'heart', trusted: 'users', flawless: 'target', first_responder: 'plane', multilateralist: 'globe' };
const reduced = () => document.documentElement.dataset.motion === 'reduced';
const compact = (v) => T(() => (Math.abs(v) < 100000 ? fmtNum(v) : fmtCompact(v)));
/** At most `n` points, averaged, so a 1,000-day run still draws as a clean line. */
export function thin(a, n = 260) { if (!a || a.length <= n) return { data: a ?? [], step: 1 }; const step = Math.ceil(a.length / n); const data = []; for (let i = 0; i < a.length; i += step) { let s = 0; let c = 0; for (let k = i; k < Math.min(a.length, i + step); k++) { s += a[k]; c++; } data.push(s / c); } return { data, step }; }
/** Mean of a daily series around a day: what the week looked like. */
export function weekMean(h0, key, day) { const d = h0?.d; const a = h0?.[key]; if (!d?.length || !a) return null; let s = 0; let n = 0; for (let i = 0; i < d.length; i++) if (d[i] >= day - 3 && d[i] <= day + 3) { s += a[i]; n++; } return n ? s / n : null; }
export const historicalOf = (app, s) => { const o = s.historical?.outcome ?? s.truth?.scenario?.historicalOutcome ?? app.sim?.SCENARIOS?.[s.config?.scenarioId]?.historicalOutcome ?? null; return o && typeof o === 'object' && [o.deaths, o.cases, o.days].some(Number.isFinite) ? o : null; };

export function openAAR(app, s, truth, result, { onReplayEnding, live = null, isMeme = false, onMemeCard } = {}) {
  const scope = createScope(); const notes = coachNotes(s); const startISO = s.config?.startISO ?? '2027-01-01'; const hist = s.history ?? {}; let resolve; const done = new Promise((r) => { resolve = r; });
  const loops = new Set(); const run = (fn) => { loops.add(fn); return () => loops.delete(fn); }; let last = performance.now(); let raf = requestAnimationFrame(function step(now) { raf = requestAnimationFrame(step); const dt = Math.min(0.1, (now - last) / 1000); last = now; for (const f of [...loops]) f(dt); }); scope.add(() => cancelAnimationFrame(raf));

  // ---- verdict
  const big = (label, value, tone, sub) => { const n = AnimatedNumber({ value: 0, duration: 1500, format: (v) => (Math.abs(value) < 100000 ? fmtNum(Math.round(v)) : fmtCompact(v)) }); setTimeout(() => n.set(value), 260); return h('div', { class: ['rv-big', tone && `tone-${tone}`] }, h('span', { class: 'rv-big-label' }, label), h('span', { class: 'rv-big-num' }, n.el), sub && h('span', { class: 'rv-big-sub' }, sub)); };
  function verdict() {
    const lost = s.livesSaved < 0; const compKey = (k) => (k === 'equity' && s.national ? 'coverage' : k); const meaningful = Math.abs(s.livesSaved) >= 10;
    const comps = COMPONENTS.filter((k) => Number.isFinite(s.components?.[k])).map((k, i) => { const v = s.components[k]; const bar = ProgressBar({ value: 0, label: T(`meta.comp.${compKey(k)}`), tone: v >= 0.66 ? 'green' : v >= 0.33 ? 'amber' : 'red' }); setTimeout(() => bar.set(v), reduced() ? 0 : 400 + i * 90); return h('div', { class: 'rv-comp' }, h('span', null, T(`meta.comp.${compKey(k)}`)), bar.el, h('b', null, fmtNum(Math.round(v * 100)))); });
    const medals = (s.medals ?? []).filter((m) => hasKey(`sim.medal.${m}.name`));
    return h('div', { class: 'rv-grid rv-verdict' },
      h('div', { class: 'rv-bigs' }, big(T('meta.aar.deaths'), s.deaths.actual, s.deaths.actual ? 'red' : 'green', !s.national && s.countries?.[0]?.deaths > 0 ? T(() => `${t('cine.rec.hardest')}: ${text(countryName(app, s.countries[0].id))}`) : null),
        meaningful ? big(T(lost ? 'meta.aar.lost' : 'meta.aar.saved'), Math.abs(s.livesSaved), lost ? 'red' : 'green') : null, big(T('meta.aar.infections'), s.national?.infections ?? s.infections.actual), big(T('meta.aar.days'), s.days)),
      Panel({ title: T('meta.aar.comp'), kicker: T('meta.aar.score', { n: fmtNum(s.score) }), class: 'rv-comps' }, comps),
      Panel({ title: T('meta.aar.medals'), class: 'rv-medals' }, medals.length ? h('ul', { class: 'm-medal-list' }, medals.map((m, i) => h('li', { class: 'm-medal', style: { '--i': String(i) } }, h('span', { class: 'm-medal-disc' }, icon(MEDAL_ICON[m] ?? 'award')), h('div', null, h('b', null, T(`sim.medal.${m}.name`)), h('p', null, T(`sim.medal.${m}.desc`)))))) : h('p', { class: 'muted' }, T('meta.aar.noMedals'))),
      s.roadsNotTaken?.length ? Panel({ title: T('meta.aar.roads'), class: 'rv-roads' }, h('ul', { class: 'road-list' }, s.roadsNotTaken.slice(0, 3).map((r) => h('li', { class: `tone-line tone-${r.tone}` }, h('b', null, r.title ? T(() => tl(r.title)) : T(r.titleKey)), h('p', null, r.hint ? T(() => tl(r.hint)) : r.hintKey ? T(r.hintKey) : ''))))) : null);
  }

  // ---- truth: the fog lifts
  function truthTab() {
    const nat = s.national; const total = nat?.infections ?? s.infections.actual; const known = nat?.reportedCases ?? s.infections.reported; const inner = createScope(); const inf = thin(perDay(hist, 'inf')); const rep = thin(perDay(hist, 'rep')); const x = (st) => (i) => t('ui.dayN', { n: fmtNum((hist.d?.[0] ?? 0) + i * st) });
    const chart = inner.use(LineChart({ label: T('meta.aar.chartCases'), height: 280, formatX: x(inf.step), series: [{ id: 'rep', label: T('meta.aar.reported'), data: rep.data, color: '--chart-2', dash: true }] }));
    const dth = thin(perDay(hist, 'dth')); const sh = thin(perDay(hist, 'sDth')); const chart2 = inner.use(LineChart({ label: T('meta.aar.chartDeaths'), height: 220, formatX: x(dth.step), series: [{ id: 'a', label: T('meta.aar.actual'), data: dth.data, color: '--chart-1', area: true }, { id: 's', label: T('meta.aar.shadow'), data: sh.data, color: '--chart-5', dash: true }] }));
    const facts = h('ul', { class: 'rv-facts', hidden: true });
    const tr = s.truth ?? truth ?? {}; const seen = total > 0 ? known / total : 1;
    clear(facts).append(...[h('li', { class: 'is-lead' }, T(() => t('meta.aar.fogStat', { n: total < 100000 ? fmtNum(total) : fmtCompact(total), p: fmtPct(seen, seen < 0.1 ? 1 : 0) }))),
      tr.origin && h('li', null, tr.emergeDay < 0 ? T(() => t('meta.aar.originIs', { country: text(countryName(app, tr.origin)), n: fmtNum(-tr.emergeDay) })) : T(() => t('meta.aar.originIs2', { country: text(countryName(app, tr.origin)) }))), Number.isFinite(tr.r0) && h('li', null, T(() => t('meta.aar.trueR0', { n: fmtNum(tr.r0, 1) }))), Number.isFinite(tr.ifr) && h('li', null, T(() => t('meta.aar.trueIfr', { n: fmtPct(tr.ifr, tr.ifr < 0.01 ? 2 : 1) })))].filter(Boolean));
    const curtain = h('div', { class: 'fog', 'aria-hidden': 'true' }); let k = 0; let off = null;
    const paint = (e) => chart.update({ series: [{ id: 'true', label: T('meta.aar.true'), data: inf.data.map((v, i) => { const r = rep.data[i] ?? 0; return r + (v - r) * e; }), color: '--chart-1', area: true }, { id: 'rep', label: T('meta.aar.reported'), data: rep.data, color: '--chart-2', dash: true }] });
    const lift = () => { btn.el.hidden = true; curtain.classList.add('is-lifting'); app.audio?.sfx?.('whoosh', { gain: 0.6 }); if (reduced()) { paint(1); facts.hidden = false; return; } const t0 = performance.now(); off?.(); off = run(() => { k = Math.min(1, (performance.now() - t0) / 2800); paint(1 - (1 - k) ** 3); if (k === 1) { off(); facts.hidden = false; animate(facts, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 500 }); app.audio?.sfx?.('milestone', { gain: 0.6 }); } }); };
    const btn = Button({ label: T('meta.aar.lift'), icon: 'eye', variant: 'primary', onClick: lift, class: 'fog-btn' }); inner.add(() => off?.());
    const el = h('div', { class: 'rv-grid rv-truth' }, h('p', { class: 'rv-lead' }, T('meta.aar.truthLead'), nat && [' ', h('span', { class: 'muted' }, T('meta.aar.world'))]), h('section', { class: 'panel rv-chart fogged' }, h('h2', { class: 'chart-title' }, T('meta.aar.chartCases')), chart.el, curtain, btn.el), h('div', { class: 'rv-side' }, facts), h('section', { class: 'panel rv-chart' }, h('h2', { class: 'chart-title' }, T('meta.aar.chartDeaths')), chart2.el));
    return { el, destroy: () => inner.destroy() };
  }

  // ---- replay on the globe
  function replayTab() {
    const ch = truth?.countryHistory ?? app.game?.view?.()?.countryHistory; const ser = ch?.series; const weeks = ser?.length ? Math.max(0, ...ser.map((a) => a?.length ?? 0)) : 0; const R = app.renderer; const list = app.world?.countries ?? []; const live = weeks > 2;
    const cum = live ? ser.map((a) => { let c = 0; return Array.from({ length: weeks }, (_, i) => { c += a?.[i] ?? 0; return c; }); }) : []; let max = 1; if (live) for (const a of ser) for (const v of a ?? []) if (v > max) max = v;
    const shade = (v, m) => (v > 0 ? 0.18 + 0.82 * Math.log10(1 + v) / Math.log10(1 + m) : 0); const board = h('ol', { class: 'replay-top' }); const when = h('b', { class: 'replay-when' }); let w = -1; let playing = false; let acc = 0;
    const show = (i) => { if (i === w) return; w = i; const vals = {}; const rows = []; for (let c = 0; c < ser.length; c++) { const v = ser[c]?.[i] ?? 0; if (v > 0) vals[list[c]?.id] = shade(v, max); if (cum[c][i] > 0) rows.push([c, cum[c][i], v]); }
      R?.setCountryValues?.('infection', vals); R?.setActiveLayer?.('infection'); rows.sort((a, b) => b[2] - a[2] || b[1] - a[1]); clear(board).append(...rows.slice(0, 6).map(([c, n, v]) => h('li', null, h('span', null, countryName(app, c)), h('i', { class: 'replay-bar', style: { '--v': String(shade(v, max)) } }), h('b', null, fmtCompact(n))))); const d = Math.min(s.days, (i + 1) * ch.stepDays); when.textContent = `${t('ui.dayN', { n: fmtNum(d) })} · ${fmtDate(d, startISO)}`; };
    document.documentElement.dataset.aarGlobe = 'on'; R?.setViewOffset?.(0.13, -0.03);
    const focus = app.world?.countries?.[app.world.byId?.[s.truth?.origin]] ?? list[0]; Promise.resolve(R?.flyTo?.({ lat: Math.max(-25, Math.min(35, focus?.lat ?? 12)), lon: focus?.lon ?? 20, distance: 3.7, tilt: 0, seconds: reduced() ? 0 : 1.6 })).catch(() => {}); R?.setInteractive?.(true);
    R?.setSunMode?.('world'); R?.setSunTime?.(sunFor({ lon: focus?.lon ?? 20, phase: 'night' }));
    const leave = () => { R?.setSunMode?.('camera'); delete document.documentElement.dataset.aarGlobe; R?.setViewOffset?.(0, 0); R?.setInteractive?.(false); };
    if (!live) { const m = Math.max(1, ...(s.countries ?? []).map((c) => c.deaths)); R?.setCountryValues?.('deaths', Object.fromEntries((s.countries ?? []).map((c) => [c.id, shade(c.deaths, m)]))); R?.setActiveLayer?.('deaths'); return { el: h('div', { class: 'rv-replay' }, h('aside', { class: 'panel replay-panel' }, h('h2', { class: 'chart-title' }, T('meta.aar.worst')), h('p', { class: 'muted' }, T('meta.aar.replayEnd')), s.countries?.length ? h('ol', { class: 'replay-top' }, s.countries.slice(0, 8).map((c) => h('li', null, h('span', null, countryName(app, c.id)), h('i', { class: 'replay-bar', style: { '--v': String(shade(c.deaths, m)) } }), h('b', null, compact(c.deaths))))) : h('p', null, T('meta.aar.noDeaths')))), destroy: leave }; }
    const slider = Slider({ label: T('meta.aar.timeline'), value: 0, min: 0, max: weeks - 1, step: 1, format: (v) => t('ui.dayN', { n: fmtNum(Math.min(s.days, (v + 1) * ch.stepDays)) }), onInput: (v) => { setPlaying(false); show(Math.round(v)); } });
    const btn = IconButton({ icon: 'play', label: T('meta.aar.play'), variant: 'primary', size: 'lg', onClick: () => { if (!playing && w >= weeks - 1) { slider.set(0); show(0); } setPlaying(!playing); } });
    const setPlaying = (v) => { playing = v; btn.setIcon(v ? 'pause' : 'play'); btn.setLabel?.(T(v ? 'meta.aar.pause' : 'meta.aar.play')); };
    const off = run((dt) => { if (!playing) return; acc += dt; const step = Math.max(0.09, Math.min(0.35, 16 / weeks)); if (acc < step) return; acc = 0; if (w >= weeks - 1) { setPlaying(false); return; } slider.set(w + 1); show(w + 1); });
    show(0); if (!reduced()) setPlaying(true);
    return { el: h('div', { class: 'rv-replay' }, h('aside', { class: 'panel replay-panel' }, h('h2', { class: 'chart-title' }, T('meta.aar.replay2')), when, board, h('p', { class: 'muted replay-note' }, T('meta.aar.replayNote'))), h('div', { class: 'panel replay-bar-dock' }, btn.el, slider.el)), destroy() { off(); leave(); } };
  }

  // ---- decisions
  const techName = (id) => (hasKey(`sim.tech.${id}.name`) ? t(`sim.tech.${id}.name`) : id);
  const tlText = (e) => { const k = `meta.aar.tl.${e.kind}`; if (e.kind === 'objective') return T(() => t(e.ok ? 'meta.aar.tl.objDone' : 'meta.aar.tl.objFail', { name: hasKey(`sim.obj.${e.tpl}.title`) ? t(`sim.obj.${e.tpl}.title`) : '' })); if (e.kind === 'decision') return T(() => `${t(e.titleKey, { country: text(countryName(app, e.ci)) })} → ${t(e.labelKey, { country: text(countryName(app, e.ci)) })}`); if (!hasKey(k)) return null; return T(() => t(k, { country: text(countryName(app, e.ci)), tech: e.tech ? techName(e.tech) : '' })); };
  const TL_ICON = { start: 'play', detected: 'radar', identified: 'microscope', variant: 'virus', tech_done: 'check', tech_failed: 'close', stage_passed: 'syringe', objective: 'target', decision: 'scales', end: 'flag' };
  /** Under a key decision: what was said at the time, where the reported figures were heading, and how the thing that mattered most went. */
  function lookBack(d) {
    const n = (v) => (v < 100000 ? fmtNum(Math.round(v)) : fmtCompact(v)); const o = outlook(hist, d.day, s.days); const w = reasonOutcome(hist, d.day, s.days, d.why); const show = (v) => (d.why === 'lives' ? n(v) : fmtPct(v, 0)); const p = { country: text(countryName(app, d.country)) };
    return [d.hintKey && hasKey(d.hintKey) && h('p', { class: 'key-look' }, T(() => t('meta.aar.look.hint', { hint: text(T(d.hintKey, p)) }))), o && h('p', { class: 'key-look' }, T(() => t('meta.aar.look.trend', { a: n(o.expected), b: n(o.actual) }))),
      d.why && h('p', { class: 'key-look' }, T(() => t(w ? (d.why === 'lives' ? 'meta.aar.look.whyCases' : 'meta.aar.look.why') : 'meta.aar.look.whyOnly', { what: t(`hud.dec.why.${d.why}`), ...(w ? { a: show(w.from), b: show(w.to) } : {}) })))];
  }
  function decisionsTab() {
    const f = (v) => (v == null ? '—' : v < 100000 ? fmtNum(Math.round(v)) : fmtCompact(v)); const key = (s.keyDecisions ?? []).filter((d) => d.titleKey && hasKey(d.titleKey));
    const cards = key.map((d, i) => { const a = weekMean(hist, 'inf', d.day); const b = weekMean(hist, 'inf', Math.min(d.day + 28, s.days)); const dir = a == null || b == null || (a < 1 && b < 1) ? '' : b > a * 1.1 ? 'up' : b < a * 0.9 ? 'down' : 'flat'; const p = { country: text(countryName(app, d.country)) };
      return h('li', { class: 'key-card', style: { '--i': String(i) } }, h('span', { class: 'key-day' }, T('ui.dayN', { n: fmtNum(d.day) })), h('div', null, h('span', { class: 'key-title' }, T(d.titleKey, p)), d.labelKey && hasKey(d.labelKey) && h('b', null, T(d.labelKey, p)), dir && d.day + 28 <= s.days && h('p', { class: ['key-after', `is-${dir}`] }, icon(dir === 'up' ? 'arrowUp' : dir === 'down' ? 'arrowDown' : 'arrowRight'), T(() => t('meta.aar.after', { a: f(a), b: f(b) }))), ...lookBack(d))); });
    const all = (s.timeline ?? []).map((e) => [e, e.kind === 'action' ? null : tlText(e)]).filter((x) => x[1]).slice(-160);
    return h('div', { class: 'rv-grid m-rv-decisions' }, h('section', null, h('h2', { class: 'section-title' }, T('meta.aar.key')), cards.length ? [h('ol', { class: 'key-list' }, cards), h('p', { class: 'muted key-note' }, T('meta.aar.look.note'))] : h('p', { class: 'muted' }, T('meta.aar.keyNone'))),
      h('section', { class: 'panel tl-panel' }, h('h2', { class: 'chart-title' }, T('meta.aar.timelineAll')), h('ol', { class: 'tl-list', tabIndex: 0 }, all.map(([e, label]) => h('li', { class: [`tl-${e.kind}`, e.kind === 'objective' && !e.ok && 'is-bad'] }, h('span', { class: 'tl-day' }, fmtNum(e.day)), icon(TL_ICON[e.kind] ?? 'info'), h('span', null, label))))));
  }

  // ---- lessons
  function reviewTab() {
    const x = s.sevenOneSeven ?? {}; const tile = (id, v, target, ok) => h('div', { class: ['s717', ok ? 'is-met' : 'is-late'] }, h('span', { class: 's717-label' }, T(`meta.aar.${id}`)), h('b', null, v == null ? '—' : fmtNum(v)), h('span', { class: 's717-target' }, T('meta.aar.target', { n: target })), h('span', { class: 's717-mark' }, icon(ok ? 'check' : 'close'), T(v == null ? 'meta.aar.never' : ok ? 'meta.aar.met' : 'meta.aar.missed')));
    const hs = historicalOf(app, s);
    const pair = (label, real, you) => (Number.isFinite(real) ? h('div', { class: 'hist-row' }, h('span', { class: 'hist-label' }, label), ...[['real', real], ['you', you]].map(([k, v]) => h('div', { class: `hist-bar hist-${k}` }, h('span', null, T(`meta.aar.hist.${k}`)), h('i', { style: { '--v': String(Math.max(0.004, v / Math.max(1, real, you))) } }), h('b', null, compact(v))))) : null);
    return h('div', { class: 'rv-grid rv-review' }, Panel({ title: T('meta.aar.717'), class: 'rv-717' }, h('div', { class: 's717-row' }, tile('detect', x.detectDays, 7, x.met?.detect), tile('notify', x.notifyDays, 1, x.met?.notify), tile('respond', x.respondDays, 7, x.met?.respond))),
      hs ? Panel({ title: T('meta.aar.history'), class: 'rv-hist' }, pair(T('meta.aar.deaths'), hs.deaths, s.deaths.actual), pair(T('meta.aar.hist.cases'), hs.cases, s.national?.reportedCases ?? s.infections.reported), pair(T('meta.aar.days'), hs.days, s.days), hs.note && h('p', null, T(() => tl(hs.note))), hs.source && h('p', { class: 'muted' }, T(() => t('meta.aar.source', { s: tl(hs.source) })))) : null,
      Panel({ title: T('meta.aar.coach'), class: 'rv-coach' }, h('ul', { class: 'coach-list' }, notes.map((n) => h('li', { class: `coach-${n.tone}` }, icon(n.tone === 'good' ? 'success' : n.tone === 'info' ? 'info' : 'warning'), h('p', null, T(n.key, n.params)))))), awardStrip());
  }
  /** Three prizes nobody asked for. Absent after a grim run. */
  function awardStrip() {
    const list = awardsFor(s, live); if (!list.length) return null;
    return h('section', { class: 'm-awards' }, h('h2', { class: 'section-title' }, T('meta.award.title')), h('ul', null, list.map((a) => h('li', { class: 'panel' }, h('span', { class: 'm-award-seal' }, icon(a.icon)), h('div', null, h('b', null, T(`${a.key}.n`)), h('p', null, T(() => t(`${a.key}.d`, a.params.who ? { ...a.params, who: t(a.params.who) } : a.params))))))));
  }

  // ---- career
  function careerTab() {
    if (!result) return h('p', { class: 'muted rv-center' }, T('meta.aar.notRecorded'));
    const before = rankProgress(result.xpBefore); let rank = before.rank; const badge = h('div', { class: 'xp-badge' }, insignia(rank, { size: 132 })); const name = h('b', { class: 'xp-rank' }, rankName(rank)); const bar = ProgressBar({ value: before.frac, label: T('meta.rank'), tone: 'cyan' }); const next = h('span', { class: 'muted' }); const promo = h('span', { class: 'xp-promo', hidden: true }, T('meta.aar.promoted'));
    const paint = (xp) => { const p = rankProgress(xp); bar.set(p.frac); next.textContent = p.next ? t('meta.xpNext', { n: fmtNum(Math.ceil(p.need)) }) : t('meta.xpMax'); if (p.rank !== rank) { rank = p.rank; clear(badge).append(insignia(rank, { size: 132 })); name.replaceChildren(document.createTextNode(text(rankName(rank)))); promo.hidden = false; animate(badge, [{ transform: 'scale(1.5)', opacity: 0, filter: 'brightness(3)' }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: 700 }); app.audio?.sfx?.('milestone'); } };
    let k = 0; paint(result.xpBefore); const xpText = h('span', { class: 'xp-num' }); const say = (v) => { xpText.textContent = t('meta.xp', { n: fmtNum(Math.round(v)) }); }; say(result.xpBefore);
    const off = run((dt) => { k = reduced() ? 1 : Math.min(1, k + dt / 2.6); const e = 1 - (1 - k) ** 3; const xp = result.xpBefore + (result.xpAfter - result.xpBefore) * e; paint(xp); say(xp); if (k === 1) off(); });
    const el = h('div', { class: 'rv-grid rv-career' }, h('section', { class: 'panel xp-card' }, badge, promo, name, xpText, bar.el, next), Panel({ title: T('meta.aar.xpGain'), kicker: T('meta.xp', { n: `+${fmtNum(result.xp)}` }), class: 'xp-items' }, h('dl', null, result.items.map((x, i) => h('div', { style: { '--i': String(i) } }, h('dt', null, T(`meta.xp.${x.id}`)), h('dd', null, `+${fmtNum(x.xp)}`))))),
      h('div', { class: 'xp-new' }, result.unlocks.length ? h('section', null, h('h2', { class: 'section-title' }, T('meta.aar.newUnlocks')), h('ul', { class: 'unlock-list' }, result.unlocks.map((u, i) => h('li', { class: 'panel', style: { '--i': String(i) } }, icon(UNLOCK_ICON[u.kind]), h('div', null, u.kind !== 'slot' && h('span', { class: 'muted' }, T(`meta.unlock.${u.kind}`)), h('b', null, unlockName(app, u))))))) : null,
        result.achievements.length ? h('section', null, h('h2', { class: 'section-title' }, T('meta.aar.newAch')), h('ul', { class: 'unlock-list' }, result.achievements.map((id, i) => { const a = ACHIEVEMENTS.find((q) => q.id === id); return h('li', { class: ['panel', `tier-${a.tier}`], style: { '--i': String(i) } }, icon(a.icon), h('div', null, h('b', null, T(`meta.ach.n.${id}`)), h('span', { class: 'muted' }, T(`meta.ach.d.${id}`)))); }))) : null,
        !result.unlocks.length && !result.achievements.length ? h('p', { class: 'muted' }, T('meta.aar.nothingNew')) : null));
    return { el, destroy: () => off() };
  }

  // ---- frame
  const TABS = [...(result?.page ? [['result', 'target', () => resultPage(app, result.page, { inAar: true })]] : []), ['verdict', 'award', verdict], ['truth', 'eye', truthTab], ['replay', 'globe', replayTab], ['decisions', 'scales', decisionsTab], ['review', 'book', reviewTab], ['career', 'star', careerTab]];
  const tabs = scope.use(Tabs({ class: 'rv-tabs', label: T('meta.aar.title'), tabs: TABS.map(([id, ic, render]) => ({ id, icon: ic, label: T(`meta.aar.tab.${id}`), render })) }));
  if (result && (result.unlocks.length || result.achievements.length)) [...tabs.el.querySelectorAll('.tab')].at(-1)?.classList.add('has-new');
  const fail = () => app.ui.toasts.show({ tone: 'warning', title: T('meta.aar.exportFail') });
  const share = Button({ label: T('meta.aar.share'), icon: 'download', variant: 'ghost', onClick: () => shareCard(app, s).then(() => app.ui.toasts.show({ tone: 'success', title: T('meta.aar.shared') }), fail) });
  const exp = Button({ label: T('meta.aar.export'), icon: 'save', variant: 'ghost', onClick: () => { try { exportReport(app, s, notes); app.ui.toasts.show({ tone: 'success', title: T('meta.aar.exported') }); } catch { fail(); } } });
  // the picture with one absurd headline: always for a meme run, otherwise only when the run was light enough to joke about
  const openMeme = async () => {
    const canvas = h('canvas', { class: 'm-meme-canvas', role: 'img', 'aria-label': T('meta.meme.card') }); let turn = 0; const draw = () => drawMeme(canvas, s, turn); await draw();
    Modal({ title: T('meta.meme.card'), kicker: T('meta.meme.badge'), size: 'md', class: 'm-meme-modal', body: canvas, actions: [Button({ label: T('meta.meme.another'), icon: 'refresh', variant: 'ghost', onClick: () => { turn++; draw(); } }), Button({ label: T('meta.meme.save'), icon: 'download', variant: 'primary', onClick: () => saveMeme(canvas, s.days).then(() => { app.ui.toasts.show({ tone: 'success', title: T('meta.aar.shared') }); onMemeCard?.(); }, fail) })] });
  };
  const reel = app.cine?.has?.('recap') ? reelOf(s, { route: app.cine.routeSoFar?.() ?? [], app }) : null;
  const film = reel ? Button({ label: T('meta.aar.trailer'), icon: 'film', variant: 'ghost', onClick: () => app.cine.play('recap', { reel, manual: true }) }) : null;
  const pic = lightEnough(s) ? Button({ label: T('meta.meme.card'), icon: 'star', variant: 'ghost', onClick: openMeme }) : null;
  const stamp = gradeStamp(s.grade, 'm-grade-stamp'); const tone = s.tone ?? 'grim';
  const el = h('section', { class: ['meta-layer', 'rv-layer', `tone-${tone}`], role: 'dialog', 'aria-modal': 'true', 'aria-label': T('meta.aar.title'), dataset: { hud: 'aar' } },
    h('header', { class: 'rv-head' }, h('div', { class: 'rv-heading' }, h('p', { class: 'kicker' }, T(() => `${t('meta.aar.title')}  ·  ${text(scName(app, s.config?.scenarioId))}  ·  ${text(diffName(app, s.config?.difficulty))}`)), h('h1', { tabIndex: -1 }, endingTitle(app, s.endingId, s)), h('p', { class: 'rv-when' }, isMeme ? memeBadge() : null, dayText(s.days), h('span', { class: 'mono' }, T(() => fmtDate(s.days, startISO))))), onReplayEnding && Button({ label: T('meta.end.replay'), icon: 'film', variant: 'ghost', onClick: onReplayEnding }), stamp),
    tabs.el,
    h('footer', { class: 'rv-foot' }, h('div', null, ...[film, share, exp, pic].filter(Boolean)), h('div', null, Button({ label: T('meta.aar.home'), icon: 'home', variant: 'ghost', onClick: () => finish('title') }), Button({ label: T('meta.aar.retry'), icon: 'refresh', onClick: () => finish('retry') }), Button({ label: T('meta.aar.next'), icon: 'arrowRight', variant: 'primary', onClick: () => finish('next') }))));
  (app.ui.root ?? document.body).append(el); scope.add(trapFocus(el, { initial: el.querySelector('h1') }));
  animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 }); if (!reduced()) { animate(stamp, [{ opacity: 0, transform: 'scale(2.6) rotate(-14deg)' }, { opacity: 0, transform: 'scale(2.6) rotate(-14deg)', offset: 0.55 }, { opacity: 1, transform: 'scale(1) rotate(-4deg)' }], { duration: 1250, easing: 'cubic-bezier(.5,0,.8,.4)' }); setTimeout(() => { if (el.isConnected) app.audio?.sfx?.('impact', { gain: 0.7 }); }, 1150); }
  scope.add(tooltip(stamp, T('meta.aar.score', { n: fmtNum(s.score) }), { placement: 'bottom' }));
  let closing = false; const finish = (how) => { if (closing) return; closing = true; scope.destroy(); delete document.documentElement.dataset.aarGlobe; animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).then(() => el.remove()); resolve(how); };
  return { done, el, tabs, close: finish };
}

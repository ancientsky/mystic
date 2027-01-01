// The short film of a runner campaign's review: each question the commander had to settle, in the order it was settled —
// the decision, what was on the table for and against it, what it cost or earned, and what a colleague said. Pure.
// It says only what the run recorded. It never claims that a decision caused a number of cases or deaths.
const actNumber = (a) => (Number.isFinite(a) ? a : Number(String(a ?? '').replace(/\D/g, '')) || 0);
const weight = (e, axis, option) => Number(e?.supports?.[axis]?.[option]) || 0;
/** Why a clue never reached the table, from where it would have come. `reached`: the last act played; `delegated`: chapters sent to the deputy. */
const missWhy = (e, { reached, delegated, chapters }) => { const [head, id] = String(e.src ?? '').split(':'); if (reached && e.act > reached) return { key: 'late' }; if (head === 'chapter') return { key: delegated.includes(id) ? 'delegated' : 'chapter', name: chapters[id] ?? null }; return { key: ['field', 'lab', 'vet', 'seq', 'surv', 'model', 'informant', 'event', 'lever', 'cert', 'platform', 'media'].includes(head) ? head : 'other' }; };
const brief = (e) => ({ id: e.id, grade: e.grade, act: e.act, title: e.title, text: e.text ?? null });
const strongest = (list, w) => [...list].sort((a, b) => w(b) - w(a) || a.act - b.act).slice(0, 3).map(brief);

/**
 * storyNodes({ axes, commits, found, missed, rules, speakers }) → [{ axis, name, act, option, truth, verdict, before, against, missed, cred, who, line }]
 *   axes     [{ id, name, options, truth, lean }]      commits { axis: { option, act } }
 *   commits may carry `had`: how many items of `found` (kept in the order they came) were on the table at that moment. Saves from
 *   before v0.5.1 have no `had`; then `basis` is 'act': everything of that act and before, and the page says so.
 *   found / missed   full evidence definitions          speakers three cast members, who take turns
 */
export function storyNodes({ axes, commits = {}, found = [], missed = [], rules = null, speakers = [], reached = null, delegated = [], chapters = {} }) {
  const used = {};
  return axes.map((a, order) => {
    const c = commits[a.id]; const act = c ? actNumber(c.act) : null; const option = c?.option ?? a.lean?.option ?? null; const verdict = !c ? (option === a.truth ? 'unsaid' : 'open') : option === a.truth ? 'right' : 'wrong';
    const had = Number.isInteger(c?.had) ? c.had : null; const before = (e, i) => (act === null ? true : had !== null ? i < had : e.act <= act);
    const known = found.filter((e, i) => e.supports?.[a.id] && before(e, i)); const later = had === null ? [] : found.filter((e, i) => e.supports?.[a.id] && !before(e, i));
    const pro = known.filter((e) => weight(e, a.id, option) > 0); const con = known.filter((e) => !(weight(e, a.id, option) > 0) && Object.values(e.supports[a.id]).some((n) => n > 0));
    return { order, basis: c && had === null ? 'act' : 'then', later: strongest(later, (e) => Math.max(...Object.values(e.supports[a.id]))), axis: a.id, name: a.name, act, option, optionName: a.options.find((o) => o.id === option)?.name ?? null, truthName: a.options.find((o) => o.id === a.truth)?.name ?? null, verdict,
      before: strongest(pro, (e) => weight(e, a.id, option)), against: strongest(con, (e) => Math.max(...Object.values(e.supports[a.id]))), missed: strongest(missed.filter((e) => weight(e, a.id, a.truth) > 0), (e) => weight(e, a.id, a.truth)).slice(0, 2).map((m) => ({ ...m, why: missWhy(missed.find((e) => e.id === m.id), { reached, delegated, chapters }) })),
      cred: c ? Number(rules?.[verdict === 'right' ? 'credRight' : 'credWrong']?.[`act${act}`]) || null : null };
  }).sort((x, y) => (x.act ?? 99) - (y.act ?? 99) || x.order - y.order).map(({ order, ...n }, i) => {
    const mood = n.verdict === 'right' ? (n.act <= 2 ? 'early' : 'late') : n.verdict === 'wrong' ? (n.against.length ? 'against' : 'thin') : n.verdict; used[mood] = (used[mood] ?? 0) + 1;
    return { ...n, who: speakers.length && used[mood] <= 2 ? speakers[i % speakers.length] : null, line: `campaign.recap.say.${mood}.${used[mood] % 2 ? 1 : 2}` };
  });
}

/**
 * Between two acts: what was settled in the act that just closed, what stands from before, and one colleague who remembers it.
 * It reads only the commitments and the evidence on the table, so it is the same whatever the truth is. Pure.
 * interlude({ axes, commits, found, act, speakers }) → { act, rows: [{ axis, name, optionName, since, state: 'new'|'held'|'open', pro, con }], memory: { who, line, name, optionName, evidence, since } | null }
 */
export function interlude({ axes, commits = {}, found = [], act, speakers = [] }) {
  const now = actNumber(act); const rows = axes.map((a) => {
    const c = commits[a.id]; const since = c ? actNumber(c.act) : null; const option = c?.option ?? null; const came = (e) => !Number.isInteger(c?.had) || found.indexOf(e) >= c.had; const known = found.filter((e) => e.act <= now && e.supports?.[a.id]);
    const pro = option ? known.filter((e) => weight(e, a.id, option) > 0) : []; const con = option ? known.filter((e) => !(weight(e, a.id, option) > 0) && Object.values(e.supports[a.id]).some((n) => n > 0)) : [];
    return { axis: a.id, name: a.name, optionName: a.options.find((o) => o.id === option)?.name ?? null, since, state: !c ? 'open' : since >= now ? 'new' : 'held', pro: pro.length, con: con.length, doubt: con.filter((e) => e.act === now && came(e)).at(-1) ?? null, clues: known.length };
  });
  const say = (r, line) => ({ line: `campaign.recap.mem.${line}`, name: r.name, optionName: r.optionName, evidence: r.doubt?.title ?? null, since: r.since, who: speakers.length ? speakers[Math.max(0, now - 1) % speakers.length] : null });
  const old = rows.filter((r) => r.state === 'held'); const fresh = rows.filter((r) => r.state === 'new'); const open = rows.filter((r) => r.state === 'open').sort((a, b) => b.clues - a.clues);
  const contested = old.find((r) => r.doubt); const thin = fresh.find((r) => r.pro <= r.con);
  const memory = contested ? say(contested, 'doubt') : thin ? say(thin, 'thin') : fresh.length ? say(fresh[0], 'firm') : old.length ? say(old[0], 'held') : open.length ? say(open[0], now > 1 ? 'stillOpen' : 'open') : null;
  return { act: now, rows: rows.map(({ doubt, clues, ...r }) => r), memory };
}

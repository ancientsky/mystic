// The short film of a runner campaign's review: each question the commander had to settle, in the order it was settled —
// the decision, what was on the table for and against it, what it cost or earned, and what a colleague said. Pure.
// It says only what the run recorded. It never claims that a decision caused a number of cases or deaths.
const actNumber = (a) => (Number.isFinite(a) ? a : Number(String(a ?? '').replace(/\D/g, '')) || 0);
const weight = (e, axis, option) => Number(e?.supports?.[axis]?.[option]) || 0;
const brief = (e) => ({ id: e.id, grade: e.grade, act: e.act, title: e.title, text: e.text ?? null });
const strongest = (list, w) => [...list].sort((a, b) => w(b) - w(a) || a.act - b.act).slice(0, 3).map(brief);

/**
 * storyNodes({ axes, commits, found, missed, rules, speakers }) → [{ axis, name, act, option, truth, verdict, before, against, missed, cred, who, line }]
 *   axes     [{ id, name, options, truth, lean }]      commits { axis: { option, act } }
 *   found / missed   full evidence definitions          speakers three cast members, who take turns
 */
export function storyNodes({ axes, commits = {}, found = [], missed = [], rules = null, speakers = [] }) {
  const used = {};
  return axes.map((a, order) => {
    const c = commits[a.id]; const act = c ? actNumber(c.act) : null; const option = c?.option ?? a.lean?.option ?? null; const verdict = !c ? (option === a.truth ? 'unsaid' : 'open') : option === a.truth ? 'right' : 'wrong';
    const known = found.filter((e) => e.supports?.[a.id] && (act === null || e.act <= act));
    const pro = known.filter((e) => weight(e, a.id, option) > 0); const con = known.filter((e) => !(weight(e, a.id, option) > 0) && Object.values(e.supports[a.id]).some((n) => n > 0));
    return { order, axis: a.id, name: a.name, act, option, optionName: a.options.find((o) => o.id === option)?.name ?? null, truthName: a.options.find((o) => o.id === a.truth)?.name ?? null, verdict,
      before: strongest(pro, (e) => weight(e, a.id, option)), against: strongest(con, (e) => Math.max(...Object.values(e.supports[a.id]))), missed: strongest(missed.filter((e) => weight(e, a.id, a.truth) > 0), (e) => weight(e, a.id, a.truth)).slice(0, 2),
      cred: c ? Number(rules?.[verdict === 'right' ? 'credRight' : 'credWrong']?.[`act${act}`]) || null : null };
  }).sort((x, y) => (x.act ?? 99) - (y.act ?? 99) || x.order - y.order).map(({ order, ...n }, i) => {
    const mood = n.verdict === 'right' ? (n.act <= 2 ? 'early' : 'late') : n.verdict === 'wrong' ? (n.against.length ? 'against' : 'thin') : n.verdict; used[mood] = (used[mood] ?? 0) + 1;
    return { ...n, who: speakers.length && used[mood] <= 2 ? speakers[i % speakers.length] : null, line: `campaign.recap.say.${mood}.${used[mood] % 2 ? 1 : 2}` };
  });
}

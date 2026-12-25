// Data table: sortable headings, markable rows, and a calculator strip for a 2×2 comparison. The player picks the numbers.
import { h, T, setText } from '../../kit/dom.js';
import { icon } from '../../kit/icons.js';
import { uiSound } from '../../kit/sound.js';
import { fmtNum, tl } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';

const NUM = /^\s*(\d[\d,]*(?:\.\d+)?)\s*%?\s*$/; const RATIO = /^\s*(\d[\d,]*)\s*[/／]\s*(\d[\d,]*)\s*$/;
const val = (s) => Number(String(s).replace(/,/g, ''));
const raw = (c) => (c && typeof c === 'object' ? c.en ?? '' : c);
/** Numbers a cell offers the calculator: [n] or [ill, total]. Percentages and dates offer nothing. */
export function cellNumbers(cell) {
  if (typeof cell === 'number') return [cell];
  const s = String(raw(cell) ?? ''); const r = RATIO.exec(s); if (r) return [val(r[1]), val(r[2])];
  const m = NUM.exec(s); return m && !s.includes('%') ? [val(m[1])] : null;
}
const sortKey = (cell) => { if (typeof cell === 'number') return cell; const s = String(raw(cell) ?? ''); const r = RATIO.exec(s); if (r) return val(r[1]) / Math.max(1, val(r[2])); const m = /^\D{0,8}(\d[\d,]*(?:\.\d+)?)/.exec(s); return m && !/^\d{1,4}-\d/.test(s) ? val(m[1]) : null; };

/** Pure arithmetic for the strip. a/n1 exposed, b/n0 unexposed; null where a value is missing. RR interval: log method (Katz). */
export function twoByTwo({ a, n1, b, n0 }) {
  const ok = (x) => Number.isFinite(x) && x >= 0; const bad = (ok(a) && ok(n1) && a > n1) || (ok(b) && ok(n0) && b > n0);
  const ar1 = !bad && ok(a) && n1 > 0 ? a / n1 : null; const ar0 = !bad && ok(b) && n0 > 0 ? b / n0 : null; const both = ar1 !== null && ar0 !== null;
  const rr = both && ar0 > 0 ? ar1 / ar0 : null; let ci = null;
  if (rr > 0) { const se = Math.sqrt(1 / a - 1 / n1 + 1 / b - 1 / n0); ci = [Math.exp(Math.log(rr) - 1.96 * se), Math.exp(Math.log(rr) + 1.96 * se)]; }
  return { bad, ar1, ar0, rr, rd: both ? ar1 - ar0 : null, ci };
}

export function DataTable(x) {
  const suited = x.rows.flat().filter((c) => (cellNumbers(c)?.length ?? 0) === 2).length >= 2 || x.columns.filter((_, j) => x.rows.filter((r) => cellNumbers(r[j])).length >= Math.min(2, x.rows.length) && x.rows.some((r) => (cellNumbers(r[j])?.[0] ?? 0) > 0)).length >= 2;
  let sort = { col: -1, dir: 1 }; let calcOn = false; const marked = new Set(); const body = h('tbody');
  const calc = suited ? Calculator() : null; const numeric = x.columns.map((_, j) => x.rows.every((r) => { const s = String(raw(r[j]) ?? ''); return typeof r[j] === 'number' || NUM.test(s) || RATIO.test(s) || /^[—–-]?$/.test(s); }));
  const heads = x.columns.map((c, j) => h('th', { scope: 'col', class: numeric[j] && 'is-num', 'aria-sort': 'none' }, h('button', { type: 'button', class: 'x-sort', 'aria-label': C('x.sort', { col: c }), on: { click: () => { uiSound('tick'); sort = sort.col !== j ? { col: j, dir: 1 } : sort.dir === 1 ? { col: j, dir: -1 } : { col: -1, dir: 1 }; rows(); } } }, h('span', null, L(c)), icon('chevronDown', { class: 'x-sort-mark' }))));
  function rows() {
    heads.forEach((th, j) => th.setAttribute('aria-sort', sort.col !== j ? 'none' : sort.dir > 0 ? 'ascending' : 'descending'));
    const order = x.rows.map((r, i) => [r, i]);
    if (sort.col >= 0) order.sort(([p, i], [q, j]) => { const a = sortKey(p[sort.col]); const b = sortKey(q[sort.col]); const d = a !== null && b !== null ? a - b : a !== null ? -1 : b !== null ? 1 : tl(p[sort.col]).localeCompare(tl(q[sort.col])); return (d || i - j) * (d ? sort.dir : 1); });
    body.replaceChildren(...order.map(([r, i]) => {
      const mark = () => { if (marked.has(i)) marked.delete(i); else marked.add(i); tr.classList.toggle('is-marked', marked.has(i)); tr.setAttribute('aria-selected', String(marked.has(i))); uiSound('tick'); };
      const tr = h('tr', { class: marked.has(i) && 'is-marked', tabIndex: 0, 'aria-selected': String(marked.has(i)), on: { click: (ev) => { if (!ev.target.closest('.x-cell-pick')) mark(); }, keydown: (ev) => {
        if (ev.target !== tr) return;
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); mark(); } const to = { ArrowDown: tr.nextElementSibling, ArrowUp: tr.previousElementSibling }[ev.key]; if (to) { ev.preventDefault(); ev.stopPropagation(); to.focus(); }
      } } },
      r.map((c, j) => { const shown = typeof c === 'number' ? T(() => fmtNum(c, 2)) : c && typeof c === 'object' ? L(c) : c; const nums = calcOn && cellNumbers(c); return h(j ? 'td' : 'th', { scope: j ? undefined : 'row', class: numeric[j] && 'is-num' }, nums ? h('button', { type: 'button', class: 'x-cell-pick', on: { click: () => calc.fill(nums) } }, shown) : shown); }));
      return tr;
    }));
  }
  rows();
  const toggle = calc && h('button', { type: 'button', class: 'x-tool-btn', 'aria-expanded': 'false', on: { click: () => { uiSound('ui.click'); calcOn = !calcOn; calc.el.hidden = !calcOn; toggle.setAttribute('aria-expanded', String(calcOn)); rows(); } } }, icon('scales'), h('span', null, C('x.calc')));
  if (calc) calc.el.hidden = true;
  const el = h('div', { class: 'x-table' }, h('div', { class: 'x-table-scroll' }, h('table', null, h('thead', null, h('tr', null, heads)), body)), x.note && h('p', { class: 'x-table-note' }, L(x.note)), h('div', { class: 'x-tools x-tools-foot' }, h('span', { class: 'x-note' }, C('x.rowHint')), toggle), calc);
  return { el, destroy() {} };
}

function Calculator() {
  const keys = ['a', 'n1', 'b', 'n0']; const v = {}; let active = 0; const inputs = {};
  const field = (k, i, label, group) => h('label', { class: 'x-calc-field' }, h('span', null, C(label)), h('input', { type: 'text', inputmode: 'numeric', maxlength: 9, autocomplete: 'off', class: 'x-calc-in', 'aria-label': T(() => `${tc(group)} ${tc(label)}`), ref: (n) => { inputs[k] = n; }, on: { focus: () => focus(i), input: () => { const s = inputs[k].value.replace(/[^\d.]/g, ''); inputs[k].value = s; v[k] = s === '' ? NaN : Number(s); show(); } } }));
  const out = { ar1: h('output'), ar0: h('output'), rr: h('output', { class: 'x-calc-big' }), rd: h('output'), ci: h('span', { class: 'x-calc-ci' }), msg: h('p', { class: 'x-calc-msg', role: 'status' }) };
  const pct = (n) => `${fmtNum(n * 100, 1)}%`; const work = (a, n, r) => `${fmtNum(a, 2)} ÷ ${fmtNum(n, 2)} = ${pct(r)}`;
  function focus(i) { active = i; keys.forEach((k, j) => inputs[k].classList.toggle('is-active', j === i)); }
  function show() {
    const r = twoByTwo(v); const put = (node, ok, f) => setText(node, ok ? T(f) : '—');
    put(out.ar1, r.ar1 !== null, () => work(v.a, v.n1, r.ar1)); put(out.ar0, r.ar0 !== null, () => work(v.b, v.n0, r.ar0));
    put(out.rr, r.rr !== null, () => fmtNum(r.rr, r.rr < 10 ? 2 : 1)); put(out.rd, r.rd !== null, () => pct(r.rd));
    setText(out.ci, r.ci ? C('x.ci', { lo: fmtNum(r.ci[0], 2), hi: fmtNum(r.ci[1], r.ci[1] < 10 ? 2 : 1) }) : ''); setText(out.msg, r.bad ? C('x.calcBad') : '');
  }
  const el = h('section', { class: 'x-calc', 'aria-label': C('x.calc') },
    h('div', { class: 'x-calc-grid' },
      h('fieldset', null, h('legend', null, C('x.exposed')), field('a', 0, 'x.ill', 'x.exposed'), h('i', { 'aria-hidden': 'true' }, '/'), field('n1', 1, 'x.total', 'x.exposed'), h('div', { class: 'x-calc-ar' }, h('span', null, C('x.ar')), out.ar1)),
      h('fieldset', null, h('legend', null, C('x.unexposed')), field('b', 2, 'x.ill', 'x.unexposed'), h('i', { 'aria-hidden': 'true' }, '/'), field('n0', 3, 'x.total', 'x.unexposed'), h('div', { class: 'x-calc-ar' }, h('span', null, C('x.ar')), out.ar0)),
      h('div', { class: 'x-calc-rr' }, h('span', null, C('x.rr')), out.rr, out.ci, h('div', { class: 'x-calc-rd' }, h('span', null, C('x.rd')), out.rd))),
    h('div', { class: 'x-calc-foot' }, h('p', { class: 'x-note' }, C('x.calcHint')), out.msg, h('button', { type: 'button', class: 'x-tool-btn', on: { click: () => { keys.forEach((k) => { v[k] = NaN; inputs[k].value = ''; }); focus(0); show(); uiSound('ui.close'); } } }, icon('refresh'), h('span', null, C('x.clear')))));
  focus(0); show();
  return {
    el,
    fill(nums) {
      uiSound('typewriter'); if (nums.length === 2) active -= active % 2;
      for (const n of nums) { const k = keys[active]; v[k] = n; inputs[k].value = String(n); active = (active + 1) % 4; }
      focus(active); show();
    },
  };
}

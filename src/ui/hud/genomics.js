// Genomic analysis bench: the sequences in hand, how many differences lie between them, what a molecular clock
// makes of that, and how much of the public database the answer is really resting on.
// The panel never tells the player what the answer is: it lays out the evidence and lets them sign a reading.
import { h, T, t, icon, fmtNum, fmtPct, regionName, countryNameCi, dateOf, setKids, Bar } from './util.js';
import { ActionList } from './actions.js';
import { Modal } from '../kit/overlay.js';

/** How a pairwise distance reads: one chain, unclear, or separate introductions. */
export const spreadBand = (snp) => (snp <= 1 ? 'tight' : snp < 5 ? 'near' : 'wide');

export function GenomicsPanel(ctx) {
  const { game, world } = ctx;
  const head = h('div', { class: 'gen-head' });
  const queue = h('div', { class: 'gen-queue' });
  const matrix = h('div', { class: 'gen-matrix' });
  const reading = h('div', { class: 'gen-reading' });
  const clock = h('div', { class: 'gen-clock' });
  const db = h('div', { class: 'gen-db' });
  const match = h('div', { class: 'gen-match' });
  const actions = ActionList(ctx, { scope: () => ({ kind: 'global' }), filter: (d) => d.cat === 'genomics', maxOptions: 8 });

  function drawHead(g, v) {
    setKids(head,
      stat('clock', T(`hud.gen.clock.${g.clock}`), t('hud.gen.rateValue', { n: fmtNum(g.rate, 1) })),
      stat('samples', fmtNum(g.samples.length), t('hud.gen.genomeLen', { n: fmtNum(g.genomeLength) })),
      stat('programme', t('hud.gen.levelValue', { n: g.programme }), T(g.curated ? 'hud.gen.curated' : 'hud.gen.notCurated')),
      stat('shared', fmtNum(g.db ? g.db.total : 0), t('hud.gen.sharedValue', { n: fmtNum(g.db ? g.db.shared : 0) })));
    setKids(queue, ...(g.running.length
      ? g.running.map((r) => h('div', { class: 'gen-run' }, icon('flask'),
        h('span', null, T('hud.gen.running', { country: countryNameCi(world, r.ci), src: T(`sim.gen.src.${r.src}`) })),
        h('b', { class: 'num' }, t('hud.gen.daysLeft', { n: r.daysLeft }))))
      : [h('p', { class: 'hud-empty' }, T('hud.gen.noRuns'))]));
  }
  const stat = (k, value, note) => h('div', { class: 'gen-stat' }, h('span', { class: 'gen-k' }, T(`hud.gen.stat.${k}`)), h('b', { class: 'num' }, value), h('span', { class: 'gen-note' }, note));

  function drawMatrix(g) {
    if (!g.samples.length) { setKids(matrix, h('p', { class: 'hud-empty' }, T('hud.gen.noSamples'))); setKids(reading, h('p', { class: 'hud-empty' }, T('hud.gen.noReading'))); return; }
    const ids = g.samples.map((s) => s.id);
    const at = new Map(g.pairs.map((p) => [p.a + ':' + p.b, p]));
    const cell = (a, b) => {
      if (a === b) return h('td', { class: 'gen-self' }, '—');
      const p = at.get(a + ':' + b) || at.get(b + ':' + a);
      if (!p) return h('td', { class: 'gen-self' }, '');
      return h('td', { class: 'gen-cell', dataset: { band: spreadBand(p.snp) }, title: t('hud.gen.cellTitle', { a, b, n: p.snp }) }, h('span', { class: 'num' }, fmtNum(p.snp)), p.partial ? h('i', { class: 'gen-partial', title: t('hud.gen.partial') }, '*') : null);
    };
    setKids(matrix, h('table', { class: 'gen-table' },
      h('caption', null, T('hud.gen.matrixCaption')),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, T('hud.gen.sample')), ...ids.map((id) => h('th', { scope: 'col', class: 'num' }, `#${id}`)))),
      h('tbody', null, g.samples.map((s) => h('tr', null,
        h('th', { scope: 'row' }, h('span', { class: 'num' }, `#${s.id}`), h('span', { class: 'gen-src', dataset: { src: s.src } }, T(`sim.gen.src.${s.src}`)), h('span', { class: 'gen-where' }, countryNameCi(world, s.ci))),
        ...ids.map((id) => cell(s.id, id)))))));
    const band = g.spread || 'tight';
    const bar = Bar({ label: T('hud.gen.spreadLabel'), tone: band === 'wide' ? 'amber' : band === 'near' ? 'cyan' : 'green' });
    bar.set(Math.min(1, (g.widest || 0) / 40));
    setKids(reading,
      h('div', { class: 'gen-band', dataset: { band } }, icon(band === 'wide' ? 'warning' : 'info'),
        h('div', null, h('b', null, T(`hud.gen.band.${band}`)), h('p', null, T(`hud.gen.bandWhy.${band}`)))),
      h('div', { class: 'gen-range' }, bar,
        h('span', { class: 'num' }, t('hud.gen.range', { lo: fmtNum(g.closest ?? 0), hi: fmtNum(g.widest ?? 0) }))),
      h('ul', { class: 'gen-rule' }, ['tight', 'near', 'wide'].map((k) => h('li', { dataset: { band: k, on: String(k === band) } }, T(`hud.gen.rule.${k}`)))));
  }

  function drawClock(g) {
    const d = g.divergence;
    if (!d) { setKids(clock, h('p', { class: 'hud-empty' }, T('hud.gen.noClock'))); return; }
    setKids(clock,
      h('p', { class: 'gen-lead' }, T('hud.gen.clockLead', { n: fmtNum(g.widest || 0), rate: fmtNum(d.rate, 1) })),
      h('div', { class: 'gen-years' }, h('b', { class: 'num' }, t('hud.gen.years', { n: fmtNum(d.years, 2) })),
        h('span', { class: 'num' }, t('hud.gen.ci', { lo: fmtNum(d.lo, 2), hi: fmtNum(d.hi, 2) }))),
      h('p', { class: 'gen-fit', dataset: { clean: String(!!d.clean) } }, icon(d.clean ? 'success' : 'warning'),
        T(d.clean ? 'hud.gen.fitClean' : 'hud.gen.fitDirty', { r2: fmtNum(d.r2, 2) })));
  }

  function drawDb(g) {
    const rows = g.db ? g.db.regions.slice(0, 8) : [];
    setKids(db,
      h('p', { class: 'gen-lead' }, T('hud.gen.dbLead', { n: fmtNum(g.db ? g.db.total : 0) })),
      h('div', { class: 'gen-bars' }, rows.map((r) => h('div', { class: 'gen-bar-row' },
        h('span', { class: 'gen-bar-k' }, regionName(world, r.region)),
        h('span', { class: 'gen-bar' }, h('i', { style: { transform: `scaleX(${Math.max(0.01, r.share)})` } })),
        h('b', { class: 'num' }, `${fmtNum(r.n)} · ${fmtPct(r.share, 0)}`)))),
      h('p', { class: 'gen-note' }, T(g.db && g.db.clean ? 'hud.gen.dbClean' : 'hud.gen.dbDirty')),
      g.db && g.db.shared ? h('p', { class: 'gen-note' }, T('hud.gen.dbShared', { n: fmtNum(g.db.shared) })) : null);
  }

  function drawMatch(g, v) {
    if (!g.match) { setKids(match, h('p', { class: 'hud-empty' }, T('hud.gen.noMatch'))); return; }
    const m = g.match;
    setKids(match,
      h('div', { class: 'gen-headline' },
        h('b', { class: 'num' }, `${fmtNum(m.pct, 2)}%`),
        h('span', null, T('hud.gen.matchTo', { region: regionName(world, m.region), n: fmtNum(m.snp) }))),
      h('p', { class: 'gen-note' }, T('hud.gen.matchRecords', { n: fmtNum(m.records), day: dateOf(v, m.day) })),
      m.thin ? h('p', { class: 'gen-warn' }, icon('warning'), T('hud.gen.matchThin', { region: regionName(world, m.homeRegion), n: fmtNum(m.homeRecords) })) : null,
      g.recombinationFlag ? h('p', { class: 'gen-warn' }, icon('warning'), T('hud.gen.matchRecomb')) : null,
      h('p', { class: 'gen-note' }, T('hud.gen.matchCaveat')));
  }

  function draw() {
    const v = game.view(); const g = v.genomics;
    if (!g) return;
    drawHead(g, v); drawMatrix(g); drawClock(g); drawDb(g); drawMatch(g, v);
    const call = g.call;
    setKids(callBox, call
      ? h('div', { class: 'gen-call', dataset: { call: call.call } }, icon('scales'),
        h('div', null, h('b', null, T(`sim.gen.call.${call.call}`)), h('p', null, T('hud.gen.callSince', { day: dateOf(v, call.day), n: call.daysLeft }))))
      : h('p', { class: 'hud-empty' }, T('hud.gen.noCall')));
    actions.update();
  }
  const callBox = h('div', { class: 'gen-callbox' });

  const body = h('div', { class: 'gen', dataset: { hud: 'genomics' } },
    h('p', { class: 'gen-intro' }, T('hud.gen.lead')),
    head,
    h('div', { class: 'gen-grid' },
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.gen.h.samples')), queue, matrix),
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.gen.h.reading')), reading, h('h3', { class: 'ctx-h' }, T('hud.gen.h.clock')), clock),
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.gen.h.match')), match, h('h3', { class: 'ctx-h' }, T('hud.gen.h.db')), db),
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.gen.h.call')), callBox, actions)));

  const modal = Modal({ title: T('hud.panel.genomics'), kicker: T('hud.gen.kicker'), size: 'xl', class: 'modal-hud modal-genomics', body, onClose: () => actions.destroy() });
  draw();
  return { modal, update: draw };
}

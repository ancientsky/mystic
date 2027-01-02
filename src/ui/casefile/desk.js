// The desk: a tray of everything found so far, one exhibit in hand beside the story, and the full board for comparing.
// Each exhibit has exactly one live sheet that moves between the two, so sorting, rings and calculations survive.
import { h, on, animate, announce, text, arrowNav } from '../kit/dom.js';
import { IconButton } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { Sheet } from './exhibits/index.js';
import { L, C, EXHIBIT_ICON } from './text.js';

export function createDesk(cf, { onBoard } = {}) {
  let ids = []; let inHand = null; let pins = []; let boardOpen = false; let back = null; const fresh = new Set(); const sheets = new Map();
  const slots = () => (innerWidth >= 1800 ? 3 : innerWidth <= 600 ? 1 : 2);
  const sheet = (id) => {
    if (!sheets.has(id)) {
      const act = (cls, name, label, fn) => IconButton({ icon: name, label: C(label), size: 'sm', class: cls, onClick: fn });
      sheets.set(id, Sheet({ exhibit: cf.exhibits[id], number: ids.indexOf(id) + 1, actions: [
        act('act-hand', 'layers', 'x.compare', () => { pin(id); board(true); }), act('act-hand', 'close', 'x.putAway', () => { putAway(); }), act('act-board', 'close', 'x.unpin', () => { pins = pins.filter((p) => p !== id); fillBoard(); })] }));
    }
    return sheets.get(id).el;
  };
  const hand = h('div', { class: 'cf-hand' }); const tray = h('nav', { class: 'cf-tray', 'aria-label': C('cf.evidence') });
  const list = h('div', { class: 'cf-board-list', role: 'group', 'aria-label': C('cf.evidence') }); const spread = h('div', { class: 'cf-spread' });
  const question = h('p', { class: 'cf-board-q', hidden: true });
  const boardEl = h('section', { class: 'cf-board', 'aria-label': C('cf.board'), hidden: true },
    h('header', { class: 'cf-board-head' }, h('h2', null, C('cf.board')), question, IconButton({ icon: 'close', label: C('x.putAway'), onClick: () => board(false), sound: 'ui.close' })), list, spread);
  const el = h('section', { class: 'cf-desk', 'aria-label': C('cf.evidence') }, hand, tray);
  const offs = [arrowNav(tray, '.cf-chip', { keys: 'horizontal' }), arrowNav(list, '.cf-chip'), on(window, 'resize', () => { if (boardOpen && pins.length > slots()) fillBoard(); })];

  const chip = (id, onClick, state) => h('button', { type: 'button', class: ['cf-chip', fresh.has(id) && 'is-new'], 'aria-pressed': String(state), title: L(cf.exhibits[id].title), on: { click: onClick, pointerenter: () => uiSound('ui.hover') } },
    icon(EXHIBIT_ICON[cf.exhibits[id].type] ?? 'info'), h('span', { class: 'cf-chip-n' }, String(ids.indexOf(id) + 1)), h('span', { class: 'cf-chip-t' }, L(cf.exhibits[id].title)));
  const fillTray = () => { tray.hidden = !ids.length; tray.replaceChildren(...ids.map((id) => chip(id, () => (inHand === id ? putAway() : take(id)), inHand === id))); tray.querySelector('[aria-pressed="true"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); };
  function fillBoard() {
    pins = pins.slice(-slots()); for (const id of pins) fresh.delete(id);
    list.replaceChildren(...ids.map((id) => chip(id, () => { uiSound('ui.click'); if (pins.includes(id)) pins = pins.filter((p) => p !== id); else pin(id); const i = ids.indexOf(id); fillBoard(); list.children[i]?.focus({ preventScroll: true }); }, pins.includes(id))));
    spread.dataset.n = pins.length; spread.replaceChildren(...(pins.length ? pins.map(sheet) : [h('p', { class: 'cf-board-empty' }, C(ids.length ? 'x.boardPick' : 'x.boardEmpty'))]));
  }
  function pin(id) { pins = [...pins.filter((p) => p !== id), id]; }
  function take(id, { quiet = false } = {}) {
    inHand = id; fresh.delete(id); const node = sheet(id); hand.replaceChildren(node); el.classList.add('is-open'); fillTray();
    if (!quiet) uiSound(cf.era.year < 2008 ? 'paper' : 'ui.open');
    animate(node, [{ opacity: 0, transform: 'translate(3rem, 4rem) rotate(5deg) scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: 460 });
  }
  function putAway() { if (!inHand) return; inHand = null; hand.replaceChildren(); el.classList.remove('is-open'); fillTray(); uiSound('ui.close'); }
  function board(open) {
    if (open === boardOpen) return; boardOpen = open; boardEl.hidden = !open; uiSound(open ? 'ui.open' : 'ui.close');
    if (open) {
      back = document.activeElement;
      if (inHand) pin(inHand); for (const id of ids.slice().reverse()) if (pins.length < slots() && !pins.includes(id)) pins.unshift(id); fillBoard(); (list.querySelector('[aria-pressed="true"]') ?? boardEl.querySelector('button'))?.focus({ preventScroll: true });
      animate(boardEl, [{ opacity: 0, transform: 'scale(1.015)' }, { opacity: 1, transform: 'none' }], { duration: 260 });
    } else { if (inHand) { hand.replaceChildren(sheet(inHand)); } fillTray(); if (back?.isConnected) back.focus({ preventScroll: true }); }
    onBoard?.(open);
  }
  return {
    el, board: boardEl, isBoard: () => boardOpen, toggleBoard: (v = !boardOpen) => board(v), putAway, inHand: () => inHand,
    /** Sync with the run. New exhibits land in hand with a sound; `keep` leaves the current one out (deductions). */
    sync(seen, added, { keep = false } = {}) {
      ids = seen.slice(); added.forEach((id) => fresh.add(id));
      if (added.length) { take(added[added.length - 1], { quiet: true }); for (const id of added) announce(['', text(L(cf.exhibits[id].title))].join(' ')); } else if (!keep && inHand) { inHand = null; hand.replaceChildren(); el.classList.remove('is-open'); }
      fillTray(); if (boardOpen) fillBoard();
    },
    question(q) { question.hidden = !q; question.replaceChildren(...(q ? [h('b', null, C('x.question')), h('span', null, q)] : [])); },
    destroy() { offs.forEach((f) => f()); sheets.forEach((s) => s.destroy()); sheets.clear(); },
  };
}

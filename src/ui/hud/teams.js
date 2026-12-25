// Field teams board: roster, assignments, travel ETA, and deploy / retask / recall. Deployment targets are chosen
// by clicking the globe (target mode), then a task is picked for the destination.
import { h, T, t, icon, fmtPct, costChips, reasonText, Bar, countryName, setKids, addKids } from './util.js';
import { Modal } from '../kit/overlay.js';
import { Button } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';

const DEPLOY = { id: 'team.deploy', nameKey: 'sim.action.team.deploy.name', cat: 'field' };

/** Ask for a task for `team` in `country`, then issue the order. Resolves true when a deployment was ordered. */
export function pickTask(ctx, teamId, country) {
  const { game, sim, world } = ctx;
  return new Promise((resolve) => {
    let done = false;
    const opts = sim.TEAM_TASKS.map((task) => {
      const action = { type: 'team.deploy', team: teamId, country, task: task.id };
      const pv = sim.previewAction(game.state, game.world, action);
      return h('button', { type: 'button', class: ['act-opt', 'act-opt-tall', !pv.ok && 'is-off'], 'aria-disabled': pv.ok ? undefined : 'true',
        on: { click: async () => { if (!pv.ok) { uiSound('ui.error'); return; } uiSound('ui.click'); done = true; modal.close(); const r = await game.perform(action, DEPLOY); resolve(!!r?.ok); } } },
      h('span', { class: 'act-opt-main' }, h('span', { class: 'act-opt-label' }, T(task.nameKey)), h('span', { class: 'act-opt-desc' }, T(task.descKey))),
      h('span', { class: 'act-opt-side' }, pv.ok ? costChips(pv.cost, { showFree: false }) : h('span', { class: 'act-why' }, reasonText(pv.reason))));
    });
    const modal = Modal({ title: T('hud.teams.taskTitle', { team: t('sim.team.label', { n: teamId }) }), kicker: T(() => countryName(world, country)), size: 'md', class: 'modal-hud', body: h('div', { class: 'act-opts' }, opts), onClose: () => { if (!done) resolve(false); } });
    modal.card.querySelector('.act-opt:not(.is-off)')?.focus({ preventScroll: true });
  });
}

/** Target mode → task picker → order. */
export async function deployTeam(ctx, teamId, presetCountry) {
  const country = presetCountry || await ctx.game.pickTarget({ titleKey: 'sim.action.team.deploy.name', label: T('hud.teams.targetFor', { team: t('sim.team.label', { n: teamId }) }) });
  if (!country) return false;
  return pickTask(ctx, teamId, country);
}

export function TeamsPanel(ctx) {
  const { game, sim, world } = ctx;
  const rows = h('div', { class: 'teams-rows' }); const foot = h('div', { class: 'teams-foot' });
  function draw() {
    const v = game.view();
    setKids(rows, h('div', { class: 'teams-row teams-head' }, h('span', null, T('hud.teams.col.team')), h('span', null, T('hud.teams.col.status')), h('span', null, T('hud.teams.col.where')), h('span', null, T('hud.teams.col.task')), h('span', null, T('hud.teams.col.effect')), h('span')),
      ...v.teams.map((tm) => {
        const busy = tm.status === 'transit' || tm.status === 'returning';
        const eff = Bar({ label: T('hud.teams.col.effect'), tone: 'green' }); eff.set(tm.effectiveness || 0);
        const act = (labelKey, ic, fn, variant = 'secondary', off = false) => h('button', { type: 'button', class: ['btn', 'btn-sm', `btn-${variant}`], disabled: off, on: { click: () => { uiSound('ui.click'); fn(); } } }, icon(ic), h('span', { class: 'btn-label' }, T(labelKey)));
        return h('div', { class: 'teams-row', dataset: { status: tm.status, team: String(tm.id) } },
          h('b', { class: 'teams-name' }, icon('users'), T('sim.team.label', { n: tm.id })),
          h('span', { class: ['tag', `tag-${tm.status}`] }, T(`sim.teamst.${tm.status}`)),
          h('button', { type: 'button', class: 'link-btn teams-where', on: { click: () => { modal.close(); game.select(tm.country, { fly: true }); } } }, tm.status === 'idle' ? T('hud.teams.hq') : T(() => countryName(world, tm.country))),
          h('span', { class: 'teams-task' }, busy ? T('hud.teams.eta', { n: Math.max(0, (tm.eta ?? v.day) - v.day) }) : tm.task ? T(`sim.task.${tm.task}.name`) : '—'),
          h('span', { class: 'teams-eff' }, tm.status === 'active' ? [eff, h('i', { class: 'num' }, fmtPct(tm.effectiveness || 0, 0))] : '—'),
          h('span', { class: 'teams-btns' },
            act(tm.status === 'active' ? 'hud.teams.redeploy' : 'hud.teams.deploy', 'target', async () => { modal.close(); await deployTeam(ctx, tm.id); }, tm.status === 'idle' ? 'primary' : 'secondary', busy),
            tm.status === 'active' ? act('hud.teams.retask', 'refresh', async () => { modal.close(); await pickTask(ctx, tm.id, tm.country); }) : null,
            tm.status === 'active' || tm.status === 'transit' ? act('hud.teams.recall', 'home', async () => { await game.perform({ type: 'team.recall', team: tm.id }, { id: 'team.recall', nameKey: 'sim.action.team.recall.name', cat: 'field' }); draw(); }, 'ghost', tm.status === 'transit') : null));
      }));
    const hire = sim.listActions(game.state, game.world, { kind: 'global' }).find((d) => d.id === 'team.hire');
    setKids(foot, h('p', { class: 'teams-note' }, T('hud.teams.note')),
      hire ? h('div', { class: 'teams-hire' }, costChips(hire.cost), !hire.available && h('span', { class: 'act-why' }, reasonText(hire.reason)),
        Button({ label: T(hire.nameKey), icon: 'plus', size: 'sm', disabled: !hire.available, onClick: async () => { await game.perform({ type: 'team.hire' }, hire); draw(); } })) : null);
  }
  const modal = Modal({ title: T('hud.panel.teams'), kicker: T('hud.teams.kicker'), size: 'lg', class: 'modal-hud modal-teams', body: h('div', { class: 'teams', dataset: { hud: 'teams' } }, rows, foot) });
  draw();
  return { modal, update: draw };
}

// Easter eggs about the cell broadcast (contract: top of ../events-light/eggs.js). `sfx: 'alert.cbs'` is the game's ORIGINAL
// alert, not the real tone; `sfxOpts` goes to audio.sfx as is. It plays quietly, obeys the volume and mute settings, and
// `ui_tremble_soft` (two pixels, once, under a second) is skipped under reduced motion: the text still shows.
import { egg } from '../events-light/egg-dsl.js';
const flag = (name, op, x) => ({ when: { flag: `tw.cbs.${name}`, op, x } });

export const ALERT_EGGS = [
  egg('cbs_first', 'state', 'game', flag('sent', '>=', 1), 'campaign', 'run', { toast: 'line', visual: 'ui_tremble_soft', sfx: 'alert.cbs', sfxOpts: { phones: 12, straggler: true } },
    'The first broadcast of a run: the HUD trembles once, very slightly, and four seconds later a single phone buzzes in a drawer.',
    { line: ['你的介面也收到了。抽屜裡還有一支，慢了四秒', 'Your own screen received it too. So did a phone in the drawer, four seconds late', 'この画面にも届きました。引き出しの一台は四秒遅れです'] }),
  egg('cbs_wolf', 'state', 'game', flag('recent', '>=', 3), 'campaign', 'run', { toast: 'line', prop: 'wooden_wolf_with_phone' },
    'Three broadcasts close together: a small wooden wolf, holding a phone, sits on the shelf.',
    { line: ['成就：狼來了。下一次，請真的有狼', 'Unlocked: The Boy Who Cried Wolf. Next time, do have a wolf', '実績「オオカミが来た」。次は、本当にオオカミがいるときに'] }),
  egg('cbs_typo', 'state', 'game', { when: { event: 'tw.cb_typo' } }, 'campaign', 'run', { toast: 'line', prop: 'red_pencil' },
    'After the alert with the wrong date: a red pencil, sharpened.',
    { line: ['桌上多了一枝紅筆，和一張紙條：「我先唸一遍。」', 'There is a red pencil on the desk, and a note: "Let me read it aloud first"', '机に赤鉛筆が一本。書き置きは「先に声に出して読みます」'] }),
  egg('cbs_restraint', 'state', 'game', { when: { all: [{ flag: 'tw.phase', op: '>=', x: 6 }, { flag: 'tw.cbs.sent', op: '==', x: 0 }, { v: 'daysSinceDetection', op: '>=', x: 90 }] } }, 'campaign debrief', 'run', { toast: 'line', prop: 'phone_asleep_under_cloth' },
    'Recovery without ever having pressed the button: a phone asleep under a folded handkerchief.',
    { line: ['那個按鍵，你一次都沒有按。它謝謝你', 'You never once pressed that button. It is grateful', 'あの釦を、一度も押しませんでした。釦も感謝しています'] }),
  egg('cbs_typed', 'input', 'real', { typed: ['cbs', 'jingbao'] }, 'campaign', 'session', { toast: 'line', sfx: 'alert.cbs', sfxOpts: { phones: 1, straggler: false } },
    'Typing "cbs": one phone, somewhere in the room, clears its throat.',
    { line: ['測試訊息，無需回應。對，真的是測試', 'Test message. No action needed. Yes, really a test', 'テスト配信です。対応は不要です。はい、本当にテストです'] }),
  egg('cbs_name', 'name', 'real', { nameIs: ['國家級', '國家級警報'] }, 'any', 'session', { toast: 'line' },
    'A commander named after the alert. The name is compared only, never shown or voiced.',
    { line: ['指揮官到。請立即就地坐下，喝水', 'The commander has arrived. Please sit down at once, and drink some water', '指揮官が到着しました。直ちにその場に座り、水を飲んでください'] }),
];

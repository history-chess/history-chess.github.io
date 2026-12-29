// Уведомления на виртуальном телефоне: согласие, расписание, показ при закрытом приложении, ход соперника в настоящей партии.
// Запуск: node test/emu-note.mjs <debug.apk> <папка для снимков>
import {OUT, ID, ACT, adb, sh, soft, wait, score, log, say, ok, shot, ev, till, start, stop, go, press} from './phone.mjs';
import fs from 'node:fs';

const HOST = 'play.history-chess.workers.dev',
  Origin = 'https://history-chess.github.io',
  N = 'Capacitor.Plugins.Notify',
  // заголовки показанных уведомлений нашего приложения
  shown = () => {
    const d = soft('dumpsys notification --noredact');
    return [...d.matchAll(/NotificationRecord\([^\n]*pkg=io\.github\.historychess\.debug[\s\S]*?(?=\n\s*NotificationRecord\(|\n\s*\n)/g)]
      .map(m => [(m[0].match(/android\.title=\w+ \(([^\n]*)\)/) || [])[1], (m[0].match(/android\.text=\w+ \(([^\n]*)\)/) || [])[1]])
      .filter(x => x[0]);
  },
  until = async (f, ms) => {
    const t = Date.now();
    for (;;) {
      const r = await f();
      if (r || Date.now() - t > ms) return r;
      await wait(2500);
    }
  };

// соперник по сети: зовёт на партию без часов и ходит белыми
const foe = async () => {
  const r = await (
    await fetch(`https://${HOST}/new`, {method: 'POST', headers: {Origin}, body: JSON.stringify({v: 'c', c: '0', sd: 'b', n: 'Host', a: 'owl'})})
  ).json();
  const w = new WebSocket(`wss://${HOST}/g/${r.id}`, {headers: {Origin}});
  let st = null;
  w.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'st') st = m;
  };
  await new Promise((y, n) => ((w.onopen = y), (w.onerror = () => n(Error('ws')))));
  w.send('{"t":"hi"}');
  await until(() => st, 15000);
  w.send(JSON.stringify({t: 'join', n: 'Anna', a: 'cat'}));
  await until(() => st && st.st === 'play', 15000);
  return {id: r.id, k: r.k, st: () => st, move: u => w.send(JSON.stringify({t: 'm', n: st.m ? st.m.split(' ').length : 0, u})), res: () => w.send('{"t":"res"}'), off: () => w.close()};
};

try {
  const api = +sh('getprop ro.build.version.sdk');
  adb('install', '-r', process.argv[2]);
  sh('settings put system user_rotation 0');
  if (api >= 33) soft(`pm revoke ${ID} android.permission.POST_NOTIFICATIONS`);
  await start();
  await ev("S.lang='ru',S.set.mus=false,delete S.set.nt,save(),nav.lang('ru')");
  await wait(1500);

  // 1. согласие
  await ev('S.day=today(),save()');
  ok(await till("!!document.querySelector('.nta[open]')", 15000), 'the owl asks once there is a reason');
  await wait(700);
  shot('20-ask');
  await press('#nt-y');
  if (api >= 33) {
    // окно самого телефона: нажать «Разрешить»
    const b = await until(() => {
      soft('uiautomator dump /sdcard/n.xml');
      return soft('cat /sdcard/n.xml').match(/permission_allow_button"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    }, 25000);
    shot('21-permission');
    ok(b, 'the phone asks for permission');
    if (b) sh(`input tap ${(+b[1] + +b[3]) / 2} ${(+b[2] + +b[4]) / 2}`);
  }
  ok(await till('S.set.nt&&S.set.nt.on===1', 15000), 'notifications are on', await ev('JSON.stringify(S.set.nt)'));
  await go('profile');
  ok(await till("document.querySelectorAll('#ap-n [data-n]').length===4&&!!document.querySelector('#ap-n select')", 8000), 'settings in the cabinet');
  await ev("document.querySelector('.ap').scrollIntoView()");
  await wait(900);
  shot('22-settings');

  // 2. своё расписание приложения дошло до системы
  await ev('dispatchEvent(new Event("saved"))');
  await wait(6000);
  const jobs = (soft('dumpsys jobscheduler').match(new RegExp(`JOB [^\\n]*${ID}/androidx\\.work`, 'g')) || []).length;
  ok(jobs >= 3, 'reminders are scheduled', jobs);

  // 3. напоминание приходит в свёрнутом приложении
  await ev('window.NOTE_TEST=1');
  await ev(
    `${N}.plan({names:{day:'Задача дня'},list:[{id:7,at:Date.now()+9000,ch:'day',title:'Задача дня',body:'Мат близко, а соперник ещё не знает. Найдёте?',go:'d-caesar',pic:'joy',test:true}]})`
  );
  sh('input keyevent 3');
  const day = await until(() => shown().find(x => x[0] === 'Задача дня'), 90000);
  ok(day, 'the reminder arrives with the app closed', day || shown());

  // 4. соперник сходил
  const f = await foe();
  sh(`am start -n ${ID}/${ACT}`);
  await wait(2500);
  ok(!shown().length, 'opening the app clears old notifications', shown());
  await ev(`(()=>{const L=JSON.parse(localStorage['caissa-on']||'{}');L['${f.id}']={k:'${f.k}',v:'c',c:'0',st:'play',n:'Anna',a:'cat',me:'b',g:1,mv:0,t:Date.now()};localStorage['caissa-on']=JSON.stringify(L)})()`);
  const watch = `${N}.watch({names:{turn:'Онлайн-партии'},games:[{id:'${f.id}',st:'play',me:'b',g:1,n:0,who:'Anna',k:''}],text:{turn:['Ваш ход','{n} ждёт ответа.'],won:['Партия выиграна!','{n} складывает фигуры. Загляните в разбор.']},host:'${HOST}',soon:4,test:true})`;
  f.move('e2e4');
  await until(() => f.st().m === 'e2e4', 10000);
  await ev(watch);
  sh('input keyevent 3');
  const turn = await until(() => shown().find(x => x[0] === 'Ваш ход'), 100000);
  ok(turn && /Anna/.test(turn[1]), 'your move: the opponent has answered', turn || shown());
  ok(f.st().b.on === 0, 'and the opponent does not see you online', f.st().b);
  sh('cmd statusbar expand-notifications');
  await wait(2500);
  shot('23-shade');

  // 5. нажатие открывает эту партию
  soft('uiautomator dump /sdcard/s.xml');
  const b = soft('cat /sdcard/s.xml').match(/text="Ваш ход"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
  if (b) sh(`input tap ${Math.round((+b[1] + +b[3]) / 2)} ${Math.round((+b[2] + +b[4]) / 2)}`);
  else {
    sh('cmd statusbar collapse');
    sh(`am start -a android.intent.action.VIEW -d 'https://history-chess.github.io/#g=${f.id}' -n ${ID}/${ACT}`);
  }
  await wait(1500);
  ok(await till(`location.hash==='#g=${f.id}'&&!!document.querySelector('.play .board')&&Online.s&&Online.s.m==='e2e4'`, 25000), 'a tap opens that very game', [!!b, await ev('location.hash')]);
  await wait(1200);
  shot('24-game');

  // 6. второй раз о том же ходе не говорим, а о победе говорим
  await ev("nav.go('')");
  await wait(800);
  await ev(watch);
  sh('input keyevent 3');
  await wait(20000);
  ok(!shown().length, 'the same move is not announced twice', shown());
  // сдача на первом ходу партией не считается, поэтому сначала ответ чёрных
  const h = new WebSocket(`wss://${HOST}/g/${f.id}`, {headers: {Origin}});
  await new Promise(y => (h.onopen = y));
  h.send(JSON.stringify({t: 'hi', k: f.k}));
  await wait(1500);
  h.send('{"t":"m","n":1,"u":"e7e5"}');
  await until(() => f.st().m === 'e2e4 e7e5', 10000);
  h.close();
  f.res();
  sh(`am start -n ${ID}/${ACT}`);
  await wait(2000);
  await ev(watch);
  sh('input keyevent 3');
  const won = await until(() => shown().find(x => x[0] === 'Партия выиграна!'), 100000);
  ok(won, 'the end of the game is announced', won || shown());
  f.off();
  stop();
} catch (e) {
  score.bad++;
  say('BAD  stopped: ' + e.stack);
  try {
    fs.writeFileSync(`${OUT}/logcat-note.txt`, adb('logcat', '-d', '-t', '1500'));
    shot('99-note');
  } catch {}
}
if (score.bad)
  try {
    fs.writeFileSync(`${OUT}/logcat-note.txt`, adb('logcat', '-d', '-t', '3000'));
  } catch {}
say(`${score.n - score.bad} of ${score.n}, bad: ${score.bad}`);
fs.writeFileSync(`${OUT}/note.txt`, log.join('\n') + '\n');
process.exit(score.bad ? 1 : 0);

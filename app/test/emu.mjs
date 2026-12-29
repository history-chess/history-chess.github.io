// Проверка собранного приложения на виртуальном телефоне: запуск, движок, онлайн, музыка, «Назад», «Поделиться», работа без сети.
// Запуск: node test/emu.mjs <debug.apk> <trial.apk> <папка для снимков>; нужен включённый эмулятор и adb
import {OUT, ID, ACT, adb, sh, soft, wait, score, log, say, ok, shot, top, errs, ev, till, soon, start, stop, go, press, move, back, turn} from './phone.mjs';
import fs from 'node:fs';

const [APK, TRIAL] = process.argv.slice(2);

try {
  say('device: Android ' + sh('getprop ro.build.version.release') + ', ' + sh('wm size') + ', ' + sh('wm density'));
  adb('install', '-r', APK);
  sh('settings put system accelerometer_rotation 0');
  sh('settings put global hide_error_dialogs 1'); // окна «не отвечает» самого виртуального телефона перехватывают касания
  // вчетверо меньше точек, та же разметка: рисует процессор, и так виртуальный телефон не захлёбывается
  sh('wm size 540x1200');
  sh('wm density 210');
  await wait(3000);

  // 1. запуск
  sh(`am start -n ${ID}/${ACT}`);
  await wait(1600);
  shot('01-splash');
  stop();
  const ms = await start();
  ok(ms, 'opens', ms + ' ms to the first page');
  say('webview: ' + (await ev('navigator.userAgent')).match(/Chrome\/[\d.]+/)[0]);
  ok((await ev('location.origin')) === 'https://history-chess.github.io', 'pages live under the site address', await ev('location.href'));
  ok(await ev("window.APP==='android'&&S.lang&&T.on.t"), 'language picked from the phone', await ev('S.lang'));
  await ev("S.lang='ru',S.set.mus=false,S.set.nt={on:0},save(),nav.lang('ru')");
  await wait(1200);
  ok(await ev("document.documentElement.classList.contains('low')&&document.querySelectorAll('.tabbar .nav>*').length===4"), 'bottom bar');
  ok(await ev("document.fonts.check('700 20px \"HC Brand\"')"), 'fonts');
  const pad = await ev("[getComputedStyle(document.querySelector('.site-head')).paddingTop,getComputedStyle(document.querySelector('.tabbar')).paddingBottom,innerWidth,innerHeight,document.documentElement.scrollWidth]");
  ok(pad[4] <= pad[2], 'nothing sticks out sideways', pad);
  await wait(1500);
  shot('02-home');

  // 2. движок и вибрация
  await go('trainer');
  await move('e2', 'e4');
  const reply = await till("G&&G.ch&&G.ch.history().length>1", 45000);
  ok(reply, 'engine answers', await ev("G&&G.ch?G.ch.history().join(' '):''"));
  await wait(1200);
  shot('03-game');
  ok(/historychess/.test(soft('dumpsys vibrator_manager')), 'the phone buzzed');
  await wait(3500);
  ok(/KEEP_SCREEN_ON|keepScreenOn=true/i.test(soft(`dumpsys window windows | grep -A40 ${ID}`)), 'screen stays on at the board');

  // 3. «Назад»
  await go('masters');
  shot('04-duels');
  await back();
  ok((await ev('document.body.dataset.at')) === 'trainer', 'back goes one page back', await ev('document.body.dataset.at'));
  await press('#nv-b');
  await wait(300);
  shot('05-menu');
  const was = await ev("!document.querySelector('#nv-l').hidden");
  await back();
  ok(was && (await ev("document.querySelector('#nv-l').hidden&&document.body.dataset.at==='trainer'")), 'back closes the menu first');
  await go('profile');
  await press('#cb-av');
  await wait(700);
  shot('06-portraits');
  const dlg = await ev("!!document.querySelector('dialog[open]')");
  await back();
  ok(dlg && !(await ev("!!document.querySelector('dialog[open]')")), 'back closes a dialog');
  await wait(600);
  await ev("document.querySelector('.ap').scrollIntoView({block:'center',behavior:'instant'})");
  await wait(900);
  shot('07-settings');
  ok(await ev("document.querySelector('.ap').textContent.includes('Вибрация')&&!document.querySelector('.prof').textContent.includes('браузер')"), 'app settings, no talk of browsers');

  // 4. клавиатура
  await press('#cb-n');
  await wait(1500);
  const kb = /mInputShown=true/.test(soft('dumpsys input_method'));
  shot('08-keyboard');
  ok(await ev("document.body.classList.contains('typing')"), 'bar hides while typing', 'keyboard shown: ' + kb);
  await ev('document.activeElement.blur()');
  if (kb) await back();
  await wait(500);

  // 5. приглашение
  await go('online');
  await wait(2500);
  shot('09-online');
  ok(!(await ev("document.querySelector('#view').textContent.includes('Без часов·')")), 'online page');
  // подсказка совы: маленькая и не закрывает страницу
  const owl = await ev(
    "(()=>{document.querySelectorAll('.owl-p').forEach(e=>e.remove());Owl.knock();const d=document.querySelector('.owl-p');if(!d)return 0;const h=d.getBoundingClientRect().height;d.remove();return Math.round(h)})()"
  );
  ok(owl > 0 && owl < 160, 'the owl bubble is small', owl);
  await press('#ol-f .btn-gold');
  const link = await till("(document.querySelector('#ol-u')||{}).textContent", 20000);
  ok(/^history-chess\.github\.io\/#g=[a-z2-9]{10}$/.test(link || ''), 'a game is created on the server, the link leads to the site', link);
  await wait(800);
  shot('10-invite');
  await press('#ol-x');
  await wait(1500);

  // 7. внешняя ссылка открывается в браузере, приложение остаётся на месте
  await go('');
  await press('.ad a[href^="http"]');
  await wait(3500);
  ok(await soon(() => !top().includes('historychess')), 'banner opens outside', top().slice(0, 140));
  await wait(3000);
  soft('am force-stop com.android.chrome'); // его окно знакомства всплывает поверх с опозданием
  sh(`am start -n ${ID}/${ACT}`);
  await wait(1500);
  ok((await ev('document.body.dataset.at')) === 'home', 'the app keeps its page');

  // 8. с главной «Назад» сворачивает
  await back();
  ok(await soon(() => !top().includes('historychess')), 'back on the first page puts the app away', top().slice(0, 120));
  ok(soft(`pidof ${ID}`), 'and it keeps running');
  sh(`am start -n ${ID}/${ACT}`);
  await wait(1200);

  // 9. лежачее положение и тёмная тема
  await go('trainer');
  const flat = await turn(1);
  await wait(1200);
  shot('12-landscape');
  ok(flat && (await ev("document.documentElement.classList.contains('flat')&&!!document.querySelector('.tabbar .nav')")), 'landscape: menu on the side', await ev('[innerWidth,innerHeight,document.documentElement.scrollWidth]'));
  const up = await turn(0);
  await till("document.documentElement.classList.contains('low')", 8000);
  ok(up && (await ev("document.documentElement.classList.contains('low')")), 'portrait: bar is back at the bottom', await ev("['turned '+(innerWidth<innerHeight),document.documentElement.className,document.body.className,innerWidth,innerHeight]"));
  sh('cmd uimode night yes');
  ok(await till("matchMedia('(prefers-color-scheme:dark)').matches"), 'dark theme follows the phone');
  await go('campaigns');
  await wait(800);
  shot('13-dark');
  sh('cmd uimode night no');
  await wait(1500);
  say('errors while online: ' + (errs.length ? errs.join('\n   ') : 'none'));
  const app = errs.filter(e => !/net::ERR_/.test(e));
  ok(!app.length, 'no errors in the code');

  // 10. без сети
  errs.length = 0;
  stop();
  sh('cmd connectivity airplane-mode enable');
  soft('svc wifi disable');
  soft('svc data disable');
  await wait(3000);
  const off = await start();
  ok(off, 'opens offline', off + ' ms');
  ok(await ev("fetch('/music/himalayan.mp3?'+Date.now(),{method:'HEAD'}).then(()=>false,()=>true)"), 'really offline', 'navigator.onLine: ' + (await ev('navigator.onLine')));
  ok((await ev('S.lang')) === 'ru', 'settings are kept');
  const R = {};
  for (const k of ['trainer', 'tasks', 'special', 'exercises', 'l-rook', 'openings', 'endgame', 'campaigns', 'c-india', 'masters', 'd-caesar', 'phil', 'history', 'alfonso', 'online', 'profile']) {
    await go(k);
    await wait(900);
    R[k] = await ev("[document.querySelector('#view').textContent.length,[...document.querySelectorAll('#view img')].filter(i=>i.complete&&!i.naturalWidth&&i.src).length]");
  }
  const poor = Object.entries(R).filter(([, [l, i]]) => l < 80 || i);
  ok(!poor.length, 'sixteen pages work offline', poor.length ? JSON.stringify(poor) : Object.values(R).map(x => x[0]).join(' '));
  shot('14-offline-profile');
  await go('tasks');
  ok(await till("document.querySelectorAll('#view .board .pcs>*').length>2"), 'puzzles offline');
  shot('15-offline-puzzle');
  // листаем ходы и разбираем партию движком, тоже без сети
  await go('trainer');
  await wait(1200);
  await press('.stp [data-go=prev]');
  ok(await till("Step.now.i===Step.now.L.length-1&&!document.querySelector('.stp-w').hidden"), 'moves can be stepped through', await ev("document.querySelector('.stp-w').textContent.slice(0,90)"));
  shot('15-step');
  await ev("localStorage['caissa-ga']=JSON.stringify([{v:'c',c:'0',m:'e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3',me:'w',w:{n:'Anna',a:'owl'},b:{n:'Bob',a:'tiger'},r:'b',t:Date.now()}])");
  await go('online');
  await ev('Online.past(Online.games()[0])');
  ok(await till('Study.d&&Study.d.ok', 90000), 'free analysis works offline', await ev("(document.querySelector('.sd-t')||{innerText:''}).innerText.replace(/\\s+/g,' ')"));
  await wait(600);
  shot('15-study');
  await go('d-caesar');
  await wait(1500);
  shot('16-offline-duel');
  await go('online');
  await wait(3000);
  shot('17-offline-online');
  const js = errs.filter(e => !/net::ERR_|WebSocket|Failed to fetch|Failed to load resource/.test(e));
  ok(!js.length, 'no errors offline', js.slice(0, 5).join('\n   '));
  sh('cmd connectivity airplane-mode disable');
  soft('svc wifi enable');
  soft('svc data enable');
  stop();
  await wait(8000);

  // 11. «Поделиться»
  await start();
  await till('navigator.onLine', 15000);
  await go('online');
  await press('#ol-f .btn-gold');
  await till("document.querySelector('#ol-s')", 20000);
  await press('#ol-s');
  await wait(2500);
  shot('11-share');
  ok(/Chooser|Resolver|intentresolver/i.test(top()), 'share sheet opens', top().slice(0, 140));
  await back();
  ok(await till("document.body.dataset.at==='online'&&!document.hidden"), 'the app is back after sharing');
  await press('#ol-x');
  await wait(1500);
  stop();

  // 12. проба: сжатая сборка с другим именем
  const T_ID = 'io.github.historychess.trial';
  adb('install', '-r', TRIAL);
  adb('logcat', '-c');
  const w = sh(`am start -W -n ${T_ID}/${ACT}`),
    t0 = Date.now();
  // страницу этой сборки снаружи не спросишь, поэтому читаем экран, как это делает программа для незрячих
  const seen = () => (soft('uiautomator dump /sdcard/t.xml'), soft('cat /sdcard/t.xml'));
  const at = (x, t) => {
    const m = x.match(new RegExp(`(?:text|content-desc)="(?:${t})"[^>]*?bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`));
    return m && [(+m[1] + +m[3]) / 2, (+m[2] + +m[4]) / 2];
  };
  let x = '',
    duels = null;
  while (!duels && Date.now() - t0 < 60000) duels = at((x = seen()), 'Дуэли|Duels');
  shot('18-trial');
  ok(duels, 'the trial build opens the first page', `${Date.now() - t0} ms`);
  if (duels) {
    sh(`input tap ${duels.map(Math.round).join(' ')}`);
    await wait(3500);
    shot('18-trial-duels');
    ok(/Живой соперник|Play a person/.test(seen()), 'and its bottom bar works');
  }
  // падения чужих программ телефона не наши: смотрим только на свой процесс
  const all = adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'Capacitor:E', 'Capacitor/Console:E').toString().split('\n'),
    mine = new Set([soft(`pidof ${T_ID}`), ...all.filter(l => l.includes(T_ID)).map(l => (l.match(/PID: (\d+)/) || [])[1])].filter(Boolean)),
    crash = all.filter(l => mine.has(l.trim().split(/\s+/)[2])).join('\n');
  ok(soft(`pidof ${T_ID}`) && !/FATAL|not implemented|Unable to/.test(crash), 'no failures in it', (w.match(/TotalTime: \d+/) || [''])[0] + ' ' + crash.split('\n').filter(l => l && !l.startsWith('-')).slice(0, 12).map(l => l.slice(31)).join(' / ').slice(0, 1200));
  sh('input keyevent 3');
  await wait(1200);
  sh('input swipe 250 900 250 200 200');
  await wait(1800);
  shot('19-launcher');
  // 13. музыка с сайта
  await start();
  await go('music');
  await ev("Music.play(Object.keys(MUSIC.T)[0])");
  const snd = await till("Music.el&&Music.el.currentTime>1.5&&[Music.el.src,Math.round(Music.el.duration)]", 40000);
  ok(snd, 'music comes from the site', snd || (await ev("Music.el?[Music.el.src,Music.el.readyState,Music.el.error&&Music.el.error.message]:'no player'")));
  sh('input keyevent 3');
  await wait(2500);
  ok(await ev('Music.el&&Music.el.paused'), 'music stops when the app is put away', 'hidden: ' + (await ev('document.hidden')));
  sh(`am start -n ${ID}/${ACT}`);
  await wait(2500);
  ok(await ev('!document.hidden&&Music.el&&!Music.el.paused'), 'and goes on after coming back');
  stop();
} catch (e) {
  score.bad++;
  say('BAD  stopped: ' + e.stack);
  try {
    say(adb('devices').toString().trim());
    fs.writeFileSync(`${OUT}/logcat.txt`, adb('logcat', '-d', '-t', '1500'));
    shot('99-stopped');
  } catch (e) {
    say('phone is gone: ' + String(e.message).slice(0, 200));
  }
}
say(`${score.n - score.bad} of ${score.n}, bad: ${score.bad}`);
fs.writeFileSync(`${OUT}/report.txt`, log.join('\n') + '\n');
process.exit(score.bad ? 1 : 0);

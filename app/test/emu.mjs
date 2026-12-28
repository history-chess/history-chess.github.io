// Проверка собранного приложения на виртуальном телефоне: запуск, движок, онлайн, музыка, «Назад», «Поделиться», работа без сети.
// Запуск: node test/emu.mjs <debug.apk> <trial.apk> <папка для снимков>; нужен включённый эмулятор и adb
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const [APK, TRIAL, OUT] = process.argv.slice(2),
  ID = 'io.github.historychess.debug',
  ACT = 'io.github.historychess.MainActivity';
fs.mkdirSync(OUT, {recursive: true});
const adb = (...a) => execFileSync('adb', a, {maxBuffer: 1e8, timeout: 120000}),
  sh = c => adb('shell', c).toString().trim(),
  soft = c => {
    try {
      return sh(c);
    } catch (e) {
      return String(e.stdout || '');
    }
  },
  wait = ms => new Promise(r => setTimeout(r, ms));
let bad = 0,
  n = 0;
const log = [],
  say = s => (console.log(s), log.push(s)),
  ok = (v, t, x = '') => {
    n++;
    if (!v) bad++;
    say(`${v ? 'ok  ' : 'BAD '} ${t}${x === '' ? '' : ' | ' + (typeof x === 'string' ? x : JSON.stringify(x))}`);
  };
const shot = f => fs.writeFileSync(`${OUT}/${f}.png`, adb('exec-out', 'screencap', '-p'));
const top = () => (soft('dumpsys activity activities').match(/(?:topResumedActivity|ResumedActivity|mResumedActivity)[^\n]*/) || [''])[0];

// ---- разговор со страницей ----
let ws,
  id = 0,
  ask = new Map(),
  errs = [];
const send = (method, params = {}) =>
  new Promise((yes, no) => {
    const i = ++id,
      t = setTimeout(() => no(Error('no answer: ' + method)), 40000);
    ask.set(i, m => (clearTimeout(t), m.error ? no(Error(m.error.message)) : yes(m.result)));
    ws.send(JSON.stringify({id: i, method, params}));
  });
const ev = async js => {
  const r = await send('Runtime.evaluate', {expression: js, awaitPromise: true, returnByValue: true, userGesture: true});
  if (r.exceptionDetails) throw Error(js.slice(0, 80) + ' → ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
};
const till = async (js, ms = 20000) => {
  const t = Date.now();
  while (Date.now() - t < ms) {
    try {
      const v = await ev(js);
      if (v) return v;
    } catch {}
    await wait(250);
  }
  return null;
};
// то же для самого телефона: медленный виртуальный телефон поворачивается и сворачивает окна не сразу
const soon = async (f, ms = 15000) => {
  const t = Date.now();
  while (Date.now() - t < ms) {
    if (await f()) return true;
    await wait(400);
  }
  return false;
};
const attach = async () => {
  for (let i = 0; i < 240; i++) {
    const pid = soft(`pidof ${ID}`);
    if (pid && soft('cat /proc/net/unix').includes(`webview_devtools_remote_${pid}`)) {
      adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
      try {
        const L = await (await fetch('http://127.0.0.1:9333/json')).json(),
          p = L.find(x => x.type === 'page' && x.url.startsWith('http'));
        if (p) {
          ws = new WebSocket(p.webSocketDebuggerUrl);
          await new Promise((y, z) => ((ws.onopen = y), (ws.onerror = z)));
          ws.onmessage = e => {
            const m = JSON.parse(e.data);
            if (m.id) (ask.get(m.id)?.(m), ask.delete(m.id));
            else if (m.method === 'Runtime.exceptionThrown')
              errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
            else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error')
              errs.push(`${m.params.entry.text} ${m.params.entry.url || ''}`);
          };
          await send('Runtime.enable');
          await send('Log.enable');
          return true;
        }
      } catch {}
    }
    await wait(500);
  }
  return false;
};
const start = async () => {
  sh(`am start -W -n ${ID}/${ACT}`);
  const t = Date.now(),
    a = await attach();
  await till("document.body.dataset.at!==undefined&&document.querySelector('#view').children.length>0", 40000);
  return a && Date.now() - t;
};
const stop = () => {
  try {
    ws.close();
  } catch {}
  sh(`am force-stop ${ID}`);
};
const go = async k => {
  await ev(`nav.go(${JSON.stringify(k)})`);
  await till(`document.body.dataset.at===${JSON.stringify(k || 'home')}`);
  await wait(900);
};
// Настоящее касание экрана. Точка страницы переводится в точки телефона; окно страницы ищем по его рамке на экране
let box = null;
const tap = async (x, y) => {
  if (!box) {
    soft('uiautomator dump /sdcard/u.xml');
    const m = soft('cat /sdcard/u.xml').match(/class="android\.webkit\.WebView"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    box = m ? m.slice(1).map(Number) : [0, 0, 0, 0];
    say('page on the screen: ' + box);
  }
  const d = await ev('devicePixelRatio');
  sh(`input tap ${Math.round(box[0] + x * d)} ${Math.round(box[1] + y * d)}`);
  await wait(350);
};
const press = async sel => {
  const p = await ev(
    `(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`
  );
  if (!p) return false;
  await wait(250);
  const q = await ev(
    `(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`
  );
  await tap(...q);
  return true;
};
const square = s =>
  ev(
    `(()=>{const b=document.querySelector('#view .board:not(.mini)'),r=b.getBoundingClientRect(),[x,y]=b.bd.xy('${s}');return [r.left+(x+.5)*r.width/8,r.top+(y+.5)*r.height/8]})()`
  );
const move = async (a, b) => {
  await tap(...(await square(a)));
  await tap(...(await square(b)));
};
const back = async () => {
  sh('input keyevent 4');
  await wait(1100);
};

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
  await ev("S.lang='ru',S.set.mus=false,save(),nav.lang('ru')");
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
  sh('settings put system user_rotation 1');
  soft('cmd window user-rotation lock 1');
  const flat = await till("innerWidth>innerHeight");
  await wait(1200);
  shot('12-landscape');
  ok(flat && await ev("!document.documentElement.classList.contains('low')&&!!document.querySelector('.head-in .nav')"), 'landscape: menu in the header', await ev('[innerWidth,innerHeight,document.documentElement.scrollWidth]'));
  sh('settings put system user_rotation 0');
  soft('cmd window user-rotation lock 0');
  ok(await till("innerWidth<innerHeight&&!!document.querySelector('.tabbar .nav')"), 'portrait: bar is back');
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
  errs = [];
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
  const crash = adb('logcat', '-d', '-s', 'AndroidRuntime:E', 'Capacitor:E', 'Capacitor/Console:E').toString();
  ok(soft(`pidof ${T_ID}`) && !/FATAL|not implemented|Unable to/.test(crash), 'no failures in it', (w.match(/TotalTime: \d+/) || [''])[0] + ' ' + crash.split('\n').filter(l => l && !l.startsWith('-')).slice(0, 6).join(' / ').slice(0, 700));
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
  bad++;
  say('BAD  stopped: ' + e.stack);
  try {
    say(execFileSync('adb', ['devices']).toString().trim());
    fs.writeFileSync(`${OUT}/logcat.txt`, adb('logcat', '-d', '-t', '1500'));
    shot('99-stopped');
  } catch (e) {
    say('phone is gone: ' + String(e.message).slice(0, 200));
  }
}
say(`${n - bad} of ${n}, bad: ${bad}`);
fs.writeFileSync(`${OUT}/report.txt`, log.join('\n') + '\n');
process.exit(bad ? 1 : 0);

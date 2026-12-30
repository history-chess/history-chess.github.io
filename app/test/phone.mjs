// Общее для проверок на виртуальном телефоне: команды adb, разговор со страницей, касания, снимки
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

export const OUT = process.argv.at(-1),
  ID = 'io.github.historychess.debug',
  ACT = 'io.github.historychess.MainActivity';
fs.mkdirSync(OUT, {recursive: true});
export const adb = (...a) => execFileSync('adb', a, {maxBuffer: 1e8, timeout: 120000}),
  sh = c => adb('shell', c).toString().trim(),
  soft = c => {
    try {
      return sh(c);
    } catch (e) {
      return String(e.stdout || '');
    }
  },
  wait = ms => new Promise(r => setTimeout(r, ms));
export const score = {bad: 0, n: 0};
export const log = [],
  say = s => (console.log(s), log.push(s)),
  ok = (v, t, x = '') => {
    score.n++;
    if (!v) score.bad++;
    say(`${v ? 'ok  ' : 'BAD '} ${t}${x === '' ? '' : ' | ' + (typeof x === 'string' ? x : JSON.stringify(x))}`);
  };
export const shot = f => fs.writeFileSync(`${OUT}/${f}.png`, adb('exec-out', 'screencap', '-p'));
export const top = () => (soft('dumpsys activity activities').match(/(?:topResumedActivity|ResumedActivity|mResumedActivity)[^\n]*/) || [''])[0];

let box = null;

// ---- разговор со страницей ----
export const errs = [];
let ws,
  id = 0,
  ask = new Map();
const send = (method, params = {}) =>
  new Promise((yes, no) => {
    const i = ++id,
      t = setTimeout(() => no(Error('no answer: ' + method)), 25000);
    ask.set(i, m => (clearTimeout(t), m.error ? no(Error(m.error.message)) : yes(m.result)));
    ws.send(JSON.stringify({id: i, method, params}));
  });
export const ev = async js => {
  const q = {expression: js, awaitPromise: true, returnByValue: true, userGesture: true};
  let r;
  try {
    r = await send('Runtime.evaluate', q);
  } catch (e) {
    // приложение живо, а связь с ним иногда теряется: подключаемся заново
    // «Promise was collected»: страница убрала обещание раньше, чем пришёл ответ; действие уже сделано, спрашиваем ещё раз
    if (!/^no answer|Promise was collected/.test(e.message)) throw e;
    say('  connected again');
    await attach();
    r = await send('Runtime.evaluate', q);
  }
  if (r.exceptionDetails) throw Error(js.slice(0, 80) + ' → ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
};
export const till = async (js, ms = 20000) => {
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
export const soon = async (f, ms = 15000) => {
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
// окно «… не отвечает» самого виртуального телефона закрывает приложение и перехватывает касания
const calm = async () => {
  soft('uiautomator dump /sdcard/c.xml');
  const m = soft('cat /sdcard/c.xml').match(/text="Wait"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
  if (!m) return;
  sh(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`);
  await wait(1500);
};
// размер экрана сменили: рамку страницы ищем заново
export const resized = () => (box = null);
// повернуть экран: n — 0 стоя, 1 лёжа
export const turn = async n => {
  const at = () => ev('innerWidth>innerHeight').then(v => v === !!n);
  sh(`settings put system user_rotation ${n}`);
  if (await soon(at, 9000)) return true;
  soft(`cmd window user-rotation lock ${n}`);
  return soon(at, 9000);
};
export const start = async () => {
  sh(`am start -W -n ${ID}/${ACT}`);
  const t = Date.now();
  let a = await attach();
  // виртуальный телефон сразу после включения бывает занят своими делами
  if (!a) {
    soft(`am force-stop ${ID}`);
    await wait(3000);
    sh(`am start -W -n ${ID}/${ACT}`);
    a = await attach();
  }
  await till("document.body.dataset.at!==undefined&&document.querySelector('#view').children.length>0", 40000);
  await calm();
  return a && Date.now() - t;
};
export const stop = () => {
  try {
    ws.close();
  } catch {}
  sh(`am force-stop ${ID}`);
};
export const go = async k => {
  await ev(`nav.go(${JSON.stringify(k)})`);
  await till(`document.body.dataset.at===${JSON.stringify(k || 'home')}`);
  await wait(900);
};
// Настоящее касание экрана. Точка страницы переводится в точки телефона; окно страницы ищем по его рамке на экране
const tap = async (x, y) => {
  if (!box) {
    // сразу после запуска рамка бывает нулевой: спрашиваем, пока не появится
    for (let i = 0; i < 12 && !(box && box[2] > box[0] && box[3] > box[1]); i++) {
      if (i) await wait(1500);
      soft('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml');
      const m = soft('cat /sdcard/u.xml').match(/class="android\.webkit\.WebView"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
      box = m && m.slice(1).map(Number);
    }
    if (!box) box = [0, 0, 0, 0];
    say('page on the screen: ' + box);
  }
  const d = await ev('devicePixelRatio');
  sh(`input tap ${Math.round(box[0] + x * d)} ${Math.round(box[1] + y * d)}`);
  await wait(350);
};
export const press = async sel => {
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
export const move = async (a, b) => {
  await tap(...(await square(a)));
  await tap(...(await square(b)));
};
export const back = async () => {
  sh('input keyevent 4');
  await wait(1100);
};


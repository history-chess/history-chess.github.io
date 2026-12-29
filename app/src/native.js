// То, что отличает приложение от сайта: нижняя панель, кнопка «Назад», вибрация, «Поделиться», настройки в кабинете.
// Код сайта подключён раньше, поэтому $, $$, S, T, nav, Prof, Board, Flow здесь уже есть.
import {registerPlugin} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Directory, Filesystem} from '@capacitor/filesystem';
import {Haptics, ImpactStyle, NotificationType} from '@capacitor/haptics';
import {Share} from '@capacitor/share';
import {SplashScreen} from '@capacitor/splash-screen';
import {TEXT} from './text.js';
import {noteSet} from './notify.js';

const Screen = registerPlugin('Screen'),
  quiet = p => p && p.catch && p.catch(() => {}),
  text = () => TEXT[S.lang] || TEXT.en;
const buzz = f => S.set.hap !== false && quiet(f()),
  after = (o, k, f) => {
    const old = o[k];
    o[k] = function (...a) {
      const r = old.apply(this, a);
      f.call(this, r, ...a);
      return r;
    };
  };

// ---- слова про браузер в приложении звучат как слова про телефон ----
const fix = () => {
  for (const l in TEXT) {
    const L = window.LANG && LANG[l],
      H = window.HELP && HELP[l],
      f = s => TEXT[l].swap.reduce((s, [a, b]) => s.replace(a, b), s);
    if (L && !L.inApp && L.cb) {
      L.inApp = true;
      L.cb.l = f(L.cb.l);
      L.h.prd = f(L.h.prd);
    }
    if (H && !H.inApp) {
      H.inApp = true;
      H.q.save[1] = f(H.q.save[1]);
      H.q.eng[1] = f(H.q.eng[1]);
      H.q.app[1] = TEXT[l].owl;
    }
  }
};
document.addEventListener('load', e => e.target.tagName === 'SCRIPT' && fix(), true);

// ---- разделы: внизу на телефоне, сбоку в лежачем положении, в шапке на планшете ----
const bar = document.createElement('div'),
  root = document.documentElement,
  head = $('.head-in'),
  tabs = $('.nav'),
  me = $('#me'),
  owlIn = $('#owl-h');
// старому движку Android (телефон годами без обновлений) наложение фактуры не по силам: ему доска без неё
if (+(/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] < 120) root.classList.add('old-web');
bar.className = 'tabbar';
document.body.append(bar);
const place = () => {
  // клавиатура съедает пол-экрана, но это не поворот телефона
  if (document.body.classList.contains('typing')) return;
  // не innerWidth: в миг поворота страница ещё сжата под старую раскладку, и он врёт
  const w = root.clientWidth,
    h = root.clientHeight,
    flat = h <= 520 && w >= 500 && w > h * 1.25,
    low = !flat && w <= 820;
  root.classList.toggle('flat', flat);
  root.classList.toggle('low', low);
  if ((low || flat) === bar.contains(tabs)) return;
  if (low || flat) bar.append(tabs, me);
  else {
    head.insertBefore(tabs, owlIn);
    head.insertBefore(me, $('#lang'));
  }
};
place();
addEventListener('resize', () => {
  place();
  fit();
  setTimeout(place, 250);
});
// крупный системный шрифт: подписи разделов ужимаются ровно настолько, чтобы не налезать друг на друга
const fit = () => {
  bar.style.removeProperty('--fs');
  let k = 1;
  for (const e of $$('.nav>a,.nv-b,.me', bar)) {
    const g = document.createRange();
    g.selectNodeContents(e);
    const w = e === me ? me.scrollWidth : g.getBoundingClientRect().width;
    if (w && w > e.clientWidth - 4) k = Math.min(k, (e.clientWidth - 4) / w);
  }
  if (k < 1) bar.style.setProperty('--fs', k.toFixed(3));
  // крупный шрифт в настройках телефона: шапка ужимается, пока не поместится
  const line = $('.site-head .head-in');
  root.classList.remove('snug', 'snugger');
  for (const c of ['snug', 'snugger']) if (line.scrollWidth > line.clientWidth) root.classList.add(c);
};
// пока шрифты грузятся, ширина букв другая
if (document.fonts) document.fonts.addEventListener('loadingdone', fit);
// и всё остальное, от чего шапка меняет ширину: крупный шрифт, язык, наряд совы
if (window.ResizeObserver) {
  const o = new ResizeObserver(() => fit());
  $$('.site-head .brand,.site-head .lang-btn,.site-head .mus').forEach(e => o.observe(e));
}
// пока открыта клавиатура, панель не нужна
const typing = e =>
  e.target.matches && e.target.matches('input:not([type=checkbox],[type=radio],[type=range],[type=file]),textarea');
addEventListener('focusin', e => typing(e) && document.body.classList.add('typing'));
addEventListener('focusout', () => {
  document.body.classList.remove('typing');
  setTimeout(place, 400);
});

// ---- страница готова ----
let first = true;
addEventListener('page', e => {
  const h = e.detail;
  document.body.dataset.at = h || 'home';
  me.dataset.t = text().me;
  h === 'profile' ? me.setAttribute('aria-current', 'page') : me.removeAttribute('aria-current');
  if (h === 'profile') settings();
  fit();
  if (first) {
    first = false;
    requestAnimationFrame(() => setTimeout(() => quiet(SplashScreen.hide()), 60));
  }
});

// ---- кнопка «Назад»: закрыть открытое, потом на страницу назад, с главной свернуть приложение ----
const esc = el => el.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
App.addListener('backButton', () => {
  const d = $$('dialog[open]').pop();
  if (d) return d.close();
  const p = $('.promo');
  if (p) return esc(p);
  if ($('#nv-l:not([hidden]),#lang-list:not([hidden]),#mus-p:not([hidden])')) return esc(document.body);
  if (typeof Owl !== 'undefined' && Owl.open_ && $('.owl-w')) return esc($('.owl-w'));
  if (!nav.here) return quiet(App.minimizeApp());
  if (history.length > 1) {
    const at = location.href;
    history.back();
    // в истории ничего не осталось: возвращаемся на главную
    setTimeout(() => location.href === at && nav.go(''), 350);
  } else nav.go('');
});

// ---- приложение свернули: музыка молчит; вернулись: музыка, партия с живым соперником и сохранение продолжаются ----
let paused = false;
App.addListener('pause', () => {
  if (!Music.playing || !Music.el) return;
  paused = true;
  Music.el.pause();
});
App.addListener('resume', () => {
  if (paused && Music.playing && Music.el) quiet(Music.el.play());
  paused = false;
  if (Online.c) Online.c.ping(2500);
});

// ---- на телефоне сова всегда сидит в шапке: в углу она закрывала бы кнопки ----
after(Owl, 'away', () => {
  if (!Owl.b || !root.classList.contains('low')) return;
  Owl.b.classList.add('away');
  root.classList.add('owl-up');
});

// ---- вибрация: ход, ошибка, победа ----
after(Board.prototype, 'go', ok => ok && buzz(() => Haptics.impact({style: ImpactStyle.Light})));
after(Board.prototype, 'mark', (r, m) => {
  if (m && Object.values(m).includes('bad')) buzz(() => Haptics.notification({type: NotificationType.Warning}));
});
after(Flow, 'win', (r, b, n) => n > 1 && buzz(() => Haptics.notification({type: NotificationType.Success})));

// ---- «Поделиться» и сохранение файлов: в окне приложения браузерных нет ----
const base64 = b =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.split(',')[1]);
    r.onerror = no;
    r.readAsDataURL(b);
  });
const share = async ({title, text, url, files = []}) => {
  const U = [];
  for (const f of files) {
    const {uri} = await Filesystem.writeFile({path: f.name, data: await base64(f), directory: Directory.Cache});
    U.push(uri);
  }
  try {
    await Share.share({title, text, url, ...(U.length ? {files: U} : {}), dialogTitle: title});
  } catch {
    throw new DOMException('closed', 'AbortError');
  }
};
Object.defineProperty(navigator, 'share', {value: share, configurable: true});
Object.defineProperty(navigator, 'canShare', {value: () => true, configurable: true});
Prof.save = (b, n) => quiet(share({title: 'History Chess', files: [new File([b], n, {type: b.type})]}));

// ---- экран не гаснет, пока вы думаете над доской ----
let touched = Date.now(),
  lit = false;
addEventListener('pointerdown', () => (touched = Date.now()), true);
setInterval(() => {
  const on = !document.hidden && Date.now() - touched < 5 * 6e4 && !!$('#view .board:not(.mini)');
  if (on !== lit) quiet(Screen.awake({on: (lit = on)}));
}, 3000);

// ---- настройки приложения в кабинете ----
const settings = () => {
  const t = text(),
    s = document.createElement('section');
  s.className = 'ap';
  s.innerHTML = `<h2>${t.app}</h2><label class="sw"><input type="checkbox" id="ap-h"${S.set.hap === false ? '' : ' checked'}><span>${t.hap}</span></label><div id="ap-n"></div><p class="note">History Chess ${APP_VERSION}</p>`;
  $('#view .prof').append(s);
  noteSet($('#ap-n'));
  $('#ap-h').onchange = e => {
    S.set.hap = e.target.checked;
    save();
    buzz(() => Haptics.impact({style: ImpactStyle.Medium}));
  };
};

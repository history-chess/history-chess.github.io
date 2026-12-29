// Уведомления: ваш ход в партии без часов, задача дня, приглашение вернуться.
// Здесь решается, что и когда сказать; показывает их NotifyPlugin.java, даже когда приложение закрыто.
// Правила: только с согласия, не больше одного напоминания в день, ночью тишина, ушедшего навсегда не преследуем.
import {registerPlugin} from '@capacitor/core';
import {App} from '@capacitor/app';
import {NOTE} from './note.js';

const Notify = registerPlugin('Notify'),
  quiet = p => p && p.catch && p.catch(() => {}),
  text = () => NOTE[S.lang] || NOTE.en,
  put = (t, o) => t.map(s => s.replace(/\{(\w)\}/g, (z, k) => o[k] ?? z)),
  set = () => S.set.nt || {},
  HOURS = [8, 9, 12, 15, 18, 19, 20, 21];

// день i от сегодняшнего в выбранный час
const at = i => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  d.setHours(set().at ?? 19, 3, 0, 0);
  return d;
};
const names = () => {
  const [turn, day, back] = text().ch;
  return {turn, day, back};
};

// ---- расписание ----
const list = () => {
  const t = text(),
    n = set(),
    L = [],
    done = S.day === today(),
    days = Prof.days(),
    [run] = Prof.run(),
    // занимался ли сегодня: от этого зависит, в какой день оборвётся цепочка
    now = days.length && Prof.day(today()) === days[days.length - 1],
    no = Math.floor(Date.now() / 864e5),
    add = (i, ch, [title, body], go = '', pic = 'owl') => {
      const d = at(i);
      if (d - Date.now() > 6e5 && L.length < 6) L.push({id: 100 + i, at: +d, ch, title, body, go, pic});
    };
  if (n.day)
    for (let i = done ? 1 : 0; i < 3; i++) {
      const c = i === 2 && campOf(S.cp.at),
        live = c && Camp.open(c) && !Camp.over(c);
      if (run >= 3 && i === (now ? 1 : 0)) add(i, 'day', put(t.run, {n: run}), '', 'joy');
      else if (live) add(i, 'day', put(t.camp, {c: T.cp.n[c.id][0]}), 'c-' + c.id);
      else add(i, 'day', t.day[(no + i) % t.day.length]);
    }
  if (n.back) {
    const D = n.day ? [5, 12, 26] : [3, 9, 21];
    D.forEach((d, i) => {
      const k = (no + i) % t.back.length;
      add(d, 'back', t.back[k], ['d-napoleon', 'trainer', 'd-caesar', 'profile'][k], k === 3 ? 'joy' : 'owl');
    });
  }
  return L;
};
const plan = (soon = false) => {
  // проверка на виртуальном телефоне ставит своё расписание
  if (window.NOTE_TEST) return;
  const n = set(),
    on = n.on;
  quiet(Notify.plan({names: names(), list: on ? list() : []}));
  const games =
    on && n.turn
      ? Object.entries(Online.read())
          .filter(
            ([, g]) =>
              g.c === '0' &&
              (g.st === 'play' ? Date.now() - g.t < 14 * 864e5 : g.st === 'wait' && Date.now() - g.t < 864e5)
          )
          .map(([id, g]) => ({
            id,
            st: g.st,
            me: g.me || '',
            g: g.g || 1,
            n: g.mv || 0,
            who: Online.who(g),
            k: g.st === 'wait' ? g.k : ''
          }))
      : [];
  quiet(Notify.watch({games, text: text().g, host: new URL(Online.URL).host, ...(soon ? {soon: 120} : {})}));
};
let tm;
addEventListener('saved', () => {
  clearTimeout(tm);
  tm = setTimeout(plan, 4000);
});
App.addListener('pause', () => plan(true));
App.addListener('resume', () => {
  quiet(Notify.clear());
  // могли вернуться из настроек телефона
  if ($('#ap-n')) noteSet($('#ap-n'));
  plan();
});
quiet(Notify.clear());

// ---- согласие: спрашиваем один раз и только когда понятно, зачем это нужно ----
const allow = async () => {
  const {on} = await Notify.ask();
  S.set.nt = {turn: 1, day: 1, back: 1, at: 19, ...set(), on: on ? 1 : 0};
  save();
  plan();
  return on;
};
const offer = () => {
  if (S.set.nt || document.hidden || $('dialog[open]') || (Online.c && Online.live())) return;
  S.set.nt = {on: 0};
  save();
  const [h, p, yes, no] = text().ask,
    d = document.createElement('dialog');
  d.className = 'avd nta';
  d.innerHTML = `<form method="dialog"><span class="nta-f">${Wear.face(Wear.hat, 'joy')}</span><h2 tabindex="-1" autofocus>${h}</h2><p>${p}</p><p class="row"><button class="btn btn-gold" id="nt-y">${yes}</button><button class="btn btn-line">${no}</button></p></form>`;
  document.body.append(d);
  d.onclose = () => d.remove();
  d.showModal();
  Flow.dlg(d);
  $('#nt-y').onclick = () => quiet(allow());
};
// повод: решена задача дня, сделан ход в партии без часов или пройдено уже достаточно, чтобы вернуться
addEventListener('saved', () => {
  if (S.set.nt || window.SNAP) return;
  const long = Object.values(Online.read()).some(g => g.c === '0' && g.st === 'play' && g.mv > 0);
  if (S.day === today() || long || (S.ps ?? S.pn) + S.tn >= 8) setTimeout(offer, 3500);
});

// ---- настройки в кабинете ----
export const noteSet = async box => {
  const t = text().set,
    n = set(),
    {on: may} = await Notify.state().catch(() => ({on: true})),
    sw = (k, s, v) =>
      `<label class="sw"><input type="checkbox" data-n="${k}"${v ? ' checked' : ''}><span>${s}</span></label>`,
    all = n.on && may;
  box.innerHTML =
    `<h3>${t.t}</h3>${sw('on', t.on, all)}` +
    (n.on && !may
      ? `<p class="note bad">${t.off} <button type="button" class="btn btn-line" data-go>${t.open}</button></p>`
      : '') +
    (all
      ? `<div class="nt-l">${sw('turn', t.turn, n.turn)}${sw('day', t.day, n.day)}${sw('back', t.back, n.back)}<label class="nt-t"><span>${t.at}</span><select>${HOURS.map(h => `<option value="${h}"${h === (n.at ?? 19) ? ' selected' : ''}>${new Date(2026, 0, 1, h).toLocaleTimeString(T.loc, {hour: 'numeric', minute: '2-digit'})}</option>`).join('')}</select></label></div><p class="note">${t.note}</p>`
      : '');
  box.onchange = async e => {
    const k = e.target.dataset.n;
    if (k === 'on' && e.target.checked) {
      if (!(await allow().catch(() => false))) S.set.nt.on = 1;
    } else if (k) S.set.nt = {...set(), [k]: e.target.checked ? 1 : 0};
    else S.set.nt = {...set(), at: +e.target.value};
    save();
    plan();
    if (k === 'on') noteSet(box);
  };
  const go = $('[data-go]', box);
  if (go) go.onclick = () => quiet(Notify.settings());
};

// ---- нажали на уведомление: открыть ту самую партию или страницу ----
const open = url => {
  const k = (String(url || '').split('#')[1] || '').trim();
  if (/^g=[a-z2-9]{10}$/.test(k)) {
    if (location.hash !== '#' + k) location.hash = k;
    else Flow.go(route);
  } else if (k && isKey(k)) nav.go(k);
};
App.addListener('appUrlOpen', e => open(e.url));
// приложение запустили нажатием: адрес отдаётся один раз, иначе он вернулся бы при каждом открытии
quiet(
  App.getLaunchUrl().then(r => {
    if (!r || !r.url || sessionStorage.getItem('go') === r.url) return;
    sessionStorage.setItem('go', r.url);
    if (document.body.dataset.at !== undefined) open(r.url);
    else addEventListener('page', () => setTimeout(() => open(r.url)), {once: true});
  })
);

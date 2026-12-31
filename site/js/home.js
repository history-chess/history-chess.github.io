// Главная: вызов, кампании, задача дня, ступени курса. Ниже — маршруты.
const Home = {
  render(root) {
    const nEx = EXERCISES.length,
      nOp = OPENINGS.reduce((n, o) => n + o.lines.length, 0);
    root.innerHTML = `<section class="hero"><div class="hero-in"><div class="hero-t"><p class="hero-n" aria-hidden="true">History Chess</p><h1 class="hero-h">${T.cp.h.t}</h1><p class="hero-lede">${T.cp.h.l}</p><p class="hero-go"><a class="btn btn-gold" id="h-go" href="#d-napoleon">${T.cp.h.go}</a><a class="btn btn-night" href="#campaigns">${T.cp.h.jour}</a></p><p class="hero-n0"><a href="#${LV0().id}">${T.cp.h.zero}</a> <a href="#trainer">${T.h.play}</a> <a href="#online">${T.nv.online[0]}</a> <a href="#" data-owl>${T.hp.ask}</a></p></div>
      <div class="hero-b"><div class="foe" id="h-foe" aria-live="polite"></div><div class="gilt"><div class="bd"></div></div><div class="foes" id="h-foes" role="group" aria-label="${T.cp.h.pick}"></div></div></div></section>
      <div class="meander" aria-hidden="true"></div>
      ${Dare.box()}
      <section class="sec ep" id="camp"><h2 class="sec-title">${T.cp.t}</h2><p class="lede">${T.cp.l}</p>${Cine.box('home', 1)}<div class="cm-row">${Camp.picks()
        .map(c => Camp.card(c))
        .join('')}</div><p class="row"><a class="btn btn-gold" href="#campaigns">${T.cp.map}</a></p></section>
      ${adBox('home')}
      <section class="sec ep ol-h"><a href="#online" tabindex="-1" aria-hidden="true"><span>${['owl', 'tiger', 'w-knight'].map(x => Prof.face(x, ' loading="lazy"')).join('')}</span><i>:</i><span>${['b-king', 'fox', 'dragon'].map(x => Prof.face(x, ' loading="lazy"')).join('')}</span></a><div><h2 class="sec-title">${T.on.home[0]}</h2><p class="lede">${T.on.home[1]}</p><p class="row"><a class="btn btn-gold" href="#online">${T.on.go}</a></p></div></section>
      <section class="sec trio"><a href="#trainer"><h2>${T.nav[0]}</h2><p>${T.h5[0]}</p></a><a href="#tasks"><h2>${T.nav[1]}</h2><p>${T.h.t2((28021).toLocaleString(T.loc), Object.keys(THEMES).length)}</p></a><a href="#exercises"><h2>${T.nav[2]}</h2><p>${T.h.t3(nEx, nOp)}</p></a><a href="#masters"><h2>${T.nav[3]}</h2><p>${T.h5[1]}</p></a><a href="#history"><h2>${T.nav[4]}</h2><p>${T.h5[2]}</p></a></section>
      <section class="sec ep" id="h-day"><h2 class="sec-title">${T.h.day}</h2><div class="day"><div class="bd"></div><div class="msg" id="h-msg" aria-live="polite"></div></div></section>
      <section class="sec ep" id="odd"><h2 class="sec-title">${T.odd.t}</h2><p class="lede">${T.odd.l}</p>${oddCards(['rm', 'drop', 'last', 'old', 'why'])}<p class="row"><a class="btn btn-gold" href="#special">${T.odd.all}</a></p></section>
      <section class="sec ep" id="eras"><h2 class="sec-title">${T.h.ep[0]}</h2><p class="lede">${T.h.ep[1]}</p>${eraCards()}</section>
      <section class="sec ep duel-sec" id="duel"><h2 class="sec-title">${T.nav[3]}</h2><p class="lede">${T.ma.l}</p>${duelBand(MASTERS)}${duelStrip(MASTERS)}<h3 class="du-h">${T.ma.hist}</h3>${duelBand()}${duelStrip()}<h3 class="du-h">${T.ph.t}</h3>${duelBand(PHIL)}${duelStrip(PHIL)}</section>
      <section class="sec path" id="path"><h2 class="sec-title">${T.h.path}</h2>
        <form class="lvl" id="h-lvl"><label class="rng" for="h-r"><span>${T.h.lvl}</span><output id="h-o"></output></label><input type="range" id="h-r" min="300" max="2400" step="50"><button class="btn">${T.h.pick}</button></form>
        <div id="stages"></div></section>
      <section class="sec move"><h2>${T.pf.t}</h2><p>${T.pf.l}</p><p class="row"><a class="btn btn-line" href="#profile">${T.pf.nav}</a></p></section>`;
    this.foe(root);
    Dare.wire();
    this.daily(root);
    this.stages();
    const r = $('#h-r');
    r.value = clamp(Math.round((S.pr + S.tr) / 100) * 50, 300, 2400);
    const o = () => ($('#h-o').textContent = `${r.value} · ${rank(+r.value)}`);
    o();
    r.oninput = o;
    $('#h-lvl').onsubmit = e => {
      e.preventDefault();
      S.pr = S.tr = +r.value;
      S.start = +r.value;
      save();
      this.stages(true);
    };
  },
  leave() {
    clearInterval(this.cy);
    this.run && this.run.stop();
    this.g && this.g.stop();
    this.run = this.g = null;
    this.off = true;
  },
  // Вызов с порога: доска ждёт первого хода, и партия с выбранной личностью начинается сразу
  foe(root) {
    // у каждого свой набор фигур, поэтому доска меняется с каждым портретом
    const L = ['napoleon', 'plato', 'caesar', 'nietzsche', 'teresa', 'tolstoy', 'kant'].map(duOf),
      box = $('.hero .gilt', root),
      setFor = x => (S.set.own ? '' : setOf('d-' + x.id)),
      d0 = new Date(),
      day = Math.floor(Date.UTC(d0.getFullYear(), d0.getMonth(), d0.getDate()) / 864e5),
      b = new Board($('.hero .bd', root));
    let d;
    // Доска соперника: ждём картинки, а потом прежняя доска плавно тает поверх новой. Сами фигуры стоят на местах
    const wear = (first, auto) => {
      const x = d,
        k = setFor(x);
      if (first || (box.dataset.set || '') === k) return dressBox(box, k);
      const s = k || S.set.skin || 'classic',
        all = skinReady(s);
      // по нажатию доска меняется, как только готов хотя бы мелкий лист, а сама по себе ждёт полные картинки
      (skinGot(s) || auto ? all : Promise.race([all, skinLite(s)])).then(() => {
        if (d !== x || !box.isConnected) return;
        $$('.ghost', box).forEach(e => e.remove());
        if (!Flow.calm()) {
          const g = document.createElement('div');
          g.className = 'ghost';
          g.inert = true;
          g.setAttribute('aria-hidden', 'true');
          dressBox(g, box.dataset.set);
          g.append($('.board', box).cloneNode(true));
          box.append(g);
          g.animate([{opacity: 1}, {opacity: 0}], {duration: 240, easing: 'ease-in-out', fill: 'forwards'}).onfinish =
            () => g.remove();
        }
        dressBox(box, k);
      });
    };
    const card = x => {
      const p = duP(x);
      return `${face(x, 'big-f')}<div><b>${p.n}</b><span>${p.r}</span><q>${p.hi}</q></div>`;
    };
    // Место под самую длинную реплику занято сразу: доска не прыгает, когда соперники сменяются
    const fit = () => {
      const f = $('#h-foe'),
        q = document.createElement('div');
      if (!f) return;
      q.className = 'foe-all';
      q.innerHTML = L.map(x => `<div class="foe">${card(x)}</div>`).join('');
      f.parentNode.append(q);
      const h = Math.max(...[...q.children].map(e => e.offsetHeight));
      q.remove();
      f.style.minHeight = h + 'px';
    };
    const pick = (x, auto) => {
      const first = !d;
      d = x;
      wear(first, auto);
      $('#h-foe').setAttribute('aria-live', auto ? 'off' : 'polite');
      $('#h-foe').innerHTML = card(d);
      $('#h-go').setAttribute('href', '#d-' + d.id);
      linkify($('#h-go').parentNode);
      $$('#h-foes button').forEach(e => e.setAttribute('aria-pressed', e.dataset.f === d.id));
      if (!Flow.calm())
        [...$('#h-foe').children].forEach((e, i) =>
          e.animate(
            [
              {opacity: 0, transform: i ? 'translateX(14px)' : 'scale(.8)'},
              {opacity: 1, transform: 'none'}
            ],
            {duration: 240, easing: Flow.EZ}
          )
        );
    };
    $('#h-foes').innerHTML = L.map(
      x => `<button type="button" data-f="${x.id}" aria-label="${duP(x).n}" title="${duP(x).n}">${face(x)}</button>`
    ).join('');
    // портрет под пальцем: его доска начинает грузиться ещё до щелчка
    $('#h-foes').onpointerdown = e => {
      const x = e.target.closest('[data-f]');
      if (x) skinReady(setFor(duOf(x.dataset.f)) || S.set.skin || 'classic');
    };
    $('#h-foes').onclick = e => {
      const x = e.target.closest('[data-f]');
      if (!x) return;
      clearInterval(this.cy);
      pick(duOf(x.dataset.f));
    };
    const c = new Chess();
    b.set(START);
    b.movable = 'w';
    b.legal = legal(() => c);
    b.paint();
    b.onMove = (f, t) => {
      S.du.g[d.id] = {md: S.du.md, me: 'w', mv: [f + t], help: 0};
      save();
      if (PATHS) nav.go('d-' + d.id);
      else location.hash = 'd-' + d.id;
    };
    pick(Object.keys(S.du.n).length ? L[day % L.length] : L[0]);
    // мелкие листы всех соперников и полный набор следующего — когда страница уже работает
    const idle = (f, ms) => setTimeout(() => box.isConnected && (window.requestIdleCallback || setTimeout)(f), ms);
    if (!window.SNAP && !(navigator.connection || {}).saveData)
      idle(() => {
        skinReady(setFor(L[(L.indexOf(d) + 1) % L.length]) || 'classic');
        L.forEach(x => skinLite(setFor(x) || S.set.skin || 'classic'));
      }, 2200);
    if (!window.SNAP) {
      fit();
      document.fonts.ready.then(fit);
      onWidth(box, fit);
    }
    // соперники сменяются сами, пока посетитель не тронул первый экран; один круг
    clearInterval(this.cy);
    const hero = $('.hero', root),
      off = () => clearInterval(this.cy);
    if (!Flow.calm()) {
      let n = 0;
      this.cy = setInterval(() => {
        // первый экран прокрутили — смену не продолжаем, картинки зря не грузим
        if (document.hidden || hero.getBoundingClientRect().bottom < 120) return;
        if (++n > L.length || !hero.isConnected) return off();
        pick(L[(L.indexOf(d) + 1) % L.length], true);
      }, 5200);
      ['pointerdown', 'pointermove', 'focusin', 'keydown'].forEach(e => hero.addEventListener(e, off));
    }
  },
  async daily(root) {
    this.off = false;
    const bl = a => `<b>${a[0]}</b> ${a[1]} <a href="#tasks">${a[2]}</a>`;
    const b = new Board($('#h-day .bd', root)),
      m = (h, c) => {
        const e = $('#h-msg');
        if (e) say(e, h, c);
      };
    b.set(START);
    m(T.h.day);
    let L;
    try {
      L = await load('daily');
    } catch {
      m(T.h.dayFail);
      return;
    }
    if (this.off) return;
    const d = new Date(),
      row = L[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) % L.length];
    const mate = row.themes.includes('b') ? 2 : 3,
      done = () => S.day === today();
    const run = (this.run = new Run(b, row, {
      hold: true,
      turn: x => {
        if (run.i === 1) g.lead = `<b>${T.h.day}${dot()}</b> ${T.h.dayTurn(run.me === 'w', mate)}`;
        g.turn(x);
      },
      right: (x, f) => g.right(x, f),
      step: () => m(g.good, 'ok'),
      wrong: (s, n, x, f) => g.wrong(x, f),
      end: () => {
        if (S.day !== today() && !run.gave) Deeds.add('paper');
        S.day = today();
        save();
        g.ended = true;
        m(`${run.gave ? '' : g.good}<p>${bl(T.h.dayEnd)}</p>`, 'ok');
        if (!run.gave) Flow.win(b, 2);
      }
    }));
    const g = (this.g = new Guide({run, b, say: m, tag: 'h'}));
    g.lazy = true;
    g.box = () => $('#h-msg');
    if (done()) {
      run.i = 0;
      b.set(row.fen, {anim: false});
      run.go(300).then(() => {
        if (!this.off) m(bl(T.h.dayDone), 'ok');
      });
    } else run.go(900);
  },
  prog(s) {
    const all = [...s.ex, ...s.op],
      n = all.filter(exDone).length,
      w = Object.entries(S.wins).some(([l, c]) => +l >= s.bot && c);
    return {
      t: S.pn ? clamp((S.pr - s.r[0] + 100) / (s.r[1] - s.r[0] + 100), 0, 1) : 0,
      n,
      all: all.length,
      w,
      ok: S.pr >= s.r[1] && n === all.length && w
    };
  },
  stages(jump) {
    const P = STAGES.map(s => this.prog(s)),
      st = S.start || 0;
    let cur = STAGES.findIndex((s, i) => !P[i].ok && s.r[1] > st);
    if (cur < 0) cur = STAGES.length - 1;
    $('#stages').innerHTML = STAGES.map((s, i) => {
      const p = P[i],
        bar = (l, v, x) =>
          `<div class="pb"><span>${l}</span><span>${x}</span><i style="--w:${Math.round(v * 100)}%"></i></div>`;
      return `<details class="stage ${p.ok ? 'ok' : ''}" ${i === cur ? 'open' : ''}><summary><span class="st-r">${s.r[0]}–${s.r[1]}</span><span class="st-n">${s.n}</span><span class="st-s">${p.ok ? T.h.ok : i === cur ? T.h.here : ''}</span></summary>
      <div class="st-b"><div><p class="st-f">${s.f}</p><h3>${T.h.themes}</h3><div class="filters">${[...s.th].map(c => `<a class="chip" href="#theme-${c}">${THEMES[c][0]}</a>`).join('')}</div><h3>${T.h.exs}</h3><ul class="todo">${[...s.ex, ...s.op].map(x => `<li class="${exDone(x) ? 'did' : ''}"><a href="#${x}">${exTitle(x)}${exDone(x) ? `<small>${T.h.did}</small>` : ''}</a></li>`).join('')}</ul></div>
      <div class="st-p">${bar(T.h.rating, p.t, T.h.of(S.pn ? Math.round(S.pr) : '—', s.r[1]))}${bar(T.h.ex, p.n / p.all, T.h.of(p.n, p.all))}${bar(T.h.beat(s.bot), p.w ? 1 : 0, p.w ? T.h.yes : T.h.no)}<button type="button" class="btn btn-line" data-bot="${s.bot}">${T.h.spar(s.bot)}</button></div></div></details>`;
    }).join('');
    $$('[data-bot]').forEach(
      b =>
        (b.onclick = () => {
          Trainer.pending = {lvl: +b.dataset.bot, me: rnd(['w', 'b'])};
          location.hash = 'trainer';
        })
    );
    if (jump) $$('.stage')[cur].scrollIntoView({block: 'center'});
  }
};
const view = $('#view');
let active = null;
function route() {
  $$('.ru-w').forEach(d => d.remove());
  const spot = /^#(path|eras)$/.test(location.hash) ? location.hash.slice(1) : '',
    h = keyHere(),
    known = EXERCISES.some(e => e.id === h) || OPENINGS.some(o => o.id === h);
  const inv = /^#g=([a-z2-9]{10})$/.exec(location.hash);
  if (inv) Online.want = inv[1];
  if (PATHS && h && location.hash) history.replaceState(null, '', urlOf(h));
  nav.here = h;
  if (active && active.leave) active.leave();
  view.className = '';
  Lazy.on();
  let sec = '';
  if (h === 'trainer') {
    active = Trainer;
    sec = 'trainer';
    Trainer.render(view);
  } else if (h === 'tasks' || (h.startsWith('theme-') && THEMES[h.slice(6)])) {
    active = Tasks;
    sec = 'tasks';
    Tasks.render(view, h.slice(6) && h !== 'tasks' ? h.slice(6) : '');
  } else if (isOdd(h)) {
    active = Odd;
    sec = 'tasks';
    Odd.open(view, h);
  } else if (h === 'exercises') {
    active = Ex;
    sec = 'exercises';
    Ex.catalog(view);
  } else if (isNew(h)) {
    active = Era;
    sec = Camp.at(h) || (GAMES.find(g => g.id === h) || {}).cp ? 'camp' : 'exercises';
    Era.open(view, h);
  } else if (isCamp(h)) {
    active = Camp;
    sec = 'camp';
    Camp.open_(view, h);
  } else if (isDuel(h)) {
    active = Duel;
    sec = Camp.at(h) ? 'camp' : 'masters';
    Duel.open(view, h);
  } else if (isDrill(h)) {
    active = Drill;
    sec = 'trainer';
    Drill.open(view, h);
  } else if (h === 'history' || h.startsWith('hi-')) {
    active = Hist;
    sec = 'history';
    Hist.open(view, h.slice(3) && h !== 'history' ? h.slice(3) : '');
  } else if (h === 'music') {
    active = Music;
    sec = '';
    Music.render(view);
  } else if (h === 'alfonso') {
    active = Leaf;
    sec = 'history';
    Leaf.open_(view);
  } else if (h === 'online') {
    active = Online;
    sec = 'masters';
    Online.open(view);
  } else if (h === 'profile') {
    active = Prof;
    sec = '';
    Prof.open_(view);
  } else if (known) {
    active = Ex;
    sec = 'exercises';
    Ex.open(view, h);
  } else {
    active = Home;
    view.className = 'is-home';
    Home.render(view);
  }
  // разделы тренировки спрятаны в одно меню, поэтому отмечается и пункт, и само меню
  const at = isDrill(h) ? 'drill' : sec;
  $$('.nav a').forEach(a =>
    at && a.dataset.s === at ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')
  );
  $('#nv').classList.toggle('on', !!$('#nv-l [aria-current]'));
  if (h) Camp.strip(h);
  Online.chip();
  Seo.set(h);
  chromeLang();
  Ref.add(h);
  Music.page(h);
  Owl.page();
  if (window.hit) hit(active === Home ? 'home' : h, sec || 'home');
  fillAds();
  if (spot && !h) {
    Lazy.off();
    $('#' + spot).scrollIntoView();
  } else scrollTo(0, 0);
  // приложение (app/src/native.js) узнаёт отсюда, что страница готова
  dispatchEvent(new CustomEvent('page', {detail: h}));
}
// Длинные страницы открываются быстрее: сначала раскладывается только то, что на экране (css: [data-lz]),
// остальные разделы — по одному, когда браузер свободен. Через секунду-другую страница разложена вся, и прокрутка не прыгает.
const Lazy = {
  on() {
    view.dataset.lz = '';
    clearTimeout(this.t);
    this.t = setTimeout(() => this.next($$('.sec,.hs,.two-c,.cards>li', view), 0, ++this.n), 700);
  },
  n: 0,
  next(L, i, n) {
    if (n !== this.n || !('lz' in view.dataset)) return;
    if (i >= L.length) return this.off();
    const k = L[i].tagName === 'LI' ? 12 : 1;
    L.slice(i, i + k).forEach(e => (e.style.contentVisibility = 'visible'));
    if (window.requestIdleCallback) requestIdleCallback(() => this.next(L, i + k, n), {timeout: 300});
    else setTimeout(() => this.next(L, i + k, n), 40);
  },
  // разложить всё сразу: перед прокруткой к разделу; ответ — было ли что раскладывать
  off() {
    if (!('lz' in view.dataset)) return false;
    delete view.dataset.lz;
    $$('[style*="content-visibility"]', view).forEach(e => (e.style.contentVisibility = ''));
    return true;
  }
};
addEventListener('hashchange', () => {
  if (!T) return;
  const h = location.hash.slice(1);
  if (/^(path|eras)$/.test(h) && active === Home) {
    Lazy.off();
    return $('#' + h).scrollIntoView();
  }
  if (h === 'view') return;
  if (PATHS && !isKey(h) && !/^g=[a-z2-9]{10}$/.test(h)) return;
  Flow.go(route);
});
// Шапка и подвал на текущем языке
const LINKS = [
  'https://database.lichess.org/#puzzles',
  'https://github.com/nmrugg/stockfish.js',
  'https://github.com/jhlywa/chess.js',
  'https://github.com/maurimo/chess-art',
  'https://github.com/rozim/ChessData',
  'https://github.com/lichess-org/chess-openings',
  'https://www.naturalearthdata.com/'
];
function chrome() {
  const N = {camp: T.cp.nav, masters: T.nav[3], history: T.nav[4]};
  $$('.nav>a').forEach(a => {
    a.textContent = N[a.dataset.s];
  });
  $('#nv-b span').textContent = T.nv.t;
  $$('#nv-l a').forEach(a => {
    const [t, d] = T.nv[a.dataset.s === 'drill' ? 'openings' : a.dataset.s];
    $('b', a).textContent = t;
    $('span', a).textContent = d;
  });
  $('.nav').setAttribute('aria-label', T.sections);
  $('.skip').textContent = T.skip;
  $$('.brand')[0].setAttribute('aria-label', T.home);
  $('#foot').innerHTML = (T.foot + (T.loc === 'zh' ? '' : ' ') + T.foot3)
    .replace(/\{(\d)\}/g, (_, n) => `<a href="${LINKS[n - 1]}">`)
    .replace(/\{\/\}/g, '</a>');
  $('.ad-footer').setAttribute('aria-label', T.ad);
  footNav();
  Music.show();
  Prof.badge();
  $('#mus-btn').setAttribute('aria-label', T.mu.btn);
  let m = $('#foot-m');
  if (!m) {
    m = document.createElement('p');
    m.id = 'foot-m';
    $('#foot').after(m);
  }
  m.innerHTML = T.mu.foot;
}
// Ссылки на эту же страницу на других языках: в меню и внизу
function chromeLang() {
  if (PATHS)
    $$('a[data-k]').forEach(a => {
      if (!a.dataset.lang) a.setAttribute('href', urlOf(a.dataset.k));
    });
  $$('#lang [data-lang],#foot-l [data-lang]').forEach(a =>
    a.setAttribute('href', PATHS ? urlOf(nav.here || '', a.dataset.lang) : '#' + (nav.here || ''))
  );
  const own = $(`#lang [data-lang=${S.lang}]`);
  $('#lang-btn').setAttribute('aria-label', `${T.langs}: ${$('span', own).textContent}`);
  $('#lang-now').textContent = S.lang.toUpperCase();
  $$('#lang [data-lang],#foot-l [data-lang]').forEach(b =>
    b.dataset.lang === S.lang ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')
  );
}
// Карта сайта в подвале
function footNav() {
  const G = [
    [0, ['trainer', 'openings', 'middlegame', 'endgame', 'kpk']],
    [1, ['tasks', 'special', 'theme-e', 'theme-f', 'theme-a']],
    [2, ['exercises', 'l-rook', 'l-castle', 'l-mate', 'm-q']],
    [5, ['campaigns', 'c-spain', 'c-renaissance', 'c-romantic', 'c-coldwar', 'profile']],
    [3, ['masters', 'duels', 'phil', 'online', 'd-napoleon']],
    [4, ['history', 'alfonso', 'hi-men', 'hi-champ', 'hi-grain', 'hi-elo', 'music']]
  ];
  $('#foot-n').innerHTML = G.map(
    ([i, L]) =>
      `<ul>${L.map((k, j) => `<li><a href="#${k}">${j ? titleOf(k) : `<b>${T.nav[i] || T.cp.t}</b>`}</a></li>`).join('')}</ul>`
  ).join('');
}
// Выпадающий список под кнопкой: стрелки, Escape, нажатие мимо. Возвращает функцию «открыть или закрыть»
function menu(box, bt, ls) {
  const it = $$('a', ls),
    open = (on, back) => {
      ls.hidden = !on;
      box.classList.toggle('open', on);
      bt.setAttribute('aria-expanded', on);
      if (!on && back) bt.focus({preventScroll: true});
    },
    first = () => ($('[aria-current]', ls) || it[0]).focus({preventScroll: true});
  bt.onclick = e => {
    const on = ls.hidden;
    open(on);
    if (on && !e.detail) first();
  };
  bt.onkeydown = e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      open(true);
      first();
    }
  };
  ls.onkeydown = e => {
    const i = it.indexOf(document.activeElement),
      n = {ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: it.length - 1}[e.key];
    if (n == null) return;
    e.preventDefault();
    it[(n + it.length) % it.length].focus({preventScroll: true});
  };
  addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' && !ls.hidden) {
        e.stopPropagation();
        open(false, true);
      }
    },
    true
  );
  addEventListener('pointerdown', e => {
    if (!ls.hidden && !box.contains(e.target)) open(false);
  });
  box.addEventListener('focusout', e => {
    if (e.relatedTarget && !box.contains(e.relatedTarget)) open(false);
  });
  return open;
}
{
  const open = menu($('#nv'), $('#nv-b'), $('#nv-l'));
  $('#nv-l').addEventListener('click', e => {
    if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) open(false);
  });
}
// Выбор языка
{
  const box = $('#lang'),
    ls = $('#lang-list'),
    open = menu(box, $('#lang-btn'), ls);
  ls.onclick = async e => {
    const b = e.target.closest('[data-lang]');
    if (!b) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const l = b.dataset.lang,
      y = scrollY;
    open(false, true);
    if (l === S.lang) return;
    box.classList.add('wait');
    try {
      await nav.lang(l);
    } catch {
      return;
    } finally {
      box.classList.remove('wait');
    }
    scrollTo(0, y);
  };
  $('#foot-l').onclick = async e => {
    const b = e.target.closest('[data-lang]');
    if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (b.dataset.lang !== S.lang) await nav.lang(b.dataset.lang).catch(() => {});
  };
}
// Язык при первом входе берётся из браузера
const guess = () => {
  for (const x of navigator.languages || []) {
    const l = x.slice(0, 2).toLowerCase();
    if (LANGS.includes(l)) return l;
    if (['uk', 'be', 'kk'].includes(l)) return 'ru';
  }
  return 'en';
};
// Хранилище на устройстве: со второго раза сайт открывается сразу, а без сети работает то, что уже открывали
const device = () => {
  if (!PATHS || window.SNAP || navigator.webdriver || !('serviceWorker' in navigator) || !isSecureContext) return;
  const go = () =>
    navigator.serviceWorker
      .register(ROOT + 'sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(r => {
        const L = performance
          .getEntriesByType('resource')
          .map(e => e.name)
          .filter(n => n.startsWith(location.origin + '/'));
        r.active.postMessage({add: [location.origin + location.pathname, ...new Set(L)]});
      })
      .catch(() => {});
  setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(go, {timeout: 6e3}) : go()), 2500);
};
window.LANG = window.LANG || {};
useSkin(S.set.skin);
// фигуры большой доски — когда страница уже готова, чтобы первая партия открылась сразу
window.addEventListener('load', () =>
  setTimeout(
    () => (window.requestIdleCallback || setTimeout)(() => skinCss(skinNow($('.skins') || {dataset: {}}))),
    1500
  )
);
getLang(langHere() || (LANGS.includes(S.lang) ? S.lang : guess())).then(
  () => {
    chrome();
    Camp.moved();
    route();
    Flow.enter();
    Music.init();
    Owl.init();
    device();
    document.documentElement.classList.remove('wait-lang');
  },
  () => {
    document.documentElement.classList.remove('wait-lang');
    view.innerHTML =
      '<p class="msg" style="padding:2rem 16px">History Chess could not load. Check your connection and reload the page.</p>';
  }
);

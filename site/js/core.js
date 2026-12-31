// Общее: сохранение прогресса, данные, реклама, запись ходов, решение задачи на доске.
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const rnd = a => a[Math.floor(Math.random() * a.length)],
  wait = ms => new Promise(r => setTimeout(r, ms)),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// Прогресс хранится в браузере посетителя
const KEY = 'caissa-1';
const S = Object.assign(
  {
    pr: 600,
    pn: 0,
    tr: 600,
    tn: 0,
    streak: 0,
    best: 0,
    seen: [],
    miss: {},
    th: {},
    ex: {},
    op: {},
    vis: {},
    wins: {},
    storm: 0,
    day: null,
    game: null,
    set: {coach: true, bar: true}
  },
  (() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  })()
);
const save = () => {
  S.since = S.since || new Date().toISOString().slice(0, 10);
  const h = (S.rh = S.rh || {});
  h[today()] = [Math.round(S.pr), Math.round(S.tr)];
  const k = Object.keys(h);
  if (k.length > 400) delete h[k[0]];
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {}
  // достижения (js/awards.js) и сохранение по коду (js/cloud.js) узнают о новом отсюда
  dispatchEvent(new Event('saved'));
};
// Сайт открыт в двух вкладках: сделанное в одной сразу видит другая и не затирает при своём сохранении
addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try {
    Object.assign(S, JSON.parse(e.newValue), {lang: S.lang});
  } catch {}
});
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};
const elo = (r, opp, res, k) => r + k * (res - 1 / (1 + 10 ** ((opp - r) / 400)));

// Язык: T — словарь текущего языка (lang/*.js). Названия курса подставляются в общие данные.
let T;
const dot = () => T.dot || '.';
const LANGS = ['ru', 'en', 'de', 'it', 'hi', 'zh'],
  G_KEYS = ['mate', 'hit', 'tech', 'king', 'end', 'phase'],
  THG = {...THEMES};
// Одну мысль можно сказать по-разному: в T.mvd, T.co и T.why.g вместо фразы может лежать список вариантов.
// Выбор зависит от позиции и хода, поэтому один и тот же ход всегда описан одинаково.
let VSEED = 0;
const seedOf = s => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return h >>> 0;
};
function vary(D) {
  if (D.varied) return;
  D.varied = true;
  for (const o of [D.mvd, D.co, D.why.g])
    for (const k in o) {
      const a = o[k];
      if (!Array.isArray(a) || k === 'centre' || k === 'j') continue;
      const c = seedOf(k) % 97,
        at = () => a[((VSEED >>> 3) + c) % a.length];
      if (typeof a[0] === 'function') o[k] = (...x) => at()(...x);
      else Object.defineProperty(o, k, {get: at, enumerable: true, configurable: true});
    }
}
function useLang(l) {
  vary(LANG[l]);
  T = LANG[l];
  S.lang = l;
  document.documentElement.lang = l === 'zh' ? 'zh-Hans' : l;
  if (l === 'zh') css('zh');
  for (const c in THG) THEMES[c] = [...T.th[c], T.thg[THG[c]], THG[c]];
  for (const e of EXERCISES) {
    [e.t, e.idea] = T.ex[e.id];
    e.g = T.exg[e.k];
  }
  for (const o of OPENINGS) {
    const x = T.op[o.id];
    o.t = x[0];
    o.idea = x[1];
    o.lines = o.m.map((m, i) => ({m, n: x[2][i][0], c: x[2][i][1]}));
  }
  STAGES.forEach((s, i) => ([s.n, s.f] = T.st[i]));
}
// Номер версии файла (window.FV в index.html): после обновления браузер сразу берёт новый файл, а не старый из памяти
const ROOT = window.ROOT || '',
  ver = p => {
    const v = (window.FV || {})[p];
    return ROOT + (v ? p + '?v=' + v : p);
  };
const loadScript = src =>
  new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = ver(src);
    s.onload = ok;
    s.onerror = no;
    document.body.append(s);
  });
const getLang = async l => {
  if (!LANG[l]) await loadScript('lang/' + l + '.js');
  useLang(l);
};
// Запись ходов на языке посетителя
const nt = san => {
  const s = san.replace(/[KQRBNO]/g, c => (c === 'O' ? (T.zero ? '0' : 'O') : T.pc[c]));
  return T.eq ? s : s.replace('=', '');
};
const VAL = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
// Взятые фигуры: у верхнего края доски добыча соперника, у нижнего ваша, рядом перевес в пешках
const Took = {
  cnt(fen) {
    const n = {w: {}, b: {}};
    for (const ch of fen.split(' ')[0])
      if (/[a-z]/i.test(ch)) {
        const c = ch < 'a' ? 'w' : 'b',
          k = ch.toLowerCase();
        n[c][k] = (n[c][k] || 0) + 1;
      }
    return n;
  },
  draw(b, fen0, fen, val = VAL, name = T.piece) {
    let el = b.$took;
    if (!el) {
      const mk = c => {
        const p = document.createElement('p');
        p.className = 'took ' + c + (b.nc === 9 ? ' xq' : '');
        return p;
      };
      el = b.$took = [mk('up'), mk('dn')];
      b.el.before(el[0]);
      const e = b.el.nextElementSibling;
      (e && e.classList.contains('evb') ? e : b.el).after(el[1]);
    }
    const A = this.cnt(fen0),
      Z = this.cnt(fen),
      K = Object.keys(val)
        .filter(k => k !== 'k')
        .sort((x, y) => val[y] - val[x]),
      sum = c => K.reduce((s, k) => s + (Z[c][k] || 0) * val[k], 0),
      L = {};
    for (const c of 'wb') {
      let up = 0;
      L[c] = {};
      for (const k of K) {
        const d = (A[c][k] || 0) - (Z[c][k] || 0);
        if (d < 0) up -= d;
        L[c][k] = Math.max(0, d);
      }
      if (L[c].p) L[c].p = Math.max(0, L[c].p - up);
    }
    const me = b.white ? 'w' : 'b',
      foe = me === 'w' ? 'b' : 'w',
      set = (p, mine, his) => {
        const n = K.flatMap(k => Array(L[his][k]).fill(k)),
          d = Math.round(sum(mine) - sum(his)),
          was = p.n || 0;
        p.n = n.length;
        p.innerHTML =
          n
            .map((k, i) => `<i${i && n[i - 1] !== k ? ' class="g"' : ''}><span class="pc ${his}${k}"></span></i>`)
            .join('') + (d > 0 ? `<b>+${d}</b>` : '');
        p.setAttribute(
          'aria-label',
          n.length
            ? `${T.t.tk}: ${K.filter(k => L[his][k])
                .map(k => name[k] + (L[his][k] > 1 ? ' × ' + L[his][k] : ''))
                .join(', ')}${d > 0 ? `. ${T.t.up}: ${d}` : ''}`
            : ''
        );
        p.setAttribute('role', 'img');
        if (!n.length) p.setAttribute('aria-hidden', 'true');
        else p.removeAttribute('aria-hidden');
        if (n.length > was && was >= 0 && !Flow.calm() && b.tookN)
          p.animate([{opacity: 0.4}, {opacity: 1}], {duration: 350});
      };
    set(el[0], foe, me);
    set(el[1], me, foe);
    b.tookN = 1;
  }
};
// Окно поверх страницы. Закрывается кнопкой, клавишей Esc, нажатием мимо окна и переходом назад; bye — что сделать после
function modal(cls, html, bye) {
  const d = document.createElement('dialog'),
    end = () => d.close();
  d.className = cls;
  d.innerHTML = html;
  document.body.append(d);
  addEventListener('popstate', end);
  d.onclose = () => {
    removeEventListener('popstate', end);
    d.remove();
    if (bye) bye();
  };
  // поля самого окна — тоже окно, поэтому смотрим, куда нажали, а не на что
  const out = e => {
    const r = d.getBoundingClientRect();
    return e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  let down = false;
  d.onpointerdown = e => (down = out(e));
  d.onclick = e => down && out(e) && end();
  d.showModal();
  Flow.dlg(d);
  return d;
}
// Вопрос с двумя кнопками; безопасный ответ под рукой
const sure = (q, yes, no) =>
  new Promise(ok => {
    let r = false;
    const d = modal(
      'ask',
      `<form method="dialog"><h2>${q}</h2><p class="row"><button type="submit" class="btn btn-gold" id="ask-n" autofocus>${no}</button><button type="button" class="btn btn-line" id="ask-y">${yes}</button></p></form>`,
      () => ok(r)
    );
    $('#ask-y', d).onclick = () => {
      r = true;
      d.close();
    };
  });
// Картинка для отправки: тёмный лист с рамкой, рисунки и строки по центру. Длинная строка сама становится мельче
function poster(h = 1350) {
  const cv = document.createElement('canvas'),
    g = cv.getContext('2d'),
    fam = getComputedStyle(document.body).getPropertyValue('--display');
  cv.width = 1080;
  cv.height = h;
  g.fillStyle = '#1E1A16';
  g.fillRect(0, 0, 1080, h);
  g.textAlign = 'center';
  return {
    g,
    // рисунок может не загрузиться: тогда лист остаётся без него
    img: (u, ...at) =>
      new Promise(ok => {
        const i = new Image();
        i.onload = () => {
          try {
            g.drawImage(i, ...at);
          } catch {}
          ok();
        };
        i.onerror = ok;
        i.src = u;
      }),
    // низ верхнего рисунка уходит в тень
    shade(y0, a) {
      const l = g.createLinearGradient(0, y0, 0, 610);
      l.addColorStop(0, `rgba(30,26,22,${a})`);
      l.addColorStop(1, '#1E1A16');
      g.fillStyle = l;
      g.fillRect(0, 0, 1080, 612);
    },
    text(s, y, w, z, col, max = 940) {
      g.fillStyle = col;
      do g.font = `${w} ${z}px ${fam}`;
      while (g.measureText(s).width > max && (z -= 3) > 24);
      g.fillText(s, 540, y);
    },
    done() {
      g.strokeStyle = '#A9874A';
      g.lineWidth = 3;
      g.strokeRect(30, 30, 1020, h - 60);
      this.text('history-chess.github.io', h - 78, 600, 42, '#C9A557');
      return new Promise(ok => cv.toBlob(ok, 'image/png'));
    }
  };
}
const uci = m => ({from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4]});
const sanOf = (fen, u) => {
  try {
    return nt(new Chess(fen).move(uci(u)).san);
  } catch {
    return u;
  }
};

// Позиция с историей ходов, чтобы движок видел повторения
const line = (fen0, ch) => {
  const h = ch.history({verbose: true});
  return fen0 + (h.length ? ' moves ' + h.map(m => m.lan).join(' ') : '');
};

// Чем кончается вариант: мат, потеря материала
function consequence(fen, line) {
  const c = new Chess(fen),
    me = c.turn();
  if (line.mate != null && line.mate > 0) return {mate: line.mate};
  let bal = 0,
    out = 0,
    top = null,
    pr = 0;
  const pv = line.pv.slice(0, 8);
  for (let i = 0; i < pv.length; i++) {
    let m;
    try {
      m = c.move(uci(pv[i]));
    } catch {
      break;
    }
    if (m.captured) {
      bal += (m.color === me ? 1 : -1) * VAL[m.captured];
      if (m.color === me && (!top || VAL[m.captured] > VAL[top])) top = m.captured;
    }
    if (m.promotion) {
      bal += (m.color === me ? 1 : -1) * (VAL[m.promotion] - 1);
      if (m.color === me) pr = 1;
    }
    let nx = null;
    try {
      nx = pv[i + 1] && new Chess(c.fen()).move(uci(pv[i + 1]));
    } catch {}
    if (!nx || !nx.captured) out = bal;
  }
  return {gain: out, top, pr};
}
// Название выигранного: по разнице и по самой ценной взятой фигуре. pr — прошла пешка
const gainText = ({gain: g, top: t, pr}) => {
  const q = t === 'q' || pr;
  if (g >= 8 && (q || !t)) return T.gain.q;
  if (q && g >= 3) return g >= 8 ? T.gain.q : T.co.qf;
  if ((g >= 4 && t === 'r') || (g >= 5 && !t)) return T.gain.r;
  return g >= 3 ? (t === 'n' || t === 'b' ? T.gain[t] : T.gain.pc) : g === 2 ? T.gain.x : g === 1 ? T.gain.p : '';
};

// Задачи: файлы по 100 пунктов рейтинга
const bands = {};
const parse = t =>
  t
    .trim()
    .split('\n')
    .slice(1)
    .map(l => {
      const [id, fen, moves, rating, themes] = l.split(',');
      return {id, fen, moves: moves.split(' '), rating: +rating, themes: themes || ''};
    });
const load = f =>
  bands[f] ||
  (bands[f] = fetch(ver('data/' + f + '.csv'))
    .then(r => {
      if (!r.ok) throw Error(r.status);
      return r.text();
    })
    .then(parse)
    .catch(e => {
      delete bands[f];
      throw e;
    }));
const band = r => load('p' + clamp(Math.floor(r / 100) * 100, 600, 2600));

// Доступные ходы для доски
const legal = ch => sq => ch().moves({square: sq, verbose: true});
const showPos = (b, ch, last, anim = true) =>
  b.set(ch.fen(), {last: last && [last.from, last.to], check: ch.inCheck(), anim});

// Решение задачи: первый ход делает соперник, дальше отвечает ученик
class Run {
  constructor(board, row, cb = {}) {
    Object.assign(this, {b: board, row, cb, i: 0, bad: 0, hint: 0, done: false});
    this.ch = new Chess(row.fen);
    this.me = this.ch.turn() === 'w' ? 'b' : 'w';
    board.onTap = null;
    board.movable = '';
    board.mark();
    board.flip(this.me === 'w');
    board.set(row.fen, {anim: false});
    board.legal = legal(() => this.ch);
    board.onMove = (f, t, p) => this.user(f, t, p);
  }
  live() {
    return !this.dead;
  }
  async go(d = 320) {
    await wait(d);
    if (this.dead) return;
    this.reply();
  }
  reply() {
    const m = this.ch.move(uci(this.row.moves[this.i++]));
    showPos(this.b, this.ch, m);
    this.b.movable = this.me;
    this.b.paint();
    this.cb.turn && this.cb.turn(m);
  }
  user(f, t, p) {
    if (this.done) return;
    const want = this.row.moves[this.i],
      u = f + t + (p || '');
    const m = this.ch.move({from: f, to: t, promotion: p});
    const f0 = m.before;
    if (u === want || this.ch.isCheckmate()) {
      if (this.cb.right) this.cb.right(m, f0);
      this.i++;
      showPos(this.b, this.ch, m);
      this.b.mark({[t]: 'ok'});
      if (this.i >= this.row.moves.length || this.ch.isCheckmate()) return this.end(true);
      this.b.movable = '';
      this.cb.step && this.cb.step();
      wait(280).then(() => {
        if (!this.dead) {
          this.b.mark();
          this.reply();
        }
      });
    } else {
      this.bad++;
      showPos(this.b, this.ch, m);
      this.b.mark({[t]: 'bad'});
      this.b.movable = '';
      const san = nt(m.san);
      if (this.cb.hold) {
        this.held = true;
        return this.cb.wrong(san, this.bad, m, f0);
      }
      this.cb.wrong && this.cb.wrong(san, this.bad);
      wait(650).then(() => this.dead || this.undo());
    }
  }
  // разобрались, почему ход неверный: фигура возвращается
  back() {
    if (!this.held) return;
    this.held = false;
    this.undo();
  }
  undo() {
    this.ch.undo();
    showPos(this.b, this.ch);
    this.b.mark();
    this.b.movable = this.me;
    this.b.paint();
  }
  help() {
    const w = this.row.moves[this.i];
    if (!w || this.done || this.b.movable !== this.me) return 0;
    this.hint++;
    if (this.hint % 2) this.b.mark({[w.slice(0, 2)]: 'hint'});
    else this.b.arrows([[w.slice(0, 2), w.slice(2, 4)]]);
    return this.hint;
  }
  async solve() {
    this.held && this.back();
    this.b.onTap = null;
    this.gave = true;
    this.b.movable = '';
    this.b.mark();
    while (this.i < this.row.moves.length && !this.dead) {
      const m = this.ch.move(uci(this.row.moves[this.i++]));
      showPos(this.b, this.ch, m);
      await wait(750);
    }
    if (!this.dead) this.end(false);
  }
  end(ok) {
    this.done = true;
    this.b.movable = '';
    this.b.paint();
    this.cb.end && this.cb.end(ok && !this.bad && !this.hint && !this.gave, ok);
  }
  stop() {
    this.dead = true;
  }
}

// Реклама: настраивается в ads.js
const SIZE = {
  home: ['970×250', '320×100'],
  trainer: ['300×250', '300×250'],
  tasks: ['300×250', '300×250'],
  exercises: ['970×90', '320×100'],
  footer: ['728×90', '320×50']
};
const adBox = k =>
  `<aside class="ad ad-${k}" data-ad="${k}" aria-label="${esc((window.ADS || {}).label || T.ad)}"></aside>`;
function fillAds(root = document) {
  const A = window.ADS || {slots: {}};
  $$('[data-ad]', root).forEach(el => {
    const k = el.dataset.ad;
    let v = A.slots[k];
    el.replaceChildren();
    // узкая колонка рядом с доской: полоса там не помещается. И один баннер на страницу: нижний нужен, только если выше баннера нет
    if (k === 'exercises' && el.closest('.play-side')) {
      el.remove();
      return;
    }
    if (k === 'footer' && A.perPage === 1 && $('#view [data-ad]')) {
      el.dataset.now = '';
      el.hidden = true;
      return;
    }
    // на одной странице один и тот же баннер дважды не ставим
    if (Array.isArray(v)) {
      const on = $$('[data-ad]')
          .filter(x => x !== el && x.isConnected && x.children.length)
          .map(x => x.dataset.now),
        f = v.filter(x => !on.includes(String(x)));
      v = rnd(f.length ? f : v);
    }
    el.dataset.now = typeof v === 'string' ? v : '';
    el.hidden = false;
    if (!v) {
      el.hidden = !A.showEmpty;
      const p = document.createElement('p');
      p.className = 'ad-free';
      p.innerHTML = `<b>${T.adFree}</b><span class="wide">${SIZE[k][0]}</span><span class="slim">${SIZE[k][1]}</span>`;
      el.append(p);
      return;
    }
    const l = document.createElement('small');
    l.textContent = A.label || T.ad;
    el.append(l);
    if (typeof v === 'string') el.append(HOUSE.make(v, k));
    else if (v.html) {
      const d = document.createElement('div');
      d.innerHTML = v.html;
      $$('script', d).forEach(o => {
        const n = document.createElement('script');
        for (const a of o.attributes) n.setAttribute(a.name, a.value);
        n.textContent = o.textContent;
        o.replaceWith(n);
      });
      el.append(d);
    } else {
      const a = document.createElement('a');
      a.href = v.href;
      a.target = '_blank';
      a.rel = 'sponsored noopener';
      const i = new Image();
      i.src = /^(https?:|\/|data:)/.test(v.img) ? v.img : ROOT + v.img;
      i.alt = v.alt || '';
      a.append(i);
      el.append(a);
    }
  });
}

// Наборы фигур (css/pieces.css, img/pc) и доски к ним (js/boards.js). Выбор спрятан в свёрнутой подвкладке под доской.
const SKINS = SET_GROUPS.flat();
const css = k => {
  if ($('#css-' + k)) return;
  const l = document.createElement('link');
  l.id = 'css-' + k;
  l.rel = 'stylesheet';
  l.href = ver(`css/${k}.css`);
  document.head.append(l);
};
// Картинки набора запрашиваются заранее, чтобы фигуры встали на доску разом. Маленьким доскам они не нужны: у них общий лист (--sheet)
const skinCss = k => {
  if (skinCss[k]) return;
  skinCss[k] = [];
  for (const c of 'wb')
    for (const p of 'kqrbnp') {
      const i = new Image();
      i.src = `/img/pc/${k}/${c + p}.webp${IMGV}`;
      skinCss[k].push(i);
    }
};
// то же с ожиданием: картинки набора загружены и готовы к показу
const skinReady = k => {
  skinCss(k);
  const b = BOARDS[k][boardNo(k)],
    t = new Image();
  t.src = `/img/tx/${b ? b.t : 'wood'}.webp${IMGV}`;
  return Promise.all([...skinCss[k], t].map(i => i.decode().catch(() => {})));
};
const skinGot = k => !!skinCss[k] && skinCss[k].every(i => i.complete && i.naturalWidth);
// Мелкий лист набора (38 КБ вместо 150): по нему фигуры видны сразу, пока грузятся большие картинки
const skinLite = k => {
  if (!skinLite[k]) {
    const b = BOARDS[k][boardNo(k)];
    skinLite[k] = [`pc/${k}/s`, `tx/${b ? b.t : 'wood'}-s`].map(n => {
      const i = new Image();
      i.src = `/img/${n}.webp${IMGV}`;
      return i;
    });
  }
  return Promise.all(skinLite[k].map(i => i.decode().catch(() => {})));
};
// К какой партии потянулся палец, ту доску и начинаем грузить: до щелчка проходит ещё десятая доля секунды
const warm = k => {
  if (!/^(d|m?g|cl|old)-/.test(k)) return '';
  const v = OLDP[k] ? OLDP[k].v : k.startsWith('d-') ? (duOf(k.slice(2)) || {}).r : 'c';
  return v === 'china' ? '' : (v === 'c' && S.set.own ? '' : setOf(k, v)) || S.set.skin || 'classic';
};
{
  const near = e => {
    const a = e.target.closest && e.target.closest('a[data-k]'),
      s = a && warm(a.dataset.k);
    if (s && !skinGot(s)) skinReady(s);
  };
  for (const e of ['pointerdown', 'pointerover']) document.addEventListener(e, near, {capture: true, passive: true});
  // без этого слушателя Safari на телефоне не показывает нажатое состояние кнопок (:active)
  document.addEventListener('touchstart', () => {}, {passive: true});
  // на странице кампании все партии идут одним набором: он загружается, пока человек её читает
  addEventListener('page', () => {
    const c = navigator.connection || {};
    if (c.saveData || /2g|3g/.test(c.effectiveType || '')) return;
    clearTimeout(warm.t);
    warm.t = setTimeout(() => {
      const L = new Set($$('a[data-k]', view).map(a => warm(a.dataset.k)));
      L.delete('');
      if (L.size && L.size < 3) (window.requestIdleCallback || setTimeout)(() => L.forEach(skinReady));
    }, 900);
  });
}
const boardNo = k => clamp((S.set.bd || {})[k] | 0, 0, BOARDS[k].length - 1);
const BVARS = ['--sq-l', '--sq-d', '--co-l', '--co-d', '--hl', '--tex', '--txs'];
const SITE_BOARD = {
  '--sq-l': 'var(--c-l)',
  '--sq-d': 'var(--c-d)',
  '--co-l': 'var(--c-cl)',
  '--co-d': 'var(--c-cd)',
  '--hl': 'rgba(214, 178, 74, 0.48)',
  '--tex': TEX('wood'),
  '--txs': TEX('wood', 1)
};
const boardVars = b =>
  b
    ? {
        '--sq-l': b.l,
        '--sq-d': b.d,
        '--co-l': shade(b.d),
        '--co-d': b.l,
        '--hl': b.h || '',
        '--tex': TEX(b.t),
        '--txs': TEX(b.t, 1)
      }
    : SITE_BOARD;
const shade = h =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(h.slice(i, i + 2), 16) * 0.68)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
const useSkin = k => {
  if (!SKINS.includes(k)) k = 'classic';
  const r = document.documentElement,
    v = boardVars(BOARDS[k][boardNo(k)]);
  r.dataset.set = k;
  BVARS.forEach(n => (v[n] ? r.style.setProperty(n, v[n]) : r.style.removeProperty(n)));
  S.set.skin = k;
};
const skinBox = () =>
  `<details class="skins"><summary><span>${T.skins}</span><em>${T.skin[S.set.skin || 'classic'][0]}</em></summary><div class="sk"></div></details>`;
// Партия со своей эпохой идёт её фигурами (data-era), пока посетитель не выключил это (S.set.own) или не выбрал набор сам
const eraOn = d => !!d.dataset.era && (!!d.dataset.only || !S.set.own);
const skinNow = d => (eraOn(d) ? d.dataset.era : S.set.skin || 'classic');
// Набор и доска только внутри одного блока; без набора блок возвращается к выбору посетителя
const dressBox = (p, k) => {
  const v = k ? boardVars(BOARDS[k][boardNo(k)]) : {};
  if (k) p.dataset.set = k;
  else p.removeAttribute('data-set');
  BVARS.forEach(n => (v[n] ? p.style.setProperty(n, v[n]) : p.style.removeProperty(n)));
  const s = k || S.set.skin || 'classic',
    lite = !skinGot(s);
  p.classList.toggle('lite', lite);
  if (lite)
    skinReady(s).then(
      () => (p.dataset.set || S.set.skin || 'classic') === s && skinGot(s) && p.classList.remove('lite')
    );
};
const wearSkin = d => {
  const k = skinNow(d);
  dressBox(d.closest('.play'), eraOn(d) && k);
  skinCss(k);
  $('em', d).textContent = T.skin[k][0];
};
function drawSkins(d, g) {
  const cur = skinNow(d),
    only = d.dataset.only,
    nm = T.era[only && cur === 'india' ? 'india' : 'europe'].nm;
  if (g == null) g = SET_GROUPS.findIndex(x => x.includes(cur));
  const now = BOARDS[cur],
    n = boardNo(cur);
  $('.sk', d).innerHTML =
    (only
      ? ''
      : (d.dataset.era
          ? `<label class="mu-r"><span>${T.skEra}</span><input type="checkbox" role="switch" name="skera" ${S.set.own ? '' : 'checked'}></label>`
          : '') +
        `<div class="seg modes" role="group" aria-label="${T.skins}">${T.skg.map((t, i) => `<button type="button" data-g="${i}" aria-pressed="${i === g}">${t}</button>`).join('')}</div>`) +
    (only ? [cur] : SET_GROUPS[g])
      .map(
        k =>
          `<div class="sk-item ${k === cur ? 'on' : ''}"><label data-set="${k}" style="${sv(boardVars(BOARDS[k][boardNo(k)]))}"><input type="radio" name="skin" value="${k}" ${k === cur ? 'checked' : ''}><span class="sk-row" aria-hidden="true">${['wk', 'wq', 'wn', 'wp', 'bk', 'bq', 'bn', 'bp'].map((p, i) => `<i class="${(i % 2) ^ (i > 3) ? 'd' : 'l'}"><span class="pc ${p}"></span></i>`).join('')}</span><b>${T.skin[k][0]}</b><small>${T.skin[k][1]}</small></label>` +
          (k === cur
            ? `<dl class="sk-who" data-set="${k}">${[...'kqrbnp'].map(p => `<div><dt aria-hidden="true"><span class="pc w${p}"></span><span class="pc b${p}"></span></dt><dd>${nm[p]}</dd></div>`).join('')}</dl><div class="sk-bd" role="radiogroup" aria-label="${T.bd}"><span>${T.bd}</span>${now.map((b, i) => `<label style="${sv(boardVars(b))}"><input type="radio" name="bd" value="${i}" ${i === n ? 'checked' : ''} aria-label="${T.bd} ${i + 1}"><span class="board mini tx"></span></label>`).join('')}</div>`
            : '') +
          '</div>'
      )
      .join('');
  d.dataset.g = g;
}
const sv = v =>
  esc(
    Object.entries(v)
      .filter(x => x[1])
      .map(([a, b]) => a + ':' + b)
      .join(';')
  );
document.addEventListener(
  'toggle',
  e => {
    const d = e.target;
    if (d.classList && d.classList.contains('skins') && d.open) drawSkins(d);
  },
  true
);
document.addEventListener('click', e => {
  const b = e.target.closest('.skins [data-g]');
  if (b && b.tagName === 'BUTTON') drawSkins(b.closest('.skins'), +b.dataset.g);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (!['skin', 'bd', 'skera'].includes(t.name)) return;
  const d = t.closest('.skins'),
    now = skinNow(d);
  if (t.name === 'skera') {
    if (t.checked) delete S.set.own;
    else S.set.own = 1;
  } else if (t.name === 'bd') (S.set.bd || (S.set.bd = {}))[now] = +t.value;
  else if (t.value !== now) {
    S.set.skin = t.value;
    if (d.dataset.era) S.set.own = 1;
    Deeds.put('sk', t.value);
  }
  useSkin(S.set.skin || 'classic');
  save();
  wearSkin(d);
  drawSkins(d, t.name === 'skera' ? null : +d.dataset.g);
  const f = $(`input[name=${t.name}]:checked`, d);
  f && f.focus({preventScroll: true});
});

// Общая разметка экрана с доской
const playView = (head, side, ad, extra = '') =>
  `<section class="play"><div class="play-main">${head}<div class="bd"></div>${extra}</div><div class="play-side">${side}${skinBox()}${ad ? adBox(ad) : ''}</div></section>`;
const btn = (id, t, c = '') => `<button type="button" id="${id}" class="btn ${c}">${t}</button>`;
const say = (el, h, c = '') => {
  el.className = 'msg ' + c;
  el.innerHTML = h;
  Flow.said(el, c);
};

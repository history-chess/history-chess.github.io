// Доска: перетаскивание, касания, клавиатура, стрелки, превращение.
const FILES = 'abcdefgh',
  FL = 'abcdefghi';
// перебирает фигуры позиции: fn(фигура вроде «wk», вертикаль, ряд сверху)
const eachPc = (fen, fn) =>
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let c = 0;
      for (const ch of row)
        if (ch >= '1' && ch <= '9') c += +ch;
        else fn((ch < 'a' ? 'w' : 'b') + ch.toLowerCase(), c++, r);
    });
class Board {
  constructor(el, o = {}) {
    this.el = el;
    this.white = true;
    this.pcs = new Map();
    this.movable = '';
    this.legal = () => [];
    this.onMove = () => {};
    this.onTap = null;
    this.sel = null;
    this.cur = 'e2';
    this.marks = {};
    this.nc = 8;
    this.nr = 8;
    Object.assign(this, o);
    el.bd = this;
    el.classList.add('board');
    if (this.nc === 9) el.classList.add('xq');
    el.tabIndex = 0;
    el.setAttribute('role', 'application');
    el.setAttribute('aria-label', T.board);
    el.innerHTML = `<div class="co" aria-hidden="true"></div><div class="sqs"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 ${this.nc} ${this.nr}" aria-hidden="true"></svg>`;
    [this.$co, this.$sq, this.$pc, this.$ar] = el.children;
    this.coords();
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('pointermove', e => this.move(e));
    el.addEventListener('pointerup', e => this.up(e));
    el.addEventListener('pointercancel', e => this.dr && this.dr.id === e.pointerId && this.drop());
    el.addEventListener('keydown', e => this.key(e));
  }
  coords() {
    const {nc, nr} = this;
    let h = '';
    if (!this.hideCo) {
      for (let i = 0; i < nc; i++)
        h += `<i class="${i % 2 ? 'l' : 'd'}" style="left:${(i * 100) / nc}%;bottom:0">${FL[this.white ? i : nc - 1 - i]}</i>`;
      for (let i = 0; i < nr; i++)
        h += `<i class="r ${i % 2 ? 'd' : 'l'}" style="top:${(i * 100) / nr}%;left:0">${this.white ? nr - i : i + 1}</i>`;
    }
    this.$co.innerHTML = h;
  }
  xy(s) {
    const f = FL.indexOf(s[0]),
      r = +s.slice(1) - 1;
    return this.white ? [f, this.nr - 1 - r] : [this.nc - 1 - f, r];
  }
  at(e) {
    const {nc, nr} = this,
      b = this.el.getBoundingClientRect(),
      x = Math.floor(((e.clientX - b.left) / b.width) * nc),
      y = Math.floor(((e.clientY - b.top) / b.height) * nr);
    if (x < 0 || x >= nc || y < 0 || y >= nr) return null;
    return this.white ? FL[x] + (nr - y) : FL[nc - 1 - x] + (y + 1);
  }
  put(n, s) {
    const [x, y] = this.xy(s);
    n.style.transform = `translate(${x * 100}%,${y * 100}%)`;
  }
  flip(white) {
    if (white === this.white) return;
    if (this.$pr) this.$pr.end(null);
    this.white = white;
    this.coords();
    for (const [s, n] of this.pcs) this.put(n, s);
    this.paint();
    this.arrows(this._ar || []);
  }
  // Ставит позицию; одинаковые фигуры переезжают с анимацией.
  set(fen, {last = null, anim = true, check = false} = {}) {
    if (this.$pr) this.$pr.end(null, true);
    const want = {},
      was = this.pos;
    eachPc(fen, (p, c, r) => (want[FL[c] + (this.nr - r)] = p));
    this.pos = want;
    // свою фигуру человек уже поставил, чужая ещё едет: стук звучит, когда она доедет
    if (last && was && !this.el.classList.contains('mini'))
      Fx.move(was, want, last, Date.now() - this.mt < 700 ? 0 : 0.14);
    const free = [],
      next = new Map(),
      fresh = !this.pcs.size;
    for (const [, n] of this.pcs)
      if (n._f) {
        n._f.cancel();
        n._f = null;
      }
    // Фигура могла уйти с поля глазами, а по записи остаться на месте: её сдвинули, но ход не засчитан.
    // Поэтому своё поле получает каждая
    for (const [s, n] of this.pcs)
      if (want[s] === n.p) {
        next.set(s, n);
        if (!this.dr || this.dr.n !== n) this.put(n, s);
      } else free.push([s, n]);
    for (const s in want)
      if (!next.has(s)) {
        let k = -1,
          d = 99;
        free.forEach(([q, n], i) => {
          if (n && n.p === want[s]) {
            const e = Math.abs(q.charCodeAt(0) - s.charCodeAt(0)) + Math.abs(q.slice(1) - s.slice(1));
            if (e < d) {
              d = e;
              k = i;
            }
          }
        });
        let n;
        if (k >= 0) {
          n = free[k][1];
          free[k] = [0, null];
        } else {
          n = document.createElement('div');
          n.className = 'pc ' + want[s];
          n.p = want[s];
          n.style.transition = 'none';
          this.$pc.append(n);
          requestAnimationFrame(() => (n.style.transition = ''));
        }
        if (!anim) {
          n.style.transition = 'none';
          requestAnimationFrame(() => (n.style.transition = ''));
        }
        this.put(n, s);
        next.set(s, n);
      }
    for (const [, n] of free) if (n) anim ? Flow.gone(n) : n.remove();
    this.pcs = next;
    this.sel = null;
    this.last = last;
    const t = fen.split(' ')[1];
    this.chk = check ? Object.keys(want).find(s => want[s] === t + 'k') : null;
    // позиция сменилась, пока фигуру держали: на своём поле её больше нет, отпускаем
    if (this.dr && next.get(this.dr.s) !== this.dr.n) this.drop();
    this.paint();
    this.arrows([]);
    if (fresh) Flow.deal(this);
  }
  mark(m) {
    this.marks = m || {};
    if (Object.values(this.marks).includes('bad')) Fx.wrong();
    this.paint();
  }
  paint() {
    const h = [],
      add = (s, c) => {
        if (!s) return;
        const [x, y] = this.xy(s);
        h.push(`<b class="${c}" style="left:${(x * 100) / this.nc}%;top:${(y * 100) / this.nr}%"></b>`);
      };
    if (this.last) {
      add(this.last[0], 'last');
      add(this.last[1], 'last');
    }
    add(this.chk, 'chk');
    for (const s in this.marks) add(s, this.marks[s]);
    if (this.sel) {
      add(this.sel, 'sel');
      for (const m of this.dest || []) add(m.to, this.pos[m.to] ? 'cap' : 'dot');
      for (const q of this.wy || []) add(q, this.pos[q] ? 'way on' : 'way');
    }
    if (this.kb) add(this.cur, 'cur');
    this.$sq.innerHTML = h.join('');
    const mv = !!this.movable && !this.onTap;
    for (const [, n] of this.pcs) n.classList.toggle('mv', mv && n.p[0] === this.movable);
  }
  arrows(a) {
    this._ar = a;
    this.$ar.innerHTML =
      '<defs>' +
      ['g', 'r']
        .map(
          c =>
            `<marker id="ah-${c}" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="3.2" markerHeight="3.2" orient="auto"><path class="${c}f" d="M0 0 4 2 0 4z"/></marker>`
        )
        .join('') +
      '</defs>' +
      a
        .map(([f, t, c = 'g']) => {
          const [a1, b1] = this.xy(f),
            [a2, b2] = this.xy(t),
            d = Math.hypot(a2 - a1, b2 - b1) || 1,
            k = (d - 0.3) / d;
          return `<line class="hs" x1="${a1 + 0.5}" y1="${b1 + 0.5}" x2="${a1 + 0.5 + (a2 - a1) * k}" y2="${b1 + 0.5 + (b2 - b1) * k}"/><line class="${c}s" x1="${a1 + 0.5}" y1="${b1 + 0.5}" x2="${a1 + 0.5 + (a2 - a1) * k}" y2="${b1 + 0.5 + (b2 - b1) * k}" marker-end="url(#ah-${c})"/>`;
        })
        .join('');
  }
  pick(s) {
    this.sel = s;
    this.dest = s ? this.legal(s) : [];
    this.wy = s && !this.dest.length ? this.ways(s) : [];
    this.paint();
  }
  // Фигуре сейчас некуда пойти: дорога занята или она прикрывает короля. Доска всё равно показывает её поля, пустыми кружками,
  // иначе кажется, что фигура не работает
  ways(s) {
    const [o, t] = this.pos[s],
      xq = this.nc === 9,
      mine = Object.keys(this.pos).filter(q => this.pos[q][0] === o),
      // у ходов по нынешним правилам есть запись, у старинных нет; там ферзь и слон ходили иначе
      old = !xq && !mine.some(q => (this.legal(q)[0] || {}).san),
      x = FL.indexOf(s[0]),
      y = +s.slice(1),
      up = o === 'w' ? 1 : -1,
      side = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ],
      diag = [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1]
      ],
      two = diag.map(([i, j]) => [i * 2, j * 2]),
      D = {
        k: xq ? side : [...side, ...diag],
        q: old ? diag : [...side, ...diag],
        b: old || xq ? two : diag,
        n: diag.flatMap(([i, j]) => [
          [i * 2, j],
          [i, j * 2]
        ]),
        a: diag,
        r: side,
        c: side,
        p: xq
          ? [[0, up]]
          : [
              [0, up],
              [1, up],
              [-1, up]
            ]
      }[t],
      far = 'rc'.includes(t) || (!old && !xq && 'qb'.includes(t)),
      L = [];
    for (const [i, j] of D || [])
      for (let n = 1; ; n++) {
        const X = x + i * n,
          Y = y + j * n,
          home = o === 'w' ? Y : this.nr + 1 - Y;
        if (X < 0 || X >= this.nc || Y < 1 || Y > this.nr) break;
        // сянци: генерал и советники не выходят из дворца, слон не переходит реку
        if (xq && (('ka'.includes(t) && (X < 3 || X > 5 || home > 3)) || (t === 'b' && home > 5))) break;
        L.push(FL[X] + Y);
        if (!far || this.pos[FL[X] + Y]) break;
      }
    return L;
  }
  down(e) {
    if (this.$pr) return void this.$pr.end(null);
    const s = this.at(e);
    // второй палец не мешает фигуре, которую уже ведут
    if (!s || e.button || this.dr) return;
    this.kb = false;
    this.ms = true;
    // листают ходы: касание доски возвращает к партии
    if (this.view) return void this.view();
    if (this.onTap) {
      this.mt = Date.now();
      this.onTap(s);
      return;
    }
    if (!this.movable) return;
    const own = this.pos[s] && this.pos[s][0] === this.movable;
    const cs = own && this.castle(this.sel, s);
    if (cs) {
      this.go(this.sel, cs);
      return;
    }
    if (this.sel && !own) {
      this.go(this.sel, s);
      return;
    }
    if (own) {
      this.was = this.sel === s;
      this.pick(s);
      const n = this.pcs.get(s);
      this.dr = {s, n, id: e.pointerId, x: e.clientX, y: e.clientY, on: false};
      try {
        this.el.setPointerCapture(e.pointerId);
      } catch {}
    }
  }
  move(e) {
    const d = this.dr;
    if (!d || d.id !== e.pointerId) return;
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) {
      d.on = true;
      d.n.classList.add('drag');
    }
    if (d.on) {
      const b = this.el.getBoundingClientRect(),
        q = b.width / this.nc;
      d.n.style.transform = `translate(${e.clientX - b.left - q / 2}px,${e.clientY - b.top - q / 2}px) scale(1.12)`;
    }
  }
  up(e) {
    const d = this.dr;
    if (!d || d.id !== e.pointerId) return;
    this.dr = null;
    if (d.on) {
      d.n.classList.remove('drag');
      d.n.style.transition = 'none';
      requestAnimationFrame(() => (d.n.style.transition = ''));
      const t = this.at(e);
      if (!t || t === d.s || !this.go(d.s, this.castle(d.s, t) || t)) this.put(d.n, d.s);
    } else if (this.was) {
      this.sel = null;
      this.paint();
    }
  }
  drop() {
    const d = this.dr;
    if (d) {
      this.dr = null;
      d.n.classList.remove('drag');
      for (const [s, n] of this.pcs) if (n === d.n) this.put(n, s);
    }
  }
  // Рокировка и ходом короля на две клетки, и ходом на свою ладью: возвращает поле, куда встанет король
  castle(f, t) {
    if (!f || !t || (this.pos[f] || '')[1] !== 'k' || this.pos[t] !== this.pos[f][0] + 'r') return null;
    const k = t > f;
    const m = this.legal(f).find(m => /^O-O/.test(m.san || '') && m.to > f === k);
    return m ? m.to : null;
  }
  go(f, t) {
    const m = this.movable && (this.pos[f] || '')[0] === this.movable ? this.legal(f).filter(m => m.to === t) : [];
    if (!m.length) {
      this.sel = null;
      this.paint();
      return false;
    }
    this.mt = Date.now();
    this.sel = null;
    this.paint();
    const n = this.pcs.get(f);
    this.put(n, t);
    if (m[0].promotion) {
      this.ask(t, p => (p ? this.onMove(f, t, p) : this.put(n, f)));
      return true;
    }
    this.onMove(f, t);
    return true;
  }
  // Выбор фигуры открывается под пальцем, который только что поставил пешку, поэтому засчитывается лишь новое нажатие.
  // Касание мимо, Escape или «Вернуть ход» убирают выбор, и пешка возвращается на место.
  ask(t, cb) {
    const [x, y] = this.xy(t),
      c = this.movable,
      d = document.createElement('div'),
      t0 = performance.now();
    let own = false;
    d.className = 'promo' + (y < 4 ? '' : ' low');
    d.style.cssText = `left:${x * 12.5}%;${y < 4 ? 'top:0' : 'bottom:0'}`;
    d.innerHTML =
      ['q', 'n', 'r', 'b']
        .map(
          p =>
            `<button type="button" data-p="${p}" aria-label="${T.Piece[p]}"><span class="pc ${c}${p}"></span></button>`
        )
        .join('') +
      `<button type="button" class="px" aria-label="${T.t.cx}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>`;
    const out = e => {
      if (!d.isConnected) return document.removeEventListener('click', out, true);
      if (this.el.contains(e.target)) return;
      const a = e.target.closest && e.target.closest('#t-back,#x-back');
      end(null);
      if (a) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const end = (p, quiet) => {
      document.removeEventListener('click', out, true);
      d.remove();
      this.$pr = null;
      if (!quiet) cb(p);
    };
    d.addEventListener('pointerdown', e => {
      e.stopPropagation();
      own = performance.now() - t0 > 200;
    });
    d.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button');
      if (b && (own || !e.detail)) end(b.dataset.p || null);
    });
    d.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Escape') end(null);
    });
    this.$pr = {end};
    this.el.append(d);
    document.addEventListener('click', out, true);
    if (this.kb) d.firstChild.focus({preventScroll: true});
  }
  key(e) {
    const k = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[e.key];
    // доску выбрали мышью: влево и вправо листают ходы (js/step.js), курсор появляется по остальным клавишам
    if (this.ms && this.step && !this.kb && k && k[0]) return;
    if (this.view && !k) return;
    if (k) {
      this.ms = false;
      e.preventDefault();
      const w = this.white ? 1 : -1,
        f = Math.max(0, Math.min(this.nc - 1, FL.indexOf(this.cur[0]) + k[0] * w)),
        r = Math.max(1, Math.min(this.nr, +this.cur.slice(1) + k[1] * w));
      this.cur = FL[f] + r;
      this.kb = true;
      this.paint();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.kb = true;
      const s = this.cur;
      const cs = this.castle(this.sel, s);
      if (this.onTap) this.onTap(s);
      else if (cs) this.go(this.sel, cs);
      else if (this.sel && this.sel !== s && !(this.pos[s] && this.pos[s][0] === this.movable)) this.go(this.sel, s);
      else if (this.movable && this.pos[s] && this.pos[s][0] === this.movable) this.pick(this.sel === s ? null : s);
    } else if (e.key === 'Escape') {
      this.sel = null;
      this.kb = false;
      this.paint();
    }
  }
}
// Неподвижная диаграмма для каталога
function diagram(fen, white = true, xq = false) {
  let h = '';
  eachPc(fen, (p, c, r) => {
    h += `<div class="pc ${p}" style="transform:translate(${(white ? c : 7 - c) * 100}%,${(white ? r : 7 - r) * 100}%)"></div>`;
  });
  return `<div class="board mini${xq ? ' xq' : ''}" aria-hidden="true">${h}</div>`;
}

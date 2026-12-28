// Современные шахматы для сервера: только проверка хода и исхода. Коротко, потому что вся библиотека сайта сюда не нужна;
// совпадение с lib/chess.js проверяет test/std_t.mjs на случайных партиях и подсчётом позиций.
const N = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]],
  D = [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  O = [[1, 0], [-1, 0], [0, 1], [0, -1]],
  S = {n: N, b: D, r: O, q: [...D, ...O], k: [...D, ...O]},
  sq = s => 'abcdefgh'.indexOf(s[0]) + 8 * (s[1] - 1),
  low = p => p.toLowerCase(),
  col = p => (p === ' ' ? '' : p < 'a' ? 'w' : 'b');
export class Std {
  constructor() {
    this.b = [...('RNBQKBNRPPPPPPPP' + ' '.repeat(32) + 'pppppppprnbqkbnr')];
    this.t = 'w';
    this.c = 'KQkq';
    this.e = -1;
    this.h = 0;
    this.n = {};
    this.mark();
  }
  // достаёт ли сторона by до поля s
  hit(s, by) {
    const x = s % 8,
      y = s >> 3,
      is = (X, Y, L) => {
        const p = X < 0 || Y < 0 || X > 7 || Y > 7 ? ' ' : this.b[Y * 8 + X];
        return col(p) === by && L.includes(low(p));
      },
      u = by === 'w' ? -1 : 1;
    if (is(x - 1, y + u, 'p') || is(x + 1, y + u, 'p')) return true;
    if (N.some(([a, c]) => is(x + a, y + c, 'n')) || S.k.some(([a, c]) => is(x + a, y + c, 'k'))) return true;
    return [[D, 'bq'], [O, 'rq']].some(([L, w]) =>
      L.some(([a, c]) => {
        let X = x + a,
          Y = y + c;
        while (X >= 0 && Y >= 0 && X < 8 && Y < 8 && this.b[Y * 8 + X] === ' ') {
          X += a;
          Y += c;
        }
        return is(X, Y, w);
      })
    );
  }
  get foe() {
    return this.t === 'w' ? 'b' : 'w';
  }
  check() {
    return this.hit(this.b.indexOf(this.t === 'w' ? 'K' : 'k'), this.foe);
  }
  // куда фигура может пойти, пока не думая о своём короле
  to(f) {
    const {b, t, foe} = this,
      p = low(b[f]),
      x = f % 8,
      y = f >> 3,
      o = [];
    if (p === 'p') {
      const u = t === 'w' ? 8 : -8;
      if (b[f + u] === ' ') {
        o.push(f + u);
        if (y === (t === 'w' ? 1 : 6) && b[f + 2 * u] === ' ') o.push(f + 2 * u);
      }
      for (const a of [-1, 1])
        if (x + a >= 0 && x + a < 8 && (col(b[f + u + a]) === foe || f + u + a === this.e)) o.push(f + u + a);
      return o;
    }
    for (const [a, c] of S[p]) {
      let X = x + a,
        Y = y + c;
      while (X >= 0 && Y >= 0 && X < 8 && Y < 8) {
        const q = col(b[Y * 8 + X]);
        if (q !== t) o.push(Y * 8 + X);
        if (q || p === 'n' || p === 'k') break;
        X += a;
        Y += c;
      }
    }
    if (p === 'k')
      for (const [k, d, L] of [['k', 1, [1, 2]], ['q', -1, [-1, -2, -3]]])
        if (
          this.c.includes(t === 'w' ? k.toUpperCase() : k) &&
          L.every(i => b[f + i] === ' ') &&
          [0, d, 2 * d].every(i => !this.hit(f + i, foe))
        )
          o.push(f + 2 * d);
    return o;
  }
  // доска после хода; без проверок
  next(f, g, pr) {
    const b = [...this.b],
      p = b[f],
      l = low(p);
    if (l === 'p' && g === this.e) b[(f & 56) + (g & 7)] = ' ';
    if (l === 'k' && Math.abs(g - f) === 2) {
      const r = g > f ? f + 3 : f - 4;
      b[(f + g) / 2] = b[r];
      b[r] = ' ';
    }
    b[g] = pr ? (p < 'a' ? pr.toUpperCase() : pr) : p;
    b[f] = ' ';
    return b;
  }
  safe(f, g) {
    const b = this.b;
    this.b = this.next(f, g);
    const ok = !this.check();
    this.b = b;
    return ok;
  }
  // все ходы стороны: [откуда, куда]
  all() {
    return this.b.flatMap((p, f) => (col(p) === this.t ? this.to(f).filter(g => this.safe(f, g)).map(g => [f, g]) : []));
  }
  move(u) {
    if (!/^([a-h][1-8]){2}[qrbn]?$/.test(u)) return false;
    const f = sq(u),
      g = sq(u.slice(2)),
      p = this.b[f],
      l = low(p),
      last = l === 'p' && (g < 8 || g > 55);
    if (col(p) !== this.t || last !== !!u[4] || !this.to(f).includes(g) || !this.safe(f, g)) return false;
    this.h = l === 'p' || this.b[g] !== ' ' ? 0 : this.h + 1;
    this.b = this.next(f, g, u[4]);
    this.e = l === 'p' && Math.abs(f - g) === 16 ? (f + g) / 2 : -1;
    for (const [k, L] of [['K', [4, 7]], ['Q', [4, 0]], ['k', [60, 63]], ['q', [60, 56]]])
      if (L.includes(f) || L.includes(g)) this.c = this.c.replace(k, '');
    this.t = this.foe;
    // взятие на проходе считается, только если оно и вправду возможно: от этого зависит повторение
    if (this.e >= 0 && !this.all().some(([a, c]) => c === this.e && low(this.b[a]) === 'p')) this.e = -1;
    this.mark();
    return true;
  }
  mark() {
    const k = this.b.join('') + this.t + this.c + this.e;
    this.r = this.n[k] = (this.n[k] || 0) + 1;
  }
  over() {
    if (!this.all().length) return this.check() ? {w: this.foe, k: 'mate'} : {w: '', k: 'stale'};
    const L = this.b.map((p, i) => [low(p), ((i >> 3) + i) & 1]).filter(([p]) => p !== ' ' && p !== 'k');
    if (!L.length || (L.length === 1 && 'nb'.includes(L[0][0])) || L.every(([p, c]) => p === 'b' && c === L[0][1]))
      return {w: '', k: 'ins'};
    return this.r > 2 ? {w: '', k: 'rep'} : this.h > 99 ? {w: '', k: 'long'} : null;
  }
  bare(c) {
    return this.b.every(p => col(p) !== c || low(p) === 'k');
  }
}

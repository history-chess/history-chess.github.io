// Собрано командой node pack.mjs, руками не править
// Старинные правила: чатуранга, шатрандж, шахматы до 1475 года, сянци. Ходы, исход партии и соперник.
// Файл работает и на странице, и как Web Worker.
// old — ферзь ходит на одно поле по диагонали, слон прыгает через одно; dbl — двойной ход пешки, пока в партии никто ничего не взял («Книга игр» 1283 года);
// bare: 1 — взял последнюю фигуру и победил, 2 — у соперника есть ответный ход; stale — чем кончается пат для того, кому некуда ходить.
const VARS = {
  india: {c: 8, r: 8, old: 1, bare: 1, stale: 1, max: 140, fen: 'rnbkqbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w'},
  europe: {
    c: 8,
    r: 8,
    old: 1,
    dbl: 1,
    bare: 2,
    stale: 0,
    max: 140,
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w'
  },
  shatranj: {c: 8, r: 8, old: 1, bare: 2, stale: -1, max: 140, fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w'},
  china: {c: 9, r: 10, x: 1, stale: -1, max: 120, fen: 'rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w'},
  chess: {c: 8, r: 8, stale: 0, max: 100, fen: '8/8/8/8/8/8/8/8 w'}
};
const VT = ' pnbrqkca',
  KN = [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2]
  ],
  DG = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ],
  OR = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ],
  AL = [...DG, ...OR];
const MATE = 1e5;
class VPos {
  constructor(v, fen) {
    this.v = v;
    const V = (this.V = VARS[v]),
      [p, t] = (fen || V.fen).split(' ');
    this.b = new Int8Array(V.c * V.r);
    this.t = t === 'b' ? -1 : 1;
    this.quiet = 0;
    p.split('/').forEach((row, i) => {
      let x = 0;
      for (const ch of row) {
        if (ch >= '0' && ch <= '9') x += +ch;
        else {
          this.b[(V.r - 1 - i) * V.c + x++] = VT.indexOf(ch.toLowerCase()) * (ch < 'a' ? 1 : -1);
        }
      }
    });
  }
  fen() {
    const {V, b} = this;
    let o = '';
    for (let y = V.r - 1; y >= 0; y--) {
      let n = 0;
      for (let x = 0; x < V.c; x++) {
        const q = b[y * V.c + x];
        if (!q) n++;
        else {
          if (n) o += n;
          n = 0;
          const l = VT[Math.abs(q)];
          o += q > 0 ? l.toUpperCase() : l;
        }
      }
      if (n) o += n;
      if (y) o += '/';
    }
    return o + (this.t > 0 ? ' w' : ' b');
  }
  copy() {
    const p = Object.create(VPos.prototype);
    p.v = this.v;
    p.V = this.V;
    p.b = this.b.slice();
    p.t = this.t;
    p.quiet = this.quiet;
    return p;
  }
  // Ходы без проверки шаха: старшие биты — откуда, младшие семь — куда
  pseudo(caps) {
    const {V, b, t} = this,
      C = V.c,
      R = V.r,
      o = [];
    for (let i = 0; i < b.length; i++) {
      const p = b[i] * t;
      if (p <= 0) continue;
      const x = i % C,
        y = (i - x) / C;
      const add = (X, Y) => {
        if (X < 0 || Y < 0 || X >= C || Y >= R) return 0;
        const q = b[Y * C + X];
        if (q * t > 0) return 0;
        if (q || !caps) o.push((i << 7) | (Y * C + X));
        return q ? 0 : 1;
      };
      const slide = D => {
        for (const [a, c] of D) {
          let X = x + a,
            Y = y + c;
          while (add(X, Y)) {
            X += a;
            Y += c;
          }
        }
      };
      const home = t > 0 ? y : R - 1 - y;
      switch (p) {
        case 1:
          if (V.x) {
            add(x, y + t);
            if (home > 4) {
              add(x - 1, y);
              add(x + 1, y);
            }
          } else {
            const Y = y + t;
            if (Y < 0 || Y >= R) break;
            if (!b[Y * C + x]) {
              if (!caps || Y === (t > 0 ? R - 1 : 0)) o.push((i << 7) | (Y * C + x));
              if (!caps && home === 1 && !b[(Y + t) * C + x] && (!V.old || (V.dbl && this.whole())))
                o.push((i << 7) | ((Y + t) * C + x));
            }
            for (const X of [x - 1, x + 1]) if (X >= 0 && X < C && b[Y * C + X] * t < 0) o.push((i << 7) | (Y * C + X));
          }
          break;
        case 2:
          for (const [a, c] of KN) {
            if (V.x) {
              const lx = Math.abs(a) === 2 ? a / 2 : 0,
                ly = Math.abs(c) === 2 ? c / 2 : 0,
                X = x + lx,
                Y = y + ly;
              if (X < 0 || Y < 0 || X >= C || Y >= R || b[Y * C + X]) continue;
            }
            add(x + a, y + c);
          }
          break;
        case 3:
          if (V.x) {
            for (const [a, c] of DG) {
              const Y = y + 2 * c,
                X = x + 2 * a;
              if (X < 0 || X >= C || (t > 0 ? Y > 4 || Y < 0 : Y < 5 || Y > 9) || b[(y + c) * C + x + a]) continue;
              add(X, Y);
            }
          } else if (V.old) for (const [a, c] of DG) add(x + 2 * a, y + 2 * c);
          else slide(DG);
          break;
        case 4:
          slide(OR);
          break;
        case 5:
          if (V.old) for (const [a, c] of DG) add(x + a, y + c);
          else slide(AL);
          break;
        case 6:
          if (V.x) {
            for (const [a, c] of OR) {
              const X = x + a,
                h = home + c * t;
              if (X > 2 && X < 6 && h >= 0 && h < 3) add(X, y + c);
            }
            for (let Y = y + t; Y >= 0 && Y < R; Y += t) {
              const q = b[Y * C + x];
              if (q) {
                if (q === -6 * t) o.push((i << 7) | (Y * C + x));
                break;
              }
            }
          } else for (const [a, c] of AL) add(x + a, y + c);
          break;
        case 7:
          for (const [a, c] of OR) {
            let X = x + a,
              Y = y + c,
              s = 0;
            while (X >= 0 && Y >= 0 && X < C && Y < R) {
              const q = b[Y * C + X];
              if (!s) {
                if (q) s = 1;
                else if (!caps) o.push((i << 7) | (Y * C + X));
              } else if (q) {
                if (q * t < 0) o.push((i << 7) | (Y * C + X));
                break;
              }
              X += a;
              Y += c;
            }
          }
          break;
        case 8:
          for (const [a, c] of DG) {
            const X = x + a,
              h = home + c * t;
            if (X > 2 && X < 6 && h >= 0 && h < 3) add(X, y + c);
          }
          break;
      }
    }
    return o;
  }
  make(m) {
    const {V, b, t} = this,
      f = m >> 7,
      g = m & 127,
      cap = b[g];
    let p = b[f];
    const was = p;
    b[f] = 0;
    if (!V.x && p * t === 1) {
      const y = (g / V.c) | 0;
      if (y === (t > 0 ? V.r - 1 : 0)) p = 5 * t;
    }
    b[g] = p;
    this.t = -t;
    return [f, g, cap, was];
  }
  undo(u) {
    const {b} = this;
    b[u[0]] = u[3];
    b[u[1]] = u[2];
    this.t = -this.t;
  }
  hits() {
    const {b, t} = this;
    for (const m of this.pseudo(1)) if (b[m & 127] === -6 * t) return true;
    return false;
  } // может ли ходящий взять короля
  check() {
    this.t = -this.t;
    const r = this.hits();
    this.t = -this.t;
    return r;
  }
  legal() {
    return this.pseudo().filter(m => {
      const u = this.make(m),
        bad = this.hits();
      this.undo(u);
      return !bad;
    });
  }
  // все тридцать две фигуры ещё на доске
  whole() {
    let n = 0;
    for (const q of this.b) if (q) n++;
    return n === 32;
  }
  men(t) {
    let n = 0;
    for (const q of this.b) if (q * t > 0 && q * t !== 6) n++;
    return n;
  }
  sq(i) {
    const C = this.V.c;
    return 'abcdefghi'[i % C] + (((i / C) | 0) + 1);
  }
  idx(s) {
    return (+s.slice(1) - 1) * this.V.c + 'abcdefghi'.indexOf(s[0]);
  }
  mv(m) {
    return {from: this.sq(m >> 7), to: this.sq(m & 127), cap: this.b[m & 127] !== 0};
  }
}
// Исход: null — играем дальше; w: 1 белые (красные), -1 чёрные, 0 ничья
function verdict(p, hist = []) {
  const V = p.V,
    t = p.t;
  if (V.bare) {
    const a = p.men(t),
      z = p.men(-t);
    if (!a && !z) return {w: 0, k: 'bare0'};
    if (!a) {
      if (V.bare === 2 && z === 1 && p.legal().some(m => p.b[m & 127])) return null;
      return {w: -t, k: 'bare'};
    }
    if (!z && V.bare === 2) return {w: t, k: 'bare'};
  }
  if (!p.legal().length)
    return p.check() ? {w: -t, k: 'mate'} : V.stale ? {w: V.stale * t, k: 'stale'} : {w: 0, k: 'stale'};
  const key = p.fen(),
    same = hist.map((h, i) => (h.key === key ? i : -1)).filter(i => i >= 0);
  if (same.length >= 3) {
    if (V.x) {
      const cyc = hist.slice(same[same.length - 3] + 1),
        ch = s => {
          const L = cyc.filter(h => h.by === s);
          return L.length && L.every(h => h.chk);
        };
      const w = ch(1),
        b = ch(-1);
      if (w !== b) return {w: w ? -1 : 1, k: 'perp'};
    }
    return {w: 0, k: 'rep'};
  }
  if (p.quiet >= V.max) return {w: 0, k: 'long'};
  return null;
}


export {VPos, verdict};

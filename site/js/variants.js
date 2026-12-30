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

// Соперник: перебор с отсечениями, взятия досматриваются до конца
const VVAL = {
  india: [0, 100, 320, 130, 520, 170, 0],
  shatranj: [0, 100, 320, 130, 520, 170, 0],
  europe: [0, 100, 320, 130, 520, 170, 0],
  china: [0, 100, 400, 200, 900, 0, 0, 450, 200],
  chess: [0, 100, 320, 330, 500, 900, 0]
};
function veval(p) {
  const {V, b, t} = p,
    val = VVAL[p.v],
    C = V.c,
    R = V.r;
  let s = 0,
    a = 0,
    z = 0,
    ka = 0,
    kz = 0;
  for (let i = 0; i < b.length; i++) {
    const q = b[i];
    if (!q) continue;
    const w = q > 0,
      k = w ? q : -q,
      x = i % C,
      y = (i / C) | 0,
      h = w ? y : R - 1 - y;
    let v = val[k];
    const cx = (C - 1) / 2 - Math.abs(x - (C - 1) / 2);
    if (k === 1) v += V.x ? (h > 4 ? 90 + (h < 9 ? h * 4 : -20) + cx * 8 : 0) : h * h * 2 + cx * 3;
    else if (k === 2) v += cx * 9 + (h > 0 ? 6 : 0) + Math.min(h, 5) * 4;
    else if (k === 4) v += (V.x ? cx * 3 : 0) + (h > 0 ? 8 : 0) + (V.x && h > 4 ? 14 : 0);
    else if (k === 7) v += cx * 5;
    else if (k === 5) v += cx * 4 + h * 3;
    else if (k === 3) v += V.x ? 0 : cx * 4 + h * 2;
    else if (k === 6) {
      if (w) ka = i;
      else kz = i;
      v += V.x ? (h === 0 ? 18 : 0) : 0;
    }
    if (k !== 6) {
      if (w) a += val[k];
      else z += val[k];
    }
    s += w ? v : -v;
  }
  if (!V.x) {
    const e = (k, m) => {
      if (m > 900) return Math.min((k / C) | 0, R - 1 - ((k / C) | 0)) < 1 ? 0 : -20;
      const x = k % C,
        y = (k / C) | 0;
      return -8 * (Math.abs(x - 3.5) + Math.abs(y - 3.5));
    };
    s += e(ka, z) - e(kz, a);
    if (a > z + 200 && z < 700) {
      const d = Math.abs((ka % C) - (kz % C)) + Math.abs(((ka / C) | 0) - ((kz / C) | 0));
      s -= d * 5;
      s += (a - z) * 0.15;
    }
    if (z > a + 200 && a < 700) {
      const d = Math.abs((ka % C) - (kz % C)) + Math.abs(((ka / C) | 0) - ((kz / C) | 0));
      s += d * 5;
      s -= (z - a) * 0.15;
    }
  }
  return s * t;
}
let vStop = 0,
  vN = 0;
function vsort(p, L, best) {
  const b = p.b,
    s = new Map();
  for (const m of L) {
    const c = Math.abs(b[m & 127]);
    s.set(m, m === best ? 1e6 : c ? (c === 6 ? 9e5 : 1e4 + VVAL[p.v][c] * 10 - VVAL[p.v][Math.abs(b[m >> 7])]) : 0);
  }
  return L.sort((x, y) => s.get(y) - s.get(x));
}
function vq(p, a, z, d) {
  if ((++vN & 1023) === 0 && Date.now() > vStop) throw 0;
  const e = veval(p);
  if (e >= z) return e;
  if (e > a) a = e;
  if (d <= 0) return e;
  let best = e;
  for (const m of vsort(p, p.pseudo(1))) {
    if (Math.abs(p.b[m & 127]) === 6) return MATE - 50;
    const u = p.make(m),
      v = -vq(p, -z, -a, d - 1);
    p.undo(u);
    if (v > best) {
      best = v;
      if (v > a) a = v;
      if (a >= z) break;
    }
  }
  return best;
}
function vs(p, d, a, z, ply) {
  if ((++vN & 1023) === 0 && Date.now() > vStop) throw 0;
  const V = p.V;
  if (V.bare) {
    const n = p.men(p.t);
    if (!n) {
      const k = p.men(-p.t);
      // остались два короля или король успевает забрать последнюю фигуру: ничья
      if (!k || (V.bare === 2 && k === 1 && p.legal().some(m => p.b[m & 127]))) return 0;
      return -MATE + ply;
    }
  }
  if (d <= 0) return vq(p, a, z, 6);
  let best = -MATE * 2;
  for (const m of vsort(p, p.pseudo())) {
    if (Math.abs(p.b[m & 127]) === 6) return MATE * 1.5;
    const u = p.make(m),
      v = -vs(p, d - 1, -z, -a, ply + 1);
    p.undo(u);
    if (v > best) {
      best = v;
      if (v > a) a = v;
      if (a >= z) break;
    }
  }
  if (best <= -MATE * 1.4) {
    if (p.check()) return -MATE + ply;
    return V.stale === 0 ? 0 : V.stale * (MATE - ply);
  }
  return best;
}
const VLV = [
  {d: 1, ms: 300, n: 140, r: 0.16},
  {d: 2, ms: 700, n: 30, r: 0},
  {d: 7, ms: 900, n: 0, r: 0}
];
// Манера: небольшая прибавка к оценке хода в корне. wait — ждёт, не меняется первым; calm — тихие ходы; broad — вперёд всем фронтом; hold — держит свою половину
const VST = {
  wait: (p, m) => (p.b[m & 127] ? -14 : p.b[m >> 7] * p.t === 1 ? -6 : 6),
  calm: (p, m) => (p.b[m & 127] ? -8 : 8),
  broad: (p, m) => {
    const C = p.V.c;
    return ((((m & 127) / C) | 0) - (((m >> 7) / C) | 0)) * p.t > 0 ? 14 : -6;
  },
  hold: (p, m) => {
    const y = ((m & 127) / p.V.c) | 0;
    return (p.t > 0 ? y : p.V.r - 1 - y) < p.V.r / 2 ? 14 : -8;
  }
};
function vbest(v, fen, lv = 2, seen = {}, st = '') {
  const p = new VPos(v, fen),
    L = VLV[lv],
    mv = p.legal();
  if (!mv.length) return null;
  if (L.r && Math.random() < L.r) return p.mv(mv[Math.floor(Math.random() * mv.length)]);
  vStop = Date.now() + L.ms;
  vN = 0;
  let pick = mv[0],
    order = vsort(p, mv.slice());
  const jit = new Map(mv.map(m => [m, (Math.random() - 0.5) * (L.n || 6) + (VST[st] ? VST[st](p, m) : 0)]));
  try {
    for (let d = 1; d <= L.d; d++) {
      let best = -1e9,
        bm = order[0];
      const sc = [];
      for (const m of order) {
        const u = p.make(m);
        let s;
        const k = seen[p.fen()] || 0;
        try {
          s = k >= 2 ? 0 : -vs(p, d - 1, -MATE * 2, -(best - 160), 1) - k * 40;
        } catch (e) {
          p.undo(u);
          throw e;
        }
        p.undo(u);
        s += jit.get(m);
        sc.push([m, s]);
        if (s > best) {
          best = s;
          bm = m;
        }
      }
      pick = bm;
      order = sc.sort((x, y) => y[1] - x[1]).map(x => x[0]);
      if (best > MATE - 100 || best < -MATE + 100) break;
    }
  } catch (e) {
    if (e !== 0) throw e;
  }
  return p.mv(pick);
}
// Для разбора партии: s — оценка позиции, su — сыгранного хода u на той же глубине, best — лучший ход
function vscan(v, fen, u) {
  const p = new VPos(v, fen),
    mv = p.legal(),
    N = new Map(
      mv.map(m => {
        const x = p.mv(m);
        return [m, x];
      })
    ),
    is = m => N.get(m).from + N.get(m).to === u,
    end = x => (Math.abs(x) > MATE - 1e3 ? Math.sign(x) * 1e4 : x),
    t0 = Date.now();
  let order = vsort(p, mv.slice()),
    r = null;
  order = [...order.filter(is), ...order.filter(m => !is(m))];
  try {
    for (let d = 1; d <= 6; d++) {
      vStop = d === 1 ? 1 / 0 : t0 + 380;
      vN = 0;
      let best = -1e9,
        bm = null,
        su = 0;
      const sc = [];
      order.forEach((m, i) => {
        const q = p.make(m),
          s = -vs(p, d - 1, -MATE * 2, i ? -best : MATE * 2, 1);
        p.undo(q);
        if (!i) su = s;
        else sc.push([m, s]);
        if (s > best) {
          best = s;
          bm = m;
        }
      });
      const x = N.get(bm);
      r = {s: end(best), su: end(su), best: x.from + x.to, from: x.from, to: x.to, d};
      order = [order[0], ...sc.sort((a, b) => b[1] - a[1]).map(x => x[0])];
      if (Math.abs(best) > MATE - 1e3) break;
    }
  } catch (e) {
    if (e !== 0) throw e;
  }
  return r;
}
if (typeof importScripts === 'function')
  onmessage = e => {
    if (e.data.scan) return postMessage({id: e.data.id, r: vscan(e.data.v, e.data.fen, e.data.u)});
    const {id, v, fen, lv, seen, st} = e.data;
    postMessage({id, m: vbest(v, fen, lv, seen, st)});
  };

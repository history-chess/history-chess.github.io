// Описание хода словами: что сделала фигура, на что напала, что защитила. Работает для шахмат и для старинных правил.
// Фразы и формы слов лежат в lang/*.js (T.mvd).
const TV = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 99},
  TVO = {p: 1, n: 3, b: 1.5, r: 5, q: 2, k: 99},
  TVX = {p: 1, n: 4, b: 2, a: 2, r: 9, c: 4.5, k: 99};
// Обёртка над позицией: фигуры, кто бьёт поле, ценность
function posC(ch) {
  const m = {};
  ch.board().forEach(r =>
    r.forEach(x => {
      if (x) m[x.square] = [x.color, x.type];
    })
  );
  return {m, v: TV, old: false, nr: 8, ch, atk: (s, c) => ch.attackers(s, c)};
}
function posV(p) {
  const m = {},
    t0 = {};
  p.b.forEach((q, i) => {
    if (q) m[p.sq(i)] = [q > 0 ? 'w' : 'b', VT[Math.abs(q)]];
  });
  return {
    m,
    v: p.V.x ? TVX : TVO,
    old: true,
    x: p.V.x,
    nr: p.V.r,
    atk: (s, c) => {
      const k = s + c;
      if (t0[k]) return t0[k];
      const q = p.copy(),
        i = q.idx(s),
        t = c === 'w' ? 1 : -1;
      q.b[i] = -t;
      q.t = t;
      return (t0[k] = q
        .pseudo(1)
        .filter(z => (z & 127) === i)
        .map(z => q.sq(z >> 7)));
    }
  };
}
// Счёт фигур обманывает, если ответ соперника всё меняет: мат за один-два хода или выигрыш фигуры взятием. Тогда про перевес молчим.
function shaky(ch) {
  const v = x => TV[x],
    M = ch.moves({verbose: true});
  if (M.some(m => m.san.endsWith('#'))) return true;
  if (
    M.some(
      m =>
        m.captured && v(m.captured) - (ch.attackers(m.to, m.color === 'w' ? 'b' : 'w').length ? v(m.piece) : 0) >= 1.5
    )
  )
    return true;
  return M.filter(m => m.san.endsWith('+')).some(m => {
    const c = new Chess(ch.fen());
    c.move(m);
    const R = c.moves();
    return (
      R.length < 8 &&
      R.every(r => {
        const d = new Chess(c.fen());
        d.move(r);
        return d.moves().some(x => x.endsWith('#'));
      })
    );
  });
}
// Фразы с «&» в начале продолжают предложение о той же фигуре: «Конь выходит на f3» + «&нападает на пешку e5».
// D.j: чем соединять, начало отдельного предложения, начало второго такого предложения; D.chkj — «с шахом» внутри предложения
function glue(D, P, s1, out, simple) {
  const END = /[.।。]$/,
    J = D.j.map(x => (typeof x === 'function' ? x(P) : x)),
    up = s => (/^[a-i]\d/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1)),
    A = out.filter(x => x[0] === '&').map(x => x.slice(1)),
    B = out.filter(x => x[0] !== '&'),
    L = [];
  let h = s1;
  if (h && simple && D.chkj && B[0] === D.chk) {
    h = h.replace(END, ((!A.length && D.chkj2) || D.chkj) + '$&');
    B.shift();
  }
  if (h) {
    if (simple && A.length) h = h.replace(END, '') + J[0] + A.shift();
    L.push(h);
  } else if (A.length) {
    let x = up(J[1] + A.shift());
    if (A.length && /^[^.:?।。：]*[.।。]$/.test(x)) x = x.replace(END, '') + J[0] + A.shift();
    L.push(x);
  }
  return [...[...L, ...A.map(x => up((J[2] || J[1]) + x))].map(x => (D.fix ? D.fix(P, x) : x)), ...B].join(
    T.dot === '。' ? '' : ' '
  );
}
// a — до хода, z — после; m: {from,to,piece,color,captured,castle,promo,check,mate,only,threat,prevTo,n}
const CEN = ['d4', 'e4', 'd5', 'e5'],
  bal = p => {
    let s = 0;
    for (const k in p.m) {
      const [c, t] = p.m[k];
      if (t !== 'k') s += (c === 'w' ? 1 : -1) * p.v[t];
    }
    return s;
  };
function describe(a, z, m, set = 'c') {
  const D = T.mvd,
    N = D.n[set] || D.n.c,
    me = m.color,
    foe = me === 'w' ? 'b' : 'w',
    pc = N[m.piece],
    v = a.v,
    V = v[m.piece],
    n = m.n || 0,
    out = [];
  const rk = s => +s.slice(1),
    rel = s => (me === 'w' ? rk(s) : a.nr + 1 - rk(s)),
    hit = (p, s, c) => p.atk(s, c),
    fk = Object.keys(z.m).find(s => z.m[s][0] === foe && z.m[s][1] === 'k'),
    dist = (s, t) => Math.max(Math.abs(s.charCodeAt(0) - t.charCodeAt(0)), Math.abs(rk(s) - rk(t)));
  const comes =
    !m.captured &&
    m.dev &&
    rel(m.from) === 1 &&
    (a.x ? 'nrc' : a.old ? 'nbq' : 'nbq').includes(m.piece) &&
    rel(m.to) > 1;
  let s1;
  if (m.castle) s1 = D.castle(m.castle === 'k');
  else if (m.promo) s1 = (m.captured ? D.take(pc, N[m.captured], m.to) + ' ' : '') + D.promo(pc, N[m.promo], m.to);
  else if (m.captured) s1 = m.prevTo === m.to ? D.retake(pc, N[m.captured], m.to) : D.take(pc, N[m.captured], m.to);
  else s1 = (comes ? D.out : n % 3 === 2 ? D.go2 : D.go)(pc, m.to);
  if (m.ep) s1 += ' ' + D.ep;
  if (m.mate)
    return D.matej && !m.castle && !m.promo && !m.ep ? s1.replace(/[.।。]$/, D.matej + '$&') : s1 + ' ' + D.mate;
  if (m.check) {
    const L = fk ? hit(z, fk, me) : [];
    out.push(L.length > 1 ? D.chk2 : L.length && L[0] !== m.to && !m.castle ? D.dchk(N[z.m[L[0]][1]]) : D.chk);
  }
  if (m.threat) out.push(D.threat);
  // нападения
  const tg = [];
  if (!m.castle)
    for (const s in z.m) {
      const [c, p] = z.m[s];
      if (c !== foe || p === 'k') continue;
      const L = hit(z, s, me);
      if (!L.includes(m.to)) continue;
      const was = hit(a, s, me).includes(m.from),
        loose = !hit(z, s, foe).length;
      if ((v[p] > V || loose) && !was) tg.push([v[p] + (loose ? 0.5 : 0), p, s]);
    }
  tg.sort((x, y) => y[0] - x[0]);
  const back = hit(z, m.to, foe),
    guard = hit(z, m.to, me).length,
    minB = back.length ? Math.min(...back.map(s => v[z.m[s][1]])) : 99;
  const risk = back.length && (minB < V || !guard) && V >= 3 && !(m.captured && v[m.captured] >= V),
    big = tg.filter(x => x[0] >= 2.5);
  if (risk && !m.castle) out.push(m.captured ? D.offerX : D.offer);
  // связка: дальнобойная фигура, за первой чужой стоит вторая, дороже
  let pin = null;
  if (!a.x && (m.piece === 'r' || (!a.old && 'bq'.includes(m.piece))))
    for (const [x, y] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      if ((m.piece === 'r' && x && y) || (m.piece === 'b' && !(x && y))) continue;
      let c = m.to.charCodeAt(0) - 97,
        r = rk(m.to),
        q = null;
      while ((c += x) >= 0 && c < 8 && (r += y) > 0 && r < 9) {
        const s = 'abcdefgh'[c] + r,
          t = z.m[s];
        if (!t) continue;
        if (t[0] === me) break;
        if (!q) {
          if (t[1] === 'k' || t[1] === 'p') break;
          q = [t[1], s];
        } else {
          if (v[t[1]] > v[q[0]] && (t[1] === 'k' || (q[0] !== 'p' && V < v[t[1]]))) pin = [q[0], q[1], t[1]];
          break;
        }
      }
    }
  if (pin && big.length < 2) out.push(D.pin(N[pin[0]], pin[1], N[pin[2]]));
  else if (big.length > 1) out.push(D.fork(N[big[0][1]], big[0][2], N[big[1][1]], big[1][2]));
  else if (tg.length && !(m.check && tg[0][0] < 2.5)) out.push(D.att(N[tg[0][1]], tg[0][2]));
  if (m.captured && !risk) {
    if (m.prevTo !== m.to && back.length && v[m.captured] <= V && V - v[m.captured] < 1) out.push(D.trade);
    else if (!back.length && !m.hush && !(z.ch && shaky(z.ch))) {
      const x = bal(z),
        d = Math.abs(x),
        s = x > 0 ? 0 : 1;
      if (d < 0.6) out.push(D.even);
      else if (!a.old) out.push(D.bal(s, d < 1.6 ? 0 : d < 2.6 ? 1 : d < 4.6 ? 2 : d < 6.6 ? 3 : 4));
      else if (d >= 1.5) out.push(D.ahead(s, a.x));
    }
  }
  // уход из-под боя, защита
  const was = hit(a, m.from, foe);
  if (
    !m.captured &&
    !m.castle &&
    m.piece !== 'k' &&
    was.length &&
    !back.length &&
    V > 1 &&
    (Math.min(...was.map(s => v[a.m[s][1]])) < V || !hit(a, m.from, me).length)
  )
    out.push(D.flee);
  let dq = '';
  if (!m.castle && out.length < 2) {
    let d = null;
    for (const s in z.m) {
      const [c, p] = z.m[s];
      if (c !== me || s === m.to || p === 'k') continue;
      if (hit(a, s, foe).length && !hit(a, s, me).length && hit(z, s, me).includes(m.to) && (!d || v[p] > d[0]))
        d = [v[p], p, s];
    }
    if (d) {
      dq = d[2];
      out.push(D.def(N[d[1]], dq));
    }
  }
  // цели хода (js/why.js)
  for (const x of m.aims || [])
    if (
      out.length < 2 &&
      !(tg.length && tg[0][2] === x[1]) &&
      dq !== x[1] &&
      !(pin && (x[0] === 'swap' || pin[1] === x[1]))
    )
      out.push(x[2]);
  // устройство позиции
  if (out.length < 2 && !m.captured && !m.castle) {
    const f = m.to[0],
      home = me === 'w' ? 1 : a.nr,
      R = rel(m.to);
    if (m.piece === 'p' && !a.x) {
      const line = a.old
        ? []
        : ['b', 'q'].filter(p =>
            Object.keys(z.m).some(s => {
              if (z.m[s][0] !== me || z.m[s][1] !== p || rk(s) !== home) return false;
              const mob = P =>
                [
                  [1, 1],
                  [-1, 1],
                  [1, -1],
                  [-1, -1]
                ].filter(([x, y]) => {
                  const q = String.fromCharCode(s.charCodeAt(0) + x) + (rk(s) + y);
                  return /^[a-h][1-8]$/.test(q) && !P.m[q];
                }).length;
              return mob(a) === 0 && mob(z) > 0;
            })
          );
      if (CEN.includes(m.to) && !(m.aims || []).some(x => x[0] === 'cen')) out.push(D.centre[n % 3]);
      if (line.length) out.push(D.open(N[line[0]]));
      if (R >= 6 && !m.promo && out.length < 2) out.push(D.far(R));
    } else if (a.x && m.piece === 'p') {
      if (R === 6) out.push(D.river);
    } else if (a.x && m.piece === 'c' && f === 'e' && m.from[0] !== 'e') out.push(D.mid);
    else if (a.x && 'ab'.includes(m.piece)) out.push(D.guard);
    else if (
      (m.piece === 'r' || (m.piece === 'q' && !a.old)) &&
      !Object.keys(z.m).some(s => s[0] === f && z.m[s][1] === 'p') &&
      m.from[0] !== f &&
      Object.keys(a.m).some(s => s[0] === m.from[0] && a.m[s][1] === 'p')
    )
      out.push(D.file(f));
    else if (m.piece === 'r' && R === a.nr - 1) out.push(D.seventh);
    if (!out.length && m.piece === 'k' && m.end) {
      const k = a.old ? '' : kingAim(z, m);
      if (k) out.push(k);
      else if (
        a.old ||
        rel(m.to) > rel(m.from) ||
        Math.abs(m.to.charCodeAt(0) - 100.5) < Math.abs(m.from.charCodeAt(0) - 100.5)
      )
        out.push(D.kingUp);
    }
    // куда фигура смотрит с нового поля
    if (!out.length && m.piece !== 'k' && fk) {
      const L = [];
      let k1 = 0,
        k0 = 0;
      for (let c = 0; c < (a.x ? 9 : 8); c++)
        for (let y = 1; y <= a.nr; y++) {
          const s = 'abcdefghi'[c] + y;
          if (z.m[s] && z.m[s][0] === me) continue;
          const now = hit(z, s, me).includes(m.to),
            old = hit(a, s, me).includes(m.from),
            k = dist(s, fk);
          if (k === 1) {
            k1 += now;
            k0 += old;
          }
          if (now && !old && (rel(s) > a.nr / 2 || (!a.x && CEN.includes(s))))
            L.push([(!a.x && CEN.includes(s) ? 3 : 0) + (k < 3 ? 2 : 0) + (z.m[s] ? 1 : 0) - k / 20, s]);
        }
      if (m.piece !== 'p') L.splice(0, L.length, ...L.filter(x => x[0] > 1.5));
      if (k1 > 1 && k1 > k0 && !comes) out.push(D.near(N.k));
      else if (L.length) {
        const q = L.sort((x, y) => y[0] - x[0])
          .slice(0, 2)
          .map(x => x[1])
          .sort();
        out.push((m.piece === 'p' ? D.ctl : D.eye)(q.join(D.and)));
      } else if (m.dev && !comes && rk(m.from) === home && 'nbrq'.includes(m.piece)) out.push(D.dev);
    }
  }
  if (m.only) out.unshift(D.only);
  return glue(D, pc, m.raw ? '' : s1, out.slice(0, 2), !m.castle && !m.promo && !m.ep);
}
const chessThreat = ch => {
  // мат в один ход, если бы соперник пропустил свой
  if (ch.inCheck()) return false;
  const f = ch.fen().split(' ');
  f[1] = f[1] === 'w' ? 'b' : 'w';
  f[3] = '-';
  try {
    const c = new Chess(f.join(' '));
    return c.moves().some(s => s.endsWith('#'));
  } catch {
    return false;
  }
};
// Ход chess.js: описание по позиции до хода. prev — предыдущий ход
function tellC(fen, mv, prev, set, raw, hush) {
  VSEED = seedOf(fen.split(' ', 2).join('') + (mv.from || mv) + (mv.to || ''));
  const c = new Chess(fen),
    a = posC(new Chess(fen)),
    n = c.moves().length,
    ic = c.inCheck(),
    m = c.move(mv),
    z = posC(c),
    men = Object.values(z.m).filter(x => 'nbrq'.includes(x[1])).length;
  return describe(
    a,
    z,
    {
      from: m.from,
      to: m.to,
      piece: m.piece,
      color: m.color,
      captured: m.captured,
      promo: m.promotion,
      castle: m.san.startsWith('O-O-O') ? 'q' : m.san.startsWith('O-O') ? 'k' : '',
      check: c.inCheck(),
      mate: c.isCheckmate(),
      only: n === 1,
      hush,
      threat: chessThreat(c),
      prevTo: prev && prev.captured ? prev.to : null,
      ep: m.isEnPassant && m.isEnPassant(),
      n: 2 * +fen.split(' ')[5] + (m.color === 'b' ? 1 : 0),
      dev: +fen.split(' ')[5] < 16,
      end: men <= 6,
      raw,
      aims: aimsC(
        a,
        z,
        {
          from: m.from,
          to: m.to,
          piece: m.piece,
          color: m.color,
          captured: m.captured,
          castle: m.san.startsWith('O-O'),
          inChk: ic,
          prevTo: prev && prev.captured ? prev.to : null
        },
        c.fen().split(' ')[2]
      )
    },
    set
  );
}
// Ход по старинным правилам: x — код хода, p — позиция до него
function tellV(p, x, prev, set, n = 0) {
  VSEED = seedOf(p.b.join('') + x);
  const a = posV(p),
    q = p.copy(),
    i = x >> 7,
    g = x & 127,
    t = p.t,
    was = p.b[i] * t,
    cap = p.b[g];
  const only = p.legal().length === 1;
  q.make(x);
  const z = posV(q),
    chk = q.check(),
    mate = !q.legal().length && chk,
    now = q.b[g] * t;
  let threat = false;
  if (!chk) {
    const w = q.copy();
    w.t = t;
    threat = w.legal().some(y => {
      const u = w.copy();
      u.make(y);
      return u.check() && !u.legal().length;
    });
  }
  return describe(
    a,
    z,
    {
      from: p.sq(i),
      to: p.sq(g),
      piece: VT[was],
      color: t > 0 ? 'w' : 'b',
      captured: cap ? VT[Math.abs(cap)] : null,
      promo: now !== was ? VT[now] : null,
      check: chk,
      mate,
      only,
      threat,
      prevTo: prev,
      n,
      dev: n < 30,
      long: was === 1 && Math.abs(((i / p.V.c) | 0) - ((g / p.V.c) | 0)) === 2,
      end: q.men(1) + q.men(-1) < 8
    },
    set
  );
}

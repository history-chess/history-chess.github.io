// Зачем сделан ход. Смысл ходов сорока дебютов написан вручную (T.why.n), остальные цели считаются по самой позиции (T.why.g).
const nx = s => s.replace(/\[([^\]]+)\]/g, (_, m) => nt(m)); // [Nf3] в тексте → запись на языке посетителя
// Ходы, которые повторяются в разных порядках: номер → номер, где уже есть объяснение
const STEM_SAME = {39: 31, 46: 31, 40: 32, 47: 32, 41: 33, 48: 33, 42: 34, 43: 35};
const Stem = {
  map() {
    if (this.m) return this.m;
    const M = (this.m = new Map()),
      no = [];
    let i = 0,
      k = 0;
    for (const o of OBOOK) {
      const c = new Chess();
      for (const s of o[3].split(' ')) {
        const q = c.fen().split(' ').slice(0, 3).join(' ') + '|' + s;
        if (!M.has(q)) {
          no[i] = i in STEM_SAME ? no[STEM_SAME[i]] : k++;
          M.set(q, no[i++]);
        }
        c.move(s);
      }
    }
    return M;
  },
  no(fen, san) {
    const n = this.map().get(fen.split(' ').slice(0, 3).join(' ') + '|' + san.replace(/[+#]/g, ''));
    return n == null ? -1 : n;
  },
  text(fen, san) {
    const n = this.no(fen, san);
    return n < 0 ? '' : nx(T.why.n[n]);
  }
};

// Цели хода: [ключ, поле, фраза]. a — до хода, z — после, m — ход, cr — права на рокировку после хода
function aimsC(a, z, m, cr) {
  const W = T.why.g,
    N = T.mvd.n.c,
    me = m.color,
    foe = me === 'w' ? 'b' : 'w',
    up = me === 'w' ? 1 : -1,
    o = [],
    add = (k, s, x) => o.push([k, s, x]);
  const F = s => s.charCodeAt(0) - 97,
    R = s => +s[1],
    rel = s => (me === 'w' ? R(s) : 9 - R(s)),
    sq = (f, r) => (f >= 0 && f < 8 && r > 0 && r < 9 ? FILES[f] + r : null);
  const is = (P, s, c, t) => !!s && P.m[s] && P.m[s][0] === c && (!t || P.m[s][1] === t),
    hit = (P, s, c) => P.atk(s, c),
    to = m.to,
    from = m.from,
    p = m.piece,
    home = me === 'w' ? 1 : 8;
  const now = s => hit(z, s, me).includes(to),
    was = s => hit(a, s, me).includes(from),
    own = Object.keys(z.m).filter(s => z.m[s][0] === me),
    his = Object.keys(z.m).filter(s => z.m[s][0] === foe);
  if (m.castle) return [['castle', to, W.castle]];
  if (m.inChk) {
    add('chk', to, p === 'k' ? W.esc : m.captured ? W.capt : W.block);
    return o;
  }
  const diag = [sq(F(to) - 1, R(to) + up), sq(F(to) + 1, R(to) + up)].filter(Boolean);
  // пешка соперника в центре: какие поля готовит и что держит наш ход
  const pushes = () => {
    for (const s of own) {
      if (z.m[s][1] !== 'p' || s === to) continue;
      const s1 = sq(F(s), R(s) + up);
      if (!s1 || z.m[s1]) continue;
      const L = [s1];
      if (rel(s) === 2) {
        const s2 = sq(F(s), R(s) + 2 * up);
        if (s2 && !z.m[s2]) L.push(s2);
      }
      for (const t of L)
        if (/^[c-f][45]$/.test(t) && rel(t) >= 4 && now(t) && !was(t)) {
          const h = hit(z, t, foe).length,
            b = hit(a, t, me).length;
          if (h && b <= h && hit(z, t, me).length >= h - (p === 'p' ? 1 : 0)) {
            add('prep', t, W.prep(t));
            return;
          }
        }
    }
  };
  const holds = () => {
    for (const s of own)
      if (s !== to && z.m[s][1] === 'p' && /^[c-f][45]$/.test(s) && now(s) && !was(s) && hit(z, s, foe).length) {
        add('hold', s, W.hold(s));
        return;
      }
    for (const s of own)
      if (
        s !== to &&
        'nbrq'.includes(z.m[s][1]) &&
        now(s) &&
        !was(s) &&
        hit(z, s, foe).length &&
        hit(z, s, foe).length >= hit(a, s, me).length &&
        hit(a, s, me).length
      ) {
        add('more', s, W.more(N[z.m[s][1]], s));
        return;
      }
  };
  if (p === 'p') {
    if (m.captured) {
      if (m.prevTo === to && Math.abs(F(to) - 3.5) < Math.abs(F(from) - 3.5) && rel(to) <= 5) add('tocen', to, W.tocen);
    } else {
      for (const s of diag)
        if (is(z, s, foe) && 'nbrq'.includes(z.m[s][1])) {
          add('kick', s, W.kick(N[z.m[s][1]], s));
          break;
        }
      for (const s of diag)
        if (is(z, s, foe, 'p') && /^[de]/.test(s)) {
          add('under', s, W.under(s));
          break;
        }
      if ((from[0] === 'b' || from[0] === 'g') && rel(from) === 2 && rel(to) === 3) {
        const g = from,
          h = (from[0] === 'b' ? 'c' : 'f') + home;
        if (is(z, h, me, 'b') && !z.m[g]) add('fian', g, W.fian(g));
      }
      if (CEN.includes(to) && !o.length) {
        const L = diag.filter(s => !is(z, s, me));
        if (L.length === 2) add('cen', to, W.cen(L.sort().join(T.mvd.and)));
      }
      pushes();
      if (rel(to) <= 4)
        for (const s of diag) {
          if (z.m[s] || hit(a, s, me).some(x => a.m[x][1] === 'p')) continue;
          const q = hit(z, s, foe).find(x => 'bn'.includes(z.m[x][1]));
          if (q && rel(s) <= 4) {
            add('deny', s, W.deny(N[z.m[q][1]], s));
            break;
          }
        }
      holds();
      const free = !his.some(
        s => z.m[s][1] === 'p' && Math.abs(F(s) - F(to)) < 2 && (me === 'w' ? R(s) > R(to) : R(s) < R(to))
      );
      if (free && rel(to) >= 4 && rel(to) < 8) add('passed', to, W.passed);
      else if (rel(to) === 5 && !o.length) add('space', to, W.space);
    }
    return o;
  }
  if (m.captured && m.prevTo !== to && 'nb'.includes(m.captured)) {
    const w = his.find(
      s => z.m[s][1] !== 'k' && hit(a, s, foe).includes(to) && hit(z, s, me).length > hit(z, s, foe).length
    );
    if (w) add('rem', w, W.rem(w));
  }
  if ('nbq'.includes(p) && !m.captured) {
    const f7 = 'f' + (me === 'w' ? 7 : 2),
      k = me === 'w' ? 'e8' : 'e1';
    if (is(z, f7, foe, 'p') && is(z, k, foe, 'k') && now(f7) && !was(f7) && hit(z, f7, foe).length === 1)
      add('f7', f7, W.f7(f7));
    if (p !== 'q')
      for (const x of his) {
        const t = z.m[x][1];
        if (!'nb'.includes(t) || !now(x) || was(x)) continue;
        const w = his.find(s => s !== x && z.m[s][1] !== 'k' && hit(z, s, foe).includes(x) && hit(z, s, me).length);
        if (w) {
          add('press', x, W.press(N[t], x, w));
          break;
        }
      }
  }
  if (p === 'b') {
    if (!m.captured && ((me === 'w' && (to === 'g2' || to === 'b2')) || (me === 'b' && (to === 'g7' || to === 'b7'))))
      add('long', to, W.long);
    if (
      m.captured === 'n' &&
      his.some(s => z.m[s][1] === 'p' && s[0] === to[0] && s !== to) &&
      hit(z, to, foe).some(s => z.m[s][1] === 'p')
    )
      add('dbl', to, W.dbl);
  }
  if (
    p === 'n' &&
    rel(to) >= 5 &&
    rel(to) <= 6 &&
    hit(z, to, me).some(s => z.m[s][1] === 'p') &&
    !his.some(s => z.m[s][1] === 'p' && Math.abs(F(s) - F(to)) === 1 && (me === 'w' ? R(s) > R(to) : R(s) < R(to)))
  )
    add('outpost', to, W.outpost);
  if (p === 'r' && !m.captured && from[0] !== to[0]) {
    let s = to;
    while ((s = sq(F(s), R(s) + up))) {
      if (z.m[s]) {
        if (is(z, s, me, 'p') && rel(s) >= 3) add('back', s, W.back(s));
        break;
      }
    }
  }
  if (p === 'b' && !m.captured && rel(to) < rel(from) && rel(to) > 1) add('stay', to, W.stay);
  if (p === 'r' && !m.captured && from[0] !== to[0]) {
    const f = to[0],
      P = c => (c === me ? own : his).some(s => z.m[s][1] === 'p' && s[0] === f),
      v = his.find(s => s[0] === f && 'qk'.includes(z.m[s][1]));
    if (!P(me) && P(foe)) add('semi', to, W.semi(f));
    else if (v && (P(me) || P(foe))) add('face', v, W.face(N[z.m[v][1]], f));
  }
  if ('nbqr'.includes(p) && !m.captured) {
    pushes();
    if (o.length < 2) holds();
    if (o.length < 2)
      for (const s of his) {
        const t = z.m[s][1],
          same = 'nb'.includes(p) ? 'nb'.includes(t) : t === p;
        if (same && now(s) && !was(s) && hit(z, s, foe).length) {
          add('swap', s, W.swap(N[t], s));
          break;
        }
      }
  }
  if ((p === 'q' || p === 'b' || p === 'n') && R(from) === home && R(to) !== home && cr) {
    const K = cr.includes(me === 'w' ? 'K' : 'k'),
      Q = cr.includes(me === 'w' ? 'Q' : 'q'),
      e = (P, L) => L.every(f => !P.m[f + home]);
    if (K && e(z, ['f', 'g']) && !e(a, ['f', 'g'])) add('ready', to, W.ready(true));
    else if (Q && e(z, ['b', 'c', 'd']) && !e(a, ['b', 'c', 'd'])) add('ready', to, W.ready(false));
  }
  if (p === 'q' && R(from) === home && R(to) !== home) {
    const L = own
      .filter(s => z.m[s][1] === 'r' && R(s) === home)
      .map(F)
      .sort((x, y) => x - y);
    if (L.length === 2 && L[1] - L[0] > 1) {
      let ok = true;
      for (let f = L[0] + 1; f < L[1]; f++) if (z.m[FILES[f] + home]) ok = false;
      if (ok) add('conn', to, W.conn);
    }
  }
  const seen = new Set();
  return o.filter(x => {
    const k = 'hold back prep'.includes(x[0]) ? x[1] : x[0] + x[1];
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

// Одно-два предложения о смысле хода
function whyC(fen, mv, prev = null) {
  const c = new Chess(fen),
    m = c.move(mv),
    n = Stem.text(fen, m.san);
  if (n) return n;
  return (
    tellC(fen, mv, prev, 'c', true) ||
    (m.piece !== 'p' && m.piece !== 'k' && m.from[1] !== (m.color === 'w' ? '1' : '8')
      ? T.why.g.gen2
      : T.why.g.gen[m.piece])
  );
}
const whyP = (fen, mv, prev) => {
  try {
    const t = whyC(fen, mv, prev);
    return t ? `<p class="wy">${t}</p>` : '';
  } catch {
    return '';
  }
};
// Чем плох ход: fen — позиция после него, l — лучший ответ соперника
function badWhy(fen, l) {
  const c = consequence(fen, l),
    a = sanOf(fen, l.pv[0]);
  return c.mate ? T.t.wMate(c.mate, a) : c.gain > 0 && gainText(c) ? T.t.wLose(a, gainText(c)) : '';
}

// Разбор варианта по ходам: каждый ход — кнопка, доска показывает позицию
const matW = ch =>
  [...ch.fen().split(' ')[0]].reduce(
    (n, x) => n + (/[a-z]/i.test(x) ? VAL[x.toLowerCase()] * (x < 'a' ? 1 : -1) : 0),
    0
  );
function lineTalk(fen, moves, me, prev0 = null, deep = false) {
  // me — чьи ходы объясняются как «ваши»
  const ch = new Chess(fen),
    o = [];
  let pv = prev0;
  moves.forEach((u, i) => {
    const f = ch.fen(),
      mine = ch.turn() === me,
      b0 = matW(ch),
      nm = f.split(' ')[5] + (ch.turn() === 'w' ? '. ' : '… ');
    let m;
    try {
      m = ch.move(typeof u === 'string' && /^[a-h][1-8][a-h][1-8]/.test(u) ? uci(u) : u);
    } catch {
      return;
    }
    let t = deep && mine ? rightWhy(f, uci(m.lan), pv) : tellC(f, uci(m.lan), pv, 'c', false, !mine);
    if (mine && moves[i + 1] && moves[i + 2] && !ch.isCheckmate()) {
      // жертва: фигуру берут, а следом решающий ход
      const d = new Chess(ch.fen());
      let r;
      try {
        r = d.move(uci(moves[i + 1]));
      } catch {}
      if (
        r &&
        r.captured &&
        r.to === m.to &&
        VAL[m.piece] - (m.captured ? VAL[m.captured] : 0) >= 2 &&
        VAL[m.promotion || m.piece] >= 3
      ) {
        let q = null;
        try {
          q = d.move(uci(moves[i + 2]));
        } catch {}
        if (q && q.to !== m.to && !(q.captured && VAL[q.captured] === VAL[m.piece])) t += ' ' + T.why.sac(nt(q.san));
      }
    }
    o.push({
      fen: ch.fen(),
      n: nm,
      san: nt(m.san),
      t,
      mine,
      from: m.from,
      to: m.to,
      chk: ch.inCheck(),
      d: (matW(ch) - b0) * (me === 'w' ? 1 : -1),
      lan: m.lan,
      c: m.captured,
      p: m.promotion
    });
    pv = m;
  });
  return o;
}
function stepList(el, b, fen, L, {open = false, head = ''} = {}) {
  el.innerHTML = `${head}<ol class="steps">${L.map((x, i) => `<li><button type="button" data-i="${i}" aria-pressed="false" class="${x.mine ? '' : 'op'}"><b>${x.n}${x.san}</b><span>${x.t}${x.x ? `<em class="alt"><b>${x.x[0]}</b> ${x.x[1]}</em>` : ''}</span></button></li>`).join('')}</ol>`;
  const go = i => {
    const x = L[i];
    $$('[data-i]', el).forEach(q => q.setAttribute('aria-pressed', +q.dataset.i === i));
    b.movable = '';
    b.onTap = () => {};
    b.mark();
    b.set(x.fen, {last: [x.from, x.to], check: x.chk});
    if (innerWidth < 900) b.el.scrollIntoView({block: 'nearest', behavior: 'smooth'});
  };
  $$('[data-i]', el).forEach(q => (q.onclick = () => go(+q.dataset.i)));
  if (open && L.length) go(open === true ? 0 : open);
}

// Самая ценная фигура, взятая «вашими» ходами
const topOf = L =>
  L.filter(x => x.mine && x.c)
    .map(x => x.c)
    .sort((a, b) => VAL[b] - VAL[a])[0] || '';

// Задачи: главная тема, подсказка словами, разбор решения
const TIPS = 'vwOiefghklmnopqrtjusNzxyBCADEFGHIdcbaJKL';
const mainTheme = t => [...TIPS].find(c => t.includes(c) && T.why.tip[c]) || 'K';
function solTalk(row, notes = {}) {
  const c = new Chess(row.fen);
  const first = c.move(uci(row.moves[0]));
  const me = c.turn(),
    L = lineTalk(c.fen(), row.moves.slice(1), me, first, true);
  L.forEach((x, i) => {
    const n = notes[i + 1];
    if (n) {
      if (n.mt) x.t = x.t.replace(T.co.any, '').trim();
      if (n.o) x.t += T.co.sp + n.o;
      x.x = n.w;
    }
  });
  const e = L[L.length - 1];
  let r = '';
  if (e) {
    const d = new Chess(e.fen);
    if (d.isCheckmate()) r = T.why.resM;
    else {
      const g = L.reduce((s, x) => s + x.d, 0) - (first.captured ? VAL[first.captured] : 0),
        q = {gain: g, top: topOf(L), pr: L.some(x => x.mine && x.p)};
      r =
        row.themes.includes('u') && g < 2
          ? T.why.resD
          : g >= 1 && gainText(q)
            ? T.why.res(gainText(q))
            : g === 0 && first.captured
              ? T.co.resB
              : '';
    }
  }
  return {fen: c.fen(), L, r};
}

// Король и пешка против короля: словами, почему выигрыш или ничья. Фразы проверены перебором всех позиций.
function kpkWhy(tn, k, b, p, win) {
  const W = T.why.kpk,
    f = x => x & 7,
    r = x => x >> 3,
    d = (x, y) => Math.max(Math.abs(f(x) - f(y)), Math.abs(r(x) - r(y))),
    fp = f(p),
    rp = r(p),
    rook = fp === 0 || fp === 7;
  if (!win) {
    if (tn && d(b, p) === 1 && d(k, p) > 1) return W.take;
    if (rook && d(b, 56 + fp) <= 1) return W.rook;
    if (!tn && f(k) === f(b) && r(b) - r(k) === 2 && !rook && Math.abs(f(k) - fp) < 2 && r(k) >= rp) return W.oppd;
    return '';
  }
  const left = 7 - rp - (rp === 1 ? 1 : 0),
    q = 56 + fp,
    ahead = f(k) === fp && r(k) > rp;
  if (!ahead && d(b, q) - (tn ? 1 : 0) > left) return W.sq;
  if (!rook) {
    const t = rp + 1,
      key = t <= 4 ? [rp + 2] : t === 5 ? [rp + 1, rp + 2] : [rp + 1];
    if (Math.abs(f(k) - fp) < 2 && key.includes(r(k))) return W.key;
    if (tn && f(k) === f(b) && r(b) - r(k) === 2 && Math.abs(f(k) - fp) < 2 && r(k) >= rp) return W.opp;
  }
  return '';
}

// Разбор каждого хода в задаче: почему он верен, почему не подходит, какие есть варианты.
// Всё считается по самой позиции: доска, ответы соперника и движок. Фразы лежат в T.co.
const attk = (P, s, c) => P.atk(s, c);
// Взятия без перебора всех ходов: сначала кто на кого напал, потом проверка ходов этих фигур
function capsOf(d) {
  const t = d.turn(),
    S = new Map();
  d.board().forEach(r =>
    r.forEach(x => {
      if (x && x.color !== t && x.type !== 'k') for (const p of d.attackers(x.square, t)) S.set(p, 1);
    })
  );
  const out = [];
  for (const p of S.keys()) for (const m of d.moves({square: p, verbose: true})) if (m.captured) out.push(m);
  return out;
}
// Размен на одном поле глазами того, кто берёт
function seeC(ch, m) {
  let g = (m.captured ? VAL[m.captured] : 0) + (m.promotion ? VAL[m.promotion] - 1 : 0);
  const c = new Chess(ch.fen());
  c.move(m);
  const L = c.moves({verbose: true}).filter(x => x.to === m.to && x.captured);
  if (!L.length) return g;
  L.sort((x, y) => (VAL[x.piece] || 50) - (VAL[y.piece] || 50));
  return g - Math.max(0, seeC(c, L[0]));
}
// Почему это мат: кто даёт шах, кто держит поля вокруг, что занято своими, почему нельзя взять или закрыться
function mateWhy(ch, to) {
  const C = T.co,
    N = T.mvd.n.c,
    m = posC(ch).m,
    t = ch.turn(),
    me = t === 'w' ? 'b' : 'w',
    k = Object.keys(m).find(s => m[s][0] === t && m[s][1] === 'k');
  const chk = ch.attackers(k, me),
    n = new Chess(ch.fen());
  n.remove(k);
  const own = [],
    free = [];
  for (const x of [-1, 0, 1])
    for (const y of [-1, 0, 1]) {
      if (!x && !y) continue;
      const s = String.fromCharCode(k.charCodeAt(0) + x) + (+k[1] + y);
      if (!/^[a-h][1-8]$/.test(s)) continue;
      m[s] && m[s][0] === t ? own.push(s) : free.push(s);
    }
  const o = chk.length > 1 ? [C.m2] : chk[0] === to ? [] : [C.m1(N[m[chk[0]][1]], chk[0])];
  let left = free.filter(s => s !== chk[0] || chk.length > 1),
    by = s => n.attackers(s, me),
    g = [];
  while (left.length && g.length < 6) {
    const cnt = {};
    for (const s of left) for (const p of by(s)) (cnt[p] = cnt[p] || []).push(s);
    const p = Object.keys(cnt).sort((x, y) => cnt[y].length - cnt[x].length || (x === chk[0] ? -1 : 0))[0];
    if (!p) break;
    g.push([p, cnt[p]]);
    left = left.filter(s => !cnt[p].includes(s));
  }
  for (const [p, L] of g) o.push(C.hold(N[m[p][1]], p, L.sort()));
  if (own.length) o.push(C.own(own.sort()));
  if (chk.length === 1) {
    const s = chk[0],
      near = Math.max(Math.abs(s.charCodeAt(0) - k.charCodeAt(0)), Math.abs(s[1] - k[1])) === 1,
      pr = n.attackers(s, me)[0];
    o.push(near && pr ? C.guard(N[m[pr][1]], pr) : C.noway);
  }
  return o.join(T.co.sp);
}
// Что даёт верный ход: ответы соперника, безопасность взятия, двойной удар
function rightWhy(fen, mv, prev = null) {
  const C = T.co,
    N = T.mvd.n.c,
    c = new Chess(fen),
    m = c.move(mv),
    me = m.color,
    foe = me === 'w' ? 'b' : 'w';
  const base = tellC(fen, mv, prev, 'c');
  if (c.isCheckmate()) return base + C.sp + mateWhy(c, m.to);
  const o = [],
    R = c.moves({verbose: true}),
    z = posC(c),
    chk = c.inCheck();
  if (chk) {
    if (R.length === 1) {
      if (!base.includes(T.mvd.only)) o.push(C.r1(nt(R[0].san)));
    } else if (R.length < 4) o.push(C.rn(R.length, R.map(x => nt(x.san)).join(', ')));
  }
  // цель, которую не спасти ни одним ответом
  let tgt = null,
    tk = '',
    dq = '';
  const t0 = performance.now();
  if (R.length && R.length < 45) {
    let all = true,
      kind = null;
    for (const r of R) {
      if (performance.now() - t0 > 150) {
        all = false;
        break;
      }
      const d = new Chess(c.fen());
      d.move(r.lan);
      const lost = r.captured ? VAL[r.captured] : 0;
      const w = capsOf(d)
        .filter(x => x.captured !== 'p' && VAL[x.captured] - lost >= 2)
        .map(x => [seeC(d, x) - lost, x])
        .filter(x => x[0] >= 2)
        .sort((x, y) => y[0] - x[0])
        .slice(0, 3)
        .find(([, x]) => {
          const e = new Chess(d.fen());
          e.move(x.lan);
          if (e.isCheckmate()) return true;
          return VAL[x.captured] - lost - capsOf(e).reduce((s, y) => Math.max(s, seeC(e, y)), 0) >= 2;
        });
      if (w) kind = kind === null || kind === w[1].to ? w[1].to : '';
      else if (!d.moves().some(x => x.endsWith('#'))) {
        all = false;
        break;
      }
    }
    if (all) tk = kind || '';
    if (all) tgt = kind && z.m[kind] && z.m[kind][0] === foe ? C.anyT(N[z.m[kind][1]], kind) : C.any;
  }
  rightWhy.won = !!tgt;
  // шах и нападение одной фигурой
  if (chk && !(tgt && tgt === C.any)) {
    const kq = Object.keys(z.m).find(s => z.m[s][0] === foe && z.m[s][1] === 'k');
    if (attk(z, kq, me).includes(m.to)) {
      const q = Object.keys(z.m)
        .filter(
          s =>
            z.m[s][0] === foe &&
            !'kp'.includes(z.m[s][1]) &&
            attk(z, s, me).includes(m.to) &&
            (VAL[z.m[s][1]] > VAL[m.piece] || !attk(z, s, foe).length)
        )
        .sort((x, y) => VAL[z.m[y][1]] - VAL[z.m[x][1]])[0];
      if (q) {
        dq = q;
        o.push(C.dbl(N[z.m[q][1]], q));
      }
    }
  }
  if (tgt && !(dq && dq === tk)) o.push(tgt);
  if (m.captured && o.length < 2) {
    const A = attk(z, m.to, foe),
      L = R.filter(x => x.to === m.to && x.captured);
    if (!A.length) o.push(C.free);
    else if (!L.length) {
      const kq = Object.keys(z.m).find(s => z.m[s][0] === foe && z.m[s][1] === 'k'),
        x = A.find(s => z.m[s][1] !== 'k'),
        other = chk && attk(z, kq, me).some(s => s !== m.to);
      o.push(x ? (other ? C.busyK : C.pin(N[z.m[x][1]], x)) : C.kingNo);
    } else if (VAL[m.captured] - VAL[m.piece] >= 2) o.push(C.prof);
  }
  if (chk && !o.length) o.push(C.tempo);
  return [base, ...o.slice(0, 2)].join(C.sp);
}
// Что даёт ход дальше: мат, материал, единственность. r — поиск по позиции до хода
function outcome(fen, u, r, won, alt) {
  const C = T.co,
    b = r.lines.find(l => l.pv[0] === u),
    x = r.lines.find(l => l.pv[0] !== u),
    o = [];
  if (!b) return '';
  const m = new Chess(fen).move(uci(u)),
    sb = Engine.score(b),
    sx = x ? Engine.score(x) : null;
  if (b.mate > 1) o.push(C.mateN(b.mate - 1));
  else if (b.mate == null) {
    const c = consequence(fen, b),
      was = m.captured ? VAL[m.captured] : 0;
    if (!won && c.gain > 0 && c.gain > was && gainText(c) && sb > 0) o.push(C.line(gainText(c)));
  }
  if (x && b.mate == null) {
    if (sb >= 150 && sx < 60) {
      if (!alt) o.push(C.onlyW);
    } else if (sb > -90 && sx < -170) o.push(C.onlyH);
  }
  return o.join(C.sp);
}
// Чем плох ход: fen — до него, l — лучший ответ соперника (после хода), sol — верный ход
function wrongWhy(fen, mv, l, sol, row) {
  VSEED = seedOf(fen.split(' ', 2).join('') + (mv.from || mv) + (mv.to || ''));
  const C = T.co,
    N = T.mvd.n.c,
    c0 = new Chess(fen),
    a = posC(c0),
    c = new Chess(fen),
    m = c.move(mv),
    z = posC(c),
    me = m.color,
    foe = me === 'w' ? 'b' : 'w';
  if (c.isStalemate()) return {t: C.stale, ar: null};
  if (!l || !l.pv || !l.pv[0]) return {t: '', ar: null};
  const f1 = c.fen(),
    r = new Chess(f1).move(uci(l.pv[0])),
    y = nt(r.san),
    ar = [r.from, r.to, 'r'],
    out = (...x) => ({t: x.filter(Boolean).join(C.sp), ar}),
    s = Engine.score(l);
  const flip = () => {
      const f = fen.split(' ');
      f[1] = foe;
      f[3] = '-';
      try {
        const d = new Chess(f.join(' '));
        return d.inCheck() ? null : d;
      } catch {
        return null;
      }
    },
    had = san => {
      const d = flip();
      if (!d) return false;
      try {
        const x = d.move({from: r.from, to: r.to, promotion: r.promotion});
        return san === '#' ? d.isCheckmate() : !!x.captured;
      } catch {
        return false;
      }
    };
  const guarded = q => attk(a, q, me).includes(m.from) && !attk(z, q, me).includes(m.to),
    btw = (p, q, x) => {
      const dx = q.charCodeAt(0) - p.charCodeAt(0),
        dy = q[1] - p[1],
        n = Math.max(Math.abs(dx), Math.abs(dy));
      if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return false;
      for (let i = 1; i < n; i++)
        if (String.fromCharCode(p.charCodeAt(0) + (dx / n) * i) + (+p[1] + (dy / n) * i) === x) return true;
      return false;
    };
  // мат в ответ
  if (l.mate != null && l.mate > 0) {
    let w = '';
    if (l.mate === 1) {
      w = had('#') ? C.ignM : guarded(r.to) ? C.left(r.to) : btw(r.from, r.to, m.from) ? C.opened : '';
    }
    return out(T.t.wMate(l.mate, y), w);
  }
  const con = consequence(f1, l),
    g = gainText(con),
    esc = () => (r.piece === 'k' && !r.captured ? C.run(r.to) : r.captured ? C.take(y) : C.cover(y));
  if (-s >= 200) return c.inCheck() ? out(esc(), C.still) : out(C.good, why2());
  // нашу фигуру берут
  if (r.captured && r.to === m.to) {
    const net = VAL[m.piece] - (m.captured ? VAL[m.captured] : 0),
      back = new Chess(f1);
    back.move(r);
    const re = back.moves({verbose: true}).filter(x => x.to === r.to && x.captured);
    if (net - (re.length ? VAL[r.piece] || 0 : 0) >= 1) return out(C.hang(y, N[m.piece]), re.length ? C.cheap : C.unp);
    if (con.gain <= 0 && s < 150) return out(C.trade(y));
  }
  if (r.captured && con.gain > 0 && r.to !== m.to) {
    const Q = N[r.captured],
      q = r.to,
      ep = !z.m[q];
    if (!ep && con.gain - VAL[r.captured] < 2) {
      if (guarded(q) && !attk(z, q, me).length) return out(C.leftP(Q, q, y));
      if (had('x') && seeC(new Chess(f1), r) >= 1) return out(C.ignP(Q, q, y));
    }
  }
  if (con.gain > 0 && g) return out(T.t.wLose(y, g));
  if (c.inCheck()) return out(esc());
  return out(why2() || (s > 150 ? T.t.wWorse(y) : T.why.weak(y)), missed());
  // что упущено: итог верного решения
  function missed() {
    if (!row) return '';
    const d = new Chess(fen);
    let g = -((row.i === 1 && row.v) || 0),
      n = 0,
      pr = 0,
      top = '';
    for (const u of row.moves.slice(row.i)) {
      let x;
      try {
        x = d.move(uci(u));
      } catch {
        return '';
      }
      const k = x.color === me ? 1 : -1;
      n += k > 0;
      if (k > 0 && x.promotion) pr = 1;
      if (k > 0 && x.captured && (!top || VAL[x.captured] > VAL[top])) top = x.captured;
      g += k * ((x.captured ? VAL[x.captured] : 0) + (x.promotion ? VAL[x.promotion] - 1 : 0));
    }
    return d.isCheckmate()
      ? T.t.wMissM(n)
      : pr && g >= 5
        ? C.missQ
        : g >= 1 && gainText({gain: g, top, pr})
          ? T.t.wMissG(gainText({gain: g, top, pr}))
          : '';
  }
  // соперник успевает спасти то, на что нацелено решение
  function why2() {
    if (!row) return '';
    const T0 = new Set();
    const d = new Chess(fen);
    for (const u of row.moves.slice(row.i)) {
      try {
        const x = d.move(uci(u));
        if (x.color === me && x.captured && z.m[x.to] && z.m[x.to][0] === foe) T0.add(x.to);
      } catch {
        break;
      }
    }
    if (T0.has(r.from) && r.piece !== 'k') return (r.captured ? C.fleeX : C.flee)(N[r.piece], r.from, y);
    const e = new Chess(f1);
    e.move(r);
    const w = posC(e);
    for (const q of T0)
      if (w.m[q] && attk(w, q, foe).includes(r.to) && !attk(z, q, foe).includes(r.from))
        return C.prot(N[w.m[q][1]], q, y);
    return '';
  }
}
// Куда смотреть: намёк на верный ход без самого хода
function lookAt(fen, m, sol) {
  const C = T.co,
    x = new Chess(fen).move(uci(sol));
  if (x.from === m.from) return x.to === m.to ? C.promo : C.same;
  if (x.to === m.to) return C.sameTo;
  return /[+#]/.test(x.san) ? C.dChk : x.captured ? C.dCap : x.promotion ? C.dPro : C.dQ;
}

// «Фигура под боем» не повторяем: об этом говорит разбор
const noRisk = t => t.replace(T.mvd.offerX, '').replace(T.mvd.offer, '').trim();

// Куда идёт король в окончании
function kingAim(z, m) {
  const C = T.co,
    me = m.color,
    foe = me === 'w' ? 'b' : 'w',
    D = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1])),
    S = Object.keys(z.m),
    k = S.find(s => z.m[s][0] === foe && z.m[s][1] === 'k'),
    bare = S.every(s => 'kp'.includes(z.m[s][1])),
    up = me === 'w' ? 1 : -1;
  if (k && bare && D(k, m.to) === 2 && (k[0] === m.to[0] || k[1] === m.to[1])) return C.kOpp;
  const near = (L, f) =>
      L.filter(s => D(m.to, s) < D(m.from, s) && D(m.to, s) > 1)
        .sort((a, b) => D(m.to, a) - D(m.to, b))
        .map(f)[0],
    pass = s =>
      !S.some(
        q =>
          z.m[q][0] === foe &&
          z.m[q][1] === 'p' &&
          Math.abs(q.charCodeAt(0) - s.charCodeAt(0)) < 2 &&
          (q[1] - s[1]) * up > 0
      );
  const P = c => S.filter(s => z.m[s][0] === c && z.m[s][1] === 'p');
  return (
    near(P(me).filter(pass), C.kOwn) ||
    near(P(foe), C.kTo) ||
    P(foe)
      .filter(s => s[0] === m.to[0] && (m.to[1] - s[1]) * -up > 0)
      .map(C.kFront)[0] ||
    ''
  );
}

// Ведёт одну задачу: слушает ходы ученика, пишет разбор, предлагает варианты
class Guide {
  constructor({run, b, say, tag = 'z', lead = '', after = ''}) {
    Object.assign(this, {run, b, say, tag, lead, after});
    this.notes = {};
    this.tried = new Set();
    this.good = '';
    this.dead = false;
  }
  stop() {
    this.dead = true;
    Engine.cancel(this.tag);
    Engine.cancel(this.tag + 'w');
  }
  // очередь ученика: движок заранее смотрит лучшие ходы
  turn(rep) {
    this.tried = new Set();
    const f = (this.fen = this.run.ch.fen()),
      i = (this.i = this.run.i);
    this.row = {moves: this.run.row.moves, i, v: rep && rep.captured ? VAL[rep.captured] : 0};
    const go = () => Engine.search(f, {go: 'movetime 700', mpv: 5, tag: this.tag}).catch(() => null);
    // на главной движок ждёт, пока посетитель возьмётся за доску: он весит больше всего сайта
    if (this.lazy && !Guide.hot) {
      this.pre = null;
      const on = () => {
        Guide.hot = true;
        if (!this.dead && this.fen === f && !this.pre) this.pre = go();
      };
      ['pointerdown', 'keydown'].forEach(e => this.b.el.addEventListener(e, on, {once: true}));
    } else this.pre = go();
    if (this.good) {
      this.rep = rep ? `<p class="op"><b>${T.he}: ${nt(rep.san)}.</b> ${this.reply(rep)}</p>` : '';
      this.say(`${this.good}${this.rep}<p><b>${T.co.your}</b> ${T.co.go}</p>`, 'ok');
    } else this.say(this.lead, '');
  }
  reply(m) {
    try {
      const f = m.before || null;
      return f ? noRisk(tellC(f, uci(m.lan), null, 'c', true, true)) : '';
    } catch {
      return '';
    }
  }
  // верный ход
  right(m, fen) {
    let t = rightWhy(fen, uci(m.lan));
    const i = this.i,
      u = m.lan,
      won = rightWhy.won,
      card = (o, w) =>
        `<div class="gd" data-g="${i}"><p><b>${T.co.yes(nt(m.san))}</b> ${[t, o].filter(Boolean).join(T.co.sp)}</p>${w ? `<p class="wy"><b>${w[0]}</b> ${w[1]}</p>` : ''}</div>`,
      pre = this.pre;
    this.good = card();
    const g0 = this.good;
    Engine.cancel(this.tag);
    if (pre)
      pre.then(r => {
        if (this.dead || !r) return;
        const w = this.other(fen, u, r),
          o = m.san.endsWith('#') ? '' : outcome(fen, u, r, won, w);
        if (!w && !o) return;
        const mt = (r.lines.find(l => l.pv[0] === u) || {}).mate > 1;
        this.notes[i] = {o, w, mt};
        if (mt) t = t.replace(T.co.any, '').trim();
        const h = card(o, w);
        if (this.good === g0) this.good = h;
        const e = this.box && this.box(),
          d = e && e.querySelector(`[data-g="${i}"]`);
        if (d) d.outerHTML = h;
      });
  }
  // чем хуже ближайший другой ход
  other(fen, u, r) {
    const L = r.lines,
      b = L.find(l => l.pv[0] === u),
      x = L.find(l => l.pv[0] !== u);
    if (!x || x.pv.length < 2) return null;
    const W = l => Engine.win(Engine.score(l));
    if (b && W(b) - W(x) < 9 && !(b.mate > 0 && !(x.mate > 0))) return null;
    const q = wrongWhy(
      fen,
      uci(x.pv[0]),
      {
        pv: x.pv.slice(1),
        mate: x.mate == null ? null : x.mate < 0 ? -x.mate : -(x.mate - 1) || -1,
        cp: x.cp == null ? null : -x.cp
      },
      u,
      this.row
    );
    return q.t ? [T.why.not(sanOf(fen, x.pv[0])), q.t] : null;
  }
  // неверный ход: доска ждёт, пока ученик прочтёт
  async wrong(m, fen) {
    const wk = (this.wk = (this.wk || 0) + 1),
      run = this.run,
      i0 = this.i,
      old = () => this.dead || wk !== this.wk || run.i !== i0 || run.done || run.gave,
      b = this.b,
      u = m.lan,
      sol = run.row.moves[this.i];
    this.tried.add(u);
    const s = nt(m.san),
      facts = (() => {
        try {
          return noRisk(tellC(fen, uci(u), null, 'c', true));
        } catch {
          return '';
        }
      })();
    b.onTap = q => {
      this.back();
      if (b.pos[q] && b.pos[q][0] === run.me) b.pick(q);
    };
    const head = `<p><b>${T.co.no(s)}</b></p>${facts ? `<p><b>${T.co.does}</b> ${facts}</p>` : ''}`;
    this.say(`${head}<p>${T.why.busy}</p>`, 'bad');
    const x = await this.why(m, fen, sol);
    if (old()) return;
    if (x.ar && run.held) b.arrows([x.ar]);
    const V = await this.vars(fen, sol);
    if (old()) return;
    this.say(
      `${head}${x.t ? `<p><b>${T.co.fail}</b> ${x.t}</p>` : ''}<p><b>${T.co.dir}</b> ${lookAt(fen, m, sol)}</p>${this.varH(fen, V)}`,
      'bad'
    );
    this.bind();
  }
  async why(m, fen, sol) {
    const f1 = new Chess(fen);
    f1.move(uci(m.lan));
    if (f1.isStalemate()) return wrongWhy(fen, uci(m.lan), null, sol, this.row);
    Engine.cancel(this.tag);
    let r = null;
    try {
      r = await Engine.search(f1.fen(), {go: 'movetime 350', tag: this.tag + 'w'});
    } catch {}
    return r && r.lines[0] ? wrongWhy(fen, uci(m.lan), r.lines[0], sol, this.row) : {t: '', ar: null};
  }
  // три хода на выбор: верный и два правдоподобных
  async vars(fen, sol) {
    if (this.V && this.V.fen === fen) return this.V.L;
    const c = new Chess(fen),
      all = c.moves({verbose: true}),
      pre = await this.pre,
      W = l => Engine.win(Engine.score(l)),
      L = [];
    const ok = u => {
      const d = new Chess(fen);
      d.move(uci(u));
      return !d.isCheckmate();
    };
    if (pre && pre.lines.length) {
      const top = W(pre.lines[0]);
      for (const l of pre.lines)
        if (l.pv[0] !== sol && !this.tried.has(l.pv[0]) && top - W(l) > 9 && ok(l.pv[0])) L.push(l.pv[0]);
    }
    const w = all
      .filter(x => x.lan !== sol && !L.includes(x.lan) && !this.tried.has(x.lan) && ok(x.lan))
      .map(x => [
        (/\+/.test(x.san) ? 3 : 0) +
          (x.captured ? 2 : 0) +
          (x.piece !== 'p' && x.piece !== 'k' ? 1 : 0) +
          Math.random(),
        x.lan
      ])
      .sort((x, y) => y[0] - x[0])
      .map(x => x[1]);
    const P = [...L, ...w].slice(0, 2),
      R = [sol, ...P]
        .map(u => [Math.random(), u])
        .sort((x, y) => x[0] - y[0])
        .map(x => x[1]);
    this.V = {fen, L: R};
    return R;
  }
  varH(fen, L) {
    return `<p><b>${T.co.vars}</b> ${T.co.pick}</p><div class="opts vars">${L.map(u => `<button type="button" data-v="${u}"${this.tried.has(u) ? ' disabled' : ''}>${sanOf(fen, u).replace(/[+#]/g, '')}</button>`).join('')}<button type="button" class="undo" data-undo>${T.co.back}</button></div>`;
  }
  bind() {
    const e = this.box && this.box();
    if (!e) return;
    e.querySelector('[data-undo]').onclick = () => this.back();
    e.querySelectorAll('[data-v]').forEach(
      x =>
        (x.onclick = () => {
          const u = x.dataset.v;
          this.back();
          this.run.user(u.slice(0, 2), u.slice(2, 4), u[4]);
        })
    );
  }
  back() {
    this.b.onTap = null;
    this.b.arrows([]);
    this.run.back();
  }
}

// ——— Общие части для остальных заданий
// Почему позиция не мат: шаха нет, король уходит, фигуру берут, от шаха закрываются
function notMate(c) {
  const C = T.co,
    D = T.odd.k.drop.no;
  if (c.isStalemate()) return {t: C.stale, ar: null};
  if (!c.inCheck()) return {t: C.noChk, ar: null};
  const L = c.moves({verbose: true}),
    t = c.turn(),
    k = Object.keys(posC(c).m).find(s => {
      const x = c.get(s);
      return x.type === 'k' && x.color === t;
    }),
    A = c.attackers(k, t === 'w' ? 'b' : 'w'),
    r = L.find(m => m.piece === 'k' && !A.includes(m.to)) || L.find(m => m.captured) || L[0];
  return {
    t: r.piece === 'k' && !A.includes(r.to) ? D.run(r.to) : r.captured ? D.take(nt(r.san)) : D.cover(nt(r.san)),
    ar: [r.from, r.to, 'r']
  };
}
// Самый сильный шах, который всё-таки не мат. skip — ход, который выдал бы ответ
function bestTry(fen, skip) {
  const L = new Chess(fen)
    .moves({verbose: true})
    .filter(m => m.san.endsWith('+') && m.lan !== skip)
    .map(m => {
      const c = new Chess(fen);
      c.move(m.lan);
      return [c.moves().length, m, c];
    })
    .sort((a, b) => a[0] - b[0])[0];
  return L ? `${T.co.tryM(nt(L[1].san))} ${notMate(L[2]).t}` : '';
}
const vKing = (p, t) => p.b.findIndex(q => q === 6 * t);
function notMateV(p) {
  const C = T.co,
    D = T.odd.k.drop.no;
  if (!p.check()) return {t: C.noChk, ar: null};
  const L = p.legal(),
    k = vKing(p, p.t),
    m = L.find(x => x >> 7 === k && !p.b[x & 127]) || L.find(x => p.b[x & 127]) || L[0];
  if (m == null) return {t: '', ar: null};
  const x = p.mv(m),
    s = `${x.from}–${x.to}`;
  return {
    t: m >> 7 === k && !p.b[m & 127] ? D.run(x.to) : p.b[m & 127] ? D.take(s) : D.cover(s),
    ar: [x.from, x.to, 'r']
  };
}
// Из чего сложен мат по старым правилам
function mateWhyV(z, set) {
  const C = T.co,
    N = T.mvd.n[set] || T.mvd.n.c,
    t = z.t,
    k = vKing(z, t),
    nm = i => N[VT[Math.abs(z.b[i])]],
    q = z.copy();
  q.t = -t;
  const chk = [
    ...new Set(
      q
        .pseudo(1)
        .filter(m => (m & 127) === k)
        .map(m => m >> 7)
    )
  ];
  if (!chk.length) return '';
  const o = [chk.length > 1 ? C.m2 : C.m1(nm(chk[0]), z.sq(chk[0]))],
    by = {};
  for (const m of z.pseudo())
    if (m >> 7 === k && (m & 127) !== chk[0]) {
      const u = z.copy();
      u.make(m);
      for (const x of u.pseudo(1))
        if ((x & 127) === (m & 127)) (by[x >> 7] = by[x >> 7] || new Set()).add(z.sq(m & 127));
    }
  let left = new Set(Object.values(by).flatMap(x => [...x]));
  while (left.size) {
    const p = Object.keys(by).sort(
        (a, b) => [...by[b]].filter(s => left.has(s)).length - [...by[a]].filter(s => left.has(s)).length
      )[0],
      L = [...by[p]].filter(s => left.has(s)).sort();
    if (!L.length) break;
    o.push(C.hold(nm(+p), z.sq(+p), L));
    L.forEach(s => left.delete(s));
  }
  if (chk.length === 1) o.push(C.noway);
  return o.join(C.sp);
}
// Доска ждёт с неверным ходом, пока ученик не прочтёт: касание доски или кнопка возвращают позицию
function holdBack(b, el, back, ar) {
  const old = b.onTap;
  let off = false;
  b.movable = '';
  b.paint();
  b.arrows(ar ? [ar] : []);
  const go = s => {
    if (off) return;
    off = true;
    b.onTap = old;
    b.arrows([]);
    b.mark();
    const x = el && el.querySelector('[data-undo]');
    if (x) x.parentNode.remove();
    back();
    if (s && b.movable && !b.onTap && b.pos[s] && b.pos[s][0] === b.movable) b.pick(s);
  };
  b.onTap = s => go(s);
  if (el) {
    el.insertAdjacentHTML(
      'beforeend',
      `<p class="row"><button type="button" class="btn btn-line" data-undo>${T.co.back}</button></p>`
    );
    el.querySelector('[data-undo]').onclick = () => go();
  }
  return go;
}
// Чей это смысл: дебют и ход, к которым относится объяснение
function noteOf(n) {
  for (const o of OBOOK) {
    const c = new Chess();
    let i = 0;
    for (const s of o[3].split(' ')) {
      const f = c.fen(),
        x = c.move(s);
      if (Stem.no(f, s) === n) return [(i >> 1) + 1 + (i % 2 ? '… ' : '. ') + nt(x.san), T.ob.o[o[0]][0]];
      i++;
    }
  }
  return null;
}

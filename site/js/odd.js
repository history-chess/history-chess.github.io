// Особые задания: десять видов, позиции лежат в data/odd.json (собраны и проверены перебором и движком).
const ODD_K = ['rm', 'drop', 'help', 'thr', 'take', 'count', 'err', 'last', 'old', 'why'];
S.u = S.u || {};
const oddCard = {
  rm: ['r1b2rk1/pppp1ppp/8/8/8/3B4/PPP2PPP/R2QR1K1', true],
  drop: ['6k1/5ppp/8/8/8/8/5PPP/3R2K1', true],
  help: ['7k/8/6K1/8/8/8/8/R7', true],
  thr: ['r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR', false],
  take: ['rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR', true],
  count: ['4r1k1/5ppp/2n2n2/4p3/8/2N2N2/5PPP/4R1K1', true],
  err: ['r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2N2N2/PPPP1PPP/R1BQK2R', true],
  last: ['4k3/8/8/8/8/8/4N3/4R1K1', true],
  old: ['3k4/8/3K4/3B4/8/8/8/R7', true],
  why: ['rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R', true]
};
const taskTabs = k =>
  `<nav class="subs" aria-label="${T.nav[1]}">${['tasks', 'special'].map((h, i) => `<a href="#${h}"${i === k ? ' aria-current="page"' : ''}>${T.odd.tabs[i]}</a>`).join('')}</nav>`;
const isOdd = h => h === 'special' || (h.startsWith('u-') && ODD_K.includes(h.slice(2)));
const oddCards = (L = ODD_K) =>
  `<ul class="cards odd">${L.map(k => {
    const v = S.u[k],
      n = (window.ODDN || {})[k];
    return `<li><a href="#u-${k}">${diagram(...oddCard[k])}<b>${T.odd.k[k].n}</b><span>${T.odd.k[k].d}</span>${v && v.ok ? `<em>${n ? T.odd.of(v.ok, n) : v.ok}</em>` : ''}</a></li>`;
  }).join('')}</ul>`;
const Odd = {
  load() {
    return (
      this.p ||
      (this.p = fetch(ver('data/odd.json'))
        .then(r => {
          if (!r.ok) throw Error(r.status);
          return r.json();
        })
        .then(D => {
          window.ODDN = Object.fromEntries(ODD_K.map(k => [k, D[k].length]));
          return (this.D = D);
        })
        .catch(e => {
          this.p = null;
          throw e;
        }))
    );
  },
  open(root, h) {
    this.root = root;
    this.dead = {v: false};
    if (h === 'special') {
      this.mix = false;
      return this.list(root);
    }
    this.show(h.slice(2));
  },
  leave() {
    if (this.dead) this.dead.v = true;
    clearTimeout(this.tm);
    Engine.cancel('u');
  },
  list(root) {
    const draw = () => {
      root.innerHTML = `<article class="cat">${taskTabs(1)}<h1 class="big-h">${T.odd.t}</h1><p class="lede">${T.odd.l}</p><p class="row odd-mix">${btn('u-mix', T.odd.mix, 'btn-gold')}<span>${T.odd.mixL}</span></p>${oddCards(ODD_K.slice(0, 5))}${adBox('exercises')}${oddCards(ODD_K.slice(5))}</article>`;
      $('#u-mix').onclick = () => {
        this.mix = true;
        location.hash = 'u-' + rnd(ODD_K);
      };
    };
    draw();
    const dead = this.dead;
    if (!this.D)
      this.load().then(
        () => {
          if (!dead.v) {
            draw();
            fillAds(root);
          }
        },
        () => {}
      );
  },
  msg(h, c) {
    say($('#x-msg'), h, c);
  },
  tools(o) {
    $('#x-tools').innerHTML = o.map(([id, t, c]) => btn(id, t, c)).join('');
  },
  show(k) {
    this.k = k;
    const root = this.root,
      dead = this.dead;
    this.frame(root, k);
    this.msg(T.z.loading);
    this.load().then(
      () => {
        if (!dead.v) this.next();
      },
      () => {
        if (!dead.v) this.msg(T.z.fail, 'bad');
      }
    );
  },
  frame(root, k, xq = false) {
    const t = T.odd.k[k];
    root.innerHTML = playView(
      `${taskTabs(1)}<div class="bar-top"><h1>${t.n}</h1><p id="x-cnt"></p></div>`,
      `<div class="msg" id="x-msg" aria-live="polite"></div><div class="opts" id="o-o"></div><div id="o-s"></div><div class="tools" id="x-tools"></div><p class="idea">${t.d}</p><p class="crumb"><a href="#special">${T.odd.t}</a></p>`,
      'tasks'
    );
    this.b = new Board($('.bd', root), xq ? {nc: 9, nr: 10} : {});
    this.xq = xq;
    if (this.framed) {
      fillAds(root);
      Ref.add('u-' + k);
    }
    this.framed = true;
  },
  st() {
    return S.u[this.k] || (S.u[this.k] = {i: 0, n: 0, ok: 0});
  },
  cnt() {
    const s = this.st();
    $('#x-cnt').textContent = T.odd.of((s.i % this.D[this.k].length) + 1, this.D[this.k].length);
  },
  // Следующее задание вида; итог засчитывается один раз
  next() {
    clearTimeout(this.tm);
    const k = this.k,
      L = this.D[k],
      s = this.st(),
      it = L[s.i % L.length],
      b = this.b;
    this.fin = false;
    this.held = null;
    this.bad = 0;
    this.hinted = false;
    this.cnt();
    $('#o-o').innerHTML = '';
    $('#o-s').innerHTML = '';
    b.onTap = null;
    b.movable = '';
    b.mark();
    b.arrows([]);
    this.tools([
      ['u-hint', T.hint, 'btn-line'],
      ['u-show', T.odd.show, 'btn-line']
    ]);
    const o = this['k_' + k](it) || {};
    const h = $('#u-hint'),
      w = $('#u-show');
    if (!o.hint) h.remove();
    else
      h.onclick = () => {
        if (this.fin) return;
        this.held && this.held();
        this.hinted = true;
        o.hint();
      };
    w.onclick = () => {
      if (this.fin) return;
      this.held && this.held();
      this.gave = true;
      o.reveal();
    };
    this.gave = false;
  },
  wrong(h) {
    this.bad++;
    this.msg(h, 'bad');
  },
  // неверный ход остаётся на доске, пока его не вернут
  hold(back, ar) {
    this.held = holdBack(
      this.b,
      $('#x-msg'),
      () => {
        this.held = null;
        back();
      },
      ar
    );
  },
  finish(html) {
    if (this.fin) return;
    this.fin = true;
    clearTimeout(this.tm);
    const s = this.st(),
      L = this.D[this.k],
      clean = !this.gave && !this.bad && !this.hinted;
    s.n++;
    if (!this.gave) s.ok = Math.min(L.length, s.ok + (s.i < L.length ? 1 : 0));
    s.i++;
    save();
    this.b.movable = '';
    this.b.onTap = () => {};
    this.b.paint();
    $('#o-o').innerHTML = '';
    const last = s.i % L.length === 0;
    this.msg(
      `<p><b>${this.gave ? T.odd.ans : T.odd.right}</b> ${html}</p>${last ? `<p>${T.odd.done}</p>` : ''}`,
      this.gave ? '' : clean ? 'ok' : 'ok'
    );
    this.tools([['u-next', T.odd.more, 'btn-gold']]);
    $('#u-next').onclick = () => {
      if (this.mix) {
        let k;
        do k = rnd(ODD_K);
        while (k === this.k);
        location.hash = 'u-' + k;
      } else {
        if (this.k === 'old') this.next();
        else this.next();
      }
    };
    $('#u-next').focus({preventScroll: true});
    if (!this.gave) {
      Flow.win(this.b, 1);
      Flow.next($('#u-next'), {len: html.replace(/<[^>]+>/g, '').length});
    }
  },
  // Поля вокруг короля, куда он не может уйти: видно, из чего сложен мат
  net(ch) {
    const m = posC(ch).m,
      t = ch.turn(),
      k = Object.keys(m).find(s => m[s][0] === t && m[s][1] === 'k'),
      o = {};
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1]) {
        const s = String.fromCharCode(k.charCodeAt(0) + x) + (+k[1] + y);
        if ((x || y) && /^[a-h][1-8]$/.test(s) && !(m[s] && m[s][0] === t)) o[s] = 'goal';
      }
    this.b.mark(o);
  },
  steps(fen, L, head) {
    stepList($('#o-s'), this.b, fen, L, {head: head ? `<h3>${head}</h3>` : ''});
  },
  pos(fen, {white = null, last = null, anim = false} = {}) {
    const c = new Chess(fen);
    this.b.flip(white == null ? c.turn() === 'w' : white);
    this.b.set(fen, {anim, last, check: c.inCheck()});
    return c;
  },

  // Кого убрать?
  k_rm([fen, s, u, role]) {
    const t = T.odd.k.rm,
      b = this.b,
      c = this.pos(fen),
      me = c.turn(),
      p = c.get(s).type,
      N = T.mvd.n.c;
    let c2 = null;
    this.msg(`<b>${t.q}</b> ${T.side(me === 'w')}${dot()}`);
    const why = () =>
      `${role === 'take' ? t.take(N[p], s, u.slice(2, 4)) : role === 'block' ? t.block(N[p], s) : t.path(N[p], s)} ${t.les}`;
    const lift = () => {
      c2 = new Chess(fen);
      c2.remove(s);
      b.onTap = null;
      b.set(c2.fen(), {});
      b.mark({[s]: 'goal'});
      b.legal = legal(() => c2);
      b.movable = me;
      b.paint();
      this.msg(`<b>${t.then}</b>`, 'ok');
    };
    b.onTap = q => {
      const x = c.get(q);
      if (!x || x.color === me || x.type === 'k') return;
      if (q === s) return lift();
      b.mark({[q]: 'bad'});
      const y = new Chess(fen);
      y.remove(q);
      let w = '';
      try {
        w = bestTry(y.fen(), u);
      } catch {}
      this.wrong(`${t.no(x.type)} ${w || T.co.rmOther}`);
    };
    b.onMove = (f, to, pr) => {
      const m = c2.move({from: f, to, promotion: pr});
      showPos(b, c2, m);
      if (c2.isCheckmate()) {
        this.finish(`${why()}</p><p>${mateWhy(c2)}`);
        return this.net(c2);
      }
      b.mark({[to]: 'bad'});
      const w = notMate(c2);
      this.wrong(`<p><b>${T.co.no(nt(m.san))}</b> ${w.t}</p>`);
      this.hold(() => {
        c2.undo();
        showPos(b, c2);
        b.mark({[s]: 'goal'});
        b.movable = me;
        b.paint();
      }, w.ar);
    };
    return {
      hint: () => b.mark({...b.marks, [c2 ? u.slice(0, 2) : u.slice(2, 4)]: 'hint'}),
      reveal: () => {
        const z = new Chess(fen);
        z.remove(s);
        const m = z.move(uci(u));
        showPos(b, z, m);
        this.finish(`${T.piece[p]} ${s}, ${nt(m.san)}. ${why()}</p><p>${mateWhy(z)}`);
        this.net(z);
      }
    };
  },

  // Поставьте фигуру
  k_drop([fen, p, s]) {
    const t = T.odd.k.drop,
      b = this.b,
      c = new Chess(fen),
      foe = c.turn(),
      me = foe === 'w' ? 'b' : 'w',
      N = T.mvd.n.c;
    this.pos(fen, {white: me === 'w'});
    const ask = (x = '') =>
      this.msg(
        `${x}<div class="hand"><span class="pc ${me}${p}"></span><p><b>${t.q(N[p][1] || N[p][0])}</b></p></div>`,
        x ? 'bad' : ''
      );
    ask();
    const put = q => {
      const z = new Chess(fen);
      z.put({type: p, color: me}, q);
      return new Chess(z.fen());
    };
    const why = (z, q) => {
      if (!z.inCheck()) return t.no.chk0;
      const L = z.moves({verbose: true}),
        k = L.find(m => m.piece === 'k' && m.to !== q),
        x = L.find(m => m.to === q);
      return k ? t.no.run(k.to) : x ? t.no.take(nt(x.san)) : t.no.cover(nt(L[0].san));
    };
    b.onTap = q => {
      if (c.get(q) || (p === 'p' && /[18]/.test(q[1]))) return;
      let z;
      b.arrows([]);
      b.mark();
      try {
        z = put(q);
      } catch {
        return;
      }
      b.set(z.fen(), {check: z.inCheck()});
      if (q === s) {
        this.finish(mateWhy(z));
        return this.net(z);
      }
      b.mark({[q]: 'bad'});
      this.bad++;
      ask(`<p><b>${T.co.no(`${T.piece[p]} ${q}`)}</b> ${why(z, q)}</p>`);
      const w = notMate(z);
      if (w.ar) b.arrows([w.ar]);
    };
    return {
      hint: () => {
        const f = {};
        for (let r = 1; r < 9; r++) if (!b.pos[s[0] + r]) f[s[0] + r] = 'hint';
        b.mark(f);
      },
      reveal: () => {
        const z = put(s);
        b.set(z.fen(), {check: true});
        this.finish(`${T.piece[p]} ${s}. ${mateWhy(z)}`);
        this.net(z);
      }
    };
  },

  // Соперник помогает
  k_help([fen, u1, u2]) {
    const t = T.odd.k.help,
      b = this.b,
      c = new Chess(fen),
      st = c.turn(),
      me = st === 'w' ? 'b' : 'w';
    this.pos(fen, {white: me === 'w'});
    let ch = c;
    b.legal = legal(() => ch);
    b.movable = st;
    b.paint();
    const q = `<b>${t.q(st === 'w')}</b>`;
    this.msg(q);
    const kind = () => {
      const z = new Chess(fen),
        m1 = z.move(uci(u1)),
        m2 = z.move(uci(u2));
      if (m1.piece === 'k') return t.les.king;
      const K = Object.keys(posC(z).m).find(s => z.get(s).type === 'k' && z.get(s).color === st);
      const D = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1]));
      if (D(m1.to, K) === 1 && m2.to !== m1.to) {
        const y = new Chess(z.fen());
        y.remove(m1.to);
        try {
          if (new Chess(y.fen()).moves({verbose: true}).some(x => x.piece === 'k' && x.to === m1.to)) return t.les.self;
        } catch {}
      }
      const btw = (a, b, s) => {
        const dx = b.charCodeAt(0) - a.charCodeAt(0),
          dy = b[1] - a[1],
          n = Math.max(Math.abs(dx), Math.abs(dy));
        if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return false;
        for (let i = 1; i < n; i++)
          if (String.fromCharCode(a.charCodeAt(0) + (dx / n) * i) + (+a[1] + (dy / n) * i) === s) return true;
        return false;
      };
      if (btw(m2.from, m2.to, m1.from) || btw(m2.to, K, m1.from)) return t.les.line;
      const f = fen.split(' ');
      f[1] = me;
      f[3] = '-';
      try {
        const y = new Chess(f.join(' '));
        y.move(uci(u2));
        if (y.inCheck() && y.moves({verbose: true}).some(x => x.from === m1.from)) return t.les.gone;
      } catch {}
      return '';
    };
    const end = () => {
      const z = new Chess(fen),
        L = lineTalk(fen, [u1, u2], me);
      z.move(uci(u1));
      z.move(uci(u2));
      this.finish(`${kind()}</p><p>${mateWhy(z)}`);
      this.net(z);
      this.steps(fen, L, T.odd.b1);
    };
    b.onMove = (f, to, p) => {
      const m = ch.move({from: f, to, promotion: p});
      showPos(b, ch, m);
      b.movable = '';
      if (ch.turn() === me) {
        if (f + to === u1) {
          b.mark({[to]: 'ok'});
          b.movable = me;
          b.paint();
          return this.msg(`<b>${t.then}</b>`, 'ok');
        }
        b.mark({[to]: 'bad'});
        this.wrong(`<p><b>${T.co.no(nt(m.san))}</b> ${t.no} ${bestTry(ch.fen(), u2) || T.co.noChks}</p><p>${q}</p>`);
        this.hold(() => {
          ch.undo();
          showPos(b, ch);
          b.mark();
          b.movable = st;
          b.paint();
        });
        return;
      }
      if (ch.isCheckmate()) return end();
      b.mark({[to]: 'bad'});
      const w = notMate(ch);
      this.wrong(`<p><b>${T.co.no(nt(m.san))}</b> ${w.t}</p>`);
      this.hold(() => {
        ch.undo();
        showPos(b, ch);
        b.mark();
        b.movable = me;
        b.paint();
      }, w.ar);
    };
    return {
      hint: () => b.mark({[(ch.turn() === st ? u1 : u2).slice(0, 2)]: 'hint'}),
      reveal: () => {
        const z = new Chess(fen);
        z.move(uci(u1));
        const m = z.move(uci(u2));
        showPos(b, z, m);
        end();
      }
    };
  },

  // Что он задумал?
  k_thr([fen, prev, pv, def]) {
    const t = T.odd.k.thr,
      b = this.b,
      c = this.pos(fen, {last: [prev.slice(0, 2), prev.slice(2, 4)]}),
      me = c.turn(),
      opp = me === 'w' ? 'b' : 'w',
      f = fen.split(' ');
    f[1] = opp;
    f[3] = '-';
    const ff = f.join(' '),
      P = pv.split(' ');
    let ch = new Chess(ff);
    const pn = `${T.piece[c.get(prev.slice(2, 4)).type]} ${prev.slice(0, 2)}–${prev.slice(2, 4)}`;
    b.legal = legal(() => ch);
    b.movable = opp;
    b.paint();
    this.msg(`<b>${t.q(opp === 'w', pn)}</b>`);
    const end = () => {
      const L = lineTalk(ff, P, opp),
        w = whyC(fen, uci(def));
      let mt = null;
      {
        const y = new Chess(ff);
        P.forEach(x => y.move(uci(x)));
        if (y.isCheckmate()) mt = (P.length + 1) / 2;
      }
      this.finish(`${L[0].san}. ${L[0].t} ${badWhy2(ff, P, mt)}`);
      $('#x-msg').insertAdjacentHTML('beforeend', `<p>${t.def(sanOf(fen, def))} ${w}</p><p class="wy">${t.les}</p>`);
      b.set(L[0].fen, {last: [L[0].from, L[0].to], check: L[0].chk});
      this.steps(ff, L, T.odd.b1);
    };
    b.onMove = (x, to, p) => {
      const m = ch.move({from: x, to, promotion: p});
      showPos(b, ch, m);
      b.movable = '';
      if (m.lan === P[0] || ch.isCheckmate()) return end();
      b.mark({[to]: 'bad'});
      const h = x => this.msg(`<p><b>${T.co.no(nt(m.san))}</b> ${x || ''}</p><p>${t.no}</p>`, 'bad');
      this.bad++;
      h(T.why.busy);
      const go = () => {
        ch = new Chess(ff);
        b.set(fen, {last: [prev.slice(0, 2), prev.slice(2, 4)]});
        b.mark();
        b.movable = opp;
        b.paint();
      };
      this.hold(go);
      const mine = this.held,
        f2 = ch.fen();
      Engine.search(f2, {go: 'movetime 350', tag: 'u'})
        .catch(() => null)
        .then(r => {
          if (this.dead.v || this.held !== mine) return;
          const l = r && r.lines[0];
          this.held = null;
          let ar = null;
          if (l) {
            const k = consequence(f2, l),
              g = k.mate ? '' : gainText(k);
            ar = [l.pv[0].slice(0, 2), l.pv[0].slice(2, 4)];
            h(`${T.co.thrNo(nt(m.san), sanOf(f2, l.pv[0]))}${g && k.gain > 0 ? ' ' + T.co.line(g) : ''}`);
          } else h();
          b.onTap = null;
          this.hold(go, ar);
        });
    };
    return {hint: () => b.mark({[P[0].slice(0, 2)]: 'hint'}), reveal: end};
  },

  // Брать или не брать?
  k_take([fen, u, ok, pv, alt]) {
    const t = T.odd.k.take,
      b = this.b,
      c = this.pos(fen),
      me = c.turn(),
      x = c.get(u.slice(2, 4)) || {type: 'p'},
      Q = T.mvd.n.c[x.type];
    b.arrows([[u.slice(0, 2), u.slice(2, 4)]]);
    const s = sanOf(fen, u);
    this.msg(`<b>${T.youplay(me === 'w')}</b> ${t.q(Q[1] || Q[0], u.slice(2, 4), s)}`);
    $('#o-o').innerHTML = [t.y, t.nn].map((x, i) => `<button type="button" data-o="${1 - i}">${x}</button>`).join('');
    const end = () => {
      const z = new Chess(fen);
      z.move(uci(u));
      const P = pv.split(' '),
        L = lineTalk(fen, [u, ...P], me);
      let h;
      if (ok) h = `<b>${t.gift}</b> ${t.safe} ${rightWhy(fen, uci(u))}`;
      else {
        const w = badWhy(z.fen(), {
          pv: P,
          mate:
            (P.length % 2 &&
              (() => {
                const q = new Chess(z.fen());
                try {
                  P.forEach(y => q.move(uci(y)));
                } catch {
                  return null;
                }
                return q.isCheckmate() ? (P.length + 1) / 2 : null;
              })()) ||
            null
        });
        h = `<b>${t.bait}</b> ${w || T.t.wWorse(sanOf(z.fen(), P[0]))} ${alt ? t.better(sanOf(fen, alt)) + ' ' + rightWhy(fen, uci(alt)) : ''}`;
      }
      this.finish(h);
      this.steps(fen, L, t.after);
    };
    $$('[data-o]', $('#o-o')).forEach(
      y =>
        (y.onclick = () => {
          if ((y.dataset.o === '1') !== !!ok) this.bad++;
          const wr = this.bad;
          end();
          if (wr) {
            const e = $('#x-msg b');
            e.textContent = T.odd.ans;
          }
        })
    );
    return {reveal: end};
  },

  // Счёт размена
  k_count([fen, sq, l, v]) {
    const t = T.odd.k.count,
      b = this.b,
      c = this.pos(fen),
      me = c.turn(),
      L = l.split(' ');
    b.mark({[sq]: 'goal'});
    this.msg(`<p><b>${T.side(me === 'w')}${dot()}</b> ${t.q(sq, sanOf(fen, L[0]))}</p><p class="note">${t.v}</p>`);
    const g0 = VAL[(c.get(sq) || {type: 'p'}).type],
      opt = new Set([v, 0, g0]);
    for (const x of [-VAL[c.get(L[0].slice(0, 2)).type] + g0, g0 + 1, -1, -2, 2])
      if (opt.size < 4 && Math.abs(x) < 9) opt.add(x);
    $('#o-o').innerHTML = [...opt]
      .sort((x, y) => y - x)
      .map(n => `<button type="button" data-o="${n}">${t.o(n)}</button>`)
      .join('');
    const end = () => {
      let s = 0;
      const z = new Chess(fen),
        R = [],
        sg = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
      for (const u of L) {
        const w = z.turn() === me,
          m = z.move(uci(u)),
          g = (w ? 1 : -1) * (VAL[m.captured] + (m.promotion ? 8 : 0));
        s += g;
        R.push({
          fen: z.fen(),
          n: '',
          san: nt(m.san),
          t: t.step(T.piece[m.captured], sg(g), sg(s) || '0'),
          mine: w,
          from: m.from,
          to: m.to,
          chk: z.inCheck()
        });
      }
      const more = z.moves({verbose: true}).some(m => m.to === sq && m.captured);
      this.finish(`${t.o(v)}. ${more ? t.stop(z.turn() === me) : t.end} ${t.les}`);
      this.steps(fen, R, T.odd.b1);
    };
    $$('[data-o]', $('#o-o')).forEach(
      y =>
        (y.onclick = () => {
          const n = +y.dataset.o;
          if (n === v) return end();
          const a = sanOf(fen, L[0]),
            z = new Chess(fen);
          z.move(uci(L[0]));
          const C = T.co,
            w =
              n < v
                ? C.cntLo(a, g0)
                : L.length > 1
                  ? C.cntHi(a, g0, sanOf(z.fen(), L[1]), VAL[c.get(L[0].slice(0, 2)).type])
                  : C.cntOne(a, g0);
          this.wrong(`<p><b>${t.o(n)}?</b> ${w}</p><p>${t.q(sq, a)}</p><p class="note">${t.v}</p>`);
          y.disabled = true;
        })
    );
    return {reveal: end};
  },

  // Где ошибка?
  k_err([fen, l, bad, ref, best]) {
    const t = T.odd.k.err,
      b = this.b,
      M = l.split(' '),
      c = new Chess(fen),
      W = c.turn() === 'w' ? bad % 2 === 0 : bad % 2 === 1;
    this.pos(fen, {white: W});
    const L = lineTalk(fen, M, W ? 'w' : 'b');
    let i = -1;
    const view = k => {
      i = k;
      const x = L[k];
      if (x) {
        b.set(x.fen, {last: [x.from, x.to], check: x.chk});
        $$('[data-o]').forEach(y => y.setAttribute('aria-pressed', +y.dataset.o === k));
        $('#u-pick').disabled = !!this.out[k];
      } else b.set(fen, {});
    };
    this.out = {};
    const say0 = (x = '', c = '') => this.msg(`${x}<b>${t.q}</b>`, c);
    say0();
    $('#o-o').innerHTML =
      `<div class="plies">${L.map((x, k) => `<button type="button" data-o="${k}" aria-pressed="false">${x.n}${x.san}</button>`).join('')}</div>${btn('u-pick', t.pick, 'btn-gold')}`;
    $('#u-pick').disabled = true;
    $$('[data-o]').forEach(y => (y.onclick = () => view(+y.dataset.o)));
    const end = () => {
      const x = L[bad],
        f0 = bad ? L[bad - 1].fen : fen,
        P = ref.split(' ');
      const z = new Chess(x.fen);
      let mt = null;
      try {
        P.forEach(y => z.move(uci(y)));
        if (z.isCheckmate()) mt = (P.length + 1) / 2;
      } catch {}
      const S1 = lineTalk(x.fen, P, W ? 'b' : 'w', {captured: null});
      const w = badWhy2(x.fen, P, mt);
      this.finish(`<b>${x.n}${x.san}</b> ${t.ref(S1[0].san)} ${w} ${t.bet(sanOf(f0, best))} ${whyC(f0, uci(best))}`);
      b.set(x.fen, {last: [x.from, x.to], check: x.chk});
      b.arrows([[P[0].slice(0, 2), P[0].slice(2, 4), 'r']]);
      this.steps(x.fen, S1, t.ref('').replace(/[:：]?\s*[.。।]?$/, ''));
    };
    $('#u-pick').onclick = () => {
      if (i < 0) return;
      if (i === bad) return end();
      this.out[i] = 1;
      $$('[data-o]')[i].classList.add('no');
      $('#u-pick').disabled = true;
      this.bad++;
      const f0 = i ? L[i - 1].fen : fen,
        pv = i ? new Chess(i > 1 ? L[i - 2].fen : fen).move(uci(M[i - 1])) : null;
      say0(`<p><b>${L[i].n}${L[i].san}</b> ${t.no} ${whyC(f0, uci(M[i]), pv)}</p>`, 'bad');
    };
    return {reveal: end};
  },

  // Последний ход
  k_last([fen, f, to, kd, cap, ck]) {
    const t = T.odd.k.last,
      b = this.b,
      c = this.pos(fen),
      st = c.turn(),
      mv = st === 'w' ? 'b' : 'w',
      N = T.mvd.n.c,
      p = c.get(to).type,
      pw = kd === 'pr' || kd === 'ep' ? 'p' : p;
    let sel = null;
    const q = `<b>${t.q(st === 'w')}</b>`;
    this.msg(q);
    const before = () => {
      const z = new Chess(fen);
      z.remove(to);
      const x = kd === 'ep' ? to[0] + f[1] : to;
      if (kd === 'ep' || !cap.includes('0'))
        z.put({type: kd === 'ep' ? 'p' : [...cap].find(y => 'qrbnp'.includes(y)) || 'q', color: st}, x);
      z.put({type: pw, color: mv}, f);
      const y = z.fen().split(' ');
      y[1] = mv;
      return y.join(' ');
    };
    const end = () => {
      const K = ck.split(' '),
        kq = s => N[c.get(s).type],
        h =
          kd === 'plain'
            ? t.plain(kq(to), to, f)
            : kd === 'disc'
              ? t.disc(kq(K[0]), K[0], N[pw], f)
              : kd === 'dbl'
                ? t.dbl(f)
                : kd === 'pr'
                  ? t.pr(kq(to), to, f)
                  : t.ep(f, to, to[0] + f[1]);
      this.finish(`${f}–${to}. ${h}${kd !== 'ep' && !cap.includes('0') ? ' ' + t.cap : ''}`);
      b.set(before(), {anim: false});
      b.arrows([[f, to]]);
      this.tm = setTimeout(() => {
        if (!this.dead.v) b.set(fen, {last: [f, to], check: true});
      }, 1500);
    };
    // почему фигура не могла прийти с этого поля
    const from2 = s => {
      const C = T.co,
        K = Object.keys(posC(c).m).find(y => c.get(y).type === 'k' && c.get(y).color === st);
      if (pw !== p) return t.no2;
      if (p === 'p') {
        return t.no2;
      }
      const e = new Chess(fen);
      e.remove(to);
      e.put({type: p, color: mv}, s);
      const free = new Chess('8/8/8/8/8/8/8/8 w - - 0 1', {skipValidation: true});
      free.put({type: p, color: mv}, s);
      if (!free.attackers(to, mv).includes(s)) return C.lastHow(N[p]);
      if (!e.attackers(to, mv).includes(s)) return C.lastShut(s);
      if (e.attackers(K, mv).length) return C.lastWas(s);
      return t.no2;
    };
    b.onTap = s => {
      const x = c.get(s);
      if (!sel || (x && x.color === mv)) {
        if (!x || x.color !== mv) return;
        if (s !== to) {
          b.mark({[s]: 'bad'});
          sel = null;
          return this.wrong(
            `<p><b>${T.piece[x.type]} ${s}.</b> ${t.no1} ${ck.split(' ').includes(s) ? T.co.lastChk : T.co.lastNo}</p>${q}`
          );
        }
        sel = s;
        b.mark({[s]: 'hint'});
        return this.msg(`<b>${t.from(T.piece[x.type] + ' ' + s)}</b>`, 'ok');
      }
      if (x) return;
      if (s === f) return end();
      b.mark({[sel]: 'hint', [s]: 'bad'});
      this.wrong(`<p><b>${s}?</b> ${from2(s)}</p><b>${t.from(T.piece[p] + ' ' + to)}</b>`);
    };
    return {
      hint: () => b.mark(Object.fromEntries([...ck.split(' ').map(s => [s, 'goal']), ...(sel ? [[sel, 'hint']] : [])])),
      reveal: end
    };
  },

  // Мат по старым правилам
  k_old([v, n, fen, key]) {
    const t = T.odd.k.old,
      xq = v === 'china',
      e = ERAS[v === 'china' ? 1 : v === 'europe' ? 2 : 0];
    if (xq !== this.xq || this.skinV !== v) {
      this.frame(this.root, 'old', xq);
      this.cnt();
      this.tools([
        ['u-hint', T.hint, 'btn-line'],
        ['u-show', T.odd.show, 'btn-line']
      ]);
      if (xq) Era.signs(this.root);
      else Era.dress(this.root, e);
      this.skinV = v;
    }
    const b = this.b,
      p = new VPos(v, fen),
      me = p.t,
      set = v === 'china' ? 'china' : v === 'india' ? 'india' : 'c',
      tx = [];
    b.flip(me === 1);
    let left = n,
      cur = p.copy();
    $('.idea', this.root).textContent = t.r[v];
    $('#x-cnt').insertAdjacentHTML('afterbegin', `${t.names[v]} · `);
    const q = () => `<b>${t.q(left, (xq ? t.wx : t.w)[me === 1 ? 0 : 1])}</b>`,
      draw = (l, an = true) => b.set(cur.fen(), {last: l, check: cur.check(), anim: an}),
      on = () => {
        b.movable = me === 1 ? 'w' : 'b';
        b.paint();
      };
    draw(null, false);
    on();
    this.msg(q());
    b.legal = s =>
      cur
        .legal()
        .map(m => cur.mv(m))
        .filter(m => m.from === s);
    const isM = z => z.check() && !z.legal().length,
      m1 = z =>
        z.legal().filter(m => {
          const y = z.copy();
          y.make(m);
          return isM(y);
        }),
      good = (z, m) => {
        const y = z.copy();
        y.make(m);
        if (isM(y)) return true;
        const R = y.legal();
        return (
          R.length > 0 &&
          R.every(r => {
            const w = y.copy();
            w.make(r);
            return m1(w).length > 0;
          })
        );
      };
    const find = (f, to) =>
        cur.legal().find(m => {
          const x = cur.mv(m);
          return x.from === f && x.to === to;
        }),
      word = m => {
        const x = cur.mv(m);
        return `<b>${x.from}–${x.to}</b> ${tellV(cur, m, null, set, 30)}`;
      };
    const end = () => this.finish(tx.map(x => `</p><p>${x}`).join('') + `</p><p>${mateWhyV(cur, set)}`);
    const play = m => {
      const x = cur.mv(m);
      tx.push(word(m));
      cur.make(m);
      draw([x.from, x.to]);
      b.movable = '';
      if (isM(cur)) return end();
      left = 1;
      this.msg(`<p><b>${t.go}</b> ${T.co.mateN(1)}</p>`, 'ok');
      this.tm = setTimeout(() => {
        const R = cur.legal(),
          r = R.sort((a, z) => {
            const s = k => {
              const y = cur.copy();
              y.make(k);
              return m1(y).length;
            };
            return s(a) - s(z);
          })[0],
          y = cur.mv(r);
        tx.push(word(r));
        cur.make(r);
        draw([y.from, y.to]);
        on();
        this.msg(`<p><b>${t.go}</b></p>${q()}`, 'ok');
      }, 700);
    };
    b.onMove = (f, to) => {
      const m = find(f, to);
      const y = cur.copy();
      y.make(m);
      if (left === 1 ? isM(y) : good(cur, m)) return play(m);
      const was = cur;
      cur = y;
      draw([f, to]);
      b.mark({[to]: 'bad'});
      let w = notMateV(y);
      if (left > 1) {
        const r = y.legal().find(r => {
          const k = y.copy();
          k.make(r);
          return !m1(k).length;
        });
        if (r != null) {
          const x = y.mv(r);
          w = {t: T.co.def2(`${x.from}–${x.to}`), ar: [x.from, x.to, 'r']};
        }
      }
      this.wrong(`<p><b>${T.co.no(`${f}–${to}`)}</b> ${w.t || t.no}</p>${q()}`);
      this.hold(() => {
        cur = was;
        b.mark();
        draw(null);
        on();
      }, w.ar);
    };
    const best = () =>
      left === 1
        ? m1(cur)[0]
        : find(key.slice(0, key.search(/\d(?=[a-i])/) + 1), key.slice(key.search(/\d(?=[a-i])/) + 1));
    return {
      hint: () => b.mark({[cur.mv(best()).from]: 'hint'}),
      reveal: () => {
        if (cur.t !== me) return;
        let k = 0;
        while (k++ < 4 && !isM(cur)) {
          const m = cur.t === me ? best() : cur.legal()[0],
            x = cur.mv(m);
          tx.push(word(m));
          cur.make(m);
          left = 1;
          draw([x.from, x.to]);
        }
        end();
      }
    };
  },

  // Зачем этот ход?
  k_why([id, ply, a1, a2]) {
    const t = T.odd.k.why,
      b = this.b,
      o = OBOOK.find(o => o[0] === id),
      M = o[3].split(' '),
      c = new Chess();
    let f0, m;
    for (let i = 0; i <= ply; i++) {
      f0 = c.fen();
      m = c.move(M[i]);
    }
    const no = Stem.no(f0, M[ply]);
    this.pos(c.fen(), {white: o[2] === 'w', last: [m.from, m.to]});
    b.arrows([[m.from, m.to]]);
    const num = (ply >> 1) + 1 + (ply % 2 ? '… ' : '. ') + nt(m.san);
    this.msg(`<p>${T.ob.o[id][0]}${dot()}</p><b>${t.q(num)}</b>`);
    const O = [no, a1, a2]
      .map(x => [Math.random(), x])
      .sort((x, y) => x[0] - y[0])
      .map(x => x[1]);
    $('#o-o').innerHTML = O.map(x => `<button type="button" data-o="${x}">${nx(T.why.n[x])}</button>`).join('');
    const end = () => {
      const P = T.why.p[id],
        w = o[2] === 'w';
      this.finish(`<b>${num}</b> ${nx(T.why.n[no])}`);
      $('#x-msg').insertAdjacentHTML(
        'beforeend',
        `<p class="wy"><b>${T.why.plan[w ? 0 : 1]}${T.loc === 'zh' ? '：' : ':'}</b> ${nx(P[w ? 0 : 1])}</p><p><a href="#ob-${id}">${t.go}</a></p>`
      );
    };
    $$('[data-o]', $('#o-o')).forEach(
      y =>
        (y.onclick = () => {
          if (+y.dataset.o === no) return end();
          y.disabled = true;
          const w = noteOf(+y.dataset.o);
          this.wrong(`<p><b>${t.no}</b> ${w ? T.co.whyOf(...w) : ''}</p><b>${t.q(num)}</b>`);
        })
    );
    return {reveal: end};
  }
};
const badWhy2 = (fen, P, mate) => badWhy(fen, {pv: P, mate}) || '';

// Упражнения: каталог, эндшпили против движка, дебюты, видение доски.
const EXG = ['vision', 'mate', 'pawn', 'real', 'rook', 'queen', 'minor', 'great', 'hist', 'op'];
const VIS = {
  coord: '8/8/8/4N3/8/8/8/8',
  hang: 'r1b1k2r/ppp2ppp/2n5/3qp3/1b6/2N2N2/PPPP1PPP/R1BQK2R',
  knight: '8/8/5p2/8/8/2N5/8/8',
  checks: '5rk1/5ppp/8/8/2B5/8/8/3Q1RK1',
  blind: '8/8/8/8/8/8/8/8'
};
const opDone = o => o.m.filter((_, i) => S.op[o.id + '-' + i]).length;
const exDone = id => {
  if (isNew(id)) return !!S.ex[id];
  const o = OPENINGS.find(o => o.id === id);
  return o ? opDone(o) === o.m.length : !!S.ex[id];
};
const exTitle = id =>
  isNew(id) ? newTitle(id) : (EXERCISES.find(e => e.id === id) || OPENINGS.find(o => o.id === id)).t;
const Ex = {
  catalog(root) {
    this.f = this.f || 'all';
    const F = [
      ['all', T.x.all],
      ['300-900', '300–900'],
      ['900-1500', '900–1500'],
      ['1500-2100', '1500–2100'],
      ['2100-2500', '2100–2500']
    ];
    root.innerHTML = `<section class="cat"><div class="bar-top"><h1>${T.nav[2]}</h1></div><p class="lede">${T.x.lede}</p>
      <div class="filters" role="group" aria-label="${T.x.level}">${F.map(([v, t]) => `<button type="button" class="chip" data-f="${v}">${t}</button>`).join('')}</div><div id="cat"></div></section>`;
    const draw = () => {
      $$('[data-f]', root).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === this.f));
      const [a, z] = this.f === 'all' ? [0, 9999] : this.f.split('-').map(Number),
        ok = e => e.lv[0] < z && e.lv[1] > a;
      const card = (e, fen, w, done, sub) =>
        `<li><a href="#${e.id}">${diagram(fen, w)}<b>${e.t}</b><span>${e.lv[0]}–${e.lv[1]}${sub || ''}</span>${done ? `<em>${T.x.ok}</em>` : ''}</a></li>`;
      let n = 0;
      const lo = this.f === 'all' || this.f === '300-900';
      $('#cat').innerHTML =
        (lo ? `<h2>${T.lesUi.from0}</h2>${lesCards()}` : '') +
        `<h2>${T.h.ep[0]}</h2>${eraCards()}` +
        EXG.map(g => {
          const L =
            g === 'op'
              ? OPENINGS.filter(ok).map(o =>
                  card(o, o.d, o.side === 'w', opDone(o) === o.lines.length, `, ${T.x.vars(o.lines.length)}`)
                )
              : EXERCISES.filter(e => e.k === g && ok(e)).map(e =>
                  card(e, e.fen || VIS[e.kind], e.fen ? e.fen.split(' ')[1] === 'w' : true, S.ex[e.id])
                );
          return L.length
            ? `<h2>${T.exg[g]}</h2><ul class="cards">${L.join('')}</ul>${++n === 3 ? adBox('exercises') : ''}`
            : '';
        }).join('');
      fillAds(root);
    };
    $$('[data-f]', root).forEach(
      b =>
        (b.onclick = () => {
          this.f = b.dataset.f;
          draw();
        })
    );
    draw();
  },
  leave() {
    this.dead && (this.dead.v = true);
    this.run && this.run.stop();
    this.run = null;
    clearInterval(this.tm);
    Engine.cancel('x');
    Engine.cancel('bot');
  },
  open(root, id) {
    const o = OPENINGS.find(o => o.id === id);
    if (o) return this.opening(root, o);
    const e = EXERCISES.find(e => e.id === id);
    this.e = e;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${e.t}</h1><p id="x-cnt"></p></div>`,
      `<p class="crumb"><a href="#exercises">${T.nav[2]}</a> / ${e.g}</p><p class="idea">${e.idea}</p><div class="msg" id="x-msg" aria-live="polite"></div><div class="tools" id="x-tools"></div><ol class="moves" id="x-moves" hidden></ol>`,
      'exercises'
    );
    this.b = new Board($('.bd', root), {hideCo: e.kind === 'coord'});
    this.dead = {v: false};
    if (e.kind) this[e.kind](e);
    else this.play(e);
  },
  msg(h, c) {
    say($('#x-msg'), h, c);
  },
  cnt(h) {
    $('#x-cnt').innerHTML = h;
  },
  done(id, clean = true) {
    const v = S.ex[id] || {n: 0, clean: false};
    v.n++;
    v.clean = v.clean || clean;
    S.ex[id] = v;
    save();
  },
  nextLink(id) {
    const cn = Camp.next(id);
    if (cn) return cn;
    const st = STAGES.find(s => s.ex.includes(id) || s.op.includes(id)),
      L = st ? [...st.ex, ...st.op] : [],
      n = L.find(x => x !== id && !exDone(x));
    return n
      ? `<a class="btn btn-gold" href="#${n}">${T.x.next(exTitle(n))}</a>`
      : `<a class="btn btn-gold" href="#exercises">${T.x.cat}</a>`;
  },

  // Окончания против движка
  play(e) {
    const b = this.b,
      me = e.fen.split(' ')[1],
      dead = this.dead,
      g = (this.g = {ch: new Chess(e.fen), n: 0, help: 0, promo: false, over: false});
    const goal = T.x.goal[e.goal];
    let KP = null;
    if ((e.fen.split(' ')[0].match(/[a-z]/gi) || []).length < 6 && /p/i.test(e.fen.split(' ')[0]))
      Drill.loadKPK().then(
        w => (KP = w),
        () => {}
      );
    // король и пешка против короля: точная причина по полному перебору
    const kp = c => {
      const B = c.board().flat().filter(Boolean),
        P = B.find(x => x.type === 'p');
      if (!KP || B.length !== 3 || !P || P.color === 'b') return '';
      const f = false,
        no = s => {
          const i = s.charCodeAt(0) - 97 + (+s[1] - 1) * 8;
          return f ? i ^ 56 : i;
        },
        K = c => no(B.find(x => x.type === 'k' && x.color === c).square),
        tn = c.turn() === P.color ? 0 : 1,
        k = K(P.color),
        z = K(f ? 'w' : 'b'),
        p = no(P.square);
      return kpkWhy(tn, k, z, p, KP(tn, k, z, p)) || '';
    };
    $('#x-tools').innerHTML =
      btn('x-hint', T.hint, 'btn-line') + btn('x-back', T.back, 'btn-line') + btn('x-new', T.restart, 'btn-line');
    b.flip(me === 'w');
    b.legal = legal(() => g.ch);
    const list = () => {
      const h = g.ch.history({verbose: true});
      let o = '',
        i = 0,
        n = 1;
      if (me === 'b') {
        if (h[0]) o += `<li><i>1.</i><span>…</span><span>${nt(h[0].san)}</span></li>`;
        i = 1;
        n = 2;
      }
      for (; i < h.length; i += 2)
        o += `<li><i>${n++}.</i><span>${nt(h[i].san)}</span><span>${h[i + 1] ? nt(h[i + 1].san) : ''}</span></li>`;
      const el = $('#x-moves');
      el.innerHTML = o;
      el.hidden = !h.length;
      el.scrollTop = 1e6;
    };
    const draw = anim => {
      const h = g.ch.history({verbose: true});
      showPos(b, g.ch, h[h.length - 1], anim);
      b.movable = !g.over && !g.stop && g.ch.turn() === me ? me : '';
      b.paint();
      list();
      this.cnt(e.goal === 'draw' ? T.x.mv(g.n, e.hold) : e.max ? T.x.norm(g.n, e.max) : '');
    };
    const alive = () => !dead.v && this.g === g;
    const wake = () => {
      const fen = g.ch.fen();
      g.pre = Engine.search(fen, {go: 'movetime 600', tag: 'x'}).catch(() => null);
    };
    const bare = c => {
        const f = g.ch.fen().split(' ')[0];
        return !(c === 'w' ? /[PNBRQ]/ : /[pnbrq]/).test(f);
      },
      heavy = c => (c === 'w' ? /[QR]/ : /[qr]/).test(g.ch.fen().split(' ')[0]);
    const finish = (ok, text) => {
      g.over = true;
      g.stop = false;
      draw();
      if (ok) this.done(e.id, !g.help);
      this.msg(
        `<p><b>${text}</b>${ok && e.max && g.n > e.max ? ' ' + T.x.over(g.n, e.max) : ''}${ok && g.help ? ' ' + T.x.clean : ''}</p><div class="row">${ok ? this.nextLink(e.id) : ''}${btn('x-again', T.again, ok ? 'btn-line' : 'btn-gold')}</div>`,
        ok ? 'ok' : 'bad'
      );
      $('#x-again').onclick = () => this.play(e);
      if (ok) Flow.win(b, 2, {king: g.ch.isCheckmate() ? g.ch.turn() : ''});
    };
    const rules = () => {
      const c = g.ch;
      if (c.isCheckmate()) {
        const won = c.turn() !== me;
        finish(won, won ? T.x.mate : T.x.mated);
        return true;
      }
      if (c.isDraw() || c.isStalemate() || c.isThreefoldRepetition()) {
        const t = c.isStalemate()
          ? T.x.stale
          : c.isInsufficientMaterial()
            ? T.x.ins
            : c.isThreefoldRepetition()
              ? T.x.rep
              : T.x.f50;
        finish(e.goal === 'draw', e.goal === 'draw' ? t + ' ' + T.x.held : t + ' ' + T.x.notWon);
        return true;
      }
      return false;
    };
    const mat = () =>
        [...g.ch.fen().split(' ')[0]].reduce(
          (n, c) => n + (/[a-z]/i.test(c) ? VAL[c.toLowerCase()] * (c < 'a' === (me === 'w') ? 1 : -1) : 0),
          0
        ),
      mat0 = mat();
    // выигрыш засчитан, когда он виден на доске: пешка прошла, выиграна фигура или у соперника остался один король
    const won = cp =>
      e.goal === 'win' &&
      ((bare(me === 'w' ? 'b' : 'w') && heavy(me)) || ((g.promo || mat() >= mat0 + 4) && cp >= 500));
    const stop = (text, best, fen, mv, l) => {
      g.stop = true;
      draw();
      const u = best,
        w = l ? wrongWhy(fen, mv, l, best, null) : {t: ''};
      if (w.ar) b.arrows([w.ar]);
      this.msg(
        `<p><b>${text}</b> ${w.t}</p><p class="wy"><b>${T.x.stronger(sanOf(fen, u))}</b> ${(() => {
          const c = new Chess(fen);
          c.move(uci(u));
          return kp(c) || whyC(fen, uci(u));
        })()}</p><div class="row">${btn('x-undo', T.back, 'btn-gold')}${btn('x-again', T.restart, 'btn-line')}</div>`,
        'bad'
      );
      $('#x-undo').onclick = back;
      $('#x-again').onclick = () => this.play(e);
    };
    const back = () => {
      if (g.over) return;
      Engine.cancel('x');
      if (g.air) {
        g.air = false;
        g.tok++;
        draw();
        this.msg(T.undone);
        wake();
        return;
      }
      const h = g.ch.history({verbose: true});
      if (!h.length) return;
      if (g.stop) {
        g.ch.undo();
        g.stop = false;
      } else if (g.ch.turn() === me && h.length > 1) {
        g.ch.undo();
        g.ch.undo();
      } else return;
      g.help++;
      g.n = Math.max(0, g.n - 1);
      b.mark();
      draw();
      this.msg(T.undone);
      wake();
    };
    b.onMove = async (f, t, p) => {
      const fen = g.ch.fen(),
        k = (g.tok = (g.tok || 0) + 1);
      b.movable = '';
      b.paint();
      g.air = true;
      Engine.cancel('x');
      const pre = await g.pre;
      if (!alive() || g.tok !== k) return;
      g.air = false;
      const m = g.ch.move({from: f, to: t, promotion: p});
      g.n++;
      if (p) g.promo = true;
      b.mark();
      draw();
      b.movable = '';
      b.paint();
      if (rules()) return;
      this.msg(T.thinking);
      let r;
      try {
        r = await Engine.search(line(e.fen, g.ch), {go: 'movetime 650', tag: 'x2'});
      } catch {
        if (alive()) this.msg(T.x.noeng, 'bad');
        return;
      }
      if (!alive()) return;
      const cp = r.lines[0] ? -Engine.score(r.lines[0]) : 0,
        was = pre && pre.lines[0] ? Engine.score(pre.lines[0]) : null;
      if (e.goal === 'win' && !won(cp) && cp < 50 && (was == null || was >= 50) && pre && pre.best !== m.lan)
        return stop(T.x.misses(nt(m.san)), pre.best, fen, uci(m.lan), r.lines[0]);
      if (e.goal === 'draw' && cp < -320 && (was == null || was > -320) && pre && pre.best !== m.lan)
        return stop(T.x.loses(nt(m.san)), pre.best, fen, uci(m.lan), r.lines[0]);
      let u = r.best;
      if (e.bot)
        try {
          u = await Engine.bot(line(e.fen, g.ch), e.bot);
        } catch {
          return;
        }
      await wait(250);
      if (!alive()) return;
      const q = g.ch.move(uci(u));
      draw();
      if (rules()) return;
      if (won(cp)) return finish(true, g.promo ? T.x.promo : T.x.adv);
      if (e.goal === 'draw' && g.n >= e.hold && cp > -200) return finish(true, T.x.def);
      const h = g.ch.history({verbose: true}),
        pv = h[h.length - 3] || null,
        ls = pre && pre.lines[0] ? Engine.win(was) - Engine.win(cp) : 0,
        tl = (f, x, p, raw) => {
          try {
            return tellC(f, uci(x.lan), p, 'c', raw);
          } catch {
            return '';
          }
        };
      this.msg(
        `<p><b>${nt(m.san)}${T.loc === 'zh' ? '：' : ':'}</b> ${(k => (k ? tl(fen, m, pv).replace(T.co.kOpp, '').replace(T.mvd.kingUp, '').trim() + ' ' + k : tl(fen, m, pv)))(kp(new Chess(m.after)))} ${ls > 12 && pre.best !== m.lan ? T.co.slow(sanOf(fen, pre.best)) : e.goal === 'draw' ? T.co.okD : cp >= 200 ? T.co.okW : ''}</p><p class="op"><b>${T.he}: ${nt(q.san)}.</b> ${noRisk(tl(q.before, q, m, true))}</p><p><b>${T.co.your}</b></p>`
      );
      wake();
    };
    $('#x-hint').onclick = async () => {
      if (g.over || g.stop || g.ch.turn() !== me) return;
      const n = g.ch.history().length,
        fen = g.ch.fen();
      const r = await g.pre;
      if (!r || !alive() || g.ch.history().length !== n) return;
      g.help++;
      b.arrows([[r.best.slice(0, 2), r.best.slice(2, 4)]]);
      this.msg(`<p>${T.x.tryit(sanOf(fen, r.best))}</p>${whyP(fen, uci(r.best), g.ch.history({verbose: true}).pop())}`);
    };
    $('#x-back').onclick = back;
    $('#x-new').onclick = () => this.play(e);
    draw(false);
    this.msg(`<b>${goal}</b> ${T.youplay(me === 'w')}`);
    wake();
  },

  // Дебюты: изучение по стрелкам, затем проверка по памяти
  opening(root, o, li = 0, test = false) {
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${o.t}</h1><p id="x-cnt"></p></div>`,
      `<p class="crumb"><a href="#exercises">${T.nav[2]}</a> / ${T.exg.op}</p><p class="idea">${o.idea}</p>
       <div class="seg modes" role="group" aria-label="${T.z.mode}"><button type="button" data-t="0">${T.x.learn}</button><button type="button" data-t="1">${T.x.test}</button></div>
       <div class="lines">${o.lines.map((l, i) => `<button type="button" data-l="${i}"><span>${l.n}</span><em></em></button>`).join('')}</div>
       <div class="msg" id="x-msg" aria-live="polite"></div><div class="tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-new', T.x.from0, 'btn-line')}</div><ol class="moves" id="x-moves" hidden></ol>`,
      'exercises'
    );
    this.b = new Board($('.bd', root));
    this.b.flip(o.side === 'w');
    $$('[data-t]', root).forEach(
      x =>
        (x.onclick = () => {
          test = x.dataset.t === '1';
          go();
        })
    );
    $$('[data-l]', root).forEach(
      x =>
        (x.onclick = () => {
          li = +x.dataset.l;
          go();
        })
    );
    const go = () => {
      this.dead && (this.dead.v = true);
      const dead = (this.dead = {v: false}),
        b = this.b,
        L = o.lines[li],
        M = L.m.split(' '),
        ch = new Chess();
      let i = 0,
        err = 0,
        intro = '';
      $$('[data-t]', root).forEach(x => x.setAttribute('aria-pressed', (x.dataset.t === '1') === test));
      $$('[data-l]', root).forEach(x => {
        x.setAttribute('aria-pressed', +x.dataset.l === li);
        $('em', x).textContent = S.op[o.id + '-' + x.dataset.l] ? T.x.ok : '';
      });
      const mine = () => (i % 2 === 0) === (o.side === 'w'),
        num = k => Math.floor(k / 2) + 1 + (k % 2 ? '…' : '. '),
        peek = k => {
          const c = new Chess(ch.fen());
          return c.move(M[k]);
        };
      const list = () => {
        const h = ch.history();
        let t = '';
        for (let k = 0; k < h.length; k += 2)
          t += `<li><i>${k / 2 + 1}.</i><span>${nt(h[k])}</span><span>${h[k + 1] ? nt(h[k + 1]) : ''}</span></li>`;
        const el = $('#x-moves');
        el.innerHTML = t;
        el.hidden = !h.length;
        el.scrollTop = 1e6;
        this.cnt(T.x.mv(Math.min(Math.floor(i / 2) + 1, Math.ceil(M.length / 2)), Math.ceil(M.length / 2)));
      };
      const turn = () => {
        if (dead.v) return;
        list();
        if (i >= M.length) return end();
        if (!mine()) {
          b.movable = '';
          b.paint();
          setTimeout(
            () => {
              if (dead.v) return;
              const m = ch.move(M[i]);
              intro = `<p>${num(i)}${nt(m.san)}${L.c[i + 1] ? ' — ' + L.c[i + 1] : ''}</p>`;
              i++;
              showPos(b, ch, m);
              turn();
            },
            i ? 550 : 300
          );
          return;
        }
        const m = peek(i);
        b.movable = o.side;
        b.paint();
        if (test) {
          this.msg(intro + `<p><b>${T.x.yours}</b> ${T.x.recall}</p>`);
        } else {
          b.arrows([[m.from, m.to]]);
          this.msg(intro + `<p><b>${num(i)}${nt(m.san)}</b>${L.c[i + 1] ? ' — ' + L.c[i + 1] : ''}</p>`);
        }
      };
      const end = () => {
        b.movable = '';
        b.paint();
        const ok = test && !err;
        if (ok) {
          S.op[o.id + '-' + li] = 1;
          save();
          $(`[data-l="${li}"] em`, root).textContent = T.x.ok;
        }
        const nl = o.lines.findIndex((_, k) => !S.op[o.id + '-' + k]);
        this.msg(
          `<p><b>${test ? (err ? T.x.oErr(err) : T.x.oClean) : T.x.oShown}</b> ${test ? (err ? T.x.oRep : '') : T.x.oMem}</p><div class="row">${test && !err ? (nl >= 0 ? btn('o-next', T.x.oNext, 'btn-gold') : this.nextLink(o.id)) : btn('o-test', T.x.test, 'btn-gold')}${btn('o-play', T.x.oPlay, 'btn-line')}</div>`,
          ok ? 'ok' : ''
        );
        const n = $('#o-next'),
          t = $('#o-test');
        if (ok) Flow.win(b, 2);
        if (n)
          n.onclick = () => {
            li = nl;
            test = false;
            go();
          };
        if (n && ok) Flow.next(n, {ms: 6000});
        if (t)
          t.onclick = () => {
            test = true;
            go();
          };
        $('#o-play').onclick = () => {
          Trainer.pending = {
            lvl: clamp(Math.round(S.tr / 50) * 50, 300, 2500),
            me: o.side,
            fen: ch.fen(),
            note: T.x.oNote(o.t)
          };
          location.hash = 'trainer';
        };
      };
      b.mark();
      b.set(ch.fen(), {});
      b.legal = legal(() => ch);
      b.onMove = (f, t, p) => {
        const w = peek(i);
        if (w.from === f && w.to === t) {
          const m = ch.move(M[i]);
          i++;
          intro = '';
          b.mark();
          showPos(b, ch, m);
          turn();
        } else {
          err++;
          showPos(b, ch, ch.history({verbose: true}).pop());
          b.mark({[w.from]: 'hint'});
          b.movable = o.side;
          b.paint();
          if (!test) b.arrows([[w.from, w.to]]);
          const f0 = ch.fen(),
            x = new Chess(f0).move({from: f, to: t, promotion: p}),
            pv = ch.history({verbose: true}).pop() || null;
          this.msg(
            `<p><b>${T.co.no(nt(x.san))}</b> ${T.x.oOther}</p><p><b>${T.co.dir}</b> ${lookAt(f0, x, w.lan)}</p>${test ? '' : `<p class="wy"><b>${nt(w.san)}${T.loc === 'zh' ? '：' : ':'}</b> ${whyC(f0, uci(w.lan), pv)}</p>`}`,
            'bad'
          );
        }
      };
      $('#x-hint').onclick = () => {
        if (i < M.length && mine()) {
          const m = peek(i);
          if (test) err++;
          b.arrows([[m.from, m.to]]);
        }
      };
      $('#x-new').onclick = go;
      turn();
    };
    this.dead = {v: false};
    go();
  },

  // Видение доски
  coord(e) {
    const b = this.b,
      dead = this.dead;
    let n = 0,
      miss = 0,
      want = '',
      on = false,
      t0;
    const LIM = 30;
    $('#x-tools').innerHTML = btn('x-go', T.x.begin, 'btn-gold');
    b.set('8/8/8/8/8/8/8/8 w - - 0 1');
    this.cnt(S.vis.coord ? `${T.z.rec} <b>${S.vis.coord}</b>` : '');
    this.msg(T.x.cIntro);
    const ask = () => {
      let q;
      do q = rnd(SQUARES);
      while (q === want);
      want = q;
      this.msg(`<span class="big">${want}</span>`);
    };
    b.onTap = s => {
      if (!on) return;
      if (s === want) {
        n++;
        b.mark({[s]: 'ok'});
        ask();
      } else {
        miss++;
        b.mark({[s]: 'bad'});
      }
    };
    $('#x-go').onclick = () => {
      n = miss = 0;
      on = true;
      b.flip(rnd([true, false]));
      $('#x-go').disabled = true;
      t0 = Date.now();
      ask();
      this.tm = setInterval(() => {
        if (dead.v) return clearInterval(this.tm);
        const s = Math.ceil(LIM - (Date.now() - t0) / 1e3);
        this.cnt(T.x.cLeft(Math.max(0, s), n));
        if (s <= 0) {
          clearInterval(this.tm);
          on = false;
          b.mark();
          S.vis.coord = Math.max(S.vis.coord || 0, n);
          if (n >= 12) this.done(e.id);
          save();
          $('#x-go').disabled = false;
          $('#x-go').textContent = T.again;
          this.cnt(`${T.z.rec} <b>${S.vis.coord}</b>`);
          this.msg(
            `<p>${T.x.cEnd(n, miss, b.white)}</p>${n >= 12 ? `<div class="row">${this.nextLink(e.id)}</div>` : ''}`,
            n >= 12 ? 'ok' : ''
          );
        }
      }, 200);
    };
  },
  rounds(e, total, need, make) {
    // общая схема: серия позиций с зачётом
    const dead = this.dead;
    let k = 0,
      good = 0;
    const next = async () => {
      if (dead.v) return;
      if (k >= total) {
        if (good >= need) this.done(e.id);
        this.cnt('');
        $('#x-tools').innerHTML = '';
        this.b.movable = '';
        this.b.onTap = null;
        this.b.paint();
        this.msg(
          `<p><b>${T.x.right(good, total)}</b> ${good >= need ? T.x.pass : T.x.need(need)}</p><div class="row">${good >= need ? this.nextLink(e.id) : ''}${btn('x-again', T.again, good >= need ? 'btn-line' : 'btn-gold')}</div>`,
          good >= need ? 'ok' : ''
        );
        $('#x-again').onclick = () => this[e.kind](e);
        if (good >= need) Flow.win(this.b, 2);
        return;
      }
      k++;
      this.cnt(T.x.pos(k, total));
      try {
        await make(ok => {
          if (ok) good++;
        }, next);
      } catch {
        this.msg(T.x.fail, 'bad');
      }
    };
    next();
  },
  after(next) {
    $('#x-tools').innerHTML = btn('x-next', T.x.more, 'btn-gold');
    $('#x-next').onclick = next;
    $('#x-next').focus({preventScroll: true});
    if ($('#x-msg').classList.contains('ok'))
      Flow.next($('#x-next'), {ms: clamp(2600 + $('#x-msg').textContent.length * 22, 3200, 8000)});
  },
  knight(e) {
    const b = this.b;
    const J = s =>
      [
        [1, 2],
        [2, 1],
        [2, -1],
        [1, -2],
        [-1, -2],
        [-2, -1],
        [-2, 1],
        [-1, 2]
      ]
        .map(([x, y]) => [FILES.indexOf(s[0]) + x, +s[1] + y])
        .filter(([x, y]) => x >= 0 && x < 8 && y > 0 && y < 9)
        .map(([x, y]) => FILES[x] + y);
    const dist = (a, z) => {
      let L = [a],
        d = 0;
      const v = new Set(L);
      while (!L.includes(z)) {
        L = [...new Set(L.flatMap(J))].filter(s => !v.has(s));
        L.forEach(s => v.add(s));
        d++;
      }
      return d;
    };
    const fen = s => {
      let f = '';
      for (let r = 8; r; r--) {
        let q = '';
        for (const c of FILES) q += c + r === s ? 'N' : '1';
        f += q + (r > 1 ? '/' : '');
      }
      return f + ' w - - 0 1';
    };
    this.rounds(e, 8, 6, (ok, next) => {
      let at = rnd(SQUARES),
        to,
        d;
      do {
        to = rnd(SQUARES);
        d = to === at ? 0 : dist(at, to);
      } while (d < 2 || d > 4);
      let n = 0;
      $('#x-tools').innerHTML = '';
      b.onTap = null;
      b.set(fen(at), {anim: false});
      b.mark({[to]: 'goal'});
      b.movable = 'w';
      b.legal = s => J(s).map(t => ({to: t}));
      b.paint();
      this.msg(T.x.kGo(at, to, d));
      b.onMove = (f, t) => {
        n++;
        at = t;
        b.set(fen(t), {last: [f, t]});
        b.mark({[to]: t === to ? 'ok' : 'goal'});
        b.movable = t === to ? '' : 'w';
        b.paint();
        if (t === to) {
          const g = n === d;
          ok(g);
          this.msg(g ? `<b>${T.x.kOk(n)}</b>` : T.x.kNo(n, d), g ? 'ok' : 'bad');
          this.after(next);
        }
      };
    });
  },
  async rowPos(lo, hi, test) {
    for (let i = 0; i < 400; i++) {
      const L = await load('p' + (lo + Math.floor(Math.random() * ((hi - lo) / 100 + 1)) * 100)),
        r = rnd(L),
        c = new Chess(r.fen);
      if (i % 2) c.move(uci(r.moves[0]));
      const v = test(c);
      if (v) return [c, v];
    }
    throw Error('none');
  },
  hang(e) {
    const b = this.b;
    this.rounds(e, 10, 8, async (ok, next) => {
      this.msg(T.x.loading);
      const [c, set] = await this.rowPos(700, 1200, c => {
        if (c.inCheck()) return null;
        const foe = c.turn() === 'w' ? 'b' : 'w',
          s = [
            ...new Set(
              c
                .moves({verbose: true})
                .filter(m => m.captured && c.get(m.to) && !c.isAttacked(m.to, foe))
                .map(m => m.to)
            )
          ];
        return s.length && s.length < 5 ? s : null;
      });
      if (this.dead.v) return;
      const me = c.turn(),
        pick = new Set();
      b.mark();
      b.flip(me === 'w');
      b.movable = '';
      b.set(c.fen(), {anim: false});
      const show = () => b.mark(Object.fromEntries([...pick].map(s => [s, 'hint'])));
      this.msg(`<b>${T.youplay(me === 'w')}</b> ${T.x.hGo}`);
      b.onTap = s => {
        if (!b.pos[s] || b.pos[s][0] === me) return;
        pick.has(s) ? pick.delete(s) : pick.add(s);
        show();
      };
      $('#x-tools').innerHTML = btn('x-chk', T.x.hChk, 'btn-gold');
      $('#x-chk').onclick = () => {
        b.onTap = () => {};
        const g = pick.size === set.length && set.every(s => pick.has(s));
        ok(g);
        const m = {};
        pick.forEach(s => (m[s] = 'bad'));
        set.forEach(s => (m[s] = 'ok'));
        b.mark(m);
        const nm = set.map(s => `${T.piece[c.get(s).type]} ${s}`).join(', ');
        this.msg(
          g
            ? `<b>${T.x.hOk}</b> ${nm}${dot()}`
            : `<p><b>${T.x.hNo}</b> ${T.x.hUn} ${nm}${dot()}</p>${[...pick]
                .filter(s => !set.includes(s))
                .slice(0, 3)
                .map(s => {
                  const N = T.mvd.n.c,
                    Q = N[c.get(s).type],
                    d = c.attackers(s, me === 'w' ? 'b' : 'w')[0];
                  return `<p>${d ? T.co.hangDef(Q, s, N[c.get(d).type], d) : T.co.hangFar(Q, s)}</p>`;
                })
                .join('')}`,
          g ? 'ok' : 'bad'
        );
        this.after(next);
      };
    });
  },
  checks(e) {
    const b = this.b;
    this.rounds(e, 8, 6, async (ok, next) => {
      this.msg(T.x.loading);
      const [c, set] = await this.rowPos(700, 1500, c => {
        if (c.inCheck()) return null;
        const s = [
          ...new Set(
            c
              .moves({verbose: true})
              .filter(m => /[+#]/.test(m.san))
              .map(m => m.from + m.to)
          )
        ];
        return s.length && s.length < 6 ? s : null;
      });
      if (this.dead.v) return;
      const me = c.turn(),
        got = [];
      let bad = 0;
      b.onTap = null;
      b.mark();
      b.flip(me === 'w');
      b.set(c.fen(), {anim: false});
      b.legal = legal(() => c);
      const rd = () => {
        b.set(c.fen(), {});
        b.movable = got.length < set.length && bad < 2 ? me : '';
        b.paint();
        b.arrows(got.map(m => [m.slice(0, 2), m.slice(2, 4)]));
      };
      rd();
      const t = () => T.x.sFound(got.length, set.length);
      this.msg(`<b>${T.side(me === 'w')}${dot()}</b> ${T.x.sGo} ${t()}`);
      $('#x-tools').innerHTML = btn('x-give', T.x.sAll, 'btn-line');
      const fin = g => {
        ok(g);
        b.movable = '';
        b.paint();
        b.arrows(set.map(m => [m.slice(0, 2), m.slice(2, 4), got.includes(m) ? 'g' : 'r']));
        this.msg(g ? `<b>${T.x.sOk}</b>` : T.x.sNo, g ? 'ok' : 'bad');
        this.after(next);
      };
      $('#x-give').onclick = () => fin(false);
      b.onMove = (f, to) => {
        const u = f + to;
        if (set.includes(u)) {
          if (!got.includes(u)) got.push(u);
          rd();
          if (got.length === set.length) return fin(!bad);
          this.msg(t(), 'ok');
        } else {
          bad++;
          rd();
          if (bad >= 2) return fin(false);
          this.msg(`${T.x.sBad} ${t()}`, 'bad');
        }
      };
    });
  },
  blind(e) {
    const b = this.b;
    this.rounds(e, 6, 4, async (ok, next) => {
      this.msg(T.z.loading);
      const lvl = clamp(S.pr - 250, 700, 2300);
      let row;
      for (let i = 0; i < 200; i++) {
        const L = await band(lvl + Math.random() * 200);
        row = rnd(L);
        if (row.moves.length >= 4 && row.moves.length <= 8 && !row.moves.some(m => m[4])) break;
      }
      if (this.dead.v) return;
      const c = new Chess(row.fen),
        first = c.move(uci(row.moves[0])),
        me = c.turn(),
        fen = c.fen();
      let i = 1,
        from = null,
        txt = [];
      b.movable = '';
      b.flip(me === 'w');
      b.mark();
      b.set(fen, {last: [first.from, first.to], anim: false, check: c.inCheck()});
      const n = Math.floor(row.moves.length / 2),
        tell = (x = '', k = '') =>
          this.msg(
            `<p><b>${T.side(me === 'w')}${dot()}</b> ${T.x.bGo(n)}${x}</p>${txt.length ? `<p class="line">${txt.join(' ')}</p>` : ''}`,
            k
          );
      tell();
      const fin = g => {
        ok(g);
        b.onTap = () => {};
        b.mark();
        const all = new Chess(fen),
          s = row.moves
            .slice(1)
            .map(u => nt(all.move(uci(u)).san))
            .join(' ');
        this.msg(
          `<p><b>${g ? T.x.bOk : T.x.bNo}</b></p><p class="line">${s}</p><div id="b-why"></div>`,
          g ? 'ok' : 'bad'
        );
        {
          const w = solTalk(row);
          stepList($('#b-why'), b, w.fen, w.L, {
            head: `<p><b>${T.why.idea}${T.loc === 'zh' ? '：' : ':'}</b> ${THEMES[mainTheme(row.themes)][1]}</p>`
          });
        }
        this.after(next);
      };
      $('#x-tools').innerHTML = btn('x-give', T.x.bGive, 'btn-line');
      $('#x-give').onclick = () => fin(false);
      b.onTap = s => {
        if (!from) {
          from = s;
          b.mark({[s]: 'hint'});
          return;
        }
        if (s === from) {
          from = null;
          b.mark();
          return;
        }
        const u = from + s;
        b.mark({[from]: 'hint', [s]: 'hint'});
        from = null;
        if (u !== row.moves[i].slice(0, 4)) {
          let mate = false;
          try {
            const q = new Chess(c.fen());
            q.move(uci(u + (row.moves[i][4] || '')));
            mate = q.isCheckmate();
          } catch {}
          return fin(mate);
        }
        txt.push(`<b>${nt(c.move(uci(row.moves[i++])).san)}</b>`);
        if (i >= row.moves.length) return fin(true);
        txt.push(nt(c.move(uci(row.moves[i++])).san));
        tell();
      };
    });
  }
};

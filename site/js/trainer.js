// Тренажёр: партия с движком, разбор ошибок по ходу и после партии.
const RANKS = [300, 600, 900, 1200, 1500, 1800, 2100, 2300, 2500];
const rank = l => T.ranks[RANKS.filter(r => l >= r).length - 1];
let G = null;
const Trainer = {
  render(root) {
    root.innerHTML = playView(
      `${subTabs(0)}<div class="bar-top"><h1>${T.tabs[0]}</h1><p id="t-who"></p></div>`,
      `${stepNote}<div class="msg" id="t-msg" aria-live="polite"></div>
       <div class="tools q">${btn('t-hint', T.hint, 'btn-line')}${btn('t-back', T.back, 'btn-line')}${btn('t-flip', T.t.flip, 'btn-line')}${btn('t-res', T.t.resign, 'btn-line')}</div>
       <ol class="moves" id="t-moves" aria-label="${T.t.rec}"></ol>
       <div id="t-rev"></div>
       <form class="setup" id="t-set">
         <h2>${T.t.nu}</h2>
         <label class="rng" for="t-lvl"><span>${T.t.pow}</span><output id="t-out"></output></label>
         <input type="range" id="t-lvl" min="300" max="2500" step="50">
         <p class="scale" aria-hidden="true"><span>300</span><span>2500</span></p>
         <fieldset class="seg"><legend>${T.t.col}</legend>${['w', 'r', 'b']
           .map((v, i) => [v, T.t.cols[i]])
           .map(
             ([v, t], i) =>
               `<label><input type="radio" name="col" value="${v}" ${i ? '' : 'checked'}><span>${t}</span></label>`
           )
           .join('')}</fieldset>
         <label class="sw"><input type="checkbox" id="t-coach"><span>${T.t.coach}</span></label>
         <label class="sw"><input type="checkbox" id="t-bar"><span>${T.t.bar}</span></label>
         <button class="btn btn-gold" id="t-new">${T.t.go}</button>
       </form>`,
      'trainer',
      `<div class="evb" id="t-evb" hidden><i></i><span></span></div>${stepBar()}`
    );
    const b = (this.b = new Board($('.bd', root)));
    this.step = new Step({
      root,
      b,
      start: START,
      items: () => G.ch.history({verbose: true}).map(Study.c),
      off: () => !!G.ask,
      cls: i => (G.log.find(l => l.ply === i) || {}).k,
      why: i => this.told(i),
      took: f => Took.draw(b, G.fen0, f),
      back: () => this.draw(false)
    });
    const lv = $('#t-lvl');
    lv.value = clamp(Math.round(S.tr / 50) * 50, 300, 2500);
    const out = () => ($('#t-out').textContent = `${lv.value} · ${rank(+lv.value)}`);
    out();
    lv.oninput = out;
    $('#t-coach').checked = S.set.coach;
    $('#t-bar').checked = S.set.bar;
    $('#t-coach').onchange = e => {
      S.set.coach = e.target.checked;
      save();
    };
    $('#t-bar').onchange = e => {
      S.set.bar = e.target.checked;
      save();
      this.bar();
    };
    $('#t-set').onsubmit = e => {
      e.preventDefault();
      const c = new FormData(e.target).get('col');
      this.start({lvl: +lv.value, me: c === 'r' ? rnd(['w', 'b']) : c});
      root.scrollIntoView({block: 'start'});
    };
    $('#t-hint').onclick = () => this.hint();
    $('#t-back').onclick = () => this.back();
    $('#t-flip').onclick = () => {
      b.flip(!b.white);
      Took.draw(b, G.fen0, this.step.i == null ? G.ch.fen() : (this.step.L[this.step.i - 1] || {a: G.fen0}).a);
    };
    $('#t-res').onclick = () => this.resign();
    const j = this.pending;
    this.pending = null;
    if (j) this.start(j);
    else if (S.game) this.restore(S.game);
    else this.start({lvl: +lv.value, me: 'w'});
  },
  leave() {
    if (G) G.dead = true;
    Engine.cancel('t');
    Engine.cancel('bot');
  },
  start({lvl, me, fen = START, note = ''}) {
    this.leave();
    G = {ch: new Chess(fen), fen0: fen, me, lvl, log: [], help: 0, over: false};
    this.boot(note);
  },
  restore(g) {
    this.leave();
    G = {ch: new Chess(g.fen0), fen0: g.fen0, me: g.me, lvl: g.lvl, log: g.log || [], help: g.help || 0, over: false};
    try {
      g.m.forEach(m => G.ch.move(uci(m)));
    } catch {
      return this.start({lvl: g.lvl, me: g.me});
    }
    this.boot('');
  },
  keep() {
    S.game =
      G.over || !G.ch.history().length
        ? null
        : {
            fen0: G.fen0,
            me: G.me,
            lvl: G.lvl,
            log: G.log,
            help: G.help,
            m: G.ch.history({verbose: true}).map(m => m.lan)
          };
    save();
  },
  boot(note) {
    const b = this.b,
      g = G;
    b.onTap = null;
    this.step.reset();
    this.step.start = g.fen0;
    b.flip(g.me === 'w');
    b.mark();
    b.legal = legal(() => g.ch);
    b.onMove = (f, t, p) => this.user(f, t, p);
    this.draw(false);
    $('#t-rev').innerHTML = '';
    $('#t-who').innerHTML = T.t.opp(g.lvl, rank(g.lvl));
    if (g.ch.isGameOver()) return this.finish();
    if (g.ch.turn() === g.me) {
      this.msg(note || (g.ch.history().length ? T.t.cont : `${T.t.yours} ${T.youplay(g.me === 'w')}`));
      this.wake();
    } else {
      this.msg(note || T.t.first);
      this.reply();
    }
  },
  msg(h, c) {
    say($('#t-msg') || $('#x-msg'), h, c);
  },
  draw(anim = true) {
    const h = G.ch.history({verbose: true});
    showPos(this.b, G.ch, h[h.length - 1], anim);
    Took.draw(this.b, G.fen0, G.ch.fen());
    this.b.movable = !G.over && G.ch.turn() === G.me ? G.me : '';
    this.b.paint();
    this.step.draw();
    this.tools();
  },
  tools() {
    const g = G,
      off = g.over || g.ch.turn() !== g.me;
    $('.tools').hidden = !!g.ask;
    this.step.mark();
    $('#t-hint').disabled = off;
    $('#t-back').disabled = off || g.ch.history().length < 2;
    $('#t-res').disabled = g.over || !g.ch.history().length;
  },
  list() {
    this.step.draw(true);
  },
  // пояснение к ходу, который листают
  told(i) {
    const h = G.ch.history({verbose: true}),
      m = h[i],
      l = G.log.find(l => l.ply === i),
      t = `<p>${whyC(m.before, uci(m.lan), h[i - 1])}</p>`;
    return l && l.k
      ? `${t}<p>${T.sd.bt(`<b>${sanOf(l.fen, l.best)}</b>`)} ${whyC(l.fen, uci(l.best), h[i - 1])}</p>`
      : t;
  },
  bar(cp) {
    const el = $('#t-evb');
    if (!el) return;
    if (cp != null) this.cp = cp;
    const on = S.set.bar && this.cp != null && G && !G.over;
    el.hidden = !on;
    if (!on) return;
    const w = Engine.win(this.cp);
    $('i', el).style.width = w + '%';
    el.classList.toggle('blk', w < 50);
    $('span', el).textContent =
      Math.abs(this.cp) > 9000
        ? this.cp > 0
          ? T.t.mateW
          : T.t.mateB
        : (this.cp > 0 ? '+' : this.cp < 0 ? '−' : '') + (Math.abs(this.cp) / 100).toFixed(1).replace('.', T.dec);
  },
  // Анализ позиции перед ходом ученика: нужен для подсказки и оценки ошибки
  wake() {
    const g = G,
      fen = g.ch.fen();
    g.pre = Engine.search(fen, {go: 'movetime 450', tag: 't'})
      .then(r => {
        if (g.dead || g.ch.fen() !== fen) return r;
        const l = r.lines[0];
        if (l) this.bar(Engine.score(l) * (g.me === 'w' ? 1 : -1));
        return r;
      })
      .catch(e => {
        if (e.message !== 'cancel' && !g.dead && G === g) this.noEngine();
        return null;
      });
  },
  noEngine() {
    this.msg(T.t.noeng, 'bad');
  },
  // Пока движок считает, человек может вернуть ход, сдаться или начать заново: тогда номер попытки меняется и старый расчёт бросают
  async user(f, t, p) {
    const g = G,
      k = (g.tok = (g.tok || 0) + 1),
      off = () => g.dead || g.over || g.tok !== k,
      fen = g.ch.fen(),
      ply = g.ch.history().length;
    this.b.movable = '';
    this.b.paint();
    g.air = true;
    Engine.cancel('t');
    const pre = await g.pre;
    if (off()) return;
    g.air = false;
    const m = g.ch.move({from: f, to: t, promotion: p});
    this.b.mark();
    this.draw();
    this.b.movable = '';
    this.b.paint();
    if (g.ch.isGameOver()) {
      this.keep();
      return this.finish();
    }
    let r = null;
    try {
      r = pre && pre.lines[0] && (await Engine.search(g.ch.fen(), {go: 'movetime 350', tag: 't2'}));
    } catch {}
    if (off()) return;
    let note = '';
    if (r && r.lines[0]) {
      const a = pre.lines[0],
        b = r.lines[0],
        w0 = Engine.win(Engine.score(a)),
        w1 = 100 - Engine.win(Engine.score(b)),
        loss = pre.best === m.lan ? 0 : Math.max(0, w0 - w1);
      this.bar(-Engine.score(b) * (g.me === 'w' ? 1 : -1));
      const rec = {
        ply,
        fen,
        u: m.lan,
        best: pre.best,
        loss: Math.round(loss * 10) / 10,
        k: loss >= 25 ? 'blun' : loss >= 14 ? 'mist' : loss >= 8 ? 'inac' : ''
      };
      g.log = g.log.filter(l => l.ply < ply);
      g.log.push(rec);
      const best = sanOf(fen, pre.best);
      if (rec.k && rec.k !== 'inac') {
        const c = consequence(g.ch.fen(), b),
          ans = sanOf(g.ch.fen(), b.pv[0]),
          was = consequence(fen, a);
        const ww = wrongWhy(fen, uci(m.lan), b, pre.best, null).t,
          why =
            ww && (c.mate || c.gain > 0 || (!was.mate && !(was.gain > 0)))
              ? ww
              : c.mate
                ? T.t.wMate(c.mate, ans)
                : c.gain > 0 && gainText(c)
                  ? T.t.wLose(ans, gainText(c))
                  : was.mate
                    ? T.t.wMissM(was.mate)
                    : was.gain > 0 && gainText(was)
                      ? T.t.wMissG(gainText(was))
                      : T.t.wWorse(ans);
        this.list();
        if (S.set.coach) {
          const go = await this.stopAt(
            `<b>${T.t.stop(rec.k === 'blun', nt(m.san))}</b> ${why}`,
            [b.pv[0].slice(0, 2), b.pv[0].slice(2, 4)],
            g
          );
          if (off()) return;
          if (!go) {
            g.help++;
            g.ch.undo();
            g.log = g.log.filter(l => l.ply < ply);
            this.draw();
            this.msg(T.t.seek);
            this.wake();
            return;
          }
        } else note = T.t.nErr(nt(m.san), rec.k === 'blun');
      } else if (rec.k)
        note =
          T.t.nInac(nt(m.san), best) +
          ' ' +
          (() => {
            try {
              return whyC(fen, uci(pre.best));
            } catch {
              return '';
            }
          })() +
          ' ';
      else if (loss === 0 && (S.set.coach || g.ch.history().length > 8))
        note =
          T.t.nBest(nt(m.san)) +
          (S.set.coach
            ? ' ' +
              (() => {
                try {
                  return whyC(fen, uci(m.lan), g.lastU);
                } catch {
                  return '';
                }
              })()
            : '') +
          ' ';
    }
    this.keep();
    this.list();
    this.msg(note + T.thinking);
    this.reply(note);
  },
  stopAt(html, arrow, g) {
    return new Promise(ok => {
      this.b.arrows([[...arrow, 'r']]);
      this.msg(
        `<p>${html}</p><div class="row">${btn('c-back', T.back, 'btn-gold')}${btn('c-go', T.t.goon, 'btn-line')}</div>`,
        'bad'
      );
      g.ask = ok;
      this.tools();
      $('#c-back').onclick = () => {
        g.ask = null;
        ok(false);
      };
      $('#c-go').onclick = () => {
        g.ask = null;
        this.tools();
        this.b.arrows([]);
        ok(true);
      };
    });
  },
  async reply(note = '') {
    const g = G,
      fen = g.ch.fen(),
      t0 = Date.now();
    let u;
    try {
      u = await Engine.bot(line(g.fen0, g.ch), g.lvl);
    } catch (e) {
      if (!g.dead && e.message !== 'cancel') this.noEngine();
      return;
    }
    await wait(Math.max(0, 450 - (Date.now() - t0)));
    if (g.dead || g.over || g.ch.fen() !== fen) return;
    g.lastU = g.ch.history({verbose: true}).pop() || null;
    const m = g.ch.move(uci(u));
    this.draw();
    this.keep();
    if (g.ch.isGameOver()) return this.finish();
    this.msg(`<p>${note}${T.t.said(nt(m.san))}</p>${S.set.coach ? whyP(fen, uci(u), g.lastU) : ''}`);
    this.wake();
  },
  async hint() {
    const g = G;
    if (g.over || g.ch.turn() !== g.me || g.ask) return;
    const n = g.ch.history().length;
    this.msg(T.t.find);
    const r = await g.pre;
    if (g.dead || g.over || g.ch.history().length !== n) return;
    if (!r) return this.msg(T.t.noeng, 'bad');
    if (g.hintAt !== n) {
      g.hintAt = n;
      g.help++;
      const p = g.ch.get(r.best.slice(0, 2));
      this.b.mark({[r.best.slice(0, 2)]: 'hint'});
      this.msg(T.t.look(`${T.piece[p.type]} ${r.best.slice(0, 2)}`));
    } else {
      this.b.arrows([[r.best.slice(0, 2), r.best.slice(2, 4)]]);
      const c = consequence(g.ch.fen(), r.lines[0]);
      this.msg(
        `${T.t.best(sanOf(g.ch.fen(), r.best))}${c.mate ? ' ' + T.t.bMate(c.mate) : c.gain > 0 ? ' ' + T.t.bGain(gainText(c)) : ''}${c.mate ? '' : whyP(g.ch.fen(), uci(r.best), g.ch.history({verbose: true}).pop())}`
      );
    }
  },
  back() {
    const g = G;
    if (g.ask) {
      g.ask(false);
      g.ask = null;
      return;
    }
    // фигура уже переставлена, но ход ещё не записан: просто кладём её обратно
    if (g.air && !g.over) {
      g.air = false;
      g.tok++;
      this.draw();
      this.msg(T.undone);
      this.wake();
      return;
    }
    if (g.over || g.ch.turn() !== g.me || g.ch.history().length < 2) return;
    Engine.cancel('t');
    g.help++;
    g.ch.undo();
    g.ch.undo();
    const n = g.ch.history().length;
    g.log = g.log.filter(l => l.ply < n);
    this.b.mark();
    this.draw();
    this.keep();
    this.msg(T.undone);
    this.wake();
  },
  async resign() {
    const g = G,
      ok = () => g && g === G && !g.dead && !g.over && !g.ask && g.ch.history().length;
    if (!ok() || !(await sure(T.t.rq, T.t.resign, T.t.rn)) || !ok()) return;
    g.res = true;
    this.finish();
  },
  finish() {
    const g = G;
    g.over = true;
    g.air = false;
    ['t', 't2', 'bot'].forEach(Engine.cancel);
    this.draw();
    $('#t-evb').hidden = true;
    const mate = g.ch.isCheckmate(),
      won = mate && g.ch.turn() !== g.me,
      lost = g.res || (mate && !won),
      res = won ? 1 : lost ? 0 : 0.5;
    const how = g.res
      ? T.t.eRes
      : won
        ? T.t.eWon
        : lost
          ? T.t.eLost
          : g.ch.isStalemate()
            ? T.t.eStale
            : g.ch.isInsufficientMaterial()
              ? T.t.eIns
              : g.ch.isThreefoldRepetition()
                ? T.t.eRep
                : T.t.e50;
    const std = g.fen0 === START,
      old = S.tr;
    let r = '';
    if (std && !g.help) {
      S.tr = Math.round(clamp(elo(S.tr, g.lvl, res, S.tn < 15 ? 48 : 24), 200, 2800));
      S.tn++;
      r = ' ' + T.t.rate(old, S.tr);
    } else if (std) r = ' ' + T.t.norate;
    if (won && std && !g.help) S.wins[g.lvl] = (S.wins[g.lvl] || 0) + 1;
    this.keep();
    this.msg(`<p><b>${how}</b>${r}</p>`, won ? 'ok' : lost ? 'bad' : '');
    $('#t-lvl').value = clamp(Math.round(S.tr / 50) * 50, 300, 2500);
    $('#t-lvl').oninput();
    if (won) Flow.win(this.b, 3, {king: g.ch.turn()});
    else Fx.play('end', 0.3);
    this.review();
  },
  review() {
    const g = G,
      L = g.log;
    $('#t-rev').innerHTML = '';
    if (g.fen0 === START) {
      const c = g.ch;
      Study.offer(
        (g.an = {
          step: this.step,
          v: 'c',
          U: c.history({verbose: true}).map(m => m.lan),
          end: c.isGameOver() ? (c.isCheckmate() ? (c.turn() === 'w' ? 'b' : 'w') : '') : null,
          box: $('#t-rev'),
          names: T.old.white,
          me: g.me
        })
      );
    }
    if (!L.length) return;
    const acc = L.reduce((s, l) => s + clamp(103.1668 * Math.exp(-0.04354 * l.loss) - 3.1669, 0, 100), 0) / L.length,
      E = L.filter(l => l.k && l.k !== 'inac')
        .sort((a, b) => b.loss - a.loss)
        .slice(0, 8)
        .sort((a, b) => a.ply - b.ply);
    const no = l => l.fen.split(' ')[5] + (l.fen.split(' ')[1] === 'w' ? '. ' : '… ');
    $('#t-rev').innerHTML =
      `${$('#t-rev').innerHTML}<h2>${T.t.rev}</h2><p class="acc"><b>${Math.round(acc)}%</b> ${T.t.acc}</p>${E.length ? `<ul class="errs">${E.map((l, i) => `<li><button type="button" data-i="${i}"><span class="${l.k}">${no(l)}${sanOf(l.fen, l.u)}</span><span>${T.t.better(sanOf(l.fen, l.best))}</span></button></li>`).join('')}</ul>${btn('t-fix', T.t.fix, 'btn-gold')}` : `<p>${T.t.none}</p>`}`;
    $$('.errs button').forEach(
      x =>
        (x.onclick = () => {
          const l = E[x.dataset.i];
          this.b.mark();
          this.b.set(l.fen, {});
          this.b.arrows([
            [l.u.slice(0, 2), l.u.slice(2, 4), 'r'],
            [l.best.slice(0, 2), l.best.slice(2, 4)]
          ]);
          const z = new Chess(l.fen);
          z.move(uci(l.u));
          const f1 = z.fen(),
            say = (w = '') =>
              this.msg(
                `<p>${T.t.arrows(sanOf(l.fen, l.u), sanOf(l.fen, l.best))}</p>${w ? `<p class="wy">${w}</p>` : ''}<p class="wy"><b>${sanOf(l.fen, l.best)}${T.loc === 'zh' ? '：' : ':'}</b> ${whyC(l.fen, uci(l.best))}</p>`
              );
          say();
          Engine.search(f1, {go: 'movetime 250', tag: 't'})
            .then(r => {
              if (!g.dead && r.lines[0] && $('#t-msg')) say(badWhy(f1, r.lines[0]));
            })
            .catch(() => {});
          $('.bd').scrollIntoView({block: 'nearest'});
        })
    );
    const f = $('#t-fix');
    if (f) f.onclick = () => this.fix(E, 0);
    const a = $('[data-an]');
    if (a)
      a.onclick = () => {
        Study.run(g.an);
        $('#t-rev').scrollIntoView({block: 'nearest'});
      };
  },
  // Работа над ошибками: найти сильный ход в позиции, где ошиблись
  fix(E, i) {
    const g = G,
      b = this.b;
    if (i >= E.length) {
      this.msg(`<b>${T.t.fixEnd[0]}</b> ${T.t.fixEnd[1]}`, 'ok');
      b.movable = '';
      b.paint();
      return;
    }
    const l = E[i],
      c = new Chess(l.fen);
    b.mark();
    b.set(l.fen, {check: c.inCheck()});
    b.legal = legal(() => c);
    b.movable = c.turn();
    b.paint();
    this.msg(T.t.fixN(i + 1, E.length, sanOf(l.fen, l.u)));
    $('.bd').scrollIntoView({block: 'nearest'});
    b.onMove = async (f, t, p) => {
      const m = c.move({from: f, to: t, promotion: p});
      showPos(b, c, m);
      b.movable = '';
      b.paint();
      let good = m.lan === l.best || c.isCheckmate();
      if (!good && m.lan !== l.u) {
        this.msg(T.t.check);
        try {
          const [r0, r1] = [
            await Engine.search(l.fen, {go: 'movetime 400', tag: 't'}),
            await Engine.search(c.fen(), {go: 'movetime 400', tag: 't'})
          ];
          if (g.dead) return;
          good = Engine.win(Engine.score(r0.lines[0])) - (100 - Engine.win(Engine.score(r1.lines[0] || {cp: 0}))) < 7;
        } catch {
          return;
        }
      }
      if (g.dead) return;
      if (good) {
        b.mark({[t]: 'ok'});
        this.msg(
          `<p>${T.t.fixOk(nt(m.san))}</p><div class="row">${btn('f-next', i + 1 < E.length ? T.t.fixNext : T.t.fixDone, 'btn-gold')}</div>`,
          'ok'
        );
        $('#f-next').onclick = () => this.fix(E, i + 1);
      } else {
        b.mark({[t]: 'bad'});
        this.msg(
          `<p>${T.t.fixNo(nt(m.san))}</p><div class="row">${btn('f-again', T.again, 'btn-gold')}${btn('f-show', T.t.show, 'btn-line')}</div>`,
          'bad'
        );
        $('#f-again').onclick = () => this.fix(E, i);
        $('#f-show').onclick = () => {
          b.mark();
          b.set(l.fen, {});
          b.arrows([[l.best.slice(0, 2), l.best.slice(2, 4)]]);
          this.msg(
            `<p>${T.t.strongest(sanOf(l.fen, l.best))}</p><div class="row">${btn('f-next', i + 1 < E.length ? T.t.fixNext : T.t.fixDone, 'btn-gold')}</div>`
          );
          $('#f-next').onclick = () => this.fix(E, i + 1);
        };
      }
    };
  }
};

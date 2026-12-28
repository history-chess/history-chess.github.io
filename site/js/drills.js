// Тренажёры дебюта, миттельшпиля и эндшпиля. Общая полоса вкладок стоит и над партией с движком.
const TABS = ['trainer', 'openings', 'middlegame', 'endgame'];
const subTabs = k =>
  `<nav class="subs" aria-label="${T.nav[0]}">${TABS.map((h, i) => `<a href="#${h}"${i === k ? ' aria-current="page"' : ''}>${T.tabs[i]}</a>`).join('')}</nav>`;
const isDrill = h =>
  TABS.indexOf(h) > 0 || h === 'kpk' || OBOOK.some(o => 'ob-' + o[0] === h) || MIDS.some(m => 'mid-' + m[0] === h);
S.od = S.od || {};
S.kq = S.kq || {n: 0, best: 0};

// Книга дебютов: позиция → ходы мастеров. Ключ — хеш первых трёх полей FEN.
const Book = {
  p: null,
  load() {
    return (
      this.p ||
      (this.p = fetch(ver('data/openbook.txt'))
        .then(r => {
          if (!r.ok) throw Error(r.status);
          return r.text();
        })
        .then(t => {
          const M = new Map();
          for (const l of t.split('\n')) {
            const i = l.indexOf(' '),
              [h, e] = l.slice(0, i).split('=');
            M.set(h, [e || '', l.slice(i + 1)]);
          }
          return M;
        })
        .catch(e => {
          this.p = null;
          throw e;
        }))
    );
  },
  key(fen) {
    let x = 0x811c9dc5;
    const s = fen.split(' ').slice(0, 3).join(' ');
    for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 0x01000193) >>> 0;
    return x.toString(36);
  },
  at(M, fen) {
    const e = M.get(this.key(fen));
    if (!e) return {eco: '', m: []};
    let N = 0;
    const m = e[1].split(' ').map(z => {
      const k = z.match(/^([a-h][1-8][a-h][1-8])(\w+),(\d+),(\d+)$/),
        n = parseInt(k[2], 36);
      N += n;
      return {u: k[1], n, w: +k[3], d: +k[4]};
    });
    m.forEach(x => (x.p = (100 * x.n) / N));
    return {eco: e[0], n: N, m};
  }
};
// Превращений в книге нет, поэтому ход всегда из четырёх знаков
const pct = x => (x < 10 ? (Math.round(x * 10) / 10).toLocaleString(T.loc) : String(Math.round(x)));

const midW = (id, k) => nx(T.midw[id][k]); // чем хуже другие планы
const Drill = {
  open(root, h) {
    this.dead = {v: false};
    if (h === 'openings') return this.obList(root);
    if (h === 'middlegame') return this.midList(root);
    if (h === 'endgame') return this.endList(root);
    if (h === 'kpk') return this.kpk(root);
    const o = OBOOK.find(o => 'ob-' + o[0] === h);
    if (o) return this.opening(root, o);
    this.mid(
      root,
      MIDS.find(m => 'mid-' + m[0] === h)
    );
  },
  leave() {
    if (this.dead) this.dead.v = true;
    clearTimeout(this.tm);
    Engine.cancel('d');
    Engine.cancel('bot');
  },
  msg(h, c) {
    say($('#x-msg'), h, c);
  },

  // ——— Дебют
  obList(root) {
    const t = T.ob,
      card = o => {
        const [i, , s, , f] = o,
          d = S.od[i];
        return `<li><a href="#ob-${i}">${diagram(f, s === 'w')}<b>${t.o[i][0]}</b><span>${s === 'w' ? t.w : t.b}</span>${d ? `<em>${t.done(d.n)}</em>` : ''}</a></li>`;
      };
    root.innerHTML = `<article class="cat">${subTabs(1)}<h1 class="big-h">${t.t}</h1><p class="lede">${t.l}</p>${t.g
      .map(
        (g, k) =>
          `<h2>${g}</h2><ul class="cards">${OBOOK.filter(o => o[1] === k)
            .map(card)
            .join('')}</ul>${k === 1 ? adBox('exercises') : ''}`
      )
      .join('')}<p class="note src-n">${t.src}</p></article>`;
  },
  opening(root, o) {
    const [id, , side0, line0] = o,
      t = T.ob,
      [name, idea] = t.o[id],
      dead = this.dead,
      intro = line0.split(' ');
    let g,
      B = null;
    root.innerHTML = playView(
      `${subTabs(1)}<div class="bar-top"><h1>${name}</h1><p id="x-cnt"></p></div>`,
      `<div class="msg" id="x-msg" aria-live="polite"></div><div class="tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-back', T.back, 'btn-line')}${btn('x-skip', t.skip, 'btn-line')}</div>
       <p class="idea">${idea}</p>
       <details class="rules" id="ob-pl" open><summary><h2>${T.why.planT}</h2></summary><dl class="plan">${T.why.plan.map((h, i) => `<div class="${(i === 0 && side0 === 'w') || (i === 1 && side0 === 'b') ? 'me' : ''}"><dt>${h}</dt><dd>${nx(T.why.p[id][i])}</dd></div>`).join('')}</dl></details>
       <details class="rules" id="ob-bk"><summary><h2>${t.book}</h2></summary><div id="ob-t"></div><p class="note">${t.src}</p></details>
       <form class="setup" id="ob-set"><h2>${T.t.nu}</h2><fieldset class="seg"><legend>${t.side}</legend>${['w', 'b'].map((c, i) => `<label><input type="radio" name="me" value="${c}"><span>${T.old.white[i]}</span></label>`).join('')}</fieldset><fieldset class="seg"><legend>${t.opp}</legend>${t.ow.map((x, i) => `<label><input type="radio" name="how" value="${i}"><span>${x}</span></label>`).join('')}</fieldset><button class="btn btn-gold">${t.go}</button></form>
       <p class="crumb"><a href="#openings">${t.other}</a></p>`,
      'trainer'
    );
    const b = (this.b = new Board($('.bd', root))),
      form = $('#ob-set');
    b.legal = legal(() => g.ch);
    const uciOf = san => {
        const m = new Chess(g.ch.fen()).move(san);
        return m.lan;
      },
      here = () => (B ? Book.at(B, g.ch.fen()) : {eco: '', m: []}),
      inIntro = () => {
        const h = g.ch.history();
        return h.length < intro.length && h.every((m, i) => m === intro[i]);
      };
    const start = (me, how) => {
      g = {ch: new Chess(), me, how, good: 0, all: 0, log: []};
      b.mark();
      b.flip(me === 'w');
      form.me.value = me;
      form.how.value = String(how);
      $('#x-skip').hidden = false;
      draw(false);
      next();
    };
    const draw = (a = true) => {
      const h = g.ch.history({verbose: true});
      showPos(b, g.ch, h[h.length - 1], a);
      const my = !g.end && !g.ch.isGameOver() && g.ch.turn() === g.me;
      b.movable = my && !g.wait ? g.me : '';
      b.paint();
      $('#x-hint').disabled = !b.movable;
      $('#x-back').disabled = !b.movable || h.length < 2;
      const e = here();
      if (e.eco) g.eco = e.eco;
      $('#x-cnt').textContent =
        [g.eco, h.length ? T.x.mv(Math.ceil(h.length / 2), '').replace(/[^\d]*$/, '') : ''].filter(Boolean)[0] || '';
      table();
    };
    // Таблица ходов мастеров: доля и исходы
    const table = () => {
      const d = here(),
        el = $('#ob-t');
      el.innerHTML = d.m.length
        ? `<table class="mbk"><thead><tr>${t.col.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${d.m
            .slice(0, 7)
            .map(
              (m, i) =>
                `<tr><td>${sanOf(g.ch.fen(), m.u)}</td><td>${pct(m.p)} %<small>${m.n.toLocaleString(T.loc)}</small></td><td><span class="wdl" title="${m.w} / ${m.d} / ${100 - m.w - m.d}"><i style="width:${m.w}%">${m.w > 17 ? m.w : ''}</i><i style="width:${m.d}%">${m.d > 17 ? m.d : ''}</i><i style="width:${100 - m.w - m.d}%">${100 - m.w - m.d > 17 ? 100 - m.w - m.d : ''}</i></span></td></tr>${
                  i < 4
                    ? `<tr class="wyr"><td colspan="3">${(() => {
                        try {
                          return whyC(g.ch.fen(), uci(m.u), last());
                        } catch {
                          return '';
                        }
                      })()}</td></tr>`
                    : ''
                }`
            )
            .join('')}</tbody></table>`
        : `<p>${t.none}</p>`;
    };
    const last = () => g.ch.history({verbose: true}).pop() || null,
      said = (fen, mv, pv) => whyP(fen, mv, pv);
    const wake = () => {
      const fen = g.ch.fen();
      g.pre = Engine.search(fen, {go: 'movetime 350', tag: 'd'}).catch(() => null);
    };
    const say0 = (x = '') => {
      const n = g.ch.history().length;
      if (inIntro()) return this.msg(x + `<p><b>${t.intro(nt(intro[n]))}</b></p>` + said(g.ch.fen(), intro[n], last()));
      this.msg(x + `<p>${t.yours}</p>`);
    };
    const arrow = () => {
      if (inIntro() && g.ch.turn() === g.me) {
        const u = uciOf(intro[g.ch.history().length]);
        b.arrows([[u.slice(0, 2), u.slice(2, 4)]]);
      }
    };
    const finish = x => {
      g.end = true;
      const n = Math.floor(g.ch.history().length / 2),
        d = S.od[id] || {n: 0, best: 0};
      d.n++;
      d.best = Math.max(d.best, n);
      S.od[id] = d;
      save();
      draw();
      $('#x-skip').hidden = true;
      this.msg(
        `${x}<p><b>${t.end(n)}</b> ${t.sum(g.good, g.all)}</p><p class="wy"><b>${T.why.next}${T.loc === 'zh' ? '：' : ':'}</b> ${nx(T.why.p[id][g.me === 'w' ? 0 : 1])}</p><div class="row">${btn('ob-play', t.play, 'btn-gold')}${btn('x-again', T.again, 'btn-line')}</div>`,
        'ok'
      );
      $('#x-again').onclick = () => start(g.me, g.how);
      $('#ob-play').onclick = () => {
        S.game = {
          fen0: START,
          me: g.me,
          lvl: clamp(Math.round(S.tr / 50) * 50, 300, 2500),
          log: [],
          help: 0,
          m: g.ch.history({verbose: true}).map(m => m.lan)
        };
        save();
        location.hash = 'trainer';
      };
    };
    const next = (x = '') => {
      if (dead.v) return;
      const G0 = g;
      if (g.ch.turn() === g.me) {
        const d = here();
        if (!inIntro() && !d.m.length) return finish(x);
        draw();
        wake();
        say0(x);
        arrow();
        return;
      }
      g.wait = true;
      draw();
      this.msg(x + `<p>${T.thinking}</p>`);
      this.tm = setTimeout(
        () => {
          if (dead.v || g !== G0) return;
          let u,
            a = '',
            f0 = g.ch.fen(),
            pv = last();
          if (inIntro()) u = uciOf(intro[g.ch.history().length]);
          else {
            const d = here(),
              L = d.m.filter(m => m.p >= 4);
            if (!d.m.length) return finish(x);
            let r = Math.random() * L.reduce((s, m) => s + m.n, 0),
              m = L[0] || d.m[0];
            if (!g.how)
              for (const y of L) {
                r -= y.n;
                if (r <= 0) {
                  m = y;
                  break;
                }
              }
            u = m.u;
            a = `<p>${t.ans(sanOf(g.ch.fen(), u), pct(m.p))}</p>` + said(f0, uci(u), pv);
          }
          if (!a)
            a =
              `<p><b>${g.ch.moveNumber()}${g.ch.turn() === 'w' ? '. ' : '… '}${sanOf(f0, u)}</b></p>` +
              said(f0, uci(u), pv);
          g.ch.move(uci(u));
          g.wait = false;
          b.mark();
          const h = g.ch.history();
          if (h.length === intro.length && h.every((m, i) => m === intro[i])) {
            a += `<p>${t.there(name)}</p>`;
            $('#x-skip').hidden = true;
          }
          next(x + a);
        },
        g.ch.history().length < intro.length ? 450 : 850
      );
    };
    b.onMove = async (f, to, p) => {
      const G0 = g,
        fen = g.ch.fen(),
        h = g.ch.history(),
        u = f + to + (p || ''),
        pv0 = last();
      Engine.cancel('d');
      if (inIntro()) {
        const w = intro[h.length];
        if (u !== uciOf(w)) {
          const s = sanOf(fen, u);
          draw(false);
          this.msg(`<p>${t.wrong(s, nt(w))}</p>${said(fen, w, pv0)}`, 'bad');
          arrow();
          return;
        }
        g.ch.move(uci(u));
        b.mark({[to]: 'ok'});
        const done = h.length + 1 === intro.length;
        if (done) $('#x-skip').hidden = true;
        return next(done ? `<p>${t.there(name)}</p>` : '');
      }
      const d = here(),
        i = d.m.findIndex(m => m.u === u),
        top = d.m[0],
        s = sanOf(fen, u),
        ts = top && sanOf(fen, top.u);
      g.all++;
      if (i >= 0) {
        g.good++;
        const m = d.m[i];
        g.ch.move(uci(u));
        b.mark({[to]: 'ok'});
        const y = said(fen, uci(u), pv0);
        return next(
          `<p>${i === 0 || m.p >= 30 ? t.main(s, pct(m.p)) : m.p >= 5 ? t.also(s, pct(m.p), ts, pct(top.p)) : t.rare(s, m.p < 1 ? 0 : pct(m.p), ts, pct(top.p))}</p>` +
            y
        );
      }
      g.ch.move(uci(u));
      g.wait = true;
      draw();
      this.msg(T.thinking);
      const pre = await g.pre;
      if (dead.v || g !== G0) return;
      const r = await Engine.search(g.ch.fen(), {go: 'movetime 350', tag: 'd'}).catch(() => null);
      if (dead.v || g !== G0) return;
      g.wait = false;
      const loss =
        pre && pre.lines[0] && r && r.lines[0]
          ? Engine.win(Engine.score(pre.lines[0])) - (100 - Engine.win(Engine.score(r.lines[0])))
          : 0;
      if (loss >= 7 && ts) {
        g.wait = true;
        draw();
        b.mark({[to]: 'bad'});
        const L = d.m
          .slice(0, 2)
          .map(z => sanOf(fen, z.u))
          .join(', ');
        this.msg(
          `<p>${t.bad(s, L)}</p>${(w => (w ? `<p class="wy">${w}</p>` : ''))((x => x.t)(wrongWhy(fen, uci(u), r.lines[0], top ? top.u : '', null)))}<p class="wy"><b>${ts}${T.loc === 'zh' ? '：' : ':'}</b> ${whyC(fen, uci(top.u), pv0)}</p><div class="row">${btn('c-back', T.back, 'btn-gold')}${btn('c-go', T.t.goon, 'btn-line')}</div>`,
          'bad'
        );
        $('#c-back').onclick = () => {
          g.ch.undo();
          g.all--;
          g.wait = false;
          b.mark();
          draw();
          wake();
          say0();
        };
        $('#c-go').onclick = () => {
          g.wait = false;
          next();
        };
        return;
      }
      g.good++;
      next(`<p>${t.off(s)}</p>` + said(fen, uci(u), pv0));
    };
    $('#x-hint').onclick = () => {
      if (inIntro()) return arrow();
      const d = here();
      if (!d.m.length) return;
      b.arrows([[d.m[0].u.slice(0, 2), d.m[0].u.slice(2, 4)]]);
      this.msg(`<p><b>${t.hint(sanOf(g.ch.fen(), d.m[0].u))}</b></p>` + said(g.ch.fen(), uci(d.m[0].u), last()));
    };
    $('#x-back').onclick = () => {
      if (g.ch.history().length < 2) return;
      Engine.cancel('d');
      g.ch.undo();
      g.ch.undo();
      b.mark();
      draw();
      wake();
      if (inIntro()) $('#x-skip').hidden = false;
      say0();
      arrow();
    };
    $('#x-skip').onclick = () => {
      clearTimeout(this.tm);
      Engine.cancel('d');
      const G0 = g;
      g.wait = true;
      let i = g.ch.history().length;
      const go = () => {
        if (dead.v || g !== G0) return;
        if (i < intro.length) {
          g.ch.move(intro[i++]);
          draw();
          this.tm = setTimeout(go, 260);
          return;
        }
        g.wait = false;
        next(`<p>${t.there(name)}</p>`);
      };
      $('#x-skip').hidden = true;
      b.arrows([]);
      go();
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!B) return;
      clearTimeout(this.tm);
      const d = new FormData(form);
      start(d.get('me'), +d.get('how'));
      root.scrollIntoView({block: 'start'});
    };
    // пока книга грузится, играть нечем: кнопки ждут start()
    this.msg(T.thinking);
    $('#x-hint').disabled = $('#x-back').disabled = $('#x-skip').hidden = true;
    Book.load().then(
      M => {
        if (dead.v) return;
        B = M;
        start(side0, 0);
      },
      () => {
        if (!dead.v) this.msg(T.t.noeng, 'bad');
      }
    );
  },

  // ——— Миттельшпиль
  midList(root) {
    const t = T.mid;
    root.innerHTML = `<article class="cat">${subTabs(2)}<h1 class="big-h">${t.t}</h1><p class="lede">${t.l}</p><ul class="cards">${MIDS.map(([i, f]) => `<li><a href="#mid-${i}">${diagram(f, f.split(' ')[1] === 'w')}<b>${t.p[i][0]}</b><span>${t.s[i]}</span>${S.ex['mid-' + i] ? `<em>${T.x.ok}</em>` : ''}</a></li>`).join('')}</ul>${adBox('exercises')}<h2>${t.puz}</h2><p class="lede">${t.puzL}</p><a class="btn btn-gold" href="#theme-K">${t.puz}</a></article>`;
  },
  mid(root, [id, fen, best, line1]) {
    const t = T.mid,
      [title, opts, why] = t.p[id],
      me = fen.split(' ')[1],
      M = line1.split(' ');
    let tried = 0;
    root.innerHTML = playView(
      `${subTabs(2)}<div class="bar-top"><h1>${title}</h1><p>${me === 'w' ? t.w : t.b}</p></div>`,
      `<div class="msg" id="x-msg" aria-live="polite"></div><div class="opts" id="m-o"></div><div class="tools" id="x-tools"></div><p class="crumb"><a href="#middlegame">${t.t}</a> / ${t.s[id]}</p>`,
      'trainer'
    );
    const b = (this.b = new Board($('.bd', root)));
    b.flip(me === 'w');
    b.set(fen, {anim: false});
    const n = MIDS.findIndex(m => m[0] === id),
      nx = [...MIDS.slice(n + 1), ...MIDS.slice(0, n)].find(m => !S.ex['mid-' + m[0]]) || MIDS[(n + 1) % MIDS.length];
    const u = new Chess(fen).move(best).lan;
    let seen = 0;
    const solved = () => {
      $('#m-o').innerHTML = '';
      b.set(fen, {anim: false});
      b.arrows([[u.slice(0, 2), u.slice(2, 4)]]);
      this.msg(
        `<p><b>${t.ok}</b> ${opts[0]}.</p><p>${why}</p><div class="row">${btn('m-play', t.play, 'btn-gold')}${btn('m-how', t.how, 'btn-line')}<a class="btn btn-line" href="#mid-${nx[0]}">${t.next}</a></div>`,
        'ok'
      );
      $('#m-play').onclick = () => {
        Trainer.pending = {lvl: clamp(Math.round(S.tr / 50) * 50, 300, 2500), me, fen, note: `${opts[0]}. ${t.task}`};
        location.hash = 'trainer';
      };
      $('#m-how').onclick = how;
      if (!seen) {
        seen = 1;
        Flow.win(b, 2);
        Flow.next($('.row a.btn-line', $('#x-msg')), {len: $('#x-msg').textContent.length, show: true});
      }
    };
    const how = () => {
      const ch = new Chess(fen),
        tx = [''];
      let pv = null;
      const sans = [''];
      for (const m of M) {
        const f = ch.fen(),
          r = ch.move(m);
        tx.push(tellC(f, m, pv, 'c'));
        sans.push(r.san);
        pv = r;
      }
      let k = 0;
      const n0 = +fen.split(' ')[5],
        num = i => {
          const p = (me === 'w' ? 0 : 1) + i - 1;
          return n0 + Math.floor(p / 2) + (p % 2 ? '…' : '. ');
        };
      const view = i => {
        k = clamp(i, 0, M.length);
        const c = new Chess(fen);
        let m = null;
        for (let j = 0; j < k; j++) m = c.move(M[j]);
        showPos(b, c, m);
        this.msg(k ? `<p><b>${num(k)}${nt(sans[k])}</b> ${tx[k]}</p>` : `<p>${t.s[id]}</p>`);
        $('#g-p').disabled = !k;
        $('#g-n').disabled = k === M.length;
      };
      $('#x-tools').innerHTML =
        btn('g-p', T.lesUi.prev, 'btn-line') + btn('g-n', T.x.more, 'btn-gold') + btn('g-x', t.play, 'btn-line');
      $('#g-p').onclick = () => view(k - 1);
      $('#g-n').onclick = () => view(k + 1);
      $('#g-x').onclick = () => {
        $('#x-tools').innerHTML = '';
        solved();
      };
      view(1);
    };
    const order = [0, 1, 2]
      .map(i => [Math.random(), i])
      .sort((a, c) => a[0] - c[0])
      .map(x => x[1]);
    $('#m-o').innerHTML = order.map(i => `<button type="button" data-o="${i}">${opts[i]}</button>`).join('');
    $$('[data-o]', root).forEach(
      x =>
        (x.onclick = () => {
          if (+x.dataset.o) {
            tried++;
            x.disabled = true;
            this.msg(`<p><b>${opts[+x.dataset.o]}?</b> ${midW(id, +x.dataset.o - 1)}</p><p><b>${t.no}</b></p>`, 'bad');
          } else {
            Ex.done('mid-' + id, !tried);
            solved();
          }
        })
    );
    this.msg(`<b>${t.q}</b>`);
  },

  // ——— Эндшпиль
  endList(root) {
    const t = T.en,
      G = ['mate', 'pawn', 'queen', 'rook', 'minor'],
      all = EXERCISES.filter(e => G.includes(e.k) || e.k === 'great'),
      n = all.filter(e => S.ex[e.id]).length,
      nx = all.filter(e => !S.ex[e.id]).sort((a, b) => a.lv[0] - b.lv[0])[0];
    const card = e =>
      `<li><a href="#${e.id}">${diagram(e.fen, e.fen.split(' ')[1] === 'w')}<b>${e.t}</b><span>${T.x.goal[e.goal] ? e.lv[0] + '–' + e.lv[1] : ''}</span>${S.ex[e.id] ? `<em>${T.x.ok}</em>` : ''}</a></li>`;
    root.innerHTML = `<article class="cat">${subTabs(3)}<h1 class="big-h">${t.t}</h1><p class="lede">${t.l}</p>
      <div class="kq"><a href="#kpk" tabindex="-1" aria-hidden="true">${diagram('8/8/3k4/8/3PK3/8/8/8', true)}</a><div><h2>${t.qt}</h2><p>${t.ql}</p><p class="row"><a class="btn btn-gold" href="#kpk">${t.start}</a>${S.kq.n ? `<span class="nx-n">${t.streak(S.kq.n, S.kq.best)}</span>` : ''}</p></div></div>
      <h2>${t.gr}</h2><ul class="cards">${EXERCISES.filter(e => e.k === 'great')
        .map(card)
        .join('')}</ul>${adBox('exercises')}
      <h2>${t.th}</h2><p class="lede">${t.of(n, all.length)}${nx ? `. <a href="#${nx.id}">${t.cont(nx.t)}</a>` : ''}</p>${G.map(
        k =>
          `<h3>${T.exg[k]}</h3><ul class="cards">${EXERCISES.filter(e => e.k === k)
            .map(card)
            .join('')}</ul>`
      ).join('')}</article>`;
  },
  // Король и пешка против короля: готовый итог полного перебора (вертикали a–d, остальное зеркально)
  loadKPK() {
    return (
      this.kt ||
      (this.kt = fetch(ver('data/kpk.txt'))
        .then(r => {
          if (!r.ok) throw Error(r.status);
          return r.text();
        })
        .then(t => {
          const s = atob(t.trim()),
            B = Uint8Array.from(s, c => c.charCodeAt(0)),
            wins = (tn, k, b, p) => {
              if ((p & 7) > 3) {
                k ^= 7;
                b ^= 7;
                p ^= 7;
              }
              const i = ((tn * 64 + k) * 64 + b) * 24 + ((p >> 3) - 1) * 4 + (p & 7);
              return !!((B[i >> 3] >> (i & 7)) & 1);
            };
          return wins;
        })
        .catch(e => {
          this.kt = null;
          throw e;
        }))
    );
  },
  kpk(root) {
    const t = T.en,
      dead = this.dead,
      sq = i => 'abcdefgh'[i & 7] + ((i >> 3) + 1),
      no = s => s.charCodeAt(0) - 97 + (+s[1] - 1) * 8;
    let q = null,
      wins;
    root.innerHTML = playView(
      `${subTabs(3)}<div class="bar-top"><h1>${t.qt}</h1><p id="x-cnt"></p></div>`,
      `<div class="msg" id="x-msg" aria-live="polite"></div><div class="tools" id="x-tools"></div><p class="idea">${t.ql}</p><p class="crumb"><a href="#endgame">${t.t}</a></p>`,
      'trainer'
    );
    const b = (this.b = new Board($('.bd', root)));
    b.flip(true);
    const fenOf = (tn, k, bk, p) => {
      const c = Array(64).fill('');
      c[k] = 'K';
      c[bk] = 'k';
      c[p] = 'P';
      let o = '';
      for (let r = 7; r >= 0; r--) {
        let n = 0;
        for (let f = 0; f < 8; f++) {
          const x = c[r * 8 + f];
          if (!x) n++;
          else {
            if (n) o += n;
            n = 0;
            o += x;
          }
        }
        if (n) o += n;
        if (r) o += '/';
      }
      return `${o} ${tn ? 'b' : 'w'} - - 0 1`;
    };
    // Ходы и их итог; для белых w — выигрыш сохранён, для чёрных — ничья сохранена
    const keep = (fen, win) => {
      const c = new Chess(fen);
      return c.moves({verbose: true}).filter(m => {
        const d = new Chess(fen);
        d.move(m);
        let r;
        if (m.promotion) r = m.promotion === 'q' && !d.isStalemate() && !d.moves({verbose: true}).some(x => x.captured);
        else {
          const B = d.board().flat().filter(Boolean),
            P = B.find(x => x.type === 'p');
          if (!P) r = false;
          else {
            const k = no(B.find(x => x.type === 'k' && x.color === 'w').square),
              z = no(B.find(x => x.type === 'k' && x.color === 'b').square);
            r = !d.isStalemate() && wins(d.turn() === 'w' ? 0 : 1, k, z, no(P.square));
          }
        }
        return win ? r : !r;
      });
    };
    const pick = () => {
      const want = Math.random() < 0.5;
      for (let i = 0; i < 4000; i++) {
        const tn = +(Math.random() < 0.5),
          p = 8 + Math.floor(Math.random() * 40),
          k = Math.floor(Math.random() * 64),
          z = Math.floor(Math.random() * 64);
        const d = (a, c) => Math.max(Math.abs((a & 7) - (c & 7)), Math.abs((a >> 3) - (c >> 3)));
        if (
          k === p ||
          z === p ||
          d(k, z) < 2 ||
          d(k, p) > 3 ||
          d(z, p) > 4 ||
          (!tn && (p & 7) > 0 && p + 7 === z) ||
          (!tn && (p & 7) < 7 && p + 9 === z) ||
          wins(tn, k, z, p) !== want
        )
          continue;
        const fen = fenOf(tn, k, z, p);
        if (!tn !== want && Math.random() < 0.4) continue;
        const L = !tn === want ? keep(fen, want) : [];
        if (!tn === want && L.length > 3 && i < 3000) continue;
        return {fen, win: want, tn, L, sq: [sq(k), sq(z), sq(p)]};
      }
      return pick();
    };
    const ask = () => {
      if (dead.v) return;
      q = pick();
      b.mark();
      b.set(q.fen, {anim: false});
      b.arrows([]);
      b.movable = '';
      b.paint();
      $('#x-cnt').innerHTML = t.streak(S.kq.n, S.kq.best);
      this.msg(`<b>${t.qt}</b> ${q.tn ? t.b : t.w}`);
      $('#x-tools').innerHTML = btn('k-w', t.win, 'btn-line') + btn('k-d', t.draw, 'btn-line');
      $('#k-w').onclick = () => ans(true);
      $('#k-d').onclick = () => ans(false);
    };
    const ans = w => {
      const ok = w === q.win;
      if (ok) {
        S.kq.n++;
        S.kq.best = Math.max(S.kq.best, S.kq.n);
      } else S.kq.n = 0;
      save();
      $('#x-cnt').innerHTML = t.streak(S.kq.n, S.kq.best);
      const L = [...new Set(q.L.map(m => nt(m.san)))],
        x = L.length
          ? q.win
            ? L.length === 1
              ? t.only(L[0])
              : t.wins(L.join(', '))
            : q.tn
              ? L.length === 1
                ? t.saveo(L[0])
                : t.saves(L.join(', '))
              : ''
          : '';
      b.arrows(q.L.slice(0, 4).map(m => [m.from, m.to]));
      this.msg(
        `<p><b>${ok ? t.ok : t.no}</b> ${q.win ? t.isw : t.isd} ${x}</p>${(w => (w ? `<p class="wy">${w}</p>` : ''))(kpkWhy(q.tn, no(q.sq[0]), no(q.sq[1]), no(q.sq[2]), q.win))}`,
        ok ? 'ok' : 'bad'
      );
      $('#x-tools').innerHTML = btn('k-n', t.next, 'btn-gold') + btn('k-p', t.play, 'btn-line');
      $('#k-n').onclick = ask;
      $('#k-n').focus({preventScroll: true});
      if (ok) Flow.next($('#k-n'), {len: $('#x-msg').textContent.length});
      $('#k-p').onclick = () => {
        Trainer.pending = {lvl: 2500, me: q.win ? 'w' : 'b', fen: q.fen, note: q.win ? t.isw : t.isd};
        location.hash = 'trainer';
      };
    };
    this.msg(T.thinking);
    this.loadKPK().then(
      w => {
        if (dead.v) return;
        wins = w;
        ask();
      },
      () => {
        if (!dead.v) this.msg(T.t.noeng, 'bad');
      }
    );
  }
};

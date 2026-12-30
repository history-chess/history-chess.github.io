// Уроки с нуля, страницы эпох, игра по старинным правилам и исторические партии.
const LES = [...LESSONS, ...ERA_LESSONS],
  PLAYS = ERAS.map(e => e.play);
const isNew = id =>
  LES.some(l => l.id === id) ||
  GAMES.some(g => g.id === id) ||
  PLAYS.includes(id) ||
  !!BATTLES[id] ||
  ERAS.some(e => 'era-' + e.id === id);
const eraOf = id =>
  ERAS.find(
    e =>
      (BATTLES[id] && BATTLES[id].v === e.id) ||
      e.les === id ||
      e.play === id ||
      e.gm.includes(id) ||
      'era-' + e.id === id
  );
const newTitle = id => {
  const e = eraOf(id);
  if (BATTLES[id]) return T.cp.b[id][0];
  return T.les[id] ? T.les[id][0] : T.gm[id] ? T.gm[id][0] : PLAYS.includes(id) ? T.era[e.id].play : T.era[e.id].t;
};
// Набор фигур по времени: у старых правил он один, партия и соперник берут набор своей кампании, остальные названы в js/duels.js
const VSET = {india: 'india', china: 'china', shatranj: 'baghdad', europe: 'castile'};
const setOf = (id, v = 'c') => {
  if (VSET[v] && v !== 'europe') return VSET[v];
  const d = id.startsWith('d-') && duOf(id.slice(2)),
    of = k => CAMPS.find(c => c.set && campHas(c, k)),
    c = of(id) || (d && of('mg-' + d.id));
  return (d && d.set) || (c && ((c.sets || {})[id] || c.set)) || VSET[v] || '';
};
const eraItems = e => [e.les, e.play, ...e.gm];
const eraSkin = k => `data-set="${k}" style="${sv(boardVars(BOARDS[k][boardNo(k)]))}"`;
const doneN = L => L.filter(x => S.ex[x]).length;
const LV0 = () => LESSONS.find(l => !S.ex[l.id]) || LESSONS[0];
const eraCard = e => {
  const L = eraItems(e),
    n = doneN(L);
  return `<li><a href="#era-${e.id}"><div ${eraSkin(e.set)}>${diagram(e.id === 'china' ? VARS.china.fen : VARS[e.id].fen, true, e.id === 'china')}</div><b>${T.era[e.id].t}</b><span>${T.era[e.id].y}</span>${n ? `<em>${T.h.of(n, L.length)}</em>` : ''}</a></li>`;
};
const eraCards = () => `<ul class="cards eras">${ERAS.map(eraCard).join('')}</ul>`;
const lesFen = l => {
  const s = l.steps[0];
  return [s.f, s.f.split(' ')[1] !== 'b', s.v === 'china'];
};
const lesCards = () =>
  `<ul class="cards les">${LESSONS.map((l, i) => `<li><a href="#${l.id}">${diagram(...lesFen(l))}<b>${T.les[l.id][0]}</b><span>${T.lesUi.n(i + 1)}</span>${S.ex[l.id] ? `<em>${T.x.ok}</em>` : ''}</a></li>`).join('')}</ul>`;

// Два последних хода словами и факт дня
const twoMoves = (L, who) =>
    L.filter(x => x[1])
      .map(([me, x]) => `<p><b class="who">${me ? T.you : who}${T.dot === '。' ? '：</b>' : ':</b> '}${x}</p>`)
      .join(''),
  factP = x => `<p class="fact"><b>${T.fxT}${T.fxT.endsWith('?') ? '' : dot()}</b> ${x}</p>`;

const Era = {
  open(root, id) {
    this.dead = {v: false};
    if (id.startsWith('era-'))
      return this.page(
        root,
        ERAS.find(e => 'era-' + e.id === id)
      );
    if (PLAYS.includes(id) || BATTLES[id]) return this.play(root, eraOf(id), BATTLES[id] && id);
    const g = GAMES.find(g => g.id === id);
    if (g) return this.game(root, g);
    this.lesson(
      root,
      LES.find(l => l.id === id)
    );
  },
  leave() {
    if (this.dead) this.dead.v = true;
    clearTimeout(this.tm);
    if (this.w) {
      this.w.terminate();
      this.w = null;
    }
  },
  msg(h, c) {
    say($('#x-msg'), h, c);
  },
  done(id, clean = true) {
    Ex.done(id, clean);
  },
  crumb(id) {
    const e = eraOf(id),
      g = GAMES.find(x => x.id === id);
    if ((g && g.cp) || BATTLES[id]) return '';
    if (g && g.ms)
      return `<p class="crumb"><a href="#masters">${T.ma.t}</a> / <a href="#d-${g.ms}">${T.ma.p[g.ms].n}</a></p>`;
    return `<p class="crumb"><a href="#exercises">${T.nav[2]}</a> / ${e ? `<a href="#era-${e.id}">${T.era[e.id].t}</a>` : T.lesUi.from0}</p>`;
  },
  next(id) {
    const cn = Camp.next(id);
    if (cn) return cn;
    const e = eraOf(id),
      g = GAMES.find(x => x.id === id);
    if ((g && g.cp) || BATTLES[id]) {
      const c = Camp.home(id);
      return `<a class="btn btn-gold" href="#${c ? 'c-' + c.id : 'campaigns'}">${c ? T.cp.n[c.id][0] : T.cp.t}</a>`;
    }
    if (g && g.ms) return `<a class="btn btn-gold" href="#d-${g.ms}">${T.du.go}: ${T.ma.p[g.ms].n}</a>`;
    if (e) {
      const n = eraItems(e).find(x => x !== id && !S.ex[x]);
      return n
        ? `<a class="btn btn-gold" href="#${n}">${T.x.next(newTitle(n))}</a>`
        : `<a class="btn btn-gold" href="#era-${e.id}">${T.era[e.id].t}</a>`;
    }
    const i = LESSONS.findIndex(l => l.id === id),
      n = LESSONS[i + 1];
    return n
      ? `<a class="btn btn-gold" href="#${n.id}">${T.x.next(newTitle(n.id))}</a>`
      : `<button type="button" class="btn btn-gold" id="l-first">${T.lesUi.first}</button>`;
  },

  // Страница эпохи
  page(root, e) {
    const t = T.era[e.id],
      xq = e.id === 'china';
    const card = (id, fen, w, x, sub, k = e.set) =>
      `<li><a href="#${id}"><div${k ? ' ' + eraSkin(k) : ''}>${diagram(fen, w, x)}</div><b>${titleOf(id)}</b><span>${sub}</span>${S.ex[id] || Camp.st(id) ? `<em>${T.x.ok}</em>` : ''}</a></li>`;
    const L = LES.find(l => l.id === e.les),
      fin = g => {
        const c = new Chess();
        g.m.split(' ').forEach(m => c.move(m));
        return c.fen();
      };
    root.innerHTML = `<article class="cat era"><div class="era-top"><div><p class="crumb"><a href="#exercises">${T.nav[2]}</a></p><h1>${t.t}</h1><p class="era-y">${t.y}</p><p class="lede">${t.l}</p></div><div class="era-b" ${eraSkin(e.set)}>${diagram(VARS[e.id].fen, true, xq)}</div></div>
      <h2>${T.lesUi.hist}</h2><dl class="tl">${t.tl.map(([d, x]) => `<div><dt>${d}</dt><dd>${x}</dd></div>`).join('')}</dl>
      <h2>${T.lesUi.go}</h2><ul class="cards">${card(e.les, L.steps[0].f, true, xq, T.lesUi.les)}${card(e.play, VARS[e.id].fen, true, xq, T.lesUi.play)}${e.pz
        .map(id => {
          const D = OLDP[id] || BATTLES[id];
          return card(id, D.f, D.f.split(' ')[1] !== 'b', xq, Camp.sub(id), setOf(id, D.v));
        })
        .join('')}</ul>
      <h2>${T.lesUi.gl}</h2><ul class="cards">${e.gm
        .map(id => {
          const g = GAMES.find(g => g.id === id);
          return card(id, fin(g), g.side === 'w', false, T.gm[id][1], S.set.own ? '' : setOf(id));
        })
        .join('')}</ul>
      <h2>${T.du.era}</h2>${duelCards([...DUELS, ...PHIL].filter(d => (e.id === 'europe' ? d.e === e.id : d.r === e.id)))}
      ${e.op.length ? `<h2>${T.lesUi.ops}</h2><p class="lede">${t.op}</p><div class="filters">${e.op.map(o => `<a class="chip" href="#${o}">${exTitle(o)}</a>`).join('')}</div>` : ''}
      ${adBox('exercises')}</article>`;
  },

  // Урок: шаги на доске
  lesson(root, l) {
    const t = T.les[l.id],
      e = eraOf(l.id),
      dead = this.dead;
    let i = 0,
      slips = 0;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${t[0]}</h1><p id="x-cnt"></p></div>`,
      `${this.crumb(l.id)}<p class="idea">${t[1]}</p><div class="msg" id="x-msg" aria-live="polite"></div><div class="tools" id="x-tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-new', T.restart, 'btn-line')}</div>`,
      'exercises'
    );
    if (l.steps.some(s => s.v === 'china')) this.signs(root);
    if (e && e.id !== 'china') this.dress(root, setOf(l.id, e.id), true);
    let b = null;
    const cnt = () => ($('#x-cnt').innerHTML = T.lesUi.step(Math.min(i + 1, l.steps.length), l.steps.length));
    const step = () => {
      if (dead.v) return;
      cnt();
      const s = l.steps[i],
        xq = s.v === 'china',
        own = s.k === 'star' || s.k === 'take',
        c = !own && !s.v ? new Chess(s.f) : null;
      const el = $('.bd', root),
        nw = el.cloneNode(false);
      nw.className = 'bd';
      nw.removeAttribute('style');
      el.replaceWith(nw);
      b = this.b = new Board(nw, xq ? {nc: 9, nr: 10} : {});
      const p = c ? null : new VPos(s.v || 'chess', s.f),
        me = s.f.split(' ')[1];
      let left = s.s ? s.s.split(' ') : [],
        n = 0,
        busy = false;
      b.flip(me === 'w');
      const say0 = (t2[i] || T.lesUi.k[s.k]) + (own ? ' ' + T.lesUi.par(s.par || (s.par = this.par(s))) : '');
      const marks = x => b.mark({...Object.fromEntries(left.map(q => [q, 'star'])), ...x});
      const show = (last, anim) => {
        b.set(c ? c.fen() : p.fen(), {
          last: last || (s.last ? s.last.split(' ') : null),
          anim,
          check: c ? c.inCheck() : false
        });
        marks();
        b.movable = busy ? '' : me;
        b.paint();
      };
      b.legal = c
        ? legal(() => c)
        : sq =>
            p
              .legal()
              .map(m => p.mv(m))
              .filter(m => m.from === sq);
      const good = txt => {
        busy = true;
        b.movable = '';
        b.paint();
        this.msg(`<b>${T.lesUi.ok}</b> ${txt || ''}`, 'ok');
        if (i + 1 < l.steps.length) {
          $('#x-tools').innerHTML = btn('x-next', T.x.more, 'btn-gold');
          $('#x-next').onclick = () => {
            i++;
            tools();
            step();
          };
          $('#x-next').focus({preventScroll: true});
          Flow.next($('#x-next'), {len: (txt || '').length, min: 2500});
        } else {
          this.done(l.id, !slips);
          $('#x-tools').innerHTML = '';
          Flow.win(b, 2);
          this.msg(
            `<p><b>${T.lesUi.done}</b> ${txt || ''}</p><div class="row">${this.next(l.id)}${btn('x-again', T.again, 'btn-line')}</div>`,
            'ok'
          );
          $('#x-again').onclick = () => {
            i = 0;
            slips = 0;
            tools();
            step();
          };
          const f = $('#l-first');
          if (f)
            f.onclick = () => {
              Trainer.pending = {lvl: 300, me: 'w', note: T.lesUi.firstNote};
              location.hash = 'trainer';
            };
        }
      };
      const bad = (txt, back, ar) => {
        slips++;
        busy = true;
        b.movable = '';
        this.msg(txt, 'bad');
        holdBack(
          b,
          $('#x-msg'),
          () => {
            if (dead.v) return;
            back();
            busy = false;
            show();
          },
          ar
        );
      };
      b.onMove = (f, g, pr) => {
        if (own) {
          const m = p.legal().find(m => p.mv(m).from === f && p.mv(m).to === g);
          p.make(m);
          p.t = 1;
          n++;
          left = left.filter(q => q !== g);
          const fin = s.k === 'star' ? !left.length : !p.men(-1);
          show([f, g]);
          b.mark({...Object.fromEntries(left.map(q => [q, 'star'])), [g]: 'ok'});
          if (fin) return good(n <= s.par ? T.lesUi.best(n) : T.lesUi.long(n, s.par));
          return;
        }
        if (!c) {
          const m = p.legal().find(m => p.mv(m).from === f && p.mv(m).to === g),
            was = p.copy();
          p.make(m);
          const r = verdict(p);
          show([f, g]);
          if (r && r.w === was.t)
            return good(r.k === 'mate' ? mateWhyV(p, s.v === 'china' ? 'china' : s.v === 'india' ? 'india' : 'c') : '');
          const w = notMateV(p);
          return bad(
            `<b>${T.co.no(`${f}–${g}`)}</b> ${w.t || T.lesUi.no}`,
            () => {
              p.b = was.b;
              p.t = was.t;
            },
            w.ar
          );
        }
        const m = c.move({from: f, to: g, promotion: pr});
        show([f, g]);
        if (this.test(s, m, c))
          return good(
            (() => {
              try {
                return rightWhy(m.before, uci(m.lan));
              } catch {
                return '';
              }
            })()
          );
        const w = this.miss(s, m, c);
        bad(`<b>${T.co.no(nt(m.san))}</b> ${w.t}`, () => c.undo(), w.ar);
      };
      this.help = () => {
        if (busy) return;
        slips++;
        const h = own
          ? this.path(s.k, p, left)
          : c
            ? (() => {
                for (const m of c.moves({verbose: true})) {
                  const q = new Chess(c.fen()),
                    r = q.move({from: m.from, to: m.to, promotion: m.promotion});
                  if (this.test(s, r, q)) return [m.from, m.to];
                }
              })()
            : (() => {
                for (const m of p.legal()) {
                  const q = p.copy();
                  q.make(m);
                  const r = verdict(q);
                  if (r && r.w === p.t) {
                    const z = p.mv(m);
                    return [z.from, z.to];
                  }
                }
              })();
        if (h) b.arrows([h]);
      };
      show(null, false);
      this.msg(say0);
    };
    $('.play', root).classList.add('les-on');
    const t2 = t[2] || [];
    const tools = () => {
      $('#x-tools').innerHTML = btn('x-hint', T.hint, 'btn-line') + btn('x-new', T.restart, 'btn-line');
      $('#x-hint').onclick = () => this.help();
      $('#x-new').onclick = () => step();
    };
    tools();
    step();
  },
  // Почему ход не решает шаг урока
  miss(s, m, c) {
    const C = T.co;
    if (c.isStalemate()) return {t: T.lesUi.stale};
    if (s.k === 'mate') return notMate(c);
    if (s.k === 'check') return {t: `${C.noChk1} ${T.lesUi.k.check}`};
    if (s.k === 'best') {
      if (!m.captured) return {t: `${C.noTake} ${T.lesUi.k.best}`};
      const r = c.moves({verbose: true}).find(x => x.to === m.to && x.captured);
      return r && VAL[m.piece] >= VAL[m.captured]
        ? {t: T.odd.k.drop.no.take(nt(r.san)), ar: [r.from, r.to, 'r']}
        : {t: C.lessV(T.mvd.n.c[m.captured])};
    }
    return {t: `${C.other} ${T.lesUi.k[s.k]}`};
  },
  test(s, m, c) {
    const san = m.san,
      ok = () => s.ok.split(' ').includes(m.from + m.to);
    return {
      check: () => /[+#]/.test(san),
      mate: () => c.isCheckmate(),
      esc: () => m.piece === 'k' && !m.captured,
      block: () => m.piece !== 'k' && !m.captured,
      capt: () => !!m.captured,
      castleK: () => /^O-O(?!-O)/.test(san),
      castleQ: () => /^O-O-O/.test(san),
      castle: () => /^O-O/.test(san),
      ep: () => m.isEnPassant(),
      promo: () => !!m.promotion,
      best: ok,
      cen: ok,
      dev: ok
    }[s.k]();
  },
  // Кратчайший путь: перебор в ширину; возвращает длину или первый ход
  search(k, p0, stars) {
    const want = stars.map(s => p0.idx(s));
    let F = [[p0, (1 << want.length) - 1, null, 0]];
    const seen = new Set();
    while (F.length) {
      const N = [];
      for (const [p, m, first, d] of F)
        for (const mv of p.legal()) {
          const q = p.copy();
          q.make(mv);
          q.t = 1;
          let mm = m;
          const j = want.indexOf(mv & 127);
          if (j >= 0) mm &= ~(1 << j);
          const f = first || [p.sq(mv >> 7), p.sq(mv & 127)];
          if (k === 'star' ? !mm : !q.men(-1)) return [d + 1, f];
          const key = q.fen() + mm;
          if (!seen.has(key)) {
            seen.add(key);
            N.push([q, mm, f, d + 1]);
          }
        }
      F = N;
      if (seen.size > 2e4) break;
    }
    return [0, null];
  },
  par(s) {
    return this.search(s.k, new VPos(s.v || 'chess', s.f), s.s ? s.s.split(' ') : [])[0];
  },
  path(k, p, left) {
    return this.search(k, p, left)[1];
  },
  // Фигуры и доска эпохи только на этом экране. only — старые правила: другого набора у них нет, выбирается только доска
  dress(root, set, only) {
    const d = $('.skins', root);
    if (!d || !set) return;
    d.dataset.era = set;
    if (only) d.dataset.only = 1;
    wearSkin(d);
  },
  signs(root) {
    const s = $('.play', root),
      x = $('.skins', root);
    if (S.set.han == null) S.set.han = S.lang === 'zh';
    const d = document.createElement('div');
    d.className = 'seg modes';
    d.setAttribute('role', 'group');
    d.setAttribute('aria-label', T.lesUi.signs[0]);
    d.innerHTML = [0, 1].map(i => `<button type="button" data-h="${i}">${T.lesUi.signs[i + 1]}</button>`).join('');
    if (x) x.replaceWith(d);
    const f = () => {
      s.classList.toggle('han', !!S.set.han);
      $$('[data-h]', d).forEach(b => b.setAttribute('aria-pressed', +b.dataset.h === +!!S.set.han));
    };
    d.onclick = e => {
      const b = e.target.closest('[data-h]');
      if (b) {
        S.set.han = b.dataset.h === '1';
        save();
        f();
      }
    };
    f();
  },

  // цена фигур в пешках для старых правил
  val: v =>
    Object.fromEntries(VVAL[v].map((x, i) => [VT[i], x / 100]).filter(x => x[0] !== ' ' && (x[1] || x[0] === 'k'))),
  // Игра по старинным правилам. bk — битва кампании (BATTLES): своя расстановка, сторона и рассказ
  play(root, e, bk) {
    const t = T.era[e.id],
      v = e.id,
      key = bk || e.play,
      sv = bk || v, // под этим именем хранится незаконченная партия
      B = bk ? BATTLES[bk] : null,
      bt = bk ? T.cp.b[bk] : null,
      fen0 = B ? B.f : VARS[v].fen,
      xq = v === 'china',
      dead = this.dead,
      U = T.old;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${B ? bt[0] : t.play}</h1><p id="x-cnt"></p></div>`,
      `${this.crumb(key)}${B ? `<p class="idea"><b>${bt[1]}${dot()}</b> ${bt[2]}</p>` : ''}${stepNote}<div class="msg" id="x-msg" aria-live="polite"></div><div class="tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-back', T.back, 'btn-line')}${btn('x-res', T.t.resign, 'btn-line')}</div>
       <ol class="moves" id="x-moves" aria-label="${T.t.rec}" hidden></ol><div id="t-rev"></div>
       ${Rules.box(v)}
       <form class="setup" id="o-set"><h2>${T.t.nu}</h2><fieldset class="seg"><legend>${T.t.pow}</legend>${U.lv.map((x, i) => `<label><input type="radio" name="lv" value="${i}"><span>${x}</span></label>`).join('')}</fieldset>
       <fieldset class="seg"${B ? ' hidden' : ''}><legend>${T.t.col}</legend>${[1, -1].map((c, i) => `<label><input type="radio" name="me" value="${c}"><span>${(xq ? U.red : U.white)[i]}</span></label>`).join('')}</fieldset><button class="btn btn-gold">${T.t.go}</button></form>`,
      'exercises',
      stepBar()
    );
    if (xq) this.signs(root);
    else this.dress(root, setOf(key, v), true);
    Rules.first(v);
    const b = (this.b = new Board($('.bd', root), xq ? {nc: 9, nr: 10} : {}));
    S.old = S.old || {};
    let g,
      fx = Math.floor(Math.random() * 8);
    const set = v === 'europe' ? 'c' : v;
    const form = $('#o-set'),
      pick = () => {
        form.lv.value = String(g.lv);
        form.me.value = String(g.me);
      };
    const taken = f => Took.draw(b, fen0, f, this.val(v), t.nm),
      st = (this.step = new Step({
        root,
        b,
        start: fen0,
        items: () => Study.moves(v, g.mv, fen0),
        why: i => `<p>${Study.why0(st, v, g.mv, i)}</p>`,
        took: taken,
        back: () => draw(false)
      }));
    const start = (lv, me, mv = []) => {
      st.reset();
      $('#t-rev').innerHTML = '';
      g = {p: new VPos(v, fen0), lv, me, h: [], mv: [], over: null, help: 0};
      b.flip(me === 1);
      for (const m of mv) {
        const x = g.p.legal().find(z => {
          const q = g.p.mv(z);
          return q.from + q.to === m;
        });
        if (x == null) break;
        push(x, g.mv.length < mv.length - 2);
      }
      pick();
      draw(false);
      turn(mv.length > 0);
    };
    const push = (m, quiet) => {
      const p = g.p,
        q = p.mv(m),
        by = p.t,
        l = g.h[g.h.length - 1],
        tx = quiet ? '' : tellV(p, m, l && l.cap ? l.m[1] : null, set, g.h.length);
      p.make(m);
      p.quiet = q.cap ? 0 : p.quiet + 1;
      g.h.push({key: p.fen(), by, chk: p.check(), cap: q.cap, m: [q.from, q.to], tx});
      g.mv.push(q.from + q.to);
    };
    const keep = () => {
      S.old[sv] = g.over || !g.mv.length ? null : {lv: g.lv, me: g.me, mv: g.mv, help: g.help};
      save();
    };
    const draw = (anim = true) => {
      const l = g.h[g.h.length - 1];
      b.set(g.p.fen(), {last: l && l.m, check: g.p.check(), anim});
      taken(g.p.fen());
      st.draw();
      b.movable = !g.over && g.p.t === g.me ? (g.me === 1 ? 'w' : 'b') : '';
      b.paint();
      $('#x-cnt').textContent = U.lv[g.lv];
      $('#x-hint').disabled = !b.movable;
      $('#x-back').disabled = !!g.over || !b.movable || g.mv.length < 2;
      $('#x-res').disabled = !!g.over || !g.mv.length;
    };
    const told = () =>
        twoMoves(
          g.h.slice(-2).map(h => [h.by === g.me, h.tx]),
          T.he
        ),
      fact = () => (g.h.length > 2 && g.h.length % 6 < 2 ? factP(T.fx[v][(fx + Math.floor(g.h.length / 6)) % 8]) : '');
    const offer = end =>
      Study.offer({step: st, v, U: g.mv, end, box: $('#t-rev'), names: xq ? U.red : U.white, me: ''});
    const fin = () => {
      const r = verdict(g.p, g.h);
      if (!r) return false;
      g.over = r;
      const won = r.w === g.me;
      if (won) this.done(key, !g.help);
      draw();
      keep();
      this.msg(
        `<p><b>${r.w ? (won ? U.won : U.lost) : U.draw}</b> ${U.k[r.k]}</p>${told()}${won && B ? `<p>${bt[3]}</p>` : ''}<div class="row">${won ? this.next(key) : ''}${btn('x-again', T.again, won ? 'btn-line' : 'btn-gold')}</div>`,
        won ? 'ok' : r.w ? 'bad' : ''
      );
      $('#x-again').onclick = () => start(g.lv, g.me);
      offer(r.w ? (r.w > 0 ? 'w' : 'b') : '');
      if (won) Flow.win(b, 3, {king: g.me === 1 ? 'b' : 'w'});
      else Fx.play('end', 0.3);
      return true;
    };
    const turn = cont => {
      keep();
      if (fin()) return;
      if (g.p.t === g.me) {
        this.msg(
          g.h.length ? (cont ? `<p>${T.t.cont}</p>` : '') + told() + (cont ? '' : fact()) : `${T.t.yours} ${U.tap}`
        );
        return;
      }
      this.msg(told() + `<p>${T.thinking}</p>`);
      const G0 = g,
        n = g.mv.length;
      this.ask(v, g, g.lv).then(m => {
        if (dead.v || g !== G0 || g.over || g.mv.length !== n || !m) return;
        const x = g.p.legal().find(z => {
          const q = g.p.mv(z);
          return q.from === m.from && q.to === m.to;
        });
        push(x);
        draw();
        turn();
      });
    };
    b.legal = s =>
      g.p
        .legal()
        .map(m => g.p.mv(m))
        .filter(m => m.from === s);
    const base = b.pick.bind(b);
    b.pick = s => {
      base(s);
      const x = b.pos[s];
      if (x) this.msg(`<b>${t.nm[x[1]]}</b> ${t.mv[x[1]]}`);
    };
    b.onMove = (f, to) => {
      const x = g.p.legal().find(z => {
        const q = g.p.mv(z);
        return q.from === f && q.to === to;
      });
      push(x);
      b.mark();
      draw();
      turn();
    };
    $('#x-hint').onclick = () => {
      const G0 = g,
        n = g.mv.length;
      $('#x-hint').disabled = true;
      this.ask(v, g, 2).then(m => {
        if (dead.v || g !== G0 || g.over || g.mv.length !== n) return;
        $('#x-hint').disabled = false;
        if (!m) return;
        g.help++;
        b.arrows([[m.from, m.to]]);
      });
    };
    $('#x-back').onclick = () => {
      const mv = g.mv.slice(0, -2),
        h = g.help + 1;
      if (g.me === -1 && !mv.length) return;
      start(g.lv, g.me, mv);
      g.help = h;
      this.msg(T.undone);
    };
    $('#x-res').onclick = async () => {
      const G0 = g;
      if (!(await sure(T.t.rq, T.t.resign, T.t.rn)) || dead.v || g !== G0 || g.over) return;
      g.over = {w: -g.me, k: 'res'};
      draw();
      keep();
      this.msg(`<p><b>${T.t.eRes}</b></p><div class="row">${btn('x-again', T.again, 'btn-gold')}</div>`);
      $('#x-again').onclick = () => start(g.lv, g.me);
      offer(null);
    };
    form.onsubmit = x => {
      x.preventDefault();
      const d = new FormData(form);
      start(+d.get('lv'), +d.get('me'));
      root.scrollIntoView({block: 'start'});
    };
    const o = S.old[sv];
    o ? (start(o.lv, o.me, o.mv), (g.help = o.help || 0)) : start(0, B ? B.me : 1);
  },
  // Ход соперника считает отдельный поток; если его нет — сама страница
  ask(v, g, lv, st = '') {
    const seen = {};
    g.h.forEach(h => (seen[h.key] = (seen[h.key] || 0) + 1));
    const fen = g.p.fen(),
      t0 = Date.now();
    const calc = () => new Promise(r => setTimeout(() => r(vbest(v, fen, lv, seen, st)), 30));
    const run = () =>
      new Promise(ok => {
        if (this.w === undefined || this.w === null)
          try {
            this.w = new Worker(ver('js/variants.js'));
          } catch {
            this.w = false;
          }
        if (!this.w) return calc().then(ok);
        const id = Math.random(),
          w = this.w,
          bad = () => {
            clearTimeout(tm);
            w.removeEventListener('message', on);
            calc().then(ok);
          },
          on = x => {
            if (x.data.id !== id) return;
            clearTimeout(tm);
            w.removeEventListener('message', on);
            ok(x.data.m);
          },
          tm = setTimeout(bad, 6000);
        w.addEventListener('message', on);
        w.onerror = () => {
          if (this.w === w) this.w = false;
          bad();
        };
        w.postMessage({id, v, fen, lv, seen, st});
      });
    return run().then(m => wait(Math.max(0, 450 - (Date.now() - t0))).then(() => m));
  },

  // Историческая партия: посмотреть или угадать ходы победителя
  game(root, g) {
    const t = T.gm[g.id],
      M = g.m.split(' '),
      dead = this.dead;
    let mode = 0,
      i = 0,
      ch,
      hits = 0,
      asks = 0,
      tried = 0;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${t[0]}</h1><p id="x-cnt"></p></div>`,
      `${this.crumb(g.id)}<p class="idea"><b>${t[1]}${dot()}</b> ${t[2]}</p><div class="seg modes" role="group" aria-label="${T.z.mode}">${(g.mo ? [...T.lesUi.gm, T.cp.mo] : T.lesUi.gm).map((x, k) => `<button type="button" data-t="${k}">${x}</button>`).join('')}</div><div class="msg" id="x-msg" aria-live="polite"></div><div class="tools" id="x-tools"></div><ol class="moves" id="x-moves" hidden></ol>${Camp.home(g.id) ? Rules.box('c') : ''}`,
      'exercises'
    );
    this.dress(root, setOf(g.id));
    const b = (this.b = new Board($('.bd', root)));
    b.flip(g.side === 'w');
    b.legal = legal(() => ch);
    const X = T.gx[g.id] || [{}, {}],
      num = k => Math.floor(k / 2) + 1 + (k % 2 ? '…' : '. '),
      note = k =>
        [t[3][k], X[0][k]]
          .filter(Boolean)
          .map(x => ' ' + x)
          .join('');
    // Описание хода k (считая с единицы): что произошло на доске, пояснение к партии, факт
    const tx = (() => {
        const c = new Chess(),
          o = [''];
        let pv = null;
        for (const m of M) {
          const f = c.fen(),
            r = c.move(m);
          o.push(tellC(f, m, pv, 'c'));
          pv = r;
        }
        return o;
      })(),
      sans = (() => {
        const c = new Chess();
        M.forEach(m => c.move(m));
        return ['', ...c.history()];
      })();
    // если есть авторское пояснение, рокировку и мат второй раз не расписываем
    const brief = k => {
        const n = note(k),
          x = tx[k];
        return !n
          ? x
          : /^O-O/.test(sans[k])
            ? x.split(/[:：,，]/)[0].replace(/[.।。]$/, '') + dot()
            : sans[k].endsWith('#')
              ? x.replace(T.mvd.matej, '').replace(T.mvd.mate, '').trim()
              : x;
      },
      tale = k => `<p><b>${num(k - 1)}${nt(sans[k])}</b> ${brief(k)}${note(k)}</p>`,
      fact = k => (X[1][k] ? factP(X[1][k]) : '');
    const list = () => {
      const h = ch.history();
      let o = '';
      for (let k = 0; k < h.length; k += 2)
        o += `<li><i>${k / 2 + 1}.</i><span>${nt(h[k])}</span><span>${h[k + 1] ? nt(h[k + 1]) : ''}</span></li>`;
      const el = $('#x-moves');
      el.innerHTML = o;
      el.hidden = !h.length;
      el.scrollTop = 1e6;
      $('#x-cnt').innerHTML = T.x.mv(
        Math.min(Math.floor(Math.max(0, i - 1) / 2) + 1, Math.ceil(M.length / 2)),
        Math.ceil(M.length / 2)
      );
    };
    const to = k => {
      ch = new Chess();
      let m = null;
      for (i = 0; i < k; i++) m = ch.move(M[i]);
      showPos(b, ch, m);
      b.mark();
      b.movable = '';
      b.paint();
      list();
      return m;
    };
    const view = k => {
      k = clamp(k, 0, M.length);
      to(k);
      this.msg(k ? tale(k) + (k === M.length ? `<p><b>${g.res}</b></p>` : '') + fact(k) : T.lesUi.gWatch);
      $('#g-p').disabled = !k;
      $('#g-n').disabled = k === M.length;
      if (k === M.length) auto(false);
      else if (on) tick();
    };
    // партия идёт сама: пауза зависит от длины пояснения
    let on = false;
    const tick = () => {
        clearTimeout(this.tm);
        this.tm = setTimeout(
          () => {
            if (dead.v || !on || mode) return;
            view(i + 1);
          },
          i ? clamp(900 + $('#x-msg').textContent.length * 18 * (S.lang === 'zh' ? 2.2 : 1), 1400, 7000) : 700
        );
      },
      auto = x => {
        on = x;
        if (!on) clearTimeout(this.tm);
        const a = $('#g-a');
        if (a) {
          a.textContent = on ? T.fl.pause : T.fl.play;
          a.setAttribute('aria-pressed', on);
        }
      };
    const last = () => (mode === 2 ? g.mo[0] + 2 * g.mo[1] - 1 : M.length);
    let slips = 0;
    const guess = () => {
      if (dead.v) return;
      if (i >= last()) return end();
      const c = new Chess(ch.fen()),
        w = c.move(M[i]);
      tried = 0;
      asks++;
      b.movable = g.side;
      b.paint();
      this.want = w;
      this.msg(
        (mode === 2 && i === g.mo[0]
          ? `<p><b>${T.cp.moT(g.side === 'w', g.mo[1])}</b></p><p class="tk">${T.rl.task}</p>`
          : `<p><b>${T.lesUi.gYou}</b></p>`) +
          `${i > (mode === 2 ? g.mo[0] : g.at) + 1 ? tale(i - 1) : ''}${i ? tale(i) : ''}${i > (mode === 2 ? g.mo[0] : g.at) + 1 ? fact(i - 1) : ''}${fact(i)}`
      );
    };
    const reply = () => {
      if (dead.v) return;
      if (i >= last()) return end();
      b.movable = '';
      b.paint();
      this.tm = setTimeout(() => {
        if (dead.v) return;
        const m = ch.move(M[i++]);
        b.mark();
        showPos(b, ch, m);
        list();
        guess();
      }, 700);
    };
    const end = () => {
      b.movable = '';
      b.paint();
      if (mode === 2) {
        const n = Camp.win(g.id, slips ? (slips < 3 ? 2 : 1) : 3);
        $('#x-tools').innerHTML = '';
        this.msg(
          `${Camp.stars(n)}${tale(i)}${g.cp ? '' : `<p>${t[2]}</p>`}<div class="row">${this.next(g.id)}${btn('x-all', T.cp.whole, 'btn-line')}${btn('x-again', T.again, 'btn-line')}</div>`,
          'ok'
        );
        $('#x-again').onclick = () => go(2);
        $('#x-all').onclick = () => go(0);
        Flow.win(b, 3, {stars: n, king: ch.isCheckmate() ? ch.turn() : '', t: /½/.test(g.res) ? T.fl.stage : ''});
        return;
      }
      this.done(g.id, hits === asks);
      $('#x-tools').innerHTML = '';
      this.msg(
        `<p><b>${T.lesUi.gEnd(hits, asks)}</b></p>${tale(M.length)}${fact(M.length)}<div class="row">${this.next(g.id)}${btn('x-again', T.again, 'btn-line')}</div>`,
        'ok'
      );
      $('#x-again').onclick = () => go(1);
      Flow.win(b, 2);
    };
    b.onMove = (f, x, p) => {
      const w = this.want;
      if (w.from === f && w.to === x && (!w.promotion || w.promotion === p)) {
        if (!tried) hits++;
        const m = ch.move(M[i++]);
        b.mark({[x]: 'ok'});
        showPos(b, ch, m);
        b.mark({[x]: 'ok'});
        list();
        this.msg(tale(i), 'ok');
        b.movable = '';
        b.paint();
        if (i >= last()) return end();
        this.tm = setTimeout(reply, mode === 2 ? 1100 : 700);
      } else if (mode === 2) {
        const f0 = ch.fen(),
          n0 = i,
          u = new Chess(f0).move({from: f, to: x, promotion: p});
        b.movable = '';
        b.paint();
        this.msg(T.thinking);
        Camp.judge(f0, u.lan, w).then(j => {
          if (dead.v || i !== n0 || mode !== 2) return;
          if (!j.alt) {
            tried++;
            slips++;
          }
          showPos(b, ch, ch.history({verbose: true}).pop());
          b.mark(tried > 1 ? {[w.from]: 'hint'} : {});
          if (j.ar && !j.alt) b.arrows([j.ar]);
          b.movable = g.side;
          b.paint();
          this.msg(j.t, j.alt ? '' : 'bad');
        });
      } else {
        tried++;
        showPos(b, ch, ch.history({verbose: true}).pop());
        b.mark({[w.from]: 'hint'});
        if (tried > 1) b.arrows([[w.from, w.to]]);
        b.movable = g.side;
        b.paint();
        const f0 = ch.fen(),
          u = new Chess(f0).move({from: f, to: x, promotion: p}),
          d = (() => {
            try {
              return noRisk(tellC(f0, uci(u.lan), null, 'c', true));
            } catch {
              return '';
            }
          })();
        this.msg(
          `<p><b>${nt(u.san)}${T.loc === 'zh' ? '：' : ':'}</b> ${d}</p><p>${tried > 1 ? T.lesUi.gShow : T.lesUi.gNo}</p>${tried > 1 ? `<p class="wy"><b>${nt(w.san)}${T.loc === 'zh' ? '：' : ':'}</b> ${whyC(f0, uci(w.lan))}</p>` : ''}`,
          'bad'
        );
      }
    };
    const go = k => {
      clearTimeout(this.tm);
      on = false;
      mode = k;
      $$('[data-t]', root).forEach(x => x.setAttribute('aria-pressed', +x.dataset.t === k));
      if (!k) {
        $('#x-tools').innerHTML =
          btn('g-p', T.lesUi.prev, 'btn-line') + btn('g-a', T.fl.play, 'btn-line') + btn('g-n', T.x.more, 'btn-gold');
        $('#g-p').onclick = () => {
          auto(false);
          view(i - 1);
        };
        $('#g-n').onclick = () => {
          auto(false);
          view(i + 1);
        };
        $('#g-a').onclick = () => {
          const x = !on;
          auto(x);
          if (x) {
            if (i === M.length) view(0);
            tick();
          }
        };
        auto(false);
        view(0);
      } else {
        hits = asks = slips = 0;
        $('#x-tools').innerHTML = btn('x-hint', T.hint, 'btn-line') + btn('x-new', T.x.from0, 'btn-line');
        $('#x-hint').onclick = () => {
          if (b.movable && this.want) {
            tried = 2;
            slips++;
            b.arrows([[this.want.from, this.want.to]]);
          }
        };
        $('#x-new').onclick = () => go(k);
        to(k === 2 ? g.mo[0] : g.at);
        guess();
      }
    };
    $$('[data-t]', root).forEach(x => (x.onclick = () => go(+x.dataset.t)));
    root.addEventListener(
      'keydown',
      (this.keys = x => {
        if (dead.v) return root.removeEventListener('keydown', this.keys);
        if (mode || x.target.closest('.board')) return;
        if (x.key === 'ArrowRight') {
          auto(false);
          view(i + 1);
        }
        if (x.key === 'ArrowLeft') {
          auto(false);
          view(i - 1);
        }
      })
    );
    go(g.mo && (Camp.at(g.id) || Camp.pk === g.id) ? 2 : 0);
  }
};

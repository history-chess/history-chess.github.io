// Исторические кампании: карта эпох, ступени с развилками, старинные задачи и переход дальше.
// S.cp.d — звёзды за партии и задачи, S.cp.at — кампания, по которой идёт посетитель.
// Дорога открывается только по порядку. Любую ступень можно сыграть и вне очереди (из поиска, из списка партий):
// звёзды за неё сохраняются, но засчитываются, когда до ступени дойдут. S.cp.o — то, что было открыто до этого правила: 1 открыта, 2 пройдена.
// 30 декабря 2026 года часть ступеней переехала в кампании своего времени. S.cp.ps — сколько первых ступеней было пройдено по прежним дорогам (WAS).
S.cp = Object.assign({d: {}, at: ''}, S.cp);
const campOf = id => CAMPS.find(c => c.id === id),
  campHas = (c, k) => c.rows.some(r => r.includes(k)),
  isCamp = h => h === 'campaigns' || (h.startsWith('c-') && !!campOf(h.slice(2))) || !!OLDP[h];
const WAS = {
  india: 'l-india|cl-ind1|g-mohesh d-harsha|cl-ind2|g-sultan g-anand|d-akbar',
  baghdad: 'cl-shat1|cl-h55|cl-dilaram d-khosrow|cl-armies|d-adli d-timur|cl-wheel|d-suli',
  china: 'l-china|cl-chi1|d-suntzu g-liu|cl-chi2|g-ding|d-wen',
  renaissance: 'g-amor|g-damiano|d-teresa d-lucena|g-lopez|d-lopez g-polerio|g-fool|g-gift|g-greco g-smother|d-greco',
  enlight: 'g-legal|d-charles d-franklin|g-bowdler|g-smith|d-philidor g-remusat|g-turk|d-turk g-bertrand|d-napoleon',
  machines: 'g-deepblue|r-kasparov|g-db97|g-topalov|g-fritz|g-alphazero|r-phil'
};
const Camp = {
  // сколько звёзд за ступень; пройдена ли она (проигранный дважды поединок тоже пропускает дальше)
  st(k) {
    if (k.startsWith('d-')) {
      const w = S.du.w[k.slice(2)];
      return w ? (w > 1 ? 3 : 2) : 0;
    }
    return S.cp.d[k] || (exDoneAny(k) ? 3 : 0);
  },
  past(k) {
    return this.st(k) > 0 || (k.startsWith('d-') && (S.du.n[k.slice(2)] || 0) > 1);
  },
  was(c) {
    if (!S.cp.o) {
      const fin = x => x.rows[x.rows.length - 1].some(k => this.past(k)),
        O = {};
      if (Object.keys(S.cp.d).length || S.cp.at)
        for (const x of CAMPS) {
          const op = !x.need.length || x.need.some(id => fin(campOf(id))) || x.rows.flat().some(k => S.cp.d[k]);
          if (op && fin(x)) O[x.id] = 2;
          else if (op && x.need.length) O[x.id] = 1;
        }
      S.cp.o = O;
    }
    return S.cp.o[c.id] || 0;
  },
  done(r) {
    return r.some(k => this.past(k));
  },
  // пройденное по прежним дорогам не закрывается: конченая кампания остаётся конченой, начатая — открытой до той же ступени
  moved() {
    if (S.cp.ps) return;
    const now = CAMPS.map(c => c.rows);
    CAMPS.forEach(c => {
      c.rows = WAS[c.id]
        ? WAS[c.id].split('|').map(r => r.split(' '))
        : c.rows.map(r => r.filter(k => !/^g-(mohesh|sultan|liu)$/.test(k)));
    });
    this.was(CAMPS[0]);
    const ps = {},
      fin = [];
    S.cp.ps = {};
    for (const c of CAMPS) {
      if (!WAS[c.id] || !this.open(c)) continue;
      const i = c.rows.findIndex(r => !this.done(r)),
        n = i < 0 ? c.rows.length : i;
      if (i < 0) fin.push(c.id);
      else if (n) ps[c.id] = c.id === 'machines' && n > 5 ? n + 1 : n;
    }
    CAMPS.forEach((c, i) => (c.rows = now[i]));
    fin.forEach(id => (S.cp.o[id] = 2));
    S.cp.ps = ps;
  },
  open(c) {
    return !c.need.length || this.was(c) > 0 || c.need.some(id => this.over(campOf(id)));
  },
  row(c, i) {
    return (
      this.open(c) &&
      (this.was(c) === 2 || c.rows.slice(0, i).every((r, j) => j < ((S.cp.ps || {})[c.id] || 0) || this.done(r)))
    );
  },
  over(c) {
    return this.was(c) === 2 || (this.done(c.rows[c.rows.length - 1]) && this.row(c, c.rows.length - 1));
  },
  reach(c, k) {
    return this.row(
      c,
      c.rows.findIndex(r => r.includes(k))
    );
  },
  // последняя ступень кампании, по которой идут
  boss(k) {
    const c = campOf(S.cp.at);
    return !!c && c.rows[c.rows.length - 1].includes(k);
  },
  sum(c) {
    return [
      c.rows.reduce((n, r, i) => n + (this.row(c, i) ? r.reduce((m, k) => m + this.st(k), 0) : 0), 0),
      c.rows.flat().length * 3
    ];
  },
  // кампания, к которой относится страница: та, по которой идут, иначе первая подходящая
  home(k) {
    const a = campOf(S.cp.at);
    return a && campHas(a, k) ? a : [...CAMPS].reverse().find(c => campHas(c, k));
  },
  at(k) {
    const a = campOf(S.cp.at);
    return !!a && campHas(a, k);
  },
  // куда идти: первая открытая и не пройденная ступень
  goal(c) {
    for (let i = 0; i < c.rows.length; i++)
      if (!c.rows[i].some(k => this.past(k))) return this.row(c, i) ? c.rows[i][0] : null;
    return c.rows.flat().find(k => !this.past(k)) || null;
  },
  next(k) {
    if (!this.at(k)) return '';
    const c = campOf(S.cp.at);
    if (!this.reach(c, k)) return `<a class="btn btn-gold" href="#c-${c.id}">${T.cp.n[c.id][0]}</a>`;
    const i = c.rows.findIndex(r => r.includes(k)),
      r = c.rows[i + 1],
      nx = CAMPS.filter(x => x.need.includes(c.id) && !this.over(x));
    if (r && this.past(k))
      return r.length > 1
        ? `<a class="btn btn-gold" href="#c-${c.id}">${T.cp.fork}</a>`
        : `<a class="btn btn-gold" href="#${r[0]}">${T.x.next(titleOf(r[0]))}</a>`;
    if (!r && nx[0]) return `<a class="btn btn-gold" href="#c-${nx[0].id}">${T.cp.on(T.cp.n[nx[0].id][0])}</a>`;
    return `<a class="btn btn-gold" href="#c-${c.id}">${T.cp.n[c.id][0]}</a>`;
  },
  win(k, n) {
    S.cp.d[k] = Math.max(S.cp.d[k] || 0, n);
    save();
    return n;
  },
  stars: (n, big = true) =>
    `<p class="stars${big ? ' big' : ''}" role="img" aria-label="${T.cp.stars(n, 3)}">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</p>`,
  kind: k =>
    k.startsWith('d-') ? 'd' : k.startsWith('l-') ? 'l' : k.startsWith('r-') || BATTLES[k] ? 'r' : OLDP[k] ? 'p' : 'm',
  sub(k) {
    const t = T.cp.k[this.kind(k)];
    if (k.startsWith('d-')) return duP(duOf(k.slice(2))).y;
    if (OLDP[k]) return T.cp.p[k][1];
    if (BATTLES[k]) return T.cp.b[k][1];
    if (this.kind(k) === 'm') return T.gm[k][1];
    return t;
  },

  open_(root, h) {
    this.dead = {v: false};
    if (h === 'campaigns') return this.world(root);
    if (OLDP[h]) return this.old(root, h);
    this.page(root, campOf(h.slice(2)));
  },
  leave() {
    if (this.dead) this.dead.v = true;
    clearTimeout(this.tm);
  },
  msg(h, c) {
    say($('#x-msg'), h, c);
  },

  // три кампании для главной: где остановились и куда можно войти
  picks() {
    const o = CAMPS.filter(c => this.open(c) && !this.over(c)),
      a = campOf(S.cp.at),
      L = [...(a && o.includes(a) ? [a] : []), ...o, ...CAMPS.filter(c => !this.open(c))];
    return [...new Set(L)].slice(0, 4);
  },
  card(c) {
    const t = T.cp.n[c.id],
      o = this.open(c),
      [a, b] = this.sum(c),
      e = this.over(c),
      first = c.rows[c.rows.length - 1][0];
    return `<a class="cm${o ? '' : ' lock'}${e ? ' won' : ''}" href="#c-${c.id}"><img class="cm-i" src="${Cine.img(c.id, '-s')}" width="480" height="270" alt="" loading="lazy"><span class="cm-f">${this.pic(first)}</span><span class="cm-t"><b>${t[0]}</b><span>${this.num(c)}${t[1]}</span>${o ? `<i style="--w:${Math.round((a / b) * 100)}%"></i><em>${e ? T.cp.done + (S.lang === 'zh' ? '，' : ', ') : ''}${T.cp.stars(a, b)}</em>` : `<em>${T.cp.lock(c.need.map(id => T.cp.n[id][0]))}</em>`}</span></a>`;
  },
  // номер главы римскими цифрами
  num: c =>
    `<span class="cm-r">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][CAMPS.indexOf(c)]}</span>`,
  // рисунок ступени: портрет соперника или знак вида
  pic(k) {
    if (k.startsWith('d-')) return face(duOf(k.slice(2)));
    const g = {
      l: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>',
      p: '<path d="M5 3h14v18H5zM8 7h8M8 11h8M8 15h5"/>',
      m: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
      r: '<path d="M12 3a9 9 0 1 1-8.500 6M3 3v6h6M12 7v5l4 2"/>'
    }[this.kind(k)];
    return `<svg class="kd" viewBox="0 0 24 24" aria-hidden="true">${g}</svg>`;
  },
  world(root) {
    const t = T.cp,
      G = [
        ['india'],
        ['baghdad', 'china'],
        ['spain'],
        ['renaissance'],
        ['enlight'],
        ['romantic'],
        ['vienna', 'golden'],
        ['coldwar'],
        ['machines'],
        ['phil']
      ];
    const all = CAMPS.map(c => this.sum(c)).reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]);
    root.innerHTML = `<article class="cat camp"><h1>${t.t}</h1><p class="lede">${t.l}</p>${campHow()}<p class="cm-sum">${t.stars(...all)} <a href="#profile">${T.pf.t}</a></p><div class="road">${G.map(r => `<div class="rd${r.length > 1 ? ' two' : ''}">${r.map(id => this.card(campOf(id))).join('')}</div>`).join('')}</div></article>`;
  },

  page(root, c) {
    const t = T.cp,
      n = t.n[c.id],
      o = this.open(c);
    if (o && S.cp.at !== c.id) {
      S.cp.at = c.id;
      save();
    }
    const [a, b] = this.sum(c),
      go = this.goal(c),
      any = c.rows.flat().some(k => this.past(k)),
      e = this.over(c),
      q = Prof.chal,
      ch = q && q.at === 'c-' + c.id ? `<p class="cm-ch">${T.pf.beat(esc(Prof.name(q.n)), q.a, q.b)}</p>` : '';
    const node = (k, i, on) => {
      const s = this.st(k),
        ds = s || this.past(k),
        last = i === c.rows.length - 1;
      return `<a class="nd${on ? '' : ' lock'}${ds ? ' did' : ''}${k === go ? ' here' : ''}${last ? ' boss' : ''}" href="#${k}"${on ? '' : ' data-shut'}><span class="nd-p">${this.pic(k)}</span><span class="nd-t"><small>${last && k.startsWith('d-') ? t.boss : t.k[this.kind(k)]}</small><b>${titleOf(k)}</b><span>${this.sub(k)}</span></span>${on || s ? this.stars(s, false) : ''}</a>`;
    };
    root.innerHTML = `<article class="cat camp"><p class="crumb"><a href="#campaigns">${t.t}</a></p><h1>${n[0]}</h1><p class="cm-y">${this.num(c)}${n[1]}</p>${ch}${Cine.box(c.id)}<p class="lede dc">${n[2]}</p>
      ${o ? `<div class="row cm-go">${go ? `<a class="btn btn-gold" href="#${go}">${any ? t.cont : t.go}</a>` : ''}<span class="cm-sum">${t.stars(a, b)}</span>${a ? `<button type="button" class="pf-s" id="c-sh">${T.pf.share}</button>` : ''}</div>` : `<p class="cm-lock">${t.lock(c.need.map(id => `<a href="#c-${id}">${t.n[id][0]}</a>`))}</p>`}
      ${e ? `<p class="cm-end">${n[3]}</p>` : any ? '' : campHow()}
      <ol class="stg">${c.rows
        .map((r, i) => {
          const on = this.row(c, i);
          return `<li class="${on ? 'on' : ''}${r.length > 1 ? ' fork' : ''}">${r.length > 1 ? `<p class="fk">${t.or}</p>` : ''}<div>${r.map(k => node(k, i, on)).join('')}</div></li>`;
        })
        .join('')}</ol>
      ${c.id === 'spain' ? Leaf.card('cl-ms40') : ''}
      ${
        CAMPS.some(x => x.need.includes(c.id))
          ? `<h2>${t.after}</h2><div class="road">${`<div class="rd two">${CAMPS.filter(x => x.need.includes(c.id))
              .map(x => this.card(x))
              .join('')}</div>`}</div>`
          : ''
      }</article>`;
    const sh = $('#c-sh');
    if (sh) sh.onclick = () => Prof.share(c);
    // закрытая ступень говорит, чего ей не хватает, и предлагает сыграть вне очереди
    $$('[data-shut]', root).forEach(a =>
      a.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        $$('.nd-why', root).forEach(x => x.remove());
        const p = document.createElement('p');
        p.className = 'nd-why';
        p.setAttribute('role', 'status');
        p.innerHTML = `${o ? t.shut : t.lock(c.need.map(id => t.n[id][0])) + dot()} <a href="${a.getAttribute('href')}" data-k="${a.dataset.k || a.getAttribute('href').slice(1)}">${t.peek}</a> ${t.keep}`;
        a.after(p);
        $('a', p).onclick = () => {
          this.pk = $('a', p).dataset.k;
        };
        if (!Flow.calm())
          a.animate(
            {transform: ['none', 'translateX(-5px)', 'translateX(5px)', 'translateX(-3px)', 'none']},
            {duration: 320}
          );
      })
    );
  },

  // Строка «Кампания …, ступень …» на странице любой ступени
  strip(k) {
    const c = this.home(k);
    if (!c || (isCamp(k) && !OLDP[k])) return;
    const i = c.rows.findIndex(r => r.includes(k)),
      s = $('.play-side', view);
    if (!s) return;
    const p = document.createElement('p');
    p.className = 'crumb cm-b';
    p.innerHTML = `<a href="#c-${c.id}">${T.cp.n[c.id][0]}</a>, ${T.cp.step(i + 1, c.rows.length)}`;
    if (!window.SNAP && !this.row(c, i)) p.insertAdjacentHTML('beforeend', `<small>${T.cp.free}</small>`);
    s.prepend(p);
  },

  // Оценка хода, который отличается от партии: не хуже — значит, «тоже хорошо»
  async judge(fen, u, want) {
    const c = new Chess(fen),
      m = c.move(uci(u));
    let t = '';
    try {
      t = noRisk(tellC(fen, uci(u), null, 'c', true));
    } catch {}
    const nm = `<b>${nt(m.san)}${T.loc === 'zh' ? '：' : ':'}</b>`,
      no = T.lesUi.gNo;
    try {
      const a = await Engine.search(fen, {go: 'movetime 350', mpv: 2, tag: 'cp'});
      let z = null,
        sc = 1e4;
      if (!c.isGameOver()) {
        z = await Engine.search(
          line(
            fen,
            (() => {
              const q = new Chess(fen);
              q.move(uci(u));
              return q;
            })()
          ),
          {go: 'movetime 350', tag: 'cp'}
        );
        sc = -Engine.score(z.lines[0]);
      } else if (!c.isCheckmate()) sc = 0;
      const d = Engine.win(Engine.score(a.lines[0])) - Engine.win(sc);
      if (c.isCheckmate() || d < 5) return {alt: true, t: `<p>${nm} ${t}</p><p>${T.cp.alt}</p>`};
      if (z && z.lines[0]) {
        const w = wrongWhy(fen, m, z.lines[0], uciOf(want), null);
        return {t: `<p><b>${T.co.no(nt(m.san))}</b> ${w.t}</p><p>${no}</p>`, ar: w.ar};
      }
    } catch (e) {
      if (e && e.message === 'cancel') return {alt: true, t: ''};
    }
    return {t: `<p>${nm} ${t}</p><p>${no}</p>`};
  },

  // Старинная задача: мат по правилам своего времени, ходы соперника вынуждены или лучшие
  old(root, k) {
    const D = OLDP[k],
      t = T.cp.p[k],
      xq = D.v === 'china',
      e = ERAS[xq ? 1 : D.v === 'europe' ? 2 : 0],
      M = D.s.split(' '),
      need = (M.length + 1) / 2,
      dead = this.dead,
      set = D.v === 'india' ? 'india' : xq ? 'china' : 'c';
    let p, i, slips, prev;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${t[0]}</h1><p id="x-cnt"></p></div>`,
      `<p class="idea"><b>${t[1]}${dot()}</b> ${t[2]}</p><div class="msg" id="x-msg" aria-live="polite"></div><div class="tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-new', T.restart, 'btn-line')}</div>
      ${Leaf.side(k)}${Rules.box(D.v)}`,
      'exercises'
    );
    Rules.first(D.v);
    if (xq) Era.signs.call(this, root);
    else Era.dress.call(this, root, e);
    const b = (this.b = new Board($('.bd', root), xq ? {nc: 9, nr: 10} : {})),
      find = u =>
        p.legal().find(z => {
          const m = p.mv(z);
          return m.from + m.to === u;
        }),
      me0 = D.f.split(' ')[1],
      nm = T.era[D.v === 'shatranj' ? 'india' : D.v].nm;
    const draw = (l, a = true) => {
      b.set(p.fen(), {last: l, check: p.check(), anim: a});
      $('#x-cnt').textContent = T.cp.mv(Math.min(Math.floor(i / 2) + 1, need), need);
    };
    const push = u => {
      const x = find(u),
        tx = tellV(p, x, prev, set, i);
      const m = p.mv(x);
      p.make(x);
      prev = m.cap ? m.to : null;
      i++;
      return tx;
    };
    const ask = (h = '') => {
      b.movable = me0;
      b.paint();
      this.msg(
        h +
          `<p><b>${T.cp.mate(xq ? (me0 === 'w' ? T.old.red[0] : T.old.red[1]) : T.old.white[me0 === 'w' ? 0 : 1], Math.ceil((M.length - i) / 2))}</b></p>` +
          (h ? '' : `<p class="tk">${T.rl.task}</p>`)
      );
    };
    const end = tx => {
      b.movable = '';
      b.paint();
      const n = this.win(k, slips ? (slips < 3 ? 2 : 1) : 3);
      this.msg(
        `${this.stars(n)}<p>${tx}</p><p>${t[3]}</p><div class="row">${this.next(k) || `<a class="btn btn-gold" href="#c-${this.home(k).id}">${T.cp.n[this.home(k).id][0]}</a>`}${btn('x-again', T.again, 'btn-line')}</div>`,
        'ok'
      );
      $('#x-again').onclick = start;
      Flow.win(b, 3, {stars: n, king: p.t > 0 ? 'w' : 'b'});
    };
    const start = () => {
      clearTimeout(this.tm);
      p = new VPos(D.v, D.f);
      i = 0;
      slips = 0;
      prev = null;
      b.mark();
      b.arrows([]);
      b.flip(me0 === 'w');
      draw(null, false);
      ask();
    };
    b.legal = s =>
      p
        .legal()
        .map(m => p.mv(m))
        .filter(m => m.from === s);
    const base = b.pick.bind(b);
    b.pick = s => {
      base(s);
      const x = b.pos[s];
      if (x && b.movable) {
        const mv = D.v === 'shatranj' ? {...T.era.india.mv} : T.era[D.v].mv;
        const el =
          $('#x-pc') ||
          (() => {
            const q = document.createElement('p');
            q.id = 'x-pc';
            q.className = 'note';
            $('#x-msg').after(q);
            return q;
          })();
        el.innerHTML = `<b>${nm[x[1]]}</b> ${mv[x[1]]}`;
      }
    };
    b.onMove = (f, to) => {
      const u = f + to;
      b.arrows([]);
      if (u === M[i] || (D.alt && D.alt[i] === u)) {
        const tx = push(u);
        b.mark();
        draw([f, to]);
        b.movable = '';
        b.paint();
        if (i >= M.length) return end(tx);
        this.msg(`<p>${tx}</p>`, 'ok');
        this.tm = setTimeout(() => {
          if (dead.v) return;
          const r = M[i],
            q = push(r);
          draw(two(r));
          ask(`<p><b class="who">${T.he}${T.loc === 'zh' ? '：' : ':'}</b> ${q}</p>`);
        }, 900);
        return;
      }
      // выигрывает и другой ход: ошибкой не считаем, просим найти тот, что в рукописи
      if (D.also && D.also[i] === u) {
        draw(null);
        b.movable = me0;
        b.paint();
        return this.msg(`<p><b>${f} – ${to}${T.loc === 'zh' ? '：' : ':'}</b> ${T.cp.also}</p>`, 'ok');
      }
      slips++;
      const x = find(u),
        q = p.copy();
      q.make(x);
      const L = q.legal(),
        chk = q.check(),
        el = L.length && q.mv(L[0]);
      draw(null);
      b.movable = me0;
      b.paint();
      this.msg(
        `<p><b>${f} – ${to}${T.loc === 'zh' ? '：' : ':'}</b> ${!chk ? T.cp.quiet : el ? T.cp.esc(nm[VT[Math.abs(q.b[q.idx(el.from)])]], el.to) : T.cp.slow}</p><p>${T.cp.try_}</p>`,
        'bad'
      );
    };
    $('#x-hint').onclick = () => {
      if (!b.movable || i >= M.length) return;
      slips++;
      const u = M[i];
      b.arrows([two(u)]);
    };
    $('#x-new').onclick = start;
    start();
  }
};
const exDoneAny = k =>
    k.startsWith('r-') || isNew(k) ? !!S.ex[k] : EXERCISES.some(e => e.id === k) ? exDone(k) : false,
  // ход «e10c9» на две клетки: у сянци десять горизонталей
  two = u => /^(\D\d+)(.+)$/.exec(u).slice(1),
  uciOf = m => m.lan || m.from + m.to + (m.promotion || '');

// Кабинет: звание, дневной список, достижения, сохранение по коду, цифры, карточка для друзей и перенос.
const Prof = {
  // ссылка «бросает вызов» запоминается до того, как адрес приведут в порядок
  chal: (() => {
    const m = /^#v=(\d{1,2})\.(\d{1,2})\.?(.*)$/.exec(location.hash);
    if (!m || +m[1] > +m[2]) return null;
    let n = '';
    try {
      n = decodeURIComponent(m[3]);
    } catch {}
    return {a: +m[1], b: +m[2], n, at: keyHere()};
  })(),
  come: (() => {
    const m = /^#p=([\w-]{8,})$/.exec(location.hash);
    return m && m[1];
  })(),
  code: (/^#k=([\w-]{8,24})$/.exec(location.hash) || [])[1],
  name: s =>
    String(s || '')
      .normalize('NFC')
      .replace(/[^\p{L}\p{M}\p{N} .’'-]/gu, '')
      .trim()
      .slice(0, 24),
  // S.rh: день → [рейтинг задач, рейтинг партий]; записывается при каждом сохранении (js/core.js)
  day: k => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d) / 864e5;
  },
  days() {
    return Object.keys(S.rh || {})
      .map(this.day)
      .sort((a, b) => a - b);
  },
  // самая длинная и текущая цепочка дней
  run() {
    const D = this.days();
    let best = 0,
      n = 0,
      p = -9;
    for (const d of D) {
      n = d === p + 1 ? n + 1 : 1;
      p = d;
      best = Math.max(best, n);
    }
    return [D.length && this.day(today()) - p < 2 ? n : 0, best];
  },
  stars: () => CAMPS.map(c => Camp.sum(c)).reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]),
  won: f => DUELS.concat(MASTERS, PHIL).filter((d, i, a) => a.indexOf(d) === i && S.du.w[d.id] && (!f || f(d))),
  boss: c => (c.rows[c.rows.length - 1][0].startsWith('d-') ? c.rows[c.rows.length - 1][0].slice(2) : 'philidor'),
  date: k => {
    const [y, m, d] = String(k).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(T.loc, {day: 'numeric', month: 'long', year: 'numeric'});
  },
  // ---- сегодня: сколько сделано с начала дня ----
  tally() {
    const sum = (o, f) => Object.values(o || {}).reduce((n, v) => n + (+f(v) || 0), 0);
    return {
      p: S.ps ?? S.pn,
      g: S.tn + ((S.on || {}).n || 0) + sum(S.du.n, v => v),
      e: sum(S.ex, v => (v && v.n) || 1) + sum(S.u, v => v.n) + sum(S.od, v => v.n) + Object.keys(S.op).length
    };
  },
  morning() {
    if (!S.td || S.td.d !== today()) S.td = {d: today(), ...this.tally()};
  },
  // ---- портрет ----
  // звери и фигуры лежат в img/av (рисует build/av.js), люди — все соперники сайта
  BEASTS: 'owl lion tiger cat wolf fox bear panda elephant eagle raven hare dog deer hedgehog dragon'.split(' '),
  MEN: ['w', 'b'].flatMap(c => ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'].map(x => c + '-' + x)),
  FOLK: DUELS.concat(PHIL, MASTERS)
    .map(d => d.id)
    .filter((x, i, a) => a.indexOf(x) === i),
  PAWN: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 33v-3c4-2 5-6 5-10h-3l3-3a6.500 6.500 0 1 1 6 0l3 3h-3c0 4 1 8 5 10v3z" fill="#F6EBD0" stroke="#241c16" stroke-width="1.800" stroke-linejoin="round"/><circle cx="17.800" cy="11.500" r="1.200" fill="#241c16"/><circle cx="22.200" cy="11.500" r="1.200" fill="#241c16"/></svg>',
  all() {
    return (this.all_ = this.all_ || [...this.BEASTS, ...this.MEN, ...this.FOLK]);
  },
  face(a, x = '') {
    return this.all().includes(a)
      ? `<img src="${ROOT}img/${this.FOLK.includes(a) ? '' : 'av/'}${a}.svg" alt="" width="120" height="120"${x}>`
      : this.PAWN;
  },
  // чей это портрет
  called(a) {
    return T.av[a] || (this.FOLK.includes(a) ? duP(duOf(a)).n : '');
  },
  pic() {
    return this.face(S.set.av || 'w-pawn');
  },
  badge() {
    const e = $('#me');
    if (!e) return;
    e.innerHTML = this.pic();
    e.setAttribute('aria-label', T.pf.nav);
    e.title = T.pf.nav;
  },
  // ---- кабинет ----
  leave() {
    this.root = null;
  },
  open_(root) {
    const t = T.pf,
      c = T.cb,
      s = t.s,
      [a, b] = this.stars(),
      ex = Object.keys(S.ex).filter(k => S.ex[k]).length,
      over = CAMPS.filter(c => Camp.over(c)),
      [run] = this.run();
    if (navigator.storage && navigator.storage.persist && !window.SNAP) navigator.storage.persist().catch(() => {});
    Awards.check(true);
    const tile = (n, v, x = '') => `<div><dt>${n}</dt><dd>${v}</dd>${x ? `<small>${x}</small>` : ''}</div>`;
    root.innerHTML = `<article class="cat prof"><h1>${t.t}</h1><p class="lede">${t.l}</p><div id="pf-come"></div>
      <section class="cb-h"><button type="button" class="cb-av" id="cb-av" aria-label="${c.av}">${this.pic()}</button><div class="cb-w"><input id="cb-n" maxlength="24" autocomplete="nickname" aria-label="${c.nm}" placeholder="${c.nm}" value="${esc(this.name(S.set.nm))}"><div id="cb-r"></div></div></section>
      <div class="cb-2"><section class="cb-t"><h2>${c.td}</h2><ul id="cb-d"></ul><h2>${c.go}</h2><ul class="cb-g" id="cb-g"></ul></section><section class="cb-s" id="cb-s"></section></div>
      <h2>${t.aw}</h2><p class="note">${c.pts}</p><div id="cb-a"></div>
      <h2 id="wrd">${T.ow.t}</h2><div id="cb-o">${Wear.shelf()}</div>
      <h2>${c.st}</h2><dl class="pf-n">${tile(s.pr, S.pn ? Math.round(S.pr) : '—', S.pn ? t.sn(S.ps ?? S.pn) : '')}${tile(s.tr, S.tn ? Math.round(S.tr) : '—', S.tn ? `${t.gn(S.tn)}${dot()} ${rank(S.tr)}` : '')}${tile(s.st, a, t.of(a, b))}${tile(s.cp, over.length, t.of(over.length, CAMPS.length))}${tile(s.du, this.won().length)}${S.on ? tile(T.on.st, S.on.n, T.on.won(S.on.w)) : ''}${tile(s.ex, ex)}${tile(s.best, S.best)}${tile(s.run, run)}</dl>
      <div class="pf-2"><section><h2>${t.ch}</h2><div id="pf-g"></div></section><section><h2>${t.th}</h2>${this.themes()}</section></div>
      <h2>${t.camps}</h2><ul class="pf-c">${CAMPS.map(c => {
        const [x, y] = Camp.sum(c),
          o = Camp.over(c);
        return `<li class="${o ? 'won' : x ? '' : 'dim'}"><a href="#c-${c.id}">${face(duOf(this.boss(c)))}<b>${T.cp.n[c.id][0]}</b><span>${T.cp.stars(x, y)}</span></a>${x ? `<button type="button" class="pf-s" data-sh="${c.id}">${t.share}</button>` : ''}</li>`;
      }).join('')}</ul>
      <details class="pf-m" id="pf-m"><summary><h2>${t.mv}</h2></summary><p>${t.mvd}</p><p class="row">${btn('pf-l', t.ml, 'btn-gold')}${btn('pf-f', t.mf, 'btn-line')}<label class="btn btn-line">${t.mo}<input type="file" id="pf-o" accept=".json,application/json" class="sr"></label></p><p id="pf-r" role="status"></p></details></article>`;
    this.root = root;
    this.live();
    this.box();
    this.graph($('#pf-g'));
    const say = (m, c = '') => {
      const e = $('#pf-r');
      e.className = c;
      e.textContent = m;
    };
    $('#cb-n').oninput = e => {
      S.set.nm = this.name(e.target.value);
      save();
    };
    $('#cb-n').onkeydown = e => {
      if (e.key === 'Enter') e.target.blur();
    };
    $('#cb-av').onclick = () => this.faces();
    $('#cb-a').onclick = e => {
      const b = e.target.closest('[data-ac]');
      if (b) Awards.show(b.dataset.ac);
    };
    $('#cb-o').onclick = e => {
      const b = e.target.closest('[data-h]');
      if (!b) return;
      Wear.pick(b.dataset.h);
      $$('[data-h]', $('#cb-o')).forEach(x => x.setAttribute('aria-pressed', x === b));
    };
    $$('[data-sh]', root).forEach(b => (b.onclick = () => this.share(campOf(b.dataset.sh))));
    $('#pf-l').onclick = async () => {
      const u = linkTo('profile') + '#p=' + (await this.pack()),
        n = {title: 'History Chess', url: u};
      if (navigator.share && matchMedia('(pointer:coarse)').matches)
        try {
          return await navigator.share(n);
        } catch (e) {
          if (e.name === 'AbortError') return;
        }
      (await this.copy(u)) && say(t.cop, 'ok');
    };
    $('#pf-f').onclick = () =>
      this.save(new Blob([JSON.stringify(this.data())], {type: 'application/json'}), 'history-chess.json');
    $('#pf-o').onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      let ok = false;
      try {
        ok = f.size < 5e6 && this.merge(JSON.parse(await f.text()));
      } catch {}
      if (ok) {
        this.again();
        $('#pf-m').open = true;
        $('#pf-r').textContent = t.ok;
        $('#pf-r').className = 'ok';
      } else say(t.no, 'bad');
    };
    this.visit();
  },
  again() {
    if (!this.root) return;
    this.open_(this.root);
    linkify(this.root);
  },
  // всё, что меняется по ходу дела: звание, дневной список, полка
  live() {
    if (!this.root) return;
    const c = T.cb,
      r = Awards.rank(),
      n = this.tally(),
      d = S.td || {p: 0, g: 0, e: 0},
      it = (k, t, a, b, x = '') =>
        `<li class="${a >= b ? 'ok' : ''}"><a href="#${k}"${x}><i aria-hidden="true"></i>${t}${b > 1 ? `<em>${Math.min(a, b)} / ${b}</em>` : ''}</a></li>`;
    $('#cb-r').innerHTML =
      `<p class="cb-k"><i class="pc-g" aria-hidden="true">${'♟♞♝♜♛♚'[r.i]}\uFE0E</i><b>${c.rk[r.i]}</b></p><p class="cb-b" title="${esc(c.pts)}"><i style="--w:${r.b ? ((r.p - r.a) / (r.b - r.a)) * 100 : 100}%"></i></p><p class="note">${r.b ? c.nx(c.rk[r.i + 1], r.b - r.p) : c.top}</p>`;
    $('#cb-d').innerHTML =
      it('', c.dy, S.day === today() ? 1 : 0, 1) +
      it('tasks', c.p5, n.p - d.p, 5) +
      it('trainer', c.g1, n.g - d.g, 1) +
      it('exercises', c.e1, n.e - d.e, 1);
    // на чём остановились
    const L = [],
      cp = campOf(S.cp.at),
      go = cp && Camp.open(cp) && Camp.goal(cp),
      ls = LESSONS.find(l => !S.ex[l.id]),
      ms = Object.values(S.miss).filter(m => m.due <= Date.now()).length;
    if (go)
      L.push([go, c.cp, T.cp.n[cp.id][0], `<img src="${Cine.img(cp.id, '-s')}" alt="" width="480" height="270">`]);
    if (ls && !(go && S.pn > 30))
      L.push([ls.id, c.ls, T.les[ls.id][0], `<img src="${Awards.img('les')}" alt="" width="256" height="256">`]);
    if (ms) L.push(['tasks', c.ms, ms, `<img src="${Awards.img('od')}" alt="" width="256" height="256">`, 1]);
    if (!go)
      L.push([
        'campaigns',
        T.cp.t,
        T.cp.go || T.fm.go,
        `<img src="${Cine.img('home', '-s')}" alt="" width="480" height="270">`
      ]);
    $('#cb-g').innerHTML = L.slice(0, 3)
      .map(
        ([k, h, x, i, m]) =>
          `<li><a href="#${k}"${m ? ' data-rep' : ''}>${i}<span><small>${h}</small><b>${x}</b></span></a></li>`
      )
      .join('');
    const rep = $('[data-rep]', this.root);
    if (rep) rep.addEventListener('click', () => (Tasks.want = 'repeat'), true);
    $('#cb-a').innerHTML = Awards.shelf();
    linkify(this.root);
  },
  faces() {
    const d = document.createElement('dialog');
    d.className = 'avd';
    d.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>${T.cb.av}</h2>${[this.BEASTS, this.MEN, this.FOLK]
      .map(
        (L, i) =>
          `<h3>${T.avg[i]}</h3><div class="avs">${L.map(f => `<button type="button" data-f="${f}" aria-label="${esc(this.called(f))}" title="${esc(this.called(f))}">${this.face(f, ' loading="lazy"')}</button>`).join('')}</div>`
      )
      .join('')}<button class="btn btn-line">${T.fm.close}</button></form>`;
    document.body.append(d);
    $$('[data-f]', d).forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.f === (S.set.av || 'w-pawn'));
      b.onclick = () => {
        S.set.av = b.dataset.f;
        save();
        this.badge();
        if ($('#cb-av')) $('#cb-av').innerHTML = this.pic();
        d.close();
      };
    });
    d.onclose = () => d.remove();
    d.onclick = e => {
      if (e.target === d) d.close();
    };
    d.showModal();
    Flow.dlg(d);
  },
  // ---- сохранение ----
  when(t) {
    const m = (Date.now() - t) / 6e4;
    if (m < 1) return T.cb.now;
    const f = new Intl.RelativeTimeFormat(T.loc, {numeric: 'auto'});
    return m < 60
      ? f.format(-Math.round(m), 'minute')
      : m < 1440
        ? f.format(-Math.round(m / 60), 'hour')
        : new Date(t).toLocaleDateString(T.loc, {day: 'numeric', month: 'long'});
  },
  box(note = '', bad = '') {
    const e = $('#cb-s'),
      c = T.cb;
    if (!e) return;
    const m = Cloud.m;
    if (!Cloud.can() && !window.SNAP) {
      e.innerHTML = `<h2>${c.t}</h2><p>${c.dead}</p>`;
      return;
    }
    if (!m) {
      e.innerHTML = `<h2>${c.t}</h2><p>${c.l}</p><p class="row">${btn('cs-mk', c.mk, 'btn-gold')}${btn('cs-hv', c.hv, 'btn-line')}</p><form id="cs-f" hidden><input id="cs-i" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" aria-label="${c.en}" placeholder="XXXX-XXXX-XXXX"><button class="btn btn-gold">${c.ok}</button></form><p id="cs-m" role="status" class="${bad}">${note || (Cloud.st === 'gone' ? c.gone : '')}</p><p class="note">${c.pr}</p>`;
      $('#cs-mk').onclick = async () => {
        $('#cs-mk').disabled = true;
        await Cloud.start();
        this.box();
        $('#cb-s h2').scrollIntoView({block: 'start', behavior: Flow.calm() ? 'auto' : 'smooth'});
      };
      $('#cs-hv').onclick = () => {
        $('#cs-f').hidden = false;
        $('#cs-i').focus();
      };
      $('#cs-f').onsubmit = async ev => {
        ev.preventDefault();
        const s = $('#cs-m');
        s.className = '';
        s.textContent = '…';
        const r = await Cloud.enter($('#cs-i').value);
        if (r) {
          s.className = 'bad';
          s.textContent = r === 'bad' ? c.bad : c.off;
        } else {
          this.again();
          this.badge();
          this.box(c.hi, 'ok');
        }
      };
      return;
    }
    e.innerHTML = `<h2>${c.t}</h2><p id="cs-m" role="status" class="${bad}">${note || c.auto}</p><p class="cs-c"><small>${c.cd}</small><b translate="no">${Cloud.nice(m.c)}</b></p><p>${c.w}</p><div class="cs-q" id="cs-q"></div><p class="row">${btn('cs-cp', c.cpy, 'btn-gold')}${btn('cs-im', c.im, 'btn-line')}</p><p class="cs-t" id="cs-t"></p><p class="note">${c.pr}</p><p class="cs-x"><button type="button" id="cs-o">${c.out}</button><button type="button" id="cs-d">${c.del}</button></p>`;
    this.mark();
    Cloud.qr(m.c)
      .then(q => {
        if (!$('#cs-q')) return;
        q.setAttribute('role', 'img');
        q.setAttribute('aria-label', c.qr);
        $('#cs-q').replaceChildren(q, Object.assign(document.createElement('p'), {textContent: c.qr}));
      })
      .catch(() => {});
    const say = (x, k = '') => {
      $('#cs-m').className = k;
      $('#cs-m').textContent = x;
    };
    $('#cs-cp').onclick = async () => (await this.copy(Cloud.nice(m.c))) && say(c.cpd, 'ok');
    $('#cs-im').onclick = async () => this.save(await Cloud.card(m.c), 'history-chess-code.png');
    $('#cs-o').onclick = async () => {
      await Cloud.sync();
      Cloud.write(null);
      this.box();
    };
    $('#cs-d').onclick = () => {
      const d = document.createElement('dialog');
      d.className = 'avd';
      d.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>${c.del}</h2><p>${c.dq}</p><p class="row">${btn('cs-y', c.dy2, 'btn-gold')}<button class="btn btn-line">${c.can}</button></p></form>`;
      document.body.append(d);
      d.onclose = () => d.remove();
      d.showModal();
      Flow.dlg(d);
      $('#cs-y').onclick = async () => {
        d.close();
        try {
          await Cloud.drop();
          this.box();
        } catch {
          say(c.off, 'bad');
        }
      };
    };
  },
  mark() {
    const e = $('#cs-t'),
      c = T.cb,
      m = Cloud.m;
    if (e)
      e.textContent =
        Cloud.st === 'wait' ? c.wait : Cloud.st === 'off' ? c.off : m && m.t ? c.saved(this.when(m.t)) : '';
  },
  // пришли по ссылке: с кодом кабинета или с самим прогрессом
  visit() {
    const e = $('#pf-come'),
      t = T.pf,
      c = T.cb,
      ask = (q, yes) => {
        e.innerHTML = `<div class="msg"><p>${q}</p><p class="row">${btn('pf-y', t.yes, 'btn-gold')}${btn('pf-no', t.nope, 'btn-line')}</p></div>`;
        $('#pf-no').onclick = () => {
          this.come = this.code = null;
          e.innerHTML = '';
        };
        $('#pf-y').onclick = yes;
      };
    if (this.code) {
      const k = Cloud.norm(this.code);
      if (!k) e.innerHTML = `<p class="msg bad">${c.bad}</p>`;
      else if (Cloud.m && Cloud.m.c === k) this.code = null;
      else
        ask(`${c.ask} <b translate="no">${Cloud.nice(k)}</b>`, async () => {
          $('#pf-y').disabled = true;
          const r = await Cloud.enter(k);
          this.code = null;
          if (!r) this.again();
          this.badge();
          $('#pf-come').innerHTML =
            `<p class="msg ${r ? 'bad' : 'ok'}">${r ? (r === 'bad' ? c.bad : c.off) : c.hi}</p>`;
        });
    } else if (this.come) {
      const z = this.come;
      this.unpack(z)
        .then(x => {
          if (!x || !e.isConnected) return;
          ask(t.ask, () => {
            this.come = null;
            const ok = this.merge(x);
            this.again();
            $('#pf-come').innerHTML = `<p class="msg ${ok ? 'ok' : 'bad'}">${ok ? t.ok : t.no}</p>`;
          });
        })
        .catch(() => {
          e.innerHTML = `<p class="msg bad">${t.no}</p>`;
          this.come = null;
        });
    }
  },
  themes() {
    const L = Object.entries(S.th)
      .filter(([c, v]) => THEMES[c] && v[1] >= 5 && THEMES[c][3] !== 'phase')
      .map(([c, v]) => [c, v[0] / v[1]])
      .sort((a, b) => b[1] - a[1]);
    if (L.length < 2) return `<p class="note">${T.pf.thn}</p>`;
    const n = Math.min(4, Math.floor(L.length / 2)),
      R = (h, A) =>
        `<h3>${h}</h3><ul class="pf-t">${A.map(([c, p]) => `<li><a href="#theme-${c}">${THEMES[c][0]}</a><i style="--w:${Math.round(p * 100)}%"></i><b>${Math.round(p * 100)} %</b></li>`).join('')}</ul>`;
    return R(T.pf.good, L.slice(0, n)) + R(T.pf.bad, L.slice(-n).reverse());
  },
  graph(el) {
    const H = Object.entries(S.rh || {})
        .map(([k, v]) => [this.day(k), v])
        .sort((a, b) => a[0] - b[0])
        .slice(-90),
      t = T.pf;
    if (H.length < 3) {
      el.innerHTML = `<p class="note">${t.chn}</p>`;
      return;
    }
    const W = 560,
      h = 230,
      l = 44,
      r = 14,
      tp = 12,
      bt = 26,
      A = H.flatMap(x => [...(S.pn ? [x[1][0]] : []), ...(S.tn ? [x[1][1]] : [])]);
    if (!A.length) A.push(600);
    const lo = Math.floor((Math.min(...A) - 40) / 100) * 100,
      hi = Math.ceil((Math.max(...A) + 40) / 100) * 100,
      X = d => l + ((d - H[0][0]) / (H[H.length - 1][0] - H[0][0])) * (W - l - r),
      Y = v => tp + ((hi - v) / (hi - lo)) * (h - tp - bt),
      st = Math.max(100, Math.ceil((hi - lo) / 400) * 100),
      G = [];
    for (let v = lo; v <= hi; v += st) G.push(v);
    const S2 = [
        [0, 'a', t.s.pr, S.pn],
        [1, 'b', t.s.tr, S.tn]
      ].filter(x => x[3]),
      dt = d => new Date(d * 864e5).toLocaleDateString(T.loc, {day: 'numeric', month: 'short', timeZone: 'UTC'});
    el.innerHTML = `<p class="pf-lg">${S2.map(([, c, n]) => `<span class="${c}">${n}</span>`).join('')}</p><div class="pf-gw"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(t.ch)}">${G.map(v => `<path class="gr" d="M${l} ${Y(v)}H${W - r}"/><text x="${l - 8}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}<text x="${l}" y="${h - 4}">${dt(H[0][0])}</text><text x="${W - r}" y="${h - 4}" text-anchor="end">${dt(H[H.length - 1][0])}</text>${S2.map(([i, c]) => `<path class="ln ${c}" d="M${H.map(x => X(x[0]).toFixed(1) + ' ' + Y(x[1][i]).toFixed(1)).join('L')}"/><circle class="${c}" r="4.500" cx="${X(H[H.length - 1][0])}" cy="${Y(H[H.length - 1][1][i])}"/>`).join('')}<path class="cu" d="M0 ${tp}V${h - bt}" hidden/></svg><p class="pf-tp" hidden></p></div>`;
    const sv = $('svg', el),
      tpE = $('.pf-tp', el),
      cu = $('.cu', el),
      mv = e => {
        const q = sv.getBoundingClientRect(),
          x = ((e.clientX - q.left) / q.width) * W,
          n = H.reduce((a, b) => (Math.abs(X(b[0]) - x) < Math.abs(X(a[0]) - x) ? b : a));
        cu.removeAttribute('hidden');
        cu.setAttribute('transform', `translate(${X(n[0])} 0)`);
        tpE.hidden = false;
        tpE.innerHTML = `<b>${dt(n[0])}</b> ${S2.map(([i, c]) => `<span class="${c}">${n[1][i]}</span>`).join(' ')}`;
        tpE.style.left = clamp((X(n[0]) / W) * 100, 14, 86) + '%';
      };
    sv.onpointermove = mv;
    sv.onpointerdown = mv;
    sv.onpointerleave = () => {
      tpE.hidden = true;
      cu.setAttribute('hidden', '');
    };
  },

  // ---- поделиться кампанией ----
  link(c) {
    const [a, b] = Camp.sum(c),
      n = this.name(S.set.nm);
    return `${linkTo('c-' + c.id)}#v=${a}.${b}${n ? '.' + encodeURIComponent(n) : ''}`;
  },
  async card(c) {
    const [a, b] = Camp.sum(c),
      cv = document.createElement('canvas');
    cv.width = 1080;
    cv.height = 1350;
    const g = cv.getContext('2d'),
      im = u =>
        new Promise((ok, no) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = u;
        }),
      n = this.name(S.set.nm),
      F = (w, s) => `${w} ${s}px ${getComputedStyle(document.body).getPropertyValue('--display')}`;
    g.fillStyle = '#1E1A16';
    g.fillRect(0, 0, 1080, 1350);
    try {
      const i = await im(Cine.img(c.id));
      g.drawImage(i, 0, 0, 1080, 608);
      const l = g.createLinearGradient(0, 430, 0, 610);
      l.addColorStop(0, 'rgba(30,26,22,0)');
      l.addColorStop(1, '#1E1A16');
      g.fillStyle = l;
      g.fillRect(0, 430, 1080, 182);
    } catch {}
    try {
      const i = await im(ROOT + 'img/' + this.boss(c) + '.svg');
      g.drawImage(i, 390, 440, 300, 300);
    } catch {}
    const tx = (s, y, f, col, max = 960) => {
      g.textAlign = 'center';
      g.fillStyle = col;
      let z = +/(\d+)px/.exec(f)[1];
      g.font = f;
      while (g.measureText(s).width > max && z > 24) {
        z -= 3;
        g.font = f.replace(/\d+px/, z + 'px');
      }
      g.fillText(s, 540, y);
    };
    tx(Camp.over(c) ? T.pf.won : T.cp.t, 830, F(500, 46), '#BBAF9C');
    tx(T.cp.n[c.id][0], 925, F(700, 88), '#ECD8A2');
    tx(T.cp.n[c.id][1], 985, F(500, 42), '#BBAF9C');
    tx('★ ' + T.pf.of(a, b), 1098, F(700, 76), '#F1E9DB');
    if (n) tx(n, 1172, F(600, 50), '#F1E9DB');
    g.strokeStyle = '#A9874A';
    g.lineWidth = 3;
    g.strokeRect(30, 30, 1020, 1290);
    tx('history-chess.github.io', 1272, F(600, 42), '#C9A557');
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  },
  share(c) {
    return this.sheet({
      t: T.cp.n[c.id][0],
      f: c.id,
      card: () => this.card(c),
      url: () => this.link(c),
      text: () => `${T.cp.n[c.id][0]}: ${T.cp.stars(...Camp.sum(c))}`
    });
  },
  // лист «поделиться»: t — заголовок, f — имя файла, card, url и text собираются заново, когда меняется имя
  async sheet(o) {
    const t = T.pf,
      d = document.createElement('dialog');
    d.className = 'shr';
    d.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>${o.t}</h2><img alt="" width="1080" height="1350"><label>${t.nm}<input id="sh-n" maxlength="24" autocomplete="nickname" placeholder="${t.nmp}" value="${esc(this.name(S.set.nm))}"></label><p class="row">${btn('sh-g', t.share, 'btn-gold')}${btn('sh-c', t.lnk, 'btn-line')}${btn('sh-i', t.img, 'btn-line')}</p><p role="status"></p><button class="btn btn-line">${T.fm.close}</button></form>`;
    document.body.append(d);
    d.showModal();
    Flow.dlg(d);
    let blob,
      u = '';
    const st = $('[role=status]', d),
      file = `history-chess-${o.f}.png`,
      paint = async () => {
        blob = await o.card();
        if (u) URL.revokeObjectURL(u);
        u = URL.createObjectURL(blob);
        $('img', d).src = u;
      };
    d.onclose = () => {
      if (u) URL.revokeObjectURL(u);
      d.remove();
    };
    let tm;
    $('#sh-n').oninput = e => {
      S.set.nm = this.name(e.target.value);
      save();
      clearTimeout(tm);
      tm = setTimeout(paint, 250);
    };
    $('#sh-n').onkeydown = e => {
      if (e.key === 'Enter') e.preventDefault();
    };
    $('#sh-c').onclick = async () => {
      if (await this.copy(o.url())) st.textContent = t.cop;
    };
    $('#sh-i').onclick = () => blob && this.save(blob, file);
    const g = $('#sh-g');
    if (!navigator.share) g.hidden = true;
    g.onclick = async () => {
      const f = blob && new File([blob], file, {type: 'image/png'}),
        x = {title: 'History Chess', text: o.text(), url: o.url()};
      try {
        await navigator.share(
          f && navigator.canShare && navigator.canShare({...x, files: [f]}) ? {...x, files: [f]} : x
        );
      } catch {}
    };
    await document.fonts.ready;
    paint();
  },
  async copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      return true;
    } catch {
      const a = document.createElement('textarea');
      a.value = s;
      a.style.cssText = 'position:fixed;opacity:0';
      ($('dialog[open]') || document.body).append(a);
      a.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch {}
      a.remove();
      return ok;
    }
  },
  save(b, n) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = n;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
  },

  // ---- перенос ----
  data() {
    const {pr, pn, ps, tr, tn, best, storm, th, ex, op, wins, since, rh, u, od, ac} = S,
      vis = {coord: S.vis.coord || 0};
    return {
      hc: 1,
      pr,
      pn,
      ps,
      tr,
      tn,
      best,
      storm,
      th,
      ex,
      op,
      wins,
      since,
      rh,
      u,
      od,
      ac,
      vis,
      av: S.set.av,
      oh: S.set.oh,
      cn: S.cn,
      cs: S.cs,
      on: S.on,
      day: S.day,
      du: {w: S.du.w, n: S.du.n, b: S.du.b, k: S.du.k},
      cp: {d: S.cp.d, at: S.cp.at, o: S.cp.o || {}},
      nm: this.name(S.set.nm)
    };
  },
  b64: u =>
    btoa(Array.from(u, x => String.fromCharCode(x)).join(''))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, ''),
  async pack() {
    let u = new TextEncoder().encode(JSON.stringify(this.data()));
    if (typeof CompressionStream === 'undefined') return 'a' + this.b64(u);
    u = new Uint8Array(
      await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()
    );
    return 'z' + this.b64(u);
  },
  async unpack(s) {
    const u = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const t =
      s[0] === 'z'
        ? await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).text()
        : new TextDecoder().decode(u);
    if (t.length > 2e6) throw Error('size');
    const x = JSON.parse(t);
    if (!x || typeof x.pr !== 'number') throw Error('data');
    return x;
  },
  // из двух наборов берётся лучшее; чужие ключи и нечисловые значения не проходят
  merge(x) {
    if (!x || typeof x !== 'object' || typeof x.pr !== 'number' || typeof x.tr !== 'number') return false;
    const num = (v, a = 0, b = 1e6) => (typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : null),
      K = o =>
        o && typeof o === 'object'
          ? Object.entries(o).filter(
              ([k]) => /^[\w-]{1,40}$/.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k)
            )
          : [];
    const up = (to, from, b = 1e6) => {
      for (const [k, v] of K(from)) {
        const n = v === true ? 1 : num(v, 0, b);
        if (n != null && n > (+to[k] || 0)) to[k] = n;
      }
    };
    S.ps = Math.max(S.ps ?? S.pn, num(x.ps) || 0);
    if (num(x.pn) > S.pn) {
      S.pn = Math.round(num(x.pn));
      S.pr = num(x.pr, 100, 3200);
    }
    if (num(x.tn) > S.tn) {
      S.tn = Math.round(num(x.tn));
      S.tr = num(x.tr, 100, 3200);
    }
    S.best = Math.max(S.best, num(x.best) || 0);
    S.storm = Math.max(S.storm, num(x.storm) || 0);
    for (const [k, v] of K(x.th))
      if (
        Array.isArray(v) &&
        num(v[0]) != null &&
        num(v[1]) != null &&
        v[0] <= v[1] &&
        v[1] > ((S.th[k] || [])[1] || 0)
      )
        S.th[k] = [num(v[0]), num(v[1])];
    // пройденные упражнения: число или {n: сколько раз, clean: чисто}
    for (const [k, v] of K(x.ex)) {
      const n = v === true ? 1 : num(v && typeof v === 'object' ? v.n : v),
        o = S.ex[k];
      if (!n) continue;
      if (v && typeof v === 'object') S.ex[k] = {n: Math.max(n, (o && o.n) || 0), clean: !!(v.clean || (o && o.clean))};
      else if (!o) S.ex[k] = v === true ? true : n;
    }
    // необычные задания, дебютная книга и достижения
    S.u = S.u || {};
    S.od = S.od || {};
    S.ac = S.ac || {};
    for (const [to, from, f] of [
      [S.u, x.u, ['i', 'n', 'ok']],
      [S.od, x.od, ['n', 'best']]
    ])
      for (const [k, v] of K(from))
        if (v && typeof v === 'object') {
          const o = to[k] || {};
          for (const q of f) o[q] = Math.max(num(o[q]) || 0, num(v[q]) || 0);
          to[k] = o;
        }
    for (const [k, v] of K(x.ac)) if (!S.ac[k] && /^\d{4}-\d{1,2}-\d{1,2}$/.test(v)) S.ac[k] = v;
    if (x.vis) S.vis.coord = Math.max(S.vis.coord || 0, num(x.vis.coord, 0, 200) || 0);
    if (x.day === today()) S.day = x.day;
    if (!S.set.av && this.all().includes(x.av)) S.set.av = x.av;
    if (!S.set.oh && (x.oh === 'none' || Wear.IDS.includes(x.oh))) S.set.oh = x.oh;
    up((S.cn = S.cn || {}), x.cn);
    S.cs = S.cs || {};
    for (const [k, v] of K(x.cs)) up((S.cs[k] = S.cs[k] || {}), v, 1);
    if (x.on && num(x.on.n) > ((S.on || {}).n || 0))
      S.on = {
        n: num(x.on.n),
        w: num(x.on.w, 0, x.on.n) || 0,
        d: num(x.on.d, 0, x.on.n) || 0,
        o: num(x.on.o, 0, x.on.n) || 0
      };
    up(S.op, x.op, 1);
    up(S.wins, x.wins);
    if (x.du) {
      up(S.du.w, x.du.w, 2);
      up(S.du.n, x.du.n);
      up((S.du.k = S.du.k || {}), x.du.k, 1);
      // лучший результат — наименьшее число ходов
      const b = (S.du.b = S.du.b || {});
      for (const [k, v] of K(x.du.b)) if (num(v, 1, 999) && (!b[k] || v < b[k])) b[k] = num(v, 1, 999);
    }
    if (x.cp) {
      up(S.cp.d, x.cp.d, 3);
      Camp.was(CAMPS[0]);
      up(S.cp.o, x.cp.o, 2);
      if (!S.cp.at && campOf(x.cp.at)) S.cp.at = x.cp.at;
    }
    S.rh = S.rh || {};
    for (const [k, v] of K(x.rh))
      if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(k) && !S.rh[k] && Array.isArray(v) && num(v[0]) != null && num(v[1]) != null)
        S.rh[k] = [num(v[0]), num(v[1])];
    if (!this.name(S.set.nm) && x.nm) S.set.nm = this.name(x.nm);
    save();
    return true;
  }
};
Prof.morning();
addEventListener('saved', () => {
  Prof.morning();
  if (Prof.root) Prof.live();
});
addEventListener('cloud', () => {
  if (!Prof.root) return;
  Prof.mark();
  if (Cloud.st === 'gone') Prof.box();
});

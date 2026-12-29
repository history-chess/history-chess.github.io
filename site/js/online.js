// Партии с живым соперником: поиск, приглашение по ссылке, доска, часы, реванш, разбор.
// Сервер (build/cloud/play) проверяет ходы и ведёт часы, здесь только показ. Соединение одно на экран и само восстанавливается.
const Online = {
  URL: window.PLAY || 'https://play.history-chess.workers.dev',
  LS: 'caissa-on',
  TC: ['3+2', '5+3', '10+5', '15+10'],
  want: '',
  // ---- партии, в которых у этого браузера есть место: номер → {k: ключ, t: когда, v, c, st, me, n: соперник, f: учтена} ----
  read() {
    try {
      return JSON.parse(localStorage.getItem(this.LS)) || {};
    } catch {
      return {};
    }
  },
  note(id, o) {
    const L = this.read();
    if (o) L[id] = {...L[id], ...o, t: Date.now()};
    else delete L[id];
    const K = Object.keys(L).sort((a, b) => L[b].t - L[a].t);
    for (const k of K) if (Date.now() - L[k].t > 15 * 864e5 || K.indexOf(k) > 19) delete L[k];
    try {
      localStorage.setItem(this.LS, JSON.stringify(L));
    } catch {}
  },
  pid() {
    if (!S.set.pid) {
      S.set.pid = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(16).padStart(2, '0')).join('');
      save();
    }
    return S.set.pid;
  },
  me: () => ({n: Prof.name(S.set.nm), a: S.set.av || 'w-pawn'}),
  // имя игрока; без имени — кто на портрете
  who(p, mute) {
    return (!mute && p && p.n) || (p && Prof.called(p.a)) || T.on.guest;
  },

  // ---- соединение ----
  link(path, first, on) {
    const c = {n: 0, ok: false, off: false};
    const drop = w => {
        if (c.w !== w) return;
        c.w = null;
        c.ok = false;
        clearInterval(c.hb);
        clearTimeout(c.o);
        if (c.off) return;
        on({t: 'lost', n: ++c.n});
        c.tm = setTimeout(go, Math.min(12e3, 300 * 2 ** c.n));
      },
      go = () => {
        clearTimeout(c.tm);
        if (c.off || c.w) return;
        let w;
        try {
          w = c.w = new WebSocket(this.URL.replace(/^http/, 'ws') + path);
        } catch {
          c.w = {};
          return drop(c.w);
        }
        c.o = setTimeout(() => {
          w.close();
          drop(w);
        }, 9e3);
        w.onopen = () => {
          clearTimeout(c.o);
          c.ok = true;
          c.got = Date.now();
          w.send(JSON.stringify(first()));
          c.hb = setInterval(() => c.ping(), 2e4);
        };
        w.onmessage = e => {
          c.got = Date.now();
          if (c.w !== w || e.data === 'pong') return;
          c.n = 0;
          on(JSON.parse(e.data));
        };
        w.onclose = w.onerror = () => drop(w);
      };
    // тихий обрыв: спросили, а ответа нет — подключаемся заново
    c.ping = (ms = 7e3) => {
      const w = c.w,
        t = Date.now();
      if (!c.ok) return go();
      if (w.readyState > 1) return drop(w);
      try {
        w.send('ping');
      } catch {}
      setTimeout(() => {
        if (c.w === w && c.got < t && !c.off) {
          try {
            w.close();
          } catch {}
          drop(w);
          c.n = 0;
          go();
        }
      }, ms);
    };
    c.send = o => {
      if (!c.ok || c.w.readyState !== 1) return false;
      try {
        c.w.send(JSON.stringify(o));
        return true;
      } catch {
        return false;
      }
    };
    c.stop = () => {
      c.off = true;
      clearInterval(c.hb);
      clearTimeout(c.tm);
      clearTimeout(c.o);
      try {
        c.w && c.w.close();
      } catch {}
      c.ok = false;
    };
    go();
    return c;
  },
  leave() {
    if (this.c) this.c.stop();
    this.c = this.s = this.b = this.root = this.g = null;
    this.away = true;
    clearInterval(this.tk);
    clearInterval(this.nw);
    clearTimeout(this.lt);
    this.title();
    if (G) G.dead = true;
    Study.stop();
    ['t', 'on'].forEach(Engine.cancel);
  },
  // адрес партии: без языка, чтобы у друга страница открылась на его языке
  href: id => (window.SITE || location.origin) + (PATHS ? ROOT : location.pathname) + '#g=' + id,
  hash() {
    return active === this && this.id ? '#g=' + this.id : '';
  },
  put(id) {
    this.id = id;
    history.replaceState(
      history.state,
      '',
      PATHS ? urlOf('online') + (id ? '#g=' + id : '') : id ? '#g=' + id : '#online'
    );
  },
  open(root) {
    this.root = root;
    this.away = false;
    const id = this.want;
    this.want = '';
    id ? this.enter(id) : this.lobby();
  },
  title(on) {
    if (on && !this.t0) this.t0 = document.title;
    if (this.t0) document.title = on ? `● ${T.on.ttl} · ${this.t0}` : this.t0;
    if (!on) this.t0 = '';
  },
  // короткий деревянный стук
  knock() {
    if (S.set.snd === false || window.SNAP) return;
    try {
      const C = (this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)()),
        n = Math.floor(C.sampleRate * 0.09),
        b = C.createBuffer(1, n, C.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * 0.09));
      const s = C.createBufferSource(),
        f = C.createBiquadFilter(),
        g = C.createGain();
      f.type = 'bandpass';
      f.frequency.value = 900;
      f.Q.value = 2.5;
      g.gain.value = 0.9;
      s.buffer = b;
      s.connect(f).connect(g).connect(C.destination);
      if (C.state === 'suspended') C.resume();
      s.start();
    } catch {}
  },

  // ---- вход: поиск, приглашение, свои партии ----
  card() {
    return `<div class="cb-h ol-me"><button type="button" class="cb-av" id="cb-av" aria-label="${T.cb.av}">${Prof.pic()}</button><div class="cb-w"><input id="ol-n" maxlength="20" autocomplete="nickname" aria-label="${T.on.nm}" placeholder="${T.on.nm}" value="${esc(Prof.name(S.set.nm))}"><p class="note">${T.on.nmh}</p></div></div>`;
  },
  cardOn() {
    $('#cb-av').onclick = () => Prof.faces();
    $('#ol-n').oninput = e => {
      S.set.nm = Prof.name(e.target.value);
      save();
    };
    $('#ol-n').onkeydown = e => {
      if (e.key === 'Enter') e.target.blur();
    };
  },
  seg(name, L, cur, t) {
    return `<fieldset class="seg ol-s"><legend>${t}</legend>${L.map(([v, x]) => `<label><input type="radio" name="${name}" value="${v}" ${v === cur ? 'checked' : ''}><span>${x}</span></label>`).join('')}</fieldset>`;
  },
  lobby(say = '') {
    const t = T.on,
      o = (S.set.on = S.set.on || {q: 'any', v: 'c', c: '10+5', sd: 'r'}),
      L = Object.entries(this.read())
        .filter(
          ([, g]) =>
            (g.st === 'play' || g.st === 'wait') &&
            Date.now() - g.t < (g.st === 'wait' ? 24 : g.c === '0' ? 360 : 3) * 36e5
        )
        .sort((a, b) => b[1].t - a[1].t);
    this.put('');
    this.root.innerHTML = `<article class="cat ol">${Duel.tabs(3)}<h1>${t.t}</h1><p class="lede">${t.l}</p><div id="ol-m" role="status">${say}</div>${
      L.length
        ? `<h2>${t.mine}</h2><ul class="ol-l">${L.map(([id, g]) => `<li><button type="button" data-g="${id}">${Prof.face(g.a)}<b>${g.st === 'wait' ? t.w8 : esc(this.who(g))}</b><span>${this.kind(g.v, g.c)}</span></button></li>`).join('')}</ul>`
        : ''
    }${this.card()}
      <div class="cb-2 ol-2"><form class="cb-s" id="ol-q"><h2>${t.fd}</h2><p>${t.fdl}</p>${this.seg('q', [['any', t.any], ...['3+2', '5+3', '10+5'].map(x => [x, x])], o.q, t.tm)}<p class="note" id="ol-w">${t.wt0}</p><p class="row"><button class="btn btn-gold">${t.go}</button></p></form>
      <form class="cb-s" id="ol-f"><h2>${t.fr}</h2><p>${t.frl}</p>${this.seg(
        'v',
        ['c', 'europe', 'shatranj', 'india', 'china'].map(v => [v, T.du.rl[v]]),
        o.v,
        t.ru
      )}<p class="note" id="ol-r"></p>${this.seg('c', [['0', t.no], ...this.TC.map(x => [x, x])], o.c, t.tm)}${this.seg(
        'sd',
        ['w', 'r', 'b'].map((v, i) => [v, T.t.cols[i]]),
        o.sd,
        T.t.col
      )}<p class="row"><button class="btn btn-gold">${t.mk}</button></p></form></div>
      ${this.shelf()}<p class="note">${t.note}</p></article>`;
    fillAds();
    this.cardOn();
    const f = $('#ol-f'),
      q = $('#ol-q'),
      hint = () => {
        $('#ol-r').textContent = t.rd[f.v.value];
        const x = f.v.value === 'china';
        $$('[name=sd]+span', f).forEach((e, i) => {
          if (i !== 1) e.textContent = x ? T.old.red[i ? 1 : 0] : T.t.cols[i];
        });
      };
    hint();
    f.onchange = () => {
      Object.assign(o, {v: f.v.value, c: f.c.value, sd: f.sd.value});
      hint();
      save();
    };
    q.onchange = () => {
      o.q = q.q.value;
      save();
    };
    q.onsubmit = e => {
      e.preventDefault();
      this.find(o.q);
    };
    f.onsubmit = async e => {
      e.preventDefault();
      const b = $('.btn', f);
      b.disabled = true;
      const r = await this.call('/new', {v: f.v.value, c: f.c.value, sd: f.sd.value, ...this.me()});
      if (this.away) return;
      if (!r.id) {
        b.disabled = false;
        return this.err(r.e === 'slow' ? t.slow : t.dead);
      }
      this.note(r.id, {k: r.k, v: f.v.value, c: f.c.value, st: 'wait'});
      this.enter(r.id);
    };
    $$('[data-g]', this.root).forEach(b => (b.onclick = () => this.enter(b.dataset.g)));
    $$('[data-old]', this.root).forEach(b => (b.onclick = () => this.past(this.games()[b.dataset.old])));
    if (window.SNAP) return;
    const now = async () => {
      const e = $('#ol-w');
      if (document.hidden || !e) return;
      const r = await this.call('/now');
      if (!e.isConnected || r.e) return;
      const n = Object.values(r).reduce((a, b) => a + b, 0);
      e.textContent = n ? t.wt(n) : t.wt0;
      e.classList.toggle('on', !!n);
    };
    now();
    clearInterval(this.nw);
    this.nw = setInterval(now, 3e4);
  },
  async call(p, o) {
    try {
      const r = await fetch(this.URL + p, o ? {method: 'POST', body: JSON.stringify(o)} : {});
      return await r.json();
    } catch {
      return {e: 'net'};
    }
  },
  err(m) {
    const e = $('#ol-m');
    if (!e) return;
    e.innerHTML = `<p class="msg bad">${m}</p>`;
    e.scrollIntoView({block: 'center', behavior: Flow.calm() ? 'auto' : 'smooth'});
  },
  clock: c => (c === '0' ? T.on.no : c),
  // «Шахматы, без часов»
  kind(v, c) {
    const t = this.clock(c);
    return `${T.du.rl[v]}, ${t[0].toLowerCase()}${t.slice(1)}`;
  },

  // ---- поиск случайного соперника ----
  find(q) {
    const t = T.on,
      t0 = Date.now();
    clearInterval(this.nw);
    if (this.c) this.c.stop();
    this.put('');
    this.root.innerHTML = `<article class="cat ol ol-c"><h1>${t.se}</h1><div class="ol-se" aria-hidden="true">${Prof.pic()}<i></i><i></i><i></i><span></span></div><p class="ol-t clock" id="ol-t">0:00</p><p id="ol-m" role="status">${q === 'any' ? t.any : q}</p><p class="row"><button type="button" class="btn btn-line" id="ol-x">${t.stop}</button></p></article>`;
    scrollTo(0, 0);
    const faces = Prof.all(),
      sp = $('.ol-se span', this.root);
    let n = 0;
    const tick = () => {
      const s = Math.floor((Date.now() - t0) / 1e3),
        e = $('#ol-t');
      if (!e) return;
      e.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      if (n++ % 2 === 0 && !Flow.calm()) sp.innerHTML = Prof.face(rnd(faces));
      if (s === 40) {
        $('#ol-m').textContent = t.long;
        $('#ol-x').insertAdjacentHTML('beforebegin', btn('ol-fr', t.fr, 'btn-gold'));
        $('#ol-fr').onclick = () => {
          $('#ol-x').click();
          $('#ol-f').scrollIntoView({block: 'start'});
        };
      }
    };
    sp.innerHTML = Prof.face(rnd(faces));
    clearInterval(this.tk);
    this.tk = setInterval(tick, 1e3);
    $('#ol-x').onclick = () => {
      this.c.stop();
      clearInterval(this.tk);
      this.lobby();
    };
    this.c = this.link(
      '/find',
      () => ({t: 'find', p: this.pid(), c: q, ...this.me()}),
      m => {
        if (m.t === 'go') {
          this.c.stop();
          clearInterval(this.tk);
          this.note(m.id, {k: m.k, v: 'c', c: m.c, st: 'play'});
          this.knock();
          if (document.hidden) this.title(true);
          this.enter(m.id);
        } else if (m.t === 'err' || (m.t === 'lost' && m.n > 3)) $('#ol-m').textContent = t.dead;
        else if (m.t === 'wait') $('#ol-m').textContent = q === 'any' ? t.any : q;
      }
    );
  },

  // ---- за доской ----
  enter(id) {
    clearInterval(this.nw);
    clearInterval(this.tk);
    if (this.c) this.c.stop();
    this.s = this.g = this.b = null;
    this.put(id);
    this.root.innerHTML = `<article class="cat ol ol-c"><p class="msg" id="ol-m" role="status">…</p></article>`;
    scrollTo(0, 0);
    this.c = this.link(
      '/g/' + id,
      () => ({t: 'hi', k: (this.read()[id] || {}).k}),
      m => this.got(m)
    );
  },
  got(m) {
    const t = T.on;
    if (m.t === 'none' || m.t === 'full') {
      this.c.stop();
      if (m.t === 'none') this.note(this.id, null);
      return this.lobby(`<p class="msg bad">${t[m.t]}</p>`);
    }
    if (m.t === 'seat') return this.note(this.id, {k: m.k});
    if (m.t === 'say') return this.said(m);
    if (m.t === 'lost') {
      if (this.g) return this.status();
      if (m.n > 3) $('#ol-m').textContent = t.dead;
      return;
    }
    if (m.t !== 'st') return;
    const was = this.s;
    this.s = m;
    // часы браузера и сервера могут расходиться
    this.dt = Date.now() - m.now;
    if (m.st === 'wait') return this.wait_(m);
    if (m.i >= 0) {
      const o = m.me === 'w' ? m.b : m.w;
      // me, g и mv нужны приложению: по ним оно узнаёт, что соперник сходил
      this.note(m.id, {
        v: m.v,
        c: m.c,
        st: m.st,
        n: o.n,
        a: o.a,
        me: m.me,
        g: m.g,
        mv: m.m ? m.m.split(' ').length : 0
      });
    }
    if (!this.g || this.g.n !== m.g || this.g.me !== (m.me || 'w')) this.table(m);
    this.sync(was);
  },
  // ждём друга или нас позвали
  wait_(m) {
    const t = T.on,
      host = m.i === 0,
      x = m.v === 'china',
      col = m.sd === 'r' ? t.rnd : x ? '' : T.youplay((m.sd === 'w') === host);
    if (host) {
      if ($('#ol-u')) return;
      const u = this.href(m.id);
      this.note(m.id, {v: m.v, c: m.c, st: 'wait'});
      this.root.innerHTML = `<article class="cat ol ol-c"><h1>${t.lk}</h1><p class="ol-u" id="ol-u" translate="no">${u.replace(/^https?:\/\//, '')}</p><p class="row">${btn('ol-s', t.shr, 'btn-gold')}${btn('ol-y', t.cpy, 'btn-gold')}</p><p id="ol-m" role="status"></p><div class="cs-q" id="ol-qr"></div><p>${this.kind(m.v, m.c)}. ${col}</p><p class="note">${t.wf}</p><p class="row"><button type="button" class="btn btn-line" id="ol-x">${t.ab}</button></p></article>`;
      if (!navigator.share) $('#ol-s').remove();
      else {
        $('#ol-y').className = 'btn btn-line';
        $('#ol-s').onclick = () => navigator.share({title: 'History Chess', text: t.msg, url: u}).catch(() => {});
      }
      $('#ol-y').onclick = async () => {
        if (await Prof.copy(u)) $('#ol-m').textContent = t.cpd;
      };
      $('#ol-x').onclick = () => {
        this.c.send({t: 'res'});
        this.note(m.id, null);
        this.c.stop();
        this.lobby();
      };
      Cloud.qr(u)
        .then(q => {
          if (!$('#ol-qr')) return;
          q.setAttribute('role', 'img');
          q.setAttribute('aria-label', t.qr);
          $('#ol-qr').replaceChildren(q, Object.assign(document.createElement('p'), {textContent: t.qr}));
        })
        .catch(() => {});
      return;
    }
    if ($('#ol-j')) return;
    this.root.innerHTML = `<article class="cat ol ol-c"><div class="ol-i">${Prof.face(m.h.a)}</div><h1>${esc(t.inv(this.who(m.h)))}</h1><p>${this.kind(m.v, m.c)}. ${col}</p><p class="note">${t.rd[m.v]}</p>${this.card()}<p class="row"><button type="button" class="btn btn-gold" id="ol-j">${t.sit}</button></p>${m.v === 'c' ? '' : Rules.box(m.v)}</article>`;
    this.cardOn();
    $('#ol-j').onclick = () => {
      $('#ol-j').disabled = true;
      if (!this.c.send({t: 'join', ...this.me()})) $('#ol-j').disabled = false;
    };
  },
  // экран партии: рисуется один раз на партию, дальше меняются только части
  table(m) {
    const t = T.on,
      xq = m.v === 'china',
      C = m.v === 'c',
      me = m.me || 'w',
      E = T.era[m.v] || T.era.europe,
      strip = c =>
        `<div class="ol-p" data-c="${c}"><span class="ol-f"></span><b class="ol-n"></b><span class="ol-pt"></span><span class="ol-b" role="status"></span><time class="clock"></time></div>`;
    if (G) G.dead = true;
    this.g = {n: m.g, me, v: m.v, C, E, m: null, mine: m.i >= 0};
    this.root.innerHTML = playView(
      strip(me === 'w' ? 'b' : 'w'),
      `${stepNote}<div class="msg" id="t-msg" aria-live="polite"></div><div class="tools" id="ol-a"></div>
       ${m.i >= 0 ? `<details class="rules ol-say"><summary><h2>${t.say}</h2></summary><div class="filters">${t.ph.map((x, i) => `<button type="button" class="chip" data-p="${i}">${x}</button>`).join('')}</div></details>` : ''}
       <ol class="moves" id="t-moves" aria-label="${T.t.rec}"></ol><div id="t-rev"></div>
       ${C ? '' : Rules.box(m.v)}
       <div class="ol-o">${m.i >= 0 ? `<label class="sw"><input type="checkbox" id="ol-mu"><span>${t.mute}</span></label>` : ''}<label class="sw"><input type="checkbox" id="ol-sn"><span>${t.snd}</span></label></div>
       <p class="crumb"><a href="#online" id="ol-back">${t.all}</a></p>`,
      'exercises',
      strip(me) + stepBar()
    );
    $('.play', this.root).classList.add('ol');
    if (xq) Era.signs(this.root);
    else if (!C) Era.dress(this.root, m.v === 'india' ? ERAS[0] : ERAS[2]);
    const b = (this.b = new Board($('.bd', this.root), xq ? {nc: 9, nr: 10} : {}));
    b.flip(me === 'w');
    b.legal = s =>
      C
        ? this.g.ch.moves({square: s, verbose: true})
        : this.g.p
            .legal()
            .map(x => this.g.p.mv(x))
            .filter(x => x.from === s);
    b.onMove = (f, to, pr) => this.move(f, to, pr);
    // пока партия идёт, можно листать ходы, но без пояснений: подсказок в ней нет ни у кого
    this.step = new Step({
      root: this.root,
      b,
      start: C ? START : VARS[m.v].fen,
      items: () => this.g.F,
      off: () => !!this.g.wait,
      why: i => (this.g.over ? `<p>${Study.why0(this.step, m.v, this.g.m.split(' '), i)}</p>` : ''),
      took: f => this.took(f),
      back: () => {
        this.draw(false);
        this.free();
      }
    });
    if (!C) {
      const mv = m.v === 'shatranj' ? {...E.mv, p: T.era.india.mv.p} : E.mv,
        base = b.pick.bind(b);
      b.pick = s => {
        base(s);
        const x = b.pos[s];
        if (x && this.live()) say($('#t-msg'), `<b>${E.nm[x[1]]}</b> ${mv[x[1]]}`);
      };
    }
    $$('[data-p]', this.root).forEach(
      e =>
        (e.onclick = () => {
          if (!this.c || !this.c.send({t: 'say', i: +e.dataset.p})) return;
          this.bubble(me, T.on.ph[+e.dataset.p]);
          $$('[data-p]', this.root).forEach(x => (x.disabled = true));
          setTimeout(() => $$('[data-p]', view).forEach(x => (x.disabled = false)), 1600);
        })
    );
    const mu = $('#ol-mu');
    if (mu) {
      mu.checked = !!S.set.mute;
      mu.onchange = () => {
        S.set.mute = mu.checked;
        save();
        this.strips();
      };
    }
    $('#ol-sn').checked = S.set.snd !== false;
    $('#ol-sn').onchange = e => {
      S.set.snd = e.target.checked;
      save();
      this.knock();
    };
    $('#ol-back').addEventListener(
      'click',
      e => {
        e.preventDefault();
        e.stopPropagation();
        this.c && this.c.stop();
        this.lobby();
        scrollTo(0, 0);
      },
      true
    );
    clearInterval(this.tk);
    this.tk = setInterval(() => this.tick(), 200);
    fillAds();
    scrollTo(0, 0);
  },
  live() {
    return !!this.g && !!this.s && this.s.st === 'play' && this.g.mine;
  },
  // позиция по списку ходов
  build(U) {
    const g = this.g;
    if (g.C) {
      g.ch = new Chess();
      g.L = U.map(u => g.ch.move(uci(u)));
    } else {
      g.p = new VPos(g.v);
      g.L = U.map(u => {
        const x = g.p.legal().find(z => {
            const m = g.p.mv(z);
            return m.from + m.to === u;
          }),
          m = g.p.mv(x);
        g.p.make(x);
        return m;
      });
    }
    g.m = U.join(' ');
    g.F = Study.moves(g.v, U);
  },
  took(f) {
    const g = this.g;
    g.C ? Took.draw(this.b, START, f) : Took.draw(this.b, VARS[g.v].fen, f, Era.val(g.v), g.E.nm);
  },
  // ходить можно только в настоящей позиции и в свою очередь
  free() {
    const g = this.g,
      me = this.s.me;
    this.b.movable = this.live() && this.turn() === me && !g.wait && this.step.i == null ? me : '';
    this.b.paint();
    this.step.mark();
  },
  turn() {
    const g = this.g;
    return g.C ? g.ch.turn() : g.p.t > 0 ? 'w' : 'b';
  },
  // пришло новое состояние
  sync(was) {
    const g = this.g,
      s = this.s,
      U = s.m ? s.m.split(' ') : [];
    if (g.wait != null) {
      // свой ход ещё не дошёл: после обрыва отправляем его ещё раз
      const n = g.wait.n;
      if (U.length === n && s.st === 'play' && s.m === g.wait.was) {
        if (!was || was.now !== s.now) this.c.send({t: 'm', n, u: g.wait.u});
        g.wait.tries = (g.wait.tries || 0) + 1;
        if (g.wait.tries < 4) return this.strips();
      }
      g.wait = null;
    }
    const fresh = g.m === null,
      news = g.m !== s.m;
    if (news) {
      this.build(U);
      if (!fresh && s.me && this.turn() === s.me) {
        this.knock();
        if (document.hidden) this.title(true);
      }
    }
    // кто листает ходы, того новый ход не сбивает: кнопка «к последнему» загорается
    if (news || fresh) this.step.i == null || s.st !== 'play' ? this.draw(!fresh) : this.step.draw(true);
    if (s.st === 'over') g.over ? this.end() : this.over(fresh);
    this.free();
    this.strips();
    this.status();
    this.tools();
  },
  draw(anim) {
    const g = this.g,
      b = this.b,
      l = g.L[g.L.length - 1];
    b.set(g.C ? g.ch.fen() : g.p.fen(), {last: l && [l.from, l.to], check: g.C ? g.ch.inCheck() : g.p.check(), anim});
    this.took(g.C ? g.ch.fen() : g.p.fen());
    this.step.draw();
  },
  move(f, to, pr) {
    const g = this.g,
      s = this.s,
      U = g.m ? g.m.split(' ') : [],
      u = f + to + ((g.C && pr) || '');
    if (!this.live() || this.turn() !== s.me) return;
    g.wait = {n: U.length, u, was: g.m};
    // часы: своё время до ответа сервера останавливаем на глаз
    g.held = {c: s.me, ms: this.rem(s.me)};
    this.build([...U, u]);
    this.draw(true);
    this.b.movable = '';
    this.b.mark();
    this.knock();
    this.c.send({t: 'm', n: U.length, u});
    // ответа нет: связь могла пропасть молча
    setTimeout(() => {
      if (this.g === g && g.wait && g.wait.n === U.length) this.c.ping(1500);
    }, 3500);
    this.status();
    this.tools();
  },
  // сколько осталось у стороны, мс
  rem(c) {
    const s = this.s;
    if (!s.ck) return null;
    const n = s.m ? s.m.split(' ').length : 0,
      run = s.st === 'play' && n > 1 && (n % 2 ? 'b' : 'w') === c;
    return Math.max(0, s.ck[c] - (run ? Date.now() - this.dt - s.at : 0));
  },
  tick() {
    const s = this.s,
      g = this.g;
    if (!s || !g || s.st === 'wait') return;
    if (s.ck)
      $$('.ol-p', this.root).forEach(e => {
        const c = e.dataset.c,
          ms = g.wait && g.held && g.held.c === c ? g.held.ms : this.rem(c),
          x = Math.ceil(ms / 1e3),
          t = $('time', e),
          v =
            ms < 1e4 && ms > 0
              ? (ms / 1e3).toFixed(1).replace('.', T.dec)
              : `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
        if (t.textContent !== v) t.textContent = v;
        t.classList.toggle('low', ms < 2e4 && s.st === 'play');
      });
    const o = this.foe();
    if (this.live() && o && !o.on && s.ck) this.status();
  },
  foe() {
    const s = this.s;
    return s && s.me ? (s.me === 'w' ? s.b : s.w) : null;
  },
  strips() {
    const s = this.s,
      g = this.g,
      n = s.m ? s.m.split(' ').length : 0,
      t = s.st === 'play' ? (n % 2 ? 'b' : 'w') : '';
    $$('.ol-p', this.root).forEach(e => {
      const c = e.dataset.c,
        p = s[c],
        key = p.a + '|' + p.n + '|' + !!S.set.mute;
      if (e.dataset.k !== key) {
        e.dataset.k = key;
        $('.ol-f', e).innerHTML = Prof.face(p.a);
        $('.ol-n', e).textContent = c === s.me ? this.who(p) : this.who(p, g.mine && S.set.mute);
      }
      e.classList.toggle('on', !!p.on);
      e.classList.toggle('go', t === c);
      $('.ol-pt', e).textContent =
        s.g > 1 || s.pt.w + s.pt.b > 0 ? String(s.pt[c]).replace('.5', '½').replace(/^0½/, '½') : '';
      $('time', e).hidden = !s.ck;
    });
    this.tick();
  },
  bubble(c, x) {
    const e = $(`.ol-p[data-c="${c}"] .ol-b`, this.root);
    if (!e) return;
    e.textContent = x;
    e.classList.add('on');
    clearTimeout(e.tm);
    e.tm = setTimeout(() => {
      e.classList.remove('on');
      e.textContent = '';
    }, 6e3);
  },
  said(m) {
    if (this.g && !(this.g.mine && S.set.mute)) this.bubble(m.by, T.on.ph[m.i] || '');
  },
  // строка под доской: чей ход, шах, связь, предложения
  status() {
    const s = this.s,
      g = this.g,
      t = T.on,
      el = $('#t-msg');
    if (!s || !g || !el || g.over) return;
    const n = g.m ? g.m.split(' ').length : 0,
      my = this.turn() === s.me,
      o = this.foe(),
      chk = g.C ? g.ch.inCheck() : g.p.check(),
      H = [];
    let c = '';
    if (!this.c.ok) {
      H.push(t.rec);
      c = 'bad';
    } else if (!g.mine) H.push(t.sp);
    else {
      H.push(`<b>${my ? T.t.yours : t.ot}</b>${my && chk ? ' ' + T.old.chk : ''}${n < 2 && s.ck ? ' ' + t.first : ''}`);
      if (!o.on && n > 1) {
        const w = Math.ceil((6e4 - (Date.now() - this.dt - o.off)) / 1e3);
        if (!s.ck) H.push(t.offn);
        else if (w > 0) H.push(`${t.off} ${t.left(w)}`);
        else H.push(`${t.off}</p><p class="row">${btn('ol-cl', t.cl, 'btn-gold')}`);
      }
      if (s.dr === s.me) H.push(t.drs);
      else if (s.dr)
        H.push(`${t.drq}</p><p class="row">${btn('ol-yes', t.yes, 'btn-gold')}${btn('ol-no', t.nah, 'btn-line')}`);
    }
    const h = H.map(x => `<p>${x}</p>`).join('');
    if (g.said === h) return;
    g.said = h;
    say(el, h, c);
    const on = (i, m) => {
      const e = $('#' + i);
      if (e) e.onclick = () => this.c.send(m);
    };
    on('ol-cl', {t: 'cl'});
    on('ol-yes', {t: 'dr'});
    on('ol-no', {t: 'nd'});
  },
  tools() {
    const s = this.s,
      g = this.g,
      e = $('#ol-a');
    if (!e) return;
    if (!this.live()) {
      if (!g.over) e.innerHTML = '';
      return;
    }
    const n = g.m ? g.m.split(' ').length : 0,
      k = n < 2 ? 'ab' : 'pl';
    if (g.tl !== k) {
      g.tl = k;
      e.innerHTML =
        k === 'ab'
          ? btn('ol-res', T.on.ab, 'btn-line')
          : btn('ol-dr', T.on.dr, 'btn-line') + btn('ol-res', T.t.resign, 'btn-line');
      const d = $('#ol-dr');
      if (d)
        d.onclick = () => {
          g.dp = g.m.split(' ').length;
          this.c.send({t: 'dr'});
          this.tools();
        };
      $('#ol-res').onclick = async () => {
        if (k === 'ab') return void this.c.send({t: 'res'});
        if ((await sure(T.t.rq, T.t.resign, T.t.rn)) && this.g === g && this.live()) this.c.send({t: 'res'});
      };
    }
    const d = $('#ol-dr');
    if (d) d.disabled = !!s.dr || (g.dp != null && n - g.dp < 8);
  },
  // ---- конец партии ----
  over(old) {
    const s = this.s,
      g = this.g,
      t = T.on,
      r = s.r,
      me = s.me,
      won = r.w && r.w === me,
      x = g.v === 'china',
      k =
        r.k === 'res'
          ? t.k.res[won ? 0 : 1]
          : r.k === 'left' && !won
            ? t.k.leftme
            : r.k === 'long' && g.C
              ? ''
              : t.k[r.k] || T.old.k[r.k] || '',
      hd =
        r.k === 'void'
          ? ''
          : !r.w
            ? T.old.draw
            : g.mine
              ? won
                ? T.old.won
                : T.old.lost
              : (x ? t.wX : t.wW)[r.w === 'w' ? 0 : 1];
    g.over = {
      hd,
      k: g.mine ? k : r.k === 'res' || r.k === 'left' ? '' : k,
      won,
      c: won ? 'ok' : r.w && g.mine ? 'bad' : ''
    };
    this.title();
    this.step.live();
    this.b.mark();
    // учитываем один раз, даже если страницу обновили
    if (g.mine && r.k !== 'void') {
      const L = this.read()[s.id] || {};
      if ((L.f || 0) < s.g) {
        this.note(s.id, {f: s.g});
        if (g.L.length > 1) this.keep(s);
        const o = (S.on = S.on || {n: 0, w: 0, d: 0});
        o.n++;
        if (!g.C) o.o = (o.o || 0) + 1;
        if (g.C) Deeds.game(g.m.split(' '), s.me, r.w);
        if (won) o.w++;
        else if (!r.w) o.d++;
        save();
        if (won && !old) Flow.win(this.b, 3, {king: me === 'w' ? 'b' : 'w'});
      }
    }
    this.end();
  },
  // extra — строка о ходе разбора
  end(extra) {
    const s = this.s,
      g = this.g,
      t = T.on,
      o = this.foe(),
      long = g.L.length > 5;
    if (extra != null) g.ex = extra;
    let q = '',
      b = '';
    if (g.mine) {
      const mine = s.re[s.me],
        his = s.re[s.me === 'w' ? 'b' : 'w'];
      q = !o.on ? t.gone : his ? t.req : mine ? t.rew : '';
      b =
        (o.on
          ? `<button type="button" class="btn btn-gold" id="ol-re" ${mine ? 'disabled' : ''}>${his ? t.yes : s.r.k === 'void' ? T.t.go : t.re}</button>`
          : '') +
        (s.q ? btn('ol-nx', t.nx, o.on ? 'btn-line' : 'btn-gold') : '') +
        (long && !g.rv ? btn('ol-rv', T.sd.go, o.on || s.q ? 'btn-line' : 'btn-gold') : '');
    } else if (long && !g.rv) b = btn('ol-rv', T.sd.go, 'btn-gold');
    const h = `<p><b>${g.over.hd}</b> ${g.over.k}</p>${g.ex || (q ? `<p>${q}</p>` : '')}`,
      e = $('#ol-a');
    if (g.eh !== h) say($('#t-msg'), h, g.over.c);
    g.eh = h;
    if (g.bh === b) return;
    g.bh = b;
    g.tl = 'x';
    e.innerHTML = b;
    const on = (i, f) => {
      const e = $('#' + i);
      if (e) e.onclick = f;
    };
    on('ol-re', () => this.c.send({t: 're'}));
    on('ol-nx', () => this.find(s.c));
    on('ol-rv', () => this.review());
  },
  // бесплатный разбор: считает устройство посетителя (js/study.js)
  review() {
    const g = this.g,
      s = this.s,
      n = c => esc(this.who(s[c], g.mine && S.set.mute && c !== s.me));
    g.rv = true;
    this.end('');
    Study.run({
      step: this.step,
      v: g.v,
      U: g.m.split(' '),
      end: this.last(g, s.r.w),
      box: $('#t-rev'),
      names: [n('w'), n('b')],
      me: s.me || ''
    });
    $('#t-rev').scrollIntoView({block: 'nearest', behavior: Flow.calm() ? 'auto' : 'smooth'});
  },
  // итог, если он стоит на самой доске; сдача и время позицию не решают
  last: (g, w) => ((g.C ? g.ch.isGameOver() : verdict(g.p)) ? w || '' : null),

  // ---- сыгранные партии: хранятся в браузере, разобрать можно в любой день ----
  LG: 'caissa-ga',
  games() {
    try {
      return JSON.parse(localStorage.getItem(this.LG)) || [];
    } catch {
      return [];
    }
  },
  keep(s) {
    const p = c => ({n: s[c].n || '', a: s[c].a || ''}),
      L = [{v: s.v, c: s.c, m: s.m, me: s.me, w: p('w'), b: p('b'), r: s.r.w || '', t: Date.now()}, ...this.games()];
    try {
      localStorage.setItem(this.LG, JSON.stringify(L.slice(0, 40)));
    } catch {}
  },
  shelf() {
    const L = this.games(),
      D = new Intl.DateTimeFormat(T.loc, {day: 'numeric', month: 'long'});
    if (!L.length) return '';
    return `<h2>${T.sd.old}</h2><ul class="ol-l">${L.slice(0, 12)
      .map((g, i) => {
        const o = g[g.me === 'w' ? 'b' : 'w'];
        return `<li><button type="button" data-old="${i}">${Prof.face(o.a)}<b>${esc(this.who(o))}, ${T.sd.res[g.r ? (g.r === g.me ? 0 : 1) : 2]}</b><span>${D.format(g.t)}. ${this.kind(g.v, g.c)}</span></button></li>`;
      })
      .join('')}</ul>`;
  },
  // сыгранная партия на доске, разбор начинается сам
  past(g) {
    const t = T.on,
      xq = g.v === 'china',
      C = g.v === 'c',
      E = T.era[g.v] || T.era.europe,
      U = g.m.split(' '),
      top = g.me === 'w' ? 'b' : 'w',
      n = c => esc(this.who(g[c])),
      strip = c =>
        `<div class="ol-p on"><span class="ol-f">${Prof.face(g[c].a)}</span><b class="ol-n">${n(c)}</b></div>`;
    if (this.c) this.c.stop();
    this.c = this.s = this.g = null;
    clearInterval(this.nw);
    this.root.innerHTML = playView(
      strip(top),
      `${stepNote}<div class="msg" id="t-msg" aria-live="polite"></div><ol class="moves" id="t-moves" aria-label="${T.t.rec}"></ol><div id="t-rev"></div><p class="crumb"><a href="#online" id="ol-back">${t.all}</a></p>`,
      'exercises',
      strip(g.me) + stepBar()
    );
    $('.play', this.root).classList.add('ol', 'past');
    if (xq) Era.signs(this.root);
    else if (!C) Era.dress(this.root, g.v === 'india' ? ERAS[0] : ERAS[2]);
    const b = (this.b = new Board($('.bd', this.root), xq ? {nc: 9, nr: 10} : {})),
      L = Study.moves(g.v, U),
      took = f => (C ? Took.draw(b, START, f) : Took.draw(b, VARS[g.v].fen, f, Era.val(g.v), E.nm)),
      z = L[L.length - 1],
      s = (this.step = new Step({root: this.root, b, start: C ? START : VARS[g.v].fen, items: () => L, took}));
    b.flip(g.me === 'w');
    b.set(z.a, {last: z.m, check: z.k, anim: false});
    took(z.a);
    s.draw();
    const say_ = `<p><b>${g.r ? (g.r === g.me ? T.old.won : T.old.lost) : T.old.draw}</b> ${this.kind(g.v, g.c)}</p>`;
    say($('#t-msg'), say_);
    $('#ol-back').addEventListener(
      'click',
      e => {
        e.preventDefault();
        e.stopPropagation();
        this.lobby();
        scrollTo(0, 0);
      },
      true
    );
    const c = C ? new Chess(z.a) : new VPos(g.v, z.a);
    if (U.length < 6) $('#t-rev').innerHTML = `<p>${T.sd.few}</p>`;
    else
      Study.run({
        step: s,
        v: g.v,
        U,
        end: this.last({C, ch: c, p: c}, g.r),
        box: $('#t-rev'),
        names: [n('w'), n('b')],
        me: g.me
      });
    fillAds();
    scrollTo(0, 0);
  },
  // ---- помощник и соседние страницы ----
  // партия идёт в соседнем разделе: напомнить и вернуть
  chip() {
    let e = $('#ol-chip');
    const L = Object.entries(this.read()).filter(([, g]) => g.st === 'play' && g.c !== '0' && Date.now() - g.t < 36e5);
    if (active === this || !L.length || window.SNAP) return void (e && e.remove());
    if (!e) {
      e = document.createElement('button');
      e.type = 'button';
      e.id = 'ol-chip';
      document.body.append(e);
    }
    e.textContent = T.on.back;
    e.onclick = () => {
      this.want = L.sort((a, b) => b[1].t - a[1].t)[0][0];
      e.remove();
      nav.go('online');
    };
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden || active !== Online) return;
  Online.title();
  if (Online.c) Online.c.ping(2500);
});
addEventListener('online', () => {
  if (active === Online && Online.c) Online.c.ping(2500);
});

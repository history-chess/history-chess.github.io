// Помощник: сова Минервы. Отвечает прямо в браузере, без сервера: готовые ответы лежат в lang/help-*.js,
// остальное она ищет по страницам сайта, а доску смотрит вместе с движком.
const Owl = {
  log: [],
  open_: false,
  D: {},
  FACE: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 16c-1-6 1-10 3-12 3 5 8 6 16 6s13-1 16-6c2 2 4 6 3 12 3 5 4 11 4 18 0 15-10 25-23 25S9 49 9 34c0-7 1-13 4-18z" fill="#8C6A3A"/><path d="M20 38c0 10 5 17 12 17s12-7 12-17z" fill="#D9BE86"/><path d="M26 45q2 2 4 0M34 45q2 2 4 0M30 50q2 2 4 0" fill="none" stroke="#8C6A3A" stroke-width="1.700" stroke-linecap="round"/><g class="oe"><circle cx="22" cy="27" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="42" cy="27" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="23" cy="27" r="4.700" fill="#1E1A16"/><circle cx="41" cy="27" r="4.700" fill="#1E1A16"/><circle cx="24.600" cy="25.200" r="1.500" fill="#F6EBCF"/><circle cx="42.600" cy="25.200" r="1.500" fill="#F6EBCF"/></g><path d="M32 31l4 5-4 6-4-6z" fill="#E0A640"/></svg>',
  // ключи страниц и действия к готовым ответам
  GO: {
    start: ['l-rook', 'l-start', 'trainer'],
    goal: ['l-mate', 'm-q', 'm-2r'],
    pawn: ['l-pawn'],
    knight: ['l-knight', 'v-knight'],
    bishop: ['l-bishop'],
    rook: ['l-rook'],
    queen: ['l-queen'],
    king: ['l-king'],
    castle: ['l-castle'],
    ep: ['l-ep'],
    promo: ['l-pawn'],
    stale: ['l-mate'],
    draw: ['l-mate'],
    check: ['l-check'],
    value: ['l-value'],
    note: ['v-coord'],
    level: ['trainer', 'hi-elo'],
    why: ['tasks', 'v-hang'],
    unlock: ['duels', 'masters', 'phil'],
    stars: ['campaigns'],
    camp: ['campaigns', 'c-india', 'c-renaissance', 'c-phil'],
    inv: ['hi-map', 'era-india', 'history'],
    champ: ['hi-champ', 'masters'],
    elo: ['hi-elo'],
    grain: ['hi-grain'],
    eng: ['trainer', 'duels'],
    open: ['openings', 'op-italian', 'hi-stats'],
    end: ['endgame', 'r-luc', 'r-phil'],
    tac: ['tasks', 'theme-e', 'theme-f', 'theme-b'],
    quote: ['phil', 'duels'],
    phil: ['phil', 'c-phil'],
    two: ['online', 'trainer', 'duels'],
    an: ['trainer', 'online'],
    skin: ['trainer'],
    music: ['music']
  },
  PIC: {pawn: 'p', knight: 'n', bishop: 'b', rook: 'r', queen: 'q', king: 'k'},
  T() {
    return HELP[S.lang].ui;
  },
  load() {
    const l = S.lang;
    window.HELP = window.HELP || {};
    return HELP[l]
      ? Promise.resolve()
      : (this.D[l] =
          this.D[l] ||
          loadScript('lang/help-' + l + '.js').catch(e => {
            delete this.D[l];
            throw e;
          }));
  },

  // Кнопка в углу. Пока под ней доска, сова отходит в сторону
  init() {
    const b = (this.b = document.createElement('button'));
    b.type = 'button';
    b.className = 'owl';
    b.id = 'owl';
    b.innerHTML = Wear.face(Wear.hat);
    b.setAttribute('aria-expanded', 'false');
    b.onclick = () => this.toggle();
    document.body.append(b);
    const h = $('#owl-h');
    if (h) h.innerHTML = Wear.face(Wear.hat);
    this.name();
    if (!window.SNAP) Wear.nap();
    let q = 0;
    const f = () => {
      if (!q)
        q = requestAnimationFrame(() => {
          q = 0;
          this.away();
        });
    };
    addEventListener('scroll', f, {passive: true});
    addEventListener('resize', f);
    f();
    setTimeout(f, 500);
    setTimeout(f, 1800);
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-owl]');
      if (a) {
        e.preventDefault();
        this.show();
      }
    });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && this.open_ && !$('dialog[open]')) {
        this.hide();
        b.focus({preventScroll: true});
      }
    });
    if (!window.SNAP && (!navigator.webdriver || window.KNOCK)) this.knocks();
  },
  name() {
    if (!this.b || !T.hp) return;
    this.b.setAttribute('aria-label', T.hp.ask);
    this.b.title = T.hp.ask;
    const h = $('#owl-h');
    if (h) h.setAttribute('aria-label', T.hp.ask);
  },
  // пока угол занят, на телефоне она сидит в шапке рядом с нотой
  away() {
    if (!this.b) return;
    const o = this.b,
      r = {
        left: o.offsetLeft,
        top: o.offsetTop,
        right: o.offsetLeft + o.offsetWidth,
        bottom: o.offsetTop + o.offsetHeight
      },
      hit =
        !this.open_ &&
        $$('.board:not(.mini),.tools .btn,.fm-t,.ol-p').some(x => {
          const q = x.getBoundingClientRect();
          return (
            q.width && q.bottom > r.top - 4 && q.top < r.bottom + 4 && q.right > r.left - 4 && q.left < r.right + 4
          );
        });
    this.b.classList.toggle('away', hit);
    document.documentElement.classList.toggle('owl-up', hit);
  },
  page() {
    $$('.owl-p').forEach(e => e.remove());
    if (!window.SNAP) Wear.page(nav.here);
    this.name();
    this.away();
    if (this.el && this.lang !== S.lang) {
      const o = this.open_;
      this.el.remove();
      this.el = null;
      this.log = [];
      this.open_ = false;
      if (o) this.show();
    } else if (this.open_) {
      this.chips();
      if (innerWidth < 700) this.hide();
    }
  },
  // Иногда сова сама пишет: первый раз вскоре после прихода, потом всё реже, не больше четырёх раз в день.
  // Закрыли крестиком — до завтра молчит, закрыли три дня подряд — молчит неделю.
  WAIT: [40, 420, 900, 1500],
  knocks() {
    const K = window.KNOCK || 1;
    let t = 0,
      last = Date.now(),
      next = this.WAIT[this.kn().n ? 1 : 0] * K;
    const touch = () => {
      last = Date.now();
    };
    ['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, touch, {passive: true, capture: true}));
    this.pt = setInterval(() => {
      if (document.hidden) return;
      t += 1;
      if (this.open_) {
        t = 0;
        next = Math.max(next, this.WAIT[2] * K);
        return;
      }
      if (t < next || Date.now() - last < 3500 * Math.min(1, K)) return;
      const k = this.kn(),
        n = k.n;
      if (n >= this.WAIT.length || k.off > Date.now()) return;
      if (!this.knock()) return;
      k.n++;
      S.set.kn = k;
      save();
      t = 0;
      next = (this.WAIT[k.n] || 1e9) * K;
    }, 1e3);
  },
  kn() {
    const d = new Date().toDateString(),
      k = S.set.kn || {};
    return k.d === d ? k : {d, n: 0, x: k.x || 0, off: k.off || 0};
  },
  // что сказать: сначала по странице, потом общее; подряд не повторяется
  // примерно в одном случае из трёх вместо вопроса звучит шутка
  line_() {
    if (S.set.kn && S.set.owl && Math.random() < 0.34) return [this.joke(), ''];
    const Y = T.hp.say,
      k = nav.here || '',
      kind = this.kind(k),
      A = [...(Y[kind] || []), ...Y.all].filter(x => x[0] !== this.said);
    if (!S.set.owl && kind === 'home') return [T.hp.pop, 'start'];
    // о новом наряде она рассказывает сама, но только один раз
    const w = T.ow.h[Wear.hat];
    if (w && S.set.kn && !(S.set.hs || {})[Wear.hat]) {
      (S.set.hs = S.set.hs || {})[Wear.hat] = 1;
      return [w[2], 'wear'];
    }
    if (!S.set.kn) return Y.all[0];
    return Math.random() < 0.5 && Y[kind] && Y[kind].some(x => x[0] !== this.said)
      ? rnd(A.slice(0, A.length - Y.all.filter(x => x[0] !== this.said).length))
      : rnd(A);
  },
  knock() {
    if (
      document.querySelector('dialog[open],.mu-t,.owl-p') ||
      (active === Online && (Online.live() || Online.c)) ||
      !$('#mus-p').hidden ||
      /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)
    )
      return false;
    const up = this.b.classList.contains('away'),
      h = $('#owl-h'),
      src = up ? (h && h.offsetWidth ? h : null) : this.b;
    if (!src) return false;
    const [t, id] = this.line_();
    this.said = t;
    const d = document.createElement('div');
    d.className = 'owl-p' + (up ? ' up' : '');
    d.innerHTML = `<button type="button" class="op-m">${Wear.face(Wear.hat)}<span><b>${T.hp.t}</b><span role="status"></span></span></button><button type="button" class="op-x" aria-label="${T.hp.close}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>`;
    document.body.append(d);
    if (up) {
      const q = h.getBoundingClientRect();
      d.style.top = q.bottom + 10 + 'px';
      d.style.setProperty('--tail', Math.max(14, d.getBoundingClientRect().right - q.left - q.width / 2 - 7) + 'px');
    }
    // поверх доски сообщение не ложится: тогда остаётся только метка на сове
    const over = sel => {
      const z = d.getBoundingClientRect();
      return $$(sel).some(x => {
        const q = x.getBoundingClientRect();
        return q.width && q.bottom > z.top && q.top < z.bottom && q.right > z.left && q.left < z.right;
      });
    };
    if (!up && over('.tools .btn')) {
      d.classList.add('up', 'free');
      d.style.top = $('.site-head').getBoundingClientRect().bottom + 8 + 'px';
    }
    const busy = over('.board:not(.mini)');
    this.badge(true, t, id);
    if (busy) d.remove();
    else {
      setTimeout(() => {
        const e = $('[role=status]', d);
        if (e) e.textContent = t;
      }, 60);
      $('.op-m', d).onclick = () => this.reply(t, id);
      $('.op-x', d).onclick = () => {
        d.remove();
        this.badge(false);
        const k = this.kn();
        k.n = 9;
        k.x = (k.x || 0) + 1;
        if (k.x >= 3) {
          k.x = 0;
          k.off = Date.now() + 6048e5;
        }
        S.set.kn = k;
        save();
      };
      setTimeout(() => {
        if (d.isConnected) {
          d.classList.add('bye');
          setTimeout(() => d.remove(), 320);
        }
      }, 14e3);
    }
    if (!Flow.calm())
      src.animate(
        [0, -7, 0, -4, 0].map(y => ({transform: `translateY(${y}px)`})),
        {duration: 620, easing: 'ease-out'}
      );
    return true;
  },
  badge(on, t, id) {
    this.msg = on ? [t, id] : null;
    [this.b, $('#owl-h')].forEach(e => e && e.classList.toggle('new', on));
  },
  async reply(t, id) {
    const k = this.kn();
    k.x = 0;
    S.set.kn = k;
    $$('.owl-p').forEach(e => e.remove());
    this.msg = null;
    await this.show();
    if (!this.el) return;
    this.say(`<p>${t}</p>`);
    if (!id) return;
    const h = await this.told(id).catch(() => '');
    if (h && this.el) this.say(h);
  },

  toggle() {
    this.open_ ? this.hide() : this.show();
  },
  async show() {
    if (this.msg) {
      const [t, id] = this.msg;
      this.badge(false);
      return this.reply(t, id);
    }
    this.badge(false);
    S.set.owl = 1;
    save();
    $$('.owl-p').forEach(e => e.remove());
    try {
      await this.load();
    } catch {
      return;
    }
    if (!this.el) {
      this.lang = S.lang;
      const U = this.T(),
        d = (this.el = document.createElement('section'));
      d.className = 'owl-w';
      d.id = 'owl-w';
      d.setAttribute('role', 'dialog');
      d.setAttribute('aria-label', T.hp.t);
      d.innerHTML = `<header><span class="ow-hd">${Wear.face(Wear.hat)}</span><b>${T.hp.t}</b><button type="button" class="ow-x" aria-label="${T.hp.close}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></header><div class="ow-l" role="log" aria-live="polite" tabindex="0"></div><div class="ow-c"></div><form><label class="sr" for="ow-i">${U.ph}</label><input id="ow-i" autocomplete="off" enterkeyhint="send" maxlength="200" placeholder="${U.ph}"><button aria-label="${U.send}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.500L16.500 10 11 15.500"/></svg></button></form>`;
      document.body.append(d);
      $('.ow-x', d).onclick = () => {
        this.hide();
        this.b.focus({preventScroll: true});
      };
      $('form', d).onsubmit = e => {
        e.preventDefault();
        const i = $('#ow-i'),
          v = i.value.trim();
        if (!v) return;
        i.value = '';
        this.ask(v);
      };
      $('.ow-c', d).onclick = e => {
        const x = e.target.closest('button');
        if (x) this.ask(x.textContent);
      };
      d.addEventListener('click', e => {
        const x = e.target.closest('[data-do]');
        if (x) this.act(x.dataset.do, x);
      });
      this.say(U.hello);
      d.classList.add('fresh');
    }
    const vv = window.visualViewport;
    if (vv && !this.vv) {
      this.vv = () =>
        this.el && this.el.style.setProperty('--kb', Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px');
      vv.addEventListener('resize', this.vv);
      vv.addEventListener('scroll', this.vv);
    }
    this.el.hidden = false;
    this.open_ = true;
    this.b.setAttribute('aria-expanded', 'true');
    this.b.classList.add('on');
    if (Wear.mood_ === 'doze') Wear.mood('');
    this.chips();
    if (!Flow.calm())
      this.el.animate(
        [
          {opacity: 0, transform: 'translateY(18px)'},
          {opacity: 1, transform: 'none'}
        ],
        {duration: 260, easing: Flow.EZ}
      );
    if (matchMedia('(pointer:fine)').matches) $('#ow-i').focus({preventScroll: true});
  },
  hide() {
    if (!this.el) return;
    this.el.hidden = true;
    this.open_ = false;
    this.b.setAttribute('aria-expanded', 'false');
    this.b.classList.remove('on');
    this.away();
  },

  // Вопросы на выбор: свои для каждого вида страницы
  kind: k =>
    k === ''
      ? 'home'
      : k.startsWith('d-') || k === 'trainer'
        ? 'duel'
        : k === 'tasks' || k === 'special' || /^(theme|u)-/.test(k)
          ? 'task'
          : k === 'campaigns' || /^(c|cl|g|mg)-/.test(k)
            ? 'camp'
            : k === 'exercises' || /^l-/.test(k)
              ? 'les'
              : 'home',
  chips() {
    const C = this.T().chips,
      kind = this.kind(nav.here || '');
    const L = [...C[kind], ...C.all];
    $('.ow-c', this.el).innerHTML = L.map(x => `<button type="button">${x}</button>`).join('');
  },
  say(html, who = 'o') {
    const L = $('.ow-l', this.el),
      p = document.createElement('div');
    p.className = 'ow-m ' + who;
    p.innerHTML = html;
    L.append(p);
    if (who === 'u') p.scrollIntoView({block: 'nearest'});
    else
      L.scrollTop = Math.max(
        0,
        p.offsetTop -
          (p.previousElementSibling && p.previousElementSibling.classList.contains('u')
            ? p.previousElementSibling.offsetHeight + 18
            : 12)
      );
    return p;
  },
  link: (k, t) => `<a class="ow-a" href="#${k}">${t || (k === 'trainer' ? T.nav[0] : titleOf(k))}</a>`,
  links(L) {
    return L.length ? `<p class="ow-n">${L.map(k => this.link(k)).join('')}</p>` : '';
  },
  fill(s) {
    const m = {
      hint: T.hint,
      back: T.back,
      skins: T.skins,
      talk: T.ph.talk,
      auto: T.mu.auto,
      an: T.sd.go,
      bug: '<a href="https://github.com/history-chess/history-chess.github.io/issues" target="_blank" rel="noopener">github.com/history-chess</a>'
    };
    return s.replace(/\{(\w+)\}/g, (z, k) => m[k] || z);
  },

  // ---- разбор вопроса ----
  zh: () => S.lang === 'zh',
  NUM: {
    один: 1,
    два: 2,
    две: 2,
    три: 3,
    четыре: 4,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    eins: 1,
    zwei: 2,
    drei: 3,
    vier: 4,
    due: 2,
    tre: 3,
    quattro: 4,
    दो: 2,
    तीन: 3,
    चार: 4
  },
  // слова, по которым видно, о каких старинных правилах речь
  OLD: {
    china: /китай|сянц|chines|cines|xiang|चीनी|श्यांग|中国|(?<!国际)象棋/i,
    shatranj: /шатран|перси|багдад|халиф|shatra|schatr|persi|bag[hd]|फ़ारस|शतरंज के पुराने|沙特兰|波斯|巴格达/i,
    india: /инди|чатуранг|indi|chatur|भारत|चतुरंग|印度|恰图/i,
    europe: /средневек|1475|medi[ae]v|mittelalt|मध्ययुग|中世纪/i
  },
  QUO: /цитат|quot|zitat|citaz|उद्धरण|名言|名句/i,
  words(s) {
    return (
      s
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[’'`]/g, '’')
        .match(/[\p{L}\p{M}\p{N}]+(?:’[\p{L}\p{M}]+)?/gu) || []
    )
      .flatMap(w => (S.lang === 'it' && w.includes('’') ? w.split('’') : [w]))
      .map(w => (this.NUM[w] ? String(this.NUM[w]) : w));
  },
  stem(w) {
    if (S.lang === 'hi') {
      const x = w.replace(/[ािीुूेैोौंँ़्]+$/u, '');
      return x.length > 1 ? x : w;
    }
    const n = w.length;
    return n > 7 ? w.slice(0, -3) : n > 5 ? w.slice(0, -2) : n > 4 ? w.slice(0, -1) : w;
  },
  eq(a, b) {
    if (a === b) return 1;
    const n = Math.min(a.length, b.length);
    if (n >= (S.lang === 'hi' ? 2 : 3) && (a.startsWith(b) || b.startsWith(a)) && Math.abs(a.length - b.length) < 4)
      return 0.9;
    return 0;
  },
  // одна опечатка: лишняя, пропущенная, не та буква или две переставленные
  near(a, b) {
    if (Math.min(a.length, b.length) < 4 || a.length + b.length < 9 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return true;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
  },
  stop() {
    const s = HELP[S.lang].stop;
    return this.stp && this.stp.s === s
      ? this.stp
      : (this.stp = Object.assign(new Set(s.replace(/ё/g, 'е').split(' ')), {s}));
  },
  // готовый ответ: у каждого варианта набор начал слов, «=» значит слово целиком
  intent(q) {
    const Q = HELP[S.lang].q,
      W = this.words(q),
      raw = q
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/\s+/g, this.zh() ? '' : ' ');
    let best = null;
    for (const id in Q)
      for (const alt of Q[id][0].replace(/ё/g, 'е').split('|')) {
        let n = 0,
          len = 0;
        if (this.zh()) {
          if (raw.includes(alt.replace('=', ''))) {
            n = alt.length > 1 ? 2 : 1;
            len = alt.length;
          }
        } else {
          const P = alt.split(' ').filter(Boolean),
            U = new Set();
          const ok = P.every(p => {
            const ex = p[0] === '=',
              x = ex ? p.slice(1) : p,
              i = W.findIndex(
                (w, i) =>
                  !U.has(i) &&
                  (ex
                    ? w === x
                    : w.startsWith(x) || (x.length > 4 && w.length > 4 && this.near(w.slice(0, x.length), x)))
              );
            if (i < 0) return false;
            U.add(i);
            return true;
          });
          if (ok) {
            n = P.length;
            len = alt.length;
          }
        }
        if (n && (!best || n > best.n || (n === best.n && len > best.len))) best = {id, n, len};
      }
    return best;
  },
  // указатель страниц собирается из заголовков и описаний при первом вопросе
  index() {
    if (this.ix && this.ix.l === S.lang) return this.ix;
    const df = {},
      st = this.stop(),
      P = Object.keys(SLUG).map(k => {
        const t = titleOf(k),
          d = Seo.full ? Seo.full(k) : Seo.of(k)[1],
          x = k.startsWith('d-') ? duP(duOf(k.slice(2))) : null,
          f = s => [
            ...new Set(
              this.zh()
                ? this.grams(s)
                : this.words(s)
                    .filter(w => !st.has(w) || /^\d$/.test(w))
                    .map(w => this.stem(w))
            )
          ],
          A = (z => {
            const y = z.filter(w => !st.has(w));
            return y.length ? y : z;
          })(f(t)),
          B = f(d + ' ' + (x ? x.r + ' ' + x.b : ''));
        for (const w of new Set([...A, ...B])) df[w] = (df[w] || 0) + 1;
        return {k, t, A, B};
      });
    return (this.ix = {l: S.lang, P, df, n: P.length});
  },
  grams(s) {
    const o = [];
    for (const r of s.toLowerCase().match(/[\p{Script=Han}]+|[a-z0-9]+/gu) || []) {
      if (/[a-z0-9]/.test(r)) o.push(r);
      else if (r.length < 2) o.push(r);
      else for (let i = 0; i < r.length - 1; i++) o.push(r.slice(i, i + 2));
    }
    return o;
  },
  find(q) {
    const X = this.index(),
      st = this.stop();
    q = q.replace(/(?:цитат|quot|zitat|citaz|उद्धरण)[\p{L}\p{M}]*|名言|名句/giu, ' ');
    let W = this.zh()
      ? this.grams(
          [...st]
            .filter(s => s.length > 1)
            .concat([...st].filter(s => s.length === 1))
            .reduce((s, w) => s.replaceAll(w, ' '), q)
        )
      : [...new Set(this.words(q).filter(w => !st.has(w)))].map(w => this.stem(w));
    if (!W.length) return [];
    const idf = w => Math.log(1 + X.n / (1 + (X.df[w] || 0)));
    const sc = near =>
      X.P.map(p => {
        let s = 0,
          hit = 0,
          tt = 0,
          all = 0;
        for (const w of W) {
          const f = L => {
              let m = 0;
              for (const x of L) {
                const e = this.eq(w, x) || (near && this.near(w, x) ? 0.7 : 0);
                if (e > m) {
                  m = e;
                  if (m === 1) break;
                }
              }
              return m;
            },
            a = f(p.A),
            b = a || near ? 0 : f(p.B),
            v = idf(w);
          all += X.df[w] ? v : v * 0.8;
          if (a || b) {
            hit += v;
            s += v * (a ? 3 * a : b);
          }
          if (a) tt++;
        }
        const kind = /^d-/.test(p.k) ? 1.25 : /^(ob|op|theme|hi|c|l)-/.test(p.k) || !p.k.includes('-') ? 1.1 : 1;
        return {
          k: p.k,
          s: s * kind * (p.A.length ? 0.6 + (0.4 * tt) / p.A.length : 1),
          cov: all ? hit / all : 0,
          tc: p.A.length ? tt / p.A.length : 0,
          tt
        };
      })
        .filter(x => (x.cov >= 0.5 && (x.tt || W.length > 1)) || (x.k.startsWith('d-') && x.tc >= 0.5))
        .sort((a, b) => b.s - a.s);
    let L = sc(false);
    if (!L.length || !L[0].tt) {
      const M = sc(true);
      if (M.length && (!L.length || M[0].s > L[0].s)) {
        L = M;
        L.near = true;
      }
    }
    return L;
  },

  // ---- ответ ----
  // после ответа про доску окно на телефоне отступает под неё, чтобы стрелку было видно
  fit(el) {
    if (!this.el) return;
    const r = el && innerWidth < 700 ? el.getBoundingClientRect() : null;
    if (!r) {
      this.el.style.height = '';
      return;
    }
    if (r.top < 0 || r.bottom > innerHeight - 250)
      scrollBy({top: r.top - Math.min(110, Math.max(0, innerHeight - 250 - r.height))});
    const b = el.getBoundingClientRect().bottom;
    this.el.style.height = Math.max(236, innerHeight - b - 3) + 'px';
  },
  async ask(q) {
    this.fit(null);
    Deeds.add('owl');
    this.el.classList.remove('fresh');
    this.say(
      q.replace(/[<>&]/g, c => ({'<': '&lt;', '>': '&gt;', '&': '&amp;'})[c]),
      'u'
    );
    const p = this.say('<i class="ow-t"><b></b><b></b><b></b></i>');
    const t0 = Date.now();
    let h;
    try {
      h = await this.answer(q);
    } catch (e) {
      console.warn('owl', e);
      h = `<p>${this.T().none}</p>`;
    }
    if (!Flow.calm()) await wait(Math.max(0, 320 - (Date.now() - t0)));
    p.remove();
    if (!this.el || this.lang !== S.lang) return;
    this.say(h);
  },
  async answer(q) {
    const U = this.T(),
      I = this.intent(q),
      L = this.find(q),
      X = L[0],
      st = this.stop(),
      own = this.zh() ? 2 : this.words(q).filter(w => !st.has(w)).length;
    if (/^(ещ[её]|еще|more|mehr|altro|ancora|और|更多|还有)\W*$/iu.test(q.trim()) && this.last) return this.more();
    // страница побеждает, если вопрос назвал её по имени, а готовый ответ зацепился за одно слово
    const page =
      X &&
      X.tt &&
      (!I ||
        (!L.near &&
          ((I.n < 2 && X.tc > 0.99 && X.tt > 1) ||
            (I.n < 2 &&
              (X.tc > 0.6 || /^(d|ob|op)-/.test(X.k)) &&
              !(this.PIC[I.id] || ['castle', 'ep', 'stale', 'check', 'goal'].includes(I.id)) &&
              !(own < 2 && !/^d-/.test(X.k))) ||
            (/^d-/.test(X.k) &&
              X.tc >= 0.5 &&
              !['eval', 'best', 'rules'].includes(I.id) &&
              I.n < 3 &&
              !['hi', 'who', 'thx', 'bye', 'rude', 'how'].includes(I.id)))));
    if (I && (!page || I.id === 'fun')) return this.told(I.id, q);
    if (L.length && (X.tt || X.cov > 0.75)) return this.pages(L);
    return `<p>${U.none}</p>`;
  },
  joke() {
    const L = T.hp.jk;
    if (!this.jq || !this.jq.length || this.jl !== S.lang) {
      this.jl = S.lang;
      this.jq = L.map((_, i) => i).sort(() => Math.random() - 0.5);
    }
    return L[this.jq.pop()];
  },
  async told(id, q = '') {
    if (id === 'wear') return `<p>${T.ow.a}</p>${this.links(['profile'])}`;
    const [, a] = HELP[S.lang].q[id];
    if (a === '{jk}')
      return `<p>${this.joke()}</p><p class="ow-n"><button type="button" class="ow-a q" data-do="fun">${T.hp.jm}</button></p>`;
    if (a === '{eval}' || a === '{best}') return this.board(id);
    if (a === '{fact}') {
      const F = Object.values(T.fx)
        .flat()
        .filter(x => typeof x === 'string');
      return `<p>${rnd(F)}</p>`;
    }
    if (a === '{here}') {
      const k = nav.here || '',
        [, d] = Seo.of(k);
      return `<p>${this.T().here.replace('{t}', titleOf(k))} ${d}</p>${this.links(Ref.sib(k).slice(0, 3))}`;
    }
    if (a === '{rules}') {
      const v = Object.keys(this.OLD).find(k => this.OLD[k].test(q)) || this.rule(),
        go = {
          c: ['l-start', 'l-castle'],
          india: ['old-india', 'l-india', 'era-india'],
          shatranj: ['c-baghdad', 'd-khosrow', 'd-khayyam'],
          china: ['old-china', 'l-china', 'era-china'],
          europe: ['old-europe', 'l-europe', 'era-europe']
        }[v];
      return `<p><b>${T.rl.t[v]}${dot()}</b> ${T.rl.g[v]} ${T.rl.d[v].slice(0, 2).join(' ')}</p><p class="ow-n"><button type="button" class="ow-a" data-do="rules:${v}">${T.rl.t.c}</button>${go.map(k => this.link(k)).join('')}</p>`;
    }
    // чемпион в названном году
    if (id === 'champ') {
      const y = +(/\b(18[89]\d|19\d\d|20[0-2]\d)\b/.exec(q) || [])[1],
        c = y && T.hi.ch.filter(c => c[1] <= y && c[2] >= y);
      if (c && c.length)
        return (
          c.map(c => `<p><b>${c[0]}</b>, ${c[1]}–${c[2] > 2026 ? '' : c[2]}. ${c[3]}</p>`).join('') +
          this.links(['hi-champ'])
        );
    }
    let h = `<p>${this.fill(a)}</p>`;
    const p = this.PIC[id];
    if (p) h = `<div class="ow-b"><div class="ru">${Rules.board('c', p)}</div>${h}</div>`;
    const B = (d, t) => `<button type="button" class="ow-a" data-do="${d}">${t}</button>`,
      U = this.T();
    if (id === 'music') h += `<p class="ow-n">${B('music', Music.playing ? U.off : U.on)}</p>`;
    else if (id === 'next') h += `<p class="ow-n">${B('next', S.set.next === false ? U.on : U.off)}</p>`;
    else if (id === 'lang')
      h += `<p class="ow-n">${$$('#lang [data-lang]')
        .map(
          a =>
            `<a class="ow-a" href="${a.getAttribute('href')}" data-do="lang:${a.dataset.lang}">${$('span', a).textContent}</a>`
        )
        .join('')}</p>`;
    else if (id === 'skin' && $('.skins')) h += `<p class="ow-n">${B('skins', T.skins)}</p>`;
    else if (id === 'save') h += `<p class="ow-n">${B('save', T.pf.nav)}</p>`;
    else if (id === 'day') h += `<p class="ow-n">${B('day', T.h.day)}</p>`;
    else if (id === 'start' && S.pn + S.tn > 8) h += this.links(['tasks', 'campaigns', 'duels']);
    else h += this.links((this.GO[id] || []).filter(k => k !== nav.here));
    return h;
  },
  // найденные страницы: о человеке рассказывает подробно, остальное коротко
  async pages(L) {
    const U = this.T(),
      X = L[0];
    this.last = {L, i: 0};
    const d = X.k.startsWith('d-') && duOf(X.k.slice(2));
    let h;
    if (d && X.tt) {
      const p = duP(d);
      h = `<div class="ow-f">${face(d)}<p><b>${p.n}</b>${this.zh() ? `（${p.y}），${p.r}。${p.b}` : ` (${p.y}), ${p.r}${dot()} ${p.b}`}</p></div>`;
      if (!d.m) {
        await Lines.load();
        const Q = Lines.of(d.id).q || [];
        if (Q.length) {
          const c = rnd(Q);
          h += `<blockquote>${c[0]}</blockquote><cite>${c[1]}</cite>`;
        }
      }
      h += `<p class="ow-n">${this.link(X.k, T.du.go)}${d.m ? this.link('mg-' + d.id) : ''}</p>`;
      this.last.i = 1;
      const r = L.slice(1, 3).filter(x => x.s > X.s * 0.55);
      if (r.length) h += `<p class="ow-s">${U.also}</p>${this.links(r.map(x => x.k))}`;
      return h;
    }
    h = `<p>${this.card(X.k)}</p>`;
    this.last.i = 1;
    const r = L.slice(1, 4).filter(x => x.s > X.s * 0.45);
    if (r.length) {
      this.last.i = 1 + r.length;
      h += `<p class="ow-s">${U.also}</p>${this.links(r.map(x => x.k))}`;
    }
    if (L.length > this.last.i)
      h += `<p class="ow-n"><button type="button" class="ow-a q" data-do="more">${U.more}</button></p>`;
    return h;
  },
  card(k) {
    const d = Seo.of(k)[1];
    return `<a class="ow-h" href="#${k}">${titleOf(k)}</a> ${d}`;
  },
  more() {
    const M = this.last,
      U = this.T(),
      L = M.L.slice(M.i, M.i + 4);
    M.i += 4;
    return L.length
      ? this.links(L.map(x => x.k)) +
          (M.L.length > M.i
            ? `<p class="ow-n"><button type="button" class="ow-a q" data-do="more">${U.more}</button></p>`
            : '')
      : `<p>${U.nomore}</p>`;
  },
  rule() {
    const k = nav.here || '';
    if (k.startsWith('d-')) return duOf(k.slice(2)).r;
    if (OLDP[k]) return OLDP[k].v;
    const m = /^(?:old|era)-(india|china|europe)$/.exec(k);
    return m ? m[1] : 'c';
  },

  // ---- доска ----
  // партия, которая сейчас на экране
  game() {
    if (active === Trainer && G && !G.dead)
      return {
        fen: G.ch.fen(),
        line: line(G.fen0, G.ch),
        me: G.me,
        ch: G.ch,
        over: G.over,
        b: Trainer.b,
        help: () => G.help++
      };
    if (active === Duel && Duel.pos) return Duel.pos();
    if (active === Online && Online.g && Online.g.C && Online.g.over)
      return {fen: Online.g.ch.fen(), me: Online.g.me, ch: Online.g.ch, over: true, b: Online.b};
    return null;
  },
  async board(id) {
    const U = this.T(),
      g = this.game();
    // живому сопернику не подсказываем
    if (active === Online && Online.live()) return `<p>${T.on.owl}</p>`;
    if (!g)
      return `<p>${$('.board:not(.mini)', view) && $('#x-hint') ? this.fill(U.task) : U.nob}</p>${$('.board:not(.mini)', view) && $('#x-hint') ? '' : this.links(['trainer', 'duels', 'phil'])}`;
    if (g.over) return `<p>${U.over}</p>`;
    if (g.old) {
      if (g.old.t !== g.me) return `<p>${U.turn}</p>`;
      if (id === 'best') {
        const h = $('#x-hint');
        if (h && !h.disabled) h.click();
        this.fit(g.b.el);
        return `<p>${U.arrow}</p>`;
      }
      const v = g.old.v;
      return `<p>${U.ev[v > 200 ? 0 : v > 70 ? 1 : v > -70 ? 2 : v > -200 ? 3 : 4]}</p>${this.mat(v / 100)}`;
    }
    if (g.ch.turn() !== g.me) return `<p>${U.turn}</p>`;
    const r = await Engine.search(g.line || g.fen, {go: 'movetime 600', tag: 'owl'}),
      l = r.lines[0];
    if (!l) return `<p>${U.over}</p>`;
    const w = Engine.win(Engine.score(l));
    const VAL_ = {p: 1, n: 3, b: 3, r: 5, q: 9},
      m = g.fen
        .split(' ')[0]
        .split('')
        .reduce((s, c) => {
          const v = VAL_[c.toLowerCase()] || 0;
          return s + ((c === c.toUpperCase()) === (g.me === 'w') ? v : -v);
        }, 0);
    if (id === 'eval')
      return `<p>${U.ev[w > 85 ? 0 : w > 58 ? 1 : w > 42 ? 2 : w > 15 ? 3 : 4]}</p>${this.mat(m)}<p class="ow-n"><button type="button" class="ow-a" data-do="best">${U.chips.duel[1]}</button></p>`;
    if (this.game() && this.game().fen !== g.fen) return `<p>${U.turn}</p>`;
    g.help && g.help();
    g.b.arrows([[r.best.slice(0, 2), r.best.slice(2, 4)]]);
    this.fit(g.b.el);
    let y = '';
    try {
      y = whyC(g.fen, uci(r.best), g.ch.history({verbose: true}).pop() || null);
    } catch {}
    return `<p>${U.best.replace('{m}', sanOf(g.fen, r.best))}${this.zh() ? '' : ' '}${y}</p><p class="ow-s">${U.arrow}</p>`;
  },
  mat(n) {
    n = Math.round(n);
    return Math.abs(n) < 1 ? '' : `<p>${this.T().mat[n > 0 ? 0 : 1].replace('{n}', Math.abs(n))}</p>`;
  },

  async act(d, x) {
    if (d.startsWith('rules')) return Rules.show(d.slice(6) || 'c');
    if (d === 'music') {
      Music.turn(!Music.playing);
      return void (x.textContent = Music.playing ? this.T().off : this.T().on);
    }
    if (d === 'next') {
      S.set.next = S.set.next === false;
      save();
      Flow.stop();
      return void (x.textContent = S.set.next ? this.T().off : this.T().on);
    }
    if (d === 'more') {
      x.closest('p').remove();
      return void this.say(this.more());
    }
    if (d === 'best') return this.ask(this.T().chips.duel[1]);
    if (d === 'skins') {
      const s = $('.skins');
      if (!s) return;
      if (innerWidth < 700) this.hide();
      s.open = true;
      return s.scrollIntoView({block: 'center', behavior: Flow.calm() ? 'auto' : 'smooth'});
    }
    if (d === 'save') {
      nav.go('profile');
      if (innerWidth < 700) this.hide();
      return;
    }
    if (d === 'fun') {
      x.closest('p').remove();
      return void this.say(await this.told('fun'));
    }
    if (d === 'day') {
      const go = () => {
        const e = $('#h-day');
        if (e) e.scrollIntoView({block: 'center'});
      };
      if (active !== Home) {
        nav.go('');
        setTimeout(go, 900);
      } else go();
      if (innerWidth < 700) this.hide();
      return;
    }
    if (d.startsWith('lang:')) {
      const l = d.slice(5);
      if (l !== S.lang) return void nav.lang(l).catch(() => {});
    }
  }
};

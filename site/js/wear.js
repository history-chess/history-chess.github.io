// Гардероб совы: наряд по эпохе, по часам и по праздникам, выражение глаз по ходу партии.
// Наряд, который она хоть раз примерила, остаётся в кабинете: его можно надеть насовсем.
const Wear = (() => {
  const K = '#241c16',
    lf = (x, y, a, c) =>
      `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="2.3" transform="rotate(${a} ${x} ${y})" fill="${c}" stroke="${K}" stroke-width=".9"/>`,
    ball = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K}" stroke-width="1.1"/>`,
    pa = (d, c, w = 1.2) => `<path d="${d}" fill="${c}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`,
    ln = (d, c = K, w = 1.2) =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    star = (x, y, r, c = '#F2D58A') =>
      `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z" fill="${c}"/>`;
  const wreath = [
    [8, 20, -70],
    [9.5, 12.5, -50],
    [14, 6.5, -34],
    [20.5, 2.6, -18],
    [27, 1.2, -4]
  ]
    .flatMap(([x, y, a], i) => [
      lf(x, y, a, i % 2 ? '#E2B64A' : '#F2D58A'),
      lf(64 - x, y, -a, i % 2 ? '#E2B64A' : '#F2D58A')
    ])
    .join('');
  const pom = (x, y) => ball(x, y, 4.2, '#FFFDF4');
  // порядок — как в кабинете; рисуется поверх головы, лоб совы на высоте 16, макушка на 8
  const H = {
    laurel: wreath + ball(32, 2.4, 2.4, '#B0322A'),
    turban:
      pa('M8 18C2 4 16-9 32-9S62 4 56 18C46 11 18 11 8 18z', '#EFE0BE') +
      ln('M10 13C20 0 40-4 52-3M8.500 6C18-4 30-7 42-7M19 12C32 2 46 1 56 6', '#B99A62') +
      pa('M32-7C27-13 34-16 40-13 38-9 36-6 32-5z', '#7FB3BE') +
      ball(32, 1.5, 4, '#B0322A') +
      ball(32, 1.5, 1.5, '#F2D58A'),
    wu:
      pa('M17 16C15 2 22-1 23-9H41C42-1 49 2 47 16 39 11 25 11 17 16z', '#2B2A33') +
      pa('M1 3.500h15v5H1zM48 3.500h15v5H48z', '#2B2A33') +
      ln('M20 5C28 2 36 2 44 5', '#57546A') +
      ball(32, 9, 3, '#58C0A5'),
    crown:
      pa('M11 17L7-4 19.500 5 32-11 44.500 5 57-4 53 17C41 12 23 12 11 17z', '#E9BF5A') +
      ln('M12 13C24 8.500 40 8.500 52 13', '#A8792B', 1.6) +
      ball(7, -5, 2.4, '#B0322A') +
      ball(57, -5, 2.4, '#B0322A') +
      ball(32, -11.5, 2.6, '#3E6FA8') +
      ball(32, 4, 2.8, '#B0322A') +
      ball(21, 7, 1.8, '#58A07A') +
      ball(43, 7, 1.8, '#58A07A'),
    beret:
      pa('M46-4C52-14 62-11 60-3 58 2 51 3 45 2z', '#F6EBD0') +
      ln('M46 1C52-3 56-6 59-7', '#B9A477') +
      pa('M8 16C-1 4 15-7 33-7S66 3 56 16C44 9 20 9 8 16z', '#8E2F3C') +
      ln('M10 14C22 7 42 7 54 14', '#E2B64A', 2) +
      ln('M22 1C28-3 36-4 43-2', '#B8606B'),
    bico:
      pa('M3 17C10 10 13-9 32-10S54 10 61 17C47 10 17 10 3 17z', '#2A2C3C') +
      ln('M5 15.500C12 9 16-6 32-7S52 9 59 15.500', '#E2B64A', 1.5) +
      ball(40, 0, 4.4, '#B0322A') +
      ball(40, 0, 2.7, '#F6EBD0') +
      ball(40, 0, 1.2, '#2E5E86'),
    top:
      pa('M19 11L17-11.500H47L45 11z', '#2B2730') +
      pa('M19 11L18.500 4H45.500L45 11z', '#8E2F3C') +
      pa('M7 12C16 6 48 6 57 12 50 18 14 18 7 12z', '#2B2730') +
      ln('M22-9L23 1', '#5D5666', 2),
    bowler:
      pa('M15 12C13-10 51-10 49 12z', '#4A3A30') +
      pa('M15 12C15 8 16 6 16 5 26 9 38 9 48 5 48 6 49 8 49 12z', '#241c16') +
      pa('M8 13C10 8 54 8 56 13 50 18 14 18 8 13z', '#4A3A30') +
      ln('M21 1C23-3 26-5 29-5.500', '#8A7362', 2) +
      `<circle cx="42" cy="27" r="11" fill="none" stroke="#E2B64A" stroke-width="2"/>` +
      ln('M52 31C57 38 55 46 50 52', '#E2B64A', 1.1),
    boater:
      pa('M17 10V-4C24-8 40-8 47-4V10z', '#EBD39C') +
      pa('M17 10V2.500C26 6 38 6 47 2.500V10z', '#2E5E86') +
      ln('M17 6C26 9.500 38 9.500 47 6', '#F6EBD0', 1.6) +
      pa('M5 12C14 6 50 6 59 12 50 18.500 14 18.500 5 12z', '#EBD39C') +
      ln('M10 12.500C20 9 44 9 54 12.500', '#B99A62', 0.9),
    ushanka:
      pa('M7 12C4 24 5 34 11 41 16 38 17 28 15 15zM57 12C60 24 59 34 53 41 48 38 47 28 49 15z', '#6E5644') +
      pa('M9 15C8-4 20-10 32-10S56-4 55 15z', '#4F5A48') +
      pa('M7 17C5 9 8 3 14 2 24-1 40-1 50 2 56 3 59 9 57 17 46 12 18 12 7 17z', '#846A54') +
      ln('M14 7l2 3M22 4l1.500 3.500M31 3.500v3.500M40 4l-1.500 3.500M49 7l-2 3', '#B39A80', 1.3) +
      pa(
        'M29 1.500c-1.200-1-1.800-2.200-1.800-3.500a4.800 4.800 0 1 1 9.600 0c0 1.300-.6 2.500-1.800 3.500l1.600 3h-9.200z',
        '#E9BF5A',
        1
      ),
    robot:
      ln('M32-3V-9', '#8E98AC', 2) +
      ball(32, -9.5, 2.8, '#4FE0CC') +
      pa('M10 17C10 2 20-3 32-3S54 2 54 17C44 12 20 12 10 17z', '#8E98AC') +
      ln('M20 8.500C28 6 36 6 44 8.500', '#5E687E') +
      ball(15, 11, 1.4, '#5E687E') +
      ball(49, 11, 1.4, '#5E687E') +
      pa('M3 22h6v12H3zM55 22h6v12h-6z', '#5E687E') +
      `<circle cx="22" cy="27" r="9.500" fill="none" stroke="#4FE0CC" stroke-width="1.600"/><circle cx="42" cy="27" r="9.500" fill="none" stroke="#4FE0CC" stroke-width="1.600"/>`,
    grad:
      pa('M15 8L16 17C26 11.500 38 11.500 48 17L49 8z', '#2B2A33') +
      pa('M32-11L63 1 32 12 1 1z', '#35343F') +
      ln('M32 0.500C44 2 52 3 55 5V15', '#E2B64A', 1.6) +
      pa('M53 14h4l1 7h-6z', '#E2B64A', 1),
    sleuth:
      pa('M13 14C11-9 53-9 51 14z', '#A9814F') +
      ln('M22-3V11M32-6V10M42-3V11M14 3C26 0 38 0 50 3', '#7A5A33', 1.4) +
      pa('M14 11C9 10 4 14 3 18 9 19 14 18 19 15zM50 11C55 10 60 14 61 18 55 19 50 18 45 15z', '#8E6A3E') +
      ball(32, -6.5, 2, '#7A5A33') +
      `<circle cx="42" cy="27" r="12" fill="#BFE0E8" fill-opacity=".22" stroke="#E2B64A" stroke-width="2.600"/>` +
      ln('M50.500 36L59 46', '#6B4526', 4),
    phones:
      ln('M8 27C4-12 60-12 56 27', K, 5.6) +
      ln('M8 27C4-12 60-12 56 27', '#B0322A', 3.4) +
      `<rect x="2" y="20" width="8.500" height="17" rx="4" fill="#2B2A33" stroke="${K}"/><rect x="53.500" y="20" width="8.500" height="17" rx="4" fill="#2B2A33" stroke="${K}"/>`,
    pilot:
      pa('M9 24C5 0 18-9 32-9S59 0 55 24C52 14 48 11 32 11S12 14 9 24z', '#7A5230') +
      ln('M32-9V11', '#56381F') +
      pa('M10 7C10 1 30 0 32 4 34 0 54 1 54 7 54 14 36 15 32 10 28 15 10 14 10 7z', '#E2B64A') +
      pa(
        'M13.500 7C14 3.500 27 3 28.500 6 28 10.500 15 11.500 13.500 7zM50.500 7C50 3.500 37 3 35.500 6 36 10.500 49 11.500 50.500 7z',
        '#9CCBE0',
        0.9
      ),
    night:
      pa('M10 15C12-4 26-13 42-9 55-6 60 6 59 20 55 12 51 8 46 7 50 10 52 13 53 16 40 10 22 10 10 15z', '#3E5C92') +
      star(24, 2, 3) +
      star(36, -3, 2.4) +
      star(47, -1, 2) +
      pa('M8 13C20 6 44 6 56 13L55 18.500C42 12.500 22 12.500 9 18.500z', '#F6EBD0') +
      ball(59, 21, 3.6, '#F2D58A'),
    santa:
      pa('M11 13C14-7 30-15 46-8 57-3 61 7 59 18 55 11 51 6 45 5 49 8 52 11 53 14z', '#B0322A') +
      ln('M44 5C48 3 51 2 53 2', '#7E1F1A') +
      `<rect x="6" y="9.500" width="52" height="8.600" rx="4.300" fill="#FFFDF4" stroke="${K}" stroke-width="1.100"/>` +
      pom(58.5, 20),
    witch:
      pa('M17 11C22 2 24-6 38-12 36-7 41-1 47 11z', '#4B3A6B') +
      pa('M17 11L19 6C27 9 37 9 45 6L47 11z', '#E4833A') +
      `<rect x="28.500" y="4.800" width="7" height="6.200" rx="1" fill="none" stroke="#F2D58A" stroke-width="1.500"/>` +
      pa('M3 13C14 6 50 6 61 13 50 19 14 19 3 13z', '#4B3A6B'),
    party:
      pa('M18 13L32-10 46 13C38 9.500 26 9.500 18 13z', '#7FB3BE') +
      ln('M25 2.500L36-2M21.500 9L41 3', '#F6EBD0', 2.4) +
      ball(28, 7, 1.6, '#B0322A') +
      ball(36, 6.5, 1.6, '#E2B64A') +
      ball(32, -10, 3, '#E4694A'),
    scarf:
      pa('M9 43C20 52 44 52 55 43L57 50C44 60 20 60 7 50z', '#B0322A') +
      pa('M42 52L51 50 55 63H45z', '#B0322A') +
      ln('M18 48.500l-2 6.500M27 50.500l-1 7M37 50.500l1 7M46 55l7-1.500', '#F2D58A', 1.8)
  };
  const IDS = Object.keys(H);
  // эпоха страницы (как в музыке) → наряд
  const ERA = {
    greece: 'laurel',
    rome: 'laurel',
    india: 'turban',
    baghdad: 'turban',
    china: 'wu',
    spain: 'crown',
    renaissance: 'beret',
    enlight: 'bico',
    napoleon: 'bico',
    romantic: 'top',
    russia: 'top',
    late: 'top',
    nietzsche: 'bowler',
    kant: 'bowler',
    vienna: 'bowler',
    golden: 'boater',
    coldwar: 'ushanka',
    machines: 'robot',
    turk: 'robot'
  };
  const EYES = {
    joy: '<path d="M14.500 30q7.500-10 15 0M34.500 30q7.500-10 15 0" fill="none" stroke="#F6EBCF" stroke-width="3" stroke-linecap="round"/>',
    doze: '<path d="M14.500 27q7.500 6 15 0M34.500 27q7.500 6 15 0" fill="none" stroke="#F6EBCF" stroke-width="2.600" stroke-linecap="round"/><g class="ow-z" fill="none" stroke="#F2D58A" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M52 12h5l-5 6h5"/><path d="M57 2h4l-4 5h4"/></g>',
    oops: '<g class="oe"><circle cx="22" cy="27" r="11" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="42" cy="27" r="11" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="23" cy="27" r="2.800" fill="#1E1A16"/><circle cx="41" cy="27" r="2.800" fill="#1E1A16"/></g>',
    sad: '<g class="oe"><circle cx="22" cy="28" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="42" cy="28" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="23" cy="31" r="4.400" fill="#1E1A16"/><circle cx="41" cy="31" r="4.400" fill="#1E1A16"/><path d="M11 27C13 17 24 14 32 20 40 14 51 17 53 27 46 23 40 21 32 22 24 21 18 23 11 27z" fill="#8C6A3A"/></g>',
    think:
      '<g class="oe"><circle cx="22" cy="27" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="42" cy="27" r="9.500" fill="#F6EBCF" stroke="#C9A557" stroke-width="2.600"/><circle cx="25" cy="23.500" r="4.500" fill="#1E1A16"/><circle cx="45" cy="23.500" r="4.500" fill="#1E1A16"/><circle cx="26.500" cy="22" r="1.400" fill="#F6EBCF"/><circle cx="46.500" cy="22" r="1.400" fill="#F6EBCF"/></g>'
  };
  const face = (hat = '', mood = '') => {
    let s = Owl.FACE;
    if (EYES[mood]) s = s.replace(/<g class="oe">[\s\S]*?<\/g>/, () => EYES[mood]);
    if (H[hat]) s = s.replace('</svg>', () => H[hat] + '</svg>');
    // шляпе нужно место над головой
    return H[hat] && hat !== 'scarf' ? s.replace('viewBox="0 0 64 64"', 'viewBox="-4 -13 72 74"') : s;
  };
  // тёмным шляпам нужен светлый кант: сова сидит на тёмном круге
  for (const i of ['wu', 'top', 'bico', 'bowler', 'grad', 'witch'])
    H[i] = H[i].replaceAll(`stroke="${K}"`, 'stroke="#a18a5c"');
  return {
    IDS,
    H,
    face,
    mood_: '',
    hat: '',
    // праздники и часы
    season(d = new Date()) {
      const n = (d.getMonth() + 1) * 100 + d.getDate(),
        h = d.getHours();
      if (n >= 1220 || n <= 110) return 'santa';
      if (n >= 1029 && n <= 1101) return 'witch';
      // 20 июля — день шахмат; неделя, месяц и сто дней подряд — тоже праздник
      if (n === 720 || [7, 30, 100].includes(Prof.run()[0])) return 'party';
      if (h >= 23 || h < 5) return 'night';
      return n >= 1201 || n < 301 ? 'scarf' : '';
    },
    auto(k) {
      if (k === 'music') return 'phones';
      if (k === 'storm' || k === 'coord') return 'pilot';
      if (k === 'special' || k === 'tasks' || /^(u|theme)-/.test(k)) return 'sleuth';
      if (k === 'exercises' || /^(l|v|m|r|p)-/.test(k)) {
        const e = /^l-(india|china|europe)$/.exec(k);
        return e ? {india: 'turban', china: 'wu', europe: 'crown'}[e[1]] : 'grad';
      }
      const e = k && !/^(trainer|online|profile|campaigns|history|duels|masters|phil)$/.test(k) ? ERA[Music.of(k)] : '';
      return e || (k === 'phil' ? 'laurel' : this.season());
    },
    page(k) {
      const own = S.set.oh,
        h = own === 'none' ? '' : IDS.includes(own) ? own : this.auto(k || '');
      // примерка запоминается, даже если посетитель выбрал один наряд насовсем
      const w = this.auto(k || '');
      if (w && !window.SNAP) Deeds.put('hat', w);
      if (h !== this.hat) {
        this.hat = h;
        this.draw();
      }
    },
    draw() {
      const s = face(this.hat, this.mood_);
      for (const e of [Owl.b, $('#owl-h'), $('.owl-w header .ow-hd')]) if (e) e.innerHTML = s;
      dispatchEvent(new Event('owl'));
    },
    // выражение держится недолго и само проходит
    mood(m, sec = 4) {
      if (window.SNAP || !Owl.b) return;
      clearTimeout(this.tm);
      const was = this.mood_;
      this.mood_ = m;
      if (was !== m) this.draw();
      if (m && sec) this.tm = setTimeout(() => this.mood(''), sec * 1e3);
      if (m === 'joy' && !Flow.calm())
        for (const e of [Owl.b, $('#owl-h')])
          if (e && e.offsetWidth)
            e.animate(
              [0, -9, 0, -6, 0].map((y, i) => ({transform: `translateY(${y}px) rotate(${[0, -6, 0, 6, 0][i]}deg)`})),
              {duration: 760, easing: 'ease-out'}
            );
    },
    // задремала, если её давно не трогали
    nap() {
      let t = 0;
      const wake = () => {
        t = 0;
        if (this.mood_ === 'doze') this.mood('oops', 0.8);
      };
      ['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, wake, {passive: true, capture: true}));
      setInterval(() => {
        if (document.hidden || Owl.open_) return;
        if (++t === 24 && !this.mood_) this.mood('doze', 0);
      }, 5e3);
    },
    // ---- кабинет ----
    got: () => (S.cs || {}).hat || {},
    shelf() {
      const g = this.got(),
        c = S.set.oh || '',
        t = T.ow,
        one = (id, svg, name) =>
          `<li><button type="button" data-h="${id}" aria-pressed="${c === id}">${svg}<b>${name}</b></button></li>`;
      return `<p class="note">${t.l}</p><ul class="wrd">${one('', face(this.auto('')), t.auto)}${one('none', face(), t.none)}${IDS.map(
        i =>
          g[i]
            ? one(i, face(i), t.h[i][0])
            : `<li class="no"><span title="${esc(t.h[i][1])}">${face()}<i aria-hidden="true">?</i><b>${t.h[i][1]}</b></span></li>`
      ).join('')}</ul>`;
    },
    pick(id) {
      if (id) S.set.oh = id;
      else delete S.set.oh;
      save();
      this.page(nav.here || '');
      this.mood('joy', 1.6);
    }
  };
})();

// Редкие случаи за доской и привычки: счётчики S.cn и списки S.cs. По ним открываются награды.
const Deeds = {
  n: k => (S.cn || {})[k] || 0,
  size: k => Object.keys((S.cs || {})[k] || {}).length,
  add(k, n = 1) {
    const c = (S.cn = S.cn || {});
    c[k] = (c[k] || 0) + n;
    save();
  },
  once(k) {
    if (!this.n(k)) this.add(k);
  },
  put(k, id) {
    const c = (S.cs = S.cs || {}),
      s = (c[k] = c[k] || {});
    if (s[id]) return;
    s[id] = 1;
    save();
  },
  // конец партии по обычным правилам: U — ходы вида e2e4, me — чей посетитель, end — кто победил
  game(U, me, end) {
    if (window.SNAP || (me !== 'w' && me !== 'b') || !U.length) return;
    const h = new Date().getHours(),
      won = end === me;
    if (U.length > 19 && h < 5) this.once('night');
    if (U.length >= 160) this.once('mara');
    const c = new Chess(),
      V = {p: 1, n: 3, b: 3, r: 5, q: 9, k: 0};
    let low = 0;
    try {
      for (const u of U) {
        const m = c.move({from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4]});
        if (m.color === me) {
          if (m.flags.includes('e')) this.once('ep');
          if (m.promotion && m.promotion !== 'q') this.once('under');
        }
        let d = 0;
        for (const x of c.fen().split(' ')[0]) {
          const v = V[x.toLowerCase()];
          if (v) d += x < 'a' === (me === 'w') ? v : -v;
        }
        // считаем только после своего хода: посреди размена перевес ничего не значит
        if (m.color === me) low = Math.min(low, d);
      }
    } catch {
      return;
    }
    if (won && c.isCheckmate() && U.length <= 20) this.once('short');
    if (won && low <= -5) this.once('phx');
  }
};

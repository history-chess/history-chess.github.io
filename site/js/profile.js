// Профиль: рейтинг, звёзды, награды, карточка для друзей и перенос на другое устройство. Всё лежит в браузере посетителя.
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
  AW: {
    p1: ['p', () => [S.pn, 100]],
    p2: ['b', () => [S.pn, 1000]],
    run: ['n', () => [S.best, 10]],
    s100: ['★', () => [Prof.stars()[0], 100]],
    gold: [
      'q',
      () => [
        CAMPS.some(c => {
          const [a, b] = Camp.sum(c);
          return a === b;
        })
          ? 1
          : 0,
        1
      ]
    ],
    nap: ['@napoleon', () => [S.du.w.napoleon ? 1 : 0, 1]],
    phil: ['@plato', () => [Prof.won(d => d.ph).length, 5]],
    old: ['@akbar', () => [['india', 'shatranj', 'china'].filter(r => Prof.won(d => d.r === r).length).length, 3]],
    bot: ['r', () => [Object.entries(S.wins).some(([l, c]) => +l >= 2000 && c) ? 1 : 0, 1]],
    great: ['k', () => [Prof.won(d => d.m && S.du.w[d.id] > 1).length ? 1 : 0, 1]],
    ms: ['@alfonso', () => [LEAVES.filter(x => S.cp.d[x[0]]).length, 5]],
    day: ['7', () => [Prof.run()[1], 7]],
    op: ['10', () => [Object.keys(S.op).length, 10]],
    all: ['∞', () => [CAMPS.filter(c => Camp.over(c)).length, CAMPS.length]]
  },
  boss: c => (c.rows[c.rows.length - 1][0].startsWith('d-') ? c.rows[c.rows.length - 1][0].slice(2) : 'philidor'),
  leave() {},
  open_(root) {
    const t = T.pf,
      s = t.s,
      [a, b] = this.stars(),
      ex = Object.keys(S.ex).filter(k => S.ex[k]).length,
      over = CAMPS.filter(c => Camp.over(c)),
      [run] = this.run();
    if (navigator.storage && navigator.storage.persist && !window.SNAP) navigator.storage.persist().catch(() => {});
    const tile = (n, v, x = '') => `<div><dt>${n}</dt><dd>${v}</dd>${x ? `<small>${x}</small>` : ''}</div>`;
    root.innerHTML = `<article class="cat prof"><h1>${t.t}</h1><p class="lede">${t.l}</p><div id="pf-come"></div>
      <dl class="pf-n">${tile(s.pr, S.pn ? Math.round(S.pr) : '—', S.pn ? t.sn(S.pn) : '')}${tile(s.tr, S.tn ? Math.round(S.tr) : '—', S.tn ? `${t.gn(S.tn)}${dot()} ${rank(S.tr)}` : '')}${tile(s.st, a, t.of(a, b))}${tile(s.cp, over.length, t.of(over.length, CAMPS.length))}${tile(s.du, this.won().length)}${tile(s.ex, ex)}${tile(s.best, S.best)}${tile(s.run, run)}</dl>
      <h2>${t.camps}</h2><ul class="pf-c">${CAMPS.map(c => {
        const [x, y] = Camp.sum(c),
          o = Camp.over(c);
        return `<li class="${o ? 'won' : x ? '' : 'dim'}"><a href="#c-${c.id}">${face(duOf(this.boss(c)))}<b>${T.cp.n[c.id][0]}</b><span>${T.cp.stars(x, y)}</span></a>${x ? `<button type="button" class="pf-s" data-sh="${c.id}">${t.share}</button>` : ''}</li>`;
      }).join('')}</ul>
      <h2>${t.aw}</h2><ul class="pf-a">${Object.entries(this.AW)
        .map(([k, [g, f]]) => {
          const [x, y] = f(),
            ok = x >= y;
          return `<li class="${ok ? 'on' : ''}"><span class="md" aria-hidden="true">${g[0] === '@' ? face(duOf(g.slice(1))) : /^[a-z]$/.test(g) ? `<i class="pc-g">${{p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚'}[g]}\uFE0E</i>` : `<i>${g}</i>`}</span><b>${t.a[k][0]}</b><span>${t.a[k][1]}</span>${ok || y < 2 ? '' : `<em>${t.of(Math.min(x, y), y)}</em>`}</li>`;
        })
        .join('')}</ul>
      <div class="pf-2"><section><h2>${t.ch}</h2><div id="pf-g"></div></section><section><h2>${t.th}</h2>${this.themes()}</section></div>
      <section class="pf-m" id="pf-m"><h2>${t.mv}</h2><p>${t.mvd}</p><p class="row">${btn('pf-l', t.ml, 'btn-gold')}${btn('pf-f', t.mf, 'btn-line')}<label class="btn btn-line">${t.mo}<input type="file" id="pf-o" accept=".json,application/json" class="sr"></label></p><p id="pf-r" role="status"></p></section></article>`;
    this.graph($('#pf-g'));
    const say = (m, c = '') => {
      const e = $('#pf-r');
      e.className = c;
      e.textContent = m;
    };
    $$('[data-sh]', root).forEach(b => (b.onclick = () => this.share(campOf(b.dataset.sh))));
    $('#pf-l').onclick = async () => {
      const u = location.origin + (PATHS ? urlOf('profile') : location.pathname) + '#p=' + (await this.pack()),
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
        this.open_(root);
        linkify(root);
        $('#pf-r').textContent = t.ok;
        $('#pf-r').className = 'ok';
      } else say(t.no, 'bad');
    };
    if (this.come) {
      const c = this.come,
        e = $('#pf-come');
      this.unpack(c)
        .then(x => {
          if (!x || !e.isConnected) return;
          e.innerHTML = `<div class="msg"><p>${t.ask}</p><p class="row">${btn('pf-y', t.yes, 'btn-gold')}${btn('pf-no', t.nope, 'btn-line')}</p></div>`;
          $('#pf-no').onclick = () => {
            this.come = null;
            e.innerHTML = '';
          };
          $('#pf-y').onclick = () => {
            this.come = null;
            const ok = this.merge(x);
            this.open_(root);
            $('#pf-come').innerHTML = `<p class="msg ${ok ? 'ok' : 'bad'}">${ok ? t.ok : t.no}</p>`;
          };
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
    return `${location.origin}${PATHS ? urlOf('c-' + c.id) : location.pathname}#v=${a}.${b}${n ? '.' + encodeURIComponent(n) : ''}`;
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
      F = (w, s, f = '"Cormorant Garamond","EB Garamond",Georgia,serif') =>
        `${w} ${s}px ${getComputedStyle(document.body).getPropertyValue('--display') || f}`;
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
  async share(c) {
    const t = T.pf,
      d = document.createElement('dialog');
    d.className = 'shr';
    d.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>${T.cp.n[c.id][0]}</h2><img alt="" width="1080" height="1350"><label>${t.nm}<input id="sh-n" maxlength="24" autocomplete="nickname" placeholder="${t.nmp}" value="${esc(this.name(S.set.nm))}"></label><p class="row">${btn('sh-g', t.share, 'btn-gold')}${btn('sh-c', t.lnk, 'btn-line')}${btn('sh-i', t.img, 'btn-line')}</p><p role="status"></p><button class="btn btn-line">${T.fm.close}</button></form>`;
    document.body.append(d);
    d.showModal();
    Flow.dlg(d);
    let blob,
      u = '';
    const st = $('[role=status]', d),
      paint = async () => {
        blob = await this.card(c);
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
      if (await this.copy(this.link(c))) st.textContent = t.cop;
    };
    $('#sh-i').onclick = () => blob && this.save(blob, `history-chess-${c.id}.png`);
    const g = $('#sh-g');
    if (!navigator.share) g.hidden = true;
    g.onclick = async () => {
      const f = blob && new File([blob], `history-chess-${c.id}.png`, {type: 'image/png'}),
        o = {title: 'History Chess', text: `${T.cp.n[c.id][0]}: ${T.cp.stars(...Camp.sum(c))}`, url: this.link(c)};
      try {
        await navigator.share(
          f && navigator.canShare && navigator.canShare({...o, files: [f]}) ? {...o, files: [f]} : o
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
    const {pr, pn, tr, tn, best, storm, th, ex, op, wins, since, rh} = S;
    return {
      hc: 1,
      pr,
      pn,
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
      du: {w: S.du.w, n: S.du.n},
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
    up(S.ex, x.ex);
    up(S.op, x.op, 1);
    up(S.wins, x.wins);
    if (x.du) {
      up(S.du.w, x.du.w, 2);
      up(S.du.n, x.du.n);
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

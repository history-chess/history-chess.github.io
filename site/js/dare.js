// Вызов другу после дуэли и вызов недели на главной.
const Dare = {
  // ссылка из вызова: #v=dw31.Имя. w — победа, l — поражение, d — ничья, c — приглашение; число — ходы
  got: (() => {
    const m = /^#v=d([wldc])(\d{0,3})(?:\.(.*))?$/.exec(location.hash);
    if (!m || (m[1] === 'w' && !+m[2])) return null;
    let n = '';
    try {
      n = decodeURIComponent(m[3] || '');
    } catch {}
    return {k: m[1], m: +m[2], n, at: keyHere()};
  })(),
  best: id => (S.du.b || {})[id] || 0,
  link(d, k, m) {
    const n = Prof.name(S.set.nm);
    return `${linkTo('d-' + d.id)}#v=d${k}${k === 'w' ? m : ''}${n ? '.' + encodeURIComponent(n) : ''}`;
  },
  // заставка кампании, в которой стоит этот соперник
  film(d) {
    const c = CAMPS.find(c => c.rows.flat().includes('d-' + d.id)) || (d.ph && campOf('phil'));
    return Cine.img(c ? c.id : 'home');
  },
  // o: {k, m — ходы, help, str — сила}
  async card(d, o) {
    const t = T.dr,
      p = duP(d),
      cv = document.createElement('canvas'),
      g = cv.getContext('2d'),
      im = u =>
        new Promise((ok, no) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = u;
        }),
      n = Prof.name(S.set.nm),
      fam = getComputedStyle(document.body).getPropertyValue('--display'),
      tx = (s, y, w, z, col, max = 940) => {
        g.textAlign = 'center';
        g.fillStyle = col;
        do g.font = `${w} ${z}px ${fam}`;
        while (g.measureText(s).width > max && (z -= 3) > 24);
        g.fillText(s, 540, y);
      };
    cv.width = 1080;
    cv.height = 1350;
    g.fillStyle = '#1E1A16';
    g.fillRect(0, 0, 1080, 1350);
    try {
      g.drawImage(await im(this.film(d)), 0, 0, 1080, 608);
      const l = g.createLinearGradient(0, 260, 0, 610);
      l.addColorStop(0, 'rgba(30,26,22,.15)');
      l.addColorStop(1, '#1E1A16');
      g.fillStyle = l;
      g.fillRect(0, 0, 1080, 612);
    } catch {}
    try {
      g.drawImage(await im(`${ROOT}img/${d.id}.svg`), 330, 290, 420, 420);
    } catch {}
    tx({w: t.won, l: t.lost, d: t.drew, c: t.wk}[o.k], 790, 500, 46, '#BBAF9C');
    tx(p.n, 885, 700, 92, '#ECD8A2');
    tx(
      o.k === 'c'
        ? `${T.du.str}: ${o.str}`
        : [o.k === 'w' && t.mv(o.m), `${T.du.str}: ${o.str}`, o.k === 'w' && !o.help && t.clean]
            .filter(Boolean)
            .join(' · '),
      955,
      500,
      42,
      '#BBAF9C'
    );
    tx(t.q[o.k], 1080, 700, 74, '#F1E9DB');
    if (n) tx(n, 1165, 600, 48, '#F1E9DB');
    g.strokeStyle = '#A9874A';
    g.lineWidth = 3;
    g.strokeRect(30, 30, 1020, 1290);
    tx('history-chess.github.io', 1272, 600, 42, '#C9A557');
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  },
  open(d, o) {
    const t = T.dr,
      p = duP(d).n;
    Flow.stop();
    Prof.sheet({
      t: o.k === 'c' ? `${t.wk}: ${p}` : t.btn,
      f: d.id,
      card: () => this.card(d, o),
      url: () => this.link(d, o.k, o.m),
      text: () => t.say[o.k](p, t.mv(o.m || 1))
    });
  },
  // приветствие на странице соперника
  note(d) {
    const q = this.got;
    return q && q.at === 'd-' + d.id
      ? `<p class="cm-ch">${T.dr.got[q.k](esc(Prof.name(q.n)), T.dr.mv(q.m || 1))}</p>`
      : '';
  },
  // партия закончена: запомнить лучший результат и сравнить его с другом
  end(d, won, m) {
    if (!won) return '';
    const b = (S.du.b = S.du.b || {}),
      q = this.got,
      t = T.dr,
      w = this.week();
    if (!b[d.id] || m < b[d.id]) b[d.id] = m;
    if (w.d === d) (S.du.k = S.du.k || {})['w' + w.n] = 1;
    save();
    if (!q || q.at !== 'd-' + d.id || q.k === 'c') return '';
    const [x, y] = [t.mv(m), t.mv(q.m || 1)];
    return ` <span class="dr-r">${q.k !== 'w' ? t.res.ok : m < q.m ? t.res.up(x, y) : m === q.m ? t.res.eq(x) : t.res.dn(x, y)}</span>`;
  },

  // ---- вызов недели: один соперник на всех, меняется в понедельник ----
  LIST: 'napoleon plato morphy greco nietzsche tal alfonso kant turk teresa fischer philidor caesar machiavelli anderssen capablanca voltaire lopez alekhine timur tolstoy seneca staunton suntzu franklin lasker akbar aristotle steinitz charles hegel harsha petrosian confucius lucena schopenhauer suli menchik leibniz botvinnik wen heraclitus chigorin khosrow rousseau euwe adli khayyam nimzowitsch smyslov'.split(
    ' '
  ),
  week(t = new Date()) {
    const day = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5),
      n = Math.floor((day + 3) / 7) - 2974,
      L = this.LIST;
    return {n, left: 7 - ((day + 3) % 7), d: duOf(L[((n % L.length) + L.length) % L.length])};
  },
  box() {
    const t = T.dr,
      {n, left, d} = this.week(),
      p = duP(d),
      did = ((S.du.k || {})['w' + n] || 0) > 0,
      b = did && this.best(d.id);
    return `<section class="sec wk" id="week"><div class="next"><a href="#d-${d.id}" tabindex="-1" aria-hidden="true">${face(d, 'big-f' + (did ? ' won' : ''))}</a><div><p class="wk-k">${t.wk}<span>${left > 1 ? t.left(left) : t.left(1)}</span></p><h2 class="nx-k">${p.n}</h2><p class="nx-q">${b ? `${t.did}. ${t.rec(t.mv(b))}` : t.l}</p><p class="row"><a class="btn btn-gold" href="#d-${d.id}">${did ? t.more : t.go}</a>${btn('wk-c', t.call, 'btn-line')}</p></div></div></section>`;
  },
  wire() {
    const e = $('#wk-c'),
      {d} = this.week(),
      m = this.best(d.id);
    if (e) e.onclick = () => this.open(d, {k: m ? 'w' : 'c', m, help: 1, str: duStr(d, duReal(d) ? 0 : 1)});
  }
};

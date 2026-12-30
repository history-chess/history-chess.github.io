// История: карта, машина времени, графики по открытой базе партий, чемпионы, даты.
const el = (t, a = {}, ...k) => {
  const e = document.createElementNS(
    /^(svg|g|path|line|circle|rect|text)$/.test(t) ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml',
    t
  );
  for (const n in a) a[n] != null && e.setAttribute(n, a[n]);
  e.append(...k.filter(x => x != null));
  return e;
};
// запись чисел на языке сайта; готовые форматы хранятся, создавать их каждый раз долго
const NF = {},
  fmtN = (x, d = 0) => {
    const k = T.loc + d;
    if (!NF[k]) NF[k] = new Intl.NumberFormat(T.loc, {maximumFractionDigits: d, minimumFractionDigits: 0});
    return NF[k].format(x);
  };
// Перерисовка при изменении ширины
const onWidth = (box, f) => {
  let w = 0;
  const o = new ResizeObserver(() => {
    const n = Math.round(box.clientWidth);
    if (n && n !== w) {
      w = n;
      f(n);
    }
  });
  o.observe(box);
};
const table = (head, rows) =>
  `<details class="tv"><summary>${T.hi.tbl}</summary><div><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c ?? '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;

// Линии или слои. o: x — подписи, s — ряды {n,c,v}, y — [мин,макс,шаг], stack, fmt, ev {индекс: текст}, tick — какие подписи показать
function chart(box, o) {
  const plot = box.appendChild(el('div', {class: 'plot', tabindex: 0, role: 'img', 'aria-label': o.label})),
    tip = box.appendChild(el('div', {class: 'tip', hidden: ''}));
  if (o.s.length > 1) {
    const lg = el('div', {class: 'lg'});
    o.s.forEach(s => {
      const i = el('i', {class: o.stack ? 'bx' : 'ln'});
      i.style.background = s.c;
      lg.append(el('span', {}, i, s.n));
    });
    box.prepend(lg);
  }
  let draw = () => {},
    cur = -1;
  onWidth(plot, W => {
    const H = o.h || (W < 520 ? 230 : 290),
      L = o.small ? 26 : 38,
      Rr = o.small ? 8 : o.end ? (W < 520 ? 58 : 78) : 14,
      Tp = 12,
      B = 26,
      n = o.x.length,
      X = i => L + (W - L - Rr) * (n > 1 ? i / (n - 1) : 0.5),
      [lo, hi, st] = o.y,
      Y = v => Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo));
    const svg = el('svg', {viewBox: `0 0 ${W} ${H}`, width: W, height: H});
    for (let v = lo; v <= hi + 1e-9; v += st) {
      svg.append(
        el('line', {x1: L, x2: W - Rr, y1: Y(v), y2: Y(v), class: v === lo ? 'ax' : 'gr'}),
        el('text', {x: L - 6, y: Y(v) + 4, class: 't', 'text-anchor': 'end'}, fmtN(v))
      );
    }
    const every = o.tick || Math.ceil(n / (W < 520 ? 5 : 9));
    o.x.forEach((x, i) => {
      if ((i % every === 0 && (n - 1 - i >= every * 0.6 || i === n - 1)) || i === n - 1)
        svg.append(
          el(
            'text',
            {x: X(i), y: H - 7, class: 't', 'text-anchor': i === n - 1 ? 'end' : i ? 'middle' : 'start'},
            String(x)
          )
        );
    });
    if (o.stack) {
      const base = o.x.map(() => 0);
      o.s.forEach(s => {
        const a = base.slice();
        s.v.forEach((v, i) => (base[i] += v));
        const top = base.map((v, i) => [X(i), Y(Math.min(v, hi))]),
          bot = a.map((v, i) => [X(i), Y(v)]).reverse();
        svg.append(
          el('path', {
            d: 'M' + [...top, ...bot].map(p => p.map(z => z.toFixed(1)).join(' ')).join('L') + 'Z',
            fill: s.c,
            class: 'lay'
          })
        );
        const k = s.at ?? Math.round(n / 2),
          h = Y(a[k]) - Y(base[k]);
        if (h > 20)
          svg.append(el('text', {x: X(k), y: Y((a[k] + base[k]) / 2) + 5, class: 'in', 'text-anchor': 'middle'}, s.n));
      });
    } else
      o.s.forEach(s => {
        let d = '',
          pen = false;
        s.v.forEach((v, i) => {
          if (v == null) {
            pen = false;
            return;
          }
          d += (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1);
          pen = true;
        });
        const ok = s.v.map((v, i) => (v == null ? -1 : i)).filter(i => i >= 0),
          z = ok[ok.length - 1],
          a = ok[0];
        if (o.s.length === 1)
          svg.append(
            el('path', {d: d + `L${X(z).toFixed(1)} ${Y(lo)}L${X(a).toFixed(1)} ${Y(lo)}Z`, fill: s.c, class: 'wash'})
          );
        svg.append(
          el('path', {d, stroke: s.c, class: 'line'}),
          el('circle', {cx: X(z), cy: Y(s.v[z]), r: 4.5, fill: s.c, class: 'dot'})
        );
        if (o.end)
          svg.append(
            el('text', {x: X(z) + 9, y: Y(s.v[z]) + 4, class: 't b'}, o.end === 'name' ? s.n : fmtN(s.v[z], o.d || 0))
          );
      });
    for (const i in o.ev || {}) {
      const s = o.s[o.evs || 0],
        v = s.v[i] ?? o.s[0].v[i];
      svg.append(el('circle', {cx: X(+i), cy: Y(v), r: 7, class: 'evd'}));
    }
    const hair = el('line', {y1: Tp, y2: H - B, class: 'hair', visibility: 'hidden'}),
      pts = o.stack ? [] : o.s.map(s => el('circle', {r: 5, fill: s.c, class: 'dot', visibility: 'hidden'}));
    svg.append(hair, ...pts);
    plot.replaceChildren(svg);
    draw = i => {
      cur = i;
      hair.setAttribute('x1', X(i));
      hair.setAttribute('x2', X(i));
      hair.setAttribute('visibility', 'visible');
      pts.forEach((p, k) => {
        const v = o.s[k].v[i];
        if (v == null) return p.setAttribute('visibility', 'hidden');
        p.setAttribute('cx', X(i));
        p.setAttribute('cy', Y(v));
        p.setAttribute('visibility', 'visible');
      });
      tip.replaceChildren(el('b', {}, o.head ? o.head(i) : String(o.x[i])));
      o.s.forEach(s => {
        if (s.v[i] == null) return;
        const k = el('i', {});
        k.style.background = s.c;
        tip.append(
          el(
            'p',
            {},
            k,
            el('strong', {}, fmtN(s.v[i], o.d || 0) + (o.unit || '')),
            ' ' + (o.s.length > 1 ? s.n : ''),
            s.note && s.note[i] ? el('small', {}, s.note[i]) : null
          )
        );
      });
      if (o.ev && o.ev[i]) tip.append(el('p', {class: 'evt'}, o.ev[i]));
      tip.hidden = false;
      const w = tip.offsetWidth,
        x = X(i);
      tip.style.left = clamp(x + 12 + w > W ? x - 12 - w : x + 12, 0, Math.max(0, W - w)) + 'px';
    };
    plot.onpointermove = plot.onpointerdown = e => {
      const b = plot.getBoundingClientRect();
      draw(clamp(Math.round(((e.clientX - b.left - L) / (W - L - Rr)) * (n - 1)), 0, n - 1));
    };
    const off = () => {
      hair.setAttribute('visibility', 'hidden');
      pts.forEach(p => p.setAttribute('visibility', 'hidden'));
      tip.hidden = true;
    };
    plot.onpointerleave = e => {
      if (e.pointerType === 'mouse') off();
    };
    plot.onblur = off;
    plot.onfocus = () => {
      if (cur < 0 && plot.matches(':focus-visible')) draw(n - 1);
    };
    plot.onkeydown = e => {
      const d = {ArrowRight: 1, ArrowLeft: -1}[e.key];
      if (d) {
        e.preventDefault();
        draw(clamp((cur < 0 ? n - 1 : cur) + d, 0, n - 1));
      }
      if (e.key === 'Escape') off();
    };
  });
}

// Поля, которые бьёт фигура с d4: старые и новые ходы
const reach = (p, old) => {
  const [x, y] = [3, 3],
    o = [];
  const add = (a, b) => {
    if (a >= 0 && b >= 0 && a < 8 && b < 8) {
      o.push(a + ',' + b);
      return true;
    }
    return false;
  };
  if (old) for (const [a, b] of DG) p === 'q' ? add(x + a, y + b) : add(x + 2 * a, y + 2 * b);
  else
    for (const [a, b] of p === 'q' ? AL : DG) {
      let i = 1;
      while (add(x + a * i, y + b * i)) i++;
    }
  return new Set(o);
};
const reachBoard = (p, old, fen) => {
  const R = reach(p, old);
  let h = '';
  for (let y = 7; y >= 0; y--)
    for (let x = 0; x < 8; x++)
      if (R.has(x + ',' + y)) h += `<b class="dot" style="left:${x * 12.5}%;top:${(7 - y) * 12.5}%"></b>`;
  return diagram(fen)
    .replace('<div class="board mini', '<div class="board mini rb')
    .replace(/<\/div>$/, h + '</div>');
};

// Рассказы (lang/hist-*.js) весят как небольшая книга, поэтому загружаются только в разделе «История»
const Story = {
  get t() {
    return (window.STORY || {})[S.lang];
  },
  load() {
    const l = S.lang;
    if (this.t) return Promise.resolve();
    return (this[l] =
      this[l] ||
      loadScript('lang/hist-' + l + '.js').catch(e => {
        delete this[l];
        throw e;
      }));
  },
  ps: a => (Array.isArray(a) ? a : [a]).map(p => `<p>${p}</p>`).join(''),
  facts: L => `<dl class="fx">${L.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`,
  link: k => (k ? `<a class="btn btn-line" href="#${k}">${titleOf(k)}</a>` : ''),
  // Карта: четыре эпохи, в каждой сначала вступление, потом остановки по порядку
  stops() {
    const s = this.t;
    return s.ep.flatMap((e, i) => [
      {e: i, n: e[2], y: e[1], x: e[3]},
      ...HIST.stops.flatMap(([k, z, l], j) =>
        z === i ? [{e: i, k, j, l, y: s.map[j][0], n: s.map[j][1], x: s.map[j][2], f: s.map[j][3]}] : []
      )
    ]);
  }
};

const Hist = {
  // only — одна тема отдельной страницей: #hi-men, #hi-elo…
  open(root, only = '') {
    this.leave();
    const dead = (this.dead = {v: false});
    if (!Story.t) {
      // готовую страницу с сервера не стираем: рассказы придут через мгновение
      if (!$('.hist', root)) root.innerHTML = `<article class="cat hist"><p class="note">${T.thinking}</p></article>`;
      const go = () => {
        if (dead.v) return;
        this.open(root, only);
        Flow.enter();
      };
      Story.load().then(go, () => {
        if (!dead.v) root.innerHTML = `<article class="cat hist"><p class="note">${T.t.hf}</p></article>`;
      });
      return;
    }
    const t = T.hi,
      s = Story.t,
      H = window.HIST;
    const has = k =>
        !only ||
        ({hand: ['hand', 'power'], stats: ['moves', 'fash', 'draws', 'len', 'comp']}[only] || [only]).includes(k),
      solo = only && !['hand', 'stats'].includes(only),
      pg = k => ({power: 'hand', moves: 'stats', fash: 'stats', draws: 'stats', len: 'stats', comp: 'stats'})[k] || k;
    const sec = (k, body, src) =>
        !has(k)
          ? ''
          : `<section class="hs" id="h-${k}">${solo ? '' : `<h2>${only ? t.s[k][0] : `<a href="#hi-${pg(k)}">${t.s[k][0]}</a>`}</h2><p class="lede">${t.s[k][1]}</p>`}${body}${src ? `<p class="note src-n">${src}</p>` : ''}</section>`,
      db = t.src.db(fmtN(H.n)),
      D = H.dec,
      yrs = D.map(d => d[0]);
    const X =
        '<a href="https://chesshistory.github.io/" target="_blank" rel="noopener" lang="en">A visual history of chessmen</a>',
      W = '<a href="https://en.wikipedia.org/wiki/Chess_piece" target="_blank" rel="noopener">Wikipedia</a>',
      hx = (k, n) => sec(k, Hands.html(k), n),
      say = k => `<p class="hs-p">${s.gr[k]}</p>`;
    root.innerHTML = `<article class="cat hist"><header>${
      only
        ? `<p class="crumb"><a href="#history">${t.t}</a></p><h1>${titleOf('hi-' + only)}</h1><p class="lede">${solo ? t.s[only][1] : T.seo.p['hi-' + only][1]}</p></header>`
        : `<h1>${t.t}</h1><p class="lede">${t.l}</p><nav class="hnav" aria-label="${t.t}">${Object.entries(t.nav)
            .map(([k, n]) => `<button type="button" class="chip" data-to="${k}">${n}</button>`)
            .join('')}</nav></header>`
    }
      ${sec('map', `<div class="hm-w"><div class="hm-l"><div class="ep-t" role="group" aria-label="${esc(t.s.map[0])}">${s.ep.map((e, i) => `<button type="button" data-e="${i}"><b>${e[0]}</b><span>${e[1]}</span></button>`).join('')}</div><div class="mapw"><div class="map"><svg viewBox="0 0 ${H.map.w} ${H.map.h}" aria-hidden="true"><path class="land" d="${H.map.d}"/><g id="mp-r"></g></svg>${H.stops.map(([k], i) => `<button type="button" class="mp" data-i="${i}" style="left:${(H.map.p[k][0] / H.map.w) * 100}%;top:${(H.map.p[k][1] / H.map.h) * 100}%" aria-label="${esc(s.map[i][1])}, ${esc(s.map[i][0])}"><span>${i + 1}</span></button>`).join('')}</div></div><div class="hm-n"><button type="button" id="mp-p" aria-label="${T.lesUi.prev}">‹</button><p id="mp-o"></p><button type="button" id="mp-n" aria-label="${t.next}">›</button><i id="mp-b"></i></div></div><div class="card story" id="mp-c" aria-live="polite"></div></div>`)}
      ${sec('rules', `<div class="tm-s"><input type="range" id="tm" min="0" max="${t.rules.length - 1}" step="1" value="0" aria-label="${t.yr}"><div class="tm-l">${t.rules.map((r, i) => `<button type="button" data-k="${i}">${r[0]}</button>`).join('')}</div></div><div class="tm"><div class="tm-b"></div><div class="tm-t"><div class="card story" id="tm-c" aria-live="polite"></div><div class="tm-r"><figure><div id="tm-q"></div><figcaption>${t.qm}</figcaption></figure><figure><div id="tm-e"></div><figcaption>${t.bm}</figcaption></figure></div></div></div>`)}
      ${only ? '' : `<section class="hs" id="h-ms"><h2><a href="#alfonso">${T.ms.t}</a></h2>${Leaf.card()}</section>`}
      ${hx('hand')}
      ${sec('power', `<div id="c-pow"></div>${say('power')}`, t.src.calc)}
      ${hx('men', t.src.men(X))}
      ${hx('art', t.src.art(X))}
      ${only ? '' : adBox('exercises')}
      ${hx('word', t.src.word(W))}
      ${hx('guess')}
      ${hx('grain', t.src.grain)}
      ${sec('moves', `<div class="ch" id="c-mv"></div>${say('moves')}`, db)}
      ${sec('fash', `<div class="sm" id="c-fa"></div>${say('fash')}`)}
      ${!has('draws') ? '' : `<div class="two-c">${sec('draws', `<div class="ch" id="c-dr"></div>${say('draws')}`)}${sec('len', `<div class="ch" id="c-le"></div>${say('len')}`)}</div><p class="note src-n">${db}</p>`}
      ${sec('comp', `<div class="ch" id="c-pc"></div>${say('comp')}`, t.src.comp)}
      ${hx('elo', t.src.elo)}
      ${sec('champ', `<div class="reign" id="c-ch"></div><div class="card story" id="ch-c" aria-live="polite"></div>`)}
      ${sec('line', `<ol class="ln-t">${t.line.map((x, i) => `<li><button type="button" aria-expanded="false" data-l="${i}"><time>${x[0]}</time><b>${x[1]}</b></button><div hidden><p>${x[2]}</p>${Story.ps(s.line[i])}${H.lk.line[i] ? `<p class="row">${Story.link(H.lk.line[i])}</p>` : ''}</div></li>`).join('')}</ol>`)}</article>`;
    const card = (id, a, b, c, more = '') => {
      const e = $(id);
      e.innerHTML = `<p class="c-y">${a}</p><h3>${b}</h3>${c}${more}`;
      e.classList.remove('pop');
      void e.offsetWidth;
      e.classList.add('pop');
    };
    // Кнопка под длинным рассказом возвращает к началу блока: там карта, ползунок или шкала
    const top = k => {
      const e = $(k);
      if (e.getBoundingClientRect().top < 0) e.scrollIntoView({behavior: Flow.calm() ? 'auto' : 'smooth'});
    };
    // Карта
    if (has('map')) {
      const L = Story.stops(),
        P = H.map.p,
        w = $('.mapw');
      let at = 0;
      const arc = k => {
        const [x1, y1] = P[H.from[k]],
          [x2, y2] = P[k];
        return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - Math.hypot(x2 - x1, y2 - y1) * 0.18} ${x2} ${y2}`;
      };
      // что показать в окошке карты: остановку или середину всей эпохи
      const look = (x, how) => {
        const q = x.k ? P[x.k] : H.mid[x.e];
        w.scrollTo({
          left: (q[0] / H.map.w) * w.scrollWidth - w.clientWidth / 2,
          top: (q[1] / H.map.h) * w.scrollHeight - w.clientHeight / 2,
          behavior: how
        });
      };
      const place = (i, how = 'smooth') => {
        at = i = (i + L.length) % L.length;
        const x = L[i],
          n = L[(i + 1) % L.length],
          zoom = $('.map').dataset.z;
        $$('[data-e]', root).forEach((b, k) => b.setAttribute('aria-pressed', k === x.e));
        $('.map').dataset.z = x.e;
        $$('.mp').forEach((b, j) => {
          const mine = H.stops[j][1] === x.e;
          b.setAttribute('aria-pressed', x.j === j);
          b.classList.toggle('far', !mine);
          b.classList.toggle('past', mine && x.k != null && j < x.j);
        });
        $('#mp-r').innerHTML = H.stops
          .map(([k, e], j) =>
            H.from[k] && (e < x.e || (e === x.e && (!x.k || j <= x.j)))
              ? `<path pathLength="1" class="rt${e < x.e ? ' old' : j === x.j ? ' now' : ''}" d="${arc(k)}"/>`
              : ''
          )
          .join('');
        $('#mp-o').textContent = s.ui.of(i + 1, L.length);
        $('#mp-b').style.setProperty('--w', ((i + 1) / L.length) * 100 + '%');
        card(
          '#mp-c',
          x.y,
          x.n,
          Story.ps(x.x),
          `${x.f ? Story.facts(x.f) : ''}<div class="row">${btn('mp-m', s.ui.go(n.k ? n.n : s.ep[n.e][0]), 'btn-gold')}${Story.link(x.l)}</div>`
        );
        $('#mp-m').onclick = () => {
          place(at + 1);
          top('.ep-t');
        };
        look(x, how === 'smooth' && zoom === String(x.e) && !Flow.calm() ? 'smooth' : 'auto');
      };
      $('#mp-p').onclick = () => place(at - 1);
      $('#mp-n').onclick = () => place(at + 1);
      $$('[data-e]', root).forEach((b, e) => (b.onclick = () => place(L.findIndex(x => x.e === e))));
      $$('.mp').forEach((b, j) => (b.onclick = () => place(L.findIndex(x => x.j === j))));
      place(0, 'auto');
      onWidth(w, () => look(L[at], 'auto'));
    }
    // Машина времени
    if (has('rules')) {
      const SE = [
          'india',
          'baghdad',
          'castile',
          'renaissance',
          'renaissance',
          'classic',
          'vienna',
          'digital',
          'digital'
        ],
        E8 = '8/8/8/8/3Q4/8/8/8',
        B8 = '8/8/8/8/3B4/8/8/8',
        LK = ['old-india', null, 'old-europe', 'l-europe', 'l-castle', 'trainer', 'trainer', 'trainer', 'trainer'];
      let cur = 0;
      const time = k => {
        cur = k;
        const r = t.rules[k],
          nx = t.rules[k + 1],
          set = SE[k],
          old = k < 3;
        $('#tm').value = k;
        $('#tm').style.setProperty('--p', (k / (t.rules.length - 1)) * 100 + '%');
        $$('.tm-l button').forEach((b, i) => b.setAttribute('aria-pressed', i === k));
        const box = $('.tm-b');
        box.innerHTML = diagram(k ? START : VARS.india.fen);
        [box, $('#tm-q'), $('#tm-e')].forEach(e => {
          e.dataset.set = set === 'classic' ? '' : set;
          if (set === 'classic') e.removeAttribute('data-set');
          e.removeAttribute('style');
          for (const [a, v] of Object.entries(boardVars(BOARDS[set][0]))) if (v) e.style.setProperty(a, v);
        });
        $('#tm-q').innerHTML = reachBoard('q', old, E8);
        $('#tm-e').innerHTML = reachBoard('b', old, B8);
        card(
          '#tm-c',
          r[0],
          r[1],
          `<p class="c-l">${r[2]}</p>${Story.ps(s.rules[k])}`,
          `<div class="row">${nx ? btn('tm-n', s.ui.go(nx[1]), 'btn-gold') : ''}${LK[k] ? `<a class="btn btn-line" href="#${LK[k]}">${LK[k].startsWith('l-') ? t.les : t.play}</a>` : ''}</div>`
        );
        if (nx)
          $('#tm-n').onclick = () => {
            time(k + 1);
            top('.tm-s');
          };
      };
      $('#tm').oninput = e => +e.target.value !== cur && time(+e.target.value);
      $$('.tm-l button').forEach(b => (b.onclick = () => time(+b.dataset.k)));
      time(0);
    }
    // Сила фигур: среднее число полей на пустой доске, посчитано здесь же
    if (has('power')) {
      const avg = f => {
          let s = 0;
          for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) s += f(x, y);
          return s / 64;
        },
        IN = (a, b) => a >= 0 && b >= 0 && a < 8 && b < 8,
        jump = D => avg((x, y) => D.filter(([a, b]) => IN(x + a, y + b)).length),
        ray = D =>
          avg((x, y) =>
            D.reduce((n, [a, b]) => {
              let i = 1;
              while (IN(x + a * i, y + b * i)) i++;
              return n + i - 1;
            }, 0)
          );
      const PW = [
        ['q', jump(DG), ray(AL)],
        ['b', jump(DG.map(([a, b]) => [2 * a, 2 * b])), ray(DG)],
        ['r', ray(OR), ray(OR)],
        ['n', jump(KN), jump(KN)]
      ];
      $('#c-pow').innerHTML =
        `<div class="pw">${PW.map(([p, a, b]) => `<div class="pw-r"><b>${t.pcs[p]}</b><div>${a === b ? '' : `<div class="bar"><i class="was" style="width:${(a / 23) * 100}%"></i><span>${fmtN(a, 1)} ${t.before}</span></div>`}<div class="bar"><i style="width:${(b / 23) * 100}%"></i><span>${fmtN(b, 1)}${a === b ? '' : ' ' + t.after}</span></div></div></div>`).join('')}</div>`;
    }
    // Графики
    if (has('moves')) {
      const C = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c0)'],
        nm = i => t.dec(D[i][0]) + ', ' + fmtN(D[i][1]) + ' ' + t.games.toLowerCase(),
        col = k => D.map(d => d[k]);
      chart($('#c-mv'), {
        label: t.s.moves[0],
        x: yrs,
        s: [
          ['1.e4', 4, 2],
          ['1.d4', 5, 9],
          [`1.${nt('Nf3')}`, 6, 14],
          ['1.c4', 7, 12],
          [t.other, 8]
        ].map(([n, k, at], i) => ({n, c: C[i], v: col(k), at})),
        y: [0, 100, 25],
        stack: true,
        d: 1,
        unit: ' %',
        head: nm
      });
      $('#c-mv').insertAdjacentHTML(
        'beforeend',
        table(
          [t.yr, '1.e4', '1.d4', '1.' + nt('Nf3'), '1.c4', t.other, t.games],
          D.map(d => [d[0], ...[4, 5, 6, 7, 8].map(k => fmtN(d[k], 1)), fmtN(d[1])])
        )
      );
      Object.values(t.op).forEach((n, i) => {
        const f = $('#c-fa').appendChild(el('figure', {class: 'ch'}));
        f.append(el('figcaption', {}, n));
        chart(f, {
          label: n,
          x: yrs,
          s: [{n, c: 'var(--c2)', v: col(9 + i)}],
          y: [0, 40, 20],
          h: 130,
          small: true,
          d: 1,
          unit: ' %',
          head: nm,
          tick: 8
        });
      });
      $('#c-fa').insertAdjacentHTML(
        'beforeend',
        table(
          [t.yr, ...Object.values(t.op)],
          D.map(d => [d[0], ...[9, 10, 11, 12, 13, 14].map(k => fmtN(d[k], 1))])
        )
      );
      chart($('#c-dr'), {
        label: t.s.draws[0],
        x: yrs,
        s: [{n: '', c: 'var(--c1)', v: col(3)}],
        y: [0, 50, 10],
        h: 220,
        d: 1,
        unit: ' %',
        head: nm
      });
      $('#c-dr').insertAdjacentHTML(
        'beforeend',
        table(
          [t.yr, '%'],
          D.map(d => [d[0], fmtN(d[3], 1)])
        )
      );
      chart($('#c-le'), {
        label: t.s.len[0],
        x: yrs,
        s: [{n: '', c: 'var(--c3)', v: col(2)}],
        y: [0, 50, 10],
        h: 220,
        d: 1,
        head: nm
      });
      $('#c-le').insertAdjacentHTML(
        'beforeend',
        table(
          [t.yr, t.s.len[1]],
          D.map(d => [d[0], fmtN(d[2], 1)])
        )
      );
    }
    if (has('comp')) {
      const Y = [];
      for (let y = 1972; y <= 2022; y++) Y.push(y);
      const ev = {};
      for (const y in t.ev) ev[y - 1972] = t.ev[y];
      chart($('#c-pc'), {
        label: t.s.comp[0],
        x: Y,
        s: [
          {n: t.man, c: 'var(--c1)', v: Y.map(y => H.man[y] ?? null)},
          {n: t.pc, c: 'var(--c2)', v: Y.map(y => H.pc[y] ?? null), note: Y.map(y => H.pcn[y])}
        ],
        y: [1600, 3600, 400],
        h: 300,
        end: 'v',
        ev,
        tick: 10
      });
      $('#c-pc').insertAdjacentHTML(
        'beforeend',
        table(
          [t.yr, t.man, t.pc],
          Y.map(y => [y, H.man[y], H.pc[y]])
        )
      );
    }
    // Чемпионы
    if (has('champ')) {
      const c0 = 1886,
        c1 = 2027,
        rg = $('#c-ch');
      rg.innerHTML =
        t.ch
          .map(
            ([n, a, b], i) =>
              `<button type="button" data-c="${i}" style="left:${((a - c0) / (c1 - c0)) * 100}%;width:${((b - a) / (c1 - c0)) * 100}%" aria-label="${esc(n)}, ${a}–${b}"></button>`
          )
          .join('') +
        [1900, 1925, 1950, 1975, 2000]
          .map(y => `<span style="left:${((y - c0) / (c1 - c0)) * 100}%">${y}</span>`)
          .join('');
      const king = i => {
        i = (i + t.ch.length) % t.ch.length;
        const [n, a, b, x] = t.ch[i];
        $$('[data-c]', rg).forEach((e, k) => e.setAttribute('aria-pressed', k === i));
        card(
          '#ch-c',
          b > 2026 ? `${a} →` : `${a}–${b}`,
          n,
          `<p class="c-l">${x}</p>${Story.ps(s.ch[i])}`,
          `<div class="row">${btn('ch-p', T.lesUi.prev, 'btn-line')}${btn('ch-n', t.next, 'btn-gold')}${Story.link(H.lk.ch[i])}</div>`
        );
        for (const [id, d] of [
          ['#ch-p', -1],
          ['#ch-n', 1]
        ])
          $(id).onclick = () => {
            king(i + d);
            top('#c-ch');
          };
      };
      rg.onclick = e => {
        const b = rg.getBoundingClientRect(),
          y = c0 + ((e.clientX - b.left) / b.width) * (c1 - c0);
        const f = e.target.closest('[data-c]');
        if (e.detail === 0 && f) return king(+f.dataset.c);
        let k = 0,
          d = 1e9;
        t.ch.forEach(([, a, z], i) => {
          const q = Math.abs((a + z) / 2 - y) - (z - a) / 2;
          if (q < d) {
            d = q;
            k = i;
          }
        });
        king(k);
      };
      king(t.ch.length - 1);
    }
    $$('.hnav [data-to]', root).forEach(
      b =>
        (b.onclick = () => {
          const go = () => $('#h-' + b.dataset.to).scrollIntoView({behavior: Flow.calm() ? 'auto' : 'smooth'});
          // графики рисуются, когда раздел разложен: прокрутка ждёт их, иначе остановится не там
          if (Lazy.off()) setTimeout(go, 120);
          else go();
        })
    );
    Hands.init(has);
    // Даты
    $$('[data-l]', root).forEach(
      b =>
        (b.onclick = () => {
          const o = b.getAttribute('aria-expanded') === 'true';
          b.setAttribute('aria-expanded', !o);
          b.nextElementSibling.hidden = o;
        })
    );
  },
  leave() {
    if (this.dead) this.dead.v = true;
  }
};

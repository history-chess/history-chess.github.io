// «История руками»: ходы тогда и сейчас, фигуры восьми эпох, старинные картины, имена фигур, «Угадайте век», зёрна на доске, рейтинг Эло.
const sqn = (x, y) => 'abcdefgh'[x] + (y + 1);
const chips = (id, L, on) =>
  `<div class="seg-c" id="${id}" role="group">${L.map(([k, n]) => `<button type="button" class="chip" data-v="${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`;
const pick = (id, f) => {
  const b = $('#' + id);
  const set = v => {
    $$('.chip', b).forEach(c => c.setAttribute('aria-pressed', c.dataset.v === String(v)));
  };
  b.onclick = e => {
    const c = e.target.closest('.chip');
    if (c) {
      set(c.dataset.v);
      f(c.dataset.v);
    }
  };
  return set;
};
const big = (v, l) => `<p><b>${v}</b><span>${l}</span></p>`;
const manImg = (s, p, alt = '') =>
  `<img src="${ROOT}img/men/${s}-${p}.svg" alt="${esc(alt)}" width="120" height="200" loading="lazy" decoding="async">`;

const Hands = {
  html(k) {
    const t = T.hx,
      P = t.pc,
      pcs = ['k', 'q', 'b', 'n', 'r', 'p'];
    if (k === 'hand')
      return `<div class="rc"><div class="rc-b" id="rc-b"></div><div class="rc-t">${chips(
        'rc-p',
        ['q', 'b', 'r', 'n', 'k'].map(p => [p, P[p]]),
        'q'
      )}${chips(
        'rc-m',
        [
          ['old', t.old],
          ['new', t.now]
        ],
        'old'
      )}<div class="numz" id="rc-n"></div><p class="rc-s" id="rc-s" aria-live="polite"></p></div></div>`;
    if (k === 'men')
      return `${chips(
        'mn-p',
        pcs.map(p => [p, P[p]]),
        'b'
      )}<p class="mn-w" id="mn-w" aria-live="polite"></p><div class="shelf" id="mn-s"></div><div class="mn-c" id="mn-c" aria-live="polite"></div>`;
    if (k === 'art')
      return `${chips(
        'ar-p',
        t.art.map((a, i) => [i, a[0]]),
        0
      )}<div class="ar"><figure><div class="ar-f" id="ar-f"></div><figcaption id="ar-c"></figcaption><p class="hs-p" id="ar-s"></p></figure><div class="card" id="ar-t" aria-live="polite"></div></div>`;
    if (k === 'word')
      return `${chips(
        'wd-p',
        ['b', 'q', 'r', 'n'].map(p => [p, P[p]]),
        'b'
      )}<p class="hs-p" id="wd-t" aria-live="polite"></p><div class="wd"><div class="mapw"><div class="map wd-m" id="wd-m"></div></div><div><p class="wd-s" id="wd-s" aria-live="polite"></p><div class="wd-g" id="wd-g"></div></div></div>`;
    if (k === 'guess') return `<div class="gsx" id="gs"></div>`;
    if (k === 'grain')
      return `<div class="wh"><div class="wh-b" id="gr-b">${Array.from({length: 64}, (_, i) => `<button type="button" class="${(i + (i >> 3)) % 2 ? 'd' : ''}" data-g="${i + 1}" aria-label="${i + 1}">${i + 1}</button>`).join('')}</div><div class="wh-t"><div class="numz" id="gr-n" aria-live="polite"></div><div class="wh-i" id="gr-i"></div><div class="row">${btn('gr-1', '× 2', 'btn-gold')}${btn('gr-a', t.gAll, 'btn-line')}${btn('gr-0', t.gNew, 'btn-line')}</div></div></div><p class="hs-p">${Story.t.gr.grain}</p>`;
    if (k === 'elo')
      return `<div class="elo"><div class="elo-t"><label>${t.eMe} <b id="el-a"></b><input type="range" id="el-1" min="800" max="2900" step="10"></label><label>${t.eOp} <b id="el-b"></b><input type="range" id="el-2" min="800" max="3600" step="1"></label>${chips(
        'el-p',
        t.eL.map((n, i) => [i, n]),
        -1
      )}</div><div class="elo-r"><div class="elo-g" id="el-g" aria-hidden="true">${'<i></i>'.repeat(100)}</div><div><div class="numz" id="el-n" aria-live="polite"></div><p class="rc-s" id="el-s"></p></div></div></div>`;
  },
  init(has = () => true) {
    for (const k of ['hand', 'men', 'art', 'word', 'guess', 'grain', 'elo']) if (has(k)) this[k]();
  },

  // Ходы тогда и сейчас: на каждом поле число ходов, нажатие ведёт фигуру туда кратчайшим путём
  hand() {
    const t = T.hx,
      box = $('#rc-b'),
      HOME = {q: [3, 0], b: [2, 0], r: [0, 0], n: [1, 0], k: [4, 0]},
      st = {p: 'q', old: true, at: [3, 0], busy: 0};
    const next = ([x, y]) => {
      const o = [],
        put = (a, b) => (a >= 0 && b >= 0 && a < 8 && b < 8 ? (o.push([a, b]), true) : false),
        p = st.p;
      if (p === 'n') KN.forEach(([a, b]) => put(x + a, y + b));
      else if (p === 'k') AL.forEach(([a, b]) => put(x + a, y + b));
      else if (st.old && p === 'q') DG.forEach(([a, b]) => put(x + a, y + b));
      else if (st.old && p === 'b') DG.forEach(([a, b]) => put(x + 2 * a, y + 2 * b));
      else
        (p === 'q' ? AL : p === 'b' ? DG : OR).forEach(([a, b]) => {
          let i = 1;
          while (put(x + a * i, y + b * i)) i++;
        });
      return o;
    };
    const walk = () => {
      const d = {},
        from = {},
        q = [st.at];
      d[st.at] = 0;
      while (q.length) {
        const a = q.shift();
        for (const b of next(a))
          if (d[b] == null) {
            d[b] = d[a] + 1;
            from[b] = a;
            q.push(b);
          }
      }
      return {d, from};
    };
    const say = s => ($('#rc-s').textContent = s);
    const frame = () => {
      const set = st.old ? 'medieval' : 'classic';
      skinCss('medieval');
      if (st.old) box.dataset.set = set;
      else box.removeAttribute('data-set');
      box.removeAttribute('style');
      for (const [a, v] of Object.entries(boardVars(BOARDS[set][0]))) if (v) box.style.setProperty(a, v);
      let c = '';
      for (let y = 7; y >= 0; y--)
        for (let x = 0; x < 8; x++) c += `<button type="button" data-x="${x}" data-y="${y}"></button>`;
      box.innerHTML =
        diagram('8/8/8/8/8/8/8/8') +
        `<div class="rc-g">${c}</div><div class="rc-pc"><div class="pc w${st.p}"></div></div>`;
    };
    const spot = () => {
      $('.rc-pc', box).style.transform = `translate(${st.at[0] * 100}%,${(7 - st.at[1]) * 100}%)`;
    };
    const paint = () => {
      const {d} = walk(),
        v = Object.values(d),
        far = Math.max(...v);
      $$('.rc-g button', box).forEach(b => {
        const k = b.dataset.x + ',' + b.dataset.y,
          n = d[k];
        b.className = n ? 'n' + Math.min(n, 6) : n === 0 ? 'me' : '';
        b.textContent = n || '';
        b.setAttribute('aria-label', sqn(+b.dataset.x, +b.dataset.y) + (n ? ', ' + t.mv(n) : ''));
      });
      $('#rc-n').innerHTML = big(next(st.at).length, t.hit) + big(v.length, t.all) + big(far, t.far);
      spot();
    };
    const start = () => {
      st.at = HOME[st.p];
      st.busy++;
      frame();
      paint();
      say(t.hs[st.p === 'q' || st.p === 'b' ? st.p + (st.old ? '0' : '1') : 'x']);
    };
    box.onclick = async e => {
      const b = e.target.closest('.rc-g button');
      if (!b) return;
      const to = [+b.dataset.x, +b.dataset.y],
        {d, from} = walk(),
        id = ++st.busy;
      if (d[to] === 0) return;
      if (d[to] == null) {
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
        return say(t.never(P(), sqn(...to), Object.keys(d).length));
      }
      const way = [];
      for (let s = to; d[s]; s = from[s]) way.unshift(s);
      say(t.go(sqn(...to), way.length));
      for (const s of way) {
        st.at = s;
        spot();
        await wait(matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 300);
        if (st.busy !== id || !box.isConnected) return;
      }
      paint();
    };
    const P = () => t.pc[st.p];
    pick('rc-p', p => {
      st.p = p;
      start();
    });
    pick('rc-m', m => {
      st.old = m === 'old';
      start();
    });
    start();
  },

  // Фигуры сквозь века
  men() {
    const t = T.hx,
      Z = HANDS.sets.map(s => s[0]),
      st = {p: 'b', i: 2};
    const draw = () => {
      $('#mn-w').textContent = t.pn[st.p] + ' ' + Story.t.pn[st.p];
      $('#mn-s').innerHTML = Z.map(
        (k, i) =>
          `<button type="button" data-i="${i}" aria-pressed="${i === st.i}" aria-label="${esc(t.sets[k][0] + ', ' + t.sets[k][1] + ', ' + t.pc[st.p])}">${manImg(k, st.p)}<span>${t.sets[k][1]}</span></button>`
      ).join('');
      card();
    };
    const card = () => {
      const s = Z[st.i],
        [n, y, w, x] = t.sets[s];
      $('#mn-c').innerHTML =
        `<div class="card pop"><p class="c-y">${y}</p><h3>${n}</h3><p class="mn-m">${w}</p><p>${x}</p><p>${Story.t.sets[Z[st.i]]}</p><div class="row">${btn('mn-a', T.lesUi.prev, 'btn-line')}${btn('mn-b', T.hx.nx, 'btn-gold')}</div></div><div class="mn-f">${['k', 'q', 'b', 'n', 'r', 'p'].map(p => `<button type="button" data-p="${p}" aria-pressed="${p === st.p}">${manImg(s, p)}<span>${t.pc[p]}</span></button>`).join('')}</div>`;
      $('#mn-a').onclick = () => go(st.i - 1);
      $('#mn-b').onclick = () => go(st.i + 1);
    };
    const go = i => {
      st.i = (i + Z.length) % Z.length;
      $$('#mn-s button').forEach((b, k) => b.setAttribute('aria-pressed', k === st.i));
      const w = $('#mn-s'),
        b = w.children[st.i];
      w.scrollTo({left: b.offsetLeft - w.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'});
      card();
    };
    const set = pick('mn-p', p => {
      st.p = p;
      const l = $('#mn-s').scrollLeft;
      draw();
      $('#mn-s').scrollLeft = l;
    });
    $('#mn-s').onclick = e => {
      const b = e.target.closest('button');
      b && go(+b.dataset.i);
    };
    $('#mn-c').onclick = e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      st.p = b.dataset.p;
      set(st.p);
      const l = $('#mn-s').scrollLeft;
      draw();
      $('#mn-s').scrollLeft = l;
    };
    draw();
  },

  // Старинные картины: точки, которые можно нажать
  art() {
    const t = T.hx;
    let a = 0,
      i = 0;
    const point = k => {
      const n = t.art[a][3];
      i = (k + n.length) % n.length;
      $$('#ar-f button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      $('#ar-t').innerHTML =
        `<p class="c-y">${i + 1} / ${n.length}</p><h3>${n[i][0]}</h3><p>${n[i][1]}</p><div class="row">${btn('ar-a', T.lesUi.prev, 'btn-line')}${btn('ar-b', T.hx.nx, 'btn-gold')}</div>`;
      $('#ar-t').classList.remove('pop');
      void $('#ar-t').offsetWidth;
      $('#ar-t').classList.add('pop');
      $('#ar-a').onclick = () => point(i - 1);
      $('#ar-b').onclick = () => point(i + 1);
    };
    const show = k => {
      a = +k;
      const [f, w, h, pts] = HANDS.art[a],
        [, n, who] = t.art[a];
      $('#ar-f').className = 'ar-f' + (/^(caxton|mennel)/.test(f) ? ' ink' : '');
      $('#ar-f').innerHTML =
        `<img src="${ROOT}img/art/${f}" alt="${esc(n)}" width="${w}" height="${h}" loading="lazy" decoding="async">${pts.map(([x, z], j) => `<button type="button" style="left:${x}%;top:${z}%" aria-label="${esc(t.art[a][3][j][0])}">${j + 1}</button>`).join('')}`;
      $('#ar-c').innerHTML = `<b>${n}</b> ${who}`;
      $('#ar-s').textContent = Story.t.art[a];
      $$('#ar-f button').forEach((b, j) => (b.onclick = () => point(j)));
      point(0);
    };
    pick('ar-p', show);
    show(0);
  },

  // Как фигуру зовут в разных языках
  word() {
    const t = T.hx,
      M = HIST.map,
      V = [92, -6, 392, 372],
      C = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)'],
      G = 'var(--c0)',
      nm = new Intl.DisplayNames([T.loc], {type: 'language'}),
      ln = l => nm.of(l);
    const show = p => {
      $('#wd-t').textContent = Story.t.word[p];
      const L = Object.entries(HANDS.words[p]).sort((a, b) => b[1].length - a[1].length),
        max = L[0][1].length,
        all = {};
      L.forEach(([m, w], i) => w.forEach(([l, x]) => (all[l] = [m, x, i < 4 && w.length > 1 ? C[i] : G])));
      $('#wd-m').innerHTML =
        `<svg viewBox="${V.join(' ')}" aria-hidden="true"><path class="land" d="${M.d}"/></svg>` +
        Object.entries(all)
          .map(([l, [m, x, c]]) => {
            const [px, py] = HANDS.at[l],
              out = px > V[0] + V[2] - 14,
              X = out ? V[0] + V[2] - 14 : px;
            return `<button type="button" class="wd-d${out ? ' out' : ''}" data-l="${l}" style="left:${((X - V[0]) / V[2]) * 100}%;top:${((clamp(py, 8, 356) - V[1]) / V[3]) * 100}%;--k:${c}" aria-label="${esc(`${ln(l)}: ${x}, ${t.mean[m]}`)}">${out ? l + ' →' : l}</button>`;
          })
          .join('');
      $('#wd-g').innerHTML = L.map(
        ([m, w]) =>
          `<section${w.length < 3 ? ' class="s"' : ''}><h3><i style="background:${all[w[0][0]][2]};width:${(w.length / max) * 46}%"></i>${t.mean[m]} <small>${w.length}</small></h3><p>${w.map(([l, x]) => `<button type="button" data-l="${l}"><bdi lang="${l}">${x}</bdi></button>`).join('')}</p></section>`
      ).join('');
      const one = (l, sc) => {
        const [m, x] = all[l];
        $$('[data-l]', $('.wd')).forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
        $('#wd-s').innerHTML = `<b><bdi lang="${l}">${x}</bdi></b> ${ln(l)}. ${t.lit(t.mean[m])}`;
        if (sc) {
          const w = $('.wd .mapw'),
            b = $(`.wd-d[data-l="${l}"]`);
          w.scrollTo({left: b.offsetLeft - w.clientWidth / 2, behavior: sc === 1 ? 'auto' : 'smooth'});
        }
      };
      $('#wd-m').onclick = e => {
        const b = e.target.closest('[data-l]');
        b && one(b.dataset.l);
      };
      $('#wd-g').onclick = e => {
        const b = e.target.closest('[data-l]');
        b && one(b.dataset.l, true);
      };
      const own = document.documentElement.lang.slice(0, 2);
      one(all[own] ? own : 'fr', 1);
    };
    pick('wd-p', show);
    show('b');
  },

  // Игра: по одной фигуре назвать год
  guess() {
    const t = T.hx,
      box = $('#gs'),
      A = 800,
      Z = 1900,
      X = y => ((y - A) / (Z - A)) * 100;
    let r, sum, L;
    const mix = a =>
      a
        .map(x => [Math.random(), x])
        .sort((p, q) => p[0] - q[0])
        .map(x => x[1]);
    const begin = () => {
      r = 0;
      sum = 0;
      L = mix(HANDS.sets)
        .slice(0, 5)
        .map(s => [s, rnd(['k', 'q', 'b', 'n', 'r'])]);
      ask();
    };
    const ask = () => {
      const [s, p] = L[r];
      box.innerHTML = `<div class="gsx-i">${manImg(s[0], p, t.pc[p])}</div><div class="gsx-t"><p class="c-y">${t.rd(r + 1, 5)} · ${t.pts(sum)}</p><h3>${t.pc[p]}. ${t.when}</h3><p class="gsx-y" id="gs-y">1350</p><div class="gsx-l"><input type="range" id="gs-r" min="${A}" max="${Z}" step="10" value="1350" aria-label="${T.hi.yr}"><div class="gsx-m" id="gs-m"></div><div class="gsx-k">${[800, 1200, 1600, 1900].map(y => `<span style="left:${X(y)}%">${y}</span>`).join('')}</div></div><div id="gs-o" aria-live="polite">${btn('gs-c', t.chk, 'btn-gold')}</div></div>`;
      const i = $('#gs-r'),
        f = () => {
          $('#gs-y').textContent = i.value;
          i.style.setProperty('--p', X(+i.value) + '%');
        };
      i.oninput = f;
      f();
      $('#gs-c').onclick = () => {
        const y = +i.value,
          d = y < s[1] ? s[1] - y : y > s[2] ? y - s[2] : 0,
          g = Math.max(0, Math.round(100 - d / 3));
        sum += g;
        i.disabled = true;
        $('#gs-m').innerHTML = `<i style="left:${X(s[1])}%;width:${Math.max(1.5, X(s[2]) - X(s[1]))}%"></i>`;
        const [n, w, , x] = t.sets[s[0]],
          end = ++r === 5,
          best = Math.max(S.hg || 0, sum);
        if (end && sum > (S.hg || 0)) {
          S.hg = sum;
          save();
        }
        $('.gsx-t .c-y', box).textContent = t.rd(r, 5) + ' · ' + t.pts(sum);
        $('#gs-o').innerHTML =
          `<p class="gsx-a${d > 50 ? ' miss' : ''}"><b>${d ? t.off(d) : t.hitY}</b> +${g}</p><p><b>${n}, ${w}.</b> ${x}</p>${end ? `<p class="gsx-e">${t.end(sum, best)}</p>` : ''}${btn('gs-n', end ? t.again : T.hx.nx, 'btn-gold')}`;
        $('#gs-n').onclick = end ? begin : ask;
        $('#gs-n').focus({preventScroll: true});
      };
    };
    begin();
  },

  // Зёрна: каждая клетка вдвое больше прежней
  grain() {
    const t = T.hx,
      IC = [
        '<path d="M4 20C4 12 12 9 18 12C24 15 22 24 14 25C8 26 4 24 4 20ZM20 13L35 6" />',
        '<path d="M10 12Q20 16 30 12L33 33Q20 38 7 33ZM13 12L11 5Q20 9 29 5L27 12"/>',
        '<path d="M4 9H36V28H4ZM4 15H36M12 9V28M20 9V28M28 9V28"/><circle cx="11" cy="32" r="3.4"/><circle cx="29" cy="32" r="3.4"/>',
        '<path d="M2 25H38L33 34H8ZM8 25V18H26V25M12 18V12H18V18M29 25V10"/>',
        '<path d="M20 36V8M20 14C14 14 12 9 12 5C18 5 20 9 20 14C20 9 22 5 28 5C28 9 26 14 20 14ZM20 23C14 23 11 19 11 14C17 14 20 18 20 23C20 18 23 14 29 14C29 19 26 23 20 23ZM20 32C14 32 11 28 11 23C17 23 20 27 20 32C20 27 23 23 29 23C29 28 26 32 20 32Z"/>'
      ];
    const U = [
      [0.015, 0],
      [50, 1],
      [70e3, 2],
      [6e7, 3],
      [8.4e11, 4]
    ];
    let n = 1,
      run = 0;
    const mass = k =>
      k < 1
        ? [k * 1e3, 'g']
        : k < 1e3
          ? [k, 'kg']
          : k < 1e9
            ? [k / 1e3, 't']
            : k < 1e12
              ? [k / 1e9, 'mt']
              : [k / 1e12, 'bt'];
    const draw = () => {
      const on = 1n << BigInt(n - 1),
        sum = (1n << BigInt(n)) - 1n,
        kg = Number(sum) * 65e-6,
        [m, u] = mass(kg);
      $$('#gr-b button').forEach((b, i) => {
        b.classList.toggle('on', i < n);
        b.classList.toggle('now', i === n - 1);
        b.style.setProperty('--h', (i + 1) / 64);
      });
      const f = x => fmtN(x, x < 1 ? 3 : x < 10 ? 1 : 0);
      $('#gr-n').innerHTML =
        big(on.toLocaleString(T.loc), t.gOn(n)) +
        big(sum.toLocaleString(T.loc), t.gSum) +
        big(f(m) + ' ' + t.unit[u], t.gKg);
      let k = -1;
      U.forEach(([w], i) => {
        if (kg >= w) k = i;
      });
      if (k < 0) {
        $('#gr-i').innerHTML = `<p>${t.gLess}</p>`;
      } else {
        const c = kg / U[k][0],
          q = Math.min(12, Math.max(1, Math.round(c)));
        $('#gr-i').innerHTML =
          `<div>${`<svg viewBox="0 0 40 40" aria-hidden="true">${IC[k]}</svg>`.repeat(q)}${c > 12.5 ? '<b>…</b>' : ''}</div><p>${t.gEq(f(c), k, Math.round(c))}</p>`;
      }
      $('#gr-1').disabled = $('#gr-a').disabled = n === 64;
    };
    $('#gr-b').onclick = e => {
      const b = e.target.closest('button');
      if (b) {
        run++;
        n = +b.dataset.g;
        draw();
      }
    };
    $('#gr-1').onclick = () => {
      run++;
      n = Math.min(64, n + 1);
      draw();
    };
    $('#gr-0').onclick = () => {
      run++;
      n = 1;
      draw();
    };
    $('#gr-a').onclick = async () => {
      const id = ++run;
      while (n < 64 && run === id && $('#gr-b')) {
        n++;
        draw();
        await wait(110);
      }
    };
    draw();
  },

  // Рейтинг Эло: сто партий против соперника
  elo() {
    const t = T.hx,
      a = $('#el-1'),
      b = $('#el-2'),
      op = [1000, 1500, 2300, 2500, 2882, HIST.pc[2022] || 3500];
    a.value = clamp(Math.round((S.tr > 600 ? S.tr : 1200) / 10) * 10, 800, 2900);
    b.value = 1500;
    const draw = () => {
      const x = +a.value,
        y = +b.value,
        e = 1 / (1 + 10 ** ((y - x) / 400)),
        w = Math.round(e * 100),
        K = 20,
        d = v => {
          const r = Math.round(K * (v - e));
          return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r);
        };
      [a, b].forEach(i => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%'));
      $('#el-a').textContent = x;
      $('#el-b').textContent = y;
      $$('#el-g i').forEach((c, i) => (c.className = i < w ? 'on' : ''));
      const s = e * 100;
      $('#el-n').innerHTML =
        big(s < 1 ? '< 1' : s > 99 && s < 100 ? '> 99' : w, t.ePt) +
        big(d(1), t.eW) +
        big(d(0.5), t.eD) +
        big(d(0), t.eLo);
      $('#el-s').textContent = t.eS(Math.abs(x - y), x - y);
      $$('#el-p .chip').forEach((c, i) => c.setAttribute('aria-pressed', Math.abs(op[i] - y) <= 5));
    };
    a.oninput = b.oninput = draw;
    $('#el-p').onclick = e => {
      const c = e.target.closest('.chip');
      if (c) {
        b.value = op[+c.dataset.v];
        draw();
      }
    };
    draw();
  }
};

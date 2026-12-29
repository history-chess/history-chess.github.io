// Достижения. Картинки нарисованы тем же пером, что и мультики (Film.AC в js/film.js), готовые лежат в img/ach.
// S.ac: какое достижение в какой день получено.
const Awards = {
  // [номер, ценность (1 бронза, 2 серебро, 3 золото), сколько сделано и сколько нужно]
  G: (() => {
    const one = f => () => [f() ? 1 : 0, 1],
      solved = () => S.ps ?? S.pn,
      all = f => () => {
        const L = EXERCISES.filter(f);
        return [L.filter(e => exDone(e.id)).length, L.length];
      },
      les = L => () => [L.filter(l => S.ex[l.id]).length, L.length],
      full = c => {
        const [a, b] = Camp.sum(c);
        return a === b;
      };
    return [
      [
        ['t1', 1, () => [solved(), 1]],
        ['p1', 1, () => [solved(), 100]],
        ['p2', 3, () => [solved(), 1000]],
        ['run', 2, () => [S.best, 10]],
        ['run25', 3, () => [S.best, 25]],
        ['storm', 2, () => [S.storm, 15]],
        ['r15', 2, one(() => S.pn >= 20 && S.pr >= 1500)],
        ['r20', 3, one(() => S.pn >= 20 && S.pr >= 2000)],
        ['th', 2, () => [Object.values(S.th).filter(v => v[1] >= 10 && v[0] / v[1] >= 0.7).length, 6]],
        ['od', 2, () => [ODD_K.filter(k => S.u[k] && S.u[k].ok >= 3).length, ODD_K.length]],
        ['day', 1, () => [Prof.run()[1], 7]],
        ['mon', 3, () => [Prof.run()[1], 30]]
      ],
      [
        ['les', 1, les(LESSONS)],
        ['era', 1, les(ERA_LESSONS)],
        ['mate', 2, all(e => e.k === 'mate')],
        ['pawn', 2, all(e => e.k === 'pawn')],
        ['rook', 2, all(e => e.k === 'rook')],
        ['coord', 2, () => [S.vis.coord || 0, 20]],
        ['op', 1, () => [Object.keys(S.op).length, 10]],
        ['mid', 2, () => [MIDS.filter(m => S.ex['mid-' + m[0]]).length, 8]]
      ],
      [
        ...CAMPS.map(c => [
          'c-' + c.id,
          ['golden', 'coldwar', 'machines', 'phil'].includes(c.id) ? 2 : 1,
          one(() => Camp.over(c))
        ]),
        ['s100', 2, () => [Prof.stars()[0], 100]],
        ['gold', 3, one(() => CAMPS.some(full))],
        ['all', 3, () => [CAMPS.filter(c => Camp.over(c)).length, CAMPS.length]]
      ],
      [
        ['on1', 1, () => [(S.on || {}).n || 0, 1]],
        ['onh', 2, () => [(S.on || {}).o || 0, 1]],
        ['on5', 2, () => [(S.on || {}).w || 0, 5]],
        ['nap', 2, one(() => S.du.w.napoleon)],
        ['phil', 2, () => [Prof.won(d => d.ph).length, 5]],
        ['old', 2, () => [['india', 'shatranj', 'china'].filter(r => Prof.won(d => d.r === r).length).length, 3]],
        ['bot', 3, one(() => Object.entries(S.wins).some(([l, c]) => +l >= 2000 && c))],
        ['great', 3, one(() => Prof.won(d => d.m && S.du.w[d.id] > 1).length)],
        ['ms', 2, () => [LEAVES.filter(x => S.cp.d[x[0]]).length, 5]]
      ],
      [
        ['ep', 1, one(() => Deeds.n('ep'))],
        ['under', 2, one(() => Deeds.n('under'))],
        ['short', 2, one(() => Deeds.n('short'))],
        ['mara', 2, one(() => Deeds.n('mara'))],
        ['phx', 3, one(() => Deeds.n('phx'))],
        ['g100', 3, () => [Prof.tally().g, 100]],
        ['d100', 3, () => [Prof.days().length, 100]],
        ['paper', 2, () => [Deeds.n('paper'), 30]],
        ['rev', 2, () => [Deeds.n('rev'), 5]],
        ['hat', 2, () => [Deeds.size('hat'), 10]],
        ['owl', 1, () => [Deeds.n('owl'), 10]],
        ['sk', 1, () => [Deeds.size('sk'), 8]],
        ['mus', 1, () => [Deeds.size('mus'), 6]],
        ['night', 1, one(() => Deeds.n('night'))]
      ]
    ];
  })(),
  img: id => `${ROOT}img/ach/${id}.webp`,
  pts() {
    return this.G.flat().reduce((n, [id, k]) => n + ((S.ac || {})[id] ? k : 0), 0);
  },
  // звание по очкам: пешка, конь, слон, ладья, ферзь, король
  RANK: [0, 6, 14, 26, 42, 60],
  rank() {
    const p = this.pts(),
      i = this.RANK.filter(x => x <= p).length - 1;
    return {i, p, a: this.RANK[i], b: this.RANK[i + 1]};
  },
  // новое достижение находится само после любого сохранения прогресса
  check(quiet) {
    if (window.SNAP || !T) return;
    const first = !S.ac,
      had = (S.ac = S.ac || {}),
      L = this.G.flat()
        .filter(([id, , f]) => {
          if (had[id]) return false;
          const [a, b] = f();
          return a >= b;
        })
        .map(x => x[0]);
    if (!L.length) return;
    L.forEach(id => (had[id] = today()));
    save();
    if (quiet) return;
    // у давнего посетителя их сразу много: говорим одной строкой
    if (first && L.length > 2) this.Q.push([L[0], L.length]);
    else this.Q.push(...L.map(id => [id, 0]));
    this.pop();
  },
  Q: [],
  // анимация: пока рисовальщик не загрузился, стоит готовая картинка
  async draw(box, id) {
    if (Flow.calm()) return;
    try {
      if (!window.Film) await loadScript('js/film.js');
      await Film.readyB(id);
    } catch {
      return;
    }
    if (!box.isConnected) return;
    const c = document.createElement('canvas'),
      n = Math.round(box.clientWidth * Math.min(devicePixelRatio || 1, 2)) || 240;
    c.width = c.height = n;
    let t0 = 0;
    const f = t => {
      if (!c.isConnected) return;
      t0 = t0 || t;
      if (!document.hidden) Film.badge(c, id, (t - t0) / 1e3);
      requestAnimationFrame(f);
    };
    Film.badge(c, id, 0);
    box.replaceChildren(c);
    requestAnimationFrame(f);
  },
  pop() {
    if (this.on || !this.Q.length) return;
    const [id, n] = this.Q.shift(),
      e = (this.on = document.createElement('aside')),
      t = T.pf.a[id];
    e.className = 'aw';
    e.setAttribute('role', 'status');
    e.innerHTML = `<a href="#profile"><span class="aw-i"><img src="${this.img(id)}" alt="" width="96" height="96"></span><span><small>${T.cb.nw}</small><b>${n ? T.cb.old(n) : t[0]}</b><span>${n ? T.cb.see : t[1]}</span></span></a><button type="button" aria-label="${T.fm.close}">×</button>`;
    document.body.append(e);
    // рисовальщик грузится, когда плашка уже выехала, чтобы не дёргать ход на доске
    setTimeout(() => this.draw($('.aw-i', e), id), 900);
    const off = () => {
      if (this.on !== e) return;
      this.on = null;
      e.classList.add('off');
      setTimeout(() => {
        e.remove();
        this.pop();
      }, 320);
    };
    $('button', e).onclick = off;
    $('a', e).addEventListener('click', () => setTimeout(off));
    let tm = setTimeout(off, 7e3);
    e.onpointerenter = () => clearTimeout(tm);
    e.onpointerleave = () => (tm = setTimeout(off, 2500));
  },
  // полка в кабинете
  shelf() {
    const t = T.pf;
    return this.G.map((L, i) => {
      const got = L.filter(([id]) => (S.ac || {})[id]).length;
      return `<h3>${T.cb.gr[i]} <span>${t.of(got, L.length)}</span></h3><ul class="ac">${L.map(([id, , f]) => {
        const on = (S.ac || {})[id],
          [a, b] = f();
        return `<li><button type="button" data-ac="${id}" class="${on ? 'on' : ''}"><img src="${this.img(id)}" alt="" width="256" height="256" loading="lazy" decoding="async"><b>${t.a[id][0]}</b>${on || b < 2 ? '' : `<em>${t.of(Math.min(a, b), b)}</em>`}</button></li>`;
      }).join('')}</ul>`;
    }).join('');
  },
  show(id) {
    const t = T.pf.a[id],
      [, k, f] = this.G.flat().find(x => x[0] === id),
      [a, b] = f(),
      on = (S.ac || {})[id],
      d = document.createElement('dialog');
    d.className = 'acd';
    d.innerHTML = `<form method="dialog"><div class="acd-i${on ? '' : ' no'}"><img src="${this.img(id)}" alt="" width="256" height="256"></div><h2 tabindex="-1" autofocus>${t[0]}</h2><p>${t[1]}</p>${b > 1 ? `<p class="acd-b"><i style="--w:${Math.min(100, (a / b) * 100)}%"></i><span>${T.pf.of(Math.min(a, b), b)}</span></p>` : ''}<p class="note">${on ? T.cb.on(Prof.date(on)) : T.cb.no} · +${k}</p><button class="btn btn-line">${T.fm.close}</button></form>`;
    document.body.append(d);
    d.onclose = () => d.remove();
    d.onclick = e => {
      if (e.target === d) d.close();
    };
    d.showModal();
    Flow.dlg(d);
    this.draw($('.acd-i', d), id);
  }
};
addEventListener('saved', () => {
  clearTimeout(Awards.tm);
  Awards.tm = setTimeout(() => Awards.check(), 700);
});

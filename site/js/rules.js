// Правила на картинках: для каждой фигуры доска-карточка, где точками отмечены её ходы, кольцом — поля, которые она бьёт.
// v: c — нынешние шахматы, india, shatranj, europe (до 1475), china
const Rules = {
  O: [
    [0, 1],
    [1, 0],
    [0, -1],
    [-1, 0]
  ],
  X: [
    [1, 1],
    [1, -1],
    [-1, -1],
    [-1, 1]
  ],
  N: [
    [1, 2],
    [2, 1],
    [2, -1],
    [1, -2],
    [-1, -2],
    [-2, -1],
    [-2, 1],
    [-1, 2]
  ],
  // ходы фигуры на доске n×n: [точки, кольца, лишние фигуры, место фигуры]
  reach(v, p, n = 5) {
    const c = (n - 1) / 2,
      A = [],
      B = [],
      E = [];
    let at = [c, c];
    const step = (D, k = 1) => D.forEach(([x, y]) => A.push([c + x * k, c + y * k])),
      ray = D =>
        D.forEach(([x, y]) => {
          for (let i = 1; i <= c; i++) A.push([c + x * i, c + y * i]);
        });
    if (v === 'china') {
      if (p === 'k') step(this.O);
      if (p === 'a') step(this.X);
      if (p === 'b') step(this.X, 2);
      if (p === 'n') step(this.N);
      if (p === 'r') ray(this.O);
      if (p === 'p') {
        step([[0, 1]]);
        A.push([c - 1, c], [c + 1, c]);
      }
      if (p === 'c') {
        at = [0, 2];
        A.push([1, 2], [2, 2], [0, 1], [0, 0], [0, 3], [0, 4]);
        E.push([3, 2, 'wp'], [4, 2, 'br']);
        B.push([4, 2]);
      }
    } else {
      if (p === 'k') step([...this.O, ...this.X]);
      if (p === 'n') step(this.N);
      if (p === 'r') ray(this.O);
      if (p === 'q') v === 'c' ? ray([...this.O, ...this.X]) : step(this.X);
      if (p === 'b') v === 'c' ? ray(this.X) : step(this.X, 2);
      if (p === 'p') {
        at = [2, 1];
        A.push([2, 2]);
        if (v === 'c' || v === 'europe') A.push([2, 3]);
        E.push([1, 2, 'bp'], [3, 2, 'bp']);
        B.push([1, 2], [3, 2]);
      }
    }
    return {A, B, E, at};
  },
  men: v => (v === 'china' ? ['k', 'a', 'b', 'n', 'r', 'c', 'p'] : ['k', 'q', 'r', 'b', 'n', 'p']),
  // фигуры, которые ходят не так, как в нынешних шахматах
  odd: (v, p) =>
    v === 'china' ? 'abcnkp'.includes(p) : v !== 'c' && ('qb'.includes(p) || (p === 'p' && v !== 'europe')),
  board(v, p) {
    const n = 5,
      {A, B, E, at} = this.reach(v, p),
      xq = v === 'china',
      q = 100 / n,
      pc = (x, y, k) => `<span class="pc ${k}" style="transform:translate(${x * 100}%,${(n - 1 - y) * 100}%)"></span>`,
      m = (x, y, c) => `<b class="${c}" style="left:${x * q}%;top:${(n - 1 - y) * q}%"></b>`;
    return `<div class="mb${xq ? ' xq' : ''}" aria-hidden="true">${E.map(([x, y, k]) => pc(x, y, k)).join('')}${pc(at[0], at[1], 'w' + p).replace('%)"', '%) scale(1.45)"')}${A.map(([x, y]) => m(x, y, 't')).join('')}${B.map(([x, y]) => m(x, y, 'o')).join('')}</div>`;
  },
  words(v) {
    const e = v === 'c' ? null : v === 'shatranj' ? 'india' : v,
      E = e && T.era[e];
    return {
      nm: p => (v === 'c' || v === 'shatranj' ? T.era.europe.nm[p] : E.nm[p]),
      mv: p => (v === 'c' ? T.rl.mv[p] : E.mv[p])
    };
  },
  skin(v) {
    const e = v === 'c' ? null : ERAS[v === 'china' ? 1 : v === 'europe' ? 2 : 0];
    if (!e || e.id === 'china') return '';
    return eraSkin(e);
  },
  body(v) {
    const w = this.words(v),
      R = T.rl;
    return `<div class="ru" ${this.skin(v)}><p class="ru-g"><b>${R.goal}</b> ${R.g[v]}</p><ul class="ru-m">${this.men(v)
      .map(
        p =>
          `<li>${this.board(v, p)}<div><b>${w.nm(p)}</b>${this.odd(v, p) ? `<em>${R.odd}</em>` : ''}<span>${w.mv(p)}</span></div></li>`
      )
      .join(
        ''
      )}</ul><p class="note ru-k">${R.key}</p>${R.d[v].length ? `<ul class="ru-d">${R.d[v].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
  },
  box(v, open) {
    return `<details class="rules ru-b"${open ? ' open' : ''}><summary><h2>${T.rl.t[v]}</h2></summary>${this.body(v)}</details>`;
  },
  // При первом входе в игру по незнакомым правилам — окно с карточками; потом открывается кнопкой
  first(v) {
    S.rl = S.rl || {};
    if (v === 'c' || S.rl[v] || this.off) return;
    this.show(v);
  },
  show(v) {
    const d = document.createElement('dialog');
    d.className = 'ru-w';
    d.setAttribute('aria-labelledby', 'ru-h');
    d.innerHTML = `<h2 id="ru-h">${T.rl.t[v]}</h2>${this.body(v)}<p class="ru-go"><button type="button" class="btn btn-gold">${T.rl.go}</button></p>`;
    document.body.append(d);
    if (v === 'china' && (S.set.han == null ? S.lang === 'zh' : S.set.han)) d.classList.add('han');
    const end = () => {
      (S.rl = S.rl || {})[v] = 1;
      save();
      d.close();
      d.remove();
    };
    $('.btn', d).onclick = end;
    d.addEventListener('cancel', e => {
      e.preventDefault();
      end();
    });
    d.addEventListener('pointerdown', e => {
      if (e.target === d) end();
    });
    if (d.showModal) d.showModal();
    else d.setAttribute('open', '');
    d.scrollTop = 0;
    Flow.dlg(d);
  }
};
// Три шага: как проходить кампанию
const campHow = () =>
  `<ol class="cm-how">${T.rl.how.map(([a, b], i) => `<li><svg viewBox="0 0 48 48" aria-hidden="true">${['<path d="M24 5v38"/><circle cx="24" cy="8" r="4.500" class="f"/><circle cx="13" cy="24" r="4.500"/><circle cx="35" cy="24" r="4.500"/><circle cx="24" cy="40" r="4.500"/>', '<path d="M24 5l5.600 12 13 1.600-9.600 9 2.500 12.900L24 34l-11.500 6.500L15 27.600l-9.600-9 13-1.600z" class="f"/>', '<path d="M9 41h30M13 41c0-10 3-13 3-19l-6-9 8 4 6-10 6 10 8-4-6 9c0 6 3 9 3 19"/>'][i]}</svg><div><b>${a}</b><span>${b}</span></div></li>`).join('')}</ol>`;

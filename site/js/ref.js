// Разбор под доской: то, что тренажёр рассказывает по ходу дела, одним текстом. Его читают и люди, и поисковики.
const titleOf = k => {
  const t = T.hi.s,
    p = k.indexOf('-'),
    r = k.slice(p + 1);
  if (k === '') return 'History Chess';
  if (k === 'campaigns') return T.cp.t;
  if (p > 0 && k.startsWith('c-') && campOf(r)) return T.cp.n[r][0];
  if (OLDP[k]) return T.cp.p[k][0];
  if (TABS.includes(k)) return T.tabs[TABS.indexOf(k)];
  if (k === 'kpk') return T.en.qt;
  if (k === 'tasks') return T.nav[1];
  if (k === 'special') return T.odd.t;
  if (k === 'exercises') return T.nav[2];
  if (k === 'masters') return T.ma.t;
  if (k === 'duels') return T.ma.hist;
  if (k === 'phil') return T.ph.t;
  if (k === 'history') return T.hi.t;
  if (k === 'music') return T.mu.t;
  if (k === 'alfonso') return T.ms.t;
  if (k === 'profile') return T.pf.t;
  if (k === 'online') return T.on.t;
  if (k.startsWith('theme-')) return THEMES[r][0];
  if (k.startsWith('u-')) return T.odd.k[r].n;
  if (k.startsWith('ob-')) return T.ob.o[r][0];
  if (k.startsWith('mid-')) return T.mid.p[r][0];
  if (k.startsWith('hi-')) return T.seo.p[k][2] || t[r][0];
  if (k.startsWith('d-')) return duP(duOf(r)).n;
  if (k.startsWith('era-')) return T.era[r].t;
  return exTitle(k);
};
const lesOf = t => (typeof t.les === 'object' ? Object.values(t.les) : [t.les]).filter(x => typeof x === 'string');
const Ref = {
  data() {
    return (
      this.p ||
      (this.p = fetch(ver('data/ref.json'))
        .then(r => {
          if (!r.ok) throw Error(r.status);
          return r.json();
        })
        .catch(e => {
          this.p = null;
          throw e;
        }))
    );
  },
  ol: L => `<ol class="ref-l">${L.map(x => `<li><b>${x.n}${x.san}</b> ${x.t}</li>`).join('')}</ol>`,
  // Все ходы подряд, каждый со своим «зачем»
  moves(fen, list, note = {}) {
    const c = new Chess(fen),
      o = [];
    let pv = null;
    for (const s of list) {
      const f = c.fen(),
        n = c.moveNumber() + (c.turn() === 'w' ? '. ' : '… ');
      let m,
        t = '';
      try {
        t = whyC(f, s, pv);
      } catch {}
      m = c.move(s);
      o.push({n, san: nt(m.san), t: note[o.length + 1] ? nx(note[o.length + 1]) : t});
      pv = m;
    }
    return {L: o, fen: c.fen(), last: pv};
  },
  // Партия: ходы строкой, примечания абзацами
  score(g, notes) {
    const c = new Chess();
    let o = '',
      row = '';
    g.m.split(' ').forEach((s, i) => {
      const w = c.turn() === 'w',
        n = c.moveNumber();
      const m = c.move(s);
      row += (w ? `${n}. ` : row ? '' : `${n}… `) + nt(m.san) + ' ';
      if (notes[i + 1]) {
        o += `<p class="ref-m">${row.trim()}</p><p>${notes[i + 1].map(nx).join(' ')}</p>`;
        row = '';
      }
    });
    return o + (row ? `<p class="ref-m">${row.trim()} ${g.res}</p>` : `<p class="ref-m">${g.res}</p>`);
  },
  sib(k) {
    const p = k.slice(0, k.indexOf('-')),
      L = a => a.filter(x => x !== k),
      near = (a, n = 8) => {
        const i = a.indexOf(k);
        return L([...a.slice(i + 1), ...a.slice(0, Math.max(i, 0))]).slice(0, n);
      },
      r = k.slice(p.length + 1);
    if (p === 'ob') {
      const g = OBOOK.find(o => o[0] === r)[1],
        op = {
          italian: 'op-italian',
          twoknights: 'op-twoknights',
          ruy: 'op-ruy',
          scotch: 'op-scotch',
          caro: 'op-caro',
          french: 'op-french',
          alapin: 'op-alapin',
          qgd: 'op-qg',
          slav: 'op-slav',
          kid: 'op-kid',
          najdorf: 'op-najdorf',
          nimzo: 'op-nimzo',
          catalan: 'op-catalan',
          grun: 'op-grunfeld',
          london: 'op-london'
        }[r];
      return [...(op ? [op] : []), ...near(OBOOK.filter(o => o[1] === g).map(o => 'ob-' + o[0])), 'openings'];
    }
    if (p === 'op')
      return [
        ...near(
          OPENINGS.map(o => o.id),
          6
        ),
        'openings'
      ];
    if (p === 'mid') return [...near(MIDS.map(m => 'mid-' + m[0])), 'theme-K'];
    if (p === 'theme') {
      const g = THEMES[r][3];
      return near(
        Object.keys(THEMES)
          .filter(c => THEMES[c][3] === g)
          .map(c => 'theme-' + c),
        10
      );
    }
    if (p === 'cl' || p === 'r' || BATTLES[k]) {
      const c = Camp.home(k);
      if (c) return L([...(Leaf.of(k) ? ['alfonso'] : []), ...c.rows.flat(), 'c-' + c.id]).slice(0, 10);
    }
    if (p === 'c') {
      const c = campOf(r);
      return [
        ...CAMPS.filter(x => x.need.includes(r) || c.need.includes(x.id)).map(x => 'c-' + x.id),
        'campaigns',
        'history'
      ];
    }
    if (p === 'u')
      return near(
        ODD_K.map(x => 'u-' + x),
        9
      );
    if (p === 'hi')
      return L([
        'hi-map',
        'hi-rules',
        'hi-hand',
        'hi-men',
        'hi-art',
        'hi-word',
        'hi-guess',
        'hi-grain',
        'hi-stats',
        'hi-elo',
        'hi-champ',
        'hi-line'
      ]);
    if (p === 'd') {
      const m = !!duOf(r).m;
      return [
        ...(m ? ['mg-' + r] : []),
        ...near(
          duSet(duOf(r))[0].map(d => 'd-' + d.id),
          7
        ),
        ...(duOf(r).ph ? ['c-phil'] : [])
      ];
    }
    if (p === 'mg')
      return [
        'd-' + r,
        ...near(
          GAMES.filter(g => g.ms).map(g => g.id),
          6
        )
      ];
    if (p === 'g') return near(GAMES.filter(g => !g.ms).map(g => g.id));
    if (p === 'l')
      return near(
        LES.map(l => l.id),
        9
      );
    if (p === 'old' || p === 'era')
      return L(['era-india', 'era-china', 'era-europe', 'old-india', 'old-china', 'old-europe']);
    const e = EXERCISES.find(e => e.id === k);
    if (e) {
      const s = near(EXERCISES.filter(x => x.k === e.k).map(x => x.id));
      return s.length > 3
        ? s
        : [
            ...s,
            ...near(
              EXERCISES.map(x => x.id),
              4
            ).filter(x => !s.includes(x))
          ];
    }
    return (
      {
        alfonso: ['cl-dilaram', 'c-spain', 'd-alfonso', 'old-europe', 'hi-art', 'hi-line', 'history'],
        campaigns: ['duels', 'masters', 'phil', 'history', 'hi-map', 'hi-line'],
        kpk: ['p-key', 'p-kp', 'p-opp', 'p-square', 'p-rook', 'endgame'],
        trainer: ['openings', 'middlegame', 'endgame', 'masters', 'hi-elo', 'l-start'],
        tasks: ['theme-e', 'theme-f', 'theme-a', 'theme-b', 'special', 'exercises'],
        masters: ['duels', 'phil', 'hi-champ', 'history'],
        phil: ['masters', 'duels', 'c-phil', 'history'],
        duels: ['masters', 'phil', 'era-india', 'era-china', 'era-europe'],
        special: ['tasks', 'theme-t', 'theme-u'],
        openings: ['op-scholar', 'op-italian', 'op-qg', 'middlegame', 'hi-stats'],
        middlegame: ['openings', 'endgame', 'theme-K'],
        endgame: ['middlegame', 'theme-L', 'theme-E', 'theme-D'],
        exercises: ['tasks', 'openings', 'endgame', 'middlegame'],
        music: ['campaigns', 'duels', 'phil', 'history', 'hi-art', 'era-india'],
        history: ['era-india', 'era-china', 'era-europe', 'masters', 'duels']
      }[k] || []
    );
  },
  async body(k) {
    const p = k.slice(0, k.indexOf('-')),
      r = k.slice(p.length + 1),
      W = T.why,
      U = T.seo.u,
      h2 = t => `<h2>${t}</h2>`,
      hid = (t, b) => `<details><summary>${t}</summary>${b}</details>`;
    if (p === 'ob') {
      const o = OBOOK.find(o => o[0] === r),
        m = this.moves(START, o[3].split(' ')),
        n = T.ob.o[r][0];
      let x = '';
      try {
        const B = await Book.load(),
          d = Book.at(B, m.fen).m.slice(0, 4);
        if (d.length)
          x = `<h3>${U.next}</h3><ul class="ref-u">${d
            .map(z => {
              let y = '';
              try {
                y = whyC(m.fen, uci(z.u), m.last);
              } catch {}
              return `<li><b>${sanOf(m.fen, z.u)}</b>, ${pct(z.p)} %. ${y}</li>`;
            })
            .join('')}</ul>`;
      } catch {}
      return h2(U.moves(n)) + this.ol(m.L) + x + `<h3>${W.plan[2]}</h3><p>${nx(W.p[r][2])}</p>`;
    }
    if (p === 'op') {
      const o = OPENINGS.find(o => o.id === k);
      return (
        h2(U.moves(o.t)) +
        o.lines
          .map(
            l =>
              `<h3>${l.n}</h3>` +
              this.ol(
                this.moves(START, l.m.split(' '), Object.fromEntries(Object.entries(l.c).map(([i, t]) => [+i, t]))).L
              )
          )
          .join('')
      );
    }
    if (p === 'mid') {
      const [, fen, , ln] = MIDS.find(m => m[0] === r),
        [, o, why] = T.mid.p[r],
        me = fen.split(' ')[1];
      return (
        h2(U.full) +
        hid(
          U.sol,
          `<h3>${o[0]}</h3><p>${why}</p><h3>${W.not(o[1])}</h3><p>${midW(r, 0)}</p><h3>${W.not(o[2])}</h3><p>${midW(r, 1)}</p><h3>${W.steps}</h3>${this.ol(lineTalk(fen, ln.split(' '), me))}`
        )
      );
    }
    if (p === 'mg' || p === 'g') {
      const g = GAMES.find(g => g.id === k),
        N = {};
      [T.gm[k][3], ...(T.gx[k] || [])].forEach(o => {
        for (const i in o || {}) (N[i] = N[i] || []).push(o[i]);
      });
      return h2(U.game) + `<p>${T.gm[k][1]}. ${T.gm[k][2]}</p>` + this.score(g, N);
    }
    if (p === 'l' && T.seo.les[k]) return h2(U.les[k] || T.les[k][0]) + T.seo.les[k].map(x => `<p>${x}</p>`).join('');
    if (p === 'theme') {
      const D = (await this.data()).th[r] || [];
      return (
        h2(W.tipT) +
        `<p>${W.tip[r] || ''}</p>` +
        D.map((q, i) => {
          const row = {fen: q[0], moves: q[1].split(' '), themes: q[2]},
            s = solTalk(row),
            w = s.fen.split(' ')[1] === 'w';
          return `<div class="ref-x"><div class="ref-d">${diagram(s.fen, w)}</div><div><h3>${U.ex(i + 1)}</h3><p>${T.side(w)}${dot()}</p>${hid(U.sol, this.ol(s.L) + (s.r ? `<p>${s.r}</p>` : ''))}</div></div>`;
        }).join('')
      );
    }
    if (p === 'c') {
      const c = campOf(r);
      return (
        h2(U.full) +
        c.rows
          .flat()
          .map(x => {
            const [, d] = Seo.of(x);
            return `<h3><a href="#${x}">${titleOf(x)}</a></h3><p>${d}</p>`;
          })
          .join('')
      );
    }
    if (p === 'cl') {
      const D = OLDP[k],
        P = new VPos(D.v, D.f),
        st = D.v === 'india' ? 'india' : D.v === 'china' ? 'china' : 'c';
      let pv = null;
      const q = D.s.split(' ').map((u, i) => {
        const x = P.legal().find(z => {
            const m = P.mv(z);
            return m.from + m.to === u;
          }),
          t = tellV(P, x, pv, st, i),
          m = P.mv(x);
        P.make(x);
        pv = m.cap ? m.to : null;
        return {n: i % 2 ? '… ' : i / 2 + 1 + '. ', san: u.replace(/^(\D\d+)/, '$1–'), t};
      });
      return h2(U.full) + `<p>${T.cp.p[k][3]}</p>` + hid(U.sol, this.ol(q));
    }
    if (p === 'u') {
      const t = T.odd.k[r];
      return (
        h2(U.why) +
        `<p>${t.d}</p>${lesOf(t)
          .map(x => `<p>${x}</p>`)
          .join('')}`
      );
    }
    if (k === 'trainer' && T.seo.play)
      return (
        h2(T.seo.play[0]) +
        T.seo.play
          .slice(1)
          .map(x => `<p>${x}</p>`)
          .join('')
      );
    if (T.seo.les[k]) return h2(U.full) + T.seo.les[k].map(x => `<p>${x}</p>`).join('');
    const e = EXERCISES.find(e => e.id === k);
    if (e && e.fen) {
      const D = (await this.data()).ex[k];
      if (!D) return '';
      const me = e.fen.split(' ')[1];
      return (
        h2(U.full) +
        hid(
          U.model,
          `<p>${T.x.goal[e.goal] || ''}</p>` +
            this.ol(lineTalk(e.fen, D[0].split(' '), me, null, true)) +
            (D[1] ? '<p>…</p>' : '')
        )
      );
    }
    if (p === 'hi') return this.hist(r);
    return '';
  },
  async hist(r) {
    await Story.load();
    const t = T.hi,
      s = Story.t,
      x = T.hx,
      U = T.seo.u,
      h = `<h2>${U.full}</h2>`,
      dl = L => `<dl class="tl">${L.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`,
      B = (b, s) => `<b>${b}${dot()}</b> ${s}`;
    return (
      h +
      (
        {
          map: () =>
            Story.stops()
              .map(x =>
                x.k
                  ? `<h4>${x.n}, ${x.y}</h4>${Story.ps(x.x)}${Story.facts(x.f)}`
                  : `<h3>${x.n}, ${x.y}</h3>${Story.ps(x.x)}`
              )
              .join(''),
          rules: () => dl(t.rules.map((m, i) => [m[0], B(m[1], m[2]) + Story.ps(s.rules[i])])),
          champ: () =>
            dl(t.ch.map((c, i) => [c[2] > 2026 ? `${c[1]} →` : `${c[1]}–${c[2]}`, B(c[0], c[3]) + Story.ps(s.ch[i])])),
          line: () => dl(t.line.map((m, i) => [m[0], B(m[1], m[2]) + Story.ps(s.line[i])])),
          hand: () => `<p>${['q0', 'q1', 'b0', 'b1'].map(k => x.hs[k]).join('</p><p>')}</p>`,
          men: () =>
            dl(
              HANDS.sets.map(([k]) => [
                x.sets[k][1],
                B(x.sets[k][0], x.sets[k][2] + dot() + ' ' + x.sets[k][3]) + Story.ps(s.sets[k])
              ])
            ) + dl(['k', 'q', 'b', 'n', 'r', 'p'].map(k => [x.pc[k], x.pn[k] + ' ' + s.pn[k]])),
          guess: () => dl(HANDS.sets.map(([k]) => [x.sets[k][1], B(x.sets[k][0], x.sets[k][3])])),
          art: () =>
            x.art
              .map(
                (a, i) =>
                  `<h3>${a[0]}. ${a[1]}</h3><p>${a[2]}</p>${Story.ps(s.art[i])}<ul class="ref-u">${a[3].map(q => `<li>${B(q[0], q[1])}</li>`).join('')}</ul>`
              )
              .join(''),
          word: () => {
            const nm = new Intl.DisplayNames([T.loc], {type: 'language'});
            return ['b', 'q', 'r', 'n']
              .map(
                p =>
                  `<h3>${x.pc[p]}</h3>${Story.ps(s.word[p])}<ul class="ref-u">${Object.entries(HANDS.words[p])
                    .sort((a, b) => b[1].length - a[1].length)
                    .map(
                      ([m, w]) =>
                        `<li><b>${x.mean[m]}:</b> ${w.map(([l, z]) => `${nm.of(l)} <bdi lang="${l}">${z}</bdi>`).join(', ')}</li>`
                    )
                    .join('')}</ul>`
              )
              .join('');
          },
          grain: () =>
            `<p>${T.seo.les['hi-grain'].join('</p><p>')}</p><table class="ref-t"><thead><tr>${U.gr.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${[1, 2, 3, 4, 8, 16, 24, 32, 40, 48, 56, 64].map(n => `<tr><td>${n}</td><td>${(1n << BigInt(n - 1)).toLocaleString(T.loc)}</td><td>${((1n << BigInt(n)) - 1n).toLocaleString(T.loc)}</td></tr>`).join('')}</tbody></table>`,
          elo: () =>
            `<p>${T.seo.les['hi-elo'].join('</p><p>')}</p><table class="ref-t"><thead><tr>${U.el.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${[
              0, 50, 100, 150, 200, 300, 400, 500, 600, 800
            ]
              .map(d => {
                const e = 100 / (1 + 10 ** (-d / 400));
                return `<tr><td>${d}</td><td>${fmtN(e, 1)}</td><td>${fmtN(100 - e, 1)}</td></tr>`;
              })
              .join('')}</tbody></table>`,
          stats: () =>
            `<p>${['moves', 'fash', 'draws', 'len', 'comp'].map(k => B(t.s[k][0], t.s[k][1])).join('</p><p>')}</p>`
        }[r] || (() => '')
      )()
    );
  },
  async add(k) {
    if (!T.seo || !k || k === 'profile') return void $('#ref')?.remove();
    const tok = (this.tok = k + S.lang);
    let b = '';
    try {
      b = await this.body(k);
    } catch (e) {
      console.warn('ref', k, e);
    }
    if (this.tok !== tok) return;
    const L = this.sib(k),
      r = L.length
        ? `<nav class="ref-n" aria-label="${T.seo.u.rel}"><h2>${T.seo.u.rel}</h2><ul>${L.map(x => `<li><a href="#${x}">${titleOf(x)}${x.startsWith('op-') ? ': ' + T.seo.u.lines : ''}</a></li>`).join('')}</ul></nav>`
        : '';
    const el = document.createElement('section');
    el.className = 'ref';
    el.id = 'ref';
    el.innerHTML = (b ? `<div class="ref-b">${b}</div>` : '') + r;
    $('#ref')?.remove();
    if (el.innerHTML) view.append(el);
  }
};
// Заголовок и описание страницы для вкладки браузера и поиска
const Seo = {
  cut(s, n = 158) {
    s = s
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (s.length <= n) return s;
    const w = S.lang === 'zh' ? 1 : 0,
      c = s.slice(0, n),
      i = Math.max(c.lastIndexOf('. '), c.lastIndexOf('。') - 0, c.lastIndexOf('। '), c.lastIndexOf('? '));
    return i > n * 0.45
      ? c.slice(0, i + 1)
      : w
        ? c.slice(0, n - 1) + '…'
        : c.slice(0, c.lastIndexOf(' ', n - 2)).replace(/[,;:]$/, '') + '…';
  },
  of(k) {
    const X = T.seo,
      p = k.slice(0, k.indexOf('-')),
      r = k.slice(p.length + 1),
      n = titleOf(k),
      f = X.f;
    let t, d;
    if (X.p[k]) [t, d] = X.p[k];
    else if (p === 'ob') [t, d] = f.ob(n, T.ob.o[r][1]);
    else if (p === 'op') [t, d] = f.op(n, OPENINGS.find(o => o.id === k).idea);
    else if (p === 'mid') [t, d] = f.mid(n, T.mid.s[r]);
    else if (p === 'theme') [t, d] = f.th(n, THEMES[r][1] + ' ' + (T.why.tip[r] || ''), THEMES[r][3]);
    else if (p === 'u') [t, d] = f.u(n, T.odd.k[r].d + ' ' + lesOf(T.odd.k[r]).join(' '));
    else if (p === 'mg' || p === 'g') [t, d] = f.gm(n, T.gm[k][1], T.gm[k][2]);
    else if (p === 'd') {
      const q = duP(duOf(r));
      [t, d] = f[duOf(r).m ? 'ma' : duOf(r).ph ? 'ph' : 'du'](q.n, q.y, q.b);
    } else if (p === 'l') [t, d] = [X.u.les[k] || n, X.les[k] ? X.les[k].join(' ') : T.les[k][1]];
    else if (k === 'campaigns') [t, d] = [T.cp.seo[0], T.cp.seo[1]];
    else if (p === 'c') {
      const c = T.cp.n[r];
      [t, d] = [T.cp.seo[2](c[0], c[1]), c[2]];
    } else if (p === 'cl') [t, d] = [T.cp.seo[3](T.cp.p[k][0], T.cp.p[k][1]), T.cp.p[k][2]];
    else if (p === 'era') [t, d] = f.era(n, T.era[r].l);
    else if (BATTLES[k]) [t, d] = [`${n}: ${T.era[BATTLES[k].v].play}`, `${T.cp.b[k][1]}. ${T.cp.b[k][2]}`];
    else if (p === 'old') [t, d] = f.old(n, T.era[r].r.join(' '));
    else {
      const e = EXERCISES.find(e => e.id === k);
      [t, d] = f.ex(n, e.idea, e.g);
    }
    if (p === 'u' && d.replace(/<[^>]+>/g, '').length < (S.lang === 'zh' ? 26 : 80))
      d += (S.lang === 'zh' ? '' : ' ') + X.p.special[1];
    const b = 'History Chess';
    if (!t.includes(b) && t.length < (S.lang === 'zh' ? 22 : 44)) t += (S.lang === 'zh' ? '｜' : ' | ') + b;
    return [t, this.cut(d)];
  },
  set(k) {
    const [t, d] = this.of(k);
    document.title = t;
    const m = (s, v, a = 'content') => {
      const e = $(s);
      if (e) e.setAttribute(a, v);
    };
    m('meta[name=description]', d);
    m('meta[property="og:title"]', t);
    m('meta[property="og:description"]', d);
    if (PATHS) {
      const o = location.origin,
        own = pathParts().length ? urlOf(k) : ROOT;
      m('link[rel=canonical]', o + own, 'href');
      m('meta[property="og:url"]', o + own);
      $$('link[rel=alternate][hreflang]').forEach(e => {
        const h = e.hreflang,
          l = h.slice(0, 2);
        e.href = o + (h === 'x-default' ? (k ? urlOf(k, 'en') : ROOT) : urlOf(k, l));
      });
      if (nav.moved) $$('script[type="application/ld+json"]').forEach(e => e.remove());
      nav.moved = true;
    }
  }
};

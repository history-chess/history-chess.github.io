// Поединки: исторические соперники от Цезаря до Морфи.
// c — глава, e — эпоха, r — правила (c — обычные шахматы), lv — сила: рейтинг или уровень 0–2 для старинных правил,
// set — набор фигур на этом экране, st — манера, bk — любимые начала, tol — чем готов поступиться ради манеры, up — прибавка, которая возмещает эту уступку (подобрана матчами).
const DUELS = [
  {
    id: 'caesar',
    c: 0,
    e: 'europe',
    r: 'c',
    lv: 800,
    up: 60,
    set: 'arena',
    st: {chk: 3, fwd: 2, cap: 1},
    bk: {w: ['e4 e5 Bc4', 'e4 c5 Bc4', 'd4 d5 c4'], b: ['e4 e5', 'd4 d5']}
  },
  {id: 'suntzu', c: 0, e: 'china', r: 'china', lv: 1, st: 'wait'},
  {id: 'alfonso', c: 1, e: 'europe', r: 'europe', lv: 1, st: 'calm'},
  {id: 'akbar', c: 1, e: 'india', r: 'india', lv: 1, st: 'broad'},
  {id: 'harsha', c: 1, e: 'india', r: 'india', lv: 1, st: 'broad'},
  {id: 'khosrow', c: 1, e: 'india', r: 'shatranj', lv: 1, st: 'calm'},
  {id: 'adli', c: 1, e: 'india', r: 'shatranj', lv: 2, st: 'hold'},
  {id: 'timur', c: 1, e: 'india', r: 'shatranj', lv: 1, st: 'broad'},
  {id: 'wen', c: 1, e: 'china', r: 'china', lv: 2, st: 'hold'},
  {id: 'suli', c: 1, e: 'india', r: 'shatranj', lv: 2, st: ''},
  {
    id: 'charles',
    set: 'rococo',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 900,
    st: {k: 5, fwd: 1, castle: -4},
    tol: 170,
    bk: {w: ['e4 e5 f4'], b: ['e4 e5', 'd4 d5']}
  },
  {
    id: 'teresa',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1100,
    up: 70,
    st: {q: 2, chk: 4},
    tol: 90,
    bk: {w: ['e4 e5 Qf3', 'e4 e5 Qh5'], b: ['e4 e5', 'd4 d5']}
  },
  {
    id: 'lucena',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1300,
    st: {dev: 2, castle: 3},
    bk: {w: ['e4 e5 Nf3 Nc6 Bb5', 'e4 e5 Nf3 f6 Nxe5', 'e4 e5 Bc4'], b: ['e4 e5 Nf3 Nc6', 'e4 e6 d4 d5', 'd4 d5']}
  },
  {
    id: 'lopez',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1700,
    st: {cap: 1, chk: 1, fwd: 1},
    up: 30,
    bk: {w: ['e4 e5 Nf3 Nc6 Bb5', 'e4 e5 f4 d6 Bc4', 'e4 e5 Nf3 d6 Bc4'], b: ['e4 e5 Nf3 d6', 'e4 e5 Bc4 Nf6', 'd4 d5']}
  },
  {
    id: 'greco',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1900,
    st: {sac: 4, chk: 2, fwd: 1},
    tol: 55,
    up: 50,
    bk: {
      w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3', 'e4 e5 f4 exf4 Bc4', 'e4 e6 d4 Nf6 Bd3'],
      b: ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'e4 e5 f4 exf4', 'e4 b6 d4 Bb7']
    }
  },
  {
    id: 'napoleon',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1200,
    up: 160,
    st: {q: 2, n: 1, fwd: 1, castle: -4},
    tol: 80,
    bk: {w: ['e4 e5 Qf3 Nc6 Bc4', 'e4 c5 Qf3', 'e4 e6 Qf3', 'Nc3 e5 Nf3'], b: ['e4 Nf6', 'e4 e5 Nf3 Qf6', 'd4 d5']}
  },
  {
    id: 'franklin',
    set: 'rococo',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 1600,
    up: 45,
    st: {castle: 6, quiet: 1, sac: -3},
    bk: {w: ['e4 e5 Nf3 Nc6 Bc4', 'd4 d5 Nf3'], b: ['e4 e5 Nf3 Nc6', 'e4 e5 Bc4 Nf6', 'd4 d5']}
  },
  {
    id: 'philidor',
    set: 'rococo',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 2350,
    st: {p: 3},
    tol: 22,
    bk: {w: ['e4 e5 Bc4 Nf6 d3', 'e4 e5 Bc4 Bc5 c3', 'e4 c5 f4'], b: ['e4 e5 Nf3 d6', 'e4 e5 Bc4 Nf6', 'd4 d5']}
  },
  {
    id: 'turk',
    c: 2,
    e: 'europe',
    r: 'c',
    lv: 2100,
    st: {q: 1, cap: 1, chk: 1},
    tol: 22,
    bk: {w: ['e4 e5 Bc4 Bc5 c3', 'e4 e5 Nf3 Nc6 Bc4'], b: ['e4 e5 Qf3 Nc6 Bc4 Nf6', 'e4 e5 Nf3 Nc6', 'd4 d5']}
  },
  {
    id: 'tolstoy',
    c: 3,
    e: 'europe',
    r: 'c',
    lv: 1600,
    st: {chk: 2, fwd: 2, sac: 3, cap: 1},
    tol: 60,
    bk: {w: ['e4 e5 f4 exf4 Nf3', 'e4 e5 f4 exf4 Bc4', 'e4 c5 f4'], b: ['e4 e5 f4 exf4', 'e4 e5 Nf3 Nc6', 'd4 d5']}
  },
  {
    id: 'staunton',
    c: 3,
    e: 'europe',
    r: 'c',
    lv: 2300,
    st: {quiet: 2, p: 2},
    tol: 20,
    bk: {w: ['c4 e5 Nc3', 'c4 c5 Nc3 f5 e4', 'd4 e6 c4 f5'], b: ['e4 c5 Nf3 e6', 'e4 c5 f4 e6', 'd4 e6 c4 f5']}
  },
  {
    id: 'anderssen',
    c: 3,
    e: 'europe',
    r: 'c',
    lv: 2400,
    st: {sac: 5, chk: 2, fwd: 2},
    tol: 38,
    up: 40,
    bk: {
      w: ['e4 e5 f4 exf4 Bc4 Qh4+ Kf1', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3', 'a3 e5 c4'],
      b: ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'e4 e5 f4 exf4', 'e4 c5 Nf3 e6', 'd4 d5']
    }
  },
  {
    id: 'morphy',
    c: 3,
    e: 'europe',
    r: 'c',
    lv: 2500,
    st: {dev: 3, castle: 3, fwd: 1},
    tol: 16,
    bk: {
      w: ['e4 e5 Nf3 d6 d4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'e4 e5 f4 exf4 Nf3', 'e4 c5 d4 cxd4 Nf3'],
      b: ['e4 e5 Nf3 Nc6 Bb5 a6', 'e4 e5 f4 d5', 'd4 f5']
    }
  }
];
// Философы: свой раздел, все открыты сразу
const PHIL = [
  {
    id: 'heraclitus',
    set: 'greece',
    ph: 1,
    c: 0,
    e: '',
    r: 'c',
    lv: 900,
    st: {cap: 3, chk: 1, fwd: 1},
    tol: 100,
    bk: {
      w: ['e4 e5 Nf3', 'd4 d5 Nc3', 'b3 e5 Bb2', 'Nf3 d5 g3', 'f4 d5 Nf3', 'Nc3 d5 e4'],
      b: ['e4 c5', 'e4 d5', 'e4 Nf6', 'e4 e5', 'd4 Nf6', 'd4 f5']
    }
  },
  {
    id: 'plato',
    set: 'greece',
    ph: 1,
    c: 0,
    e: '',
    r: 'c',
    lv: 1400,
    st: {p: 2, dev: 2, castle: 2, fwd: 1},
    bk: {w: ['e4 e5 Nf3 Nc6 Bc4', 'd4 d5 c4'], b: ['e4 e5 Nf3 Nc6', 'd4 d5 c4 e6']}
  },
  {
    id: 'aristotle',
    set: 'greece',
    ph: 1,
    c: 0,
    e: '',
    r: 'c',
    lv: 1500,
    up: 100,
    st: {dev: 3, castle: 5, sac: -4, quiet: 1},
    bk: {w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3', 'd4 d5 Nf3'], b: ['e4 e5 Nf3 Nc6', 'd4 d5']}
  },
  {id: 'confucius', ph: 1, c: 0, e: 'china', r: 'china', lv: 1, st: 'hold'},
  {
    id: 'seneca',
    set: 'arena',
    ph: 1,
    c: 0,
    e: '',
    r: 'c',
    lv: 1300,
    st: {quiet: 2, p: 1, chk: -1},
    bk: {w: ['d4 d5 c4', 'd4 d5 Nf3'], b: ['e4 e6 d4 d5', 'e4 c6 d4 d5', 'd4 d5']}
  },
  {id: 'khayyam', ph: 1, c: 1, e: 'india', r: 'shatranj', lv: 2, st: 'broad'},
  {
    id: 'machiavelli',
    set: 'renaissance',
    ph: 1,
    c: 2,
    e: '',
    r: 'c',
    lv: 1900,
    up: 130,
    st: {sac: 3, chk: 1, cap: 1},
    tol: 22,
    bk: {
      w: ['e4 e5 f4 exf4 Nf3', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5'],
      b: ['e4 e5 f4 exf4', 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', 'd4 d5 c4 dxc4']
    }
  },
  {
    id: 'leibniz',
    set: 'rococo',
    ph: 1,
    c: 2,
    e: '',
    r: 'c',
    lv: 2000,
    up: 110,
    st: {quiet: 1, dev: 1},
    tol: 16,
    bk: {w: ['d4 d5 c4 e6 Nc3', 'c4 e5 Nc3'], b: ['e4 e5 Nf3 Nc6 Bb5 a6', 'd4 d5 c4 e6']}
  },
  {
    id: 'voltaire',
    set: 'rococo',
    ph: 1,
    c: 2,
    e: '',
    r: 'c',
    lv: 1100,
    st: {cap: 3, chk: 2, fwd: 2, q: 1},
    tol: 90,
    bk: {w: ['e4 e5 f4', 'e4 e5 Bc4 Nf6 f4', 'e4 c5 Bc4'], b: ['e4 e5', 'd4 d5']}
  },
  {
    id: 'rousseau',
    set: 'rococo',
    ph: 1,
    c: 2,
    e: '',
    r: 'c',
    lv: 1500,
    st: {chk: 2, fwd: 2, cap: 1},
    tol: 65,
    bk: {
      w: ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3', 'e4 e5 f4 exf4 Bc4'],
      b: ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'e4 e5 f4 exf4']
    }
  },
  {
    id: 'kant',
    set: 'rococo',
    ph: 1,
    c: 2,
    e: '',
    r: 'c',
    lv: 1600,
    st: {castle: 6, quiet: 2, sac: -5, dev: 2},
    bk: {w: ['d4 d5 c4', 'd4 Nf6 c4'], b: ['e4 e6 d4 d5', 'e4 e5 Nf3 Nc6', 'd4 d5']}
  },
  {
    id: 'hegel',
    set: 'romantic',
    ph: 1,
    c: 3,
    e: '',
    r: 'c',
    lv: 1700,
    st: {cap: 4},
    tol: 50,
    bk: {
      w: ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4', 'e4 e6 d4 d5 exd5'],
      b: ['e4 d5 exd5 Qxd5', 'e4 e5 Nf3 Nf6', 'd4 d5 c4 dxc4']
    }
  },
  {
    id: 'schopenhauer',
    set: 'romantic',
    ph: 1,
    c: 3,
    e: '',
    r: 'c',
    lv: 1800,
    up: 80,
    st: {quiet: 3, k: 1, sac: -3, fwd: -1},
    tol: 28,
    bk: {w: ['d4 d5 Bf4', 'd4 d5 e3'], b: ['e4 e6 d4 d5', 'e4 c6 d4 d5', 'd4 d5 c4 e6']}
  },
  {
    id: 'nietzsche',
    set: 'vienna',
    ph: 1,
    c: 3,
    e: '',
    r: 'c',
    lv: 2200,
    st: {sac: 5, chk: 2, fwd: 3},
    tol: 42,
    bk: {
      w: ['e4 e5 f4 exf4 Nf3 g5 h4', 'e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'e4 c5 d4 cxd4 c3'],
      b: ['e4 c5', 'e4 e5 f4 d5', 'd4 f5', 'd4 Nf6 c4 e5']
    }
  }
];
S.du = Object.assign({w: {}, n: {}, g: {}, md: 0}, S.du);
// Реплики лежат отдельно и подгружаются, когда садишься играть
const Lines = {
  load() {
    const l = S.lang,
      L = (window.LINES = window.LINES || {});
    return L[l]
      ? Promise.resolve()
      : (this[l] =
          this[l] ||
          loadScript('lang/lines-' + l + '.js').catch(() => {
            delete this[l];
          }));
  },
  of: id => ((window.LINES || {})[S.lang] || {})[id] || {}
};
// раздел соперника: подписи, список, адрес
const duSet = d => (d.m ? [MASTERS, T.ma, 'masters'] : d.ph ? [PHIL, T.ph, 'phil'] : [DUELS, T.du, 'duels']);
const ALLD = [...DUELS, ...MASTERS, ...PHIL],
  duOf = id => ALLD.find(d => d.id === id),
  duP = d => (d.m ? T.ma : T.du).p[d.id],
  isDuel = h => h === 'duels' || h === 'masters' || h === 'phil' || ALLD.some(d => 'd-' + d.id === h);
// Следующий открывается после победы, а если не выходит — после двух сыгранных партий
const duOpen = d => {
  const i = DUELS.indexOf(d);
  return (
    i < 1 || !!S.du.w[d.id] || !!S.du.n[d.id] || DUELS.slice(0, i).every(x => S.du.w[x.id] || (S.du.n[x.id] || 0) > 1)
  );
};
const duNext = (D = DUELS) => {
    const L = D.filter(d => !S.du.w[d.id] && duOpen(d));
    return (D === DUELS && L.find(d => (S.du.n[d.id] || 0) < 2)) || L[0];
  },
  duWon = (D = DUELS) => D.filter(d => S.du.w[d.id]).length;
const duLock = d => {
  const i = DUELS.indexOf(d);
  return DUELS.slice(0, i).find(x => !S.du.w[x.id] && (S.du.n[x.id] || 0) < 2) || DUELS[i - 1];
};
const duStr = (d, mine) =>
  d.m
    ? String(mine ? myLv() : d.lv)
    : d.r === 'c'
      ? String(mine ? myLv() : d.lv)
      : T.old.lv[mine ? d.lv - 1 : d.lv].toLowerCase();
// Настоящая сила известна только у тех, чьи партии записали. Остальные играют «по характеру»
const duReal = d =>
  !!d.m ||
  ['philidor', 'turk', 'napoleon', 'tolstoy', 'staunton', 'anderssen', 'morphy', 'lopez', 'greco'].includes(d.id);
const myLv = () => clamp(Math.round(S.tr / 50) * 50, 300, 2500);
const face = (d, c = '') =>
  `<img class="face ${c}" src="${ROOT}img/${d.id}.svg" alt="" width="96" height="96" loading="lazy">`;
const duelCard = d => {
  const p = duP(d),
    o = duOpen(d),
    w = S.du.w[d.id];
  const in_ = `${face(d, w ? 'won' : '')}<b>${p.n}</b><span>${p.y}</span><span>${d.m ? p.r : T.du.rl[d.r] + ', ' + duStr(d)}</span>${d.m ? `<span>${T.du.str}: ${d.lv}</span>` : ''}${w ? `<em>${T.old.won.replace(/[.。।]$/, '')}${S.lang === 'zh' ? '，' : ', '}${w > 1 ? T.du.full : T.du.yours}</em>` : !o && d === DUELS.find(x => !duOpen(x)) ? `<i>${T.du.first(duP(duLock(d)).n)}</i>` : ''}`;
  return `<li class="${o ? '' : 'lock'}">${o ? `<a href="#d-${d.id}">${in_}</a>` : `<div>${in_}</div>`}</li>`;
};
const duelCards = L => `<ul class="cards faces">${L.map(duelCard).join('')}</ul>`;
const duelStrip = (D = DUELS) =>
  `<a class="strip" href="#${duSet(D[0])[2]}" aria-label="${T.du.map}. ${T.du.of(duWon(D), D.length)}">${D.map(d => face(d, S.du.w[d.id] ? 'won' : duOpen(d) ? '' : 'dim')).join('')}</a>`;
const duelBand = (D = DUELS) => {
  const d = duNext(D),
    p = d && duP(d);
  return `<div class="next">${d ? `<a href="#d-${d.id}" tabindex="-1" aria-hidden="true">${face(d, 'big-f')}</a><div><p class="nx-k">${duSet(d)[1].home(p.n)}</p><p class="nx-q">${d.m ? p.s : p.hi}</p><p class="row"><a class="btn btn-gold" href="#d-${d.id}">${T.du.go}</a><span class="nx-n">${T.du.of(duWon(D), D.length)}</span></p></div>` : `<div><p class="nx-k">${duSet(D[0])[1].all}</p><p class="nx-n">${T.du.of(duWon(D), D.length)}</p></div>`}</div>`;
};

// Манера в обычных шахматах: среди ходов, равных по силе выбранному, берётся самый характерный
const trait = (m, ch) => {
  const f = {},
    me = m.color,
    rel = s => (me === 'w' ? +s[1] : 9 - s[1]),
    big = m.piece !== 'p' && m.piece !== 'k';
  if (/^O-O/.test(m.san)) f.castle = 1;
  else if (m.piece === 'k') f.k = 1;
  if (/[+#]/.test(m.san)) f.chk = 1;
  if (m.captured) f.cap = 1;
  else if (!f.chk) f.quiet = 1;
  if (m.piece === 'p') f.p = 1;
  if (m.piece === 'q') f.q = 1;
  if (m.piece === 'n') f.n = 1;
  if ('nb'.includes(m.piece) && rel(m.from) === 1) f.dev = 1;
  if (big && rel(m.to) > 4 && rel(m.to) > rel(m.from)) f.fwd = 1;
  if (big) {
    const c = new Chess(ch.fen());
    c.move(m);
    const o = me === 'w' ? 'b' : 'w',
      a = c.attackers(m.to, o);
    if (
      a.length &&
      Math.min(...a.map(s => VAL[c.get(s).type] || 9)) < VAL[m.piece] - (m.captured ? VAL[m.captured] : 0)
    )
      f.sac = 1;
  }
  return f;
};
const traitSum = (st, m, ch) => {
  const f = trait(m, ch);
  let s = 0;
  for (const k in f) s += st[k] || 0;
  return s;
};
// Дебютные книги великих шахматистов собраны из их партий: ход:число(ответы)
const MBook = {
  p: null,
  load() {
    return (
      this.p ||
      (this.p = fetch(ver('data/books.json'))
        .then(r => {
          if (!r.ok) throw Error(r.status);
          return r.json();
        })
        .catch(() => {
          this.p = null;
          return {};
        }))
    );
  },
  parse(s) {
    let i = 0;
    const rec = () => {
      const o = {};
      while (i < s.length && s[i] !== ')') {
        if (s[i] === ' ') {
          i++;
          continue;
        }
        let k = '';
        while (i < s.length && !' :()'.includes(s[i])) k += s[i++];
        let n = 1;
        if (s[i] === ':') {
          i++;
          let d = '';
          while (s[i] >= '0' && s[i] <= '9') d += s[i++];
          n = +d;
        }
        let c = null;
        if (s[i] === '(') {
          i++;
          c = rec();
          i++;
        }
        o[k] = [n, c];
      }
      return o;
    };
    return rec();
  },
  async pick(d, ch) {
    const B = await this.load(),
      e = B[d.id];
    if (!e) return null;
    const side = ch.turn() === 'w' ? 0 : 1;
    if (typeof e[side] === 'string') e[side] = this.parse(e[side]);
    let o = e[side];
    for (const m of ch.history()) {
      o = o && o[m] && o[m][1];
      if (!o) return null;
    }
    const L = Object.entries(o),
      N = L.reduce((s, x) => s + x[1][0], 0);
    if (!L.length) return null;
    let r = Math.random() * N;
    for (const [m, v] of L) {
      r -= v[0];
      if (r <= 0) return {m, n: v[0]};
    }
    return null;
  }
};
async function duelBot(d, ch, lv) {
  lv = Math.min(d.m ? 2850 : 2500, lv + (d.up || 0));
  d.bk0 = 0;
  if (d.m) {
    const b = await MBook.pick(d, ch);
    if (b)
      try {
        const u = new Chess(ch.fen()).move(b.m).lan;
        d.bk0 = b.n;
        return u;
      } catch {}
  }
  const h = ch.history(),
    B = ((d.bk || {})[ch.turn()] || [])
      .map(l => l.split(' '))
      .filter(a => a.length > h.length && h.every((m, i) => m === a[i]));
  if (B.length && Math.random() < 0.92) {
    try {
      return new Chess(ch.fen()).move(rnd(B)[h.length]).lan;
    } catch {}
  }
  const fen = line(START, ch),
    u = await Engine.bot(fen, lv);
  if (!d.st || ch.inCheck() || Math.random() < 0.25) return u;
  const r = await Engine.search(fen, {
      go: 'depth ' + (lv < 1400 ? 7 : lv < 2200 ? 9 : 11) + ' movetime 700',
      mpv: 40,
      tag: 'bot'
    }),
    l0 = r.lines.find(l => l.pv[0] === u);
  if (!l0 || l0.mate != null) return u;
  const tol = d.tol || (lv < 1000 ? 110 : lv < 1500 ? 70 : 40),
    L = ch.moves({verbose: true}),
    mv = x => L.find(m => m.lan === x);
  let best = u,
    top = traitSum(d.st, mv(u), ch);
  if (d.id === 'charles' && h.length < 6) return u;
  for (const l of r.lines) {
    if (l.mate != null || Math.abs(l.cp - l0.cp) > tol || l.cp < l0.cp - tol) continue;
    const m = mv(l.pv[0]);
    if (!m) continue;
    const s = traitSum(d.st, m, ch) - (Math.max(0, l0.cp - l.cp) / tol) * 0.5;
    if (s > top + 0.01) {
      top = s;
      best = l.pv[0];
    }
  }
  return best;
}

const Duel = {
  open(root, h) {
    this.dead = {v: false};
    if (h === 'duels') return this.map(root);
    if (h === 'masters') return this.great(root);
    if (h === 'phil') return this.wise(root);
    this.play(root, duOf(h.slice(2)));
  },
  leave() {
    if (this.dead) this.dead.v = true;
    this.pos = null;
    clearTimeout(this.sl);
    Engine.cancel('d');
    Engine.cancel('bot');
    if (this.w) {
      this.w.terminate();
      this.w = null;
    }
  },
  ask: Era.ask,
  signs: Era.signs,
  dress: Era.dress,
  msg(h, c) {
    say($('#x-msg'), h, c);
  },

  tabs(k) {
    return `<nav class="subs three four" aria-label="${T.nav[3]}">${[
      ['masters', T.ma.t],
      ['duels', T.ma.hist],
      ['phil', T.ph.t],
      ['online', T.on.tab]
    ]
      .map(([h, t], i) => `<a href="#${h}"${i === k ? ' aria-current="page"' : ''}>${t}</a>`)
      .join('')}</nav>`;
  },
  // приглашение к партии с человеком: стоит первым на всех страницах дуэлей
  live() {
    const [t, d] = T.nv.online;
    return `<a class="du-on" href="#online"><span aria-hidden="true">${['owl', 'tiger'].map(x => Prof.face(x)).join('')}</span><b>${t}</b><small>${d}</small></a>`;
  },
  wise(root) {
    root.innerHTML = `<article class="cat duels">${this.tabs(2)}${this.live()}<h1>${T.ph.t}</h1><p class="lede">${T.ph.l}</p>${duelBand(PHIL)}
      ${T.du.ch.map((c, i) => `<h2>${c}</h2>${duelCards(PHIL.filter(d => d.c === i))}${i === 1 ? adBox('exercises') : ''}`).join('')}<p class="row"><a class="btn btn-line" href="#c-phil">${T.cp.n.phil[0]}</a></p><p class="note">${T.ph.note}</p></article>`;
  },
  great(root) {
    root.innerHTML = `<article class="cat duels">${this.tabs(0)}${this.live()}<h1>${T.ma.t}</h1><p class="lede">${T.ma.l} ${T.ma.n}</p>${duelBand(MASTERS)}${duelCards(MASTERS)}${adBox('exercises')}<p class="note">${T.ma.note}</p></article>`;
  },
  // Карта пути
  map(root) {
    root.innerHTML = `<article class="cat duels">${this.tabs(1)}${this.live()}<h1>${T.ma.hist}</h1><p class="lede">${T.du.l}</p>${duelBand()}
      ${T.du.ch.map((c, i) => `<h2>${c}</h2>${duelCards(DUELS.filter(d => d.c === i))}${i === 1 ? adBox('exercises') : ''}`).join('')}<p class="note">${T.du.note}</p></article>`;
  },

  play(root, d) {
    const p = duP(d),
      dead = this.dead,
      Q = !!d.m,
      [D0, TT, HM] = duSet(d),
      W = () => Lines.of(d.id),
      xq = d.r === 'china',
      C = d.r === 'c',
      U = T.old,
      E = T.era[d.r] || T.era.europe,
      set = d.r === 'india' ? 'india' : xq ? 'china' : 'c';
    const mv0 = d.r === 'shatranj' ? {...E.mv, p: T.era.india.mv.p} : E.mv;
    root.innerHTML = playView(
      `<div class="bar-top"><h1>${p.n}</h1><p id="x-cnt"></p></div>${Dare.note(d)}`,
      `<div class="sp">${face(d)}<div><div id="d-say" aria-live="polite"></div><button type="button" class="tk-b" id="x-talk"><svg viewBox="0 0 20 18" aria-hidden="true"><path d="M3 2h14v10H9l-4 4v-4H3z"/></svg>${T.ph.talk}</button></div></div>
       ${stepNote}<div class="msg" id="x-msg" aria-live="polite"></div><div class="tools">${btn('x-hint', T.hint, 'btn-line')}${btn('x-back', T.back, 'btn-line')}${btn('x-res', T.t.resign, 'btn-line')}</div>
       <ol class="moves" id="x-moves" aria-label="${T.t.rec}" hidden></ol><div id="t-rev"></div>
       <details class="rules who-is" open><summary><h2>${T.du.who}</h2></summary><p class="who-r">${p.y}${S.lang === 'zh' ? '，' : ', '}${p.r}${dot()}</p><p>${p.b}</p><dl><dt>${T.du.str}</dt><dd>${Q ? `${d.lv}. ${T.ma.rec(d.rec[0].toLocaleString(T.loc), ...d.rec.slice(1))}` : p.l}</dd><dt>${T.du.man}</dt><dd>${p.s}</dd>${Q ? `<dt>${T.ma.first}</dt><dd class="fm">${d.f.map(([m, x]) => `<span>${nt(m)}</span><i style="--w:${x}%"></i><span>${x} %</span>`).join('')}</dd><dt>${T.ma.game}</dt><dd><a href="#mg-${d.id}">${T.gm['mg-' + d.id][0]}</a>, ${T.gm['mg-' + d.id][1]}</dd>` : ''}</dl></details>
       <details class="rules who-q" id="d-q" hidden><summary><h2>${d.id === 'teresa' || d.id === 'menchik' ? T.ph.qtf : T.ph.qt}</h2></summary><div></div></details>
       ${Rules.box(d.r)}
       <form class="setup" id="d-set"><h2>${T.t.nu}</h2><fieldset class="seg"><legend>${T.du.mode}</legend>${T.du.md.map((x, i) => `<label><input type="radio" name="md" value="${i}"><span>${i || duReal(d) ? x : T.du.md0}<small>${duStr(d, i)}</small></span></label>`).join('')}</fieldset>
       <fieldset class="seg"><legend>${T.t.col}</legend>${['w', 'b'].map((c, i) => `<label><input type="radio" name="me" value="${c}"><span>${(xq ? U.red : U.white)[i]}</span></label>`).join('')}</fieldset><button class="btn btn-gold">${T.t.go}</button></form>
       <p class="crumb"><a href="#${HM}">${T.du.map}</a></p>`,
      'exercises',
      stepBar()
    );
    if (xq) this.signs(root);
    else this.dress(root, setOf('d-' + d.id, d.r), !C);
    const b = (this.b = new Board($('.bd', root), xq ? {nc: 9, nr: 10} : {})),
      form = $('#d-set');
    let g;
    Rules.first(d.r);

    // Одна и та же обёртка над двумя наборами правил
    const G = C
      ? {
          turn: () => g.ch.turn(),
          n: () => g.ch.history().length,
          over: () =>
            g.ch.isGameOver()
              ? g.ch.isCheckmate()
                ? {w: g.ch.turn() === 'w' ? 'b' : 'w', k: T.mvd.mate}
                : {
                    w: '',
                    k: g.ch.isStalemate()
                      ? T.x && U.k.stale
                      : g.ch.isThreefoldRepetition()
                        ? U.k.rep
                        : g.ch.isInsufficientMaterial()
                          ? ''
                          : U.k.long
                  }
              : null,
          push: (u, q) => {
            const f = g.ch.fen(),
              me = g.ch.turn(),
              l = g.h[g.h.length - 1],
              tx = q ? '' : tellC(f, uci(u), l && l.cap ? {captured: 1, to: l.m[1]} : null, 'c'),
              m = g.ch.move(uci(u));
            g.h.push({me, tx, m: [m.from, m.to], cap: m.captured ? VAL[m.captured] : 0, chk: g.ch.inCheck()});
            g.mv.push(m.lan);
          },
          show: a => {
            const l = g.h[g.h.length - 1];
            b.set(g.ch.fen(), {last: l && l.m, check: g.ch.inCheck(), anim: a});
          },
          legal: s => g.ch.moves({square: s, verbose: true}),
          bot: () =>
            duelBot(d, g.ch, lv()).then(u => {
              g.bk = d.bk0;
              return u;
            }),
          best: () => g.pre.then(r => r && [r.best.slice(0, 2), r.best.slice(2, 4)])
        }
      : {
          turn: () => (g.p.t > 0 ? 'w' : 'b'),
          n: () => g.h.length,
          over: () => {
            const r = verdict(g.p, g.h);
            return r && {w: r.w ? (r.w > 0 ? 'w' : 'b') : '', k: U.k[r.k]};
          },
          push: (u, q) => {
            const x = g.p.legal().find(z => {
              const m = g.p.mv(z);
              return m.from + m.to === u;
            });
            if (x == null) throw 0;
            const P = g.p,
              me = P.t > 0 ? 'w' : 'b',
              by = P.t,
              l = g.h[g.h.length - 1],
              m = P.mv(x),
              cp = Math.abs(P.b[x & 127]),
              tx = q ? '' : tellV(P, x, l && l.cap ? l.m[1] : null, set, g.h.length);
            P.make(x);
            P.quiet = cp ? 0 : P.quiet + 1;
            g.h.push({key: P.fen(), by, me, tx, m: [m.from, m.to], cap: cp ? VVAL[d.r][cp] / 100 : 0, chk: P.check()});
            g.mv.push(m.from + m.to);
          },
          show: a => {
            const l = g.h[g.h.length - 1];
            b.set(g.p.fen(), {last: l && l.m, check: g.p.check(), anim: a});
          },
          legal: s =>
            g.p
              .legal()
              .map(m => g.p.mv(m))
              .filter(m => m.from === s),
          bot: () => this.ask(d.r, g, lv(), g.md ? '' : d.st).then(m => m && m.from + m.to),
          best: () => this.ask(d.r, g, 2).then(m => m && [m.from, m.to])
        };
    // просмотр ходов (js/step.js): объяснения те же, что и под доской
    const taken = f => (C ? Took.draw(b, START, f) : Took.draw(b, VARS[d.r].fen, f, Era.val(d.r), E.nm)),
      st = (this.step = new Step({
        root,
        b,
        start: C ? START : VARS[d.r].fen,
        items: () => Study.moves(d.r, g.mv),
        why: i => `<p>${Study.why0(st, d.r, g.mv, i)}</p>`,
        took: taken,
        back: () => draw(false)
      }));
    const lv = () => (C ? (g.md ? myLv() : d.lv) : g.md ? d.lv - 1 : d.lv),
      live = (G0, n) => !dead.v && g === G0 && !g.over && G.n() === n;

    // для помощника: что сейчас на доске
    this.pos = () =>
      !g
        ? null
        : C
          ? {fen: g.ch.fen(), line: line(START, g.ch), me: g.me, ch: g.ch, over: !!g.over, b, help: () => g.help++}
          : {old: {t: G.turn(), v: mat()}, me: g.me, over: !!g.over, b};
    const mat = () => {
      const P = g.p,
        s = g.me === 'w' ? 1 : -1;
      let v = 0;
      for (const x of P.b) if (x) v += Math.sign(x) * s * (VVAL[d.r][Math.abs(x)] || 0);
      return v;
    };
    // Реплики: у каждой строки своя пауза, чтобы собеседник не повторялся
    const RANK = {
        end: 9,
        chk: 5,
        blun: 4,
        ich: 4,
        lost: 3,
        take: 3,
        good: 2,
        up: 2,
        down: 2,
        q: 1,
        say: 1,
        hi: 0,
        re: 0
      },
      PAUSE = {q: 30, say: 30, up: 24, down: 24, slow: 20};
    const talk = Q ? [...p.f.map(x => [x]).flatMap((x, i) => (p.q[i] ? [x, p.q[i]] : [x]))] : null,
      arr = x => (Array.isArray(x) ? x : x == null ? [] : [x]);
    // все строки одного вида; строка с источником хранится парой
    const pool = k => {
      const L = arr(W()[k] || (k === 'hi' ? p.hi : null)).map(arr);
      return k === 're' && !S.du.w[d.id] ? L.slice(1) : L;
    };
    const speak = k => {
      if (Q) {
        if (k !== 'q' && k !== 'hi') return false;
        const cy = Math.ceil(G.n() / 2);
        if (k === 'q') g.ti = (g.ti || 0) + 1;
        g.at = cy;
        put(talk[(g.ti || 0) % talk.length]);
        return true;
      }
      const L = pool(k),
        used = (g.used[k] = g.used[k] || {}),
        cy = Math.ceil(G.n() / 2);
      if (k !== 'slow' && k !== 'hi' && k !== 're' && g.at === cy && RANK[g.kind] >= RANK[k]) return false;
      let free = L.map((x, i) => i).filter(i => used[i] == null || cy - used[i] > (PAUSE[k] || 14));
      const nw = free.filter(i => used[i] == null);
      if (nw.length) free = nw;
      if (!free.length) return false;
      const i = window.SNAP ? free[0] : rnd(free);
      used[i] = cy;
      g.kind = k;
      g.at = cy;
      put(L[i]);
      return true;
    };
    const greet = () => (!window.SNAP && S.du.n[d.id] && Math.random() < 0.75 && speak('re')) || speak('hi');
    // как идут дела у соперника: больше нуля — ему хорошо
    const ev = async () => {
      if (!C) return clamp(-mat() / 8, -50, 50);
      const r = await g.pre;
      return r && r.lines[0] ? 50 - Engine.win(Engine.score(r.lines[0])) : 0;
    };
    const mood = v => (v >= 24 ? 'up' : v <= -24 ? 'down' : '');
    // «Поговорить»: своё, цитата, взгляд на партию — по очереди, сначала то, чего ещё не было
    const chat = async () => {
      if (Q) return speak('q');
      await Lines.load();
      if (dead.v) return;
      const n = (g.tk = (g.tk || 0) + 1),
        G0 = g,
        m = n % 4 === 3 && !g.over && G.turn() === g.me && G.n() > 5 ? mood(await ev()) : '';
      if (dead.v || g !== G0) return;
      const k = m || (n % 2 ? 'say' : 'q'),
        L = pool(k).length ? pool(k) : pool('say'),
        kk = pool(k).length ? k : 'say',
        u = (g.used[kk] = g.used[kk] || {});
      if (!L.length) return;
      let i = 0;
      L.forEach((x, j) => {
        if ((u[j] == null ? -1 : u[j] + j / 1e3) < (u[i] == null ? -1 : u[i] + i / 1e3)) i = j;
      });
      u[i] = Math.max(Math.ceil(G.n() / 2), ...Object.values(u).map(x => x + 1));
      g.kind = 'q';
      g.at = Math.ceil(G.n() / 2);
      put(L[i]);
    };
    const put = ([x, src]) => {
      $('#d-say').innerHTML = src ? `<blockquote>${x}</blockquote><cite>${src}</cite>` : `<p>${x}</p>`;
    };

    const start = (md, me, mv = [], help = 0, was = null) => {
      clearTimeout(this.sl);
      st.reset();
      $('#t-rev').innerHTML = '';
      g = {
        md,
        me,
        h: [],
        mv: [],
        over: null,
        help,
        used: was ? was.used : {},
        tk: was ? was.tk : 0,
        at: was ? Math.ceil(mv.length / 2) : 0,
        kind: 'hi'
      };
      if (C) g.ch = new Chess();
      else g.p = new VPos(d.r);
      b.mark();
      b.flip(me === 'w');
      try {
        mv.forEach((u, i) => G.push(u, i < mv.length - 2));
      } catch {
        return start(md, me);
      }
      form.md.value = String(md);
      form.me.value = me;
      draw(false);
      if (!was)
        mv.length
          ? Q || W().q
            ? speak('q') || speak('hi')
            : (put([p.hi]), Lines.load().then(() => live(g, mv.length) && speak('q')))
          : greet();
      turn(mv.length > 0);
    };
    const keep = () => {
      if (g.over || !g.mv.length) delete S.du.g[d.id];
      else S.du.g[d.id] = {md: g.md, me: g.me, mv: g.mv, help: g.help};
      save();
    };
    const draw = (a = true) => {
      G.show(a);
      taken(C ? g.ch.fen() : g.p.fen());
      st.draw();
      b.movable = !g.over && G.turn() === g.me ? g.me : '';
      b.paint();
      $('#x-cnt').textContent = Q ? `${T.du.str}: ${duStr(d, g.md)}` : `${T.du.rl[d.r]}, ${duStr(d, g.md)}`;
      $('#x-hint').disabled = !b.movable;
      $('#x-back').disabled = !b.movable || G.n() < 2;
      $('#x-res').disabled = !!g.over || !G.n();
    };
    const told = () =>
      twoMoves(
        g.h.slice(-2).map(h => [h.me === g.me, h.tx + (h.bk && Q ? ' ' + T.ma.bk(h.bk) : '')]),
        p.n
      );
    const fin = r => {
      g.over = r;
      const won = r.w === g.me,
        D = S.du,
        i = D0.indexOf(d);
      draw();
      D.n[d.id] = (D.n[d.id] || 0) + 1;
      if (won) D.w[d.id] = Math.max(D.w[d.id] || 0, g.md ? 1 : 2);
      const nm = (g.me === 'w' ? Math.ceil : Math.floor)(G.n() / 2),
        cmp = Dare.end(d, won, nm);
      keep();
      clearTimeout(this.sl);
      g.kind = 'end';
      if (Q) put(arr(won ? p.lose : r.w ? p.win : p.f[0]));
      else {
        const G0 = g,
          k = won ? 'lose' : r.w ? 'win' : 'draw';
        Lines.load().then(() => {
          const L = pool(k);
          if (!dead.v && g === G0 && L.length) put(rnd(L));
        });
      }
      const n = [...D0.slice(i + 1), ...D0.slice(0, i)].find(x => !D.w[x.id] && duOpen(x)),
        go =
          ((won || (!Q && D.n[d.id] > 1)) && Camp.next('d-' + d.id)) ||
          (n && (won || (!Q && D.n[d.id] > 1))
            ? `<a class="btn btn-gold" href="#d-${n.id}">${T.x.next(duP(n).n)}</a>`
            : '');
      this.msg(
        `<p><b>${r.w ? (won ? U.won : U.lost) : U.draw}</b> ${r.k || ''}${!won && !D.w[d.id] && D.n[d.id] === 2 && go ? ' ' + T.du.pass : ''}${won && !n && duWon(D0) === D0.length ? ' ' + TT.all : ''}${cmp}</p>${told()}<div class="row">${go}${btn('x-again', T.du.again, go ? 'btn-line' : 'btn-gold')}${nm > 2 ? btn('x-dare', T.dr.btn, 'btn-line') : ''}</div>`,
        won ? 'ok' : r.w ? 'bad' : ''
      );
      $('#x-again').onclick = () => start(g.md, g.me);
      if ($('#x-dare'))
        $('#x-dare').onclick = () =>
          Dare.open(d, {k: won ? 'w' : r.w ? 'l' : 'd', m: nm, help: g.help, str: duStr(d, g.md)});
      Study.offer({
        step: st,
        v: d.r,
        U: g.mv,
        end: G.over() ? r.w : null,
        box: $('#t-rev'),
        names: xq ? U.red : U.white,
        me: g.me
      });
      if (won) Flow.win(b, 3, {king: g.me === 'w' ? 'b' : 'w', t: Camp.boss('d-' + d.id) ? T.fl.camp : ''});
      else Fx.play('end', 0.3);
    };
    const wake = () => {
      if (C) {
        g.pre = Engine.search(line(START, g.ch), {go: 'movetime 350', mpv: 2, tag: 'd'}).catch(() => null);
      }
    };
    const turn = async cont => {
      keep();
      const r = G.over();
      if (r) return fin(r);
      if (G.turn() === g.me) {
        wake();
        const l = g.h[g.h.length - 1];
        if (l && !cont) {
          if (!Q && l.chk) speak('chk');
          else if (l.cap >= 2.5 || (l.cap && Math.random() < 0.35)) speak('take');
          const q = Math.ceil(G.n() / 2) - g.at;
          if (Q) {
            if (q > 4) speak('q');
          } else if (q > 2) {
            const G0 = g,
              n = G.n();
            ev()
              .then(v => {
                if (!live(G0, n) || g.at === Math.ceil(n / 2)) return;
                const m = mood(v);
                if ((m && speak(m)) || q <= 3) return;
                const [a, b] = Math.random() < 0.5 ? ['q', 'say'] : ['say', 'q'];
                speak(a) || speak(b);
              })
              .catch(() => {});
          }
        }
        if (!Q) {
          const G0 = g,
            n = G.n();
          clearTimeout(this.sl);
          if (n)
            this.sl = setTimeout(() => {
              if (live(G0, n) && !document.hidden) speak('slow');
            }, 45e3);
        }
        this.msg(
          G.n() ? (cont ? `<p>${T.t.cont}</p>` : '') + told() : `${T.t.yours} ${C ? T.youplay(g.me === 'w') : U.tap}`
        );
        return;
      }
      const G0 = g,
        n = G.n(),
        l = g.h[n - 1],
        t0 = Date.now();
      this.msg(told() + `<p>${T.thinking}</p>`);
      if (l) {
        if (l.chk) speak('ich');
        else if (l.cap >= 2.5 || (l.cap && Math.random() < 0.35)) speak('lost');
      }
      try {
        if (C && l && g.pre && g.was) {
          const a = await g.pre;
          if (!live(G0, n)) return;
          const z =
            a &&
            a.lines[0] &&
            (await Engine.search(line(START, g.ch), {go: 'movetime 200', tag: 'd'}).catch(() => null));
          if (!live(G0, n)) return;
          if (z && z.lines[0]) {
            const w0 = Engine.win(Engine.score(a.lines[0])),
              w1 = 100 - Engine.win(Engine.score(z.lines[0])),
              two = a.lines[1] ? w0 - Engine.win(Engine.score(a.lines[1])) : 0;
            if (w0 - w1 >= 18) speak('blun');
            else if (n > 8 && a.best === g.mv[n - 1] && two >= 12 && !l.cap) speak('good');
          }
        }
        const u = await G.bot();
        await wait(Math.max(0, 600 - (Date.now() - t0)));
        if (!live(G0, n) || !u) return;
        // потеря без ответа в старинных правилах тоже повод для реплики
        const bare =
          !C &&
          (() => {
            const P = g.p,
              x = P.legal().find(z => {
                const m = P.mv(z);
                return m.from + m.to === u;
              });
            const cp = x != null ? Math.abs(P.b[x & 127]) : 0;
            if (!cp || VVAL[d.r][cp] < 300) return false;
            const q = P.copy();
            q.make(x);
            return !q.pseudo(1).some(z => (z & 127) === (x & 127));
          })();
        G.push(u);
        if (Q) g.h[g.h.length - 1].bk = g.bk;
        b.mark();
        draw();
        if (bare && Math.random() < 0.5) speak('blun');
        turn();
      } catch (e) {
        if (e && e.message !== 'cancel') console.error(e);
        if (live(G0, n) && e.message !== 'cancel') this.msg(T.t.noeng, 'bad');
      }
    };
    b.legal = G.legal;
    if (!C) {
      const base = b.pick.bind(b);
      b.pick = s => {
        base(s);
        const x = b.pos[s];
        if (x && !g.over) this.msg(`<b>${E.nm[x[1]]}</b> ${mv0[x[1]]}`);
      };
    }
    b.onMove = (f, t, pr) => {
      g.was = true;
      clearTimeout(this.sl);
      Engine.cancel('d');
      G.push(f + t + ((C && pr) || ''));
      b.mark();
      draw();
      turn();
    };
    $('#x-hint').onclick = () => {
      const G0 = g,
        n = G.n();
      $('#x-hint').disabled = true;
      G.best().then(m => {
        if (!live(G0, n)) return;
        $('#x-hint').disabled = false;
        if (!m) return;
        g.help++;
        b.arrows([m]);
      });
    };
    $('#x-back').onclick = () => {
      const mv = g.mv.slice(0, -2);
      if (g.me === 'b' && !mv.length) return;
      Engine.cancel('d');
      start(g.md, g.me, mv, g.help + 1, g);
      this.msg(T.undone);
    };
    $('#x-talk').onclick = chat;
    $('#x-res').onclick = async () => {
      const G0 = g;
      if (!(await sure(T.t.rq, T.t.resign, T.t.rn)) || dead.v || g !== G0 || g.over) return;
      Engine.cancel('d');
      Engine.cancel('bot');
      fin({w: g.me === 'w' ? 'b' : 'w', k: ''});
    };
    form.onsubmit = e => {
      e.preventDefault();
      const x = new FormData(form);
      S.du[Q ? 'mm' : 'md'] = +x.get('md');
      start(S.du[Q ? 'mm' : 'md'], x.get('me'));
      root.scrollIntoView({block: 'start'});
    };
    // настоящие цитаты списком: их видно и без партии
    const quotes = L => {
      const q = $('#d-q');
      if (!q || !L.length) return;
      $('div', q).innerHTML = L.map(([x, s]) => `<blockquote>${x}</blockquote><cite>${s}</cite>`).join('');
      q.hidden = false;
    };
    if (Q) quotes((p.q || []).filter(x => Array.isArray(x) && x[1]));
    else
      Lines.load().then(() => {
        if (dead.v) return;
        quotes([...arr(W().q), ...['win', 'lose'].flatMap(k => arr(W()[k]).filter(Array.isArray))]);
      });
    const o = S.du.g[d.id];
    if (Q) MBook.load();
    o ? start(o.md, o.me, o.mv, o.help) : start(Q ? (S.du.mm ?? 1) : S.du.md, 'w');
  }
};

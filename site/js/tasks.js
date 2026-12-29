// Задания: подбор по рейтингу, темы, штурм на время, повторение ошибок.
const Tasks = {
  render(root, theme = '') {
    this.mode = theme ? 'theme' : 'rated';
    this.theme = theme;
    this.q = [];
    root.innerHTML = playView(
      `${taskTabs(0)}<div class="bar-top"><h1>${T.nav[1]}</h1><p id="z-rate"></p></div>`,
      `<div class="msg" id="z-msg" aria-live="polite"></div>
       <div class="tools">${btn('z-hint', T.hint, 'btn-line')}${btn('z-solve', T.z.solve, 'btn-line')}${btn('z-next', T.z.next, 'btn-gold')}</div>
       <div class="seg modes" role="group" aria-label="${T.z.mode}">${['rated', 'storm', 'repeat']
         .map((m, i) => [m, T.z.modes[i]])
         .map(([m, t]) => `<button type="button" data-m="${m}">${t}</button>`)
         .join('')}</div>
       <p class="note" id="z-note"></p>
       <div id="z-stat"></div>
       <details class="themes" id="z-themes" ${theme ? '' : 'open'}><summary><h2>${T.z.themes}</h2></summary>${G_KEYS.map(
         g =>
           `<h3>${T.thg[g]}</h3><div class="filters">${Object.entries(THEMES)
             .filter(([, t]) => t[3] === g)
             .map(
               ([c, t]) => `<a class="chip" href="#theme-${c}" ${c === theme ? 'aria-current="true"' : ''}>${t[0]}</a>`
             )
             .join('')}</div>`
       ).join('')}</details>`,
      'tasks'
    );
    this.b = new Board($('.bd', root));
    $$('.modes button').forEach(
      x =>
        (x.onclick = () => {
          if (this.theme) {
            this.want = x.dataset.m;
            location.hash = 'tasks';
          } else this.setMode(x.dataset.m);
        })
    );
    $('#z-hint').onclick = () => {
      const r = this.run;
      if (this.mode === 'storm' || !r || r.done) return;
      if (r.held) this.g.back();
      if (!r.tip && this.b.movable) {
        r.tip = true;
        return this.msg(
          `<p><b>${THEMES[mainTheme(this.row.themes)][0]}${dot()}</b> ${T.why.tip[mainTheme(this.row.themes)]}</p>`
        );
      }
      const n = r.help();
      if (n) this.msg(n % 2 ? T.z.h1 : T.z.h2);
    };
    $('#z-solve').onclick = () => {
      if (this.mode === 'storm' || !this.run || this.run.done || this.run.gave) return;
      this.run.solve();
    };
    $('#z-next').onclick = () => {
      if (this.mode === 'storm' && !this.st) return this.storm();
      if (this.mode === 'storm') return;
      if (this.run && !this.run.done && !this.rated) this.grade(false);
      this.next();
    };
    const w = this.want;
    this.want = null;
    this.setMode(theme ? 'theme' : w || 'rated');
  },
  leave() {
    this.run && this.run.stop();
    this.g && this.g.stop();
    clearInterval(this.tm);
    this.st = null;
    this.tok = 0;
  },
  msg(h, c) {
    say($('#z-msg'), h, c);
  },
  rate(d = 0) {
    $('#z-rate').innerHTML =
      this.mode === 'storm'
        ? `${T.z.rec} <b>${S.storm}</b>`
        : `${T.z.rate} <b>${Math.round(S.pr)}</b>${d ? ` <em class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</em>` : ''}`;
  },
  setMode(m) {
    this.leave();
    this.mode = m;
    $$('.modes button').forEach(x => x.setAttribute('aria-pressed', x.dataset.m === m));
    this.rate();
    this.stat();
    const due = this.due().length,
      all = Object.keys(S.miss).length;
    $('#z-note').textContent = {
      rated: T.z.nRated,
      theme: this.theme ? THEMES[this.theme][1] : '',
      storm: T.z.nStorm,
      repeat: all ? T.z.nRep(all, due) : T.z.nRep0
    }[m];
    $('#z-hint').disabled = $('#z-solve').disabled = m === 'storm';
    $('#z-next').textContent = m === 'storm' ? T.z.start : T.z.next;
    if (m === 'storm') {
      this.b.movable = '';
      this.b.mark();
      this.b.flip(true);
      this.b.set(START);
      this.msg(T.z.ready);
    } else this.next();
  },
  stat() {
    const el = $('#z-stat'),
      t = Object.entries(S.th)
        .filter(([c, v]) => THEMES[c] && v[1] >= 5 && THEMES[c][3] !== 'phase')
        .map(([c, v]) => [c, v[0] / v[1]])
        .sort((a, b) => a[1] - b[1])
        .slice(0, 3);
    el.innerHTML = S.pn
      ? `<dl class="nums"><div><dt>${T.z.solved}</dt><dd>${S.pn}</dd></div><div><dt>${T.z.streak}</dt><dd>${S.streak}</dd></div><div><dt>${T.z.bestS}</dt><dd>${S.best}</dd></div></dl>${t.length === 3 ? `<p class="weak">${T.z.weak} ${t.map(([c, p]) => `<a href="#theme-${c}">${THEMES[c][0]}</a> ${Math.round(p * 100)}%`).join(', ')}</p>` : ''}`
      : '';
  },
  due() {
    const t = Date.now();
    return Object.values(S.miss).filter(m => m.due <= t);
  },
  async pickRow(r, theme = '') {
    const seen = new Set(S.seen);
    if (theme) {
      let pool = [];
      for (let d = 0; d <= 2000 && pool.length < 12; d += 100) {
        const s = new Set([r - d, r + d].map(x => clamp(Math.floor(x / 100) * 100, 600, 2600)));
        for (const k of s) {
          if (this.used && this.used.has(k)) continue;
          (this.used || (this.used = new Set())).add(k);
          pool.push(...(await load('p' + k)).filter(p => p.themes.includes(theme) && !seen.has(p.id)));
        }
      }
      this.used = null;
      if (!pool.length) return null;
      pool.sort((a, b) => Math.abs(a.rating - r) - Math.abs(b.rating - r));
      return rnd(pool.slice(0, 12));
    }
    const L = await band(r),
      near = L.filter(p => !seen.has(p.id)),
      pool = near.length ? near : L;
    return rnd(pool);
  },
  async next() {
    this.run && this.run.stop();
    this.g && this.g.stop();
    this.g = null;
    this.run = null;
    this.rated = false;
    const tok = (this.tok = Math.random());
    this.b.movable = '';
    let row,
      from = null;
    try {
      if (this.mode === 'repeat') {
        const d = this.due();
        if (!d.length) {
          this.b.set(START);
          this.b.mark();
          this.msg(Object.keys(S.miss).length ? T.z.allDone : T.z.nothing);
          return;
        }
        from = d[0];
        row = {...from.row, moves: from.row.moves};
      } else {
        this.msg(T.z.loading);
        row = await this.pickRow(
          clamp(S.pr + (Math.random() * 160 - 80), 600, 2650),
          this.mode === 'theme' ? this.theme : ''
        );
      }
    } catch {
      this.msg(T.z.fail, 'bad');
      return;
    }
    if (tok !== this.tok) return;
    if (!row) {
      this.msg(T.z.themeDone);
      return;
    }
    this.row = row;
    this.from = from;
    const run = (this.run = new Run(this.b, row, {
      hold: true,
      turn: m => {
        if (run.i === 1) g.lead = `<b>${T.side(run.me === 'w')}${dot()}</b> ${T.z.find}`;
        g.turn(m);
      },
      right: (m, f) => {
        g.right(m, f);
      },
      step: () => this.msg(g.good, 'ok'),
      wrong: (s, n, m, f) => {
        this.grade(false);
        g.wrong(m, f);
      },
      end: (clean, ok) => this.end(clean, ok)
    }));
    const g = (this.g = new Guide({run, b: this.b, say: (h, c) => this.msg(h, c)}));
    g.box = () => $('#z-msg');
    this.msg(T.z.watch);
    this.run.go();
  },
  // память о решённых и нерешённых задачах не растёт без конца
  saw(id) {
    S.seen.push(id);
    if (S.seen.length > 4000) S.seen.splice(0, 1000);
  },
  missed(row) {
    S.miss[row.id] = {row, step: 0, due: Date.now()};
    const k = Object.keys(S.miss);
    if (k.length > 300) delete S.miss[k[0]];
  },
  grade(ok) {
    if (this.rated || this.mode === 'storm') return;
    this.rated = true;
    const r = this.row,
      old = Math.round(S.pr);
    if (this.mode !== 'repeat') {
      if (!(ok && (this.run.hint || this.run.tip))) {
        S.pr = clamp(elo(S.pr, r.rating, ok ? 1 : 0, S.pn < 20 ? 40 : 20), 300, 2900);
      }
      // S.pn — сколько задач сыграно, S.ps — сколько решено
      S.ps = (S.ps ?? S.pn) + (ok ? 1 : 0);
      S.pn++;
      this.saw(r.id);
      S.streak = ok ? S.streak + 1 : 0;
      S.best = Math.max(S.best, S.streak);
      for (const c of r.themes) {
        const v = S.th[c] || (S.th[c] = [0, 0]);
        v[1]++;
        if (ok) v[0]++;
      }
      if (!ok) this.missed(r);
    } else {
      const m = S.miss[r.id];
      if (m) {
        if (ok) {
          m.step++;
          if (m.step > 3) delete S.miss[r.id];
          else m.due = Date.now() + [1, 3, 7][m.step - 1] * 864e5;
        } else {
          m.step = 0;
          m.due = Date.now() + 6e5;
        }
      }
    }
    save();
    this.rate(Math.round(S.pr) - old);
    this.stat();
  },
  end(clean, ok) {
    this.grade(ok && !this.run.gave && !this.run.bad);
    const r = this.row,
      t = [...r.themes]
        .filter(c => THEMES[c] && THEMES[c][3] !== 'phase')
        .map(c => `<a class="chip" href="#theme-${c}">${THEMES[c][0]}</a>`)
        .join('');
    this.msg(
      `<p><b>${this.run.gave ? T.z.e1 : clean ? T.z.e2 : T.z.e3}</b> ${T.z.diff(r.rating)}</p>${this.run.gave ? '' : this.g.good}${t ? `<div class="filters">${t}</div>` : ''}<div id="z-why"></div><p class="src"><a href="https://lichess.org/training/${r.id}" target="_blank" rel="noopener">${T.z.li}</a></p>`,
      clean ? 'ok' : ''
    );
    this.g.ended = true;
    const w = solTalk(r, this.g.notes),
      k = mainTheme(r.themes),
      el = $('#z-why');
    stepList(el, this.b, w.fen, w.L, {
      head: `<p><b>${T.why.idea}${T.loc === 'zh' ? '：' : ':'}</b> ${THEMES[k][1]}</p><h3>${T.why.steps}</h3>`
    });
    el.insertAdjacentHTML(
      'beforeend',
      `${w.r ? `<p><b>${w.r}</b></p>` : ''}<p class="wy"><b>${T.why.tipT}${T.loc === 'zh' ? '：' : ':'}</b> ${T.why.tip[k]}</p>`
    );
    $('#z-next').focus({preventScroll: true});
    if (ok && !this.run.gave) {
      Flow.win(this.b, 1);
      Flow.next($('#z-next'), {ms: clean ? 7000 : 12000});
    }
  },
  // Штурм
  async storm() {
    Wear.page('storm');
    this.leave();
    const st = (this.st = {n: 0, err: 0, t: Date.now() + 18e4, r: clamp(S.pr - 350, 600, 2300)});
    $('#z-next').disabled = true;
    const tick = () => {
      if (this.st !== st) return;
      const s = Math.max(0, Math.ceil((st.t - Date.now()) / 1e3));
      $('#z-rate').innerHTML = `<b class="clock">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>`;
      if (!s) this.stormEnd();
    };
    this.tm = setInterval(tick, 250);
    tick();
    this.stormNext();
  },
  async stormNext() {
    const st = this.st;
    if (!st) return;
    this.run && this.run.stop();
    let row;
    try {
      row = await this.pickRow(clamp(st.r, 600, 2650));
    } catch {
      this.stormEnd();
      return;
    }
    if (this.st !== st) return;
    const score = () => T.z.score(st.n, st.err);
    this.row = row;
    this.run = new Run(this.b, row, {
      turn: () => this.msg(`${T.side(this.run.me === 'w')}${dot()} ${score()}`),
      wrong: () => {
        this.run.stop();
        st.err++;
        this.saw(row.id);
        this.missed(row);
        save();
        if (st.err >= 3) return this.stormEnd();
        this.msg(`${T.z.err} ${score()}`, 'bad');
        setTimeout(() => this.stormNext(), 650);
      },
      end: () => {
        st.n++;
        st.r += 45;
        this.saw(row.id);
        this.msg(score(), 'ok');
        setTimeout(() => this.stormNext(), 260);
      }
    });
    this.run.go(260);
  },
  stormEnd() {
    const st = this.st;
    if (!st) return;
    this.leave();
    const rec = st.n > S.storm;
    if (rec) S.storm = st.n;
    save();
    this.rate();
    this.b.movable = '';
    this.b.paint();
    $('#z-next').disabled = false;
    $('#z-next').textContent = T.again;
    this.msg(`<b>${T.z.end(rec, st.n)}</b>${st.err ? ' ' + T.z.wait : ''}`, 'ok');
  }
};

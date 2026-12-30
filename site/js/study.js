// Разбор партии на устройстве посетителя: график, точность сторон, ошибки и пояснения к ходам.
// Современные шахматы считает Stockfish, старинные правила — перебор из variants.js.
const Study = {
  // партия: v — правила, U — ходы, f — позиция, с которой она началась. Позиции и подписи для просмотра
  moves(v, U, f) {
    if (v === 'c') {
      const c = new Chess();
      return U.map(u => {
        const m = c.move(uci(u));
        return Study.c(m);
      });
    }
    const p = new VPos(v, f);
    return U.map((u, i) => {
      const x = Study.find(p, u),
        m = p.mv(x);
      p.make(x);
      return {t: m.from + '–' + m.to, n: (i >> 1) + 1, w: !(i % 2), a: p.fen(), m: [m.from, m.to], k: p.check()};
    });
  },
  // ход из chess.js
  c: m => ({
    t: nt(m.san),
    n: +m.before.split(' ')[5],
    w: m.color === 'w',
    a: m.after,
    m: [m.from, m.to],
    k: /[+#]/.test(m.san)
  }),
  find: (p, u) =>
    p.legal().find(z => {
      const m = p.mv(z);
      return m.from + m.to === u;
    }),
  // смысл хода: before — позиция до него, u — ход, pv — предыдущий ход {to, captured}
  sense(v, before, u, pv, i = 0) {
    if (v === 'c') return whyC(before, uci(u), pv);
    const p = new VPos(v, before);
    return tellV(p, Study.find(p, u), pv && pv.captured ? pv.to : null, v === 'india' || v === 'china' ? v : 'c', i);
  },

  // пояснение к ходу i по списку ходов, когда разбора ещё нет
  why0(s, v, U, i) {
    const f = i ? s.L[i - 1].a : s.start;
    let pv = null;
    if (i) {
      const g = i > 1 ? s.L[i - 2].a : s.start;
      if (v === 'c') pv = new Chess(g).move(uci(U[i - 1]));
      else {
        const p = new VPos(v, g),
          m = p.mv(Study.find(p, U[i - 1]));
        pv = {to: m.to, captured: m.cap};
      }
    }
    return this.sense(v, f, U[i], pv, i);
  },
  // кнопка «Бесплатный разбор» после партии
  offer(o) {
    if (o.v === 'c') Deeds.game(o.U, o.me, o.end);
    if (o.me && o.end && o.end !== o.me) Wear.mood('sad', 7);
    if (o.U.length < 6) return;
    o.box.innerHTML = `<p class="row"><button type="button" class="btn btn-line" data-an>${T.sd.go}</button></p>`;
    $('[data-an]', o.box).onclick = () => {
      this.run({...o, U: [...o.U]});
      o.box.scrollIntoView({block: 'nearest'});
    };
  },

  stop() {
    if (this.d) {
      Engine.cancel('sd');
      if (this.d.g) this.d.g.remove();
    }
    this.d = null;
  },

  // ---- счёт ----
  // оценка позиции старинной партии: лучший ход и насколько хуже сыгранный
  old(v, fen, u) {
    const calc = () => new Promise(ok => setTimeout(() => ok(vscan(v, fen, u)), 10));
    if (this.w === undefined)
      try {
        this.w = new Worker(ver('js/variants.js'));
      } catch {
        this.w = null;
      }
    const w = this.w;
    if (!w) return calc();
    return new Promise(ok => {
      const id = Math.random(),
        end = r => {
          clearTimeout(tm);
          w.removeEventListener('message', on);
          ok(r);
        },
        on = e => e.data.id === id && end(e.data.r),
        tm = setTimeout(() => calc().then(end), 7000);
      w.addEventListener('message', on);
      w.postMessage({id, scan: 1, v, fen, u});
    });
  },
  // o: {step, v, U, end: итог партии на доске ('w', 'b', '' или null, если партию прервали), box, names, me, bad: сколько ошибок отрабатывать}
  async run(o) {
    const {step: s, v, U, box, end} = o,
      C = v === 'c',
      N = U.length;
    this.stop();
    const d = (this.d = {o, N, W: [], R: [], K: [], X: [], loss: []}),
      dead = () => this.d !== d || !box.isConnected;
    s.quit();
    s.full = true;
    s.cls = i => d.K[i] || '';
    s.why = i => this.why(d, i);
    s.told = (i, e) => this.tie(d, i, e);
    s.on = a => this.pin(a);
    s.draw();
    box.innerHTML = `<h2>${T.sd.ttl}</h2>${this.graph(d)}<div class="sd-b"><progress max="100" value="0" aria-label="${T.sd.ttl}"></progress><p class="note">${T.sd.free}</p></div>`;
    d.g = $('.sd-g', box);
    // на телефоне график стоит сразу под доской, чтобы было видно и его, и позицию
    if (innerWidth < 900 && $('.play-main', s.root).contains(s.bar)) s.bar.after(d.g);
    this.hold(d);
    const F = [s.start, ...s.L.map(x => x.a)],
      pct = n => {
        const p = $('progress', box);
        if (p) p.value = n;
      },
      // доля победы белых после i ходов
      set = (i, cp) => (d.W[i] = i % 2 ? 100 - Engine.win(cp) : Engine.win(cp)),
      last = end == null ? null : end === '' ? 50 : end === 'w' ? 100 : 0,
      best = (i, ms) =>
        Engine.search(START + (i ? ' moves ' + U.slice(0, i).join(' ') : ''), {go: 'movetime ' + ms, tag: 'sd'});
    try {
      if (C) {
        for (let i = 0; i <= N; i++) {
          if (i === N && last != null) d.W[i] = last;
          else {
            const r = await best(i, 130);
            if (dead()) return;
            d.R[i] = r;
            if (r.lines[0]) set(i, Engine.score(r.lines[0]));
          }
          pct((i / N) * 80);
          if (i % 3 === 0 || i === N) this.line(d);
          this.rate(d);
        }
        // спорные места ещё раз, внимательнее
        const again = new Set();
        d.loss.forEach((x, i) => x >= 6 && again.add(i).add(i + 1));
        let k = 0;
        for (const i of again) {
          if (i === N && last != null) continue;
          const r = await best(i, 420);
          if (dead()) return;
          d.R[i] = r;
          if (r.lines[0]) set(i, Engine.score(r.lines[0]));
          pct(80 + (20 * ++k) / again.size);
        }
      } else
        for (let i = 0; i < N; i++) {
          const r = await this.old(v, F[i], U[i]);
          if (dead()) return;
          d.R[i] = r;
          set(i, r.s);
          d.X[i] = r;
          if (i === N - 1) d.W[N] = last ?? (N % 2 ? Engine.win(r.su) : 100 - Engine.win(r.su));
          pct(((i + 1) / N) * 100);
          if (i % 3 === 0 || i === N - 1) this.line(d);
        }
    } catch (e) {
      if (!dead()) {
        $('.sd-b', box).innerHTML = `<p>${T.t.noeng}</p>`;
        if (e.message !== 'cancel') console.error(e);
      }
      return;
    }
    if (dead()) return;
    if (o.me) Deeds.add('rev');
    this.rate(d);
    this.line(d);
    d.ok = true;
    this.table(d, box);
    s.list();
    s.mark();
    if (s.i != null) s.tell();
  },
  // потеря каждого хода в процентах победы и её название
  rate(d) {
    const {U} = d.o;
    U.forEach((u, i) => {
      const r = d.R[i];
      if (!r || (!d.X[i] && d.W[i + 1] == null)) return;
      let l = 0;
      if (d.X[i]) l = r.best === u ? 0 : Math.max(0, Engine.win(r.s) - Engine.win(r.su));
      else if (r.best !== u) l = Math.max(0, i % 2 ? d.W[i + 1] - d.W[i] : d.W[i] - d.W[i + 1]);
      d.loss[i] = l;
      d.K[i] = l >= 25 ? 'blun' : l >= 14 ? 'mist' : l >= 8 ? 'inac' : r.best === u ? 'best' : '';
    });
  },
  acc(d, c) {
    const L = d.loss.filter((x, i) => i % 2 === c);
    return L.length
      ? Math.round(L.reduce((n, l) => n + clamp(103.1668 * Math.exp(-0.04354 * l) - 3.1669, 0, 100), 0) / L.length)
      : null;
  },

  // ---- график ----
  graph(d) {
    return `<div class="sd-g" role="img" aria-label="${T.sd.gr[d.o.v === 'china' ? 1 : 0]}" title="${T.sd.gr[d.o.v === 'china' ? 1 : 0]}"><svg viewBox="0 0 ${d.N} 100" preserveAspectRatio="none" aria-hidden="true"><path/><line x1="0" x2="${d.N}" y1="50" y2="50"/></svg><i></i></div>`;
  },
  line(d) {
    const g = d.g;
    let p = '',
      last = 0;
    d.W.forEach((w, i) => {
      if (w == null) return;
      p += `${p ? 'L' : 'M'}${i} ${(100 - w).toFixed(1)}`;
      last = i;
    });
    $('path', g).setAttribute('d', p ? `${p}L${last} 100L0 100Z` : '');
    $$('b', g).forEach(e => e.remove());
    d.K.forEach((k, i) => {
      if (k !== 'blun' && k !== 'mist') return;
      const e = document.createElement('b');
      e.className = k;
      e.style.cssText = `left:${((i + 1) / d.N) * 100}%;top:${100 - d.W[i + 1]}%`;
      g.append(e);
    });
  },
  pin(a) {
    const d = this.d;
    if (d && d.g) $('i', d.g).style.left = (a / d.N) * 100 + '%';
  },
  hold(d) {
    const g = d.g,
      to = e => {
        const r = g.getBoundingClientRect(),
          i = Math.round(clamp((e.clientX - r.left) / r.width, 0, 1) * d.N);
        if (i !== d.o.step.i) d.o.step.go(i);
      };
    g.onpointerdown = e => {
      g.setPointerCapture(e.pointerId);
      g.onpointermove = to;
      to(e);
    };
    g.onpointerup = g.onpointercancel = () => (g.onpointermove = null);
  },

  // ---- итог ----
  table(d, box) {
    const t = T.sd,
      {
        names: [a, b],
        me,
        step: s
      } = d.o,
      cnt = (k, c) => d.K.filter((x, i) => x === k && i % 2 === c).length,
      row = (n, f) => `<tr><td>${f(0)}</td><th scope="row">${n}</th><td>${f(1)}</td></tr>`,
      E = d.K.map((k, i) => (k === 'blun' || k === 'mist' ? i : -1))
        .filter(i => i >= 0)
        .sort((x, y) => d.loss[y] - d.loss[x])
        .slice(0, 8)
        .sort((x, y) => x - y),
      mine = d.o.v === 'c' && me ? E.filter(i => (i % 2 ? 'b' : 'w') === me) : [];
    $('.sd-b', box).innerHTML =
      `<table class="sd-t"><thead><tr><th scope="col">${a}</th><td></td><th scope="col">${b}</th></tr></thead><tbody>${row(t.acc, c => `<b>${this.acc(d, c) ?? '—'}${this.acc(d, c) == null ? '' : '%'}</b>`)}${['blun', 'mist', 'inac'].map((k, i) => row(t.cnt[i], c => cnt(k, c))).join('')}</tbody></table>
      ${E.length ? `<h3>${t.key}</h3><ul class="errs">${E.map(i => `<li><button type="button" data-i="${i + 1}"><span class="${d.K[i]}">${s.name(i)}</span><span>${T.t.better(this.top(d, i))}</span></button></li>`).join('')}</ul>` : `<p>${t.none}</p>`}
      ${mine.length ? `<p class="row"><button type="button" class="btn btn-gold" data-fix>${T.t.fix}</button></p>` : ''}<p class="note">${t.tip} ${t.free}</p>`;
    $$('.errs button', box).forEach(
      x =>
        (x.onclick = () => {
          s.go(+x.dataset.i);
          s.see();
        })
    );
    const f = $('[data-fix]', box);
    if (f) f.onclick = () => this.fix(d, mine);
  },
  // запись лучшего хода
  top(d, i) {
    const r = d.R[i];
    return d.o.v === 'c' ? sanOf(this.fen(d, i), r.best) : r.from + '–' + r.to;
  },
  fen: (d, i) => (i ? d.o.step.L[i - 1].a : d.o.step.start),
  why(d, i) {
    const {v, U} = d.o,
      f = this.fen(d, i),
      k = d.K[i],
      t = T.sd,
      P = x => (x ? `<p>${x}</p>` : '');
    if (!d.ok || !t.q[k] || k === 'best') return P(this.why0(d.o.step, v, U, i));
    let h = '';
    if (v === 'c') {
      const f1 = d.o.step.L[i].a,
        z = d.R[i + 1] && d.R[i + 1].lines[0],
        a = d.R[i].lines[0],
        c = z ? consequence(f1, z) : {gain: 0},
        w = a ? consequence(f, a) : {gain: 0};
      if (c.mate) h += t.gotM(c.mate, sanOf(f1, z.pv[0])) + ' ';
      else if (c.gain > 0 && gainText(c)) h += t.got(sanOf(f1, z.pv[0]), gainText(c)) + ' ';
      if (w.mate) h += t.misM(w.mate) + ' ';
      else if (w.gain > 0 && gainText(w)) h += t.mis(gainText(w)) + ' ';
    }
    const b = this.top(d, i);
    let s = '';
    try {
      s = this.why0(d.o.step, v, [...U.slice(0, i), d.R[i].best], i);
    } catch {}
    return `${P(h.trim())}<p>${t.bt(`<b>${b}</b>`)}${s ? ' ' + s : ''}</p><p class="row"><button type="button" class="btn btn-line" data-show>${t.show}</button></p>`;
  },
  // стрелки под пояснением: чем наказывают ошибку, а по кнопке — что было сильнее
  tie(d, i, e) {
    const s = d.o.step,
      k = d.K[i],
      x = $('[data-show]', e);
    if (!d.ok || i < 0) return;
    const r = d.R[i + 1],
      q = d.R[i];
    if ((k === 'blun' || k === 'mist') && d.o.v === 'c' && r && r.lines[0])
      s.b.arrows([[r.best.slice(0, 2), r.best.slice(2, 4), 'r']]);
    if (!x) return;
    let on = false;
    x.onclick = () => {
      on = !on;
      x.textContent = on ? T.sd.hide : T.sd.show;
      if (on) {
        s.pos(i, true);
        const to = d.o.v === 'c' ? [q.best.slice(0, 2), q.best.slice(2, 4)] : [q.from, q.to];
        s.b.arrows([[...s.L[i].m, 'r'], to]);
        x.parentNode.insertAdjacentHTML('beforebegin', `<p class="note" data-ar>${T.sd.ar}</p>`);
      } else {
        s.pos(i + 1, true);
        $('[data-ar]', e).remove();
        this.tie(d, i, e);
      }
      s.see();
    };
  },
  // работа над своими ошибками: доска и обработчики возвращаются на место, как только снова листают
  fix(d, E) {
    const s = d.o.step,
      b = s.b;
    s.quit();
    s.own = {legal: b.legal, onMove: b.onMove, movable: ''};
    G = {over: true, dead: false, log: [], me: d.o.me, help: 0, ch: new Chess(), fen0: START, lvl: 0};
    Trainer.b = b;
    Trainer.fix(
      E.map(i => ({fen: this.fen(d, i), u: d.o.U[i], best: d.R[i].best, ply: i, loss: d.loss[i], k: d.K[i]})),
      0
    );
  }
};

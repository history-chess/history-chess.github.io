// Музыка эпох: на страницах кампаний, поединков и эпох играет своё, на остальных — классика.
// Браузеры не дают звуку начаться самому, поэтому музыка вступает после первого нажатия на странице.
const Music = {
  set: 'salon',
  id: '',
  el: null,
  ctx: null,
  hist: [],
  want: () =>
    S.set.mus == null
      ? MUSIC.auto && !(navigator.connection && navigator.connection.saveData) && !navigator.webdriver
      : S.set.mus,
  vol: () => (S.set.vol == null ? MUSIC.volume : S.set.vol) / 100,
  // какой набор звучит на странице: у соперника свой, потом кампания, потом эпоха
  of(k) {
    if (isDuel(k) && k.startsWith('d-')) {
      const d = duOf(k.slice(2));
      return MUSIC.D[d.id] || (d.m ? 'golden' : 'salon');
    }
    const c = (k.startsWith('c-') && campOf(k.slice(2))) || (k && k !== 'campaigns' && Camp.home(k));
    if (c) return c.id === 'phil' ? 'greece' : this.has(c.id) ? c.id : 'salon';
    if (k === 'alfonso') return 'spain';
    if (/^(l|era|old)-(india|china|europe)$/.test(k))
      return {india: 'india', china: 'china', europe: 'spain'}[k.split('-')[1]];
    return k.startsWith('mg-') ? 'golden' : 'salon';
  },
  lib: s => (MUSIC.L.find(x => x[0] === s) || [])[1],
  has(s) {
    return !!(MUSIC.S[s] || this.lib(s));
  },
  // «+rome» — раздел, который посетитель выбрал сам; он играет на всех страницах
  list() {
    const s = this.set;
    return s === '+all'
      ? Object.keys(MUSIC.T)
      : s[0] === '+'
        ? this.lib(s.slice(1))
        : MUSIC.S[s] || this.lib(s) || MUSIC.S.salon;
  },
  page(k) {
    const p = $('#mus-p');
    if (!p.hidden) {
      p.hidden = true;
      $('#mus-btn').setAttribute('aria-expanded', false);
    }
    const e = S.set.era,
      s = e && (e === '+all' || this.lib(e.slice(1))) ? e : this.of(k);
    const go = this.go;
    this.go = false;
    if (s === this.set && !go) return;
    this.set = s;
    if ((go && !this.playing) || (this.playing && !this.list().includes(this.id))) this.play(this.pick());
  },
  // выбор эпохи: '' — по странице
  era(v) {
    if (v) S.set.era = v;
    else delete S.set.era;
    save();
    this.set = '';
    this.set = v || this.of(nav.here || '');
  },
  pick() {
    const L = this.list();
    if (this.set[0] === '+' && L.includes(this.id)) return L[(L.indexOf(this.id) + 1) % L.length];
    const f = L.filter(x => !this.hist.includes(x));
    return (
      (f.length === L.length && this.set !== 'salon' ? L[0] : f.length ? rnd(f) : L.find(x => x !== this.id)) || L[0]
    );
  },
  // звук идёт через регулятор громкости: на айфоне громкость самой записи менять нельзя
  boot() {
    if (this.ctx || this.ctx === false) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      this.ctx = new C();
      this.out = this.ctx.createGain();
      this.out.gain.value = this.vol();
      this.out.connect(this.ctx.destination);
    } catch {
      this.ctx = false;
    }
  },
  play(id) {
    this.boot();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    const old = this.el;
    if (old)
      this.fade(old, 0, 1.6, () => {
        old.pause();
        old.removeAttribute('src');
        old.load();
      });
    const a = new Audio();
    a.preload = 'auto';
    a.src = ROOT + 'music/' + id + '.mp3';
    this.el = a;
    this.id = id;
    // эпоха засчитана, если её слушали хотя бы двадцать секунд
    clearTimeout(this.ht);
    this.ht = setTimeout(() => {
      const l = this.id === id && this.playing && MUSIC.L.find(x => x[1].includes(id));
      if (l) Deeds.put('mus', l[0]);
    }, 2e4);
    this.hist = [...this.hist, id].slice(-Math.max(1, this.list().length - 1));
    if (this.ctx)
      try {
        a.g = this.ctx.createGain();
        a.g.gain.value = 0;
        this.ctx.createMediaElementSource(a).connect(a.g);
        a.g.connect(this.out);
      } catch {
        a.g = null;
      }
    if (!a.g) a.volume = 0;
    a.onended = () => {
      if (this.el === a && this.playing) this.play(this.pick());
    };
    a.onerror = () => {
      if (this.el === a) {
        this.el = null;
        if ((this.bad = (this.bad || 0) + 1) < 3) this.play(this.pick());
        else this.stop();
      }
    };
    this.playing = true;
    const p = a.play();
    if (p)
      p.then(
        () => {
          this.bad = 0;
          this.fade(a, 1, 2.6);
          this.show();
          if ('mediaSession' in navigator)
            try {
              const t = MUSIC.T[id];
              navigator.mediaSession.metadata = new MediaMetadata({
                title: this.nm(id),
                artist: t[2] || MUSIC.BY[t[1]].split(',')[0],
                album: 'History Chess'
              });
              navigator.mediaSession.setActionHandler('pause', () => this.turn(false));
              navigator.mediaSession.setActionHandler('nexttrack', () => this.play(this.pick()));
            } catch {}
        },
        e => {
          if (this.el === a && e.name === 'NotAllowedError') {
            this.playing = false;
            this.el = null;
            this.arm();
            this.show();
          }
        }
      );
  },
  fade(a, to, s, end) {
    if (a.g) {
      const t = this.ctx.currentTime,
        g = a.g.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(to, t + s);
    } else {
      const f = a.volume,
        t0 = Date.now(),
        v = to * this.vol();
      clearInterval(a.tm);
      a.tm = setInterval(() => {
        const k = Math.min(1, (Date.now() - t0) / s / 1e3);
        try {
          a.volume = clamp(f + (v - f) * k, 0, 1);
        } catch {}
        if (k >= 1) clearInterval(a.tm);
      }, 60);
    }
    if (end) setTimeout(end, s * 1e3 + 80);
  },
  stop() {
    this.playing = false;
    const a = this.el;
    this.el = null;
    if (a)
      this.fade(a, 0, 0.5, () => {
        a.pause();
        a.removeAttribute('src');
        a.load();
      });
    this.show();
  },
  turn(on) {
    S.set.mus = on;
    save();
    $$('.mu-t').forEach(e => e.remove());
    if (on) {
      if (!this.playing) this.play(this.pick());
    } else this.stop();
    this.show();
  },
  // ждём первого нажатия
  arm() {
    if (this.armed) return;
    this.armed = true;
    const f = e => {
      if (e.target && e.target.closest && e.target.closest('#mus,.mp-b,.mu-e')) return;
      removeEventListener('click', f, true);
      removeEventListener('keydown', f, true);
      this.armed = false;
      if (!this.want() || this.playing) return;
      const first = S.set.mus == null && !S.set.musT;
      this.play(this.pick());
      if (first) this.toast();
    };
    addEventListener('click', f, true);
    addEventListener('keydown', f, true);
  },
  toast() {
    S.set.musT = 1;
    save();
    const d = document.createElement('div');
    d.className = 'mu-t';
    d.setAttribute('role', 'status');
    d.innerHTML = `<span>${T.mu.on}</span><button type="button">${T.mu.off}</button>`;
    document.body.append(d);
    $('button', d).onclick = () => this.turn(false);
    setTimeout(() => d.remove(), 9000);
  },
  // короткий перебор струн за верное решение
  chime(n) {
    if (!this.playing || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + 0.05,
      N = n > 2 ? [261.6, 392, 523.3, 659.3, 784, 1046.5] : n > 1 ? [392, 523.3, 659.3, 784] : [523.3, 784];
    N.forEach((f, i) => {
      const o = this.ctx.createOscillator(),
        h = this.ctx.createOscillator(),
        g = this.ctx.createGain(),
        s = t + i * 0.085;
      o.type = 'triangle';
      o.frequency.value = f;
      h.type = 'sine';
      h.frequency.value = f * 2;
      g.gain.setValueAtTime(0, s);
      g.gain.linearRampToValueAtTime(0.2, s + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, s + 1.5);
      o.connect(g);
      h.connect(g);
      g.connect(this.out);
      o.start(s);
      h.start(s);
      o.stop(s + 1.6);
      h.stop(s + 1.6);
    });
  },

  nm: id => T.mu.n[id] || MUSIC.T[id][0],
  by: id => MUSIC.BY[MUSIC.T[id][1]],
  show() {
    const b = $('#mus-btn');
    if (!b || !T) return;
    $('#mus').classList.toggle('on', !!this.playing);
    b.setAttribute('aria-label', T.mu.btn);
    b.title = T.mu.btn;
    this.mark();
    const p = $('#mus-p');
    if (p.hidden) return;
    $('#mu-on').checked = !!this.playing;
    $('#mu-now').innerHTML =
      this.playing && this.id ? `<b>${T.mu.now}</b> ${this.nm(this.id)} <small>${this.by(this.id)}</small>` : '';
    $('#mu-next').hidden = !this.playing;
  },
  panel() {
    const M = T.mu;
    $('#mus-p').innerHTML =
      `<label class="mu-r"><span>${M.play}</span><input type="checkbox" role="switch" id="mu-on"></label><label class="mu-v"><span>${M.vol}</span><input type="range" id="mu-v" min="0" max="100" step="5" value="${Math.round(this.vol() * 100)}"></label><p id="mu-now" class="mu-n" aria-live="polite"></p><p>${btn('mu-next', M.other, 'btn-line')}</p><label class="mu-r"><span>${M.auto}</span><input type="checkbox" role="switch" id="mu-a"${S.set.next === false ? '' : ' checked'}></label>
      <p class="mu-all"><a href="#music">${M.all}</a></p>`;
    $('#mu-v').closest('label').insertAdjacentHTML('afterend', this.sel());
    this.selOn($('#mus-p'));
    $('.mu-all a').onclick = () => {
      $('#mus-p').hidden = true;
      $('#mus-btn').setAttribute('aria-expanded', false);
    };
    $('#mu-on').onchange = e => this.turn(e.target.checked);
    $('#mu-v').oninput = e => this.loud(+e.target.value);
    $('#mu-next').onclick = () => this.play(this.pick());
    $('#mu-a').onchange = e => {
      S.set.next = e.target.checked;
      save();
      Flow.stop();
    };
    this.show();
  },
  sel() {
    const M = T.mu,
      v = S.set.era || '';
    return `<label class="mu-e"><span>${M.era}</span><select><option value="">${M.byp}</option><option value="+all"${v === '+all' ? ' selected' : ''}>${M.play1}</option>${MUSIC.L.map(([k]) => `<option value="+${k}"${v === '+' + k ? ' selected' : ''}>${M.g[k][0]}</option>`).join('')}</select></label>`;
  },
  selOn(r) {
    const s = $('.mu-e select', r);
    if (s)
      s.onchange = () => {
        this.era(s.value);
        if (!this.playing) this.turn(true);
        else if (!this.list().includes(this.id)) this.play(this.pick());
        $$('.mu-e select').forEach(x => {
          x.value = S.set.era || '';
        });
      };
  },
  // страница «Музыка»: все мелодии по эпохам
  render(root) {
    const M = T.mu,
      ic =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M8 5.500v13l10.500-6.500z"/><path class="ps" d="M8 6v12M16 6v12"/></svg>';
    root.innerHTML = `<article class="cat musp"><h1>${M.t}</h1><p class="lede">${M.l}</p><div class="mp-top">${this.sel()}<label class="mu-v"><span>${M.vol}</span><input type="range" min="0" max="100" step="5" value="${Math.round(this.vol() * 100)}"></label></div>
      ${MUSIC.L.map(([k, L, go]) => `<section class="mp-s" id="mp-${k}"><div class="mp-h"><h2>${M.g[k][0]}</h2><p>${M.g[k][1]}</p><p><a class="btn btn-line" href="#${go}">${M.go}</a></p></div><ul class="mp-l">${L.map(id => `<li><button type="button" class="mp-b" data-m="${id}" data-e="${k}" aria-pressed="false">${ic}<span><b>${this.nm(id)}</b><small>${this.by(id)}</small></span></button></li>`).join('')}</ul></section>`).join('')}
      <section class="mp-src"><h2>${M.srct}</h2><p>${M.note} ${M.cut}</p><ul>${M.src.map(x => `<li>${x}</li>`).join('')}</ul></section></article>`;
    $$('.mp-h a.btn', root).forEach(a =>
      a.addEventListener('click', () => {
        delete S.set.era;
        S.set.mus = true;
        save();
        this.go = true;
      })
    );
    this.selOn(root);
    const v = $('.mp-top .mu-v input', root);
    v.oninput = () => this.loud(+v.value);
    $('.musp', root).addEventListener('click', e => {
      const b = e.target.closest('.mp-b');
      if (!b) return;
      const id = b.dataset.m;
      $$('.mu-t').forEach(x => x.remove());
      if (this.playing && this.id === id) return this.turn(false);
      S.set.mus = true;
      this.era('+' + b.dataset.e);
      $$('.mu-e select').forEach(x => {
        x.value = S.set.era;
      });
      this.play(id);
    });
    this.mark();
  },
  mark() {
    $$('.mp-b').forEach(b => {
      const on = !!this.playing && this.id === b.dataset.m;
      b.setAttribute('aria-pressed', on);
      b.title = on ? T.mu.off1 : T.mu.on1;
    });
  },
  leave() {},
  loud(v) {
    S.set.vol = v;
    save();
    if (this.ctx) this.out.gain.value = this.vol();
    else if (this.el) this.el.volume = this.vol();
  },
  init() {
    const box = $('#mus'),
      b = $('#mus-btn'),
      p = $('#mus-p'),
      open = on => {
        p.hidden = !on;
        b.setAttribute('aria-expanded', on);
        if (on) this.panel();
      };
    b.onclick = () => open(p.hidden);
    addEventListener('pointerdown', e => {
      if (!p.hidden && !box.contains(e.target)) open(false);
    });
    addEventListener(
      'keydown',
      e => {
        if (e.key === 'Escape' && !p.hidden) {
          e.stopPropagation();
          open(false);
          b.focus();
        }
      },
      true
    );
    document.addEventListener('visibilitychange', () => {
      const a = this.el;
      if (!a) return;
      if (document.hidden) a.pause();
      else if (this.playing) a.play().catch(() => {});
    });
    if (this.want()) this.arm();
  }
};

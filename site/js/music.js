// Музыка эпох: на страницах кампаний, поединков и эпох играет своё, на остальных — классика.
// Браузеры не дают звуку начаться самому, поэтому музыка вступает после первого нажатия на странице.
const Music = {
  set: 'salon',
  id: '',
  el: null,
  no: 0, // номер запуска: всё, что относится к прежним, отменяется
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
  // два проигрывателя по очереди: один стихает, другой вступает; третий — для перебора струн
  boot() {
    if (!this.deck) [this.bell, ...this.deck] = Sound.deck(3);
  },
  play(id) {
    this.boot();
    const old = this.el,
      a = this.deck.find(x => x !== old),
      n = ++this.no,
      live = () => this.no === n,
      url = ROOT + 'music/' + id + '.mp3';
    clearInterval(a.tm);
    this.el = a;
    this.id = id;
    this.playing = true;
    this.hist = [...this.hist, id].slice(-Math.max(1, this.list().length - 1));
    // эпоха засчитана, если её слушали хотя бы двадцать секунд
    clearTimeout(this.ht);
    this.ht = setTimeout(() => {
      const l = live() && this.playing && MUSIC.L.find(x => x[1].includes(id));
      if (l) Deeds.put('mus', l[0]);
    }, 2e4);
    const start = () => {
      a.onended = () => live() && a.ended && this.play(this.pick());
      a.onerror = () => live() && this.fail();
      this.card(id);
      // пока файл грузился, страницу свернули: музыка вступит, когда вернутся
      if (document.hidden) return void this.show();
      a.play().then(
        () => {
          if (!live()) return;
          this.bad = 0;
          if (old) this.fade(old, 0, 1.6, this.free);
          this.fade(a, 1, 2.6);
          this.show();
        },
        e => {
          if (!live() || e.name !== 'NotAllowedError') return;
          // браузер ждёт нажатия; проигрыватели разбудим заново уже в нём
          this.stop();
          this.deck = null;
          this.next = id;
          this.arm();
        }
      );
    };
    if (Sound.fixed) {
      const ready = b => {
        a.raw = b;
        this.pour(a, 0);
        start();
      };
      // запись уже скачана: вступаем прямо во время нажатия
      if (this.got && this.got.id === id) ready(this.got.b);
      else
        fetch(url)
          .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
          .then(b => {
            this.got = {id, b};
            if (live()) ready(b);
          })
          .catch(() => live() && this.fail());
    } else {
      a.k = 0;
      this.level(a);
      a.src = url;
      start();
    }
  },
  // iPhone: громкость записана в самом файле, поэтому на новую громкость он готовится заново и продолжает с того же места
  pour(a, at) {
    URL.revokeObjectURL(a.url);
    a.k = 1;
    this.level(a);
    a.src = a.url = URL.createObjectURL(new Blob([Sound.soften(a.raw, this.vol())], {type: 'audio/mpeg'}));
    if (at) a.addEventListener('loadedmetadata', () => (a.currentTime = at), {once: true});
  },
  level(a) {
    if (Sound.fixed) a.muted = !this.vol();
    else a.volume = clamp(a.k * this.vol(), 0, 1);
  },
  fade(a, to, s, end) {
    clearInterval(a.tm);
    const from = a.k,
      t0 = performance.now(),
      step = () => {
        const k = Sound.fixed ? 1 : Math.min(1, (performance.now() - t0) / s / 1e3);
        a.k = from + (to - from) * k;
        this.level(a);
        if (k < 1) return;
        clearInterval(a.tm);
        if (end) end(a);
      };
    a.tm = setInterval(step, 40);
    step();
  },
  // отпустить запись: память и соединение
  free(a) {
    a.onended = a.onerror = a.raw = null;
    a.pause();
    a.removeAttribute('src');
    a.load();
    URL.revokeObjectURL(a.url);
    a.url = '';
  },
  fail() {
    if ((this.bad = (this.bad || 0) + 1) < 3) this.play(this.pick());
    else this.stop();
  },
  stop() {
    this.playing = false;
    this.no++;
    this.el = null;
    (this.deck || []).forEach(a => this.fade(a, 0, 0.5, this.free));
    this.show();
  },
  // название на экране блокировки
  card(id) {
    if (!('mediaSession' in navigator)) return;
    try {
      const m = navigator.mediaSession,
        t = MUSIC.T[id];
      m.metadata = new MediaMetadata({
        title: this.nm(id),
        artist: t[2] || MUSIC.BY[t[1]].split(',')[0],
        album: 'History Chess'
      });
      m.setActionHandler('pause', () => this.turn(false));
      m.setActionHandler('nexttrack', () => this.play(this.pick()));
    } catch {}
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
      this.play(this.next || this.pick());
      this.next = '';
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
    const b = this.bell,
      vol = this.vol();
    if (!this.playing || !b || !vol) return;
    const N = n > 2 ? [261.6, 392, 523.3, 659.3, 784, 1046.5] : n > 1 ? [392, 523.3, 659.3, 784] : [523.3, 784],
      v = Sound.fixed ? vol : 1,
      key = N.length + '/' + v;
    if (b.key !== key) {
      URL.revokeObjectURL(b.url);
      b.key = key;
      b.src = b.url = Sound.wav(Sound.strum(N, v));
    } else b.currentTime = 0;
    if (!Sound.fixed) b.volume = vol;
    b.play().catch(() => {});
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
    (this.deck || []).forEach(a => this.level(a));
    clearTimeout(this.lt);
    if (Sound.fixed)
      this.lt = setTimeout(() => {
        const a = this.el;
        if (!a || !a.raw || !a.url) return;
        this.pour(a, a.currentTime);
        if (!document.hidden) a.play().catch(() => {});
      }, 250);
  },
  init() {
    Sound.probe();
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
      if (document.hidden) (this.deck || []).forEach(a => a.pause());
      else if (this.playing && this.el.src) this.el.play().catch(() => {});
    });
    if (this.want()) this.arm();
  }
};

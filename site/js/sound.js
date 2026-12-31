// Звук сайта играют обычные проигрыватели <audio>. Раньше музыка шла через Web Audio, и в Safari на iPhone
// она из-за этого потрескивала на любой громкости.
const Sound = {
  RATE: 22050,
  // на iPhone и iPad страница не может менять громкость проигрывателя: число принимается, но через миг возвращается к единице
  fixed: false,
  probe() {
    const a = new Audio();
    a.volume = 0.5;
    setTimeout(() => (this.fixed = a.volume !== 0.5), 80);
  },
  // Проигрыватель, запущенный прямо во время нажатия, потом может начинать и сам. Поэтому все нужные будим сразу, тишиной
  deck(n) {
    const url = this.wav(new Float32Array(256));
    return Array.from({length: n}, () => {
      const a = new Audio(url);
      a.k = 0;
      a.play().catch(() => {});
      return a;
    });
  },
  // отсчёты от -1 до 1 → адрес готового звука
  wav(f) {
    const v = new DataView(new ArrayBuffer(44 + f.length * 2)),
      s = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    s(0, 'RIFF');
    v.setUint32(4, 36 + f.length * 2, true);
    s(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, this.RATE, true);
    v.setUint32(28, this.RATE * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    s(36, 'data');
    v.setUint32(40, f.length * 2, true);
    f.forEach((x, i) => v.setInt16(44 + i * 2, clamp(x, -1, 1) * 32767, true));
    return URL.createObjectURL(new Blob([v], {type: 'audio/wav'}));
  },
  // Сделать MP3 тише без пересжатия: у каждого кадра есть число громкости с шагом 1,5 дБ. Первые 100 кадров (2,6 с) звук нарастает.
  // Понимает то, что лежит в папке music: MPEG-1 Layer III без контрольных сумм
  soften(buf, vol) {
    const d = new Uint8Array(buf.slice(0)),
      BR = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320],
      SR = [44100, 48000, 32000],
      steps = x => Math.round(-4 * Math.log2(Math.max(x, 0.001))),
      down = steps(vol);
    let p = d[0] === 73 && d[1] === 68 && d[2] === 51 ? 10 + ((d[6] << 21) | (d[7] << 14) | (d[8] << 7) | d[9]) : 0,
      n = 0;
    while (p + 36 < d.length) {
      const br = BR[d[p + 2] >> 4],
        sr = SR[(d[p + 2] >> 2) & 3];
      if (d[p] !== 0xff || d[p + 1] !== 0xfb || !br || !sr) {
        p++;
        continue;
      }
      const mono = d[p + 3] >> 6 === 3,
        by = down + (n < 100 ? steps((n + 1) / 100) : 0);
      for (let k = 0; k < (mono ? 2 : 4); k++) {
        const bit = (p + 4) * 8 + (mono ? 39 : 41) + k * 59,
          i = bit >> 3,
          sh = 8 - (bit & 7),
          w = (d[i] << 8) | d[i + 1],
          x = (w & ~(255 << sh)) | (Math.max(0, ((w >> sh) & 255) - by) << sh);
        d[i] = x >> 8;
        d[i + 1] = x & 255;
      }
      n++;
      p += Math.floor((144000 * br) / sr) + ((d[p + 2] >> 1) & 1);
    }
    return d;
  }
};

// Звуки на доске: стук дерева на ход, струны на победу и тихий гудок на ошибку в задании. Все лежат в одном файле, AT — где какой начинается и сколько длится, в секундах
// (делает build/snd/make.py). Музыка идёт через <audio>, а короткие звуки через Web Audio: они успевают за рукой,
// не прерывают чужую музыку на телефоне и молчат, когда звук телефона выключен.
const Fx = {
  AT: {m0: [0.05, 0.18], m1: [0.29, 0.18], m2: [0.53, 0.18], m3: [0.77, 0.18], win: [1.01, 2.7], bad: [3.77, 0.42]},
  on: () => S.set.snd !== false && !window.SNAP,
  // Safari на телефоне готовит звуковое устройство до 0,6 с, и всё это время страница стоит. Поэтому создаём его заранее,
  // пока посетитель ничего не нажимает, а не во время касания
  prep(ms = 1200) {
    if (this.ac || this.pt || !this.on()) return;
    this.pt = setTimeout(() => {
      this.pt = 0;
      if (Date.now() - (this.tap || 0) < 900) return this.prep(900);
      if (document.querySelector('.play .board,.hero .board,.day .board')) this.make();
    }, ms);
  },
  make() {
    try {
      this.ac = this.ac || new (window.AudioContext || window.webkitAudioContext)();
      this.load();
    } catch {}
  },
  // браузер разрешает звук только после касания, поэтому будим его на каждом касании, пока не заработал
  wake() {
    if (!this.on()) return;
    if (!this.ac) return this.prep();
    if (this.ac.state !== 'running') Promise.resolve(this.ac.resume()).catch(() => {});
    this.load();
  },
  load() {
    this.got =
      this.got ||
      fetch(ver('snd/board.mp3'))
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then(b => new Promise((yes, no) => this.ac.decodeAudioData(b, yes, no)))
        .then(b => {
          // Safari оставляет в начале тишину, которую добавляет MP3: первый стук показывает, на сколько всё сдвинуто
          const d = b.getChannelData(0);
          let i = 0;
          while (i < d.length && Math.abs(d[i]) < 0.03) i++;
          this.at0 = i / b.sampleRate - this.AT.m0[0];
          this.buf = b;
        })
        .catch(() => {
          this.got = null;
        });
  },
  // выключатель: в окне с нотой наверху и на экране онлайн-партии
  turn(on) {
    if (on) delete S.set.snd;
    else S.set.snd = false;
    save();
    $$('#mu-s,#ol-sn').forEach(e => (e.checked = on));
    if (!on) return;
    this.make();
    this.wake();
    if (this.got) this.got.then(() => this.play('m0'));
  },
  // k — имя звука, wait — через сколько секунд
  play(k, wait = 0) {
    const C = this.ac,
      a = this.AT[k];
    if (!this.on() || !this.buf || !a || C.state !== 'running') return;
    const s = C.createBufferSource();
    s.buffer = this.buf;
    s.connect(C.destination);
    s.start(C.currentTime + wait, Math.max(0, a[0] + this.at0 - 0.004), a[1] + 0.02);
  },
  // Неверный ход или ответ в задании: тихий гудок вниз. Об одной ошибке доска и текст сообщают порознь, гудок один
  hit: 0,
  wrong() {
    const n = Date.now();
    if (n - this.hit > 4000 || n - (this.oops || 0) < 900) return;
    this.oops = n;
    this.play('bad', 0.16);
  },
  // Ход: p — что стояло до него, q — что стоит после, m — [откуда, куда]. Любой ход звучит одинаково, одним стуком
  move(p, q, m, wait) {
    const [f, t] = m,
      n = p[f],
      x = q[t];
    if (!n || !x || n[0] !== x[0] || q[f] === n || p[t] === x) return;
    this.i = ((this.i | 0) + 1 + ((Math.random() * 2) | 0)) % 4;
    this.play('m' + this.i, wait);
  }
};
for (const e of ['touchend', 'pointerup', 'click', 'keydown'])
  document.addEventListener(
    e,
    x => {
      Fx.tap = Date.now();
      if (x.target.closest && x.target.closest('.play,.day')) Fx.hit = Fx.tap;
      if ((!Fx.buf || Fx.ac.state !== 'running') && document.querySelector('.play .board,.hero .board,.day .board'))
        Fx.wake();
    },
    {capture: true, passive: true}
  );
addEventListener('page', () => Fx.prep(1500));

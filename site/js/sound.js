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
  // перебор струн: ноты N вступают одна за другой и гаснут
  strum(N, vol) {
    const R = this.RATE,
      f = new Float32Array(Math.ceil((N.length * 0.085 + 1.6) * R));
    N.forEach((hz, j) => {
      const at = Math.round(j * 0.085 * R);
      for (let i = 0; i < 1.5 * R; i++) {
        const t = i / R,
          p = (t * hz) % 1,
          e = t < 0.012 ? t / 0.012 : Math.exp(-3.7 * (t - 0.012));
        f[at + i] += 0.14 * vol * e * (4 * Math.abs(p - 0.5) - 1 + Math.sin(4 * Math.PI * p));
      }
    });
    return f;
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

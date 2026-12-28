// Сохранение по личному коду. Из кода в браузере получаются номер записи и ключ шифра (PBKDF2),
// на сервер (build/cloud/worker.js) уходят только номер и зашифрованный текст.
const Cloud = {
  URL: window.CLOUD || 'https://progress.history-chess.workers.dev',
  LS: 'caissa-key',
  AB: '0123456789ABCDEFGHJKMNPQRSTVWXYZ',
  st: '',
  // {c: код, r: номер версии на сервере, h: отпечаток последнего сохранённого, t: когда}
  read() {
    try {
      this.m = JSON.parse(localStorage.getItem(this.LS)) || null;
    } catch {
      this.m = null;
    }
    return this.m;
  },
  write(m) {
    this.m = m;
    try {
      m ? localStorage.setItem(this.LS, JSON.stringify(m)) : localStorage.removeItem(this.LS);
    } catch {}
  },
  can: () => !!(window.crypto && crypto.subtle && window.CompressionStream && window.DecompressionStream),

  // ---- код: одиннадцать случайных знаков и один проверочный ----
  mark(s) {
    return this.AB[[...s].reduce((n, c, i) => n + this.AB.indexOf(c) * (i + 3), 0) % 31];
  },
  make() {
    const s = Array.from(crypto.getRandomValues(new Uint8Array(11)), x => this.AB[x & 31]).join('');
    return s + this.mark(s);
  },
  norm(s) {
    const c = String(s)
      .toUpperCase()
      .replace(/O/g, '0')
      .replace(/[IL]/g, '1')
      .replace(/[^0-9A-Z]/g, '');
    return c.length === 12 && [...c].every(x => this.AB.includes(x)) && this.mark(c.slice(0, 11)) === c[11] ? c : '';
  },
  nice: c => c.match(/.{4}/g).join('-'),
  link(c) {
    return location.origin + (PATHS ? urlOf('profile') : location.pathname) + '#k=' + c;
  },

  // ---- шифр ----
  async key(c) {
    if (this.k && this.k.c === c) return this.k;
    const E = new TextEncoder(),
      b = await crypto.subtle.importKey('raw', E.encode(c), 'PBKDF2', false, ['deriveBits']),
      x = new Uint8Array(
        await crypto.subtle.deriveBits(
          {name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('history-chess/1'), iterations: 150000},
          b,
          384
        )
      );
    return (this.k = {
      c,
      id: Array.from(x.slice(0, 16), v => v.toString(16).padStart(2, '0')).join(''),
      k: await crypto.subtle.importKey('raw', x.slice(16), 'AES-GCM', false, ['encrypt', 'decrypt'])
    });
  },
  pipe: async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer()),
  async seal(k, s) {
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      u = await this.pipe(new TextEncoder().encode(s), new CompressionStream('deflate')),
      e = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, k.k, u)),
      o = new Uint8Array(12 + e.length);
    o.set(iv);
    o.set(e, 12);
    return Prof.b64(o);
  },
  async open(k, d) {
    const u = Uint8Array.from(atob(d.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
      p = await crypto.subtle.decrypt({name: 'AES-GCM', iv: u.slice(0, 12)}, k.k, u.slice(12));
    return JSON.parse(new TextDecoder().decode(await this.pipe(p, new DecompressionStream('deflate'))));
  },
  async call(k, body, end = '') {
    const c = new AbortController(),
      tm = setTimeout(() => c.abort(), 15e3);
    try {
      const r = await fetch(`${this.URL}/p/${k.id}${end}`, {
        method: body == null ? 'GET' : 'POST',
        body,
        signal: c.signal,
        cache: 'no-store',
        keepalive: document.hidden
      });
      return [r.status, await r.json()];
    } finally {
      clearTimeout(tm);
    }
  },

  // ---- обмен ----
  say(s) {
    this.st = s;
    dispatchEvent(new Event('cloud'));
  },
  // чужая версия новее: складываем её со своей
  async take(k, x) {
    const d = await this.open(k, x.d);
    if (!Prof.merge(d)) throw Error('data');
    this.write({...this.m, r: x.r, t: x.t});
    Awards.check(true);
  },
  async sync(pull) {
    if (!this.read() || !this.can() || window.SNAP) return;
    if (this.busy) {
      this.more = pull || this.more === 2 ? 2 : 1;
      return;
    }
    this.busy = true;
    clearTimeout(this.tm);
    this.tm = 0;
    this.say('wait');
    try {
      const k = await this.key(this.m.c);
      if (pull && this.m.r) {
        const [s, x] = await this.call(k);
        if (s === 404) return this.gone();
        if (s !== 200) throw Error(s);
        this.seen = Date.now();
        if (x.r !== this.m.r) await this.take(k, x);
      }
      for (let i = 0; i < 4; i++) {
        const t = JSON.stringify(Prof.data()),
          h = seedOf(t) + '.' + t.length;
        if (this.m.r && this.m.h === h) break;
        const [s, x] = await this.call(k, JSON.stringify({r: this.m.r, d: await this.seal(k, t)}));
        if (s === 200) {
          this.write({...this.m, r: x.r, t: x.t, h});
          break;
        }
        if (s === 404) return this.gone();
        if (s !== 409) throw Error(s);
        await this.take(k, x);
      }
      this.say('ok');
    } catch (e) {
      this.say('off');
    } finally {
      this.busy = false;
      if (this.more) {
        const p = this.more === 2;
        this.more = 0;
        this.soon(p ? 500 : 6e3);
      }
    }
  },
  soon(ms = 6e3) {
    if (!this.m) return;
    clearTimeout(this.tm);
    this.tm = setTimeout(() => this.sync(), ms);
  },
  gone() {
    this.write(null);
    this.say('gone');
  },
  async start() {
    this.write({c: this.make(), r: 0, h: '', t: 0});
    await this.sync();
  },
  // вход по коду: '' — получилось, иначе причина
  async enter(s) {
    const c = this.norm(s);
    if (!c) return 'bad';
    try {
      const k = await this.key(c),
        [st, x] = await this.call(k);
      if (st === 404) return 'bad';
      if (st !== 200) return 'off';
      this.write({c, r: 0, h: '', t: 0});
      await this.take(k, x);
      this.sync();
      return '';
    } catch {
      return 'off';
    }
  },
  async drop() {
    const k = await this.key(this.m.c),
      [s] = await this.call(k, '', '/del');
    if (s !== 200) throw Error(s);
    this.write(null);
    this.say('');
  },

  // ---- рисунок с кодом ----
  async qr(c) {
    if (!window.qrcode) await loadScript('lib/qr.js');
    const q = qrcode(0, 'M');
    q.addData(this.link(c));
    q.make();
    const n = q.getModuleCount(),
      z = 8,
      cv = document.createElement('canvas');
    cv.width = cv.height = (n + 8) * z;
    const g = cv.getContext('2d');
    g.fillStyle = '#FBF6EA';
    g.fillRect(0, 0, cv.width, cv.width);
    g.fillStyle = '#241c16';
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 4) * z, (y + 4) * z, z, z);
    return cv;
  },
  async card(c) {
    const cv = document.createElement('canvas'),
      g = cv.getContext('2d'),
      F = (w, s) => `${w} ${s}px ${getComputedStyle(document.body).getPropertyValue('--display')}`,
      q = await this.qr(c),
      tx = (s, y, f, col) => {
        let z = +/(\d+)px/.exec(f)[1];
        g.font = f;
        while (g.measureText(s).width > 900 && z > 20) g.font = f.replace(/\d+px/, (z -= 2) + 'px');
        g.fillStyle = col;
        g.fillText(s, 540, y);
      };
    cv.width = 1080;
    cv.height = 1240;
    await document.fonts.ready;
    g.fillStyle = '#1E1A16';
    g.fillRect(0, 0, 1080, 1240);
    g.strokeStyle = '#A9874A';
    g.lineWidth = 3;
    g.strokeRect(30, 30, 1020, 1180);
    g.textAlign = 'center';
    tx('History Chess', 130, F(700, 76), '#ECD8A2');
    tx(T.cb.card, 195, F(500, 44), '#BBAF9C');
    g.imageSmoothingEnabled = false;
    g.drawImage(q, 215, 240, 650, 650);
    tx(this.nice(c), 1000, F(700, 84), '#F1E9DB');
    tx('history-chess.github.io', 1130, F(600, 42), '#C9A557');
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  }
};
Cloud.read();
addEventListener('saved', () => Cloud.soon());
addEventListener('online', () => Cloud.sync(true));
addEventListener('storage', e => e.key === Cloud.LS && Cloud.read());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (Cloud.tm) Cloud.sync();
  } else if (Cloud.m && Date.now() - (Cloud.seen || 0) > 3e5) Cloud.sync(true);
});
setTimeout(() => Cloud.sync(true), 2500);

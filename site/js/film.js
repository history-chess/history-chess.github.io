// Мультики кампаний. Герои — те же портреты, что и у соперников: плоский цвет и тёмный контур.
// Каждый кадр — чистая функция времени, поэтому любой момент можно нарисовать отдельно. Файл загружается, когда нажали «Мультик».
// Мир сцены: высота 900, ось x идёт от середины экрана. V — половина видимой ширины: на телефоне около 360, на широком экране до 960.
window.Film = (() => {
  const TAU = Math.PI * 2,
    {sin, cos, abs, min, max, floor, PI, hypot, atan2} = Math;
  const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
    mix = (a, b, k) => a + (b - a) * k,
    ez = x => ((x = cl(x)), x * x * (3 - 2 * x)),
    seg = (t, a, b) => ez((t - a) / (b - a)),
    mod = (a, b) => ((a % b) + b) % b;
  const h1 = n => {
      const x = sin(n * 127.1 + 311.7) * 43758.5453;
      return x - floor(x);
    },
    h2 = (a, b) => h1(a * 57.3 + b * 13.7);
  let g,
    V = 800,
    SH = 1;
  const DK = '#241c16';

  // ---------- кисти ----------
  const lin = (y0, y1, s) => {
    const l = g.createLinearGradient(0, y0, 0, y1);
    s.forEach(([k, c]) => l.addColorStop(k, c));
    return l;
  };
  const sky = (...s) => {
    g.fillStyle = lin(0, 900, s);
    g.fillRect(-V - 60, -60, 2 * V + 120, 1020);
  };
  const glow = (x, y, r, c, a = 1, sy = 1) => {
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    g.scale(1, sy);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, c + 'ff');
    q.addColorStop(0.25, c + '90');
    q.addColorStop(0.6, c + '2c');
    q.addColorStop(1, c + '00');
    g.fillStyle = q;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.restore();
  };
  const disc = (x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  const sun = (x, y, r, core, halo, a = 0.9) => {
    glow(x, y, r * 5.5, halo, a * 0.55);
    glow(x, y, r * 2.4, halo, a);
    disc(x, y, r, core);
  };
  const at = (x, y, s, f, fl = 1, a = 0) => {
    g.save();
    g.translate(x, y);
    if (a) g.rotate(a);
    g.scale(s * fl, s);
    const o = SH;
    SH = fl;
    f();
    SH = o;
    g.restore();
  };
  const P2 = d => new Path2D(d),
    memo = {},
    pa = (k, f) => memo[k] || (memo[k] = f());
  // силуэт с кромкой света: ox, oy — куда сдвинута тень (свет идёт с обратной стороны), в координатах мира
  const rim = (p, dark, col, ox = 4, oy = 2) => {
    g.fillStyle = dark;
    g.fill(p);
    if (!col) return;
    g.save();
    g.clip(p);
    g.fillStyle = col;
    g.fill(p);
    g.translate(ox * SH, oy);
    g.fillStyle = dark;
    g.fill(p);
    g.restore();
  };
  const cap = (p, x, y, X, Y, r, R = r) => {
    const a = atan2(Y - y, X - x);
    p.moveTo(x + cos(a + PI / 2) * r, y + sin(a + PI / 2) * r);
    p.arc(x, y, r, a + PI / 2, a + PI * 1.5);
    p.arc(X, Y, R, a - PI / 2, a + PI / 2);
    p.closePath();
  };
  const el = (p, x, y, r, R = r, a = 0) => {
    p.moveTo(x + r * cos(a), y + r * sin(a));
    p.ellipse(x, y, r, R, a, 0, TAU);
    p.closePath();
  };
  const poly = (p, ...a) => {
    p.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]);
    p.closePath();
  };
  const line = (c, w, ...a) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a[0], a[1]);
    for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]);
    g.stroke();
  };
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  const cam = (k, x = 0, y = 450, dx = 0, dy = 0) => {
    g.translate(x + dx, y + dy);
    g.scale(k, k);
    g.translate(-x, -y);
  };

  // ---------- небо и земля ----------
  const stars = (n, t, yM = 560, sd = 1, c = '#fff6dd') => {
    g.fillStyle = c;
    for (let i = 0; i < n; i++) {
      const x = (h2(i, sd) - 0.5) * 2000,
        y = h2(i, sd + 9) * yM;
      if (abs(x) > V + 20) continue;
      g.globalAlpha = (0.25 + 0.75 * h2(i, sd + 3)) * (0.65 + 0.35 * sin(t * (1 + 2 * h1(i)) + i));
      const r = 0.8 + 1.7 * h2(i, sd + 5) ** 3;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  };
  const cloud = (x, y, w, h, sd, dark, lit, up = -1) => {
    const p = new Path2D(),
      n = 9;
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n - 0.5,
        e = 1 - 4 * k * k;
      el(
        p,
        x + k * w,
        y - e * h * (0.1 + 0.35 * h2(i, sd)),
        (w / n) * (0.75 + 0.6 * h2(i, sd + 1)),
        h * (0.16 + 0.5 * e * (0.45 + 0.55 * h2(i, sd + 2)))
      );
    }
    rim(p, dark, lit, 0, up * 5);
  };
  const ridge = (y, amp, sd, c, sh = 0, f = 1, rm, rw = 3) => {
    const F = x =>
      y -
      amp *
        (0.55 * sin((x + sh) * 0.0031 * f + sd) +
          0.3 * sin((x + sh) * 0.0074 * f + sd * 2.3) +
          0.15 * sin((x + sh) * 0.017 * f + sd * 4.1));
    g.beginPath();
    g.moveTo(-V - 60, 960);
    for (let x = -V - 60; x <= V + 80; x += 20) g.lineTo(x, F(x));
    g.lineTo(V + 80, 960);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (rm) {
      g.save();
      g.clip();
      g.beginPath();
      for (let x = -V - 60; x <= V + 80; x += 20) x === -V - 60 ? g.moveTo(x, F(x)) : g.lineTo(x, F(x));
      g.strokeStyle = rm;
      g.lineWidth = rw * 2;
      g.stroke();
      g.restore();
    }
    return F;
  };
  // острые горы: вершины со снегом или без
  const peaks = (y, H, sd, c, n = 7, snow, sh = 0) => {
    const W = 2000 / n,
      p = new Path2D(),
      q = new Path2D();
    for (let i = -1; i <= n; i++) {
      const x = -1000 + W * (i + 0.5) + (h2(i, sd) - 0.5) * W * 0.5 + sh,
        h = H * (0.55 + 0.6 * h2(i, sd + 1)),
        w = W * (0.75 + 0.4 * h2(i, sd + 2)),
        j = (h2(i, sd + 3) - 0.5) * W * 0.3;
      poly(
        p,
        x - w,
        y,
        x - w * 0.42 + j * 0.4,
        y - h * 0.52,
        x - w * 0.24,
        y - h * 0.6,
        x,
        y - h,
        x + w * 0.2,
        y - h * 0.66,
        x + w * 0.46,
        y - h * 0.44,
        x + w,
        y
      );
      if (snow)
        poly(
          q,
          x,
          y - h,
          x - w * 0.13,
          y - h * 0.8,
          x - w * 0.06,
          y - h * 0.83,
          x - w * 0.02,
          y - h * 0.74,
          x + w * 0.05,
          y - h * 0.82,
          x + w * 0.12,
          y - h * 0.79
        );
    }
    p.rect(-1100, y - 1, 2200, 960 - y);
    g.fillStyle = c;
    g.fill(p);
    if (snow) {
      g.fillStyle = snow;
      g.fill(q);
    }
  };
  const haze = (y, h, c, a = 0.7) => {
    const l = g.createLinearGradient(0, y - h, 0, y + h);
    l.addColorStop(0, c + '00');
    l.addColorStop(0.5, c + 'ff');
    l.addColorStop(1, c + '00');
    g.globalAlpha = a;
    g.fillStyle = l;
    g.fillRect(-V - 60, y - h, 2 * V + 120, 2 * h);
    g.globalAlpha = 1;
  };
  const mist = (y, n, t, c, a = 0.3, sp = 14, sd = 4) => {
    for (let i = 0; i < n; i++) {
      const x = mod(h2(i, sd) * 2200 + t * sp * (0.5 + h2(i, sd + 1)), 2200) - 1100;
      glow(x, y + (h2(i, sd + 2) - 0.5) * 70, 170 + 200 * h2(i, sd + 3), c, a * (0.5 + 0.5 * h2(i, sd + 4)), 0.26);
    }
  };
  // частицы: летят по прямой и возвращаются с другой стороны
  const bits = (n, t, vx, vy, r, c, a = 0.9, sd = 2, wob = 14, y0 = -20, y1 = 920) => {
    g.fillStyle = c;
    const H = y1 - y0;
    for (let i = 0; i < n; i++) {
      const k = 0.5 + h2(i, sd),
        x = mod(h2(i, sd + 1) * 2000 + vx * k * t + wob * sin(t * 1.3 * k + i), 2000) - 1000;
      if (abs(x) > V + 20) continue;
      const y = mod(h2(i, sd + 2) * H + vy * k * t, H) + y0;
      g.globalAlpha = a * (0.35 + 0.65 * h2(i, sd + 3)) * cl((y - y0) / 60) * cl((y1 - y) / 60);
      g.beginPath();
      g.arc(x, y, r * (0.5 + h2(i, sd + 4)), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
  };
  const birds = (n, x, y, t, c = DK, s = 1, sp = 20) => {
    for (let i = 0; i < n; i++) {
      const X = x + t * sp + (i % 2 ? 1 : -1) * floor((i + 1) / 2) * 42 * s + h1(i) * 18,
        Y = y + floor((i + 1) / 2) * 15 * s + 6 * sin(t * 1.7 + i),
        f = sin(t * 7 + i * 1.3) * 7 * s;
      g.strokeStyle = c;
      g.lineWidth = 2.4 * s;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(X - 13 * s, Y - f);
      g.quadraticCurveTo(X - 5 * s, Y - 6 * s - f * 0.2, X, Y);
      g.quadraticCurveTo(X + 5 * s, Y - 6 * s - f * 0.2, X + 13 * s, Y - f);
      g.stroke();
    }
  };
  const flame = (x, y, s, t, sd = 0) => {
    const w = sin(t * 9 + sd) * 1.5 + sin(t * 15 + sd * 2) * 1,
      p = P2(
        `M${x} ${y - 26 * s + w * s}C${x + (9 + w) * s} ${y - 12 * s} ${x + 7 * s} ${y} ${x} ${y}C${x - 7 * s} ${y} ${x - (8 - w) * s} ${y - 11 * s} ${x} ${y - 26 * s + w * s}Z`
      );
    glow(x, y - 10 * s, 120 * s, '#ff9a3c', 0.38 + 0.05 * sin(t * 11 + sd));
    g.fillStyle = lin(y - 26 * s, y, [
      [0, '#ff7a22'],
      [0.5, '#ffc35a'],
      [1, '#fff2c0']
    ]);
    g.fill(p);
  };
  const flag = (x, y, w, h, t, c, o = {}) => {
    const n = 12,
      F = k => sin(k * 5 - t * (o.v || 4.5)) * h * 0.13 * k,
      p = new Path2D();
    p.moveTo(x, y);
    for (let i = 0; i <= n; i++) p.lineTo(x + (w * i) / n, y + F(i / n) + (o.dr || 0) * (i / n) ** 2);
    if (o.cut) p.lineTo(x + w * 0.8, y + h / 2 + F(0.8) + (o.dr || 0) * 0.64);
    for (let i = n; i >= 0; i--)
      p.lineTo(x + (w * i) / n, y + h * (o.tri ? 1 - (i / n) * 0.96 : 1) + F(i / n) + (o.dr || 0) * (i / n) ** 2);
    p.closePath();
    g.fillStyle = c;
    g.fill(p);
    g.save();
    g.clip(p);
    for (let i = 0; i < n; i++) {
      const s = cos((i / n) * 5 - t * (o.v || 4.5));
      g.fillStyle = s > 0 ? `rgba(255,240,210,${s * 0.16})` : `rgba(0,0,0,${-s * 0.24})`;
      g.fillRect(x + (w * i) / n - (w < 0 ? -w / n : 0), y - h, abs(w) / n + 1, 3 * h);
    }
    g.restore();
  };
  const water = (y, c0, c1, t, li, lx = 0, sd = 3) => {
    g.fillStyle = lin(y, 900, [
      [0, c0],
      [1, c1]
    ]);
    g.fillRect(-V - 60, y, 2 * V + 120, 960 - y);
    for (let i = 0; i < 90; i++) {
      const k = h2(i, sd) ** 1.6,
        Y = y + 3 + k * (900 - y),
        w = (10 + 70 * k) * (0.5 + h2(i, sd + 1)),
        o = (h2(i, sd + 2) - 0.5) * 2,
        X = lx + o * (60 + 520 * k) + 8 * sin(t * 1.5 + i);
      g.globalAlpha = (1 - abs(o)) * (0.35 + 0.4 * sin(t * 2 + i * 2.1)) * 0.9;
      if (g.globalAlpha > 0.01) {
        g.fillStyle = li;
        g.fillRect(X - w / 2, Y, w, 1.5 + 2.5 * k);
      }
    }
    g.globalAlpha = 1;
  };

  // ---------- звери ----------
  const leg = (p, x, y, a, b, L1, L2, r1, r2, r3) => {
    const kx = x + sin(a) * L1,
      ky = y + cos(a) * L1,
      fx = kx + sin(a + b) * L2,
      fy = ky + cos(a + b) * L2;
    cap(p, x, y, kx, ky, r1, r2);
    cap(p, kx, ky, fx, fy, r2, r3);
    el(p, fx + 1.5, fy, r3 + 1.4, r3);
  };
  const horse = (ph, k = 1) => {
    const p = P2(
      'M-50-70C-54-86-40-95-26-92-10-88 6-88 20-93 32-100 40-116 50-130L52-139 57-131C64-128 72-118 80-108 82-103 78-98 73-99 66-103 61-106 57-108 55-98 52-86 46-74 42-62 34-58 24-58 8-54-10-54-24-60-34-58-46-60-50-70Z'
    );
    const q = (x, o, fr) => {
      const a = sin(ph + o) * 0.72 * k,
        b = fr ? -max(0, cos(ph + o)) * 1.15 * k : max(0, -cos(ph + o + 0.4)) * 1.05 * k - 0.12;
      leg(p, x, -68, a + (fr ? 0.05 : -0.05), fr ? b : b * -1 + 0.1, 33, 34, fr ? 7 : 9, 4.2, 2.7);
    };
    q(34, 0, 1);
    q(28, 0.55, 1);
    q(-37, 2.5, 0);
    q(-32, 3.1, 0);
    const s = sin(ph) * 5 * k;
    p.moveTo(-48, -86);
    p.bezierCurveTo(-64, -90, -76, -76 + s, -86, -58 + s * 1.6);
    p.bezierCurveTo(-76, -64 + s, -62, -68, -50, -72);
    p.closePath();
    p.moveTo(22, -94);
    p.bezierCurveTo(30, -108, 38, -122, 49, -132);
    p.bezierCurveTo(38, -128, 24, -116, 16, -98);
    p.closePath();
    return p;
  };
  const elephant = ph => {
    const p = P2(
      'M-66-62C-74-112-42-136-6-133 14-133 26-130 38-137 58-143 78-128 80-104 82-84 86-58 82-32 81-20 89-16 96-23L99-16C91-4 71-5 71-27 71-46 67-58 62-70 58-62 52-56 44-54L40-48C10-40-30-40-58-48Z'
    );
    const q = (x, o) => leg(p, x, -58, sin(ph + o) * 0.24, -max(0, cos(ph + o)) * 0.3, 28, 29, 13, 11, 10.5);
    q(-46, 0);
    q(-34, PI);
    q(32, PI * 0.55);
    q(22, PI * 1.55);
    const s = sin(ph * 0.7) * 3;
    cap(p, -66, -100, -74 + s, -70, 2.4, 1.4);
    cap(p, -74 + s, -70, -75 + s, -58, 1.4, 3);
    return p;
  };
  const camel = ph => {
    const p = P2(
      'M-48-68C-53-82-40-91-26-91-18-93-12-114 0-114 12-114 16-94 26-90 36-86 43-82 49-86 57-94 56-110 64-120 68-126 80-126 89-118 93-113 90-107 84-107 78-107 74-107 72-103 70-88 66-72 54-63 40-53 10-53-20-57-34-55-46-57-48-68Z'
    );
    const q = (x, o, fr) =>
      leg(p, x, -62, sin(ph + o) * 0.34, (fr ? -1 : 1) * max(0, cos(ph + o)) * 0.42, 31, 31, fr ? 6 : 8, 3.8, 2.6);
    q(38, 0, 1);
    q(32, PI, 1);
    q(-38, 0.5, 0);
    q(-32, PI + 0.5, 0);
    cap(p, -48, -80, -55, -60 + 3 * sin(ph), 2, 1.4);
    return p;
  };

  // ---------- постройки ----------
  const dome = (p, x, y, r, k = 1.15, tip = 1) => {
    p.moveTo(x - r * 0.92, y);
    p.bezierCurveTo(x - r * 1.25, y - r * 0.62 * k, x - r * 0.42, y - r * 1.12 * k, x, y - r * 1.5 * k);
    p.bezierCurveTo(x + r * 0.42, y - r * 1.12 * k, x + r * 1.25, y - r * 0.62 * k, x + r * 0.92, y);
    p.closePath();
    if (tip) {
      p.rect(x - r * 0.035 - 0.6, y - r * (1.5 * k + 0.42), r * 0.07 + 1.2, r * 0.5);
      el(p, x, y - r * (1.5 * k + 0.2), r * 0.085 + 0.6);
    }
  };
  const arch = (p, x, y, w, h) => {
    p.moveTo(x - w / 2, y);
    p.lineTo(x - w / 2, y - h + w * 0.55);
    p.quadraticCurveTo(x - w * 0.5, y - h + w * 0.12, x, y - h);
    p.quadraticCurveTo(x + w * 0.5, y - h + w * 0.12, x + w / 2, y - h + w * 0.55);
    p.lineTo(x + w / 2, y);
    p.closePath();
  };
  const minaret = (p, x, y, h, w = 16) => {
    p.rect(x - w / 2, y - h, w, h);
    p.rect(x - w * 0.85, y - h * 0.72, w * 1.7, w * 0.35);
    p.rect(x - w * 0.85, y - h, w * 1.7, w * 0.4);
    p.rect(x - w * 0.36, y - h - w * 1.3, w * 0.72, w * 1.4);
    dome(p, x, y - h - w * 1.2, w * 0.46);
  };
  const gable = (p, x, y, w, h, r) => {
    p.rect(x - w / 2, y - h, w, h + 2);
    poly(p, x - w / 2 - 4, y - h, x, y - h - r, x + w / 2 + 4, y - h);
  };
  const roof = (p, x, y, w, h, r) => {
    p.rect(x - w / 2, y - h, w, h + 2);
    poly(p, x - w / 2 - 3, y - h, x - w * 0.36, y - h - r, x + w * 0.36, y - h - r, x + w / 2 + 3, y - h);
  };
  const pagoda = (p, x, y, s, n = 5) => {
    for (let i = 0; i < n; i++) {
      const w = (58 - i * 8) * s,
        Y = y - i * 34 * s;
      p.rect(x - w * 0.62, Y - 24 * s, w * 1.24, 25 * s);
      p.moveTo(x - w * 1.18, Y - 20 * s);
      p.quadraticCurveTo(x - w * 0.7, Y - 24 * s, x - w * 0.55, Y - 37 * s);
      p.lineTo(x + w * 0.55, Y - 37 * s);
      p.quadraticCurveTo(x + w * 0.7, Y - 24 * s, x + w * 1.18, Y - 20 * s);
      p.quadraticCurveTo(x, Y - 26 * s, x - w * 1.18, Y - 20 * s);
      p.closePath();
    }
    p.rect(x - 2 * s, y - (n * 34 + 30) * s, 4 * s, 34 * s);
    el(p, x, y - (n * 34 + 20) * s, 5 * s);
  };
  const tree = (p, x, y, s, sd = 1) => {
    cap(p, x, y, x + 3 * s, y - 50 * s, 5 * s, 3.4 * s);
    for (let i = 0; i < 11; i++) {
      const a = h2(i, sd) * TAU,
        r = h2(i, sd + 1) * 30 * s;
      el(
        p,
        x + 4 * s + cos(a) * r * 1.35,
        y - 74 * s + sin(a) * r * 0.8,
        (15 + 10 * h2(i, sd + 2)) * s,
        (12 + 8 * h2(i, sd + 3)) * s
      );
    }
  };
  const cypress = (p, x, y, h) => {
    p.moveTo(x, y - h);
    p.bezierCurveTo(x + h * 0.13, y - h * 0.6, x + h * 0.12, y - h * 0.2, x + h * 0.05, y - h * 0.06);
    p.lineTo(x + h * 0.02, y);
    p.lineTo(x - h * 0.02, y);
    p.lineTo(x - h * 0.05, y - h * 0.06);
    p.bezierCurveTo(x - h * 0.12, y - h * 0.2, x - h * 0.13, y - h * 0.6, x, y - h);
    p.closePath();
  };
  const palm = (p, x, y, h, t = 0, sd = 1) => {
    const tx = x + h * 0.12 * (h1(sd) > 0.5 ? 1 : -1),
      ty = y - h;
    let px = x,
      py = y;
    for (let i = 1; i <= 6; i++) {
      const k = i / 6,
        X = mix(x, tx, k * k),
        Y = mix(y, ty, k);
      cap(p, px, py, X, Y, h * 0.028, h * 0.024);
      px = X;
      py = Y;
    }
    for (let i = 0; i < 9; i++) {
      const a = -PI / 2 + (i - 4) * 0.44 + 0.04 * sin(t + i),
        L = h * (0.42 + 0.08 * h2(i, sd)),
        ex = tx + cos(a) * L,
        ey = ty + sin(a) * L * 0.7 + L * 0.34 * abs(cos(a));
      p.moveTo(tx, ty);
      p.quadraticCurveTo(tx + cos(a) * L * 0.5, ty + sin(a) * L * 0.75 - h * 0.06, ex, ey);
      p.quadraticCurveTo(tx + cos(a) * L * 0.5, ty + sin(a) * L * 0.5 + h * 0.02, tx, ty + h * 0.02);
      p.closePath();
    }
  };
  const windows = (x, y, w, h, nx, ny, c, sd, on = 0.6, t = 0, ww = 0.4, wh = 0.5) => {
    g.fillStyle = c;
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const k = h2(i * 7 + j, sd);
        if (k > on) continue;
        g.globalAlpha = 0.55 + 0.45 * h2(i + j * 5, sd + 1);
        g.fillRect(x + (w * (i + 0.5 - ww / 2)) / nx, y + (h * (j + 0.5 - wh / 2)) / ny, (w * ww) / nx, (h * wh) / ny);
      }
    g.globalAlpha = 1;
  };

  // ---------- шахматы ----------
  const PC = {
    p: 'M-21 0V-6C-13-9-9-20-8-32L-13-36-8-41C-18-50-13-68 0-68 13-68 18-50 8-41L13-36 8-32C9-20 13-9 21-6V0Z',
    r: 'M-23 0V-7L-16-12-13-52-18-58V-78H-10V-71H-4V-78H4V-71H10V-78H18V-58L13-52 16-12 23-7V0Z',
    n: 'M-23 0V-7L-17-12C-18-30-6-40-4-52-12-48-18-42-24-44-29-47-27-53-22-58L-9-76-10-87-2-81C14-80 22-62 21-42 20-28 15-20 17-12L23-7V0Z',
    b: 'M-22 0V-6L-14-11C-10-24-8-34-8-44L-14-48-8-53C-17-64-10-78-1-87 1-90-4-93 0-97 4-93-1-90 1-87 10-78 17-64 8-53L14-48 8-44C8-34 10-24 14-11L22-6V0Z',
    q: 'M-24 0V-7L-16-12C-12-28-9-42-8-56L-14-60-9-65-19-94-10-83-6-99 0-86 6-99 10-83 19-94 9-65 14-60 8-56C9-42 12-28 16-12L24-7V0Z',
    k: 'M-24 0V-7L-16-12C-12-28-9-42-9-58L-15-62-10-67-17-92C-10-97-5-94-3-94V-100H-9V-107H-3V-114H3V-107H9V-100H3V-94C5-94 10-97 17-92L10-67 15-62 9-58C9-42 12-28 16-12L24-7V0Z'
  };
  const pc = k => pa('pc' + k, () => P2(PC[k]));
  // доска в перспективе; возвращает точку для клетки (u,v), v=0 ближний край
  const board = (x, y, w, dep, sl, o = {}) => {
    const Q = (u, v) => {
      const k = 1 / (1 + (v / 8) * sl),
        X = x + (u / 8 - 0.5) * w * k,
        Y = y - (dep * (1 - k)) / (1 - 1 / (1 + sl));
      return [X, Y, k];
    };
    const L = o.l || '#c9a86c',
      D = o.d || '#6b4a26',
      q = (a, b, c, d, f) => {
        const A = Q(a, b),
          B = Q(c, b),
          C = Q(c, d),
          E = Q(a, d);
        g.fillStyle = f;
        g.beginPath();
        g.moveTo(A[0], A[1]);
        g.lineTo(B[0], B[1]);
        g.lineTo(C[0], C[1]);
        g.lineTo(E[0], E[1]);
        g.closePath();
        g.fill();
      };
    if (o.edge) q(-0.35, -0.35, 8.35, 8.35, o.edge);
    for (let v = 7; v >= 0; v--)
      for (let u = 0; u < 8; u++) q(u - 0.01, v - 0.01, u + 1.01, v + 1.01, (u + v) % 2 ? L : D);
    return Q;
  };

  // ---------- контур и цвет ----------
  const pt = (...f) => {
    const p = new Path2D();
    f.forEach(x => x(p));
    return p;
  };
  const ink = (p, c, w = 4) => {
    if (typeof p === 'string') p = pa(p, () => P2(p));
    g.lineJoin = g.lineCap = 'round';
    if (w) {
      g.strokeStyle = DK;
      g.lineWidth = 2 * w;
      g.stroke(p);
    }
    g.fillStyle = c;
    g.fill(p);
  };
  const ln = (d, w = 4, c = DK) => {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.lineJoin = g.lineCap = 'round';
    g.stroke(typeof d === 'string' ? pa(d, () => P2(d)) : d);
  };
  const box = (x, y, w, h, c, k = 4) =>
      ink(
        pt(p => p.rect(x, y, w, h)),
        c,
        k
      ),
    ball = (x, y, r, c, k = 4) =>
      ink(
        pt(p => el(p, x, y, r)),
        c,
        k
      ),
    oval = (x, y, r, R, c, k = 4) =>
      ink(
        pt(p => el(p, x, y, r, R)),
        c,
        k
      );
  const hill = (y, amp, sd, c, sh = 0, f = 1, k = 0) => {
    ridge(y, amp, sd, c, sh, f);
    if (k) {
      g.strokeStyle = DK;
      g.lineWidth = k;
      g.beginPath();
      for (let x = -V - 60; x <= V + 80; x += 20) {
        const Y =
          y -
          amp *
            (0.55 * sin((x + sh) * 0.0031 * f + sd) +
              0.3 * sin((x + sh) * 0.0074 * f + sd * 2.3) +
              0.15 * sin((x + sh) * 0.017 * f + sd * 4.1));
        x === -V - 60 ? g.moveTo(x, Y) : g.lineTo(x, Y);
      }
      g.stroke();
    }
  };
  const puffs = (x, y, s, c, k = 4) =>
    ink(
      pt(p => {
        el(p, x - 34 * s, y, 22 * s);
        el(p, x - 8 * s, y - 14 * s, 28 * s);
        el(p, x + 24 * s, y - 4 * s, 24 * s);
        el(p, x + 46 * s, y + 4 * s, 15 * s);
        el(p, x, y + 8 * s, 30 * s, 14 * s);
      }),
      c,
      k
    );
  const men = (k, x, y, s, c, a = 0) => at(x, y, s / 90, () => ink(pc(k), c, (90 / s) * (s > 70 ? 4 : 3)), 1, a);
  // доска на столе и фигуры на ней
  const table = (L, o = {}) => {
    const c = o.c || '#8A5A34';
    ink(
      pt(p => poly(p, -V - 80, 690, V + 80, 690, V + 80, 980, -V - 80, 980)),
      c,
      5
    );
    g.fillStyle = 'rgba(0,0,0,.12)';
    g.fillRect(-V - 80, 690, 2 * V + 160, 16);
    const Q = board(0, 884, o.w || 600, 170, 0.62, {l: o.l || '#EBD9B0', d: o.d || '#A87646', edge: DK});
    const A = [...L].sort((a, b) => b[2] - a[2]);
    A.forEach(([k, u, v, w, dy = 0]) => {
      const [X, Y, s] = Q(u + 0.5, v + 0.4);
      g.globalAlpha = 0.28;
      oval(X + 5, Y + 1, 26 * s, 8 * s, DK, 0);
      g.globalAlpha = 1;
      men(k, X, Y - dy, 82 * s, w ? o.wc || '#F6EBD0' : o.bc || '#4A3A33');
    });
    return Q;
  };
  // ход: фигура летит дугой с клетки на клетку между t0 и t0+.6
  const hop = (t, t0, k, u, v, U, W, w) => {
    const z = seg(t, t0, t0 + 0.6);
    return [k, mix(u, U, z), mix(v, W, z), w, sin(PI * z) * 70];
  };
  // ---------- портреты ----------
  // рот: где он у каждого, чтобы герой мог говорить
  const IM = {},
    MOUTH = {
      suli: [60, 69],
      steinitz: [60, 72],
      plato: [60, 71],
      akbar: [60, 71],
      alfonso: [60, 69],
      greco: [60, 71],
      philidor: [60, 69],
      wen: [60, 68],
      tal: [60, 71],
      napoleon: [60, 69],
      alekhine: [60, 69],
      morphy: [60, 69]
    };
  const svgImg = (s, w, h) =>
    new Promise((ok, no) => {
      const i = new Image(),
        u = URL.createObjectURL(new Blob([s], {type: 'image/svg+xml'}));
      i.onload = () => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(i, 0, 0, w, h);
        URL.revokeObjectURL(u);
        ok(c);
      };
      i.onerror = no;
      i.src = u;
    });
  const load = async (id, px) => {
    if (IM[id] && IM[id].px >= px) return;
    let s = await fetch(ROOT + 'img/' + id + '.svg').then(r => r.text());
    const m = /<g clip-path="[^"]*"([^>]*)>([\s\S]*)<\/g>/.exec(s),
      W = (b, x = '') =>
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 123" width="${px}" height="${(px * 123) / 120}"><g${m[1]}>${b}${x}</g></svg>`,
      h = Math.round((px * 123) / 120);
    const shut = m[2].replace(
        /<path d="M(5\d(?:\.\d+)?) (5\d(?:\.\d+)?)v[\d.]+M(6\d(?:\.\d+)?) [\d.]+v[\d.]+"[^>]*\/>/,
        (z, a, y, b) => `<path d="M${a - 3} ${+y + 1}h6M${b - 3} ${+y + 1}h6" stroke-width="2.4" fill="none"/>`
      ),
      M = MOUTH[id] || [60, 69];
    IM[id] = {
      px,
      a: await svgImg(W(m[2]), px, h),
      b: await svgImg(W(shut), px, h),
      c: await svgImg(
        W(m[2], `<ellipse cx="${M[0]}" cy="${M[1]}" rx="4.600" ry="3.600" fill="#6B1F1C" stroke-width="2"/>`),
        px,
        h
      )
    };
  };
  // бюст: (x, y) — середина нижнего края, s — ширина
  const bust = (id, x, y, s, t, o = {}) => {
    const I = IM[id];
    if (!I) return;
    const ph = id.length * 1.7 + (o.ph || 0),
      talk = o.talk && mod(t * 5.5, 2) < 1.05 && sin(t * 2.7) > -0.7,
      i = talk ? I.c : mod(t + ph, 3.6) < 0.14 ? I.b : I.a,
      b = o.still ? 0 : sin(t * 2.1 + ph) * s * 0.008 - (o.talk ? abs(sin(t * 8)) * s * 0.012 : 0),
      q = 1 + (o.still ? 0 : 0.008 * sin(t * 2.1 + ph));
    g.save();
    g.translate(x, y + b);
    if (o.a) g.rotate(o.a);
    if (o.fl) g.scale(-1, 1);
    g.drawImage(i, -s / 2, -s * 1.025 * q, s, s * 1.025 * q);
    g.restore();
  };
  const owl = (x, y, s, t, o) => {
    const i = IM.owl;
    if (!i) return;
    const b = abs(sin(t * 4)) * s * 0.03 * (o || 0);
    g.save();
    g.translate(x, y - b);
    g.rotate(0.05 * sin(t * 3) * (o || 0));
    g.drawImage(mod(t, 3) < 0.13 ? i.b : i.a, -s / 2, -s * 0.94, s, s);
    g.restore();
  };
  const loadOwl = async () => {
    if (IM.owl) return;
    const s = Owl.FACE.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" ')
      .replace(
        /(<svg[^>]*>)/,
        '$1<g stroke="#241c16" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'
      )
      .replace('</svg>', '</g></svg>');
    IM.owl = {
      a: await svgImg(s, 480, 480),
      b: await svgImg(
        s.replace(
          /<g class="oe">[\s\S]*?<\/g>/,
          '<path d="M17 28q5 4 10 0M37 28q5 4 10 0" fill="none" stroke-width="2.4"/>'
        ),
        480,
        480
      )
    };
  };
  // ---------- дома и утварь ----------
  const house = (x, y, w, h, r, c, rc, sd = 1, on = '#F7D98A') => {
    ink(
      pt(p => poly(p, x - w / 2 - 8, y - h, x, y - h - r, x + w / 2 + 8, y - h)),
      rc
    );
    box(x - w / 2, y - h, w, h, c);
    const n = max(1, floor(w / 44)),
      m = max(1, floor(h / 62));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++)
        box(
          x - w / 2 + (w * (i + 0.5)) / n - 9,
          y - h + (h * (j + 0.45)) / m - 13,
          18,
          26,
          h2(i + j * 3, sd) > 0.35 ? on : '#5B6673',
          2.5
        );
  };
  const trunk = (x, y, h, t = 0, sd = 1, c = '#5E8A4A') => {
    ink(
      pt(p => {
        poly(p, x - h * 0.05, y, x - h * 0.03, y - h, x + h * 0.03, y - h, x + h * 0.06, y);
      }),
      '#9A6A3C'
    );
    for (let i = 0; i < 7; i++) {
      const a = -PI * 0.98 + i * PI * 0.16 + 0.03 * sin(t * 1.5 + i),
        L = h * 0.46;
      ink(
        pt(p => {
          p.moveTo(x, y - h);
          p.quadraticCurveTo(
            x + cos(a) * L * 0.6,
            y - h + sin(a) * L * 0.95,
            x + cos(a) * L,
            y - h + sin(a) * L * 0.45 + L * 0.2
          );
          p.quadraticCurveTo(x + cos(a) * L * 0.5, y - h + sin(a) * L * 0.45, x, y - h + h * 0.05);
          p.closePath();
        }),
        c,
        3
      );
    }
  };
  const smoke = (x, y, t, n = 6, vx = -60, c = '#D9D3C7', s = 1) => {
    for (let i = n - 1; i >= 0; i--) {
      const k = mod(t * 0.5 + i / n, 1);
      g.globalAlpha = 1 - k;
      ball(x + vx * k * 2.2, y - k * 110 * s, (12 + 30 * k) * s, c, 3);
    }
    g.globalAlpha = 1;
  };
  const wheel = (x, y, r, a, c = '#7A5230') => {
    ball(x, y, r, c, 4);
    ball(x, y, r * 0.7, '#EAD9B4', 2.5);
    for (let i = 0; i < 4; i++)
      ln(
        pt(p => {
          p.moveTo(x + cos(a + (i * PI) / 4) * r * 0.7, y + sin(a + (i * PI) / 4) * r * 0.7);
          p.lineTo(x - cos(a + (i * PI) / 4) * r * 0.7, y - sin(a + (i * PI) / 4) * r * 0.7);
        }),
        3
      );
    ball(x, y, r * 0.17, DK, 0);
  };
  const snow = t => bits(110, t, 14, 70, 4, '#FFFFFF', 0.95, 3, 16);
  const wave = (y, c, t, sp, A = 10, L = 90, k = 5) => {
    const p = new Path2D();
    p.moveTo(-V - 120, 980);
    const o = mod(t * sp, L);
    for (let x = -V - 120 - L + o; x <= V + 140; x += L) {
      p.lineTo(x, y);
      p.quadraticCurveTo(x + L * 0.5, y - A * 2.4, x + L, y);
    }
    p.lineTo(V + 140, 980);
    p.closePath();
    ink(p, c, k);
  };
  const lead = (t, a, b, x0, x1) => mix(x0, x1, cl((t - a) / (b - a)));
  // ---------- сцены: a — место, b — разговор за доской ----------
  const st = (ids, a, b, o = {}) => ({ids, a, b, ...o});
  const talk = (t, id, o = {}) => {
    bust(id, o.x || 0, 704 + (o.y || 0), o.s || 520, t, {talk: t > 0.5 && t < 4.6, ...o.h});
    (o.by || []).forEach(([i, x, s, q]) =>
      bust(i, (x < 0 ? -1 : 1) * min(V - 70, abs(x)), 702, s || 300, t, {ph: x, ...q})
    );
  };
  const OLDM = [
    ['k', 4, 7, 0],
    ['q', 3, 7, 0],
    ['r', 0, 7, 0],
    ['r', 7, 7, 0],
    ['p', 2, 6, 0],
    ['p', 5, 6, 0],
    ['n', 2, 5, 0],
    ['k', 4, 0, 1],
    ['q', 3, 0, 1],
    ['r', 0, 0, 1],
    ['r', 7, 0, 1],
    ['p', 1, 1, 1],
    ['p', 5, 1, 1],
    ['b', 5, 3, 1]
  ];
  const el2 = (x, y, a, b) => {
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, TAU);
    g.fill();
  };
  const SC = {
    india: st(
      ['harsha'],
      t => {
        sky([0, '#F6C66B'], [1, '#F6C66B']);
        disc(180, 300, 120, '#FBE6A8');
        for (const [x, r] of [
          [-420, 60],
          [-250, 84],
          [-80, 60]
        ]) {
          // храмы гуптского времени: крутая башня-шикхара, круглый камень и навершие
          g.fillStyle = '#E0995A';
          const h = r * 3.3,
            p = new Path2D();
          p.moveTo(x - r, 690);
          p.lineTo(x - r, 540);
          p.bezierCurveTo(x - r, 540 - h * 0.55, x - r * 0.5, 540 - h * 0.85, x - r * 0.3, 540 - h);
          p.lineTo(x + r * 0.3, 540 - h);
          p.bezierCurveTo(x + r * 0.5, 540 - h * 0.85, x + r, 540 - h * 0.55, x + r, 540);
          p.lineTo(x + r, 690);
          p.closePath();
          g.fill(p);
          el2(x, 534 - h, r * 0.44, r * 0.13);
          el2(x, 516 - h - r * 0.08, r * 0.12, r * 0.2);
          g.strokeStyle = '#D08748';
          g.lineWidth = 3;
          for (const k of [0.2, 0.45, 0.7]) {
            const w = r * (1 - k * k * 0.75);
            g.beginPath();
            g.moveTo(x - w, 540 - h * k);
            g.lineTo(x + w, 540 - h * k);
            g.stroke();
          }
          rect(x - r * 0.26, 610, r * 0.52, 90, '#C98247');
        }
        rect(-520, 610, 540, 90, '#E0995A');
        hill(640, 26, 2, '#C98247');
        trunk(-V + 70, 700, 300, t, 1);
        trunk(V - 60, 690, 240, t, 4);
        hill(730, 14, 5, '#B06C38', 0, 1, 5);
        const X = lead(t, 0, 5, -330, 150);
        at(X - 330, 800, 1.55, () => {
          ink(horse(t * 9), '#8E5A34', 3);
          disc(68, -116, 2.4, DK);
          ln('M44 -112L58 -108M-8 -92L20 -92', 3);
        });
        live('n', X - 322, 668, 112, '#F1DDB0', t, {leg: 0, a: 0.08 * sin(t * 9)});
        at(X, 810, 2.15, () => {
          ink(elephant(t * 4.2), '#9AA0A6', 2.8);
          disc(56, -116, 3, DK);
          ln('M20 -126C4 -118 6 -84 24 -80 34 -90 34 -112 30 -122', 2.6);
          ink('M58 -84C66 -78 78 -78 86 -86 78 -70 62 -70 54 -76Z', '#F6EBD0', 2);
          ink(
            pt(p => p.rect(-42, -140, 62, 34)),
            '#B0322A',
            2.6
          );
          ln('M-42 -114H20', 3, '#E2B64A');
          ink(
            pt(p => p.rect(-34, -164, 46, 26)),
            '#C9942F',
            2.6
          );
        });
        bust('harsha', X - 24, 470, 170, t);
        for (let i = 0; i < 4; i++)
          men('p', X + 250 + i * 74, 820 - abs(sin(t * 6 + i * 0.9)) * 22, 96, '#F1DDB0', 0.06 * sin(t * 6 + i));
      },
      t => {
        sky([0, '#F2B95E'], [1, '#F2B95E']);
        for (const x of [-430, 0, 430]) {
          g.fillStyle = '#FBE3A4';
          g.beginPath();
          arch(g, x, 700, 300, 560);
          g.fill();
        }
        for (const x of [-215, 215]) box(x - 24, 120, 48, 600, '#D08748', 5);
        talk(t, 'harsha');
        table([hop(t, 1.4, 'n', 6, 0, 5, 2, 1), ...OLDM], {l: '#EBCB8C', d: '#C98A4B', c: '#9C5A2C', bc: '#7A2F2A'});
      }
    ),
    baghdad: st(
      ['suli', 'khayyam', 'adli'],
      t => {
        sky([0, '#27406B'], [1, '#8A6C8E']);
        stars(90, t, 520, 3);
        disc(210, 210, 62, '#F6E9BF');
        disc(236, 196, 54, '#33497A');
        g.fillStyle = '#4A4A78';
        const p = pa('bgd', () =>
          pt(p => {
            p.rect(-300, 520, 620, 200);
            dome(p, -160, 522, 70);
            dome(p, 40, 522, 104);
            dome(p, 230, 522, 60);
            minaret(p, -270, 600, 250, 18);
            minaret(p, 150, 600, 300, 20);
          })
        );
        g.fill(p);
        windows(-290, 560, 600, 90, 14, 2, '#F7D98A', 4, 0.5, t, 0.3, 0.4);
        hill(690, 40, 1.2, '#C79A5E');
        hill(770, 34, 3.4, '#B07F45', 0, 1, 5);
        const X = lead(t, 0, 5, 420, 20);
        [
          ['suli', 0, '#C89B62'],
          ['khayyam', 250, '#B98A52'],
          ['adli', 500, '#D0A66E']
        ].forEach(([id, d, c], i) => {
          const x = X + d,
            y = 818 + i * 3;
          at(
            x,
            y,
            1.75,
            () => {
              ink(camel(t * 4 + i), c, 3);
              disc(80, -117, 2.4, DK);
              if (i === 1) {
                ink(
                  pt(p => p.rect(-20, -104, 38, 30)),
                  '#7A4A2A',
                  2.6
                );
                for (let k = 0; k < 4; k++) rect(-16 + k * 8, -100 + (k % 2) * 8, 8, 8, '#EBD9B0');
              } else
                ink(
                  pt(p => p.rect(-22, -96, 40, 22)),
                  i ? '#2E6B6B' : '#B0322A',
                  2.6
                );
            },
            -1
          );
          bust(id, x + 2, y - (i === 1 ? 178 : 164), 130, t, {ph: i});
        });
      },
      t => {
        sky([0, '#2F4A6E'], [1, '#2F4A6E']);
        for (const x of [-420, 0, 420]) {
          g.fillStyle = '#F2D79A';
          g.beginPath();
          arch(g, x, 700, 280, 540);
          g.fill();
          g.fillStyle = '#E4C27C';
          g.beginPath();
          arch(g, x, 700, 220, 470);
          g.fill();
        }
        const w = 0.5 + 0.5 * sin(t * 5);
        glow(-330, 250, 150, '#ffd27a', 0.4 + 0.1 * w);
        ink('M-346 230h32l10 30-26 30-26-30Z', '#D9A441');
        ln('M-330 0V230', 4);
        talk(t, 'suli', {
          by: [
            ['adli', -430, 300],
            ['khayyam', 430, 310]
          ]
        });
        table([hop(t, 1.4, 'r', 7, 0, 7, 4, 1), ...OLDM.filter(x => x[1] !== 7 || x[2])], {
          l: '#E9D3A2',
          d: '#6E8F86',
          c: '#7A4A2A',
          bc: '#3E2A44'
        });
      }
    ),
    china: st(
      ['wen', 'suntzu'],
      t => {
        sky([0, '#CFE0D6'], [1, '#EFE3C2']);
        disc(-190, 230, 74, '#E4694A');
        g.fillStyle = '#A9C4B8';
        peaks(600, 360, 3, '#A9C4B8', 7);
        peaks(640, 240, 8, '#86AB9C', 9);
        const pg = pt(p => pagoda(p, 250, 640, 1.7, 4));
        ink(pg, '#B0432F', 4);
        hill(700, 16, 4, '#6E9A62', 0, 1, 5);
        ink(
          pt(p => {
            p.moveTo(-V - 80, 770);
            for (let x = -V - 80; x <= V + 80; x += 30) p.lineTo(x, 770 + 6 * sin(x * 0.02 + t * 2));
            p.lineTo(V + 80, 846);
            p.lineTo(-V - 80, 846);
            p.closePath();
          }),
          '#7FB3BE',
          4
        );
        rect(-V - 80, 848, 2 * V + 160, 80, '#8FB377');
        ln(`M${-V - 80} 848H${V + 80}`, 5);
        // пушка, солдат, дворец
        const f = t > 1.9 && t < 2.15 ? 1 : 0,
          k = cl((t - 1.95) / 1.5),
          R = -280 - f * 14;
        ink(
          pt(p => poly(p, R - 60, 812, R - 46, 768, R + 92, 714, R + 104, 748, R - 10, 826)),
          '#6B6F76',
          5
        );
        wheel(R - 6, 826, 40, 0);
        if (t > 1.95 && k < 1) ball(mix(-180, 250, k), mix(720, 560, k) - sin(PI * k) * 300, 20, DK, 2);
        if (f || (t > 1.9 && t < 2.5))
          puffs(-150, 712, 1.1 * cl((t - 1.85) * 6) * (1 - cl((t - 2.2) * 3)) + 0.01, '#F3EDE0', 4);
        const dk = t > 1.9 && t < 3.6 ? 1 : 0;
        bust('suntzu', 0, 834 + dk * 52 * ez((t - 1.9) * 6) * (1 - ez((t - 3.1) * 3)), 190, t);
        box(-110, 826, 220, 60, '#A5763F', 5);
        if (k >= 1) {
          const z = cl((t - 3.45) * 2.4);
          g.globalAlpha = 1 - z * 0.9;
          puffs(250, 560, 0.5 + 1.6 * z, '#F2C15A');
          g.globalAlpha = 1;
        }
      },
      t => {
        sky([0, '#A8432F'], [1, '#A8432F']);
        for (const x of [-500, -250, 0, 250, 500]) box(x - 115, 90, 230, 470, '#E9D7A8', 5);
        for (const x of [-500, -250, 0, 250, 500]) {
          ln(`M${x - 57} 90V560M${x + 57} 90V560M${x - 115} 250H${x + 115}M${x - 115} 400H${x + 115}`, 3, '#8A5A34');
        }
        rect(-V - 80, 560, 2 * V + 160, 160, '#7E2F22');
        talk(t, 'wen', {by: [['suntzu', 430, 310]]});
        ink(
          pt(p => poly(p, -V - 80, 690, V + 80, 690, V + 80, 980, -V - 80, 980)),
          '#7A4A2A',
          5
        );
        ink(
          pt(p => poly(p, -250, 712, 250, 712, 322, 890, -322, 890)),
          '#EBD3A0',
          5
        );
        for (let i = 0; i < 9; i++) ln(`M${-226 + i * 56.5} 724L${-292 + i * 73} 880`, 2.5, '#7A4A2A');
        for (let j = 0; j < 5; j++) {
          const y = 724 + j * j * 4 + j * 23;
          ln(`M${-226 - j * 16.5} ${y}H${226 + j * 16.5}`, 2.5, '#7A4A2A');
        }
        const z = seg(t, 1.4, 2);
        [
          ['帥', 0, 874, 1],
          ['仕', -73, 874, 1],
          ['車', -292, 874, 1],
          ['兵', 146, 800, 1],
          ['炮', mix(-200, -52, z), mix(850, 772, z) - sin(PI * z) * 60, 1],
          ['將', 0, 730, 0],
          ['馬', 113, 734, 0],
          ['卒', -130, 762, 0]
        ].forEach(([c, x, y, r]) => {
          const s = 0.7 + (y - 720) / 420;
          at(x, y, s, () => {
            oval(0, 7, 33, 24, '#B98A52', 4);
            oval(0, 0, 33, 24, '#F6E7C0', 3.5);
            g.fillStyle = r ? '#B0322A' : DK;
            g.font = '700 30px serif';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillText(c, 0, 1);
          });
        });
      }
    ),
    spain: st(
      ['alfonso'],
      t => {
        sky([0, '#E9B77A'], [1, '#F3DDB0']);
        disc(-210, 250, 84, '#F9EBC4');
        hill(560, 60, 2.2, '#D49B5E');
        // замок
        const C = '#C9A877';
        box(-60, 330, 330, 330, C, 5);
        for (const [x, w, h] of [
          [-110, 110, 430],
          [220, 110, 400],
          [60, 120, 520]
        ]) {
          box(x, 660 - h, w, h, C, 5);
          for (let i = 0; i < 3; i++) box(x + 4 + (i * (w - 28)) / 2, 660 - h - 24, 20, 26, C, 4);
          box(x + w / 2 - 9, 700 - h, 18, 44, '#5A3E2A', 3);
        }
        ink(
          pt(p => arch(p, 120, 660, 90, 130)),
          '#5A3E2A',
          4
        );
        [
          [-55, 206],
          [120, 116],
          [275, 236]
        ].forEach(([x, y], i) => {
          ln(`M${x} ${y}V${y - 92}`, 6);
          flag(x, y - 92, 74, 44, t + i, i % 2 ? '#C9942F' : '#B0322A', {cut: 1});
        });
        hill(660, 22, 5, '#7F9A56', 0, 1, 5);
        // книга
        const X = 0,
          Y = 880;
        ink(
          pt(p => poly(p, X - 330, Y - 160, X + 330, Y - 160, X + 350, Y + 10, X - 350, Y + 10)),
          '#7A2F2A',
          5
        );
        const pg = (a, b) =>
          ink(
            pt(p => {
              p.moveTo(X, Y - 150);
              p.quadraticCurveTo(X + a * 0.5, Y - 196, X + a, Y - 168);
              p.lineTo(X + b, Y - 6);
              p.quadraticCurveTo(X + b * 0.5, Y - 34, X, Y + 4);
              p.closePath();
            }),
            '#F4E7C8',
            4
          );
        pg(-310, -326);
        pg(310, 326);
        for (let i = 0; i < 5; i++)
          ln(
            `M${-270 - i * 3} ${Y - 150 + i * 26}Q${-160} ${Y - 172 + i * 26} ${-60} ${Y - 150 + i * 26}`,
            4,
            i ? '#9A8466' : '#B0322A'
          );
        g.save();
        g.transform(1, 0.02, -0.05, 0.78, 60, Y - 172);
        for (let i = 0; i < 64; i++)
          rect((i % 8) * 25, floor(i / 8) * 20, 25, 20, (i + floor(i / 8)) % 2 ? '#8A5A34' : '#EBD9B0');
        g.strokeStyle = '#B0322A';
        g.lineWidth = 5;
        g.strokeRect(0, 0, 200, 160);
        g.restore();
        for (const k of [1.2, 2.4]) {
          const z = (t - k) / 0.8;
          if (z > 0 && z < 1) {
            const a = cos(z * PI) * 310;
            ink(
              pt(p => {
                p.moveTo(0, Y - 150);
                p.quadraticCurveTo(a * 0.5, Y - 196 - sin(z * PI) * 90, a, Y - 168 - sin(z * PI) * 120);
                p.lineTo(a * 1.05, Y - 6 - sin(z * PI) * 90);
                p.quadraticCurveTo(a * 0.5, Y - 34 - sin(z * PI) * 40, 0, Y + 4);
                p.closePath();
              }),
              '#F9EFD6',
              4
            );
          }
        }
      },
      t => {
        sky([0, '#7C4A5E'], [1, '#7C4A5E']);
        for (let i = -3; i <= 3; i++)
          for (let j = 0; j < 3; j++) {
            const x = i * 210 + (j % 2) * 105,
              y = 130 + j * 190;
            (i + j) % 2
              ? ink(`M${x - 26} ${y + 30}v-60h12v14h8v-14h12v14h8v-14h12v60z`, '#E2B64A', 3)
              : ink(`M${x} ${y - 32}l26 14v26q0 22-26 32q-26-10-26-32v-26z`, '#F1E4CB', 3);
          }
        talk(t, 'alfonso');
        table([hop(t, 1.4, 'n', 2, 1, 1, 3, 1), ...OLDM], {l: '#F0DDB4', d: '#A9582F', c: '#8A5A34', bc: '#7A2F2A'});
      }
    ),
    renaissance: st(
      ['greco', 'lucena', 'machiavelli'],
      t => {
        sky([0, '#8FC0CF'], [1, '#EFE0B8']);
        hill(560, 50, 1.4, '#A9BE82');
        for (let i = 0; i < 5; i++) {
          const x = -300 + i * 150,
            p = pt(p => cypress(p, x, 600, 190 + 40 * h1(i)));
          ink(p, '#5C7F4E', 3);
        }
        for (const x of [-560, -190, 190, 560]) box(x - 24, 60, 48, 660, '#E7D3A8', 5);
        box(-V - 80, 20, 2 * V + 160, 56, '#D8BC86', 5);
        bust('lucena', -min(V - 90, 430), 720, 280, t);
        bust('machiavelli', min(V - 90, 430), 720, 280, t, {ph: 1});
        const Q = table(
          [
            ['k', 4, 7, 0],
            ['r', 0, 7, 0],
            ['p', 2, 6, 0],
            ['p', 6, 6, 0],
            ['k', 4, 0, 1],
            ['p', 5, 1, 1],
            ['p', 3, 1, 1]
          ],
          {l: '#F0E2BE', d: '#7E9C6A', c: '#8A5A34'}
        );
        // маленький ферзь растёт и летит через доску
        const k = ez((t - 1) / 1.1),
          w = t < 2.3 ? 0 : cl((t - 2.3) / 1.5),
          P = [
            [3, 0],
            [3, 5],
            [7, 1],
            [0, 4],
            [4, 4]
          ],
          s = w * 4,
          i = min(3, floor(s)),
          z = ez(s - i),
          A = P[i],
          B = P[i + 1],
          [X, Y] = Q(mix(A[0], B[0], z) + 0.5, mix(A[1], B[1], z) + 0.4);
        if (k > 0.5 && t < 2.5) {
          g.globalAlpha = 0.8 * (1 - abs(k - 0.8) * 2);
          for (let a = 0; a < 8; a++)
            ln(
              pt(p => {
                const r = 130 + 60 * k;
                p.moveTo(X + cos((a * PI) / 4) * r * 0.7, Y - 90 + sin((a * PI) / 4) * r * 0.7);
                p.lineTo(X + cos((a * PI) / 4) * r, Y - 90 + sin((a * PI) / 4) * r);
              }),
              6,
              '#E2B64A'
            );
          g.globalAlpha = 1;
        }
        men(
          'q',
          X,
          Y - sin(PI * z) * 26 * (w > 0 && w < 1 ? 1 : 0),
          (56 + 150 * k) * (1 - 0.35 * cl(w * 3)),
          '#E2B64A',
          0.1 * sin(t * 9) * (w > 0 && w < 1 ? 1 : 0)
        );
      },
      t => {
        sky([0, '#6C8C5E'], [1, '#6C8C5E']);
        for (const x of [-440, 440]) box(x - 140, 110, 280, 360, '#BFE0E6', 6);
        box(-250, 90, 500, 430, '#E9D9B2', 6);
        for (let i = 0; i < 3; i++) ln(`M-220 ${200 + i * 120}H220`, 10, '#8A5A34');
        for (let i = 0; i < 21; i++)
          box(
            -214 + (i % 7) * 62,
            200 + floor(i / 7) * 120 - 62 - h1(i) * 22,
            30 + 12 * h1(i + 3),
            62 + h1(i) * 22,
            ['#B0322A', '#2E5E86', '#C9942F', '#4F7A4A'][i % 4],
            3
          );
        talk(t, 'greco', {by: [['lucena', 430, 300]]});
        // тетрадь в руке
        at(
          -min(V - 120, 250),
          560 + 6 * sin(t * 3),
          1,
          () => {
            ink('M-70 -60L50 -84L74 40L-46 64Z', '#B0322A', 5);
            ink('M-54 -54L52 -76L70 30L-36 52Z', '#F4E7C8', 3);
            for (let i = 0; i < 16; i++)
              if ((i + floor(i / 4)) % 2) rect(-28 + (i % 4) * 18, -46 + floor(i / 4) * 18, 18, 18, '#8A5A34');
          },
          1,
          0.12 * sin(t * 2.4)
        );
        table([hop(t, 1.8, 'q', 3, 0, 7, 4, 1), ...OLDM.filter(x => x[0] !== 'q' || !x[3])], {
          l: '#F0E2BE',
          d: '#8A6B9C',
          c: '#7A4A2A'
        });
      }
    ),
    enlight: st(
      ['napoleon', 'franklin', 'philidor'],
      t => {
        sky([0, '#9CCBE0'], [1, '#F6E3BC']);
        puffs(-240 + t * 6, 190, 1.7, '#FFFFFF', 0);
        puffs(300 + t * 5, 300, 1.3, '#FFFFFF', 0);
        const B = (x, y, s, c1, c2, id, d) => {
          y += 10 * sin(t * 1.3 + d);
          at(x, y, s, () => {
            ln('M-56 60L-26 136M56 60L26 136M0 74V136', 3);
            ink(
              pt(p => {
                p.moveTo(-20, 92);
                p.bezierCurveTo(-150, 20, -120, -130, 0, -130);
                p.bezierCurveTo(120, -130, 150, 20, 20, 92);
                p.closePath();
              }),
              c1,
              5
            );
            ink(
              pt(p => {
                p.moveTo(-9, 92);
                p.bezierCurveTo(-60, 20, -50, -122, 0, -130);
                p.bezierCurveTo(50, -122, 60, 20, 9, 92);
                p.closePath();
              }),
              c2,
              3
            );
            ln('M-104 -20Q0 20 104 -20', 9, '#E2B64A');
          });
          bust(id, x, y + 178 * s, 96 * s, t, {ph: d});
          at(x, y, s, () => {
            box(-36, 158, 72, 44, '#A5763F', 4);
            ln('M-36 172H36M-36 186H36', 2.5);
          });
        };
        B(lead(t, 0, 5, -190, -90), 330, 1.35, '#2E5E86', '#F1E4CB', 'philidor', 0);
        B(lead(t, 0, 5, 270, 210), 250, 0.8, '#B0322A', '#F1E4CB', 'franklin', 2);
        hill(700, 0, 1, '#8E93A0');
        for (let i = 0; i < 9; i++) {
          const x = -880 + i * 220;
          house(x, 760, 170, 150 + 40 * h1(i), 60, '#D9C7A6', '#6C7484', i);
        }
        for (let i = 0; i < 9; i++) {
          const x = -770 + i * 220,
            h = 110 + 50 * h1(i + 4);
          house(x, 920, 200, h, 64, '#EAD9B8', '#54607A', i + 9);
          box(x + 34, 920 - h - 70, 24, 50, '#A5563F', 4);
          if (i % 3 === 1) smoke(x + 46, 920 - h - 74, t + i, 4, 20, '#EFEAE0', 0.7);
        }
      },
      t => {
        sky([0, '#8A3B34'], [1, '#8A3B34']);
        for (const x of [-430, 430]) {
          box(x - 130, 80, 260, 430, '#E2B64A', 6);
          box(x - 112, 98, 224, 394, '#B9D3D6', 4);
          ln(`M${x - 70} 440L${x + 30} 130M${x - 20} 470L${x + 80} 170`, 7, '#D8E8E8');
        }
        ln('M0 0V96', 5);
        ink('M-90 120Q0 180 90 120L70 100H-70Z', '#E2B64A', 4);
        for (const x of [-74, -25, 25, 74]) flame(x, 104, 0.8, t, x);
        talk(t, 'napoleon', {
          by: [
            ['philidor', -430, 300],
            ['franklin', 430, 300]
          ]
        });
        table(
          [hop(t, 1.4, 'k', 4, 0, 6, 0, 1), ...OLDM.filter(x => !((x[0] === 'k' && x[3]) || (x[1] === 7 && !x[2])))],
          {l: '#F0E2BE', d: '#5D7F92', c: '#6B3B24'}
        );
      }
    ),
    romantic: st(
      ['morphy', 'staunton', 'anderssen'],
      t => {
        sky([0, '#A9D0DA'], [1, '#F4E6C4']);
        disc(-160, 220, 70, '#FBEFC9');
        birds(5, 80, 240, t, DK, 1.1, 14);
        wave(560, '#7FB2C4', t, -16, 8, 120, 4);
        const X = lead(t, 0, 5, -260, 40),
          Y = 596 + 8 * sin(t * 1.6);
        g.save();
        g.translate(X, Y);
        g.rotate(0.025 * sin(t * 1.6 + 1));
        g.scale(1.25, 1.25);
        smoke(26, -206, t, 6, -70, '#8C8880', 1.1);
        ln('M-150 -60V-290M150 -60V-270', 7);
        ink('M-150 -280Q-60 -230 -150 -110Z', '#F6EBD0', 4);
        ink('M150 -262Q70 -200 150 -110Z', '#F6EBD0', 4);
        box(2, -200, 48, 140, '#B0322A', 5);
        box(2, -206, 48, 24, DK, 2);
        ln('M150 -270L230 -30M-150 -290L-214 -46', 3);
        bust('morphy', -70, -52, 126, t);
        ink('M-220 -60H236L196 60H-180Z', '#4B3A33', 5);
        ln('M-214 -36H226', 6, '#E2B64A');
        for (let i = 0; i < 6; i++) ball(-150 + i * 56, -2, 10, '#F7D98A', 3);
        ball(-108, 20, 44, '#7A2F2A', 4);
        wheel(-108, 20, 38, t * 3, '#A5563F');
        g.restore();
        wave(640, '#5E9AB2', t, 26, 12, 130, 5);
        // берег Англии
        const E = min(V, 560);
        ink(
          pt(p => poly(p, E - 210, 980, E - 176, 640, E - 90, 600, E + 300, 590, E + 300, 980)),
          '#F6F1E3',
          5
        );
        ink(
          pt(p => poly(p, E - 190, 646, E - 92, 590, E + 300, 578, E + 300, 612, E - 86, 622)),
          '#7F9A56',
          4
        );
        bust('staunton', E - 50, 606, 190, t, {ph: 2});
        wave(760, '#417F9B', t, -34, 14, 150, 5);
      },
      t => {
        sky([0, '#5C2A3C'], [1, '#5C2A3C']);
        for (const s of [-1, 1]) {
          const x = s * min(V, 560);
          ink(
            pt(p => {
              p.moveTo(x + s * 200, 0);
              p.lineTo(x - s * 150, 0);
              p.bezierCurveTo(x - s * 120, 240, x - s * 40, 380, x + s * 10, 430);
              p.bezierCurveTo(x - s * 10, 520, x, 620, x - s * 10, 720);
              p.lineTo(x + s * 200, 720);
              p.closePath();
            }),
            '#B0322A',
            6
          );
          ln(`M${x - s * 20} 0Q${x - s * 10} 220 ${x + s * 50} 400`, 5);
        }
        ink(
          pt(p => {
            p.moveTo(-V - 80, -20);
            p.lineTo(-V - 80, 70);
            for (let x = -V - 80; x < V + 80; x += 120) p.quadraticCurveTo(x + 60, 150, x + 120, 70);
            p.lineTo(V + 80, -20);
            p.closePath();
          }),
          '#E2B64A',
          5
        );
        talk(t, 'morphy', {
          by: [
            ['anderssen', 430, 310],
            ['staunton', -430, 310]
          ]
        });
        table([hop(t, 1.2, 'q', 3, 0, 1, 7, 1), hop(t, 2.3, 'r', 3, 1, 3, 7, 1), ...OLDM.filter(x => x[0] !== 'q')], {
          l: '#F0E2BE',
          d: '#8A5A46',
          c: '#5A3524'
        });
      }
    ),
    vienna: st(
      ['steinitz', 'anderssen'],
      t => {
        sky([0, '#2C3F63'], [1, '#6F7FA6']);
        disc(230, 170, 50, '#F6EFD4');
        ink(
          pt(p => {
            poly(p, -34, 640, -34, 330, 0, 70, 34, 330, 34, 640);
            p.rect(-120, 470, 250, 200);
            poly(p, -60, 480, -48, 390, -36, 480);
            poly(p, 36, 480, 48, 390, 60, 480);
          }),
          '#54617F',
          5
        );
        for (const x of [-84, 0, 84])
          ink(
            pt(p => arch(p, x, 640, 34, 100)),
            '#F7D98A',
            3
          );
        for (let i = 0; i < 8; i++)
          if (abs(-770 + i * 220) > 130)
            house(
              -770 + i * 220,
              700,
              190,
              230 + 70 * h1(i + 2),
              70,
              ['#C98F6A', '#D9C29A', '#A9B59A', '#C7A2A0'][i % 4],
              '#EEF2F6',
              i
            );
        rect(-V - 80, 700, 2 * V + 160, 280, '#EEF2F6');
        ln(`M${-V - 80} 700H${V + 80}`, 5);
        const X = lead(t, 0, 5.4, -420, 170);
        at(X + 190, 846, 1.85, () => {
          ink(horse(t * 8), '#5E4030', 2.8);
          disc(68, -116, 2.2, DK);
          ln('M-40 -92Q10 -84 46 -100M62 -112L46 -100L-60 -96', 2.4);
        });
        ln(`M${X + 110} 760H${X}`, 7);
        ink(
          pt(p => {
            p.moveTo(X - 150, 780);
            p.lineTo(X - 160, 650);
            p.quadraticCurveTo(X - 160, 600, X - 90, 600);
            p.lineTo(X + 40, 600);
            p.lineTo(X + 60, 700);
            p.lineTo(X + 80, 780);
            p.closePath();
          }),
          '#7A2F2A',
          5
        );
        box(X - 128, 626, 124, 100, '#F7D98A', 4);
        g.save();
        g.beginPath();
        g.rect(X - 126, 628, 120, 96);
        g.clip();
        bust('steinitz', X - 66, 740, 120, t);
        g.restore();
        wheel(X - 100, 800, 48, t * 5);
        wheel(X + 40, 808, 38, t * 5);
        snow(t);
      },
      t => {
        sky([0, '#8C6A4A'], [1, '#8C6A4A']);
        for (const x of [-430, 430]) {
          ink(
            pt(p => arch(p, x, 520, 230, 430)),
            '#3B4F74',
            6
          );
          g.save();
          g.beginPath();
          arch(g, x, 520, 230, 430);
          g.clip();
          bits(60, t, 8, 60, 4, '#fff', 0.95, 3, 12);
          g.restore();
          ln(`M${x} 90V520M${x - 115} 330H${x + 115}`, 5);
        }
        box(-190, 80, 380, 190, '#E9D9B2', 6);
        g.fillStyle = DK;
        g.font = '700 58px Georgia,serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('Café', 0, 176);
        talk(t, 'steinitz', {by: [['anderssen', 430, 290]]});
        table([hop(t, 1.6, 'p', 5, 1, 5, 2, 1), ...OLDM.filter(x => !(x[1] === 5 && x[3] && x[2] === 1))], {
          l: '#EFE0BC',
          d: '#7F6A52',
          c: '#5E3A24'
        });
        const c = min(V - 90, 330);
        at(c, 800, 1, () => {
          oval(0, 34, 74, 20, '#F6F1E3', 4);
          ink('M-46 -26H46L36 26H-36Z', '#F6F1E3', 4);
          ln('M46 -16q30 6 0 30', 6);
          oval(0, -26, 46, 11, '#6B3F24', 4);
          for (const k of [-14, 14]) ln(`M${k} -46q${10 * sin(t * 2 + k)} -18 0 -36t0 -34`, 4, '#EFE6D6');
        });
      }
    ),
    golden: st(
      ['alekhine', 'capablanca', 'lasker'],
      t => {
        sky([0, '#F0C98A'], [1, '#F8E8C6']);
        disc(150, 240, 86, '#FBF0D2');
        hill(560, 70, 1.7, '#C9B77C');
        hill(660, 30, 4, '#A3AF67', t * 30, 1, 0);
        // провода с ходами
        const o = mod(t * 90, 420);
        for (let i = -3; i < 4; i++) {
          const x = i * 420 - o;
          ln(`M${x} 760V250`, 12, '#7A5230');
          ln(`M${x - 50} 280H${x + 50}M${x - 40} 320H${x + 40}`, 8, '#7A5230');
        }
        for (const y of [274, 314])
          ln(
            pt(p => {
              p.moveTo(-3 * 420 - o, y);
              for (let i = -3; i < 4; i++) p.quadraticCurveTo(i * 420 - o + 210, y + 60, (i + 1) * 420 - o, y);
            }),
            3
          );
        ['e4', 'c5', 'Nf3', 'd6'].forEach((m, i) => {
          const x = -V - 60 + mod(t * 330 + i * 300, 2 * V + 240),
            y = 274 + 58 * sin((PI * mod(x + o, 420)) / 420) * 0.5;
          ink(
            pt(p => p.rect(x - 34, y - 54, 68, 42)),
            '#FFF6DF',
            3.5
          );
          g.fillStyle = '#B0322A';
          g.font = '700 28px Georgia,serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(m, x, y - 32);
        });
        rect(-V - 80, 790, 2 * V + 160, 190, '#B98F5A');
        ln(`M${-V - 80} 790H${V + 80}`, 5);
        for (let i = 0; i < 20; i++) box(-1000 + i * 110 - mod(t * 260, 110), 842, 56, 14, '#7A5230', 3);
        ln(`M${-V - 80} 838H${V + 80}`, 8, '#6B6F76');
        const X = lead(t, 0, 5, -90, 120),
          q = (x, id) => {
            box(x - 150, 640, 290, 150, '#2F5A4E', 5);
            box(x - 150, 622, 290, 26, '#E2B64A', 4);
            box(x - 62, 656, 122, 92, '#F7E6B8', 4);
            if (id) {
              g.save();
              g.beginPath();
              g.rect(x - 60, 658, 118, 88);
              g.clip();
              bust(id, x, 760, 116, t);
              g.restore();
            }
            wheel(x - 90, 806, 30, t * 8);
            wheel(x + 84, 806, 30, t * 8);
          };
        q(X - 470, 'alekhine');
        q(X - 160, 'capablanca');
        box(X + 10, 650, 190, 140, '#7A2F2A', 5);
        box(X + 170, 690, 190, 100, '#3A3F46', 5);
        box(X + 300, 610, 36, 84, DK, 3);
        ink(
          pt(p => poly(p, X + 290, 612, X + 346, 612, X + 336, 584, X + 300, 584)),
          '#E2B64A',
          4
        );
        box(X + 36, 672, 90, 60, '#F7E6B8', 4);
        ink(
          pt(p => poly(p, X + 356, 790, X + 420, 830, X + 356, 830)),
          '#B0322A',
          4
        );
        for (const [x, r] of [
          [60, 42],
          [190, 34],
          [270, 34],
          [340, 28]
        ])
          wheel(X + x, 838 - r, r, t * 8, '#B0322A');
        smoke(X + 318, 580, t * 1.4, 8, -110, '#FFFFFF', 1.3);
      },
      t => {
        sky([0, '#33475C'], [1, '#33475C']);
        for (let i = 0; i < 5; i++) {
          const x = -560 + i * 280;
          box(x - 104, 90, 208, 250, '#F1E4CB', 5);
          ln(`M${x - 80} 126H${x + 80}`, 14);
          box(x - 80, 150, 76, 76, '#D8C49A', 3);
          for (let j = 0; j < 16; j++)
            if ((j + floor(j / 4)) % 2) rect(x - 78 + (j % 4) * 18, 152 + floor(j / 4) * 18, 18, 18, '#8A5A34');
          for (let j = 0; j < 7; j++)
            ln(`M${x + 12} ${156 + j * 12}H${x + 80}M${x - 80} ${246 + j * 12}H${x + 80}`, 3, '#8B7A66');
        }
        rect(-V - 80, 480, 2 * V + 160, 220, '#26384B');
        talk(t, 'alekhine', {
          by: [
            ['capablanca', -430, 310],
            ['lasker', 430, 310]
          ]
        });
        table([hop(t, 1.4, 'r', 7, 0, 7, 6, 1), ...OLDM.filter(x => x[1] !== 7 || x[2])], {
          l: '#EFE0BC',
          d: '#6B7F6A',
          c: '#6B3B24'
        });
        // кубок
        at(min(V - 90, 330), 800, 1.1, () => {
          ln('M-44 -70q-34 6-16 40t30 12M44 -70q34 6 16 40t-30 12', 9);
          ink('M-48 -88H48Q44 -8 12 0V24H34V44H-34V24H-12V0Q-44 -8 -48 -88Z', '#E2B64A', 5);
          const k = mod(t, 2.4);
          if (k < 0.5) ln(`M-20 ${-70 + k * 60}L-6 ${-84 + k * 60}`, 6, '#FFF6DF');
        });
      }
    ),
    coldwar: st(
      ['tal', 'fischer', 'botvinnik'],
      t => {
        rect(-V - 80, -60, V + 80, 1040, '#A8433A');
        rect(0, -60, V + 80, 1040, '#3D638C');
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6 + t * 0.05;
          g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)';
          g.beginPath();
          g.moveTo(0, 420);
          g.arc(0, 420, 1300, a, a + PI / 6);
          g.fill();
        }
        // шар с клетками
        const r = 170;
        ball(0, 330, r, '#EBD9B0', 6);
        g.save();
        g.beginPath();
        g.arc(0, 330, r, 0, TAU);
        g.clip();
        for (let j = -4; j < 4; j++)
          for (let i = -6; i < 6; i++) {
            const f = u => sin(cl(u, -PI / 2, PI / 2)) * r,
              o = mod(t * 0.5, PI / 3),
              a = (i * PI) / 6 + o,
              b = a + PI / 6;
            if ((i + j) & 1 && b > -PI / 2 && a < PI / 2) {
              const c = y => Math.sqrt(max(0, 1 - (y / 4) ** 2));
              g.fillStyle = '#6B4A2E';
              g.beginPath();
              g.moveTo(f(a) * c(j), 330 + (j * r) / 4);
              g.lineTo(f(b) * c(j), 330 + (j * r) / 4);
              g.lineTo(f(b) * c(j + 1), 330 + ((j + 1) * r) / 4);
              g.lineTo(f(a) * c(j + 1), 330 + ((j + 1) * r) / 4);
              g.fill();
            }
          }
        g.restore();
        ln(
          pt(p => el(p, 0, 330, r)),
          6
        );
        // ракета облетает шар
        const a = t * 1.25 - 2.4,
          X = cos(a) * 270,
          Y = 330 + sin(a) * 96;
        if (sin(a) > -0.15 || abs(X) > r)
          at(
            X,
            Y,
            0.95,
            () => {
              ink('M-46 -18H24Q58 -14 70 0Q58 14 24 18H-46Z', '#F6F1E3', 4);
              ink('M-46 -18L-66 -38H-24L-14 -18ZM-46 18L-66 38H-24L-14 18Z', '#C9942F', 4);
              ball(22, 0, 9, '#7FB2C4', 3);
              ink(`M-50 -10L${-86 - 12 * sin(t * 30)} 0L-50 10Z`, '#F08A3C', 3);
            },
            1,
            atan2(cos(a) * 96, -sin(a) * 270)
          );
        const x = min(V - 150, 430);
        bust('botvinnik', -x, 720, 390, t, {a: 0.03 * sin(t * 2)});
        bust('fischer', x, 720, 390, t, {ph: 1.3, a: -0.03 * sin(t * 2 + 1)});
        table(
          [
            hop(t, 0.9, 'p', 3, 1, 3, 3, 1),
            hop(t, 1.9, 'n', 6, 7, 5, 5, 0),
            hop(t, 2.9, 'p', 2, 1, 2, 3, 1),
            ...OLDM.filter(x => !['3,1', '2,1', '6,7'].includes(x[1] + ',' + x[2]))
          ],
          {l: '#F0E2BE', d: '#6B7F8C', c: '#5A3A28'}
        );
      },
      t => {
        sky([0, '#2F4A40'], [1, '#2F4A40']);
        for (let i = 0; i < 14; i++) {
          const x = -840 + i * 130,
            h = 430 + 160 * h1(i),
            y = 690;
          ink(
            pt(p => {
              poly(p, x - 9, y, x - 9, y - h * 0.4, x + 9, y - h * 0.4, x + 9, y);
              for (let k = 0; k < 3; k++)
                poly(
                  p,
                  x - 86 + k * 18,
                  y - h * (0.24 + k * 0.22),
                  x,
                  y - h * (0.6 + k * 0.2),
                  x + 86 - k * 18,
                  y - h * (0.24 + k * 0.22)
                );
            }),
            i % 2 ? '#4F7A5A' : '#3F6650',
            4
          );
        }
        for (let i = 0; i < 4; i++) {
          const x = [-330, -210, 220, 340][i],
            y = [300, 430, 380, 250][i];
          if (mod(t + i * 0.8, 3.1) > 0.2) {
            oval(x - 14, y, 10, 12, '#F7E08A', 2.5);
            oval(x + 14, y, 10, 12, '#F7E08A', 2.5);
            disc(x - 13 + 2 * sin(t), y, 4, DK);
            disc(x + 15 + 2 * sin(t), y, 4, DK);
          }
        }
        g.globalAlpha = 0.9;
        g.fillStyle = '#F1E4CB';
        g.font = '700 54px Georgia,serif';
        g.textAlign = 'center';
        g.fillText('2 × 2 = 5', 0, 120 + 6 * sin(t * 2));
        g.globalAlpha = 1;
        talk(t, 'tal', {by: [['botvinnik', 430, 300]]});
        table([hop(t, 1.3, 'n', 4, 3, 5, 5, 1), hop(t, 2.4, 'b', 5, 3, 7, 5, 1), ...OLDM.filter(x => x[0] !== 'b')], {
          l: '#EFE0BC',
          d: '#7F8F5E',
          c: '#5A3A28'
        });
      }
    ),
    machines: st(
      ['philidor'],
      t => {
        sky([0, '#2A3140'], [1, '#2A3140']);
        for (let i = -7; i < 8; i++) ln(`M${i * 150} 0V700`, 3, '#39435A');
        for (let j = 1; j < 5; j++) ln(`M${-V - 80} ${j * 150}H${V + 80}`, 3, '#39435A');
        rect(-V - 80, 720, 2 * V + 160, 260, '#4A5266');
        ln(`M${-V - 80} 720H${V + 80}`, 5);
        for (const x of [-430, 430]) {
          box(x - 110, 230, 220, 560, '#6B7488', 5);
          for (let i = 0; i < 8; i++) {
            box(x - 90, 256 + i * 62, 180, 42, '#444C5E', 3);
            for (let k = 0; k < 6; k++)
              disc(x - 74 + k * 22, 277 + i * 62, 6, h2(floor(t * 6) + k, i + x) > 0.5 ? '#7FD08A' : '#30384A');
          }
        }
        comp(t, 0, 800, 1.15, cl((t - 1.1) * 3), 0);
        // счётчик позиций
        if (t > 1.8) {
          const n = floor(min(2e8, (t - 1.8) * 9.2e7));
          g.fillStyle = '#F7D98A';
          g.font = '700 46px Georgia,serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(n.toLocaleString('ru'), 0, 120);
        }
      },
      t => {
        sky([0, '#33405C'], [1, '#33405C']);
        for (let i = 0; i < 40; i++) {
          const x = (h2(i, 1) - 0.5) * 1900,
            y = mod(h2(i, 2) * 760 + t * 60 * (0.5 + h2(i, 3)), 760) - 30;
          g.globalAlpha = 0.35;
          g.fillStyle = '#8FB3D6';
          g.font = '600 26px Georgia,serif';
          g.fillText(['Nf6', '0–0', 'e5', '+0.3', 'Qh5', 'd4', 'Rfe1', 'Bb5'][i % 8], x, y);
          g.globalAlpha = 1;
        }
        const s = V < 520 ? 0.86 : 1;
        comp(t, min(V - 150, 270), 706, s, 1, t > 3 ? 1 : 0);
        bust('philidor', -min(V - 150, 260), 706, V < 520 ? 330 : 430, t, {talk: t > 0.4 && t < 4.4});
        table([['k', 4, 2, 1], ['r', 4, 4, 1], ['b', 3, 3, 1], ['k', 4, 7, 0], hop(t, 1.5, 'r', 0, 2, 1, 1, 0)], {
          l: '#EFE0BC',
          d: '#5F7391',
          c: '#5A3A28'
        });
      }
    ),
    phil: st(
      ['plato', 'aristotle', 'heraclitus'],
      t => {
        sky([0, '#9FCBE0'], [1, '#F6E8C6']);
        disc(200, 220, 72, '#FBF0CB');
        puffs(-260 + t * 7, 180, 1.4, '#FFFFFF', 0);
        hill(590, 60, 2.8, '#C9B98A');
        const p = pt(p => {
          p.rect(-170, 560, 340, 30);
          p.rect(-190, 586, 380, 30);
          for (let i = 0; i < 6; i++) p.rect(-152 + i * 56, 400, 26, 162);
          p.rect(-172, 372, 344, 32);
          poly(p, -190, 374, 0, 284, 190, 374);
        });
        ink(p, '#F1E6CC', 5);
        ln('M-120 362L0 306L120 362Z', 4);
        hill(650, 20, 4, '#9BAE68', 0, 1, 5);
        for (const [x, s] of [
          [-330, 2.2],
          [340, 2.5]
        ]) {
          const q = pt(q => tree(q, x, 760, s, 3));
          ink(q, '#7E9A5A', 4);
        }
        const X = lead(t, 0, 5, -300, 60);
        bust('plato', X, 846, 290, t, {talk: t < 2.6 && t > 0.4, a: 0.03 * sin(t * 5)});
        bust('aristotle', X + 250, 846, 290, t, {talk: t > 2.6, ph: 1, a: 0.03 * sin(t * 5 + 1.5)});
        if (V > 520) bust('heraclitus', X - 280, 846, 280, t, {ph: 2, a: 0.03 * sin(t * 5 + 3)});
        box(-V - 80, 806, 2 * V + 160, 180, '#E4D4AE', 5);
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 13; i++)
            ln(`M${-960 + i * 150 + (j % 2) * 75} ${806 + j * 52}V${858 + j * 52}`, 3, '#B9A477');
        ln(`M${-V - 80} 858H${V + 80}`, 3, '#B9A477');
      },
      t => {
        sky([0, '#4A3B34'], [1, '#4A3B34']);
        const f = 1 + 0.02 * sin(t * 9);
        g.fillStyle = '#8A5F3E';
        g.beginPath();
        g.ellipse(0, 330, 560 * f, 350 * f, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#A9764A';
        g.beginPath();
        g.ellipse(0, 330, 400 * f, 270 * f, 0, 0, TAU);
        g.fill();
        // тень фигуры на стене пещеры
        for (const [k, x, s] of [
          ['q', -300, 330],
          ['n', 300, 300]
        ])
          at(x + 8 * sin(t * 1.5 + x), 540, (s / 90) * f, () => {
            g.fillStyle = '#33261F';
            g.fill(pc(k));
          });
        for (const s of [-1, 1]) {
          const x = s * min(V - 30, 620);
          ln(`M${x} 640V470`, 12, '#7A5230');
          flame(x, 474, 1.8, t, s);
        }
        talk(t, 'plato', {
          by: [
            ['aristotle', -430, 310],
            ['heraclitus', 430, 310]
          ]
        });
        table([hop(t, 1.5, 'q', 3, 0, 6, 3, 1), ...OLDM.filter(x => x[0] !== 'q' || !x[3])], {
          l: '#F0E2BE',
          d: '#8A7F6A',
          c: '#6B4A2E'
        });
      }
    ),
    home: st(
      ['caesar', 'plato', 'napoleon', 'nietzsche'],
      t => {
        sky([0, '#2F3B52'], [1, '#2F3B52']);
        const pan = mix(V < 520 ? 430 : 210, V < 520 ? -430 : -210, ez((t - 0.3) / 4));
        for (let i = -5; i < 6; i++) {
          const x = i * 330 + pan * 0.5;
          ink(
            pt(p => arch(p, x, 560, 200, 400)),
            '#4E6180',
            5
          );
          stars(0, t);
          disc(x + 30, 300, 3, '#fff');
        }
        ['caesar', 'plato', 'napoleon', 'nietzsche'].forEach((id, i) => {
          const x = (i - 1.5) * 300 + pan;
          bust(id, x, 704, 330, t, {ph: i, talk: mod(t * 0.8, 4) >= i && mod(t * 0.8, 4) < i + 1});
        });
        ink(
          pt(p => poly(p, -V - 80, 690, V + 80, 690, V + 80, 980, -V - 80, 980)),
          '#8A5A34',
          5
        );
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 300 + pan;
          ink(
            pt(p => poly(p, x - 96, 730, x + 96, 730, x + 124, 800, x - 124, 800)),
            '#EBD9B0',
            4
          );
          for (let k = 0; k < 16; k++)
            if ((k + floor(k / 4)) % 2) {
              const a = k % 4,
                b = floor(k / 4),
                f = (u, v) => [x + (u / 4 - 0.5) * (192 + (56 * v) / 4), 730 + (70 * v) / 4],
                q = [f(a, b), f(a + 1, b), f(a + 1, b + 1), f(a, b + 1)];
              g.fillStyle = '#A87646';
              g.beginPath();
              q.forEach((z, n) => (n ? g.lineTo(...z) : g.moveTo(...z)));
              g.fill();
            }
          men('knbq'[i], x - 40, 770, 60, '#F6EBD0');
          men('rpqn'[i], x + 44, 786, 64, '#4A3A33');
        }
      },
      t => {
        sky([0, '#2F3B52'], [1, '#2F3B52']);
        for (let i = -3; i < 4; i++)
          ink(
            pt(p => arch(p, i * 330, 560, 200, 400)),
            '#4E6180',
            5
          );
        const w = min(V - 60, 470);
        bust('caesar', -w, 704, 310, t);
        bust('nietzsche', w, 704, 310, t, {ph: 1});
        if (V > 520) {
          bust('plato', -w * 0.48, 704, 300, t, {ph: 2});
          bust('napoleon', w * 0.48, 704, 300, t, {ph: 3});
        }
        const k = ez(t / 0.7);
        table(
          [
            ['k', 4, 6, 0],
            ['q', 3, 6, 0],
            ['n', 1, 6, 0],
            ['r', 7, 6, 0],
            ['k', 4, 0, 1],
            ['q', 3, 0, 1],
            ['r', 0, 0, 1],
            ['p', 2, 1, 1],
            ['p', 5, 1, 1]
          ],
          {}
        );
        at(0, 1, 1, () =>
          owl(0, mix(300, 790, k) - abs(sin(k * PI * 2)) * 60 * (1 - k), 330, t, t > 0.7 && t < 4.6 ? 1 : 0)
        );
      }
    )
  };
  // компьютер-шкаф с глазами-лампочками
  function comp(t, x, y, s, on, m) {
    at(x, y, s, () => {
      box(-140, -470, 280, 470, '#8E98AC', 5);
      box(-140, -470, 280, 60, '#5E687E', 4);
      for (let i = 0; i < 5; i++) ln(`M${-100 + i * 30} -452V-428`, 4);
      box(-112, -390, 224, 160, '#1E2A2A', 5);
      const c = on ? '#9BE89A' : '#2F4540',
        b = mod(t + 0.6, 2.9) < 0.12 ? 0.12 : 1;
      oval(-48, -326, 20, 26 * b * max(0.12, on), c, 0);
      oval(48, -326, 20, 26 * b * max(0.12, on), c, 0);
      if (on > 0.6) {
        disc(-44 + 6 * sin(t * 1.3), -326, 8 * b, '#1E2A2A');
        disc(52 + 6 * sin(t * 1.3), -326, 8 * b, '#1E2A2A');
      }
      ln(m ? 'M-34 -266Q0 -286 34 -266' : 'M-34 -272H34', 6, c);
      for (let i = 0; i < 12; i++)
        ball(
          -90 + (i % 6) * 36,
          -190 + floor(i / 6) * 40,
          9,
          on && h2(floor(t * 7) + i, 3) > 0.45 ? ['#F2C15A', '#E4694A', '#7FD08A'][i % 3] : '#4A5266',
          3
        );
      box(-90, -104, 180, 22, '#1E2A2A', 3);
    });
  }

  // ---------- живые фигуры: глаза, рот, ноги, руки ----------
  const FACE = {p: [0, -53, 6], r: [0, -40, 6], n: [-2, -62, 5], b: [0, -67, 5.4], q: [0, -72, 5], k: [0, -78, 6]};
  const live = (k, x, y, s, c, t, o = {}) => {
    const z = s / 90,
      w = o.w || 0,
      ph = t * w + (o.ph || 0),
      L = o.leg === 0 ? 0 : 15,
      jump = (w ? abs(sin(ph)) * 5 : 0) + (o.j || 0) / z,
      q = o.sq || 0.02 * sin(t * 3 + (o.ph || 0));
    at(
      x,
      y,
      z,
      () => {
        if (o.r) g.rotate(o.r);
        if (L)
          for (const m of [-1, 1]) {
            const a = w ? sin(ph + (m > 0 ? PI : 0)) : 0,
              fx = m * 9 + a * 11,
              fy = -max(0, w ? cos(ph + (m > 0 ? PI : 0)) : 0) * 7 - (o.j ? jump * 0.8 : 0);
            ln(
              pt(p => {
                p.moveTo(m * 9, -L - jump);
                p.quadraticCurveTo(m * 9 + a * 9 + 3, -L * 0.5 + fy - jump * 0.4, fx, fy - 2);
              }),
              5
            );
            ink(
              pt(p => el(p, fx + 3, fy - 2, 7, 4)),
              o.shoe || '#8A5A34',
              2.4
            );
          }
        g.translate(0, -L - jump);
        g.rotate((o.a || 0) + (w ? 0.05 * sin(ph) : 0));
        g.scale(1 + q, 1 - q);
        const arm = o.arm;
        if (arm)
          arm.forEach(([ax, ay], i) => {
            const m = i ? 1 : -1;
            ln(
              pt(p => {
                p.moveTo(m * 8, -30);
                p.quadraticCurveTo((m * 14 + ax) / 2 + m * 5, (ay - 26) / 2 + 7, ax, ay);
              }),
              5
            );
            ball(ax, ay, 4.6, c, 2.4);
          });
        ink(pc(k), c, 4);
        o.mid && o.mid();
        const [X, Y, d] = FACE[k],
          m = o.m || 'v',
          lx = o.lx || 0,
          ly = o.ly || 0,
          shut = m === 'z' || mod(t + (o.ph || 0) * 1.7, 3.3) < 0.13;
        for (const e of k === 'n' ? [0] : [-1, 1]) {
          const ex = X + e * d;
          if (m === 'x') ln(`M${ex - 3} ${Y - 3}l6 6M${ex + 3} ${Y - 3}l-6 6`, 2.4);
          else if (shut) ln(`M${ex - 4} ${Y}q4 3 8 0`, 2.4);
          else {
            oval(ex, Y, 4.8, m === 'o' ? 6.4 : 5.6, '#FFFDF4', 2);
            disc(ex + lx * 1.8, Y + 0.6 + ly * 2, m === 'o' ? 1.9 : 2.5, DK);
          }
          if (m === 'a') ln(`M${ex - 5} ${Y - 7 - e * 2.4}L${ex + 5} ${Y - 7 + e * 2.4}`, 3);
        }
        const my = Y + 12;
        if (k !== 'n') {
          if (m === 'v') ln(`M${X - 5} ${my - 1}q5 5 10 0`, 2.4);
          else if (m === 'o' || (o.say && mod(t * 5, 2) < 1)) oval(X, my + 1, 3, 4, '#6B1F1C', 2);
          else if (m === 'a' || m === 's') ln(`M${X - 5} ${my + 2}q5 -4 10 0`, 2.4);
          else ln(`M${X - 4} ${my}h8`, 2.4);
        }
        o.hat && o.hat(Y);
      },
      o.fl || 1
    );
  };
  // мелочи для наград и новых сцен
  const rays = (x, y, r, n, c, a = 0, k = 0.5) => {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const b = a + (i * TAU) / n;
      g.moveTo(x, y);
      g.arc(x, y, r, b, b + (TAU / n) * k);
      g.closePath();
    }
    g.fill();
  };
  const starP = (x, y, r, a = -PI / 2, k = 0.45, n = 5) =>
    pt(p => {
      for (let i = 0; i < n * 2; i++) {
        const b = a + (i * PI) / n,
          R = i % 2 ? r * k : r;
        i ? p.lineTo(x + cos(b) * R, y + sin(b) * R) : p.moveTo(x + cos(b) * R, y + sin(b) * R);
      }
      p.closePath();
    });
  const star = (x, y, r, c = '#F2C15A', a = 0, w = 3) => ink(starP(x, y, r, -PI / 2 + a), c, w);
  const bolt = (x, y, s, c = '#F7E08A') =>
    ink(
      pt(p =>
        poly(
          p,
          x + 8 * s,
          y - 46 * s,
          x - 22 * s,
          y + 6 * s,
          x - 3 * s,
          y + 6 * s,
          x - 12 * s,
          y + 46 * s,
          x + 24 * s,
          y - 10 * s,
          x + 4 * s,
          y - 10 * s,
          x + 20 * s,
          y - 46 * s
        )
      ),
      c,
      4
    );
  const crown = (x, y, s, c = '#F2C15A') =>
    at(x, y, s, () => {
      ink('M-26 0L-32 -30 -15 -16 0 -40 15 -16 32 -30 26 0Z', c, 4);
      for (const [a, b] of [
        [-32, -32],
        [0, -43],
        [32, -32]
      ])
        ball(a, b, 4.5, '#E4694A', 2.4);
      ln('M-24 -6H24', 3, '#B07F2E');
    });
  const laurel = (x, y, r, c = '#7E9A5A', k = 1) => {
    for (const m of [-1, 1])
      for (let i = 0; i < 7 * k; i++) {
        const a = PI / 2 + m * (0.28 + i * 0.32),
          X = x + cos(a) * r,
          Y = y + sin(a) * r;
        ink(
          pt(p => el(p, X, Y, r * 0.17, r * 0.075, a + m * 1.15)),
          i % 2 ? c : '#96AF6C',
          2.6
        );
      }
  };
  const confetti = (t, n = 40, w = 400, h = 500, sd = 5) => {
    for (let i = 0; i < n; i++) {
      const k = 0.6 + h2(i, sd),
        x = (h2(i, sd + 1) - 0.5) * w + 14 * sin(t * 3 * k + i),
        y = mod(h2(i, sd + 2) * h + t * 130 * k, h) - h / 2;
      g.save();
      g.translate(x, y);
      g.rotate(t * 4 * k + i);
      g.scale(1, cos(t * 7 * k + i));
      rect(-5, -3, 10, 6, ['#E4694A', '#F2C15A', '#7FB3BE', '#96AF6C', '#F6EBD0'][i % 5]);
      g.restore();
    }
  };
  const mug = (x, y, s, t, c = '#F6EBD0') =>
    at(x, y, s, () => {
      oval(0, 4, 54, 11, '#EBD9B0', 3.5);
      ink('M-32 -44H32Q30 -4 12 0H-12Q-30 -4 -32 -44Z', c, 4);
      ln('M31 -36q20 0 14 16q-6 12 -20 10', 5);
      oval(0, -44, 32, 8, '#6B3B24', 3.5);
      for (let i = -1; i < 2; i++)
        ln(
          pt(p => {
            p.moveTo(i * 13, -58);
            p.quadraticCurveTo(i * 13 + 9 * sin(t * 2.6 + i), -74, i * 13, -88 + 4 * sin(t * 2 + i));
          }),
          4,
          '#F3EDE0'
        );
    });
  const book = (x, y, s, k = 1, c = '#7A2F2A') =>
    at(x, y, s, () => {
      ink('M-96 -12L96 -12L104 34L-104 34Z', c, 5);
      for (const m of [-1, 1])
        ink(
          pt(p => {
            p.moveTo(0, 0);
            p.quadraticCurveTo(m * 46, -30 * k, m * 92, -12);
            p.lineTo(m * 98, 22);
            p.quadraticCurveTo(m * 50, 4, 0, 28);
            p.closePath();
          }),
          '#F6EBD0',
          4
        );
      for (const m of [-1, 1])
        for (let i = 0; i < 3; i++)
          ln(`M${m * 20} ${2 + i * 7}Q${m * 48} ${-12 + i * 8} ${m * 78} ${-3 + i * 8}`, 2.4, '#B9A477');
    });
  const scroll = (x, y, s, a = 0, seal = 1) =>
    at(
      x,
      y,
      s,
      () => {
        box(-46, -14, 92, 28, '#F4E7C8', 4);
        for (const m of [-46, 46]) oval(m, 0, 7, 17, '#E2CB98', 3.5);
        if (seal) {
          rect(-6, -16, 12, 32, '#B0322A');
          ball(0, 0, 9, '#B0322A', 3);
        }
      },
      1,
      a
    );
  const txt = (s, x, y, z, c = '#F6EBD0', w = 5) => {
    g.font = `700 ${z}px 'Cormorant Garamond Ru','Cormorant Garamond',Georgia,serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    if (w) {
      g.strokeStyle = DK;
      g.lineWidth = w * 2;
      g.strokeText(s, x, y);
    }
    g.fillStyle = c;
    g.fillText(s, x, y);
  };
  const lens = (x, y, r, a = 0.8) => {
    at(
      x,
      y,
      1,
      () => {
        box(r - 4, -9, r * 1.1, 18, '#8A5A34', 4);
      },
      1,
      a
    );
    g.lineWidth = 22;
    g.strokeStyle = DK;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
    g.lineWidth = 13;
    g.strokeStyle = '#E2B64A';
    g.stroke();
  };
  const hat2 = (y, s = 1) => {
    // двууголка Наполеона
    ink(
      `M${-34 * s} ${y - 8}Q${-22 * s} ${y - 22 * s} ${-14 * s} ${y - 34 * s}Q0 ${y - 44 * s} ${14 * s} ${y - 34 * s}Q${22 * s} ${y - 22 * s} ${34 * s} ${y - 8}Q0 ${y - 18 * s} ${-34 * s} ${y - 8}Z`,
      '#2B2A33',
      3.4
    );
    ball(6 * s, y - 24 * s, 5 * s, '#B0322A', 2.4);
    ball(6 * s, y - 24 * s, 2 * s, '#F6EBD0', 0);
  };
  const cube = (n, x, y, w, l = '#EBD9B0', d = '#A87646') => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) rect(x + (i * w) / n, y + (j * w) / n, w / n + 0.5, w / n + 0.5, (i + j) % 2 ? d : l);
    ln(`M${x} ${y}h${w}v${w}h${-w}Z`, 5);
  };
  const WT = '#F6EBD0',
    BK = '#5A463C',
    GD = '#E2B64A';
  const bg = (a, b) => {
    const l = g.createLinearGradient(0, -180, 0, 180);
    l.addColorStop(0, a);
    l.addColorStop(1, b || a);
    g.fillStyle = l;
    g.fillRect(-220, -220, 440, 440);
  };
  const land = (y, c) => {
    rect(-220, y, 440, 240, c);
    ln(`M-220 ${y}H220`, 5);
  };
  // портрет с венком: награды за кампании
  const hero = (id, t, a, b, f) => ({
    ids: [id],
    f: t => {
      bg(a, b);
      g.globalAlpha = 0.16;
      rays(0, 20, 300, 14, '#FFF6DC', t * 0.12);
      g.globalAlpha = 1;
      f(t);
      bust(id, 0, 172, 216, t);
      for (const m of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const q = ez(t * 1.6 - i * 0.12),
            A = PI / 2 + m * (0.36 + i * 0.25),
            X = cos(A) * 146,
            Y = 6 + sin(A) * 146;
          if (q > 0.02)
            ink(
              pt(p => el(p, X, Y, 25 * q, 11 * q, A + m * 1.15)),
              i % 2 ? '#E2B64A' : '#F2D58A',
              3
            );
        }
    },
    k: t
  });
  // k — ценность: 1 бронза, 2 серебро, 3 золото
  const AC = {
    // задания
    t1: {
      k: 1,
      f: t => {
        bg('#8FC0CF', '#E9E2C0');
        land(110, '#9BAE68');
        live('p', 62, 124, 78, BK, t, {m: 'x', r: 1.45, leg: 0});
        const j = abs(sin(t * 3)) * 16;
        live('p', -26, 118, 170, WT, t, {
          j,
          arm: [
            [-30, -52 - j * 0.4],
            [32, -70 - j * 0.4]
          ]
        });
        g.save();
        g.translate(42, -22 - j);
        ln('M0 20V-96', 6, '#8A5A34');
        flag(2, -96, 74, 40, t, '#B0322A', {cut: 1});
        g.restore();
      }
    },
    p1: {
      k: 1,
      f: t => {
        bg('#C9825A', '#EBC98E');
        rays(0, 40, 300, 12, 'rgba(255,246,220,.28)', t * 0.2);
        land(126, '#8A5A34');
        for (const [x, y, a] of [
          [-70, 112, 0.05],
          [58, 114, -0.04],
          [-6, 86, 0.02],
          [-52, 60, 0.1],
          [40, 58, -0.12]
        ])
          scroll(x, y, 1.05, a, 1);
        live('p', -4, 38, 104, WT, t, {
          j: abs(sin(t * 3.4)) * 14,
          arm: [
            [-28, -62],
            [28, -62]
          ]
        });
        txt('100', 0, -118 + 3 * sin(t * 2), 78, '#F2D58A', 6);
      }
    },
    p2: {
      k: 3,
      f: t => {
        bg('#4B2F45', '#9C5A4A');
        stars(0, t);
        rays(0, 20, 300, 16, 'rgba(242,193,90,.25)', t * 0.15);
        land(126, '#5A3524');
        for (let i = 0; i < 4; i++)
          box(
            -100 + (i % 2) * 14,
            96 - i * 30,
            184 - (i % 2) * 20,
            30,
            ['#B0322A', '#2E5E86', '#C9942F', '#4F7A4A'][i],
            4
          );
        live('b', -6, 6, 118, WT, t, {
          arm: [
            [-30, -44],
            [32, -66 + 5 * sin(t * 4)]
          ]
        });
        txt('1000', 0, -128, 66, '#F2D58A', 6);
      }
    },
    run: {
      k: 2,
      f: t => {
        bg('#A9D0DA', '#E9E2C0');
        land(118, '#8FA85E');
        const X = 34,
          Y = -10;
        ln(`M${X - 50} 130L${X} -20L${X + 50} 130`, 9, '#8A5A34');
        [
          [104, '#F6EBD0'],
          [80, '#B0322A'],
          [56, '#F6EBD0'],
          [32, '#B0322A'],
          [12, '#F2C15A']
        ].forEach(([r, c], i) => ball(X, Y, r, c, i ? 2.5 : 5));
        const u = mod(t, 2.6);
        for (let i = 0; i < 4; i++) {
          const z = i < 3 ? 1 : cl(u * 2.6),
            a = [-0.1, 0.16, 0.04, 0][i],
            x = mix(-330, X + [-9, 8, 2, -2][i], z),
            y = Y + [-8, 7, 12, 0][i] + (i === 3 ? 60 * (1 - z) : 0);
          at(
            x,
            y,
            1,
            () => {
              ln('M-104 0H0', 6, '#8A5A34');
              ink('M-104 0l-20 -13h18l12 13l-12 13h-18Z', ['#2E5E86', '#C9942F', '#4F7A4A', '#E4694A'][i], 3);
            },
            1,
            a + (z < 1 ? -0.16 : 0.03 * sin(t * 40) * max(0, 1 - (u - 0.4) * 3) * (i === 3 ? 1 : 0))
          );
        }
      }
    },
    run25: {
      k: 3,
      f: t => {
        bg('#2C3F63', '#8A6C8E');
        stars(30, t, 200, 5);
        if (mod(t, 1.7) < 0.12) {
          g.globalAlpha = 0.35;
          rect(-220, -220, 440, 440, '#fff');
          g.globalAlpha = 1;
        }
        bolt(-104, -46 + 6 * sin(t * 5), 1.6);
        bolt(112, -76 + 6 * sin(t * 5 + 2), 1.3);
        puffs(-120 - 8 * sin(t), 120, 1.5, '#DAD7E4', 4);
        puffs(110 + 8 * sin(t), 134, 1.6, '#C6C3D6', 4);
        live('n', 2, 128 + 8 * sin(t * 4), 214, '#F2D58A', t, {w: 11, m: 'a', a: 0.12});
        puffs(0 + 12 * sin(t * 1.3), 160, 1.7, '#F3F0F7', 4);
      }
    },
    storm: {
      k: 2,
      f: t => {
        bg('#4E6180', '#9AB4BE');
        puffs(-86 + 6 * sin(t), -118, 1.4, '#6F7A8F', 4);
        puffs(84 - 6 * sin(t), -132, 1.5, '#5E687E', 4);
        if (mod(t, 2.1) < 0.7) bolt(70, -52, 1.1);
        const w = (y, c, s, A) => {
          const p = new Path2D(),
            o = mod(t * s, 90);
          p.moveTo(-320, 260);
          for (let x = -320 + o - 90; x < 320; x += 90) {
            p.lineTo(x, y);
            p.quadraticCurveTo(x + 45, y - A, x + 90, y);
          }
          p.lineTo(320, 260);
          p.closePath();
          ink(p, c, 4.5);
        };
        w(84, '#6C97AB', -46, 34);
        at(
          0,
          74 + 8 * sin(t * 3),
          1,
          () => {
            ln('M0 0V-150', 8, '#8A5A34');
            ink(
              pt(p => {
                p.moveTo(6, -142);
                p.quadraticCurveTo(96 + 8 * sin(t * 4), -92, 6, -34);
                p.closePath();
              }),
              '#F6EBD0',
              4
            );
            ink(
              pt(p => {
                p.moveTo(-6, -132);
                p.quadraticCurveTo(-74, -86, -6, -34);
                p.closePath();
              }),
              '#E4694A',
              4
            );
            live('r', -40, -8, 74, BK, t, {leg: 0, m: 'o'});
            live('p', 48, -8, 62, WT, t, {
              leg: 0,
              m: 'v',
              arm: [
                [-18, -60],
                [24, -66]
              ]
            });
            ink('M-104 -22H104L76 36H-76Z', '#8A5A34', 5);
            ln('M-94 -4H94', 4, '#E2B64A');
          },
          1,
          0.09 * sin(t * 2.6)
        );
        w(118, '#4C7F99', 60, 40);
        w(156, '#386A86', -52, 40);
      }
    },
    r15: {
      k: 2,
      f: t => {
        bg('#BFE0E6', '#F3E3BC');
        ink(
          pt(p => poly(p, -260, 180, -120, -10, -70, 40, 24, -118, 96, 4, 128, -30, 260, 180)),
          '#8E98AC',
          5
        );
        ink(
          pt(p => poly(p, 24, -118, -14, -54, 6, -66, 22, -40, 44, -64, 62, -54)),
          '#FFFFFF',
          4
        );
        puffs(-110 + 8 * sin(t), 128, 1.3, '#FFFFFF', 4);
        puffs(126 - 8 * sin(t), 140, 1.4, '#FFFFFF', 4);
        ln('M24 -118V-158', 6, '#8A5A34');
        flag(26, -158, 66, 34, t, '#E4694A', {tri: 1});
        live('p', -34, 34, 88, WT, t, {
          w: 5,
          a: 0.2,
          arm: [
            [24, -52],
            [30, -40]
          ],
          lx: 0.6,
          ly: -0.7
        });
        txt('1500', 0, 124, 62, '#F2D58A', 6);
      }
    },
    r20: {
      k: 3,
      f: t => {
        bg('#1F2C4A', '#5C5A88');
        stars(70, t, 330, 7);
        g.save();
        g.translate(0, -200);
        stars(60, t, 330, 8);
        g.restore();
        disc(96, -98, 34, '#F6E9BF');
        const z = mod(t * 0.5, 1);
        if (z < 0.4) {
          g.globalAlpha = 1 - z * 2.4;
          ln(`M${-150 + z * 500} ${-150 + z * 200}l-60 -24`, 5, '#FFF6DD');
          g.globalAlpha = 1;
        }
        ink('M-240 200Q-110 84 0 78Q110 84 240 200Z', '#2F4A40', 5);
        at(26, 52, 1, () => {
          ln('M0 0L-30 58M0 0L30 58M0 0V62', 6, '#8A5A34');
          at(
            0,
            -4,
            1,
            () => {
              box(-58, -15, 100, 30, '#C9942F', 4.5);
              box(38, -21, 26, 42, '#E2B64A', 4.5);
            },
            1,
            -0.55 + 0.04 * sin(t)
          );
        });
        live('b', -62, 112, 122, WT, t, {m: 'o', lx: 0.8, ly: -0.6});
        txt('2000', 0, 146, 50, '#F2D58A', 6);
      }
    },
    th: {
      k: 2,
      f: t => {
        bg('#C98F5E', '#F0DDB4');
        land(126, '#7A4A2A');
        const N = ['♞', '♟', '♜', '♝', '♛', '♚'];
        for (let i = 0; i < 6; i++) {
          const u = mod(t * 0.55 + i / 6, 1),
            x = mix(74, -74, u),
            y = -20 - sin(PI * u) * 128;
          ball(x, y, 24, ['#E4694A', '#7FB3BE', '#F2C15A', '#96AF6C', '#8A6B9C', '#F6EBD0'][i], 4);
          g.fillStyle = DK;
          g.font = '28px serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(N[i] + '\uFE0E', x, y + 2);
        }
        live('b', 0, 132, 156, WT, t, {
          arm: [
            [-40, -52 + 7 * sin(t * 6)],
            [40, -52 - 7 * sin(t * 6)]
          ],
          ly: -0.8,
          m: 'o'
        });
      }
    },
    od: {
      k: 2,
      f: t => {
        bg('#5C4A6E', '#A98FB0');
        cube(4, -170, -90, 260, '#D9CBE0', '#8A74A0');
        const x = -14 + 26 * sin(t * 1.1),
          y = -4 + 16 * cos(t * 1.4);
        men('r', -110, 90, 90, BK);
        men('q', 40, 40, 90, BK);
        g.save();
        g.beginPath();
        g.arc(x, y, 84, 0, TAU);
        g.clip();
        bg('#F3E9D2', '#F3E9D2');
        oval(x, y, 74, 46, '#FFFFFF', 5);
        ball(x + 12 * sin(t * 2), y, 30, '#4F7A4A', 3);
        ball(x + 12 * sin(t * 2), y, 14, DK, 0);
        disc(x + 12 * sin(t * 2) + 7, y - 8, 5, '#fff');
        if (mod(t, 2.8) < 0.16) {
          oval(x, y, 74, 46, '#E2C79C', 5);
          ln(`M${x - 70} ${y}Q${x} ${y + 40} ${x + 70} ${y}`, 5);
        }
        g.restore();
        lens(x, y, 84, 0.85);
      }
    },
    day: {
      k: 1,
      f: t => {
        const u = 0.5 + 0.5 * sin(t * 0.7);
        bg('#F2B95E', '#FBE3A4');
        rays(0, 60, 320, 14, 'rgba(255,255,255,.3)', t * 0.2);
        ball(0, 58 - 10 * u, 74, '#F7D98A', 5);
        land(70, '#7E9A5A');
        for (let i = 0; i < 7; i++) {
          const x = -132 + i * 44,
            on = mod(t * 1.6, 9) > i;
          at(x, 138 - 18 * sin((PI * i) / 6), 1, () => {
            box(-10, -34, 20, 36, '#F6EBD0', 3.5);
            if (on) flame(0, -34, 0.9, t, i);
          });
        }
      }
    },
    mon: {
      k: 3,
      f: t => {
        bg('#1E2A44', '#46507A');
        g.save();
        g.translate(0, -190);
        stars(70, t, 380, 3);
        g.restore();
        for (let i = 0; i < 5; i++) {
          const a = PI * (1.12 + i * 0.19),
            x = cos(a) * 136,
            y = 30 + sin(a) * 150,
            p = [0.1, 0.5, 1, 0.5, 0.1][i];
          ball(x, y, 24, '#F6E9BF', 4);
          if (p < 1) {
            g.save();
            g.beginPath();
            g.arc(x, y, 22, 0, TAU);
            g.clip();
            disc(x + (i < 2 ? -1 : 1) * 46 * p + (i < 2 ? -4 : 4), y, 26, '#39466E');
            g.restore();
          }
        }
        ln('M-220 124Q-60 96 220 130', 18);
        ln('M-220 124Q-60 96 220 130', 10, '#8A5A34');
        owl(0, 122, 168, t, 0.6);
      },
      owl: 1
    },
    // упражнения
    les: {
      k: 1,
      f: t => {
        bg('#B9D3D6', '#E9E2C0');
        land(126, '#8A5A34');
        box(-150, -128, 214, 158, '#3F6650', 7);
        ln('M-136 -128V-128', 2);
        cube(4, -126, -104, 110, '#CFE0D6', '#5C8A6C');
        men('n', -98, -52, 34, '#F6EBD0');
        ln('M-4 -92h48M-4 -68h36M-4 -44h44', 4, '#CFE0D6');
        const k = sin(t * 2);
        live('p', 86, 136, 138, WT, t, {
          m: 'v',
          lx: -0.6,
          arm: [
            [-46, -58 + 8 * k],
            [26, -20]
          ],
          hat: y => {
            ink(`M-26 ${y - 18}L0 ${y - 30}L26 ${y - 18}L0 ${y - 6}Z`, '#2B2A33', 3);
            ln(`M22 ${y - 18}v16`, 3, '#E2B64A');
          }
        });
        ln(`M${86 - 71} ${136 - 23 - 89 + 12 * k}L-46 ${-46 + 10 * k}`, 5, '#8A5A34');
      }
    },
    mate: {
      k: 2,
      f: t => {
        bg('#8A3B34', '#C9825A');
        land(120, '#5A3524');
        for (let i = -4; i < 5; i++)
          ln(`M${i * 46} -200Q${i * 34 + 6 * sin(t * 2 + i)} -40 ${i * 40} 112`, 4, '#F0DDB4');
        for (let j = 0; j < 7; j++)
          ln(`M-200 ${-160 + j * 42}Q0 ${-140 + j * 42 + 8 * sin(t * 2 + j)} 200 ${-160 + j * 42}`, 4, '#F0DDB4');
        live('k', 0, 128, 178, BK, t, {
          m: 'o',
          a: 0.05 * sin(t * 9),
          arm: [
            [-32, -62],
            [32, -62]
          ]
        });
        const s = 6 * sin(t * 3);
        live('r', -122 + s, 134, 108, WT, t, {
          m: 'a',
          lx: 0.8,
          arm: [
            [-20, -30],
            [34, -50]
          ]
        });
        live('r', 122 - s, 134, 108, WT, t, {
          m: 'a',
          lx: -0.8,
          arm: [
            [-34, -50],
            [20, -30]
          ]
        });
      }
    },
    pawn: {
      k: 2,
      f: t => {
        bg('#F2C98A', '#F9E8BE');
        rays(0, 40, 320, 16, 'rgba(228,105,74,.22)', t * 0.15);
        ball(0, 46, 66, '#F7D98A', 5);
        ink('M-240 220Q-120 70 0 66Q120 70 240 220Z', '#9BAE68', 5);
        live('k', -46, 116, 142, WT, t, {
          w: 5,
          arm: [
            [-24, -24],
            [34, -34 + 3 * sin(t * 5)]
          ]
        });
        live('p', 52, 116, 104, WT, t, {
          w: 6,
          ph: 1,
          arm: [
            [-34, -44],
            [22, -56]
          ],
          hat: y => crown(0, y - 15 - abs(sin(t * 6)) * 3, 0.5)
        });
      }
    },
    rook: {
      k: 2,
      f: t => {
        bg('#7E9CAF', '#DCE0C8');
        ink('M-240 220V96Q-60 72 240 110V220Z', '#7E9A5A', 5);
        for (const [x, h, w] of [
          [-104, 150, 62],
          [104, 150, 62]
        ]) {
          box(x - w / 2, 110 - h, w, h, '#C9A877', 5);
          for (let i = 0; i < 3; i++) box(x - w / 2 + (i * (w - 16)) / 2, 94 - h, 16, 18, '#C9A877', 4);
          box(x - 8, 40, 16, 34, '#5A3E2A', 3);
        }
        ln('M-104 -56V-104M104 -56V-104', 5);
        flag(-104, -104, 48, 28, t, '#B0322A', {cut: 1});
        flag(104, -104, 48, 28, t + 1, '#2E5E86', {cut: 1});
        live('r', 0, 138, 190, '#E9D7A8', t, {
          m: 'v',
          arm: [
            [-40, -36],
            [42, -66]
          ]
        });
        at(
          62,
          6,
          1,
          () => {
            ln('M0 60V-86', 6, '#8A5A34');
            ink('M0 -112L11 -84L0 -76L-11 -84Z', '#D8E0E6', 3.5);
          },
          1,
          0.06 * sin(t * 2)
        );
      }
    },
    coord: {
      k: 2,
      f: t => {
        bg('#2E5E86', '#8FC0CF');
        const b = mod(t, 3) < 0.18 ? 0.08 : 1,
          x = 22 * sin(t * 1.3);
        ink('M-168 0Q0 -128 168 0Q0 128 -168 0Z', '#FFFDF4', 6);
        g.save();
        g.clip(pa('eye', () => P2('M-168 0Q0 -128 168 0Q0 128 -168 0Z')));
        ball(x, 0, 62, '#E2B64A', 5);
        g.save();
        g.beginPath();
        g.arc(x, 0, 52, 0, TAU);
        g.clip();
        cube(4, x - 52, -52, 104, '#F0DDB4', '#8A5A34');
        g.restore();
        ball(x, 0, 20, DK, 0);
        disc(x + 14, -16, 8, '#fff');
        if (b < 1) rect(-180, -130, 360, 260, '#E2C79C');
        g.restore();
        ln('M-168 0Q0 -128 168 0Q0 128 -168 0Z', 6);
        if (b < 1) ln('M-168 0Q0 60 168 0', 6);
        for (let i = 0; i < 5; i++)
          ln(`M${-110 + i * 55} ${-86 - 24 * sin((PI * (i + 0.5)) / 5)}l${(i - 2) * 7} -24`, 7);
        txt('a b c d', 0, 126, 46, '#F6EBD0', 4);
      }
    },
    mid: {
      k: 2,
      f: t => {
        bg('#C8B98A', '#F3E6C4');
        land(118, '#8A5A34');
        cube(6, -132, -64, 264, '#EAD9B0', '#B98A5A');
        const a = t * 1.1,
          P = [
            [-88, 156],
            [-88, 68],
            [0, 68],
            [0, -20],
            [88, -20]
          ],
          u = mod(t * 0.7, 5),
          i = min(3, floor(u)),
          z = ez(u - i);
        for (let q = 0; q < 4; q++) ln(`M${P[q][0]} ${P[q][1] - 24}L${P[q + 1][0]} ${P[q + 1][1] - 24}`, 6, '#B0322A');
        ink(starP(88, -44, 20, a, 0.45), '#E4694A', 3.5);
        men('n', mix(P[i][0], P[i + 1][0], z), mix(P[i][1], P[i + 1][1], z) - sin(PI * z) * 22, 104, WT);
        at(-96, -112, 1, () => {
          ball(0, 0, 44, '#E2B64A', 5);
          ball(0, 0, 34, '#F6EBD0', 3);
          at(
            0,
            0,
            1,
            () => {
              ink('M0 -30L9 0L-9 0Z', '#B0322A', 2.5);
              ink('M0 30L9 0L-9 0Z', '#6B7488', 2.5);
            },
            1,
            0.4 * sin(t * 2)
          );
        });
      }
    },
    op: {
      k: 1,
      f: t => {
        bg('#4F7A5A', '#C9D3A0');
        rays(0, 90, 330, 14, 'rgba(255,246,220,.25)', t * 0.12);
        const u = [0, 1, 2].map(i => sin(t * 2.2 + i * 2));
        live('n', -74, 66 + 8 * u[0], 96, WT, t, {leg: 0, a: -0.16});
        live('p', 0, 40 + 8 * u[1], 88, WT, t, {
          leg: 0,
          m: 'o',
          arm: [
            [-26, -56],
            [26, -56]
          ]
        });
        live('b', 74, 66 + 8 * u[2], 100, WT, t, {leg: 0, a: 0.16});
        book(0, 116, 1.5, 1.1);
        for (let i = 0; i < 4; i++) star(-108 + i * 72, -118 + 10 * sin(t * 2 + i), 12, '#F2D58A', t + i, 2.6);
      }
    },
    era: {
      k: 1,
      f: t => {
        bg('#D9A45E', '#F6E8C6');
        ball(0, -86, 46, '#F7D98A', 4);
        ink('M-240 220V92H240V220Z', '#B07F45', 5);
        const p = pt(p => {
          p.rect(-150, 20, 78, 76);
          dome(p, -111, 22, 38);
        });
        ink(p, '#E9D7A8', 4.5);
        ink(
          pt(p => arch(p, -111, 94, 30, 50)),
          '#5A3E2A',
          3
        );
        ink(
          pt(p => pagoda(p, 0, 96, 0.92, 4)),
          '#B0432F',
          4
        );
        box(72, 4, 78, 90, '#A9B0B8', 4.5);
        for (let i = 0; i < 4; i++) box(72 + i * 21, -12, 14, 18, '#A9B0B8', 4);
        box(102, 52, 20, 42, '#5A3E2A', 3);
        const X = mix(-150, 150, mod(t * 0.16, 1));
        live('p', X, 160, 74, WT, t, {
          w: 8,
          lx: 0.7,
          hat: y => {
            ink(`M-20 ${y - 8}Q0 ${y - 34} 20 ${y - 8}Z`, '#C9942F', 2.6);
          }
        });
      }
    },
    // кампании
    s100: {
      k: 2,
      f: t => {
        bg('#1E2A44', '#3E4A78');
        g.save();
        g.translate(0, -200);
        stars(90, t, 400, 4);
        g.restore();
        const N = [
            [-46, 96],
            [52, 96],
            [36, 42],
            [48, -20],
            [20, -92],
            [-14, -112],
            [-24, -80],
            [-70, -34],
            [-52, -12],
            [-10, -30],
            [-34, 34]
          ],
          n = min(11, floor(mod(t * 3, 18)));
        for (let i = 0; i < 11; i++)
          if (i < n || n >= 11) ln(`M${N[i][0]} ${N[i][1]}L${N[(i + 1) % 11].join(' ')}`, 4, '#B9BEE0');
        N.forEach(([x, y], i) => star(x, y, 15 + 3 * sin(t * 4 + i), '#F7E08A', 0, 3));
      }
    },
    gold: {
      k: 3,
      f: t => {
        bg('#5C2A3C', '#B0563A');
        rays(0, -6, 320, 18, 'rgba(242,193,90,.34)', t * 0.2);
        box(-78, 104, 156, 32, '#EBD9B0', 5);
        box(-104, 132, 208, 70, '#D8BC86', 5);
        men('q', 0, 104, 214, '#E9B93E');
        g.save();
        g.translate(0, 104);
        g.scale(214 / 90, 214 / 90);
        g.clip(pc('q'));
        g.globalAlpha = 0.55;
        const u = mod(t * 0.7, 2) * 120 - 70;
        ink(
          pt(p => poly(p, u, 0, u + 12, 0, u + 34, -110, u + 22, -110)),
          '#FFF6D8',
          0
        );
        g.restore();
        [
          [-92, -70],
          [96, -36],
          [70, -120],
          [-76, 30]
        ].forEach(([x, y], i) => ink(starP(x, y, 20 * abs(sin(t * 2.4 + i * 1.7)) + 0.1, 0, 0.22, 4), '#FFF6D8', 2.4));
      }
    },
    all: {
      k: 3,
      f: t => {
        bg('#8FC0CF', '#F6E3BC');
        ink('M-240 220V40Q-120 -20 0 26Q120 -30 240 10V220Z', '#9BAE68', 5);
        ink(
          'M-60 220Q-150 150 -30 116Q90 84 6 50Q-20 34 26 10L44 12Q14 36 46 54Q140 92 30 132Q-50 160 90 220Z',
          '#EAD9B0',
          5
        );
        at(36, 16, 1, () => {
          box(-46, -90, 92, 92, '#C9A877', 5);
          box(-66, -122, 34, 124, '#C9A877', 5);
          box(32, -122, 34, 124, '#C9A877', 5);
          for (const x of [-66, -44, 32, 54]) box(x, -136, 12, 16, '#C9A877', 3.5);
          ink(
            pt(p => arch(p, 0, 2, 32, 52)),
            '#5A3E2A',
            3.5
          );
          ln('M0 -90V-146', 5);
          flag(2, -146, 58, 32, t, '#E2B64A', {cut: 1});
        });
        const u = mod(t * 0.18, 1),
          y = mix(190, 74, u);
        live('p', mix(-46, 20, u) + 26 * sin(u * 7), y, mix(96, 46, u), WT, t, {
          w: 9,
          arm: [
            [-22, -40],
            [26, -58]
          ]
        });
      }
    },
    // партии
    nap: {
      k: 2,
      f: t => {
        bg('#9CCBE0', '#E9E2C0');
        land(104, '#8FA85E');
        smoke(-120, 60, t, 5, 24, '#EFEAE0', 0.9);
        smoke(130, 66, t + 0.5, 5, -24, '#EFEAE0', 0.9);
        live('k', 66, 134, 120, BK, t, {m: 'x', r: 1.35, leg: 0});
        live('p', -28, 134, 178, WT, t, {
          j: abs(sin(t * 3)) * 9,
          arm: [
            [-28, -34],
            [20, -28]
          ],
          hat: y => hat2(y + 2, 0.95)
        });
      }
    },
    phil: {
      k: 2,
      f: t => {
        bg('#C9B98A', '#F6E8C6');
        land(116, '#D8C79C');
        for (let i = 0; i < 5; i++) {
          const x = -128 + i * 64,
            h = [110, 150, 180, 150, 110][i];
          box(x - 15, 116 - h, 30, h, '#F1E6CC', 4.5);
          box(x - 22, 104 - h, 44, 14, '#F1E6CC', 4);
          men('pbqnr'[i], x, 106 - h, 54, ['#7FB3BE', '#E4694A', '#E2B64A', '#96AF6C', '#8A6B9C'][i]);
        }
        owl(0, 176, 116, t, 0.7);
      },
      owl: 1
    },
    old: {
      k: 2,
      f: t => {
        bg('#E9B77A', '#F3DDB0');
        land(98, '#C98247');
        at(-46, 118, 1.15, () => {
          ink(elephant(t * 4), '#9AA0A6', 3);
          disc(56, -116, 3, DK);
          ink('M58 -84C66 -78 78 -78 86 -86 78 -70 62 -70 54 -76Z', '#F6EBD0', 2);
          ink(
            pt(p => p.rect(-38, -146, 60, 36)),
            '#B0322A',
            3
          );
        });
        men('p', -56, -52, 52, WT);
        const f = mod(t, 2.2);
        at(
          92,
          132,
          0.78,
          () => {
            ink(
              pt(p => poly(p, -60, 0, -44, -42, 70, -84, 80, -52, -10, 14)),
              '#6B6F76',
              5
            );
            wheel(-6, 8, 34, 0);
          },
          -1
        );
        if (f < 0.5) puffs(8, 48, 0.8 * (1 - f * 2) + 0.05, '#F3EDE0', 4);
      }
    },
    bot: {
      k: 3,
      f: t => {
        bg('#33405C', '#6B7488');
        for (let i = 0; i < 5; i++)
          txt(
            ['+0.3', 'Nf6', 'e5', '0–0', 'Qh5'][i],
            -140 + i * 70,
            mod(-160 + i * 90 + t * 40, 420) - 210,
            26,
            '#8FB3D6',
            0
          );
        land(120, '#30384A');
        comp(t, 0, 132, 0.56, 1, 0);
        at(
          -94,
          90,
          1,
          () => {
            ln('M0 40V-108', 6, '#8A5A34');
            flag(2, -108, 66, 46, t, '#FFFFFF');
          },
          1,
          -0.1 + 0.08 * sin(t * 3)
        );
        live('p', 112, 142, 104, WT, t, {
          m: 'v',
          j: abs(sin(t * 3.4)) * 14,
          arm: [
            [-28, -60],
            [26, -62]
          ]
        });
      }
    },
    great: {
      k: 3,
      f: t => {
        bg('#7C4A5E', '#C98F5E');
        rays(0, -20, 320, 16, 'rgba(242,213,138,.3)', t * 0.16);
        for (const m of [-1, 1])
          ink(
            pt(p => {
              p.moveTo(m * 230, -220);
              p.lineTo(m * 96, -220);
              p.bezierCurveTo(m * 110, -80, m * 150, 20, m * 176, 60);
              p.bezierCurveTo(m * 160, 130, m * 170, 180, m * 230, 220);
              p.closePath();
            }),
            '#B0322A',
            5
          );
        land(128, '#5A3524');
        const k = ez(mod(t, 4) * 1.2);
        live('p', 0, 138, 176, WT, t, {
          m: k > 0.9 ? 'v' : 'o',
          ly: k > 0.9 ? 0 : -0.9,
          arm: [
            [-32, -40],
            [32, -40]
          ]
        });
        crown(0, mix(-150, -12, k), 1.35);
      }
    },
    // партии с живым соперником: рукопожатие над доской
    on1: {
      k: 1,
      f: t => {
        bg('#8FC0CF', '#F0DDB4');
        rays(0, -10, 300, 14, 'rgba(255,246,220,.3)', t * 0.15);
        land(112, '#9BAE68');
        const u = 5 * sin(t * 5);
        live('p', -66, 126, 150, WT, t, {
          arm: [
            [-26, -20],
            [38, -36 + u * 0.6]
          ],
          lx: 1
        });
        live('p', 66, 126, 150, BK, t, {
          ph: 1,
          arm: [
            [-38, -36 + u * 0.6],
            [26, -20]
          ],
          lx: -1
        });
        star(0, -112, 26 + 2 * sin(t * 3), '#F2C15A', 0, 4);
        star(-54, -92, 15 + 2 * sin(t * 3 + 1), '#F6EBD0', 0, 3);
        star(54, -92, 15 + 2 * sin(t * 3 + 2), '#F6EBD0', 0, 3);
      }
    },
    // старинные правила вдвоём: песочные часы между боевым слоном и конём
    onh: {
      k: 2,
      f: t => {
        bg('#6A3F54', '#E0995A');
        disc(0, -46, 96, 'rgba(255,236,190,.3)');
        land(118, '#8A5A34');
        at(-92, 118, 0.7, () => {
          ink(elephant(t * 2), '#9AA0A6', 4);
          disc(56, -116, 3, DK);
        });
        live('n', 92, 124, 132, WT, t, {lx: -0.6});
        at(2, 26, 1, () => {
          const u = mod(t * 0.25, 1);
          ink('M-30 -64H30Q30 -20 6 0Q30 20 30 64H-30Q-30 20 -6 0Q-30 -20 -30 -64Z', '#E6F0EE', 5);
          ink(`M${-24 + 18 * u} ${-48 + 40 * u}H${24 - 18 * u}L4 -4H-4Z`, '#E2B64A', 0);
          ink(`M-25 58Q0 ${58 - 44 * u} 25 58Z`, '#E2B64A', 0);
          ln('M0 0V54', 3, '#E2B64A');
          box(-40, -76, 80, 14, '#C9942F', 4.5);
          box(-40, 62, 80, 14, '#C9942F', 4.5);
        });
      }
    },
    // пять побед: конь на пьедестале, вокруг летят ленты
    on5: {
      k: 2,
      f: t => {
        bg('#27406B', '#C98F5E');
        rays(0, -20, 300, 16, 'rgba(242,193,90,.28)', t * 0.2);
        land(130, '#5A3524');
        box(-52, 76, 104, 66, '#C9942F', 5);
        box(-120, 100, 68, 44, '#9A8466', 5);
        box(52, 108, 68, 36, '#8A5A34', 5);
        live('b', -86, 104, 78, BK, t, {m: 's', ph: 1});
        live('r', 86, 112, 72, BK, t, {m: 's', ph: 2});
        live('n', 4, 80 - abs(sin(t * 4)) * 8, 158, WT, t, {m: 'a'});
        for (let i = 0; i < 12; i++) {
          const y = mod(i * 47 + t * 70, 330) - 170,
            x = -150 + ((i * 83) % 300) + 10 * sin(t * 3 + i);
          at(x, y, 1, () => rect(-5, -9, 10, 18, ['#E4694A', '#F2C15A', '#F6EBD0', '#4F7A4A'][i % 4]), 1, t * 2 + i);
        }
        txt('5', 0, 112, 50, '#2A1D0C', 0);
      }
    },
    ms: {
      k: 2,
      f: t => {
        bg('#8A5A34', '#C98F5E');
        ink('M-140 -132L112 -148L146 134L-122 146Z', '#F4E7C8', 5);
        at(
          -14,
          -20,
          1,
          () => {
            cube(6, -62, -62, 124, '#F6EBD0', '#A9582F');
            ln('M-62 -62h124v124h-124Z', 7, '#B0322A');
          },
          1,
          -0.04
        );
        men('n', -34, 14, 40, WT);
        men('k', 26, -24, 44, BK);
        const u = mod(t * 0.6, 1);
        for (let i = 0; i < 3; i++)
          ln(
            `M-100 ${76 + i * 22}H${i < 2 || u > 0.98 ? 104 - i * 14 : mix(-100, 60, u)}`,
            5,
            i ? '#9A8466' : '#B0322A'
          );
        const X = mix(-100, 60, u),
          Y = 118 + 3 * sin(t * 20);
        at(X, Y, 1, () => {
          ink('M0 0Q14 -70 96 -146Q104 -72 34 -34Z', '#7FB3BE', 4);
          ln('M0 0Q26 -60 82 -124', 3.4);
        });
      }
    }
  };
  Object.assign(AC, {
    'c-india': hero('harsha', 1, '#F6C66B', '#E0995A', t =>
      at(-6, 96, 1.25, () => {
        ink(elephant(t * 3), '#9AA0A6', 3);
        disc(56, -116, 3, DK);
      })
    ),
    'c-baghdad': hero('suli', 1, '#27406B', '#8A6C8E', t => {
      disc(86, -96, 40, '#F6E9BF');
      disc(102, -106, 36, '#304A78');
      const p = pt(p => {
        dome(p, -96, 60, 54);
        p.rect(-146, 60, 100, 140);
        minaret(p, 122, 180, 220, 18);
      });
      ink(p, '#D9A46E', 4);
      for (let i = 0; i < 5; i++) star(-120 + i * 34, -130 + 26 * h1(i), 6 + 2 * sin(t * 3 + i), '#F7E08A', 0, 0);
    }),
    'c-china': hero('wen', 1, '#CFE0D6', '#EFE3C2', t => {
      disc(-92, -92, 40, '#E4694A');
      ink(
        pt(p => pagoda(p, 94, 90, 1, 5)),
        '#B0432F',
        4
      );
    }),
    'c-spain': hero('alfonso', 1, '#7C4A5E', '#C98F5E', t => {
      for (const x of [-126, 78]) {
        box(x, -70, 48, 220, '#C9A877', 5);
        for (let i = 0; i < 3; i++) box(x + i * 17, -84, 13, 16, '#C9A877', 3.5);
      }
      ln('M-102 -84V-132M102 -84V-132', 5);
      flag(-102, -132, 44, 28, t, '#B0322A', {cut: 1});
      flag(102, -132, 40, 28, t + 1, '#E2B64A', {cut: 1});
    }),
    'c-renaissance': hero('greco', 1, '#8FC0CF', '#EFE0B8', t => {
      for (const x of [-120, 120])
        ink(
          pt(p => cypress(p, x, 150, 230)),
          '#5C7F4E',
          4
        );
      men('q', 0, -40 + 6 * sin(t * 2), 90, GD);
    }),
    'c-enlight': hero('philidor', 1, '#9CCBE0', '#F6E3BC', t => {
      for (const [x, y, c] of [
        [-100, -70, '#2E5E86'],
        [104, -96, '#B0322A']
      ])
        at(x, y + 6 * sin(t * 1.6 + x), 0.52, () => {
          ln('M-40 60L-20 116M40 60L20 116', 4);
          ink('M-20 92C-150 20 -120 -130 0 -130C120 -130 150 20 20 92Z', c, 7);
          ink('M-9 92C-60 20 -50 -122 0 -130C50 -122 60 20 9 92Z', '#F1E4CB', 4);
          box(-26, 114, 52, 34, '#A5763F', 6);
        });
    }),
    'c-romantic': hero('morphy', 1, '#5C2A3C', '#9C5A4A', t => {
      for (const m of [-1, 1])
        ink(
          pt(p => {
            p.moveTo(m * 230, -220);
            p.lineTo(m * 40, -220);
            p.bezierCurveTo(m * 60, -90, m * 120, -10, m * 150, 20);
            p.bezierCurveTo(m * 140, 110, m * 150, 170, m * 230, 220);
            p.closePath();
          }),
          '#B0322A',
          5
        );
      ink(
        pt(p => {
          p.moveTo(-220, -220);
          p.lineTo(-220, -150);
          for (let x = -220; x < 220; x += 88) p.quadraticCurveTo(x + 44, -96, x + 88, -150);
          p.lineTo(220, -220);
          p.closePath();
        }),
        GD,
        4.5
      );
    }),
    'c-vienna': hero('steinitz', 1, '#2C3F63', '#6F7FA6', t => {
      mug(-104, 34, 0.95, t);
      mug(106, 10, 0.8, t + 1);
      bits(26, t, 6, 40, 4, '#FFFFFF', 0.95, 3, 12, -200, 200);
    }),
    'c-golden': hero('alekhine', 1, '#C98F5E', '#F0DDB4', t => {
      box(-150, -120, 96, 120, '#F6EBD0', 5);
      rect(-148, -118, 92, 26, '#B0322A');
      txt('' + (1 + floor(mod(t * 6, 34))), -102, -52, 54, DK, 0);
      at(108, 10, 1, () => {
        box(-50, 0, 100, 18, '#8A5A34', 4.5);
        ln('M-34 0V-30M34 0V-20', 6);
        at(0, -26 + 3 * (mod(t * 4, 1) < 0.5 ? 1 : -1), 1, () => {
          box(-46, -5, 92, 10, GD, 4);
          ball(44, -10, 9, DK, 0);
        });
      });
    }),
    'c-coldwar': hero('tal', 1, '#2F4A40', '#7F9A66', t => {
      for (const [x, h] of [
        [-128, 200],
        [128, 220],
        [-74, 170],
        [82, 180]
      ])
        ink(
          pt(p => {
            for (let k = 0; k < 3; k++)
              poly(
                p,
                x - 46 + k * 9,
                140 - h * (0.1 + k * 0.26),
                x,
                140 - h * (0.5 + k * 0.24),
                x + 46 - k * 9,
                140 - h * (0.1 + k * 0.26)
              );
          }),
          '#4F7A5A',
          4
        );
      txt('2×2=5', 0, -122 + 4 * sin(t * 2), 42, '#F6EBD0', 4);
    }),
    'c-machines': hero('philidor', 1, '#2A3140', '#5F7391', t => comp(t, 0, 40, 0.46, 1, 0)),
    'c-phil': hero('plato', 1, '#8FB9CF', '#F6E8C6', () =>
      at(0, 60, 0.82, () =>
        ink(
          pt(p => {
            p.rect(-160, 40, 320, 200);
            for (let i = 0; i < 6; i++) p.rect(-150 + i * 55, -104, 24, 146);
            p.rect(-168, -128, 336, 24);
            poly(p, -182, -126, 0, -204, 182, -126);
          }),
          '#F1E6CC',
          6
        )
      )
    )
  });
  // вторая полка: редкие случаи и привычки
  const HATS = ['santa', 'crown', 'bico', 'turban', 'top', 'grad', 'robot', 'laurel'];
  const hatOwl = async () => {
    IM.hats = IM.hats || {};
    for (const h of HATS)
      IM.hats[h] =
        IM.hats[h] ||
        (await svgImg(
          Wear.face(h)
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" ')
            .replace(
              /(<svg[^>]*>)/,
              '$1<g stroke="#241c16" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'
            )
            .replace('</svg>', '</g></svg>'),
          480,
          480
        ));
  };
  Object.assign(AC, {
    ep: {
      k: 1,
      f: t => {
        bg('#9CC3CE', '#EFE3C2');
        cube(4, -168, -40, 336, '#EBD9B0', '#A87646');
        const u = mod(t, 3.4),
          a = ez(u * 1.5),
          b = ez((u - 1.1) * 1.7);
        live('p', 42, mix(-60, 76, a), 104, BK, t, {
          m: b > 0.6 ? 'x' : 'v',
          r: b > 0.6 ? 0.35 * ez((u - 1.5) * 3) : 0,
          w: a < 1 ? 9 : 0
        });
        live('p', mix(-52, 40, b), mix(96, 34, b), 116, WT, t, {
          j: sin(PI * b) * 34,
          arm: [
            [-30, -40],
            [32, -58]
          ]
        });
        if (b > 0.1 && b < 0.95) ln(`M-70 60Q-40 -10 ${mix(-52, 30, b)} ${mix(96, 20, b)}`, 4, '#B0322A');
      }
    },
    under: {
      k: 2,
      f: t => {
        bg('#5B3F66', '#B98A8E');
        rays(0, -10, 300, 14, 'rgba(255,246,220,.16)', t * 0.15);
        land(120, '#6B4526');
        box(-52, 84, 104, 40, '#C9A877', 5);
        live('n', 4, 88, 150, WT, t, {j: abs(sin(t * 3)) * 9});
        crown(-104, 112 + 2 * sin(t * 2), 1);
        crown(104, 116, 0.8, '#C9D0D6');
        live('p', -92, 74, 62, BK, t, {m: 'o', leg: 0});
      }
    },
    short: {
      k: 2,
      f: t => {
        bg('#D98A4E', '#F4D79B');
        rays(0, 0, 300, 12, 'rgba(255,255,255,.22)', t * 0.25);
        land(122, '#8A5A34');
        const u = mod(t, 2.4);
        // песочные часы едва начали сыпаться
        ink('M-34 -66H34Q34 -30 6 -2Q34 26 34 62H-34Q-34 26 -6 -2Q-34 -30 -34 -66Z', '#DCEBEE', 5);
        ink('M-26 -48H26Q22 -26 0 -6Q-22 -26 -26 -48Z', '#E2B64A', 0);
        ink(`M-22 60Q0 ${50 - 6 * u} 22 60Z`, '#E2B64A', 0);
        ln(`M0 -4V52`, 3, '#E2B64A');
        box(-46, -80, 92, 16, '#8E2F3C', 5);
        box(-46, 60, 92, 16, '#8E2F3C', 5);
        live('k', 104, 120, 118, BK, t, {m: 'x', r: 0.5, leg: 0});
        live('q', -98, 122, 128, WT, t, {
          arm: [
            [-28, -40],
            [34, -74 + 5 * sin(t * 6)]
          ]
        });
        txt('10', 0, -122, 58, '#F6EBD0', 6);
      }
    },
    mara: {
      k: 2,
      f: t => {
        bg('#8FC0CF', '#F2E2B4');
        for (let i = 0; i < 3; i++) puffs(mod(i * 150 - t * 16, 460) - 230, -96 + 24 * (i % 2), 0.7, '#F6F1E4', 3);
        ink('M-220 90Q-120 20 -30 78T220 56V220H-220Z', '#9BAE68', 5);
        ink('M-220 112H220V220H-220Z', '#C98F5E', 5);
        for (let i = 0; i < 6; i++) rect(mod(i * 90 - t * 120, 540) - 270, 148, 46, 8, '#F6EBD0');
        live('r', -6, 128, 150, WT, t, {
          w: 9,
          m: 'a',
          arm: [
            [-32, -36 + 9 * sin(t * 9)],
            [32, -36 - 9 * sin(t * 9)]
          ],
          hat: () => 0
        });
        ln('M-24 -4H26', 9, '#B0322A');
        for (let i = 0; i < 3; i++)
          ink(
            pt(p => el(p, 50 + i * 12, -22 + mod(t * 60 + i * 26, 60), 3.5, 6)),
            '#7FB3BE',
            2
          );
        flag(98, -66, 60, 42, t, '#F6EBD0', {cut: 1});
        ln('M98 -66V112', 6, '#6B4526');
        txt('80', -96, -86, 54, '#F2D58A', 6);
      }
    },
    phx: {
      k: 3,
      f: t => {
        bg('#3A1F2C', '#B4532F');
        rays(0, 30, 320, 18, 'rgba(255,214,120,.2)', t * 0.3);
        for (const m of [-1, 1])
          for (let i = 0; i < 6; i++) {
            const a = -0.2 - i * 0.2 + 0.07 * sin(t * 4 + i * 0.5),
              L = 142 - i * 11;
            ink(
              pt(p => el(p, m * cos(a) * L * 0.62, 24 + sin(a) * L * 0.62, L * 0.5, 15, m * a)),
              ['#E4694A', '#E98A3E', '#F2B95E'][i % 3],
              3.5
            );
          }
        for (let i = 0; i < 5; i++) flame(-88 + i * 44, 146, 2 + 0.5 * h1(i), t, i);
        live('k', 0, 112 - 5 * abs(sin(t * 2.4)), 168, GD, t, {leg: 0});
        for (let i = 0; i < 9; i++) disc(-120 + i * 30, 120 - mod(t * 50 + i * 37, 240), 3, '#F7E08A');
      }
    },
    g100: {
      k: 3,
      f: t => {
        bg('#2E4A3E', '#7E9A5A');
        rays(0, 0, 300, 16, 'rgba(255,246,220,.12)', t * 0.15);
        land(118, '#6B4526');
        const P = [-120, -72, 72, 120];
        P.forEach((x, i) =>
          live(['p', 'n', 'b', 'p'][i], x, 128, [84, 104, 108, 84][i], i % 2 ? BK : WT, t, {
            ph: i,
            j: abs(sin(t * 3 + i)) * 9
          })
        );
        cube(8, -56, 6, 112, '#EBD9B0', '#A87646');
        txt('100', 0, -76 + 4 * sin(t * 2), 96, '#F2D58A', 7);
        laurel(0, 58, 78, '#E2B64A');
      }
    },
    d100: {
      k: 3,
      f: t => {
        bg('#27406B', '#D9A46E');
        disc(0, 60, 74, '#F7D98A');
        rays(0, 60, 320, 18, 'rgba(255,240,200,.2)', t * 0.16);
        ink('M-220 96Q-90 66 0 92T220 84V220H-220Z', '#7E9A5A', 5);
        live('p', 0, 128, 170, WT, t, {
          w: 5,
          arm: [
            [-28, -34],
            [20, -36]
          ],
          hat: Y => hat2(Y, 0.92)
        });
        for (const [x, y, a] of [
          [-104, 118, -0.12],
          [106, 118, 0.1]
        ])
          at(
            x,
            y,
            1,
            () => {
              box(-32, -62, 64, 62, '#F6EBD0', 4);
              box(-32, -62, 64, 17, '#B0322A', 4);
              for (let i = 0; i < 9; i++)
                disc(
                  -19 + (i % 3) * 19,
                  -34 + floor(i / 3) * 13,
                  3.4,
                  i / 9 < mod(t * 0.3, 1.2) ? '#B0322A' : '#C9B78E'
                );
            },
            1,
            a
          );
        txt('100', 0, -118, 66, '#F2D58A', 6);
      }
    },
    paper: {
      k: 2,
      f: t => {
        bg('#F2C878', '#FBE9BE');
        ball(-88, -86, 36, '#F6A94A', 5);
        rays(-88, -86, 280, 14, 'rgba(255,255,255,.28)', t * 0.2);
        land(108, '#8A5A34');
        mug(104, 122, 0.95, t);
        at(
          -14,
          36,
          1,
          () => {
            box(-84, -92, 168, 190, '#F6EFDC', 5);
            ln('M-84 -56H84', 3);
            txt('CHESS', 0, -73, 28, DK, 0);
            cube(4, -70, -44, 76, '#EBD9B0', '#8A6A44');
            men('n', -42, 28, 40, WT);
            men('k', 12 - 28, -8, 34, BK);
            for (let i = 0; i < 5; i++) ln(`M22 ${-38 + i * 15}H${i === 4 ? 48 : 70}`, 4, '#B9A477');
            for (let i = 0; i < 3; i++) ln(`M-70 ${50 + i * 15}H${i === 2 ? 10 : 70}`, 4, '#B9A477');
          },
          1,
          -0.07 + 0.02 * sin(t * 1.6)
        );
      }
    },
    rev: {
      k: 2,
      f: t => {
        bg('#3C5A66', '#A9C4B4');
        cube(6, -132, -92, 210, '#EBD9B0', '#A87646');
        men('p', -80, 88, 38, WT);
        men('q', 24, -20, 44, BK);
        const u = 0.5 + 0.5 * sin(t * 1.1),
          x = mix(-60, 26, u),
          y = mix(52, -28, u);
        g.save();
        g.beginPath();
        g.arc(x, y, 58, 0, TAU);
        g.clip();
        g.translate(x, y);
        g.scale(1.6, 1.6);
        g.translate(-x, -y);
        cube(6, -132, -92, 210, '#F6EBD0', '#B9824E');
        men('p', -80, 88, 38, WT);
        men('q', 24, -20, 44, BK);
        g.restore();
        lens(x, y, 58, 0.8);
        ink('M70 112L132 22L150 34L88 124L64 134Z', '#B0322A', 4);
        ink('M70 112L88 124L64 134Z', '#F1D9B0', 3.5);
        txt('!?', 112, -88, 66, '#F2D58A', 6);
      }
    },
    hat: {
      k: 2,
      pre: hatOwl,
      f: t => {
        bg('#5A2F3C', '#C98A5E');
        for (const m of [-1, 1])
          ink(
            pt(p => {
              p.moveTo(m * 220, -200);
              p.lineTo(m * 96, -200);
              p.quadraticCurveTo(m * 100, 0, m * 146, 30);
              p.quadraticCurveTo(m * 116, 90, m * 128, 200);
              p.lineTo(m * 220, 200);
              p.closePath();
            }),
            '#8E2F3C',
            5
          );
        land(130, '#6B4526');
        const n = floor(t / 1.1) % HATS.length,
          u = mod(t, 1.1),
          k = 1 + 0.09 * sin(PI * cl(u * 5)),
          i = IM.hats && IM.hats[HATS[n]],
          s = 262;
        oval(0, 134, 74, 13, 'rgba(36,28,22,.35)', 0);
        if (i) {
          g.save();
          g.translate(0, 138);
          g.scale(1 / k, k);
          g.drawImage(i, -s / 2, -s * 0.97, s, s);
          g.restore();
        }
        for (let i = 0; i < 4; i++)
          star([-100, 98, -84, 92][i], [-70, -84, 34, 30][i], 9 + 3 * sin(t * 4 + i), '#F7E08A', 0, 2.5);
      }
    },
    owl: {
      k: 1,
      owl: 1,
      f: t => {
        bg('#1F3A4A', '#5F8A8E');
        stars(40, t, 380, 6);
        land(118, '#6B4526');
        owl(-64, 128, 150, t, 0.8);
        live('p', 88, 126, 124, WT, t, {
          fl: -1,
          say: mod(t, 4) > 2,
          arm: [
            [-26, -40],
            [30, -56 + 6 * sin(t * 5)]
          ]
        });
        const a = mod(t, 4) < 2;
        const X = a ? -26 : 34;
        ink(
          pt(p => {
            p.moveTo(X - 66, -132);
            p.quadraticCurveTo(X, -154, X + 66, -132);
            p.quadraticCurveTo(X + 84, -96, X + 60, -66);
            p.lineTo(X + (a ? -14 : 40), -62);
            p.lineTo(X + (a ? -44 : 60), -34);
            p.lineTo(X + (a ? -40 : 14), -62);
            p.quadraticCurveTo(X - 84, -70, X - 66, -132);
            p.closePath();
          }),
          '#F6EBD0',
          4.5
        );
        for (let i = 0; i < 3; i++) disc(X - 26 + i * 26, -98 - 5 * max(0, sin(t * 6 - i)), 7.5, '#8A5A34');
      }
    },
    sk: {
      k: 1,
      f: t => {
        bg('#C9B78E', '#F1E4C4');
        for (const y of [-34, 96]) {
          box(-170, y, 340, 16, '#8A5A34', 5);
        }
        const C = ['#F6EBD0', '#D9A0B4', '#93B9D8', '#5A463C', '#E2B64A', '#7E9A5A', '#A391BB', '#B0322A'];
        'nqkbprkn'.split('').forEach((k, i) => {
          const x = -108 + (i % 4) * 72,
            y = i < 4 ? -36 : 94,
            j = abs(sin(t * 2.2 + i * 0.8)) > 0.97 ? 5 : 0;
          live(k, x, y - j, k === 'p' ? 74 : 88, C[i], t, {ph: i, leg: 0});
        });
        lens(mix(-90, 90, 0.5 + 0.5 * sin(t * 0.9)), 10, 34, 0.9);
      }
    },
    mus: {
      k: 1,
      f: t => {
        bg('#7C4A5E', '#E0A66A');
        rays(-20, 40, 300, 12, 'rgba(255,246,220,.16)', t * 0.2);
        land(120, '#5A3524');
        box(-104, 66, 132, 56, '#8A5A34', 5);
        oval(-38, 66, 60, 13, '#2B2A33', 4);
        g.save();
        g.translate(-38, 66);
        g.scale(1, 0.22);
        g.rotate(t * 2.4);
        disc(0, 0, 18, '#B0322A');
        disc(9, 0, 4, '#F6EBD0');
        g.restore();
        ln('M-14 62Q10 44 -6 6', 7, '#C9D0D6');
        ink(
          pt(p => {
            p.moveTo(-10, 10);
            p.quadraticCurveTo(-30, -60, -118, -104);
            p.quadraticCurveTo(-40, -150, 66, -112);
            p.quadraticCurveTo(20, -50, 6, 10);
            p.closePath();
          }),
          '#E2B64A',
          5
        );
        ink(
          pt(p => el(p, -26, -110, 94, 20, 0.02)),
          '#A8792B',
          5
        );
        live('p', 104, 126, 112, WT, t, {
          w: 0,
          j: abs(sin(t * 4)) * 12,
          a: 0.12 * sin(t * 4),
          arm: [
            [-28, -52],
            [28, -52]
          ]
        });
        for (let i = 0; i < 3; i++) {
          const u = mod(t * 0.45 + i / 3, 1),
            x = 30 + 96 * u + 10 * sin(t * 3 + i),
            y = -60 - 90 * u;
          g.globalAlpha = sin(PI * u);
          ln(`M${x + 8} ${y}V${y - 34}l14 8`, 5, '#F6EBD0');
          ink(
            pt(p => el(p, x, y, 9, 6.5, -0.3)),
            '#F6EBD0',
            3
          );
          g.globalAlpha = 1;
        }
      }
    },
    night: {
      k: 1,
      f: t => {
        bg('#141C33', '#3B4668');
        g.save();
        g.translate(0, -190);
        stars(60, t, 380, 9);
        g.restore();
        disc(92, -98, 38, '#F6E9BF');
        disc(76, -108, 34, '#1B2540');
        land(116, '#5A3524');
        cube(5, -92, 36, 82, '#EBD9B0', '#A87646');
        men('k', -70, 74, 30, WT);
        men('q', -28, 98, 30, BK);
        g.globalAlpha = 0.18 + 0.03 * sin(t * 9);
        disc(30, 40, 112, '#F7D98A');
        g.globalAlpha = 1;
        box(18, 70, 24, 50, '#F6EBD0', 4);
        flame(30, 70, 1.7, t, 1);
        live('p', 100, 126, 120, WT, t, {
          m: mod(t, 5) > 3.6 ? 'z' : 'v',
          fl: -1,
          arm: [
            [-24, -34],
            [18, -50]
          ],
          hat: Y => {
            ink(
              `M-19 ${Y - 9}Q-10 ${Y - 40} 20 ${Y - 34}Q36 ${Y - 28} 36 ${Y - 6}Q28 ${Y - 20} 17 ${Y - 9}Z`,
              '#3E5C92',
              3
            );
            ball(36, Y - 4, 4.5, '#F2D58A', 2.4);
          }
        });
      }
    }
  });
  // удачный миг для неподвижной картинки
  for (const [k, s] of Object.entries({od: 1.2, s100: 5, run: 1.9, 'c-golden': 5.6, day: 4.8})) AC[k].s = s;
  AC['c-golden'].k = AC['c-coldwar'].k = AC['c-machines'].k = AC['c-phil'].k = 2;
  const RIM = {
    1: ['#8A5233', '#D9A06A', '#F0C796'],
    2: ['#7C858F', '#C9D0D6', '#F1F4F6'],
    3: ['#A8792B', '#E9BF5A', '#FBE9AE']
  };
  const badge = (c, id, t) => {
    const a = AC[id],
      s = c.width / 400;
    g = c.getContext('2d');
    V = 220;
    SH = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    g.setTransform(s, 0, 0, s, c.width / 2, c.height / 2);
    g.globalAlpha = 1;
    g.lineJoin = g.lineCap = 'round';
    const [d, m, l] = RIM[a.k];
    disc(0, 0, 198, DK);
    disc(0, 0, 192, m);
    g.save();
    g.beginPath();
    g.arc(0, 0, 192, 0, TAU);
    g.clip();
    rays(0, 0, 200, 3, l, 0.5 + 0.5 * sin(t * 0.8), 0.24);
    g.restore();
    for (let i = 0; i < 40; i++) disc(cos((i * TAU) / 40) * 181, sin((i * TAU) / 40) * 181, 3.6, d);
    disc(0, 0, 171, DK);
    g.save();
    g.beginPath();
    g.arc(0, 0, 166, 0, TAU);
    g.clip();
    a.f(t);
    g.restore();
  };
  const readyB = (id, px = 420) =>
    Promise.all([
      ...(AC[id].ids || []).map(i => load(i, px)),
      ...(AC[id].owl ? [loadOwl()] : []),
      ...(AC[id].pre ? [AC[id].pre()] : [])
    ]);
  // ---------- средняя сцена: у каждой кампании своё происшествие ----------
  const dust = (x, y, k, s = 1, c = '#E9D3A2') => {
    if (k <= 0 || k >= 1) return;
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU + h1(i),
        r = (40 + 210 * ez(k * 1.3)) * s * (0.35 + 0.8 * h1(i + 5)),
        q = cl(k * 6) * (1 - ez((k - 0.25 - 0.3 * h1(i + 2)) / 0.45));
      if (q > 0.03)
        puffs(
          x + cos(a) * r,
          y + sin(a) * r * 0.42 - 90 * k * s,
          (0.7 + 0.7 * h1(i + 3)) * s * q,
          i % 3 ? c : '#F6EBD0',
          3.5
        );
    }
  };
  const boom = (x, y, k, s = 1, c = '#F7E08A') => {
    if (k <= 0 || k >= 1) return;
    g.globalAlpha = 1 - k;
    ink(starP(x, y, 190 * s * ez(k * 2), k, 0.5, 9), c, 5);
    ink(starP(x, y, 110 * s * ez(k * 2), -k, 0.5, 8), '#FFFDF4', 3);
    g.globalAlpha = 1;
  };
  // тело летит по дуге и кувыркается: k от 0 до 1
  const fly = (k, x0, y0, x1, y1, h) => [mix(x0, x1, k), mix(y0, y1, k) - sin(PI * cl(k)) * h];
  const shake = (t, a, b, p = 14) => {
    const k = t > a && t < b ? 1 - (t - a) / (b - a) : 0;
    g.translate(sin(t * 61) * p * k, cos(t * 53) * p * k);
  };
  const ACT = {
    india: t => {
      shake(t, 2.1, 2.9);
      sky([0, '#F2A95A'], [1, '#FBE3A4']);
      ball(0, 330, 120, '#FBEBB8', 0);
      hill(610, 50, 1.6, '#E0995A', -t * 14);
      hill(690, 34, 4, '#C98247', -t * 26);
      rect(-V - 80, 740, 2 * V + 160, 240, '#B06C38');
      ln(`M${-V - 80} 740H${V + 80}`, 5);
      const k = ez(t / 2.2),
        W = V + 260;
      if (t < 2.6)
        for (const m of [-1, 1]) {
          const X = m * mix(W, 150, k),
            c = m < 0 ? '#F1DDB0' : '#7A2F2A';
          at(
            X + m * 250,
            800,
            1.35,
            () => {
              ink(horse(t * 13), m < 0 ? '#8E5A34' : '#3E2E2A', 3);
              disc(68, -116, 2.4, DK);
            },
            -m
          );
          live('n', X + m * 262, 690, 90, c, t, {leg: 0, m: 'a', fl: m, a: 0.1 * sin(t * 13)});
          at(
            X,
            812,
            1.7,
            () => {
              ink(elephant(t * 9), m < 0 ? '#B4B9BE' : '#70757C', 3);
              disc(56, -116, 3, DK);
              ink('M58 -84C66 -78 78 -78 86 -86 78 -70 62 -70 54 -76Z', '#F6EBD0', 2.2);
              ink(
                pt(p => p.rect(-40, -146, 62, 40)),
                m < 0 ? '#B0322A' : '#2E5E86',
                3
              );
            },
            -m
          );
          live('k', X + m * 14, 570, 130, c, t, {
            leg: 0,
            m: 'a',
            arm: [
              [-24, -40],
              [30, -70 + 6 * sin(t * 12)]
            ],
            fl: -m
          });
          for (let i = 0; i < 4; i++)
            live('p', X - m * (150 + i * 62), 850 + (i % 2) * 20, 92, c, t, {
              w: 15,
              ph: i,
              m: 'a',
              fl: -m,
              arm: [
                [-18, -30],
                [30, -46]
              ]
            });
        }
      const z = t - 2.15;
      if (z > 0) {
        for (let i = 0; i < 7; i++) {
          const q = cl(z / 1.5 - i * 0.05),
            m = i % 2 ? 1 : -1,
            [x, y] = fly(q, 0, 760, m * (160 + i * 74), 850, 380 - i * 20);
          if (q > 0 && q < 1)
            live('prnpbpr'[i], x, y, 96, m < 0 ? '#F1DDB0' : '#7A2F2A', t, {m: 'o', r: m * q * 9, leg: 0});
        }
        boom(0, 700, z / 0.6, 1.5);
        dust(0, 790, z / 1.9, 2.2);
      }
      if (t > 3.1) {
        const e = ez((t - 3.1) / 0.6);
        at(0, 830 + 260 * (1 - e), 1.9, () => {
          ink(elephant(t * 2), '#B4B9BE', 3);
          disc(56, -116, 3, DK);
          ink('M58 -84C66 -78 78 -78 86 -86 78 -70 62 -70 54 -76Z', '#F6EBD0', 2.2);
        });
        live('p', -10, 590 + 260 * (1 - e), 160, '#F1DDB0', t, {
          j: abs(sin(t * 7)) * 18,
          arm: [
            [-30, -56],
            [30, -76]
          ]
        });
        g.save();
        g.translate(48, 408 + 260 * (1 - e));
        ln('M0 70V-90', 8, '#8A5A34');
        flag(2, -90, 110, 62, t, '#B0322A', {cut: 1});
        g.restore();
      }
    },
    baghdad: t => {
      sky([0, '#16233F'], [0.7, '#4A4A78'], [1, '#B07A7A']);
      stars(130, t, 700, 3);
      const mx = V * 0.45;
      glow(mx, 230, 260, '#f6e9bf', 0.35);
      ball(mx, 230, 92, '#F6E9BF', 0);
      disc(mx - 24, 212, 12, '#E2D2A0');
      disc(mx + 26, 256, 17, '#E2D2A0');
      for (const [sp, y, c, s, w] of [
        [50, 760, '#3A3A66', 0.8, 620],
        [130, 850, '#2A2A4E', 1.25, 760]
      ]) {
        g.fillStyle = c;
        const p = new Path2D(),
          o = mod(t * sp, w);
        for (let i = -2; i < 4; i++) {
          const x = i * w - o;
          p.rect(x - 260, y, w, 240);
          dome(p, x, y + 2, 84 * s);
          dome(p, x + 230 * s, y + 2, 54 * s);
          minaret(p, x - 150 * s, y + 20, 230 * s, 16 * s);
          minaret(p, x + 380 * s, y + 20, 190 * s, 14 * s);
        }
        g.fill(p);
      }
      const X = mix(-V - 200, 0, ez(t / 1.6)) + (t > 3.7 ? (t - 3.7) ** 2 * 900 : 0),
        Y = 560 + 34 * sin(t * 2.1),
        a = 0.07 * sin(t * 2.1 + 1);
      for (let i = 0; i < 12; i++)
        star(X - 260 - i * 46 - mod(t * 160, 46), Y + 40 + 26 * sin(t * 3 + i), 11 - i * 0.7, '#F7E08A', t * 3 + i, 0);
      at(
        X,
        Y,
        1,
        () => {
          live('r', -190, 26 + 10 * sin(t * 6), 118, '#7A2F2A', t, {
            m: 'o',
            leg: 0,
            a: -0.2,
            arm: [
              [-26, -60],
              [26, -60]
            ]
          });
          bust('suli', -20, 40, 270, t, {still: 1});
          live('p', 178, 22 + 10 * sin(t * 6 + 2.6), 116, '#F1DDB0', t, {
            leg: 0,
            arm: [
              [-30, -60],
              [30, -66]
            ],
            hat: y => {
              ink(`M-19 ${y - 7}Q-22 ${y - 27} 0 ${y - 28}Q22 ${y - 27} 19 ${y - 7}Z`, '#F6EBD0', 2.6);
              ball(0, y - 16, 3.6, '#B0322A', 2);
            }
          });
          const F = x => 24 + 16 * sin(x * 0.017 - t * 6),
            p = new Path2D();
          p.moveTo(-290, F(-290));
          for (let x = -290; x <= 290; x += 20) p.lineTo(x, F(x));
          for (let x = 290; x >= -290; x -= 20) p.lineTo(x, F(x) + 44);
          p.closePath();
          ink(p, '#B0322A', 5);
          for (let i = 0; i < 14; i++)
            for (let j = 0; j < 2; j++)
              if ((i + j) % 2) {
                const x = -268 + i * 39;
                g.fillStyle = '#F2D79A';
                g.beginPath();
                g.moveTo(x, F(x) + 5 + j * 17);
                g.lineTo(x + 39, F(x + 39) + 5 + j * 17);
                g.lineTo(x + 39, F(x + 39) + 22 + j * 17);
                g.lineTo(x, F(x) + 22 + j * 17);
                g.fill();
              }
          for (const m of [-1, 1])
            for (let i = 0; i < 4; i++)
              ln(`M${m * 290} ${F(m * 290) + 4 + i * 12}l${m * 24} ${7 + 6 * sin(t * 9 + i)}`, 4, '#E2B64A');
        },
        1,
        a
      );
    },
    china: t => {
      sky([0, '#3B2A4E'], [0.6, '#A8432F'], [1, '#F2B95E']);
      stars(60, t, 380, 6);
      peaks(720, 300, 5, '#5E2E44', 6);
      for (const [x, s] of [
        [-V + 90, 1.5],
        [V - 80, 1.25]
      ])
        ink(
          pt(p => pagoda(p, x, 830, s, 5)),
          '#7E2F22',
          5
        );
      hill(820, 18, 3, '#3E2A2E', 0, 1, 5);
      for (let i = 0; i < 7; i++) {
        const x = (h1(i + 2) - 0.5) * 1.7 * V + 14 * sin(t + i),
          y = mod(900 - t * 70 * (0.6 + 0.6 * h1(i)) - h1(i + 9) * 900, 980) - 40,
          s = 0.7 + 0.5 * h1(i + 5);
        glow(x, y, 90 * s, '#ffb65a', 0.5);
        at(x, y, s, () => {
          ink('M-24 -28Q-32 0 -20 28H20Q32 0 24 -28Z', '#F2954A', 3.5);
          ln('M-22 -28H22M-18 28H18', 5, '#7E2F22');
        });
      }
      for (let i = 0; i < 3; i++) {
        const z = mod(t * 0.8 + i * 0.37, 1.1),
          x = [-0.5, 0.55, 0.1][i] * V,
          y = [230, 180, 120][i];
        if (z < 1) {
          g.globalAlpha = 1 - z;
          for (let a = 0; a < 14; a++) {
            const r = 130 * ez(z * 1.4);
            disc(
              x + cos((a * TAU) / 14) * r,
              y + sin((a * TAU) / 14) * r + 60 * z * z,
              6 * (1 - z) + 2,
              ['#F7E08A', '#7FD08A', '#8FC0E0'][i]
            );
          }
          g.globalAlpha = 1;
        }
      }
      // дракон: голова ведёт, кольца повторяют её путь
      const P = u => [sin(u * 1.35) * min(V * 0.78, 520), 420 + 190 * sin(u * 2.1 + 0.6) - 40 * cos(u)],
        u = t * 1.25 + 0.4,
        N = 30;
      const pe = P(u + 0.3);
      glow(pe[0], pe[1], 110, '#fff2b0', 0.7);
      ball(pe[0], pe[1], 24, '#FFF6D8', 4);
      for (let i = N; i > 0; i--) {
        const [x, y] = P(u - i * 0.062),
          [X, Y] = P(u - i * 0.062 + 0.03),
          a = atan2(Y - y, X - x),
          r = 50 * (1 - (i / N) ** 2 * 0.75);
        at(
          x,
          y,
          1,
          () => {
            ink(
              pt(p => poly(p, -14, -r * 0.8, 4, -r * 1.55, 16, -r * 0.8)),
              '#F2C15A',
              3.5
            );
            ball(0, 0, r, i % 2 ? '#3F8A5E' : '#4FA070', 4);
            oval(0, r * 0.45, r * 0.62, r * 0.36, '#F2D79A', 0);
          },
          1,
          a
        );
        if (i === 9 || i === 20)
          at(
            x,
            y,
            1,
            () => {
              ln('M0 30Q-20 70 10 86', 14);
              ln('M0 30Q-20 70 10 86', 7, '#4FA070');
              for (const q of [-14, 0, 14]) ln(`M10 86l${10 + q} 14`, 5, '#F6EBD0');
            },
            1,
            a + 0.3 * sin(t * 5 + i)
          );
      }
      const [hx, hy] = P(u),
        [nx, ny] = P(u + 0.03),
        ha = atan2(ny - hy, nx - hx),
        fl = cos(ha) < 0 ? -1 : 1;
      at(
        hx,
        hy,
        1.15,
        () => {
          ln(`M-30 -40Q-70 -90 -96 ${-86 + 8 * sin(t * 6)}M-16 -48Q-44 -110 -66 -116`, 13);
          ln(`M-30 -40Q-70 -90 -96 ${-86 + 8 * sin(t * 6)}M-16 -48Q-44 -110 -66 -116`, 6, '#F2C15A');
          ink('M-58 -30Q-30 -64 14 -48L84 -26Q102 -14 88 2L30 8 92 22Q90 44 60 44L0 50Q-60 50 -58 -30Z', '#4FA070', 5);
          ink('M34 8l10 13 10 -10 11 12 9 -9', '#FFFDF4', 3);
          ball(20, -30, 14, '#FFFDF4', 4);
          disc(25, -30, 6, DK);
          ln('M2 -50L34 -44', 6);
          ln(
            `M80 -14Q120 ${-30 + 14 * sin(t * 4)} 140 ${10 + 20 * sin(t * 4 + 1)}M80 -8Q110 20 128 ${46 + 16 * sin(t * 4 + 2)}`,
            4,
            '#F2C15A'
          );
          ink(`M-58 -20Q-110 -30 -118 ${10 * sin(t * 7)}Q-96 6 -104 34Q-70 20 -54 30Z`, '#E4694A', 4);
        },
        fl,
        fl > 0 ? ha : PI - ha
      );
      ['p', 'r', 'b', 'p', 'n'].forEach((k, i) =>
        live(k, (i - 2) * min(150, V * 0.36), 890, 116, i % 2 ? '#4A3A33' : '#F1DDB0', t, {
          m: 'o',
          ph: i,
          j: abs(sin(t * 6 + i)) * 16,
          ly: -0.9,
          lx: hx / 500,
          arm: [
            [-28, -62],
            [28, -62]
          ]
        })
      );
    },
    spain: t => {
      shake(t, 2.2, 2.8, 16);
      sky([0, '#F1E2BC'], [1, '#E6D0A0']);
      for (const s of [-1, 1]) {
        box(s * (V + 6) - (s > 0 ? 70 : 0), -10, 70, 920, '#B0322A', 5);
        for (let i = 0; i < 9; i++) ball(s * (V - 28), 50 + i * 100, 17, i % 2 ? '#E2B64A' : '#2E5E86', 4);
      }
      ln('M0 0V900', 26, 'rgba(120,80,40,.18)');
      box(-V + 90, 60, 2 * V - 180, 180, '#8FB3C6', 6);
      for (let i = 0; i < 5; i++)
        live(
          'pbpqp'[i],
          (i - 2) * min(130, V * 0.3),
          236,
          106,
          ['#F6EBD0', '#E4694A', '#E2B64A', '#F6EBD0', '#96AF6C'][i],
          t,
          {
            leg: 0,
            ph: i,
            m: t > 2.2 ? 'o' : 'v',
            j: abs(sin(t * 8 + i)) * (t > 2.2 ? 22 : 8),
            arm: [
              [-26, -62],
              [26, -62]
            ]
          }
        );
      box(-V + 80, 236, 2 * V - 160, 34, '#B0322A', 5);
      rect(-V + 70, 800, 2 * V - 140, 100, '#9BAE68');
      ln(`M${-V + 70} 800H${V - 70}`, 5);
      const k = ez(t / 2.25),
        z = t - 2.25;
      for (const m of [-1, 1]) {
        const lose = m > 0,
          X = z < 0 ? m * mix(V + 160, 130, k) : m * (130 - min(1, z) * (lose ? -10 : 330)),
          c = m < 0 ? '#F6EBD0' : '#4A3A33',
          col = m < 0 ? '#2E5E86' : '#B0322A';
        at(
          X,
          836,
          1.9,
          () => {
            ink(horse(t * 14), m < 0 ? '#D9CFC0' : '#5A3E2A', 3);
            ink('M-44 -92Q-10 -84 24 -92L30 -52Q-8 -40 -50 -52Z', col, 3);
            disc(68, -116, 2.4, DK);
          },
          -m
        );
        if (z < 0 || !lose) {
          at(
            X,
            668 + 8 * sin(t * 14),
            1,
            () => {
              live('r', 0, 0, 150, c, t, {
                leg: 0,
                m: 'a',
                arm: [
                  [-26, -30],
                  [36, -34]
                ]
              });
              ln('M-40 -58L300 -44', 12);
              ln('M-40 -58L300 -44', 6, '#C9942F');
              ink('M-52 -86l34 -6 4 40q-8 22 -20 28q-16 -8 -20 -30Z', col, 4);
            },
            -m,
            m * 0.04
          );
        } else {
          const q = cl(z / 1.3),
            [x, y] = fly(q, 130, 620, V - 130, 850, 330);
          live('r', x, y, 150, c, t, {
            leg: 0,
            m: q < 1 ? 'o' : 'x',
            r: q < 1 ? q * 7 : 1.5,
            arm: [
              [-30, -60],
              [30, -60]
            ]
          });
        }
      }
      if (z > 0) {
        boom(40, 600, z / 0.55, 1.4);
        for (let i = 0; i < 8; i++) {
          const q = cl(z / 1.1),
            a = i * 0.8;
          if (q < 1)
            at(
              40 + cos(a) * 330 * q,
              600 + sin(a) * 260 * q + 380 * q * q,
              1,
              () => rect(-26, -4, 52, 8, '#C9942F'),
              1,
              a + q * 9
            );
        }
        dust(90, 830, z / 1.4, 1.2, '#D9C79A');
      }
    },
    renaissance: t => {
      shake(t, 1.0, 3.6, 7);
      sky([0, '#EFE0B8'], [1, '#C9D3A0']);
      rays(0, 300, 1300, 20, 'rgba(255,255,255,.28)', t * 0.2);
      const Q = board(0, 890, min(2 * V * 1.15, 1300), 560, 0.9, {l: '#F0E2BE', d: '#7E9C6A', edge: DK});
      const T0 = [
          [1.2, 1, 6, 'r'],
          [1.55, 4, 6.4, 'n'],
          [1.95, 6.4, 5.4, 'b'],
          [2.3, 5, 3.6, 'p'],
          [2.6, 2, 3.2, 'r'],
          [2.95, 0.8, 1.8, 'p'],
          [3.3, 4, 1.6, 'n']
        ],
        path = [[0.5, 3, 0.2], ...T0];
      let i = 0;
      while (i < path.length - 1 && t > path[i + 1][0]) i++;
      const A = path[i],
        B = path[min(i + 1, path.length - 1)],
        z = A === B ? 1 : ez((t - A[0]) / (B[0] - A[0])),
        qu = mix(A[1], B[1], z),
        qv = mix(A[2], B[2], z),
        [X, Y, s] = Q(qu, qv);
      const L = T0.map(([a, u, v, k]) => ({a, u, v, k, y: Q(u, v)[1]})).sort((a, b) => a.y - b.y);
      const dq = () => {
        const run = t > 0.6 && t < 3.5,
          a = run ? t * 22 : 0;
        if (run)
          for (let j = 1; j < 6; j++) {
            g.globalAlpha = 0.22 - j * 0.035;
            const zz = max(0, z - j * 0.12),
              [x, y, q] = Q(mix(A[1], B[1], zz), mix(A[2], B[2], zz));
            men('q', x, y, 220 * q, GD);
          }
        g.globalAlpha = 1;
        at(X, Y, 1, () => {
          g.scale(run ? 0.55 + 0.45 * abs(cos(a)) : 1, 1);
          live('q', 0, 0, 220 * s * (t < 0.6 ? 0.5 + 0.5 * ez(t / 0.6) : 1), GD, t, {
            leg: 0,
            m: t < 0.6 ? 'v' : run ? 'a' : 'v',
            arm: run
              ? [
                  [-34, -40],
                  [34, -40]
                ]
              : [
                  [-26, -34],
                  [32, -76]
                ]
          });
        });
        if (run)
          for (let j = 0; j < 3; j++)
            ln(
              pt(p => p.ellipse(X, Y - 50 * j - 24, 80 - j * 12, 18, 0, a + j, a + j + 4)),
              5,
              '#FFFDF4'
            );
      };
      let done = 0;
      for (const o of L) {
        if (!done && Y < o.y) {
          dq();
          done = 1;
        }
        const q = (t - o.a) / 1.1,
          [x, y, f] = Q(o.u, o.v);
        if (q < 0)
          live(o.k, x, y, 170 * f, '#4A3A33', t, {
            m: t > o.a - 0.5 ? 'o' : '-',
            ph: o.u,
            arm:
              t > o.a - 0.5
                ? [
                    [-28, -60],
                    [28, -60]
                  ]
                : null
          });
        else if (q < 1) {
          const m = o.u < 4 ? -1 : 1,
            [a, b] = fly(q, x, y, x + m * (V + 200), y - 300, 330);
          live(o.k, a, b, 170 * f * (1 + q * 0.5), '#4A3A33', t, {
            m: 'x',
            leg: 0,
            r: m * q * 12,
            arm: [
              [-30, -50],
              [30, -50]
            ]
          });
          boom(x, y - 80 * f, q * 2.6, 0.8 * f);
        }
      }
      if (!done) dq();
      if (t > 3.5) {
        rays(X, Y - 120, 220, 10, 'rgba(242,193,90,.5)', t);
        confetti(t, 50, 2 * V, 1000);
      }
    },
    enlight: t => {
      sky([0, '#5E3A4A'], [1, '#3E2A38']);
      for (const s of [-1, 1]) {
        const x = s * min(V - 40, 560);
        ink(
          pt(p => {
            p.moveTo(x + s * 220, 0);
            p.lineTo(x - s * 60, 0);
            p.bezierCurveTo(x - s * 40, 300, x + s * 10, 500, x - s * 20, 900);
            p.lineTo(x + s * 220, 900);
            p.closePath();
          }),
          '#B0322A',
          6
        );
      }
      glow(0, 300, 520, '#ffcf8a', 0.35);
      rect(-V - 80, 840, 2 * V + 160, 80, '#2A1C22');
      const op = ez((t - 0.9) / 0.6) * (1 - ez((t - 3.5) / 0.3)),
        w = min(2 * V - 90, 640),
        arm = seg(t, 2.3, 2.9);
      bust('turk', 0, 470, 400, t, {a: 0.02 * sin(t * 6)});
      box(-w / 2, 470, w, 370, '#8A5A34', 6);
      box(-w / 2 - 16, 452, w + 32, 34, '#A5763F', 5);
      rect(-w / 2 + 22, 506, w - 44, 312, '#241712');
      // шестерни
      const gear = (x, y, r, a, c) =>
        at(
          x,
          y,
          1,
          () => {
            ink(
              pt(p => {
                const n = 10;
                for (let i = 0; i < n * 2; i++) {
                  const b = (i * PI) / n,
                    R = i % 2 ? r : r * 0.78;
                  p.lineTo(cos(b - 0.1) * R, sin(b - 0.1) * R);
                  p.lineTo(cos(b + 0.1) * R, sin(b + 0.1) * R);
                }
                p.closePath();
              }),
              c,
              4
            );
            ball(0, 0, r * 0.4, '#5A3524', 3.5);
            disc(0, 0, r * 0.1, DK);
          },
          1,
          a
        );
      g.save();
      g.beginPath();
      g.rect(-w / 2 + 22, 506, w - 44, 312);
      g.clip();
      gear(-w * 0.3, 600, 74, t * 2, '#E2B64A');
      gear(-w * 0.3 + 104, 690, 56, -t * 2.7, '#C9942F');
      gear(-w * 0.34, 754, 48, t * 3.2, '#B0764A');
      glow(w * 0.24, 690, 180, '#ffb65a', 0.7);
      flame(w * 0.38, 770, 1.3, t);
      box(w * 0.38 - 8, 770, 16, 40, '#F6EBD0', 3);
      live('p', w * 0.18, 812, 190, '#F6EBD0', t, {
        m: t < 1.8 ? 'v' : 'o',
        lx: t < 1.8 ? 0 : -0.9,
        arm: [
          [-34, -44 + 12 * sin(t * 7)],
          [26, -64]
        ]
      });
      g.restore();
      for (const m of [-1, 1]) {
        const q = (w / 2 - 22) * (1 - op * 0.86),
          x = m > 0 ? w / 2 - 22 - q : -w / 2 + 22;
        box(x, 506, q, 312, '#7A4A2A', 5);
        if (q > 60) {
          box(x + 18, 530, q - 36, 264, '#8A5A34', 4);
          ball(m > 0 ? x + 24 : x + q - 24, 662, 9, '#E2B64A', 3);
        }
      }
      // рука переставляет фигуру
      men('k', -60, 452, 96, '#4A3A33');
      men('r', 130, 452, 80, '#4A3A33');
      const hx = mix(170, 20, arm),
        hy = 400 - sin(PI * arm) * 110;
      men('q', hx, hy + 52, 100, WT);
      ln(`M150 360Q${hx + 90} ${hy - 60} ${hx} ${hy - 20}`, 40);
      ln(`M150 360Q${hx + 90} ${hy - 60} ${hx} ${hy - 20}`, 30, '#B0322A');
      ball(hx, hy - 22, 20, '#C98F62', 4);
      const nx = -min(V - 110, 440);
      bust('napoleon', nx, 850, 330, t, {a: 0.05 * sin(t * 2), talk: t > 3});
      if (t > 1.3 && t < 3.4) txt('?', nx + 90, 500 + 10 * sin(t * 5), 110, '#F2D58A', 6);
    },
    romantic: t => {
      sky([0, '#5C2A3C'], [1, '#8A3B44']);
      g.fillStyle = 'rgba(255,230,180,.16)';
      for (const m of [-1, 1]) {
        g.beginPath();
        g.moveTo(m * V, -40);
        g.lineTo(-m * 60, 900);
        g.lineTo(m * 320, 900);
        g.fill();
      }
      const Q = board(0, 880, min(2 * V * 1.05, 1080), 420, 0.8, {l: '#F0E2BE', d: '#8A5A46', edge: DK});
      const D = [],
        put = (y, f) => D.push([y, f]);
      // жертвы: слон, ладья, ладья, ферзь прыгают в темноту
      [
        ['b', 0.3, 1.5, 2.6, -1],
        ['r', 0.8, 0.5, 1.6, -1],
        ['r', 1.3, 7.3, 1.2, 1],
        ['q', 1.9, 5.6, 2.8, 1]
      ].forEach(([k, a, u, v, m]) => {
        const q = (t - a) / 1.0,
          [x, y, s] = Q(u, v),
          h = 200 * s;
        if (q < 0)
          put(y, () =>
            live(k, x, y, h, WT, t, {
              ph: u,
              m: 'v',
              arm:
                t > a - 0.4
                  ? [
                      [-22, -20],
                      [30, -80]
                    ]
                  : [
                      [-24, -28],
                      [24, -28]
                    ]
            })
          );
        else if (q < 1) {
          const [X, Y] = fly(q, x, y, x + m * (V * 0.9), 980, 300);
          put(2000, () =>
            live(k, X, Y, h * (1 + 0.3 * q), WT, t, {
              leg: 0,
              m: 'v',
              r: m * q * 2.4,
              arm: [
                [-34, -64],
                [34, -64]
              ]
            })
          );
        }
      });
      const fall = ez((t - 3.35) / 0.4),
        [kx, ky, ks] = Q(4, 6.8);
      put(ky, () =>
        live('k', kx + fall * 40, ky, 230 * ks, '#4A3A33', t, {
          m: t > 3.3 ? 'x' : t > 2.6 ? 'o' : 'v',
          r: fall * 1.5,
          leg: t > 3.3 ? 0 : 1,
          a: t > 2.7 && t < 3.3 ? 0.06 * sin(t * 40) : 0,
          arm:
            t > 2.6
              ? [
                  [-32, -62],
                  [32, -62]
                ]
              : [
                  [-22, -40],
                  [22, -40]
                ]
        })
      );
      for (const [k, u, v] of [
        ['r', 1.2, 7.2],
        ['b', 6.6, 7.2],
        ['q', 0.4, 5.6]
      ]) {
        const [x, y, s] = Q(u, v);
        put(y, () => live(k, x, y, 180 * s, '#4A3A33', t, {ph: u, m: t > 3.4 ? 'o' : '-'}));
      }
      [
        ['n', 2.6, 2.4, 2.9, 5.6],
        ['n', 5.6, 1.6, 5.4, 5.8],
        ['b', 4, 0.8, 4.1, 5]
      ].forEach(([k, u, v, U, W], i) => {
        const z = seg(t, 2.5 + i * 0.25, 3.1 + i * 0.12),
          [x, y, s] = Q(mix(u, U, z), mix(v, W, z));
        put(y, () => live(k, x, y - sin(PI * z) * 80, 180 * s, WT, t, {ph: i, m: 'a', lx: 0.2, ly: -0.5}));
      });
      D.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
      if (t > 3.5)
        for (let i = 0; i < 16; i++) {
          const q = cl((t - 3.5 - i * 0.04) / 0.8),
            m = i % 2 ? 1 : -1,
            [x, y] = fly(q, m * V, 200, (h1(i) - 0.5) * V * 1.2, 780 + 90 * h1(i + 4), 200);
          if (q > 0)
            at(
              x,
              y,
              1.1,
              () => {
                ln('M0 0L0 40', 5, '#4F7A4A');
                ball(0, 0, 13, '#E4694A', 3.5);
                ball(0, 0, 5, '#B0322A', 2);
              },
              1,
              q * 5 + i
            );
        }
      ink(
        pt(p => {
          p.moveTo(-V - 80, -20);
          p.lineTo(-V - 80, 60);
          for (let x = -V - 80; x < V + 80; x += 120) p.quadraticCurveTo(x + 60, 140, x + 120, 60);
          p.lineTo(V + 80, -20);
          p.closePath();
        }),
        GD,
        5
      );
    },
    vienna: t => {
      sky([0, '#C9A877'], [1, '#EAD9B0']);
      for (const x of [-540, -180, 180, 540]) {
        ink(
          pt(p => arch(p, x, 560, 210, 430)),
          '#33476E',
          6
        );
        g.save();
        g.beginPath();
        arch(g, x, 560, 206, 426);
        g.clip();
        disc(x + 40, 260, 24, '#F6EFD4');
        g.translate(x, 0);
        bits(26, t, 10, 60, 5, '#FFFFFF', 0.95, 3 + (x > 0 ? 1 : 0), 14, 100, 600);
        g.restore();
        ln(`M${x} 130V560M${x - 105} 360H${x + 105}`, 6, '#F1E4CB');
      }
      for (const x of [-360, 0, 360]) box(x - 18, 60, 36, 520, '#F1E4CB', 5);
      ink(
        pt(p => poly(p, -V - 80, 580, V + 80, 580, V + 80, 980, -V - 80, 980)),
        '#A5763F',
        5
      );
      for (let i = -9; i < 10; i++) ln(`M${i * 90} 580L${i * 210} 900`, 3, '#8A5A34');
      at(
        0,
        0,
        1,
        () => {
          ln('M0 -20V120', 6);
          ink('M-130 150Q0 220 130 150L100 120H-100Z', GD, 5);
          for (let i = -2; i < 3; i++) flame(i * 52, 134, 1, t, i);
        },
        1,
        0.04 * sin(t * 1.6)
      );
      // пары кружат по залу: дальние мельче
      const C = [0, 1, 2]
        .map(i => {
          const a = t * 0.95 + (i * TAU) / 3;
          return [cos(a) * min(V * 0.62, 470), 740 + sin(a) * 90, 0.86 + 0.24 * sin(a), i];
        })
        .sort((a, b) => a[1] - b[1]);
      for (const [x, y, s, i] of C) {
        const a = t * 4.2 + i * 2,
          d = cos(a),
          z = sin(a),
          c = [
            ['#F6EBD0', '#E4694A'],
            ['#4A3A33', '#E2B64A'],
            ['#96AF6C', '#F6EBD0']
          ][i],
          P = [
            ['k', c[0], d, z],
            ['q', c[1], -d, -z]
          ].sort((p, q) => p[3] - q[3]);
        g.globalAlpha = 0.22;
        oval(x, y + 4, 120 * s, 24 * s, DK, 0);
        g.globalAlpha = 1;
        for (const [k, cc, dx, dz] of P)
          live(k, x + dx * 52 * s, y + dz * 12, 236 * s, cc, t, {
            m: 'v',
            w: 8.4,
            ph: i,
            lx: -dx,
            arm:
              dx < 0
                ? [
                    [-20, -34],
                    [46, -60]
                  ]
                : [
                    [-46, -60],
                    [20, -34]
                  ],
            r: 0.07 * dx
          });
      }
      for (let i = 0; i < 9; i++) {
        const u = mod(t * 0.35 + h1(i), 1);
        g.globalAlpha = sin(PI * u);
        txt(i % 2 ? '♪' : '♫', (h1(i + 3) - 0.5) * 1.6 * V + 20 * sin(t * 2 + i), 760 - u * 560, 58, '#7A2F2A', 0);
        g.globalAlpha = 1;
      }
    },
    golden: t => {
      const d = cl(t / 3.7),
        n = 1 + floor(d * 33),
        day = 0.5 + 0.5 * cos(t * 7);
      sky([0, '#7E5A46'], [1, '#5A3E34']);
      const mixc = (a, b, k) =>
        '#' +
        [1, 3, 5]
          .map(i =>
            Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))
              .toString(16)
              .padStart(2, '0')
          )
          .join('');
      box(-190, 60, 380, 330, mixc('#1F2C4A', '#9CCBE0', day), 9);
      g.save();
      g.beginPath();
      g.rect(-190, 60, 380, 330);
      g.clip();
      const a = t * 7;
      ball(sin(a) * 220, 400 - cos(a) * 260, 36, '#F7D98A', 4);
      ball(-sin(a) * 220, 400 + cos(a) * 260, 30, '#F6EFD4', 4);
      for (let i = 0; i < 6; i++)
        box(-200 + i * 70, 390 - 60 - 70 * h1(i + 2), 62, 200, mixc('#2A3140', '#B98A5A', day), 4);
      g.restore();
      ln('M0 60V390M-190 225H190', 7);
      const cx = -min(V - 120, 380);
      box(cx - 100, 130, 200, 230, '#F6EBD0', 6);
      rect(cx - 97, 133, 194, 46, '#B0322A');
      ln(`M${cx - 100} 180H${cx + 100}`, 5);
      txt('' + n, cx, 276, 130, DK, 0);
      for (let i = 0; i < 6; i++) {
        const u = mod(t * 1.1 + i / 6, 1);
        if (d < 1)
          at(
            cx + u * V * 1.5,
            250 - sin(PI * u) * 200 + u * 560,
            0.7,
            () => box(-60, -74, 120, 148, '#F6EBD0', 5),
            1,
            u * 7 + i
          );
      }
      const e = d < 0.35 ? 0 : d < 0.7 ? 1 : 2,
        w = d >= 1,
        fall = ez((t - 3.75) / 0.5),
        W = min(V - 90, 250),
        sw = (e === 2 ? 0.07 : 0.03) * sin(t * (e === 2 ? 5 : 2));
      const beard = y => {
        if (e)
          ink(
            `M-15 ${y + 9}Q0 ${y + 14} 15 ${y + 9}Q${14 + e * 3} ${y + 24 + e * 14} 0 ${y + 34 + e * 18}Q${-14 - e * 3} ${y + 24 + e * 14} -15 ${y + 9}Z`,
            '#D9D3C7',
            2.6
          );
      };
      live('k', -W, 730, 330, WT, t, {
        leg: 0,
        m: w ? 'v' : e === 2 ? '-' : 'a',
        lx: 0.8,
        a: sw,
        hat: beard,
        arm: w
          ? [
              [-36, -76],
              [36, -76]
            ]
          : [
              [-20, -20],
              [38, -34]
            ]
      });
      live('k', W, 730, 330, '#4A3A33', t, {
        leg: 0,
        m: w ? 'z' : e === 2 ? '-' : 'a',
        lx: -0.8,
        a: -sw,
        r: fall * 0.95,
        ph: 1,
        hat: beard,
        arm: [
          [-38, -34],
          [20, -20]
        ]
      });
      const L = [
        ['k', 6, 0, 1],
        ['r', 2, 1, 1],
        ['p', 5, 1, 1],
        ['k', 6, 7, 0],
        ['r', 2, 6, 0],
        ['p', 5, 6, 0]
      ];
      if (d < 1)
        for (let i = 0; i < 4; i++)
          L.push(['npbq'[i], mod(floor(t * 5) * 3 + i * 2, 8), 2 + mod(floor(t * 5) + i, 4), i % 2]);
      table(L, {l: '#EFE0BC', d: '#A5763F', c: '#6B3B24'});
      if (w) confetti(t, 60, 2 * V, 1000);
    },
    coldwar: t => {
      sky([0, '#1E2A3A'], [1, '#2F4A5A']);
      for (let i = -8; i < 9; i++) ln(`M${i * 120} 0V760`, 3, '#33506A');
      for (let j = 0; j < 7; j++) ln(`M${-V - 80} ${j * 120}H${V + 80}`, 3, '#33506A');
      rect(-V - 80, 760, 2 * V + 160, 200, '#46566A');
      ln(`M${-V - 80} 760H${V + 80}`, 5);
      const sc = t < 3 ? 0.5 - 0.5 * cos(t * 2.1) : 0.5,
        bx = mix(-240, 240, sc),
        on = t < 3.3;
      const chair = (c, l) => {
        ink('M-120 -470Q0 -520 120 -470L104 -210H-104Z', c, 7);
        ink('M-136 -220H136L150 -130H-150Z', c, 7);
        ln('M-140 -150V-290H-186M140 -150V-290H186', 24);
        ln('M-140 -150V-290H-186M140 -150V-290H186', 12, c);
        ln('M0 -130V-50M0 -50L-110 0M0 -50L110 0M0 -50V4', 24);
        ln('M0 -130V-50M0 -50L-110 0M0 -50L110 0M0 -50V4', 12, l);
      };
      at(0, 800, 1, () => chair('#7A2F2A', '#B9C0C8'));
      if (on) {
        g.save();
        g.beginPath();
        g.rect(bx - 95, 200, 190, 640);
        g.clip();
        rect(-V, 200, 2 * V, 640, '#0E2A2A');
        at(0, 800, 1, () => {
          g.strokeStyle = '#8FF0C8';
          for (const [q, w] of [
            ['M-110 -466L-94 -214M-60 -486L-52 -214M0 -494V-214M60 -486L52 -214M110 -466L94 -214', 8],
            ['M-116 -400H116M-110 -330H110M-106 -262H106', 8],
            ['M-140 -176H140M0 -130V-50M0 -50L-110 0M0 -50L110 0', 12]
          ])
            ln(q, w, '#8FF0C8');
          for (let i = 0; i < 9; i++)
            (ball(-104 + i * 26, -152, 9, '#0E2A2A', 0),
              ln(
                pt(p => el(p, -104 + i * 26, -152, 10, 14)),
                3.5,
                '#8FF0C8'
              ));
        });
        g.restore();
        ln(`M${bx - 95} 200V840M${bx + 95} 200V840`, 7, '#8FF0C8');
        glow(bx, 520, 260, '#5ae0b0', 0.25);
        box(bx - 120, 130, 240, 76, '#8E98AC', 6);
        for (let i = 0; i < 4; i++)
          ball(bx - 72 + i * 48, 168, 12, h2(floor(t * 8) + i, 2) > 0.5 ? '#E4694A' : '#5A3E3A', 3);
      }
      const S1 = min(V - 70, 400);
      for (const m of [-1, 1])
        live(m < 0 ? 'b' : 'r', m * S1, 860, 210, m < 0 ? WT : '#7A2F2A', t, {
          m: t > 3.3 ? 'o' : 'a',
          lx: t > 3.3 ? 0 : (bx / 240 - m) * 0.7,
          arm:
            m < 0
              ? [
                  [-26, -30],
                  [40, -60]
                ]
              : [
                  [-40, -60],
                  [26, -30]
                ]
        });
      for (const m of [-1, 1])
        at(m * (S1 - 104), 690, 1, () => {
          g.lineWidth = 13;
          g.strokeStyle = DK;
          g.beginPath();
          g.arc(0, 0, 34, 0, TAU);
          g.stroke();
          g.lineWidth = 6;
          g.strokeStyle = GD;
          g.stroke();
          g.fillStyle = 'rgba(200,230,240,.3)';
          g.fill();
          ln(`M${m * 26} 26L${m * 54} 56`, 11);
        });
      if (t > 3.05)
        for (let i = 0; i < 2; i++) {
          const q = t - 3.05,
            x = (i ? 1 : -1) * (30 + 70 * sin(q * 3 + i)),
            y = 470 - 150 * ez(q) + 40 * sin(q * 5 + i * 2);
          at(x, y, 1.9, () => {
            const f = abs(sin(t * 50));
            for (const m of [-1, 1])
              ink(
                pt(p => el(p, m * 14, -10 - 8 * f, 15, 8, m * (0.5 + 0.5 * f))),
                '#CFE0E6',
                2.4
              );
            oval(0, 0, 9, 14, '#33383F', 2.6);
            ball(-5, -13, 5, '#E4694A', 2);
            ball(5, -13, 5, '#E4694A', 2);
          });
        }
      if (t > 3.4) txt('× 2', 0, 190 + 6 * sin(t * 4), 130, '#F2D58A', 7);
    },
    machines: t => {
      shake(t, 3.25, 3.7, 12);
      sky([0, '#1C2436'], [1, '#33405C']);
      for (let i = 0; i < 26; i++) {
        const x = (i / 25 - 0.5) * 2 * V;
        for (let j = 0; j < 9; j++) {
          g.globalAlpha = 0.12 + 0.3 * h2(i, j + floor(t * 5));
          g.fillStyle = '#7FD08A';
          g.font = '600 26px monospace';
          g.textAlign = 'center';
          g.fillText(h2(i + floor(t * 9), j) > 0.5 ? '1' : '0', x, mod(j * 80 + t * 160 * (0.5 + h1(i)), 720));
        }
      }
      g.globalAlpha = 1;
      const Q = table(
        [
          ['k', 6, 6, 0],
          ['r', 5, 6, 0],
          ['p', 6, 5, 0],
          ['p', 1, 5, 0],
          ['b', 1, 3, 0],
          ['k', 1, 0, 1],
          ['r', 3, 0, 1],
          ['p', 2, 1, 1]
        ]
          .map(x => x)
          .filter(x => t < 3.25 || !(x[0] === 'p' && x[1] === 6)),
        {l: '#EFE0BC', d: '#5F7391', c: '#3E4A5E', w: min(2 * V - 60, 860)}
      );
      const sw = t < 3.3 ? 0.03 * sin(t * 3) : 0.07 * sin(t * 26),
        kx = -min(V - 130, 420);
      live('k', kx, 720, 380, WT, t, {
        leg: 0,
        m: t < 2.2 ? '-' : 'o',
        lx: 0.7,
        ly: 0.4,
        a: sw,
        arm:
          t < 3.3
            ? [
                [-24, -28],
                [28, -44]
              ]
            : [
                [-34, -70],
                [34, -70]
              ]
      });
      for (let i = 0; i < 3; i++) {
        const u = mod(t * 0.9 + i / 3, 1);
        if (t > 1.2) {
          g.globalAlpha = 1 - u;
          ink(`M${kx + 60 + i * 16} ${330 + u * 120}q-10 16 0 22q10 -6 0 -22Z`, '#8FC0E0', 3);
          g.globalAlpha = 1;
        }
      }
      // рука из двух звеньев
      const S0 = [min(V + 40, 640), 250],
        k1 = seg(t, 0.5, 1.4),
        k2 = seg(t, 1.7, 2.9),
        k3 = seg(t, 3.0, 3.3),
        A = Q(1.5, 1.4),
        B = Q(6.5, 5.4),
        hx = mix(mix(S0[0] - 200, A[0], k1), B[0], k2),
        hy = mix(mix(300, A[1] - 150, k1), B[1] - 330, k2) - sin(PI * k2) * 120 + k3 * 180,
        L1 = 330,
        L2 = 380,
        dx = hx - S0[0],
        dy = hy - S0[1],
        R = min(L1 + L2 - 4, hypot(dx, dy)),
        al = atan2(dy, dx) + Math.acos(cl((L1 * L1 + R * R - L2 * L2) / (2 * L1 * R), -1, 1)),
        ex = S0[0] + cos(al) * L1,
        ey = S0[1] + sin(al) * L1;
      const seg2 = (a, b, c, d, w) => {
        ln(`M${a} ${b}L${c} ${d}`, w + 12);
        ln(`M${a} ${b}L${c} ${d}`, w, '#8E98AC');
      };
      if (t < 3.35) men('n', hx, hy + 150, 150, WT);
      else {
        const [x, y, s] = Q(6.5, 5.4);
        men('n', x, y, 140 * s, WT);
        boom(x, y - 40, (t - 3.3) / 0.7, 0.9);
      }
      const up = t > 3.4 ? ez((t - 3.4) / 0.6) * 260 : 0;
      seg2(S0[0], S0[1], ex, ey - up, 44);
      seg2(ex, ey - up, hx, hy - up, 34);
      ball(ex, ey - up, 32, '#5E687E', 5);
      ball(S0[0], S0[1], 60, '#5E687E', 6);
      for (const m of [-1, 1]) {
        ln(`M${hx} ${hy - up}l${m * 34} 26l${-m * 8} 40`, 20);
        ln(`M${hx} ${hy - up}l${m * 34} 26l${-m * 8} 40`, 10, GD);
      }
      ball(hx, hy - up, 24, '#5E687E', 5);
      if (t > 3.5) txt('1997', 0, 130, 150, '#F2D58A', 7);
    },
    phil: t => {
      sky([0, '#9FCBE0'], [1, '#F6E8C6']);
      ball(V * 0.5, 210, 70, '#FBF0CB', 0);
      puffs(mod(300 - t * 30, 2 * V + 400) - V - 200, 180, 1.5, '#FFFFFF', 0);
      hill(600, 60, 2.8, '#C9B98A', t * 60);
      for (let i = -1; i < 5; i++) {
        const x = i * 360 - mod(t * 150, 360) - 360;
        ink(
          pt(p => {
            p.rect(x - 60, 420, 120, 18);
            p.rect(x - 44, 436, 26, 230);
            p.rect(x + 18, 436, 26, 230);
          }),
          '#F1E6CC',
          4.5
        );
        ink(
          pt(p => cypress(p, x + 180, 670, 220)),
          '#5C7F4E',
          4
        );
      }
      rect(-V - 80, 660, 2 * V + 160, 320, '#9BAE68');
      ln(`M${-V - 80} 660H${V + 80}`, 5);
      ink(
        pt(p => poly(p, -V - 80, 730, V + 80, 730, V + 80, 880, -V - 80, 880)),
        '#EAD9B0',
        5
      );
      const o = mod(t * 520, 200);
      for (let i = -6; i < 8; i++) ln(`M${i * 200 - o} 806h90`, 7, '#C9B27E');
      // расстояние каждый раз вдвое меньше, но не ноль
      const s = t / 0.72,
        n = floor(s),
        z = ez(s - n),
        G = min(V * 1.05, 620),
        gap = mix(G / 2 ** n, G / 2 ** (n + 1), z) + 96,
        X = min(V - 170, 330);
      ln(`M${X - gap} 545h${gap}`, 6, '#B0322A');
      for (const x of [X - gap, X]) ln(`M${x} 526v38`, 6, '#B0322A');
      const f = ['1', '½', '¼', '⅛', '1/16', '1/32', '1/64'][min(6, n)];
      txt(f, X - gap / 2, 478, 76, '#B0322A', 5);
      const b = 5 * sin(t * 7);
      at(X, 830 + b * 0.4, 1.45, () => {
        for (const [x, p] of [
          [-46, 0],
          [36, 2]
        ])
          ink(
            pt(q => cap(q, x, -10, x + 10 * sin(t * 7 + p), 14, 10)),
            '#7E9A5A',
            3
          );
        ln('M-72 -14l-22 6', 9);
        ink(`M56 -22Q86 -70 108 -58Q126 -44 108 -28Q90 -16 62 -8Z`, '#96AF6C', 3.4);
        disc(105, -46, 3.4, DK);
        ln('M96 -32q8 5 14 -1', 2.6);
        ink('M-76 -8Q-70 -88 0 -92Q68 -88 72 -8Z', '#8A5A34', 4);
        ln('M-40 -10L-28 -52L0 -88M40 -10L28 -52L0 -88M-28 -52H28M-28 -52L-62 -44M28 -52L60 -44', 3, '#5A3524');
      });
      live('p', X - 6, 700 + b, 104, WT, t, {
        leg: 0,
        m: 'v',
        lx: -0.8,
        arm: [
          [-30, -58],
          [26, -34]
        ]
      });
      live('n', X - gap - 90, 838, 236, '#E2B64A', t, {
        w: 17,
        m: 'a',
        lx: -0.8,
        a: -0.2,
        fl: -1,
        hat: y => {
          ink(
            `M-14 ${y - 14}Q-34 ${y - 46} 4 ${y - 44}Q26 ${y - 40} 16 ${y - 8}Q0 ${y - 22} -14 ${y - 14}Z`,
            '#B0322A',
            3
          );
        }
      });
      for (let i = 0; i < 4; i++) {
        const u = mod(t * 2.4 + i / 4, 1);
        g.globalAlpha = 1 - u;
        ball(X - gap - 170 - u * 130, 830 - u * 26, 12 + 22 * u, '#F4EAD0', 3);
        g.globalAlpha = 1;
      }
    },
    home: t => {
      sky([0, '#8FC0CF'], [1, '#F6E3BC']);
      rays(0, 760, 1400, 22, 'rgba(255,255,255,.25)', t * 0.1);
      hill(640, 40, 2.2, '#A9BE82', t * 40);
      for (let i = -1; i < 7; i++) {
        const x = i * 300 - mod(t * 110, 300) - 750,
          k = mod(i + floor((t * 110) / 300), 5);
        if (k === 0)
          ink(
            pt(p => pagoda(p, x, 700, 1.3, 4)),
            '#B0432F',
            4
          );
        else if (k === 1) {
          const p = pt(p => {
            p.rect(x - 70, 590, 140, 110);
            dome(p, x, 592, 66);
            minaret(p, x + 96, 700, 200, 16);
          });
          ink(p, '#E9D7A8', 4);
        } else if (k === 2) {
          box(x - 70, 560, 140, 140, '#A9B0B8', 5);
          for (let j = 0; j < 4; j++) box(x - 70 + j * 39, 540, 22, 24, '#A9B0B8', 4);
        } else if (k === 3)
          ink(
            pt(p => {
              for (let j = 0; j < 5; j++) p.rect(x - 78 + j * 35, 560, 16, 140);
              p.rect(x - 90, 540, 180, 22);
              poly(p, x - 100, 542, x, 480, x + 100, 542);
            }),
            '#F1E6CC',
            4
          );
        else house(x, 700, 130, 170, 60, '#D9C7A6', '#6C7484', 3);
      }
      ink(
        pt(p => poly(p, -V - 80, 700, V + 80, 700, V + 80, 980, -V - 80, 980)),
        '#EBD9B0',
        5
      );
      const o = mod(t * 170, 240);
      for (let r = 0; r < 3; r++)
        for (let i = -8; i < 9; i++)
          if ((i + r) % 2) {
            const f = 1 + r * 0.22,
              x = i * 120 - o + (r % 2 ? 0 : 0);
            g.fillStyle = '#A87646';
            g.beginPath();
            g.moveTo(x * f, 708 + r * 62);
            g.lineTo((x + 120) * f, 708 + r * 62);
            g.lineTo((x + 120) * (f + 0.22), 770 + r * 62);
            g.lineTo(x * (f + 0.22), 770 + r * 62);
            g.fill();
          }
      const E = [
        [
          'p',
          '#F1DDB0',
          y => {
            ink(`M-19 ${y - 7}Q-22 ${y - 27} 0 ${y - 28}Q22 ${y - 27} 19 ${y - 7}Z`, '#F6EBD0', 2.6);
            ball(0, y - 16, 3.6, '#B0322A', 2);
          }
        ],
        ['r', '#B0432F', y => ink(`M-26 ${y - 34}L0 ${y - 56}L26 ${y - 34}Z`, '#E2B64A', 3)],
        ['n', '#C9CED4', y => ink(`M-18 ${y - 12}Q-20 ${y - 50} 14 ${y - 34}L18 ${y - 6}Z`, '#8E98AC', 3)],
        ['q', '#E2B64A', 0],
        ['p', '#F6EBD0', y => hat2(y + 2, 0.9)],
        [
          'b',
          '#4A3A33',
          y => {
            ink(`M-22 ${y - 18}h44v-8h-10v-34h-24v34h-10Z`, '#2B2A33', 3);
          }
        ],
        [
          'r',
          '#8E98AC',
          y => {
            ln(`M0 ${y - 40}v-16`, 4);
            ball(0, y - 60, 6, floor(t * 4) % 2 ? '#E4694A' : '#7FD08A', 2.6);
          }
        ]
      ];
      E.forEach(([k, c, h], i) => {
        const x = mix(-V - 200 - i * 190, V + 1240 - i * 190, t / 4.8);
        live(k, x, 850 + (i % 2) * 14, 190, c, t, {
          w: 9,
          ph: i * 0.8,
          lx: 0.5,
          arm: [
            [-26, -34 + 8 * sin(t * 9 + i)],
            [28, -44 - 8 * sin(t * 9 + i)]
          ],
          fl: k === 'n' ? -1 : 1,
          hat: h || null
        });
      });
      const X = mix(V + 200, -V - 200, t / 4.4),
        Y = 260 + 50 * sin(t * 2.2);
      at(X, Y, 1, () => {
        const f = sin(t * 13) * 46;
        for (const m of [-1, 1])
          ink(
            pt(p => {
              p.moveTo(m * 50, -60);
              p.quadraticCurveTo(m * 150, -130 - f, m * 210, -60 - f * 1.4);
              p.quadraticCurveTo(m * 130, -40 - f * 0.4, m * 54, 0);
              p.closePath();
            }),
            '#8A6A44',
            4.5
          );
      });
      owl(X, Y + 60, 190, t, 0);
      confetti(t, 60, 2 * V, 1000);
    }
  };
  // дополнительные портреты для средних сцен
  const MORE = {enlight: ['turk']};
  // ---------- кадр ----------
  // 0–4.6 место, 4.6–9.2 происшествие, 9.2–15.2 разговор; переходы у каждой кампании свои
  const CUT = 4.6,
    CUT2 = 9.2,
    END = 15.2;
  // k: 1 — открыто, 0 — закрыто
  const WIPE = {
    iris(k) {
      const R = hypot(V, 450) * k;
      g.fillStyle = DK;
      g.beginPath();
      g.rect(-V - 90, -90, 2 * V + 180, 1080);
      g.arc(0, 440, max(0, R), 0, TAU, true);
      g.fill();
    },
    // клетки доски закрывают кадр по диагонали
    chess(k) {
      const n = Math.ceil((2 * V) / 150),
        w = (2 * V) / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 6; j++) {
          const z = cl((1 - k) * 2.2 - ((i + j) / (n + 6)) * 1.2);
          if (z > 0) {
            const s = ez(z);
            g.fillStyle = (i + j) % 2 ? '#8A5A34' : '#EBD9B0';
            g.fillRect(-V + i * w + (w * (1 - s)) / 2, j * 150 + 75 * (1 - s), w * s + 1, 150 * s + 1);
          }
        }
    },
    // занавес
    drape(k) {
      for (const m of [-1, 1]) {
        const x = m * mix(0, V + 90, ez(k));
        ink(
          pt(p => {
            p.moveTo(m * (V + 120), -40);
            p.lineTo(x, -40);
            for (let y = 0; y <= 900; y += 150) p.quadraticCurveTo(x + m * 26, y + 60, x + m * 4, y + 150);
            p.lineTo(m * (V + 120), 980);
            p.closePath();
          }),
          '#B0322A',
          7
        );
        for (let i = 1; i < 6; i++)
          ln(`M${x + m * i * 90} -40Q${x + m * (i * 90 + 24)} 450 ${x + m * i * 90} 960`, 5, '#7E2F22');
      }
    },
    // страница перелистывается
    page(k) {
      const x = mix(-V - 200, V + 200, 1 - k);
      ink(
        pt(p => {
          p.moveTo(-V - 260, -60);
          p.lineTo(x + 90, -60);
          p.quadraticCurveTo(x - 70, 450, x + 60, 960);
          p.lineTo(-V - 260, 960);
          p.closePath();
        }),
        '#F4E7C8',
        8
      );
      for (let i = 0; i < 9; i++)
        ln(`M${-V - 40} ${120 + i * 84}H${min(V, x) - 130}`, 5, i % 4 ? '#D3BF92' : '#B0322A');
    },
    // облака сходятся
    cloud(k) {
      for (let i = 0; i < 14; i++) {
        const m = i % 2 ? 1 : -1,
          y = i * 70,
          x = m * mix(V * 0.3 * h1(i), V + 420, ez(k));
        puffs(x, y, 4.6, i % 3 ? '#F6EBD0' : '#E9D3A2', 5);
      }
      if (k < 0.08) rect(-V - 90, -90, 2 * V + 180, 1080, '#F6EBD0');
    }
  };
  const TR = {
    india: ['cloud', 'chess'],
    baghdad: ['cloud', 'iris'],
    china: ['chess', 'drape'],
    spain: ['page', 'page'],
    renaissance: ['iris', 'chess'],
    enlight: ['drape', 'iris'],
    romantic: ['drape', 'drape'],
    vienna: ['iris', 'drape'],
    golden: ['page', 'chess'],
    coldwar: ['chess', 'iris'],
    machines: ['chess', 'chess'],
    phil: ['cloud', 'iris'],
    home: ['drape', 'chess']
  };
  const wipe = (n, k) => k < 1 && WIPE[n](k);
  // камера в разговоре: общий план, ход на доске, лицо говорящего
  const look = (t, id) => {
    const a = seg(t, 0.9, 1.5) * (1 - seg(t, 2.5, 3.1)),
      b = seg(t, 2.6, 3.3) * (1 - seg(t, 5.2, 6)),
      k = 1 + 0.55 * a + 0.42 * b + 0.015 * t,
      // где лицо говорящего: у машин герой сидит сбоку, на главной говорит сова
      [X, Y] = id === 'machines' ? [-min(V - 150, 260), 430] : [0, id === 'home' ? 640 : 430];
    cam(k, a + b > 0 ? (b * X) / (a + b) : 0, a + b > 0 ? (a * 830 + b * Y) / (a + b) : 450);
  };
  const frame = (c, id, t) => {
    const w = c.width,
      h = c.height,
      s = h / 900,
      x = SC[id],
      [w1, w2] = TR[id];
    g = c.getContext('2d');
    V = w / s / 2;
    SH = 1;
    g.setTransform(s, 0, 0, s, w / 2, 0);
    g.globalAlpha = 1;
    g.lineJoin = g.lineCap = 'round';
    g.save();
    if (t < CUT) {
      cam(1 + 0.12 * ez(t / CUT), 0, 560);
      x.a(t);
    } else if (t < CUT2) ACT[id](t - CUT);
    else {
      look(t - CUT2, id);
      x.b(t - CUT2);
    }
    g.restore();
    g.globalAlpha = 1;
    if (t < CUT) t < 0.6 ? wipe('iris', ez(t / 0.6)) : wipe(w1, cl((CUT - t) / 0.5));
    else if (t < CUT2) wipe(w1, 1) || (t < CUT + 0.5 ? wipe(w1, cl((t - CUT) / 0.5)) : wipe(w2, cl((CUT2 - t) / 0.5)));
    else wipe(w2, cl((t - CUT2) / 0.5));
  };
  const ready = async (id, px = 520) => {
    const q = SC[id];
    await Promise.all([...q.ids.concat(MORE[id] || []).map(i => load(i, px)), ...(id === 'home' ? [loadOwl()] : [])]);
  };
  return {SC, CUT, CUT2, END, frame, ready, AC, badge, readyB};
})();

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
  const SC = {
    india: st(
      ['akbar', 'harsha'],
      t => {
        sky([0, '#F6C66B'], [1, '#F6C66B']);
        disc(180, 300, 120, '#FBE6A8');
        for (const [x, r] of [
          [-420, 60],
          [-250, 84],
          [-80, 60]
        ]) {
          g.fillStyle = '#E0995A';
          const p = new Path2D();
          p.rect(x - r, 460, 2 * r, 220);
          dome(p, x, 462, r);
          g.fill(p);
        }
        rect(-520, 560, 540, 140, '#E0995A');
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
        bust('harsha', X - 330, 664, 150, t);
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
        bust('akbar', X - 24, 470, 170, t);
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
        talk(t, 'akbar', {by: [['harsha', 430, 320]]});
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
      ['alfonso', 'lucena'],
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
        talk(t, 'alfonso', {by: [['lucena', -430, 310]]});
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
      ['steinitz', 'menchik'],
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
        talk(t, 'steinitz', {by: [['menchik', 430, 290]]});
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

  // ---------- кадр ----------
  // 0–4.7 место, 4.7–10.4 разговор; между ними круглая шторка
  const CUT = 4.7,
    END = 10.4;
  const iris = k => {
    if (k >= 1) return;
    const R = hypot(V, 450) * k;
    g.fillStyle = DK;
    g.beginPath();
    g.rect(-V - 90, -90, 2 * V + 180, 1080);
    g.arc(0, 440, max(0, R), 0, TAU, true);
    g.fill();
  };
  const frame = (c, id, t) => {
    const w = c.width,
      h = c.height,
      s = h / 900,
      x = SC[id];
    g = c.getContext('2d');
    V = w / s / 2;
    SH = 1;
    g.setTransform(s, 0, 0, s, w / 2, 0);
    g.globalAlpha = 1;
    g.lineJoin = g.lineCap = 'round';
    if (t < CUT) {
      x.a(t);
      iris(t < 0.6 ? ez(t / 0.6) : t > CUT - 0.45 ? ez((CUT - t) / 0.45) : 1);
    } else {
      x.b(t - CUT);
      iris(ez((t - CUT) / 0.5));
    }
  };
  const ready = async (id, px = 520) => {
    const q = SC[id];
    await Promise.all([...q.ids.map(i => load(i, px)), ...(id === 'home' ? [loadOwl()] : [])]);
  };
  return {SC, CUT, END, frame, ready};
})();

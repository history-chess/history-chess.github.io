  // ===================== ролики для TikTok: мир 540 на 960, x от середины =====================
  const TT = (() => {
    const H = 960, W2 = 270, RED = '#D9422E', YL = '#FFD24A', CR = '#FFFDF4';
    const F = z => `700 ${z}px 'Balsamiq Sans', sans-serif`;
    const back = x => ((x = cl(x)), 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2);
    const on = (t, a, b) => t >= a && t < b;
    const shake = (t, a, d, p = 9) => (t < a || t > a + d ? [0, 0] : [sin(t * 71) * p * (1 - (t - a) / d), cos(t * 83) * p * (1 - (t - a) / d)]);
    // камера: точка (X, Y) встаёт в середину кадра с увеличением k; z: 0 — общий план, 1 — крупный
    const focus = (z, k, X, Y) => {
      const K = mix(1, k, z),
        lx = W2 - W2 / k,
        ly = 480 - 480 / k;
      X = cl(X, -lx, lx);
      Y = cl(Y, 480 - ly, 480 + ly);
      g.translate(0, 480);
      g.scale(K, K);
      g.translate(-X * z, -mix(480, Y, z));
    };
    const wrap = (s, z, w) => {
      g.font = F(z);
      const out = [];
      for (const part of s.split('\n')) {
        let l = '';
        for (const x of part.split(' ')) {
          if (l && g.measureText(l + ' ' + x).width > w) out.push(l), (l = x);
          else l = l ? l + ' ' + x : x;
        }
        out.push(l);
      }
      return out;
    };
    const rr = (x, y, w, h, r) => pt(p => p.roundRect(x, y, w, h, r));
    const lines = (L, x, y, z, c, w = 0) => {
      g.font = F(z);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineJoin = 'round';
      L.forEach((s, i) => {
        const Y = y + (i - (L.length - 1) / 2) * z * 1.12;
        if (w) (g.strokeStyle = DK), (g.lineWidth = w * 2), g.strokeText(s, x, Y);
        g.fillStyle = c;
        g.fillText(s, x, Y);
      });
    };
    // реплика: x, y — середина пузыря, tx, ty — куда смотрит хвостик
    const bubble = (t, a, b, s, o) => {
      if (!on(t, a, b)) return;
      const k = min(back((t - a) / 0.26), 1) * min(1, (b - t) / 0.1),
        z = o.z || 35,
        L = wrap(s, z, o.w || 330);
      g.font = F(z);
      const w = max(...L.map(l => g.measureText(l).width)) + 46,
        h = L.length * z * 1.12 + 34,
        x = cl(o.x, -W2 + 14 + w / 2, W2 - 14 - w / 2),
        y = o.y;
      const lk = back((t - a) / 0.26) * min(1, (b - t) / 0.1);
      g.save();
      g.translate(o.tx, o.ty);
      g.scale(max(0.01, lk), max(0.01, lk));
      g.translate(-o.tx, -o.ty);
      if (o.sh) {
        g.translate(2.5 * sin(t * 60), 2.5 * cos(t * 53));
        const p = pt(p => {
          const n = 18;
          for (let i = 0; i <= n * 2; i++) {
            const q = (i * PI) / n,
              R = i % 2 ? 1 : 1.3 + 0.12 * h1(i);
            const X = x + cos(q) * (w / 2) * R * 1.08,
              Y = y + sin(q) * (h / 2) * R * 1.2;
            i ? p.lineTo(X, Y) : p.moveTo(X, Y);
          }
          p.closePath();
        });
        ink(p, YL, 5);
        lines(L, x, y + 2, z, RED);
      } else {
        const dx = cl(o.tx, x - w / 2 + 40, x + w / 2 - 40),
          up = o.ty > y,
          e = up ? y + h / 2 - 2 : y - h / 2 + 2,
          tail = pt(p => {
            p.moveTo(dx - 15, e);
            p.quadraticCurveTo(dx, mix(e, o.ty, 0.5), mix(dx, o.tx, 0.8), mix(e, o.ty, 0.86));
            p.quadraticCurveTo(dx + 12, mix(e, o.ty, 0.5), dx + 15, e);
            p.closePath();
          }),
          p = rr(x - w / 2, y - h / 2, w, h, 26);
        ink(tail, CR, 5);
        ink(p, CR, 5);
        g.fillStyle = CR;
        g.fill(tail);
        lines(L, x, y + 2, z, DK);
      }
      g.restore();
    };
    const hook = (t, a, b, s, o = {}) => {
      if (!on(t, a, b)) return;
      const k = min(back((t - a) / 0.3), 1.2) * min(1, (b - t) / 0.12),
        z = o.z || 50;
      const L = wrap(s, z, o.w || 480);
      at(0, o.y || 132, max(0.01, k), () => lines(L, 0, 0, z, o.c || YL, 7), 1, -0.025 + 0.012 * sin(t * 3));
    };
    // табличка «прошёл час»
    const card = (t, a, b, s, c = '#1E1A16') => {
      if (!on(t, a, b)) return false;
      rect(-W2 - 5, -5, 550, 970, c);
      rays(0, 480, 900, 14, 'rgba(255,210,74,.07)', t * 0.2);
      at(0, 470, min(1.08, 0.6 + 0.48 * back((t - a) / 0.22)), () => lines(wrap(s, 62, 440), 0, 0, 62, YL, 0), 1, -0.03);
      return true;
    };
    const drops = (x, y, t, n = 3, s = 1) => {
      for (let i = 0; i < n; i++) {
        const k = mod(t * 1.5 + i / n, 1),
          m = i % 2 ? 1 : -1;
        g.globalAlpha = 1 - k;
        ink(
          pt(p => {
            const X = x + m * (26 + 34 * k) * s,
              Y = y - 10 * s + (60 * k * k - 26 * k) * s;
            p.moveTo(X, Y - 11 * s);
            p.quadraticCurveTo(X + 9 * s, Y + 3 * s, X, Y + 6 * s);
            p.quadraticCurveTo(X - 9 * s, Y + 3 * s, X, Y - 11 * s);
          }),
          '#9CD3EA',
          2.6
        );
        g.globalAlpha = 1;
      }
    };
    const web = (x, y, s, m = 1) =>
      at(x, y, s, () => {
        const c = 'rgba(255,253,244,.85)';
        for (let i = 0; i < 4; i++) {
          const a = (i * PI) / 6;
          ln(`M0 0L${cos(a) * 100} ${sin(a) * 100}`, 2.2, c);
        }
        for (let r = 30; r < 100; r += 24) {
          const p = new Path2D();
          for (let i = 0; i < 4; i++) {
            const a = (i * PI) / 6,
              X = cos(a) * r,
              Y = sin(a) * r,
              q = a - PI / 12;
            i ? p.quadraticCurveTo(cos(q) * r * 0.86, sin(q) * r * 0.86, X, Y) : p.moveTo(X, Y);
          }
          ln(p, 2.2, c);
        }
      }, m);
    const puff = (x, y, t, a, s = 1) => {
      const k = (t - a) / 0.5;
      if (k < 0 || k > 1) return;
      g.globalAlpha = 1 - k;
      for (let i = 0; i < 7; i++) {
        const q = PI + (i * PI) / 6;
        ball(x + cos(q) * 80 * k * s, y + sin(q) * 34 * k * s - 4, (15 - 7 * k) * s, '#F6EBD0', 3);
      }
      g.globalAlpha = 1;
    };
    // концовка
    const end = (t, L, pic) => {
      rect(-W2 - 5, -5, 550, 970, '#1E1A16');
      rays(0, 400, 900, 16, 'rgba(226,182,74,.12)', t * 0.25);
      const k = min(1.06, back(t / 0.3));
      at(0, 0, 1, () => pic(t, k));
      g.save();
      g.translate(0, 150);
      g.scale(max(0.01, k), max(0.01, k));
      g.font = `700 74px 'HC Brand', serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const l = g.createLinearGradient(-200, 0, 200, 0);
      l.addColorStop(0, '#A9874A');
      l.addColorStop(0.5, '#F0DCA6');
      l.addColorStop(1, '#C39A4E');
      g.fillStyle = l;
      g.fillText('History Chess', 0, 0);
      g.restore();
      const z = seg(t, 0.2, 0.45);
      g.globalAlpha = z;
      lines(wrap(L, 46, 470), 0, 622, 46, CR);
      const p = rr(-222, 686, 444, 62, 31);
      ink(p, YL, 4);
      lines(['history-chess.github.io'], 0, 719, 35, DK);
      g.globalAlpha = 1;
    };
    const WP = '#F6EBD0', BP = '#5A463C';
    const tie = c => () => {
      ink('M-4 -40L4 -40L6 -34L3 -30L7 -14L0 -7L-7 -14L-3 -30L-6 -34Z', c, 2.2);
    };
    // говорит ли сейчас
    const speaks = (E, t, w) => E.say.some(l => l[2] === w && on(t, l[0], l[0] + min(l[1] - l[0] - 0.15, [...l[3]].length * 0.062 + 0.1)));
    const talkB = (E, t) => E.say.forEach(([a, b, , s, o]) => bubble(t, a, b, s, o));

    // ------------------------------------------------------------------ 1. собеседование
    const office = t => {
      rect(-280, -10, 560, 830, '#8FB3A6');
      for (let i = 0; i < 9; i++) rect(-262 + i * 64, -10, 30, 700, 'rgba(255,255,255,.09)');
      box(-290, 640, 580, 180, '#7A5230', 5);
      for (let i = 0; i < 6; i++) ln(rr(-262 + i * 92, 662, 72, 120, 5), 4, '#5A3A20');
      box(-290, 806, 580, 200, '#B9814F', 5);
      ink('M-290 880L290 850V990H-290Z', '#A5322B', 5);
      ln('M-290 898L290 868', 5, '#E2B64A');
      // окно
      box(-238, 262, 150, 200, '#6B4526', 6);
      box(-226, 274, 126, 176, '#BFE3EE', 4);
      g.save();
      g.beginPath();
      g.rect(-226, 274, 126, 176);
      g.clip();
      puffs(-190 + mod(t * 6, 90), 318, 0.6, '#FFFDF4', 3);
      ink('M-226 450V410Q-190 380 -160 408T-100 396V450Z', '#7FA45C', 4);
      ink('M-176 420V346H-168V336H-158V346H-150V336H-140V346H-132V420Z', '#D9C7A0', 4);
      g.restore();
      ln('M-163 274V450M-226 362H-100', 5);
      // портрет на стене
      box(-54, 262, 92, 116, '#E2B64A', 5);
      box(-44, 272, 72, 96, '#5E3A46', 3);
      men('n', -8, 364, 82, '#F6EBD0');
    };
    const desk = () => {
      ink('M-34 664L290 664L290 690L-34 690Z', '#A8693A', 5);
      box(-18, 690, 320, 124, '#8A5230', 5);
      ln(rr(2, 706, 120, 90, 6), 4, '#5A3A20');
      ln(rr(142, 706, 120, 90, 6), 4, '#5A3A20');
      box(18, 632, 124, 34, '#E2B64A', 4);
      lines(['КОРОЛЬ'], 80, 651, 24, DK);
    };
    const E1 = {
      len: 18.2, ids: [], music: ['mehul-menuet', 0, 0.3],
      say: [
        [1.5, 3.1, 'king', 'Ваши сильные стороны?', {x: 60, y: 252, tx: 52, ty: 385}],
        [3.2, 4.8, 'pawn', 'Никогда не отступаю.', {x: -110, y: 470, tx: -160, ty: 590}],
        [4.9, 6.2, 'king', 'А слабые?', {x: 60, y: 262, tx: 52, ty: 385}],
        [6.3, 7.9, 'pawn', 'Бью исподтишка. Наискосок.', {x: -110, y: 462, tx: -160, ty: 590, w: 300}],
        [8.1, 10.3, 'king', 'Кем видите себя через пять ходов?', {x: 40, y: 242, tx: 52, ty: 385}],
        [11.0, 12.7, 'pawn', 'Вашей королевой.', {x: -60, y: 318, tx: -112, ty: 436}],
        [13.0, 14.1, 'queen', 'ЧТО?!', {x: 60, y: 236, tx: 190, ty: 440, z: 74, sh: 1}],
        [14.9, 16.6, 'kingl', 'Мы вам перезвоним…', {x: 120, y: 486, tx: 156, ty: 606}]
      ],
      sfx: [[0.05, 'tap', 0.5], [0.3, 'tap', 0.5], [0.55, 'tap', 0.5], [0.8, 'tap', 0.5], [1.05, 'tap', 0.5], [10.35, 'crick', 0.7], [12.72, 'scratch', 0.9], [13.0, 'crash', 0.8], [13.05, 'hit', 0.8], [14.35, 'whoosh', 0.6], [14.6, 'shiver', 0.5]],
      mute: [[10.3, 11], [12.72, 14.3]],
      f(t) {
        const cut = t > 14.3,
          z = seg(t, 12.95, 13.1) * (cut ? 0 : 1),
          zp = seg(t, 10.35, 10.8) * (1 - seg(t, 12.7, 12.8));
        g.save();
        const [sx, sy] = shake(t, 13, 1.1, 12);
        g.translate(sx, sy);
        if (z) focus(z, 2.0, 176, 440);
        else if (zp) focus(zp, 1.35, -120, 640);
        office(t);
        const q = t > 12.75;
        // королева пьёт чай
        const cup = q ? 0 : 1;
        const qx = cut ? mix(196, -44, seg(t, 14.3, 14.7)) : 196,
          qy = cut ? mix(676, 838, seg(t, 14.3, 14.7)) : 676;
        const queen = () =>
          live('q', qx, qy, 236, '#F2DDB4', t, {
            leg: cut ? 1 : 0, w: cut && t < 14.75 ? 16 : 0, fl: cut ? -1 : 1,
            m: q ? 'g' : 'v', lx: q ? -1 : t > 8 && t < 11 ? -0.6 : -0.3, say: 0, ph: 1, hat: Y => on(t, 12.98, 14.25) && oval(0, Y + 14, 7.5, 7 + 2.5 * abs(sin(t * 19)), '#6B1F1C', 2.6),
            arm: cut ? [[-24, -46], [30, -66 + 5 * sin(t * 24)]] : q ? [[-34, -58], [34, -58]] : [[-22, -34], [12, -46 - 3 * sin(t * 1.4)]],
            mid: () => {
              if (cup) at(15, -44 - 3 * sin(t * 1.4), 0.24, () => {
                ink('M-32 -44H32Q30 -4 12 0H-12Q-30 -4 -32 -44Z', CR, 6);
                ln('M31 -36q20 0 14 16q-6 12 -20 10', 7);
              });
              if (cut) at(30, -70 + 5 * sin(t * 24), 0.5, () => {
                box(-9, -70, 18, 14, '#8A5230', 5);
                ink(rr(-15, -58, 30, 74, 10), '#D9A86C', 5);
                box(-8, 16, 16, 20, '#8A5230', 5);
              }, 1, 0.5);
            }
          });
        if (!cut) queen();
        // осколки
        if (q && !cut) {
          const k = t - 12.75;
          for (let i = 0; i < 7; i++) {
            const X = 226 + (h1(i) - 0.5) * 220 * k,
              Y = 560 - 190 * k * h1(i + 9) + 700 * k * k;
            at(X, Y, 1, () => ink('M-7 -5L8 -8L4 9Z', CR, 3), 1, k * 9 + i);
          }
        }
        // король
        const hide = seg(t, 14.3, 14.55),
          sc = t > 12.8;
        g.save();
        g.beginPath();
        g.rect(-300, 0, 600, 800);
        g.clip();
        live('k', 60 + hide * 110, 712 + hide * 268, 262, WP, t, {
          leg: 0, m: sc ? 'o' : t > 10.4 ? 'n' : 'v', lx: sc && t < 14 ? 1 : -1, ly: 0.2, say: speaks(E1, t, 'king'), ph: 0.9,
          arm: hide ? null : [[-30, -28], [28, -28]],
          mid: () => hide || (ink('M-13 -72Q0 -60 13 -72L11 -61Q0 -54 -11 -61Z', '#D3C3A4', 2.2))
        });
        g.restore();
        desk();
        if (hide > 0.2) at(172 + 2.5 * sin(t * 70), 664, 1.25 * hide, () => crown(0, 0, 0.9));
        if (cut) queen();
        // пешка
        const px = mix(-340, -168, cl(t / 1.2));
        live('p', px - (cut ? 26 * seg(t, 14.5, 14.8) : 0), 838, 262, WP, t, {
          w: t < 1.2 ? 13 : 0, m: cut ? 'o' : t > 12.75 ? 'n' : 'v', lx: 1, ly: cut ? 0 : -0.5, say: speaks(E1, t, 'pawn'),
          mid: tie('#B0322A'),
          arm: t < 1.2 ? [[-20, -26], [20, -26]] : [[-20, -24], [t > 11 && t < 12.7 ? 26 : 18, t > 11 && t < 12.7 ? -46 : -24]]
        });
        if (cut) drops(-190, 640, t, 3, 1.2);
        // блеск в глазах
        if (on(t, 10.4, 11)) star(-132, 660, 17 * sin((PI * (t - 10.4)) / 0.6), '#FFFDF4', t * 3, 3);
        g.restore();
        hook(t, 0, 10.35, 'Пешка пришла на собеседование');
        talkB(E1, t);
        if (t > 16.7)
          end(t - 16.7, 'Проведите её в королевы сами', (u, k) => {
            live('p', -80, 520, 250, WP, u, {m: 'v', lx: 0.6, mid: tie('#B0322A'), j: 22 * abs(sin(u * 6))});
            live('q', 90, 520, 230, '#F2DDB4', u, {m: 'g', lx: -1});
          });
      }
    };

    // ------------------------------------------------------------------ 2. мне только спросить
    const hall = (t, o) => {
      rect(-280, -10, 560, 500, '#EFE6CF');
      rect(-280, 486, 560, 330, '#7FB09A');
      ln('M-290 486H290', 6, '#4E7F6C');
      box(-290, 806, 580, 400, '#C9B08A', 5);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) rect(-280 + i * 72, 811 + j * 52, 72, 52, '#A98C62');
      // лампа
      box(-150, 92, 300, 16, '#FFFDF4', 4);
      glow(0, 120, 230, '#fff6cf', 0.35 + (mod(t, 2.7) < 0.08 ? -0.25 : 0));
      // часы
      ball(-196, 318, 40, '#FFFDF4', 5);
      const m = o.clock ?? t * 0.4;
      ln(`M-196 318L${-196 + 26 * sin(m)} ${318 - 26 * cos(m)}`, 4.5);
      ln(`M-196 318L${-196 + 17 * sin(m / 12)} ${318 - 17 * cos(m / 12)}`, 5.5);
      // плакат
      box(-126, 270, 116, 150, '#F4D9A0', 4);
      lines(['СОБЛЮДАЙТЕ', 'ОЧЕРЕДЬ'], -68, 300, 15, RED);
      for (let i = 0; i < 4; i++) men('p', -106 + i * 25, 400, 44, i % 2 ? BP : WP);
      // дверь
      box(116, 330, 146, 478, '#6B4526', 6);
      const k = o.door || 0;
      rect(124, 338, 130, 468, '#2A1D14');
      if (k > 0.05) glow(190, 620, 160, '#F2C15A', 0.7 * k);
      ink(pt(p => poly(p, 254, 338, mix(124, 226, k), 338 + 14 * k, mix(124, 226, k), 806 + 14 * k, 254, 806)), '#A8693A', 4);
      if (k < 0.4) {
        ln(rr(142, 470, 94, 130, 5), 4, '#7A4A26');
        ln(rr(142, 630, 94, 140, 5), 4, '#7A4A26');
        ball(144, 616, 8, GD, 3);
      }
      at(189, 412, 1, () => {
        box(-56, -28, 112, 56, o.sign ? '#FFFDF4' : '#E2B64A', 4);
        o.sign ? lines(['ОБЕД'], 0, 1, 34, RED) : lines(['КОРОЛЬ', 'приём'], 0, 1, 23, DK);
      }, 1, o.sign ? 0.09 * sin(t * 9) * max(0, 1 - (t - 10.9) / 1.4) : 0);
    };
    const scarf = c => Y => {
      ink(`M-22 ${Y - 5}Q-24 ${Y - 30} 0 ${Y - 33}Q24 ${Y - 30} 22 ${Y - 5}Q12 ${Y - 17} 0 ${Y - 17}Q-12 ${Y - 17} -22 ${Y - 5}Z`, c, 3);
      ink(`M-22 ${Y - 6}Q-19 ${Y + 14} -3 ${Y + 23}L3 ${Y + 23}Q19 ${Y + 14} 22 ${Y - 6}Q17 ${Y + 12} 0 ${Y + 18}Q-17 ${Y + 12} -22 ${Y - 6}Z`, c, 3);
      for (const [a, b] of [[-12, -24], [0, -27], [12, -24]]) ball(a, Y + b, 2.2, YL, 0);
    };
    const E2 = {
      len: 16.4, ids: [], music: ['tambourin', 0, 0.28],
      say: [
        [1.5, 3.3, 'granny', 'Я тут с 1475 года стою.', {x: -60, y: 452, tx: -98, ty: 536, w: 300}],
        [6.35, 7.9, 'crowd', 'Куда без очереди?!', {x: -70, y: 418, tx: -60, ty: 560, z: 44, sh: 1, w: 330}],
        [8.1, 9.8, 'horse', 'Мне только спросить.', {x: 20, y: 432, tx: 128, ty: 560, w: 420}],
        [12.2, 13.5, 'horse', 'Там обед.', {x: 20, y: 440, tx: 128, ty: 560}]
      ],
      sfx: [[3.5, 'gallop', 0.8], [4.45, 'slideup', 0.7], [5.75, 'thud', 0.9], [6.35, 'hit', 0.6], [9.85, 'door', 0.7], [10.35, 'door', 0.8], [10.6, 'gong', 0.6], [11.75, 'door', 0.7], [13.55, 'clack', 0.9], [13.8, 'clack', 0.9], [14.02, 'clack', 0.9], [14.22, 'clack', 0.9], [14.3, 'thud', 0.8]],
      mute: [[5.75, 6.4]],
      f(t) {
        const late = t > 11.6,
          [sx, sy] = shake(t, 5.75, 0.45, 10);
        g.save();
        g.translate(sx, sy - 66);
        rect(-280, 900, 560, 160, '#C9B08A');
        const door = t < 9.8 ? 0 : t < 10.3 ? seg(t, 9.85, 10.05) * (1 - seg(t, 10.2, 10.35)) : late ? seg(t, 11.7, 11.9) * (1 - seg(t, 12.1, 12.3)) : 0;
        hall(t, {door, sign: t > 12.25, clock: late ? 25 + t * 0.4 : undefined});
        // конь
        const j = (t - 4.45) / 1.3,
          jj = j < 0.5 ? 0.5 * (1 - (1 - 2 * cl(j)) ** 1.7) : 0.5 + 0.5 * (2 * cl(j) - 1) ** 1.7;
        let hx = t < 4.45 ? mix(-420, -238, seg(t, 3.5, 4.1)) : mix(-238, 158, jj),
          hy = 812 - (j > 0 && j < 1 ? sin(PI * jj) * 330 : 0),
          vis = t > 3.4 && t < 10.12;
        const hr = j > 0 && j < 1 ? mix(-0.45, 0.4, jj) : 0;
        const kn = (x, y, fl, o = {}) =>
          live('n', x, y, 214, '#C98F5E', t, {fl, shoe: '#4A3A33', ...o, mid: () => ln('M8 -84Q22 -70 20 -48Q24 -34 18 -22', 6, '#5A3A20')});
        const inn = seg(t, 9.95, 10.2);
        if (vis && inn > 0) at(0, 0, 1, () => kn(158 + 30 * inn, 812 - 10 * inn, -1, {w: 14}));
        // очередь
        const Q = [['p', 72, WP], ['b', -12, BP], ['r', -100, '#E9C9A0'], ['p', -190, BP]];
        const fall = [0, 1, 2, 3].map(i => cl((t - 13.55 - i * 0.22) / 0.28));
        Q.forEach(([k, x, c], i) => {
          const mad = on(t, 6.3, 9.8),
            wow = on(t, 4.5, 6.3),
            zz = late && t < 11.95,
            look = wow ? cl((hx - x) / 60, -1, 1) : 1,
            a = fall[i];
          at(x, 806, 1, () =>
            live(k, 0, 6, k === 'r' ? 196 : k === 'b' ? 182 : 190, c, t, {
              ph: i * 1.3,
              m: a > 0.5 ? 'x' : wow ? 'o' : mad ? 'g' : zz ? 'z' : t > 13 ? 'o' : 'n',
              lx: look, ly: wow ? -0.9 : 0,
              j: mad ? 14 * abs(sin(t * 11 + i)) : 0,
              arm: mad ? [[-26, -66 + 8 * sin(t * 20 + i)], [26, -66 + 8 * cos(t * 20 + i)]] : k === 'p' && i === 3 ? [[-14, -30], [14, -30]] : null,
              say: speaks(E2, t, i === 2 ? 'granny' : 'crowd') || (mad && speaks(E2, t, 'crowd')),
              hat: k === 'r' ? scarf('#D9422E') : k === 'b' ? Y => ln(`M-13 ${Y}h7M6 ${Y}h7M-6 ${Y}h12`, 0.01) : null,
              mid: i === 3 && !mad ? () => at(0, -24, 1, () => { box(-22, -10, 44, 26, '#F4E7C8', 2.6); for (let q = 0; q < 3; q++) ln(`M-17 ${-4 + q * 7}H17`, 1.8, '#8C7A58'); }) : null
            }), 1, -1.5 * a * a);
          if (late && a === 0) web(x - 6, 806 - (k === 'b' ? 218 : 176), 0.5, i % 2 ? 1 : -1);
          if (zz && i % 2 === 0) lines(['z'], x + 34, 590 - 30 * mod(t, 1), 34, DK);
        });
        if (vis && inn === 0) kn(hx, hy, t > 6.2 ? 1 : -1, {w: t < 4.1 ? 20 : 0, r: -hr, m: t > 6.2 ? 'v' : 'n', lx: 0});
        if (late && t > 11.9) kn(mix(196, 158, seg(t, 11.9, 12.1)), 812, 1, {w: 0});
        puff(158, 812, t, 5.75, 1.3);
        if (late) g.globalAlpha = 1;
        g.restore();
        hook(t, 0, 4.4, 'Очередь на приём к королю', {y: 124});
        if (on(t, 4.75, 5.6)) hook(t, 4.75, 5.6, 'Конь умеет перепрыгивать', {y: 124, z: 44});
        talkB(E2, t);
        card(t, 10.6, 11.6, 'Прошло\nтри часа');
        if (t > 14.9)
          end(t - 14.9, 'Перепрыгните всех сами', u => {
            const y = 34 * abs(sin(u * 6));
            live('p', 0, 560, 160, BP, u, {m: 'o', ly: -1});
            live('n', 0, 424 - y, 156, '#C98F5E', u, {fl: -1, m: 'v', mid: () => ln('M8 -84Q22 -70 20 -48Q24 -34 18 -22', 6, '#5A3A20')});
          });
      }
    };

    // ------------------------------------------------------------------ 3. вечный шах
    const STEPS = [1.6, 2.5, 3.3, 4.0, 4.55, 5.0, 5.4, 5.72, 6.0, 6.24, 6.46, 6.66, 6.85, 7.03, 7.2, 7.36, 7.52];
    const LAST = 12.05;
    const E3 = {
      len: 17.4, ids: [], music: ['turca', 0, 0.3], turbo: 1,
      say: [
        ...[0, 1, 2, 3].map(i => [STEPS[i] - 0.12, STEPS[i] + 0.52, 'bq', 'Шах!', {x: -150, y: 420, tx: -150, ty: 500, z: 44}]),
        [8.2, 9.7, 'bq', 'Может… ничья?..', {x: -120, y: 420, tx: -150, ty: 510}],
        [9.8, 11.3, 'king', 'Нет! Мне один шаг остался!', {x: 50, y: 370, tx: 112, ty: 446, w: 300}],
        [11.4, 12.0, 'bqw', '…шах.', {x: -140, y: 430, tx: -150, ty: 520}],
        [13.2, 15.2, 'king', 'Завтра в то же время?', {x: 20, y: 352, tx: 60, ty: 426, w: 440}]
      ],
      sfx: [...STEPS.map((s, i) => [s + 0.12, i % 2 ? 'hop2' : 'hop1', 0.6]), [LAST + 0.1, 'hop1', 0.8], [LAST + 0.3, 'fanfare', 0.8], [8.0, 'pant', 0.5], [9.0, 'pant', 0.4], [14.2, 'thud', 0.9]],
      mute: [[7.75, 12.3]],
      f(t) {
        const all = [...STEPS, LAST],
          n = all.filter(s => t >= s + 0.12).length,
          win = t > LAST + 0.3;
        sky([0, '#F2B66E'], [0.45, '#F8DDA4'], [0.75, '#F6EBD0']);
        rect(-280, 900, 560, 80, '#7FA45C');
        sun(150, 330, 46, '#FFF3C4', '#ffd98a', 0.8);
        puffs(-40 + 5 * t, 420, 0.7, '#FFFDF4', 4);
        hill(600, 40, 3, '#96AF6C', 0, 2, 5);
        for (const [x, h] of [[-226, 150], [-180, 110], [-140, 170]]) {
          box(x - 20, 600 - h, 40, h, '#E2CB98', 4);
          ink(`M${x - 27} ${600 - h}L${x} ${556 - h}L${x + 27} ${600 - h}Z`, '#B0322A', 4);
        }
        hill(640, 26, 8, '#7FA45C', 0, 2, 5);
        const Q = board(0, 880, 760, 210, 0.5, {l: '#EBD9B0', d: '#A87646', edge: DK});
        // король шагает: клетки 4 и 5 ближнего ряда
        const st = all.filter(s => t >= s).length,
          s0 = all[st - 1] ?? -9,
          k = cl((t - s0) / 0.24),
          side = st % 2,
          u = mix(side ? 0 : 1, side ? 1 : 0, ez(k)),
          X = mix(82, 176, u) - 8,
          fast = st > 6 && st < 18;
        // ферзь соперника
        const tired = t > 7.7,
          dead = t > 14.2,
          pulse = all.some(s => on(t, s - 0.12, s + 0.12));
        at(-150 - 96 * (dead ? ez((t - 14.2) / 0.3) : 0), 800, 1, () =>
          live('q', 0, 0, 238, BP, t, {
            m: dead ? 'x' : tired ? 's' : 'g', lx: 1, ly: tired ? 0.6 : 0, sq: tired && !dead ? 0.045 * sin(t * 9) : pulse ? 0.09 : undefined,
            say: speaks(E3, t, 'bq') || (st < 18 && pulse && !tired), a: tired && !dead ? 0.1 + 0.03 * sin(t * 9) : 0,
            arm: dead ? null : tired ? [[-18, -14], [18, -14]] : [[-24, -34], [30, -66]],
            mid: () => {
              if (!tired) at(32, -68, 0.5, () => { ink('M0 -8L40 -26V26L0 8Z', '#E4694A', 5); box(-12, -9, 14, 18, CR, 4); });
            }
          }), 1, dead ? 1.45 * ez((t - 14.2) / 0.3) : 0);
        if (tired && !dead) drops(-150, 560, t, 4, 1.1);
        if (fast) for (let i = 0; i < 3; i++) ln(`M${X - 70 - i * 6 + 10 * sin(t * 40 + i)} ${640 + i * 40}h-26`, 5, 'rgba(36,28,22,.5)');
        live('k', X, 812, 262, WP, t, {
          j: sin(PI * k) * 34, a: (side ? 1 : -1) * 0.12 * sin(PI * k), m: win ? 'v' : on(t, 7.7, 9.8) ? 'o' : 'v', lx: on(t, 7.7, 15) ? -0.8 : side ? 0.6 : -0.6, say: speaks(E3, t, 'king'), shoe: '#E4694A',
          arm: win && t < 13.4 ? [[-34, -96 + 4 * sin(t * 20)], [34, -96 + 4 * cos(t * 20)]] : [[-26, -40 + 12 * sin(k * PI)], [26, -52 - 12 * sin(k * PI)]],
          mid: () => {
            ink('M-12 -86Q0 -82 12 -86L13 -91Q0 -88 -13 -91Z', RED, 2.4);
            ink('M12 -90l12 -5l-2 7l4 5z', RED, 2.2);
          }
        });
        if (st > 5 && !win) drops(X, 540, t, 4, 1.1);
        if (win) confetti(t, 70, 560, 1000);
        // счётчик шагов
        const c = min(10000, 9982 + n),
          b = n ? max(0, 1 - (t - all[n - 1] - 0.12) / 0.2) : 0;
        at(0, 250, 1 + 0.07 * b, () => {
          ink(rr(-186, -52, 372, 104, 30), '#231C17', 5);
          lines(['ШАГИ СЕГОДНЯ'], 0, -28, 21, '#C9B78F');
          lines([c.toLocaleString('ru-RU').replace(/\s/g, ' ')], 0, 6, 46, win ? '#8FE07A' : CR);
          rect(-150, 34, 300, 7, '#4A3D32');
          rect(-150, 34, 300 * cl((c - 9982) / 18), 7, win ? '#8FE07A' : YL);
        });
        hook(t, 0, 7.6, 'Вечный шах – это кардио', {y: 122, z: 46, w: 500});
        if (win) hook(t, LAST + 0.3, 15.2, '10 000! Цель дня!', {y: 134, z: 52, c: '#8FE07A'});
        talkB(E3, t);
        if (t > 15.6)
          end(t - 15.6, 'Заставьте короля побегать', u =>
            live('k', 26 * sin(u * 5), 545, 224, WP, u, {
              w: 14, m: 'v', shoe: '#E4694A', arm: [[-26, -52 + 10 * sin(u * 14)], [26, -52 - 10 * sin(u * 14)]],
              mid: () => ink('M-12 -86Q0 -82 12 -86L13 -91Q0 -88 -13 -91Z', RED, 2.4)
            })
          );
      }
    };

    // ------------------------------------------------------------------ 4. это была ловушка
    const TAKES = [[3.55, 'q', 4, 3], [8.75, 'r', 1, 2], [10.35, 'b', 6, 2], [10.8, 'n', 2, 3], [11.2, 'r', 6, 1], [11.55, 'p', 3, 2], [11.8, 'b', 1, 1]];
    const room = t => {
      rect(-280, -10, 560, 800, '#5C2F3A');
      for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) star(-252 + i * 72, 40 + j * 70, 6, '#77424C', 0, 0);
      for (const m of [-1, 1]) ink(pt(p => { p.moveTo(m * 290, -10); p.lineTo(m * 150, -10); p.quadraticCurveTo(m * 176, 240, m * 236, 400); p.quadraticCurveTo(m * 214, 520, m * 226, 700); p.lineTo(m * 290, 700); p.closePath(); }), '#A5322B', 5);
      for (const m of [-1, 1]) for (let i = 0; i < 3; i++) ln(`M${m * (188 + i * 32)} -10Q${m * (206 + i * 26)} 230 ${m * (250 + i * 16)} 390`, 4, '#7E2420');
      for (const m of [-1, 1]) oval(m * 240, 404, 34, 13, GD, 4);
    };
    const E4 = {
      len: 18.6, ids: ['napoleon'], music: ['march-29', 0, 0.3],
      say: [
        [1.7, 3.1, 'nap', 'Гениальный ход!', {x: -40, y: 262, tx: -50, ty: 360}],
        [5.2, 6.7, 'nap', 'Это ловушка.', {x: 40, y: 148, tx: 4, ty: 236, z: 42}],
        [6.9, 8.3, 'owl', 'Для кого?', {x: 130, y: 336, tx: 182, ty: 484}],
        [9.0, 10.2, 'nap', 'И это ловушка!', {x: -40, y: 262, tx: -50, ty: 360}],
        [12.5, 14.2, 'nap', 'Всё идёт по плану…', {x: -30, y: 262, tx: -50, ty: 360}],
        [14.4, 15.4, 'owl', 'Мат.', {x: 130, y: 336, tx: 182, ty: 484, z: 44}],
        [15.7, 16.9, 'nap', 'План Б.', {x: -40, y: 470, tx: -50, ty: 560}]
      ],
      sfx: [[1.1, 'whoosh', 0.5], [1.55, 'clack', 0.9], ...TAKES.map(([a], i) => [a, 'bonk', 0.9 - i * 0.05]), ...TAKES.map(([a], i) => [a + 0.05, 'slideup', i ? 0.35 : 0.6]), [4.0, 'crick', 0.8], [12.1, 'crick', 0.5], [14.3, 'clack', 1], [15.45, 'slidedown', 0.7]],
      mute: [[3.55, 5.1], [11.9, 12.5], [14.3, 17.2]],
      f(t) {
        g.save();
        const [sx, sy] = shake(t, 3.55, 0.35, 9);
        g.translate(sx, sy);
        const z = seg(t, 4.0, 4.3) * (1 - seg(t, 6.8, 6.95));
        if (z) focus(z, 1.5, -50, 470);
        room(t);
        const down = seg(t, 15.4, 16.2) * 190,
          swe = t > 8.7;
        bust('napoleon', -50 + (swe ? 1.6 * sin(t * 50) : 0), 640 + down - (on(t, 1.6, 3) ? 10 * abs(sin(t * 9)) : 0), 350, t, {talk: speaks(E4, t, 'nap'), still: on(t, 3.6, 5.2)});
        if (swe && t < 15.4) drops(-50, 448, t, 4, 1.35);
        // стол и доска подняты выше, чтобы их не закрывали подписи TikTok
        g.save();
        g.translate(0, -92);
        rect(-290, 840, 580, 300, '#8A5A34');
        const L = [];
        const gone = (k, a) => t >= a;
        // белые: Наполеон, дальний край (v=7), чёрные: сова, ближний
        const z0 = seg(t, 1.1, 1.55);
        const mine = [['k', 4, 6.3, 1], ['r', 1, 6.2, 1], ['b', 5, 6.1, 1], ['n', 2, 6, 1], ['r', 5, 4.6, 1], ['p', 3, 5, 1], ['b', 0, 5.4, 1]];
        const ord = [null, 1, 2, 3, 4, 5, 6];
        mine.forEach((m, i) => {
          const q = ord.indexOf(i);
          if (i === 0) {
            if (t < 14.45) L.push(m);
          } else if (t < TAKES[q][0]) L.push(m);
        });
        if (t < TAKES[0][0]) L.push(['q', mix(3, 4, z0), mix(6.3, 2.6, z0), 1, sin(PI * z0) * 90]);
        // чёрная пешка бьёт
        const hits = TAKES.filter(([a]) => t >= a - 0.22);
        const h = hits[hits.length - 1],
          home = [5, 1.4];
        const tgt = i => (i < 0 ? home : i === 0 ? [4, 2.6] : [mine[ord[i]][1], mine[ord[i]][2]]);
        const hi = hits.length - 1;
        const kz = h ? cl((t - h[0] + 0.22) / 0.22) : 0,
          A = tgt(hi - 1),
          B = tgt(hi);
        const mz = seg(t, 14.2, 14.42);
        const pu = h ? mix(A[0], B[0], kz) : home[0],
          pv = h ? mix(A[1], B[1], kz) : home[1];
        L.push(['p', mix(pu, 3, mz), mix(pv, 5.2, mz), 0, sin(PI * kz) * 60 + sin(PI * mz) * 60]);
        L.push(['k', 2.8, 0.2, 0], ['r', 0, 0.3, 0], ['b', 1.5, 0.4, 0]);
        const Q = table(L, {w: 500, bc: '#4A3A33'});
        rect(-290, 970, 580, 120, '#8A5A34');
        // павшие фигуры улетают
        TAKES.forEach(([a, k], i) => {
          const u = t - a;
          if (u < 0 || u > 1.1) return;
          const T = tgt(i),
            [X, Y] = Q(T[0] + 0.5, T[1] + 0.4),
            d = i % 2 ? 1 : -1;
          men(k, X + d * 230 * u, Y - 620 * u + 560 * u * u, 82, WP, d * u * 14);
          if (u < 0.16) star(X, Y - 40, 60, YL, u * 4, 4);
        });
        if (t >= 14.45) {
          const [X, Y] = Q(4.5, 6.6),
            q = ez((t - 14.45) / 0.35);
          at(X, Y, 1, () => men('k', 0, 0, 62, WP), 1, 1.5 * q);
        }
        g.restore();
        owl(182, 690, 214, t, speaks(E4, t, 'owl') ? 1 : 0);
        g.restore();
        hook(t, 0, 3.5, 'Когда зевнул ферзя');
        if (on(t, 10.3, 12.1)) hook(t, 10.3, 12.1, 'Ловушка! Ловушка! Ловушка!', {y: 170, z: 46, c: '#FF8A6B'});
        talkB(E4, t);
        if (t > 17)
          end(t - 17, 'Обыграйте Наполеона сами', u => bust('napoleon', 0, 560, 340 * min(1.04, back(u / 0.3)), u, {talk: 0}));
      }
    };

    // ------------------------------------------------------------------ 5. чей ход
    const study = (t, day) => {
      rect(-280, -10, 560, 800, '#D9C39A');
      // шкаф с книгами
      for (const X of [-262, 146]) {
        box(X, 250, 116, 420, '#6B4526', 5);
        for (let r = 0; r < 4; r++)
          for (let i = 0; i < 6; i++) box(X + 8 + i * 17, 268 + r * 100 + 12 * h2(i, r + X), 14, 82 - 12 * h2(i, r + X), ['#B0322A', '#7FB3BE', '#E2B64A', '#7E9A5A', '#8A6C8E'][floor(h2(i + 3, r + X) * 5)], 2.6);
      }
      // окно: день и ночь бегут
      const n = 0.5 - 0.5 * cos(day * TAU);
      box(-110, 236, 220, 270, '#6B4526', 6);
      g.save();
      g.beginPath();
      g.rect(-98, 248, 196, 246);
      g.clip();
      rect(-98, 248, 196, 246, '#BFE3EE');
      g.globalAlpha = n;
      rect(-98, 248, 196, 246, '#1F2C4A');
      g.globalAlpha = 1;
      const a = mod(day, 1) * TAU;
      ball(0 + 90 * sin(a), 400 - 110 * cos(a), 24, '#FFE08A', 4);
      ball(0 - 90 * sin(a), 400 + 110 * cos(a), 20, '#F6EBD0', 4);
      ink('M-98 494V450Q-40 420 10 446T98 430V494Z', '#7FA45C', 4);
      g.restore();
      ln('M0 248V494M-98 371H98', 6, '#6B4526');
    };
    const E5 = {
      len: 16.6, ids: ['plato', 'kant'], music: ['milan', 0, 0.34],
      say: [
        [0.9, 1.9, 'plato', 'Хм…', {x: -120, y: 330, tx: -128, ty: 420}],
        [1.8, 2.75, 'kant', 'Хм-м-м…', {x: 110, y: 330, tx: 130, ty: 420}],
        [9.7, 11.1, 'plato', 'Ваш ход.', {x: -110, y: 330, tx: -128, ty: 420}],
        [11.5, 13.0, 'kant', 'Я думал, ваш.', {x: 90, y: 330, tx: 130, ty: 420}],
        [14.0, 15.0, 'owl', 'А фигуры где?', {x: 0, y: 236, tx: 4, ty: 356, w: 340, z: 38}]
      ],
      sfx: [[0.4, 'tick', 0.5], [1.0, 'tick', 0.5], [1.6, 'tick', 0.5], [2.2, 'tick', 0.5], [2.8, 'whoosh', 0.5], [3.8, 'whoosh', 0.5], [5.0, 'whoosh', 0.5], [6.2, 'gong', 0.6], [11.15, 'crick', 0.6], [13.1, 'scratch', 0.8], [13.6, 'boing', 0.8]],
      mute: [[11.1, 11.5], [13.05, 15]],
      f(t) {
        const day = t < 2.8 ? 0.0 : t < 7.6 ? ((t - 2.8) / 4.8) ** 1.6 * 9 : 9,
          old = seg(t, 5.2, 7.4);
        g.save();
        const z = seg(t, 12.9, 13.1);
        if (z) focus(z, 1.32, 0, 610);
        study(t, day);
        const hm = t < 9.6;
        bust('plato', -130, 652, 250, t, {talk: speaks(E5, t, 'plato'), still: hm && mod(t, 4) > 2});
        bust('kant', 130, 652, 250, t, {fl: 1, talk: speaks(E5, t, 'kant'), ph: 2});
        // стол без фигур, поднят над подписями
        g.save();
        g.translate(0, -86);
        rect(-290, 840, 580, 300, '#7A4E2C');
        const Q = table([], {w: 480, c: '#7A4E2C'});
        rect(-290, 970, 580, 120, '#7A4E2C');
        if (old > 0) {
          for (const [i, [a, b]] of [[3.4, 5.6], [4.7, 4.2], [3.6, 2.4], [0.4, 1.0], [7.1, 0.9]].entries()) {
            const [X, Y] = Q(a, b),
              s = old * (0.8 + 0.12 * i);
            at(X, Y, s, () => {
              ln('M0 0Q-3 -16 0 -30', 5, '#5E8A4A');
              ink('M0 -8Q-18 -18 -20 -4Q-10 2 0 -8Z', '#7FA45C', 3);
              for (let q = 0; q < 5; q++) ball(cos((q * TAU) / 5) * 9, -36 + sin((q * TAU) / 5) * 9, 6, i % 2 ? '#E98A9A' : '#FFFDF4', 2.4);
              ball(0, -36, 5, GD, 2.4);
            });
          }
        }
        g.restore();
        // бороды за двести лет выросли до самой доски
        if (old > 0)
          for (const [x, y, w, H0] of [[-131, 596, 24, 150], [130, 550, 27, 178]]) {
            const h = H0 * old,
              a = 6 * sin(t * 1.7 + x);
            ink(
              pt(p => {
                p.moveTo(x - w, y);
                p.quadraticCurveTo(x, y + (x < 0 ? -10 : 9), x + w, y);
                p.bezierCurveTo(x + w * 1.4, y + h * 0.5, x + w * 1.1 + a, y + h * 0.8, x + w * 0.4 + a, y + h);
                p.bezierCurveTo(x - w * 0.6, y + h * 0.86, x - w * 1.4, y + h * 0.5, x - w, y);
                p.closePath();
              }),
              '#F1EBDD',
              4
            );
            for (const m of [-9, 0, 9]) ln(`M${x + m} ${y + 14}Q${x + m * 1.4} ${y + h * 0.5} ${x + 7 + m * 0.3} ${y + h * 0.82}`, 2.6, '#B8AE9A');
          }
        if (old > 0) {
          g.globalAlpha = old;
          web(-262, 250, 1.3, 1);
          web(262, 250, 1.3, -1);
          web(-222, 424, 0.7, 1);
          web(214, 424, 0.7, -1);
          g.globalAlpha = 1;
        }
        // сова выглядывает из-за стола
        const up = seg(t, 13.5, 13.75);
        if (up > 0) owl(0, 830 - 170 * up, 190, t, speaks(E5, t, 'owl') ? 1 : 0);
        g.restore();
        hook(t, 0, 2.8, 'Два философа играют в шахматы', {z: 46});
        const N = [[2.9, 3.8, 'Час спустя'], [3.9, 5.0, 'День спустя'], [5.1, 6.2, 'Год спустя'], [6.3, 8.2, 'Двести лет спустя']];
        for (const [a, b, s] of N) hook(t, a, b, s, {z: 56, y: 140});
        talkB(E5, t);
        if (t > 15.1)
          end(t - 15.1, 'Сыграйте с философами', u => {
            bust('plato', -110, 540, 230, u, {});
            bust('kant', 110, 540, 230, u, {fl: 1});
          });
      }
    };
    const EP = {interview: E1, queue: E2, cardio: E3, trap: E4, turn: E5};
    return {
      EP,
      ready: async () => {
        await loadOwl();
        await Promise.all([...new Set(Object.values(EP).flatMap(e => e.ids))].map(i => load(i, 760)));
      },
      meta: () => Object.fromEntries(Object.entries(EP).map(([k, e]) => [k, {len: e.len, say: e.say.map(l => l.slice(0, 4)), sfx: e.sfx, music: e.music, mute: e.mute || [], turbo: e.turbo || 0}])),
      frame: (c, id, t) => {
        const k = c.width / 540;
        g = c.getContext('2d');
        V = 270;
        SH = 1;
        g.setTransform(k, 0, 0, k, c.width / 2, 0);
        g.globalAlpha = 1;
        g.lineJoin = g.lineCap = 'round';
        rect(-300, 0, 600, 960, DK);
        EP[id].f(t);
      }
    };
  })();

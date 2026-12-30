// Движение: переходы между страницами, появление карточек, расстановка фигур, победа и автопереход дальше.
// Всё выключается, если посетитель просил систему убрать анимацию.
const Flow = {
  calm: () => matchMedia('(prefers-reduced-motion:reduce)').matches,
  add: typeof KeyframeEffect !== 'undefined' && 'composite' in KeyframeEffect.prototype,
  EZ: 'cubic-bezier(.2,.75,.2,1)',
  // Safari и все браузеры iPhone. В конце перехода startViewTransition они запускают анимации внутри страницы
  // второй раз, и блоки вздрагивают. Там новая страница встаёт сразу, а поднимаются только сами блоки
  webkit: typeof GestureEvent !== 'undefined',

  // Переход: старая страница гаснет, новая поднимается; портрет соперника с карточки перелетает к доске
  go(fn) {
    this.stop();
    if (this.calm()) return fn();
    const f = this.from;
    this.from = null;
    if (this.webkit) {
      fn();
      return this.enter();
    }
    if (!document.startViewTransition || document.hidden) {
      fn();
      return this.enter(true);
    }
    const src = f && f.isConnected && f.getAttribute('src');
    if (src) f.style.viewTransitionName = 'foe';
    let g = null;
    const t = document.startViewTransition(() => {
      if (f) f.style.viewTransitionName = '';
      fn();
      g = src && $$('.sp .face,.foe .face', view).find(e => e.getAttribute('src') === src);
      if (g) g.style.viewTransitionName = 'foe';
      this.enter();
    });
    t.ready.catch(() => {});
    t.finished
      .catch(() => {})
      .then(() => {
        if (g) g.style.viewTransitionName = '';
      });
  },
  // Карточки и разделы поднимаются по очереди, когда доезжают до экрана
  enter(all) {
    if (this.calm()) return;
    if (!this.io && typeof IntersectionObserver !== 'undefined')
      this.io = new IntersectionObserver(E => {
        let n = 0;
        E.forEach(e => {
          if (e.isIntersecting) {
            this.io.unobserve(e.target);
            this.rise(e.target, Math.min(n++ * 60, 360));
          }
        });
      });
    if (!this.io) return;
    this.io.disconnect();
    let n = 0;
    const H = innerHeight,
      // разделы за краем экрана ещё не разложены (Lazy): размеры внутри них не спрашиваем
      far = new Map();
    if (all) view.animate({opacity: [0, 1], transform: ['translateY(16px)', 'none']}, {duration: 380, easing: this.EZ});
    $$(
      '.sec-title,.sec>.lede,.cat>h1,.cat>h2,.cat>.lede,.cards>li,.cm,.nd,.trio>a,.tl>div,.next,.strip,.stage,.hero-t>*,.hero-b,.cm-how>li,.day,.hw>*',
      view
    ).forEach(e => {
      // доска расставляет фигуры сама: двух движений сразу Safari не любит
      if (this.webkit && e.matches('.hero-b,.day')) return;
      const x = e.closest('.sec,.hs');
      if (x && !far.has(x)) far.set(x, x.getBoundingClientRect().top >= H);
      if (far.get(x)) return this.io.observe(e);
      const r = e.getBoundingClientRect();
      if (!r.height) return;
      if (r.top < H && r.bottom > 0) this.rise(e, Math.min((this.webkit ? 0 : 80) + n++ * 45, 620));
      else if (r.top >= H) this.io.observe(e);
    });
  },
  dlg(d) {
    if (!this.calm())
      d.animate(
        [
          {opacity: 0, transform: 'translateY(26px)'},
          {opacity: 1, transform: 'none'}
        ],
        {duration: 340, easing: this.EZ}
      );
  },
  rise(e, d = 0) {
    e.animate(
      [
        {opacity: 0, transform: 'translateY(18px)'},
        {opacity: 1, transform: 'none'}
      ],
      {duration: 520, delay: d, easing: this.EZ, fill: 'backwards'}
    );
  },

  // Фигуры встают на доску волной
  deal(b) {
    if (!this.add || this.calm() || b.el.classList.contains('mini') || b.pcs.size < 3) return;
    for (const [s, n] of b.pcs) {
      const [x, y] = b.xy(s),
        d = 60 + x * 20 + Math.abs(y - b.nr / 2) * 16;
      n.animate({opacity: [0, 1]}, {duration: 180, delay: d, fill: 'backwards'});
      n.animate(
        {transform: ['translateY(-34%) scale(.86)', 'none']},
        {duration: 340, delay: d, easing: 'cubic-bezier(.25,1.2,.4,1)', fill: 'backwards', composite: 'add'}
      );
    }
  },
  // Взятая фигура тает, а не пропадает
  gone(n) {
    if (!this.add || this.calm()) return n.remove();
    n.classList.add('gone');
    n.animate({transform: ['none', 'scale(.55)']}, {duration: 230, delay: 90, fill: 'forwards', composite: 'add'});
    n.animate({opacity: [1, 0]}, {duration: 230, delay: 90, fill: 'forwards'}).onfinish = () => n.remove();
    setTimeout(() => n.remove(), 600);
  },
  // Король проигравшего падает
  fall(b, c) {
    if (!this.add || this.calm()) return;
    const n = [...b.pcs.values()].find(n => n.p === c + 'k');
    if (n)
      n._f = n.animate(
        {transform: ['none', 'rotate(-14deg)', 'translate(9%,10%) rotate(82deg)', 'translate(9%,10%) rotate(76deg)']},
        {duration: 900, delay: 250, easing: 'ease-in-out', fill: 'forwards', composite: 'add'}
      );
  },

  // Вызывается из say(): верный ход человека даёт вспышку на поле, конец задания запускает переход
  said(el, c) {
    this.stop();
    if (c === 'bad' && typeof Wear !== 'undefined') Wear.mood('oops', 3);
    // в обычной партии совет тренера без гудка, он только для заданий
    if (c === 'bad' && !/^(trainer|d-|old-|online)/.test(nav.here || '')) Fx.wrong();
    if (c !== 'ok') return;
    const b = el.closest('.play,.day') && $('.board', el.closest('.play,.day'));
    const B = b && b.bd;
    if (B && B.last && Date.now() - (B.mt || 0) < 4000) {
      B.mt = 0;
      this.spark(B, B.last[1]);
    }
    const a = $('.row>a.btn-gold', el);
    if (a) this.next(a, {len: el.textContent.length, show: true});
  },
  spark(b, s) {
    if (this.calm()) return;
    const [x, y] = b.xy(s),
      d = document.createElement('div');
    d.className = 'spk';
    d.style.cssText = `left:${((x + 0.5) * 100) / b.nc}%;top:${((y + 0.5) * 100) / b.nr}%;width:${100 / b.nc}%`;
    d.innerHTML = '<i></i>' + Array.from({length: 8}, (_, i) => `<b style="--a:${i * 45 + 22}deg"></b>`).join('');
    b.el.append(d);
    setTimeout(() => d.remove(), 900);
  },

  // Победа: на доске расцветает венок. n: 1 — задача, шаг урока, 2 — урок, упражнение, 3 — ступень, поединок, партия
  win(b, n, {stars = 0, king = '', t = ''} = {}) {
    Wear.mood('joy', n > 2 ? 6 : 3);
    if (!b || !b.el) return;
    Fx.play(n > 2 ? 'win' : n > 1 ? 'good' : 'ok', 0.18);
    // в телефоне включено «Уменьшение движения»: венок лежит спокойно, без полёта листьев
    const calm = this.calm();
    if (king) this.fall(b, king);
    $$('.vic', b.el).forEach(e => e.remove());
    const d = document.createElement('div');
    d.className = 'vic v' + n + (calm ? ' still' : '');
    d.setAttribute('aria-hidden', 'true');
    const N = calm ? 0 : n > 2 ? 46 : n > 1 ? 26 : 16,
      rn = (a, z) => a + Math.random() * (z - a);
    const leaf = (i, s) => {
      const k = i / 8,
        a = ((118 - k * 150) * Math.PI) / 180,
        R = 39,
        x = 50 + s * Math.cos(a) * R,
        y = 50 + Math.sin(a) * R,
        t = (118 - k * 150) * s + (s > 0 ? 0 : 180) - s * 90;
      return [-1, 1]
        .map(
          q =>
            `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t + q * 32).toFixed(0)})"><path class="lf" style="--d:${(0.12 + i * 0.06).toFixed(2)}s" d="M0 0C3.500-3.600 9.500-3.800 13 0 9.500 3.200 3.500 3 0 0Z"/></g>`
        )
        .join('');
    };
    const T1 = t || (n > 2 ? T.fl.win : '');
    d.innerHTML =
      `<svg viewBox="0 0 100 100"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8c6c35"/><stop offset=".45" stop-color="#f0dca6"/><stop offset="1" stop-color="#a9874a"/></linearGradient></defs>${[-1, 1].map(s => `<path class="st" pathLength="1" d="M50 90C${50 + s * 22} 88 ${50 + s * 39} 72 ${50 + s * 39.5} 50 ${50 + s * 39.5} 34 ${50 + s * 33} 22 ${50 + s * 26} 16"/>${Array.from({length: 9}, (_, i) => leaf(i, s)).join('')}`).join('')}</svg>` +
      (T1 || stars
        ? `<div class="vt">${T1 ? `<b>${T1}</b>` : ''}${stars ? `<p>${[1, 2, 3].map(i => `<i class="${i <= stars ? 'on' : ''}" style="--d:${0.55 + i * 0.22}s">★</i>`).join('')}</p>` : ''}</div>`
        : '') +
      Array.from({length: N}, (_, i) => {
        const a = rn(0, Math.PI * 2),
          r = rn(18, n > 2 ? 62 : 44);
        return `<u class="${i % 3 ? '' : 'l'}" style="--x:${(Math.cos(a) * r).toFixed(1)}cqw;--y:${(Math.sin(a) * r - rn(4, 16)).toFixed(1)}cqw;--r:${Math.round(rn(-300, 300))}deg;--s:${rn(0.6, 1.35).toFixed(2)};--d:${rn(0, 0.22).toFixed(2)}s"></u>`;
      }).join('');
    b.el.append(d);
    setTimeout(() => d.remove(), n > 2 ? 3700 : n > 1 ? 2100 : 1700);
  },

  // Автопереход: на кнопке течёт время. Пока страницу листают или держат пальцем, счёт стоит, потом идёт дальше с того же места.
  // Отменяют его только «Остаться здесь», другая кнопка или ссылка и стрелки, которыми листают ходы.
  next(a, {len = 0, ms = 0, min = 3000, show = false} = {}) {
    this.stop();
    if (!a) return;
    // венок положен за каждое решённое задание: если экран не показал свой, показываем малый
    const pl = a.closest('.play,.day'),
      bd = pl && $('.board', pl);
    if (bd && bd.bd) setTimeout(() => a.isConnected && !$('.vic', bd) && this.win(bd.bd, 1));
    if (S.set.next === false || this.calm()) return;
    ms = ms || clamp(2000 + len * (S.lang === 'zh' ? 2.2 : 1) * 17, min, 8000);
    const w = document.createElement('button');
    w.type = 'button';
    w.className = 'stay';
    w.textContent = T.fl.stay;
    a.after(w);
    const own = a.closest('.tools');
    if (own) own.append(w);
    let left = ms,
      was = performance.now(),
      busy = -1e9,
      down = false,
      held = false;
    const step = () => {
        const n = performance.now(),
          d = Math.min(n - was, 300),
          // палец, о котором браузер забыл сообщить, что его подняли, держит счёт не дольше восьми секунд
          hold = document.hidden || n - busy < (down ? 8000 : 250) || !!String(getSelection() || '');
        was = n;
        if (!a.isConnected) return this.stop();
        if (hold !== held) {
          held = hold;
          a.classList.toggle('hold', hold);
          if (!hold) left = Math.max(left, 1000);
        }
        if (hold || (left -= d) > 0) return;
        this.stop();
        a.click();
      },
      touch = e => {
        busy = performance.now();
        if (e.touches) down = e.touches.length > 0;
      },
      off = e => {
        const c = e.target.closest('a,button,summary,input,label,select,textarea,[role=button],[data-i],[data-go]');
        if (c === a) $$('.vic').forEach(x => x.remove());
        else if (c && c.id !== 'mus-btn') this.stop();
      },
      key = e => {
        if (/^(Arrow(Left|Right)|Escape)$/.test(e.key)) this.stop();
      },
      E = ['scroll', 'wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel'],
      tm = setInterval(step, 100),
      sh =
        show &&
        setTimeout(() => {
          if (a.getBoundingClientRect().bottom > innerHeight - 8) a.scrollIntoView({block: 'end', behavior: 'smooth'});
        }, 1000);
    E.forEach(x => addEventListener(x, touch, {passive: true, capture: true}));
    document.addEventListener('click', off, true);
    document.addEventListener('keydown', key, true);
    this.un = () => {
      clearInterval(tm);
      clearTimeout(sh);
      E.forEach(x => removeEventListener(x, touch, true));
      document.removeEventListener('click', off, true);
      document.removeEventListener('keydown', key, true);
      a.classList.remove('tick', 'hold');
      w.remove();
    };
    a.style.setProperty('--t', ms + 'ms');
    a.classList.remove('hold');
    a.classList.add('tick');
  },
  stop() {
    if (this.un) {
      const u = this.un;
      this.un = null;
      u();
    }
  }
};
document.addEventListener(
  'click',
  e => {
    const a = e.target.closest && e.target.closest('a[data-k]');
    Flow.from = (a && (a.matches('#h-go') ? $('#h-foe .face') : $('img.face', a))) || null;
  },
  true
);

// Мультики кампаний: обложка с кнопкой. Рисовальщик (js/film.js) загружается только после нажатия.
const Cine = {
  PLAY: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
  img: (id, s = '') => `${ROOT}img/film/${id}${s}.webp`,
  box: (id, lazy) =>
    `<figure class="film" data-film="${id}"><button type="button" class="fm-p"><img src="${Cine.img(id)}" srcset="${Cine.img(id, '-m')} 800w, ${Cine.img(id)} 1200w" sizes="(max-width: 860px) 100vw, 860px" width="960" height="540" alt=""${lazy ? ' loading="lazy"' : ''}><span class="fm-b">${Cine.PLAY}${T.fm.intro}</span></button></figure>`,
  who: id => (id === 'home' ? T.hp.t : duP(duOf({machines: 'philidor'}[id] || Film.SC[id].ids[0])).n),
  async play(fig) {
    const id = fig.dataset.film,
      old = fig.innerHTML,
      L = T.fm[id],
      calm = Flow.calm(),
      me = (this.cur = {});
    fig.classList.add('wait');
    try {
      if (!window.Film) await loadScript('js/film.js');
      await Film.ready(id);
    } catch (e) {
      console.warn('film', e);
      fig.classList.remove('wait');
      return;
    }
    fig.classList.remove('wait');
    if (!fig.isConnected || this.cur !== me) return;
    const b = (c, t, x = '') => `<button type="button" class="fm-t ${c}"${x}>${t}</button>`,
      c = id !== 'home' && campOf(id);
    const mu = () => {
      const e = $('.fm-mu', fig);
      if (e) e.setAttribute('aria-pressed', !!Music.playing);
    };
    const start = () => {
      fig.innerHTML = `<div class="fm-s"><canvas role="img" aria-label="${esc(L.join(' '))}"></canvas></div><div class="fm-c"><p aria-live="polite"></p><div>${b('fm-mu', T.fm.snd, ' aria-pressed="false"')}${b('fm-x', T.fm.skip)}</div></div>`;
      fig.classList.add('on');
      mu();
      const cv = $('canvas', fig),
        cap = $('.fm-c p', fig),
        box = $('.fm-s', fig);
      let t = 0,
        last = 0,
        stop = false,
        shot = -1,
        ended = 0,
        raf = 0;
      const size = () => {
        const w = fig.clientWidth,
          tall = w < 560;
        cv.style.aspectRatio = tall ? '4/5' : '16/9';
        const k = Math.min(devicePixelRatio || 1, 2, 1500 / w);
        cv.width = Math.round(w * k);
        cv.height = Math.round(cv.width * (tall ? 1.25 : 0.5625));
      };
      size();
      const scene = () => (t < Film.CUT ? 0 : t < Film.CUT2 ? 1 : 2),
        draw = () => Film.frame(cv, id, calm ? [2.9, 8.6, 11.6][scene()] : t);
      const text = n => {
        if (n === shot) return;
        shot = n;
        cap.innerHTML = n > 1 ? `<b>${this.who(id)}${T.loc === 'zh' ? '：' : ':'}</b> ${L[1]}` : L[n && 2];
        if (!calm)
          cap.animate(
            [
              {opacity: 0, transform: 'translateY(6px)'},
              {opacity: 1, transform: 'none'}
            ],
            {duration: 320}
          );
      };
      const end = () => {
        if (ended) return;
        ended = 1;
        const d = document.createElement('div');
        d.className = 'fm-e';
        const go = c ? Camp.open(c) && Camp.goal(c) : 'campaigns';
        d.innerHTML = `<p>${c ? T.cp.n[id][0] : 'History Chess'}</p>${c ? `<span>${T.cp.n[id][1]}</span>` : ''}<div class="row">${go ? `<a class="btn btn-gold" href="#${go}">${T.fm.go}</a>` : ''}${btn('fm-again', T.fm.again, 'btn-night')}</div>`;
        box.append(d);
        $('#fm-again').onclick = start;
        const x = $('.fm-x', fig);
        x.textContent = T.fm.close;
        if (!calm) d.animate([{opacity: 0}, {opacity: 1}], {duration: 420});
      };
      const tick = n => {
        if (!cv.isConnected || this.cur !== me) return;
        raf = requestAnimationFrame(tick);
        if (document.hidden || stop) {
          last = n;
          return;
        }
        t += Math.min(0.1, last ? (n - last) / 1e3 : 0);
        last = n;
        if (t < Film.END + 5 || (calm && t < Film.END + 1)) draw();
        else cancelAnimationFrame(raf);
        text(scene());
        if (t >= Film.END) end();
      };
      if (typeof Owl !== 'undefined') Owl.away();
      this.seek = x => {
        t = x;
      };
      draw();
      text(0);
      raf = requestAnimationFrame(tick);
      cv.onclick = () => {
        if (ended) return;
        stop = !stop;
        box.classList.toggle('stop', stop);
      };
      const ro =
        typeof ResizeObserver !== 'undefined' &&
        new ResizeObserver(() => {
          if (!cv.isConnected) return ro.disconnect();
          size();
          draw();
        });
      if (ro) ro.observe(fig);
      $('.fm-mu', fig).onclick = () => {
        Music.turn(!Music.playing);
        mu();
        setTimeout(mu, 400);
      };
      $('.fm-x', fig).onclick = () => {
        if (ended) {
          this.cur = null;
          fig.innerHTML = old;
          fig.classList.remove('on');
        } else {
          t = Film.END;
          end();
        }
      };
    };
    start();
    if (fig.getBoundingClientRect().bottom > innerHeight || fig.getBoundingClientRect().top < 60)
      fig.scrollIntoView({block: 'center', behavior: calm ? 'auto' : 'smooth'});
  }
};
document.addEventListener('click', e => {
  const p = e.target.closest('.fm-p');
  if (p) Cine.play(p.closest('.film'));
});

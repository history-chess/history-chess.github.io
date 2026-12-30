// Просмотр партии: кнопки под доской, стрелки клавиатуры и нажатие на ход в записи. Сама партия при этом не меняется.
const stepBar = () => {
  const [a, b, c, d] = T.sd.nav,
    i = (t, k, p) =>
      `<button type="button" data-go="${k}" aria-label="${t}" title="${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg></button>`;
  return `<div class="stp" role="group" aria-label="${T.t.rec}">${i(a, 'first', 'M18 5l-8 7 8 7M6.500 5v14')}${i(b, 'prev', 'M15 5l-8 7 8 7')}<output class="stp-n"></output>${i(c, 'next', 'M9 5l8 7-8 7')}${i(d, 'last', 'M6 5l8 7-8 7M17.500 5v14')}</div>`;
};
// Место для пояснения к ходу, который сейчас на доске
const stepNote = '<div class="stp-w" aria-live="polite" hidden></div>';

class Step {
  // root — экран партии; b — доска; start — начальная позиция;
  // items() → ходы: {t: запись, n: номер, w: ход белых, a: позиция после хода, m: [откуда, куда], k: шах};
  // why(i) — пояснение к ходу i, cls(i) — его оценка, back() — показать партию как есть, off() — сейчас листать нельзя,
  // took(fen) — взятые фигуры, full — партия кончена: пояснение есть и у последнего хода
  constructor(o) {
    Object.assign(this, {i: null, L: [], full: false}, o);
    this.base = {cls: o.cls, why: o.why};
    this.play = $('.play', this.root);
    this.bar = $('.stp', this.root);
    this.note = $('.stp-w', this.root);
    this.ol = $('.moves', this.root);
    const f = {first: () => 0, prev: () => this.at - 1, next: () => this.at + 1, last: () => this.L.length};
    this.bar.onclick = e => {
      const x = e.target.closest('[data-go]');
      if (x) this.go(f[x.dataset.go]());
    };
    if (this.ol)
      this.ol.onclick = e => {
        const x = e.target.closest('[data-i]');
        if (x) this.go(+x.dataset.i);
      };
    this.b.step = this;
    Step.now = this;
    // на телефоне, повёрнутом набок, под доской места нет: кнопки переходят в правую колонку
    const side = $('.play-side', this.root),
      home = document.createComment('stp');
    this.bar.before(home);
    this.put = () => (Step.low.matches ? side.prepend(this.bar) : home.after(this.bar));
    this.put();
  }
  // сколько ходов показано на доске
  get at() {
    return this.i == null ? this.L.length : this.i;
  }
  // партия изменилась: запись и кнопки заново. keep — не сбивать того, кто листает
  draw(keep) {
    const was = this.L.length;
    this.L = this.items();
    if (keep && this.i != null) {
      if (this.L.length > was) this.news = true;
      if (this.news && !this.full) this.tell();
    } else this.quit();
    this.list();
    this.mark();
  }
  // новая партия на той же доске
  reset() {
    Study.stop();
    Object.assign(this, this.base, {full: false, told: null, on: null});
    this.quit();
  }
  // убрать просмотр, не трогая доску
  quit() {
    this.i = null;
    this.news = false;
    this.b.view = null;
    this.play.classList.remove('back');
    this.note.hidden = true;
    this.note.innerHTML = '';
    const o = this.own;
    this.own = null;
    if (o) Object.assign(this.b, o);
  }
  list() {
    const e = this.ol;
    if (!e) return;
    const L = this.L,
      cell = i => {
        const x = L[i];
        if (!x) return '<span></span>';
        const k = (this.cls && this.cls(i)) || '';
        return `<button type="button" data-i="${i + 1}" class="${k}">${x.t}${{blun: '??', mist: '?', inac: '?!'}[k] || ''}</button>`;
      };
    let h = '',
      i = 0;
    if (L.length && !L[0].w) h += `<li><i>${L[0].n}.</i><span>…</span>${cell(i++)}</li>`;
    for (; i < L.length; i += 2) h += `<li><i>${L[i].n}.</i>${cell(i)}${cell(i + 1)}</li>`;
    e.innerHTML = h;
    e.hidden = !h;
    e.scrollTop = 1e6;
  }
  name(i) {
    const x = this.L[i];
    return x ? `${x.n}${x.w ? '.' : '…'} ${x.t}` : T.sd.st;
  }
  mark() {
    const n = this.L.length,
      a = this.at,
      no = !n || (this.off && this.off());
    $$('[data-go]', this.bar).forEach(
      x => (x.disabled = no || (/first|prev/.test(x.dataset.go) ? a === 0 : a === n && (this.i == null || this.full)))
    );
    $('.stp-n', this.bar).textContent = n ? this.name(a - 1) : '';
    this.bar.classList.toggle('new', !!this.news);
    if (this.on) this.on(a);
    if (!this.ol) return;
    const was = $('[aria-current]', this.ol),
      x = $(`[data-i="${a}"]`, this.ol);
    if (was) was.removeAttribute('aria-current');
    if (x) {
      x.setAttribute('aria-current', 'true');
      const y = x.parentNode.offsetTop - this.ol.offsetTop,
        h = this.ol.clientHeight;
      if (y < this.ol.scrollTop || y + 34 > this.ol.scrollTop + h) this.ol.scrollTop = y - h / 2 + 16;
    } else if (!a) this.ol.scrollTop = 0;
  }
  go(i) {
    const n = this.L.length;
    if (!n || (this.off && this.off())) return;
    i = clamp(i, 0, n);
    if (i === n && !this.full) return this.live();
    const b = this.b,
      far = Math.abs(i - this.at) > 1;
    if (this.own) this.quit();
    this.i = i;
    b.view = () => this.full || this.live();
    b.movable = '';
    b.mark();
    this.pos(i, !far);
    this.play.classList.add('back');
    this.tell();
    this.mark();
  }
  pos(i, anim) {
    const x = this.L[i - 1],
      f = x ? x.a : this.start;
    this.b.set(f, {last: x && x.m, check: !!x && x.k, anim});
    this.b.movable = '';
    this.b.paint();
    if (this.took) this.took(f);
  }
  tell() {
    const i = this.i - 1,
      e = this.note,
      x = this.L[i];
    let h = `<p class="stp-h"><b>${this.name(i)}</b>`;
    if (x) {
      const k = this.cls && this.cls(i);
      let w = '';
      try {
        w = (this.why && this.why(i)) || '';
      } catch (err) {
        console.warn(err);
      }
      h += `${T.sd.q[k] ? `<i class="${k}">${T.sd.q[k]}</i>` : ''}</p>${w}`;
    } else h += `</p>${this.full ? `<p>${T.sd.tip}</p>` : ''}`;
    if (!this.full)
      h += `${this.news ? `<p>${T.sd.went}</p>` : ''}<p class="row"><button type="button" class="btn btn-line" data-live>${T.sd.live}</button></p>`;
    e.innerHTML = h;
    e.hidden = false;
    const l = $('[data-live]', e);
    if (l) l.onclick = () => this.live();
    if (this.told) this.told(i, e);
  }
  // доска и пояснение видны целиком: на телефоне они друг под другом, на компьютере рядом
  see() {
    const wide = innerWidth >= 900;
    (wide ? this.note : $('.bd', this.root)).scrollIntoView({
      block: wide ? 'nearest' : 'start',
      behavior: Flow.calm() ? 'auto' : 'smooth'
    });
  }
  // к партии: доска снова показывает последнюю позицию
  live() {
    if (this.i == null) return;
    this.quit();
    this.back();
    this.mark();
  }
}
// На телефоне, повёрнутом набок, под доской места нет: кнопки переходят в правую колонку.
// Подписка на поворот одна на весь сайт: своя у каждой партии удерживала бы в памяти все пройденные экраны
Step.low = matchMedia('(min-width: 560px) and (max-width: 1100px) and (max-height: 520px)');
Step.low.addEventListener('change', () => {
  if (Step.now && Step.now.bar.isConnected) Step.now.put();
});
addEventListener('keydown', e => {
  const s = Step.now,
    k = {ArrowLeft: -1, ArrowRight: 1}[e.key],
    t = e.target;
  if (!k || !s || !s.bar.isConnected || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if ($('dialog[open]') || (t.closest && t.closest('input,textarea,select,.subs,.nav,.lang,.owl-w,[role=slider]')))
    return;
  // доска, на которую перешли клавишей Tab, сама двигает курсор стрелками
  const d = t.closest && t.closest('.board');
  if (d && !(d.bd && d.bd.ms)) return;
  e.preventDefault();
  s.go(s.at + k);
});

// Рукопись Альфонсо X, 1283 год: листы с миниатюрами, на которых доска становится настоящей
const Leaf = {
  LIB: 'https://rbme.patrimonionacional.es/s/rbme/item/13125',
  img: (f, s = '') => `${ROOT}img/ms/${f}${s}.webp`,
  scan: f =>
    `https://imagenes.patrimonionacional.es/iiif/2/T-I-6%2FFOL-${f.slice(0, -1).padStart(4, '0')}${f.slice(-1).toUpperCase()}.jpg/full/1400,/0/default.jpg`,
  fol: f => T.ms.fol(f.slice(0, -1), f.slice(-1) === 'v'),
  of: k => LEAVES.find(x => x[0] === k),
  who: 'Patrimonio Nacional. Real Biblioteca del Monasterio de El Escorial, T-I-6',
  mate(k) {
    const D = OLDP[k];
    return T.ms.mate(D.f.split(' ')[1] === 'w', (D.s.split(' ').length + 1) / 2);
  },
  head(k) {
    const [, f, n] = this.of(k);
    return `${this.fol(f)}${n ? (S.lang === 'zh' ? '，' : ', ') + T.ms.num(n) : ''}`;
  },
  cap: s => s.charAt(0).toUpperCase() + s.slice(1),
  // карточка-приглашение на странице истории и кампании
  card: (k = 'cl-ms38') => {
    const f = Leaf.of(k);
    return `<a class="ms-c" href="#alfonso"><img src="${Leaf.img(f[1], '-s')}" width="520" height="${Math.round((520 * f[4]) / 1100)}" alt="" loading="lazy"><span><b>${T.ms.t}</b><span>${T.ms.l}</span></span></a>`;
  },
  // миниатюра на странице самой задачи
  side(k) {
    const f = this.of(k);
    if (!f) return '';
    return `<figure class="ms-s"><a href="#alfonso"><img src="${this.img(f[1])}" width="1100" height="${f[4]}" alt="${esc(T.cp.p[k][0])}"></a><figcaption>${this.cap(this.head(k))}${dot()} <a href="${this.scan(f[1])}" target="_blank" rel="noopener">${T.ms.see}</a></figcaption></figure>`;
  },
  open_(root) {
    const t = T.ms,
      n = LEAVES.filter(x => S.cp.d[x[0]]).length;
    root.innerHTML = `<article class="cat ms"><p class="crumb"><a href="#history">${T.hi.t}</a></p><h1>${t.t}</h1><p class="lede">${t.l}</p>${n ? `<p class="cm-sum">${T.pf.of(n, LEAVES.length)}</p>` : ''}
      <figure class="ms-k"><img src="${this.img('48r')}" width="1100" height="703" alt="${esc(t.king)}"><figcaption>${t.king}</figcaption></figure>
      <section class="ms-h"><h2>${t.how}</h2><p>${t.howt}</p></section>
      <div class="ms-l">${LEAVES.map(([k, f, , b, h]) => {
        const p = T.cp.p[k],
          st = S.cp.d[k];
        return `<section class="ms-i" id="m-${k}"><figure><div class="ms-p"><img src="${this.img(f)}" width="1100" height="${h}" alt="${esc(p[0])}" loading="lazy"><a class="ms-b" href="#${k}" style="left:${b[0] * 100}%;top:${b[1] * 100}%;width:${(b[2] - b[0]) * 100}%;height:${(b[3] - b[1]) * 100}%" aria-label="${esc(p[0])}. ${t.tap}"><span>${t.tap}</span></a></div></figure>
        <div class="ms-t"><p class="kick">${this.head(k)}</p><h2><a href="#${k}">${p[0]}</a></h2><p>${p[2]}</p><p class="ms-m">${this.mate(k)}${st ? `<b>${t.done} ${Camp.stars(st, false)}</b>` : ''}</p></div></section>`;
      }).join('')}</div>
      <p class="row"><a class="btn btn-gold" href="#c-spain">${T.cp.n.spain[0]}</a><a class="btn btn-line" href="${this.LIB}" target="_blank" rel="noopener">${t.all}</a></p><p class="note src-n">${t.src} ${this.who}</p></article>`;
  },
  leave() {}
};

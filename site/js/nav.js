// Адреса страниц. На сайте каждая страница живёт по своему адресу: /de/openings/italian-game/ (window.PATHS в index.html).
// Без этой настройки (копия в другом месте) работают адреса с решёткой: #ob-italian. Ссылки внутри сайта всегда пишутся как #ключ.
const SLUG = window.SLUGS,
  KEYOF = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k])),
  PATHS = !!window.PATHS;
const isKey = k => k === '' || Object.hasOwn(SLUG, k);
const urlOf = (k, l = S.lang) => (PATHS ? `${ROOT}${l}/${SLUG[k] ? SLUG[k] + '/' : ''}` : '#' + k);
// Ссылка на страницу для друга: из приложения она тоже ведёт на сайт
const linkTo = k =>
  (window.SITE || location.origin) + (PATHS ? urlOf(k) : window.APP ? `/${S.lang}/${SLUG[k]}/` : location.pathname);
const pathParts = () =>
  location.pathname
    .slice(ROOT.length)
    .replace(/index\.html$/, '')
    .split('/')
    .filter(Boolean);
const langHere = () => {
  const l = PATHS && pathParts()[0];
  return LANGS.includes(l) ? l : null;
};
const keyHere = () => {
  const h = location.hash.slice(1);
  if (h && isKey(h)) return h;
  // ссылка на партию с живым соперником: #g=номер
  if (/^g=[a-z2-9]{10}$/.test(h)) return 'online';
  if (!PATHS) return '';
  const p = pathParts();
  if (LANGS.includes(p[0])) p.shift();
  return KEYOF[p.join('/')] || '';
};
// Ссылки #ключ получают настоящий адрес, чтобы их видели поисковики и можно было открыть в новой вкладке
const linkify = r => {
  if (r.nodeType !== 1) return;
  const f = a => {
    const k = a.getAttribute('href').slice(1);
    if (!isKey(k)) return;
    a.dataset.k = k;
    if (PATHS && LANGS.includes(S.lang)) a.setAttribute('href', urlOf(k));
  };
  if (r.matches('a[href^="#"]')) f(r);
  r.querySelectorAll('a[href^="#"]').forEach(f);
};
const nav = {
  here: null,
  go(k) {
    if (PATHS) history.pushState(null, '', urlOf(k));
    else return void (location.hash = k);
    Flow.go(route);
  },
  // Тот же раздел на другом языке
  async lang(l, push = true) {
    await getLang(l);
    if (push && PATHS) history.pushState(null, '', urlOf(nav.here || '', l) + Online.hash());
    save();
    chrome();
    route();
  }
};
new MutationObserver(M => M.forEach(m => m.addedNodes.forEach(linkify))).observe(document.body, {
  childList: true,
  subtree: true
});
linkify(document.body);
if (PATHS) {
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[data-k]');
    if (!a || a.dataset.lang) return;
    e.preventDefault();
    nav.go(a.dataset.k);
  });
  addEventListener('popstate', () => {
    if (!T || (location.hash.length > 1 && isKey(location.hash.slice(1)))) return;
    const l = langHere();
    if (l && l !== S.lang) nav.lang(l, false).catch(() => location.reload());
    else if (keyHere() !== nav.here) Flow.go(route);
  });
}

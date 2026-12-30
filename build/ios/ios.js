// Самоходная проверка переходов на виртуальном iPhone. ?v= выбирает вариант, A — как на сайте
(() => {
  const v = new URLSearchParams(location.search).get('v') || 'A';
  try { S.set.mus = false; S.set.next = false; } catch {}
  const all = {h: '.sec-title,.sec>.lede,.cat>h1,.cat>h2,.cat>.lede,.cards>li,.cm,.nd,.trio>a,.tl>div,.next,.strip,.stage,.hero-t>*,.hero-b,.cm-how>li,.day,.hw>*'};
  if (v === 'B') {
    // B: переход браузера остаётся, блоки внутри него не поднимаются
    const rise = Flow.rise;
    const go = Flow.go;
    Flow.go = function (fn) {
      this.rise = () => {};
      const r = go.call(this, fn);
      setTimeout(() => (this.rise = rise), 700);
      return r;
    };
  }
  if (v === 'C') {
    // C: без перехода браузера, поднимаются только сами блоки
    Flow.go = function (fn) { this.stop(); this.from = null; fn(); this.enter(); };
  }
  if (v === 'D') {
    // D: без перехода браузера, поднимаются страница и блоки
    Flow.go = function (fn) { this.stop(); this.from = null; fn(); this.enter(true); };
  }
  const go = k => { const a = document.createElement('a'); a.href = '#' + k; view.append(a); if (typeof linkify === 'function') linkify(view); a.click(); };
  const L = ['campaigns', 'history', 'd-napoleon', 'campaigns', 'trainer', ''];
  L.forEach((k, i) => setTimeout(() => {
    const a = [...document.querySelectorAll('.nav a, .brand, a')].find(a => a.getAttribute('href') === (PATHS ? urlOf(k) : '#' + k));
    a ? a.click() : go(k);
  }, 4000 + i * 2600));
})();

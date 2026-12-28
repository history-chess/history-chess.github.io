// СЧЁТЧИК ПОСЕЩЕНИЙ. Меняйте только url.
//   url:'counter.php'   — свой счётчик на своём хостинге (файл counter.php лежит в архиве сайта)
//   url:''              — счётчик выключен
// На странице claude.ai посторонние посетители ничего записать не могут, поэтому здесь он выключен.
// Отправляются только: раздел, язык и признак «новый / вернулся». Без cookie и без идентификаторов.
window.STATS = {url: ''};
window.hit = (page, sec) => {
  const u = STATS.url;
  if (!u) return;
  const r = typeof S !== 'undefined' && S.since && S.since < new Date().toISOString().slice(0, 10) ? 1 : 0;
  const q = new URLSearchParams({p: page || 'home', s: sec || '', l: document.documentElement.lang || '', r});
  try {
    navigator.sendBeacon ? navigator.sendBeacon(u, q) : fetch(u, {method: 'POST', body: q, keepalive: true});
  } catch {}
};

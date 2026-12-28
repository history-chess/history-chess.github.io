// Хранилище на устройстве: сайт открывается сразу и работает без сети там, где посетитель уже был.
// Файлы с номером версии (?v=…) берутся с устройства, страницы — сначала из сети, рисунки и движок — с устройства с тихой проверкой обновления.
const FILES = 'hc-files-1',
  PAGES = 'hc-pages-1',
  MAXP = 80;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k !== FILES && k !== PAGES) await caches.delete(k);
      await clients.claim();
    })()
  )
);
const own = u => u.origin === self.location.origin,
  ver = u => u.searchParams.has('v'),
  good = r => r && r.status === 200 && r.type === 'basic';
// новая версия файла вытесняет старую
async function keep(c, req, res) {
  await c.put(req, res);
  const u = new URL(req.url || req);
  if (ver(u))
    for (const k of await c.keys()) {
      const x = new URL(k.url);
      if (x.pathname === u.pathname && x.search !== u.search) await c.delete(k);
    }
}
async function file(req) {
  const c = await caches.open(FILES),
    hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (good(r)) keep(c, req, r.clone()).catch(() => {});
  return r;
}
async function soft(req) {
  const c = await caches.open(FILES),
    hit = await c.match(req),
    net = fetch(req).then(r => {
      if (good(r)) c.put(req, r.clone()).catch(() => {});
      return r;
    });
  if (hit) {
    net.catch(() => {});
    return hit;
  }
  return net;
}
async function page(req) {
  const c = await caches.open(PAGES),
    net = fetch(req).then(async r => {
      if (good(r)) {
        await c.put(req.url, r.clone());
        const K = await c.keys();
        for (const k of K.slice(0, Math.max(0, K.length - MAXP))) await c.delete(k);
      }
      return r;
    });
  const late = new Promise(ok => setTimeout(() => c.match(req.url).then(ok), 3500));
  try {
    return await Promise.race([net, late.then(r => r || net)]);
  } catch (e) {
    const own = await c.match(req.url);
    if (own) return own;
    // без сети сайт нарисует любую страницу сам: подойдёт заготовка на том же языке
    const l = new URL(req.url).pathname.split('/')[1],
      K = (await c.keys()).reverse(),
      k = K.find(k => new URL(k.url).pathname.split('/')[1] === l) || K[0];
    if (k) return c.match(k);
    throw e;
  }
}
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || q.headers.has('range')) return;
  const u = new URL(q.url);
  if (!own(u) || u.pathname.startsWith('/music/') || u.pathname === '/sw.js') return;
  if (q.mode === 'navigate') return e.respondWith(page(q));
  if (ver(u)) return e.respondWith(file(q));
  if (/^\/(engine|img|lib)\//.test(u.pathname)) return e.respondWith(soft(q));
});
// то, что загрузилось до появления хранилища, страница присылает списком
self.addEventListener('message', e => {
  const L = e.data && e.data.add;
  if (!Array.isArray(L)) return;
  e.waitUntil(
    (async () => {
      const f = await caches.open(FILES),
        p = await caches.open(PAGES);
      for (const x of L) {
        try {
          const u = new URL(x);
          if (!own(u) || u.pathname.startsWith('/music/')) continue;
          const pg = u.pathname.endsWith('/'),
            c = pg ? p : f;
          if (await c.match(x)) continue;
          const r = await fetch(x);
          if (good(r)) await c.put(x, r);
        } catch {}
      }
    })()
  );
});

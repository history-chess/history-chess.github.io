// Хранилище прогресса History Chess: Cloudflare Worker и база D1.
// Сервер не знает ни кодов, ни имён: приходит номер записи, вычисленный из кода в браузере, и зашифрованный там же текст.
const ORIGINS = ['https://history-chess.github.io', 'http://localhost:8123', 'http://127.0.0.1:8131'],
  MAX = 32768,
  DAY = 864e5;
const answer = (o, code, from) =>
  new Response(o === null ? null : JSON.stringify(o), {
    status: code,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      Vary: 'Origin',
      ...(from ? {'Access-Control-Allow-Origin': from} : {})
    }
  });
export default {
  async fetch(q, env) {
    const u = new URL(q.url),
      o = q.headers.get('Origin'),
      from = ORIGINS.includes(o) ? o : '',
      say = (x, c = 200) => answer(x, c, from),
      m = /^\/p\/([0-9a-f]{32})(\/del)?$/.exec(u.pathname);
    if (u.pathname === '/') return say({name: 'History Chess'});
    if (!m) return say({e: 'path'}, 404);
    if (q.method !== 'GET' && q.method !== 'POST') return say({e: 'method'}, 405);
    if (q.method === 'POST' && !from) return say({e: 'origin'}, 403);
    const id = m[1],
      ip = q.headers.get('CF-Connecting-IP') || '';
    if (env.RL && !(await env.RL.limit({key: ip})).success) return say({e: 'slow'}, 429);
    const row = () => env.DB.prepare('SELECT r,d,t FROM p WHERE id=?').bind(id).first();
    if (q.method === 'GET') {
      const x = m[2] ? null : await row();
      return x ? say(x) : say({e: 'none'}, 404);
    }
    if (m[2]) {
      await env.DB.prepare('DELETE FROM p WHERE id=?').bind(id).run();
      return say({ok: 1});
    }
    if (+q.headers.get('Content-Length') > MAX + 99) return say({e: 'size'}, 413);
    let x;
    try {
      x = JSON.parse(await q.text());
    } catch {
      return say({e: 'json'}, 400);
    }
    const {r, d} = x || {};
    if (!Number.isInteger(r) || r < 0 || typeof d !== 'string' || d.length < 40 || d.length > MAX || /[^\w-]/.test(d))
      return say({e: 'data'}, 400);
    const t = Date.now();
    if (!r && env.NEW && !(await env.NEW.limit({key: ip})).success) return say({e: 'slow'}, 429);
    // запись меняется, только если устройство видело последнюю версию; иначе вернём её, и браузер сложит обе
    const w = await (r
      ? env.DB.prepare('UPDATE p SET r=r+1,d=?,t=? WHERE id=? AND r=?').bind(d, t, id, r)
      : env.DB.prepare('INSERT OR IGNORE INTO p(id,r,d,t) VALUES(?,1,?,?)').bind(id, d, t)
    ).run();
    if (w.meta.changes) return say({r: r + 1, t});
    const now = await row();
    return now ? say(now, 409) : say({e: 'none'}, 404);
  },
  // раз в месяц убираем кабинеты, в которые не заходили два года
  async scheduled(_, env) {
    await env.DB.prepare('DELETE FROM p WHERE t<?').bind(Date.now() - 730 * DAY).run();
  }
};

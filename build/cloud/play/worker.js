// Партии с живым соперником: Cloudflare Worker и два вида Durable Objects.
// Room — одна партия: правила, часы, оба игрока. Lobby — очередь тех, кто ищет соперника.
// Имён, почты и адресов сервис не хранит: только ходы, прозвище и портрет, и стирает всё через несколько дней.
import {DurableObject} from 'cloudflare:workers';
import {Std} from './std.js';
import {VPos, verdict} from './rules.js';

const ORIGINS = ['https://history-chess.github.io', 'http://localhost:8123', 'http://127.0.0.1:8131'],
  TC = {0: null, '3+2': [180, 2], '5+3': [300, 3], '10+5': [600, 5], '15+10': [900, 10]},
  FAST = ['10+5', '5+3', '3+2'],
  RULES = ['c', 'europe', 'shatranj', 'india', 'china'],
  DAY = 864e5,
  LAG = 150, // столько прощаем на дорогу по сети
  AB = 'abcdefghijkmnpqrstuvwxyz23456789',
  word = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => AB[x & 31]).join(''),
  other = c => (c === 'w' ? 'b' : 'w'),
  nick = s =>
    String(s || '')
      .normalize('NFC')
      .replace(/[^\p{L}\p{M}\p{N} ’'-]/gu, '')
      .replace(/\p{N}{5,}/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20),
  pic = s => (/^[a-z-]{1,12}$/.test(s) ? s : ''),
  open = w => w.readyState === 1;

// Одна обёртка над современными и старинными правилами
class Game {
  constructor(v, m = []) {
    this.v = v;
    if (v === 'c') this.ch = new Std();
    else {
      this.p = new VPos(v);
      this.h = [];
    }
    m.forEach(u => this.push(u));
  }
  get turn() {
    return this.ch ? this.ch.t : this.p.t > 0 ? 'w' : 'b';
  }
  push(u) {
    if (this.ch) return this.ch.move(u);
    const P = this.p,
      x = P.legal().find(z => {
        const m = P.mv(z);
        return m.from + m.to === u;
      });
    if (x == null) return false;
    const by = P.t,
      cap = P.b[x & 127];
    P.make(x);
    P.quiet = cap ? 0 : P.quiet + 1;
    this.h.push({key: P.fen(), by, chk: P.check()});
    return true;
  }
  over() {
    if (this.ch) return this.ch.over();
    const r = verdict(this.p, this.h);
    return r && {w: r.w ? (r.w > 0 ? 'w' : 'b') : '', k: r.k};
  }
  // у этой стороны остался один король: выиграть она не может
  bare(c) {
    return !!this.ch && this.ch.bare(c);
  }
}

export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get('s')) || null;
    });
    this.rate = new WeakMap();
  }
  get game() {
    const s = this.s;
    if (!this.g_ || this.g_.k !== s.g + ':' + s.m.length) this.g_ = {k: s.g + ':' + s.m.length, g: new Game(s.v, s.m)};
    return this.g_.g;
  }
  // o: правила, часы, сторона хозяина, игроки (один — ждём друга, двое — нашлись в очереди)
  async init(o) {
    if (this.s) return false;
    const now = Date.now();
    this.s = {
      id: o.id,
      v: o.v,
      c: o.c,
      q: o.P.length > 1 ? 1 : 0,
      sd: o.sd,
      P: o.P.map(p => ({k: p.k, n: p.n, a: p.a})),
      w: 0,
      g: 1,
      pt: [0, 0],
      m: [],
      st: 'wait',
      al: 0,
      t: now
    };
    if (o.P.length > 1) this.begin(now);
    await this.keep(now);
    return true;
  }
  begin(now, w = null) {
    const s = this.s,
      T = TC[s.c];
    s.w = w ?? (s.sd === 'w' ? 0 : s.sd === 'b' ? 1 : crypto.getRandomValues(new Uint8Array(1))[0] & 1);
    s.m = [];
    s.st = 'play';
    s.r = null;
    s.dr = '';
    s.dp = [-9, -9];
    s.re = [0, 0];
    s.ck = T && {w: T[0] * 1e3, b: T[0] * 1e3};
    s.at = now;
  }
  // цвет игрока и игрок по цвету
  col(i) {
    return i < 0 ? '' : i === this.s.w ? 'w' : 'b';
  }
  who(c) {
    return c === 'w' ? this.s.w : 1 - this.s.w;
  }
  here(i, but) {
    return this.ctx.getWebSockets().some(w => w !== but && open(w) && (w.deserializeAttachment() || {}).i === i);
  }
  left(now) {
    const s = this.s,
      c = this.game.turn;
    return s.ck[c] - Math.max(0, now - s.at - LAG);
  }
  // когда просыпаться: кончится время на ход или срок хранения
  due() {
    const s = this.s;
    if (s.st === 'wait') return s.t + DAY;
    if (s.st === 'over') return s.t + 3 * DAY;
    if (s.m.length < 2 && (s.ck || s.q)) return s.at + (s.q ? 45e3 : 12e4);
    return s.ck ? s.at + s.ck[this.game.turn] + LAG + 20 : s.t + 14 * DAY;
  }
  async keep(now) {
    const s = this.s,
      d = this.due();
    if (!s.al || s.al <= now || d < s.al) {
      s.al = d;
      this.ctx.storage.setAlarm(d);
    }
    await this.ctx.storage.put('s', s);
  }
  end(r, now) {
    const s = this.s;
    if (s.st !== 'play') return;
    if (s.ck && s.m.length > 1) s.ck[this.game.turn] = Math.max(0, this.left(now));
    s.st = 'over';
    s.r = r;
    s.dr = '';
    s.t = now;
    if (r.k === 'void') return;
    if (r.w) s.pt[this.who(r.w)]++;
    else s.pt = s.pt.map(x => x + 0.5);
  }
  // время вышло: поражение, а если у соперника один король, ничья
  flag(now) {
    const s = this.s;
    if (s.st !== 'play') return false;
    if (s.m.length < 2) {
      if (!(s.ck || s.q) || now < this.due() - 5) return false;
      this.end({w: '', k: 'void'}, now);
      return true;
    }
    if (!s.ck || this.left(now) > 0) return false;
    const w = other(this.game.turn);
    this.end({w: this.game.bare(w) ? '' : w, k: 'time'}, now);
    return true;
  }
  async alarm() {
    const s = this.s,
      now = Date.now();
    if (!s) return;
    s.al = 0;
    if (this.flag(now)) {
      await this.keep(now);
      return this.tell();
    }
    if (now >= this.due() - 5 && (s.st !== 'play' || !s.ck)) return this.wipe();
    await this.keep(now);
  }
  // стереть партию целиком
  async wipe() {
    this.s = null;
    for (const w of this.ctx.getWebSockets()) this.put(w, {t: 'none'}, 1);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
  put(w, o, bye) {
    try {
      w.send(JSON.stringify(o));
      if (bye) w.close(1000, 'bye');
    } catch {}
  }
  view(i, but) {
    const s = this.s,
      now = Date.now(),
      P = j => s.P[j] && {n: s.P[j].n, a: s.P[j].a, on: this.here(j, but) ? 1 : 0, off: s.P[j].off || 0},
      o = {t: 'st', id: s.id, v: s.v, c: s.c, q: s.q, g: s.g, st: s.st, now, i};
    if (s.st === 'wait') return {...o, h: P(0), sd: s.sd};
    return {
      ...o,
      m: s.m.join(' '),
      w: P(s.w),
      b: P(1 - s.w),
      me: this.col(i),
      ck: s.ck,
      at: s.at,
      r: s.r,
      dr: s.dr,
      re: {w: s.re[s.w], b: s.re[1 - s.w]},
      pt: {w: s.pt[s.w], b: s.pt[1 - s.w]}
    };
  }
  tell(but) {
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (w !== but && open(w) && a && a.i > -2) this.put(w, this.view(a.i, but));
    }
  }
  async fetch() {
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({i: -2});
    if (!this.s) this.put(b, {t: 'none'}, 1);
    else if (this.ctx.getWebSockets().length > 40) this.put(b, {t: 'full'}, 1);
    return new Response(null, {status: 101, webSocket: a});
  }
  async webSocketMessage(ws, x) {
    if (typeof x !== 'string' || x.length > 400) return ws.close(1009, 'size');
    const now = Date.now(),
      l = this.rate.get(ws) || {n: 0, t: now, say: 0};
    this.rate.set(ws, l);
    if (now - l.t > 1e4) {
      l.t = now;
      l.n = 0;
    }
    if (++l.n > 60) return ws.close(1008, 'slow');
    let o;
    try {
      o = JSON.parse(x);
    } catch {
      return ws.close(1007, 'json');
    }
    const s = this.s;
    if (!o || typeof o !== 'object') return;
    if (!s) return this.put(ws, {t: 'none'}, 1);
    let i = (ws.deserializeAttachment() || {}).i ?? -2;
    if (o.t === 'hi') {
      i = typeof o.k === 'string' ? s.P.findIndex(p => p.k === o.k) : -1;
      const was = i >= 0 && this.here(i);
      ws.serializeAttachment({i});
      if (this.flag(now)) await this.keep(now);
      if (i >= 0 && !was && s.st !== 'wait') return this.tell();
      return this.put(ws, this.view(i));
    }
    if (i < -1) return;
    if (o.t === 'join') {
      if (s.st !== 'wait' || i >= 0) return this.put(ws, this.view(i));
      const k = word(24);
      s.P.push({k, n: nick(o.n), a: pic(o.a)});
      ws.serializeAttachment({i: 1});
      this.begin(now);
      s.t = now;
      await this.keep(now);
      this.put(ws, {t: 'seat', k});
      return this.tell();
    }
    if (i < 0) return;
    const c = this.col(i),
      live = s.st === 'play';
    // хозяин передумал, пока друг не пришёл
    if (s.st === 'wait') return o.t === 'res' ? this.wipe() : undefined;
    if (o.t === 'say') {
      if (!Number.isInteger(o.i) || o.i < 0 || o.i > 7 || now - l.say < 1500) return;
      l.say = now;
      for (const w of this.ctx.getWebSockets())
        if (w !== ws && open(w)) this.put(w, {t: 'say', i: o.i, by: c});
      return;
    }
    if (live && this.flag(now)) {
      await this.keep(now);
      return this.tell();
    }
    if (o.t === 'm') {
      // ход принимается, только если игрок видел последнюю позицию; иначе вернём ему настоящую
      if (!live || o.n !== s.m.length || this.game.turn !== c || typeof o.u !== 'string' || o.u.length > 6)
        return this.put(ws, this.view(i));
      const G = this.game,
        L = s.ck && s.m.length > 1 ? this.left(now) : 0;
      if (!G.push(o.u)) {
        this.g_ = null;
        return this.put(ws, this.view(i));
      }
      s.m.push(o.u);
      this.g_.k = s.g + ':' + s.m.length;
      if (s.ck && s.m.length > 2) s.ck[c] = L + TC[s.c][1] * 1e3;
      s.at = s.t = now;
      if (s.dr && s.dr !== c) s.dr = '';
      const r = G.over();
      if (r) this.end(r, now);
    } else if (o.t === 'res' && live) this.end(s.m.length < 2 ? {w: '', k: 'void'} : {w: other(c), k: 'res'}, now);
    else if (o.t === 'dr' && live && s.m.length > 1) {
      if (s.dr === other(c)) this.end({w: '', k: 'agr'}, now);
      else if (!s.dr && s.m.length - s.dp[i] >= 8) {
        s.dr = c;
        s.dp[i] = s.m.length;
      } else return;
    } else if (o.t === 'nd' && live && s.dr === other(c)) s.dr = '';
    // соперник ушёл из партии с часами и не возвращается минуту
    else if (o.t === 'cl' && live && s.ck && s.m.length > 1) {
      const p = s.P[1 - i];
      if (this.here(1 - i) || !p.off || now - p.off < 6e4) return this.put(ws, this.view(i));
      this.end({w: this.game.bare(c) ? '' : c, k: 'left'}, now);
    } else if (o.t === 're' && s.st === 'over') {
      s.re[i] = o.no ? 0 : 1;
      s.t = now;
      if (s.re[0] && s.re[1]) {
        s.g++;
        this.begin(now, 1 - s.w);
      }
    } else return;
    await this.keep(now);
    this.tell();
  }
  async webSocketClose(ws) {
    try {
      ws.close(1000, 'bye');
    } catch {}
    const s = this.s,
      i = (ws.deserializeAttachment() || {}).i;
    if (!s || !(i >= 0) || this.here(i, ws)) return;
    s.P[i].off = Date.now();
    // нужен только для партии с часами: по нему считается минута ожидания
    if (s.st === 'play' && s.ck) await this.ctx.storage.put('s', s);
    this.tell(ws);
  }
  async webSocketError(ws) {
    return this.webSocketClose(ws);
  }
}

export class Lobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  // кто ждёт и ещё на связи
  line() {
    const now = Date.now();
    return this.ctx
      .getWebSockets()
      .map(w => [w, w.deserializeAttachment()])
      .filter(
        ([w, a]) =>
          a && a.on && open(w) && now - Math.max(a.at, +(this.ctx.getWebSocketAutoResponseTimestamp(w) || 0)) < 75e3
      )
      .sort((x, y) => x[1].at - y[1].at);
  }
  async count() {
    const o = {};
    for (const [, a] of this.line()) o[a.c] = (o[a.c] || 0) + 1;
    return o;
  }
  async fetch() {
    const [a, b] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(b);
    b.serializeAttachment({on: 0});
    if (this.ctx.getWebSockets().length > 2e3) b.close(1013, 'full');
    return new Response(null, {status: 101, webSocket: a});
  }
  async webSocketMessage(ws, x) {
    if (typeof x !== 'string' || x.length > 400) return ws.close(1009, 'size');
    let o;
    try {
      o = JSON.parse(x);
    } catch {
      return ws.close(1007, 'json');
    }
    const was = ws.deserializeAttachment();
    if (!o || o.t !== 'find' || (was && was.on)) return;
    const me = {
      on: 1,
      at: Date.now(),
      p: String(o.p || '').slice(0, 24),
      c: FAST.includes(o.c) ? o.c : 'any',
      n: nick(o.n),
      a: pic(o.a)
    };
    const f = this.line().find(([w, a]) => w !== ws && a.p !== me.p && (a.c === me.c || a.c === 'any' || me.c === 'any'));
    ws.serializeAttachment(me);
    if (!f) return void ws.send(JSON.stringify({t: 'wait'}));
    const [w2, a2] = f,
      both = [ws, w2];
    // сначала вычеркнуть обоих, потом заводить партию: пока она создаётся, может прийти третий
    ws.serializeAttachment({...me, on: 0});
    w2.serializeAttachment({...a2, on: 0});
    const id = word(10),
      c = me.c !== 'any' ? me.c : a2.c !== 'any' ? a2.c : FAST[0],
      P = [me, a2].map(p => ({k: word(24), n: p.n, a: p.a}));
    let ok = false;
    try {
      ok = await this.env.ROOM.getByName(id).init({id, v: 'c', c, sd: 'r', P});
    } catch {}
    both.forEach((w, i) => {
      try {
        w.send(JSON.stringify(ok ? {t: 'go', id, k: P[i].k, c} : {t: 'err'}));
        w.close(1000, 'go');
      } catch {}
    });
  }
  async webSocketClose(ws) {
    try {
      ws.close(1000, 'bye');
    } catch {}
  }
  async webSocketError() {}
}

export default {
  async fetch(q, env) {
    const u = new URL(q.url),
      o = q.headers.get('Origin'),
      from = ORIGINS.includes(o) ? o : '',
      say = (x, status = 200) =>
        new Response(JSON.stringify(x), {
          status,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            Vary: 'Origin',
            ...(from ? {'Access-Control-Allow-Origin': from} : {})
          }
        });
    if (u.pathname === '/') return say({name: 'History Chess'});
    if (!from) return say({e: 'origin'}, 403);
    const ip = q.headers.get('CF-Connecting-IP') || '',
      ws = q.headers.get('Upgrade') === 'websocket';
    if (env.RL && !(await env.RL.limit({key: ip})).success) return say({e: 'slow'}, 429);
    if (u.pathname === '/now' && q.method === 'GET') return say(await env.LOBBY.getByName('main').count());
    if (u.pathname === '/find' && ws) {
      if (env.NEW && !(await env.NEW.limit({key: ip})).success) return say({e: 'slow'}, 429);
      return env.LOBBY.getByName('main').fetch(q);
    }
    const m = /^\/g\/([a-z2-9]{10})$/.exec(u.pathname);
    if (m && ws) return env.ROOM.getByName(m[1]).fetch(q);
    if (u.pathname === '/new' && q.method === 'POST') {
      if (env.NEW && !(await env.NEW.limit({key: ip})).success) return say({e: 'slow'}, 429);
      if (+q.headers.get('Content-Length') > 500) return say({e: 'size'}, 413);
      let x;
      try {
        x = JSON.parse((await q.text()).slice(0, 500));
      } catch {
        return say({e: 'json'}, 400);
      }
      if (!x || !RULES.includes(x.v) || !Object.hasOwn(TC, x.c) || !['w', 'b', 'r'].includes(x.sd))
        return say({e: 'data'}, 400);
      const id = word(10),
        k = word(24);
      const ok = await env.ROOM.getByName(id).init({id, v: x.v, c: x.c, sd: x.sd, P: [{k, n: nick(x.n), a: pic(x.a)}]});
      return ok ? say({id, k}) : say({e: 'busy'}, 503);
    }
    return say({e: 'path'}, 404);
  }
};

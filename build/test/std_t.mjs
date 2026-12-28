// Правила сервера (cloud/play/std.js) против lib/chess.js: node std_t.mjs [партий]
import '/home/claude/site/lib/chess.js';
import {Std} from '../cloud/play/std.js';
const Chess = globalThis.Chess, n = +process.argv[2] || 1500, name = i => 'abcdefgh'[i % 8] + ((i >> 3) + 1);
let P = 0, K = {}, bad = 0;
const say = (...a) => { if (bad++ < 10) console.log(...a); };
for (let i = 0; i < n; i++) {
  const c = new Chess(), s = new Std(), U = [];
  for (let j = 0; j < 500; j++) {
    const L = c.moves({verbose: true}), A = new Set(L.map(m => m.from + m.to)), B = new Set(s.all().map(([f, g]) => name(f) + name(g)));
    P++;
    if (A.size !== B.size || [...A].some(x => !B.has(x))) say('ходы', c.fen(), U.join(' '));
    const o = c.isCheckmate() ? 'mate' : c.isStalemate() ? 'stale' : c.isInsufficientMaterial() ? 'ins' : c.isThreefoldRepetition() ? 'rep' : c.isDrawByFiftyMoves() ? 'long' : '', q = s.over();
    if (o !== (q ? q.k : '')) say('исход', o, q, c.fen());
    if (o === 'mate' && q.w === c.turn()) say('кто победил');
    if (o) { K[o] = (K[o] || 0) + 1; break; }
    // ходы, которых нет, должны отвергаться
    if (j % 7 === 0) { const x = name(Math.random() * 64 | 0) + name(Math.random() * 64 | 0); if (!A.has(x) && s.move(x)) say('принял невозможное', x, c.fen()); }
    // повторения и старые короли встречаются чаще, если иногда ходить назад
    const h = U[U.length - 2], back = h && L.find(m => m.from === h.slice(2, 4) && m.to === h.slice(0, 2)), m = back && Math.random() < (i % 3 ? 0.02 : 0.75) ? back : L[Math.random() * L.length | 0];
    if (m.promotion && s.move(m.from + m.to)) say('превращение без фигуры');
    c.move(m); if (!s.move(m.lan)) { say('отверг', m.lan, c.fen()); break; }
    U.push(m.lan);
  }
}
console.log('партий', n, 'позиций', P, K, 'расхождений', bad); process.exit(bad ? 1 : 0);

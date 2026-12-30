// Проверка сервиса партий (build/cloud/play) на локальной копии: node play_t.mjs
const H = {headers: {Origin: 'http://localhost:8123'}}, FAST = process.argv[2] === 'fast', B = '127.0.0.1:' + (FAST ? 8789 : process.argv[2] === 'dist' ? 8790 : 8788), z = ms => new Promise(r => setTimeout(r, ms));
let ok = 0, bad = 0;
const is = (n, x, y) => { const g = JSON.stringify(x) === JSON.stringify(y); g ? ok++ : bad++; if (!g) console.log('НЕТ', n, JSON.stringify(x), 'ждали', JSON.stringify(y)); };
const mk = async o => (await fetch(`http://${B}/new`, {method: 'POST', body: JSON.stringify(o), headers: H.headers})).json();
const con = async (p, first) => {
  const w = new WebSocket(`ws://${B}${p}`, H), L = [];
  const c = {w, L, send: o => w.send(JSON.stringify(o)), closed: false, last: t => L.filter(x => x.t === t).pop(),
    get s() { return c.last('st'); }};
  w.onmessage = e => { if (e.data !== 'pong') L.push(JSON.parse(e.data)); };
  w.onclose = e => { c.closed = e.code; };
  await new Promise((r, n) => { w.onopen = r; w.onerror = () => n(Error('ws')); });
  if (first) c.send(first);
  await z(60);
  return c;
};
const pair = async (o, n1 = 'Анна', n2 = 'Борис') => {
  const r = await mk({v: 'c', c: '5+3', sd: 'w', n: n1, a: 'owl', ...o});
  const a = await con('/g/' + r.id, {t: 'hi', k: r.k});
  const b = await con('/g/' + r.id, {t: 'hi'});
  is('ждёт', [a.s.st, b.s.st, b.s.i, b.s.sd], ['wait', 'wait', -1, o.sd || 'w']);
  b.send({t: 'join', n: n2, a: 'cat'}); await z(80);
  return {r, a, b, kb: b.last('seat').k};
};
const play = async (A, B_, L) => { for (const u of L.split(' ')) { const s = A.s, w = s.m ? s.m.split(' ').length : 0, c = w % 2 ? 'b' : 'w', p = s.me === c ? A : B_; p.send({t: 'm', n: w, u}); for (let i = 0; i < 40 && (A.s.m ? A.s.m.split(' ').length : 0) === w; i++) await z(8); await z(4); } };

if (FAST) { // dev.mjs … fast: часы 1,2 с, ожидания в секунду-две
  { const {a, b} = await pair({c: '3+2'}); await play(a, b, 'e2e4 e7e5'); await z(1700); is('время вышло', [a.s.st, a.s.r, a.s.ck.w, a.s.pt], ['over', {w: 'b', k: 'time'}, 0, {w: 0, b: 1}]); a.w.close(); b.w.close(); }
  { const {a, b} = await pair({c: '3+2'}); await play(a, b, 'e2e4 e7e5 g1f3'); a.w.close(); b.w.close(); await z(1900); const c = await con('/g/' + a.s.id, {t: 'hi'}); is('время без никого', c.s.r, {w: 'w', k: 'time'}); c.w.close(); }
  { const {a, b} = await pair({c: '5+3'}); await z(2900); is('не пришёл', a.s.r, {w: '', k: 'void'}); a.w.close(); b.w.close(); }
  { const {a, b} = await pair({c: '5+3'}); await play(a, b, 'e2e4 e7e5'); b.w.close(); await z(300); a.send({t: 'cl'}); await z(60); is('рано забирать', a.s.st, 'play'); await z(1300); a.send({t: 'cl'}); await z(60); is('соперник ушёл', a.s.r, {w: 'w', k: 'left'}); a.w.close(); }
  { const {a, b} = await pair({c: '3+2'}); // один король у того, кто выиграл бы по времени
    await play(a, b, 'e2e4 e7e5'); is('идут', a.s.st, 'play'); a.w.close(); b.w.close(); }
  { const w = await con('/find', {t: 'find', p: 'p1', c: 'any'}); await z(1700); const y = await con('/find', {t: 'find', p: 'p2', c: 'any'}); is('спящий не считается', y.L, [{t: 'wait'}]); w.w.close(); y.w.close(); }
  { const w = await con('/find', {t: 'find', p: 'p1', c: 'any'}); const t = setInterval(() => w.w.send('ping'), 400); await z(1700); const y = await con('/find', {t: 'find', p: 'p2', c: 'any'}); await z(80); clearInterval(t); is('живой считается', !!y.last('go'), true); is('по умолчанию 10+5', y.last('go').c, '10+5'); }
  console.log('прошло', ok, 'ошибок', bad); process.exit(bad ? 1 : 0);
}
{ // мат, счёт, реванш, смена цвета
  const {a, b, r, kb} = await pair({});
  is('начали', [a.s.st, a.s.me, b.s.me, a.s.w.n, a.s.b.n, a.s.b.a, a.s.b.on, a.s.ck], ['play', 'w', 'b', 'Анна', 'Борис', 'cat', 1, {w: 3e5, b: 3e5}]);
  b.send({t: 'm', n: 0, u: 'e7e5'}); await z(40); is('не свой ход', a.s.m, '');
  a.send({t: 'm', n: 0, u: 'e2e5'}); await z(40); is('невозможный ход', [a.s.m, a.s.st], ['', 'play']);
  await play(a, b, 'f2f3 e7e5'); is('часы пошли', a.s.ck, {w: 3e5, b: 3e5});
  a.send({t: 'm', n: 1, u: 'g2g4'}); await z(40); is('старый номер', a.s.m, 'f2f3 e7e5');
  await z(400); await play(a, b, 'g2g4'); is('прибавка', a.s.ck.w > 302500 && a.s.ck.w < 302950, true);
  await play(a, b, 'd8h4'); is('мат', [a.s.st, a.s.r, a.s.pt], ['over', {w: 'b', k: 'mate'}, {w: 0, b: 1}]);
  a.send({t: 'm', n: 4, u: 'a2a3'}); await z(40); is('после конца', a.s.m.split(' ').length, 4);
  a.send({t: 're'}); await z(40); is('зовёт на реванш', [b.s.re, b.s.st], [{w: 1, b: 0}, 'over']);
  b.send({t: 're'}); await z(50); is('реванш', [b.s.me, a.s.me, a.s.g, a.s.m, a.s.pt], ['w', 'b', 2, '', {w: 1, b: 0}]);
  // зритель и чужой ключ
  const v = await con('/g/' + r.id, {t: 'hi', k: 'x'.repeat(24)}); is('зритель', [v.s.i, v.s.me], [-1, '']);
  v.send({t: 'm', n: 0, u: 'e2e4'}); v.send({t: 'res'}); v.send({t: 'join', n: 'z'}); await z(60); is('зритель не ходит', [a.s.m, a.s.st], ['', 'play']);
  // обрыв и возврат
  b.w.close(); await z(80); is('ушёл', [a.s.w.on, a.s.w.off > 0], [0, true]);
  const b2 = await con('/g/' + r.id, {t: 'hi', k: kb}); is('вернулся', [b2.s.me, a.s.w.on], ['w', 1]);
  // сдача до второго хода не считается
  b2.send({t: 'res'}); await z(40); is('отменили', [a.s.r, a.s.pt], [{w: '', k: 'void'}, {w: 1, b: 0}]);
  // фразы
  b2.send({t: 'say', i: 5}); b2.send({t: 'say', i: 5}); b2.send({t: 'say', i: 99}); await z(60);
  is('фразы', [a.L.filter(x => x.t === 'say').length, a.last('say')], [1, {t: 'say', i: 5, by: 'w'}]);
  [a, b2, v].forEach(x => x.w.close());
}
{ // ничья по согласию, отказ, частые предложения, сдача
  const {a, b} = await pair({sd: 'b'}); is('цвет хозяина', [a.s.me, b.s.me], ['b', 'w']);
  await play(a, b, 'e2e4 e7e5 g1f3');
  a.send({t: 'dr'}); await z(40); is('предложил', b.s.dr, 'b'); b.send({t: 'nd'}); await z(40); is('отказ', a.s.dr, '');
  a.send({t: 'dr'}); await z(40); is('не чаще', b.s.dr, '');
  b.send({t: 'dr'}); await z(40); is('встречное', a.s.dr, 'w'); await play(a, b, 'b8c6'); is('ход снимает', a.s.dr, '');
  b.send({t: 'res'}); await z(40); is('сдача', a.s.r, {w: 'b', k: 'res'}); a.w.close(); b.w.close();
}
{ // повторение, пат не нужен: троекратное
  const {a, b} = await pair({c: '0'}); is('без часов', a.s.ck, null);
  await play(a, b, 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8'); is('повторение', a.s.r, {w: '', k: 'rep'});
  a.w.close(); b.w.close();
}
{ // старинные правила
  const {a, b} = await pair({v: 'china', c: '0'}, '', ''); is('сянци', [a.s.v, a.s.w.n], ['china', '']);
  await play(a, b, 'h3e3 h10g8 e3e7'); is('пушка бьёт', a.s.m, 'h3e3 h10g8 e3e7'); a.w.close(); b.w.close();
  const q = await pair({v: 'europe', c: '10+5'}); await play(q.a, q.b, 'd1c2'); is('ферзь 1283 года', q.a.s.m, '');
  const w = await pair({v: 'europe', c: '10+5'}); await play(w.a, w.b, 'e2e4 d7d5 e4d5 c7c5'); is('1283: после взятия пешка шагает только на одно поле', w.a.s.m, 'e2e4 d7d5 e4d5'); await play(w.b, w.a, 'c7c6'); is('1283: шаг на одно поле', w.a.s.m, 'e2e4 d7d5 e4d5 c7c6');
  await play(q.a, q.b, 'e2e4 e7e5 f1d3'); is('слон прыгает', q.a.s.m, 'e2e4 e7e5 f1d3'); q.a.w.close(); q.b.w.close();
}
{ // имена чистятся
  const {a, b} = await pair({}, 'Ан<b>на</b> t.me/spam 1234567890', '   ');
  is('имя', [a.s.w.n, a.s.b.n], ['Анbнаb tmespam', '']); a.w.close(); b.w.close();
}
{ // очередь
  const w = await con('/find', {t: 'find', p: 'p1', c: '5+3', n: 'Раз', a: 'fox'}); is('ждём', w.L[0], {t: 'wait'});
  const now = await (await fetch(`http://${B}/now`, H)).json(); is('счётчик', now, {'5+3': 1});
  const same = await con('/find', {t: 'find', p: 'p1', c: 'any'}); is('сам с собой нельзя', same.L, [{t: 'wait'}]); same.w.close(); await z(50);
  const no = await con('/find', {t: 'find', p: 'p3', c: '3+2'}); is('другие часы', no.L, [{t: 'wait'}]); no.w.close(); await z(50);
  const y = await con('/find', {t: 'find', p: 'p2', c: 'any', n: 'Два', a: 'wolf'}); await z(120);
  const g1 = w.last('go'), g2 = y.last('go'); is('свели', [g1.id === g2.id, g1.c, g1.k !== g2.k], [true, '5+3', true]);
  const a = await con('/g/' + g1.id, {t: 'hi', k: g1.k}), b = await con('/g/' + g2.id, {t: 'hi', k: g2.k});
  is('играют', [a.s.st, a.s.q, a.s.me !== b.s.me, [a.s.w.n, a.s.b.n].sort()], ['play', 1, true, ['Два', 'Раз']]);
  is('очередь пуста', await (await fetch(`http://${B}/now`, H)).json(), {}); a.w.close(); b.w.close();
}
{ // хозяин отменил приглашение
  const r = await mk({v: 'c', c: '0', sd: 'w', n: 'А', a: ''}), a = await con('/g/' + r.id, {t: 'hi', k: r.k}), b = await con('/g/' + r.id, {t: 'hi'});
  a.send({t: 'say', i: 1}); await z(40); is('до начала молчим', b.last('say'), undefined);
  a.send({t: 'res'}); await z(80); is('приглашение снято', [!!b.last('none'), !!b.closed], [true, true]);
  const c = await con('/g/' + r.id, {t: 'hi', k: r.k}); is('и не вернуть', !!c.last('none'), true);
}
{ // чужое и мусор
  const n = await con('/g/aaaaaaaaaa'); await z(60); is('нет партии', n.L[0], {t: 'none'});
  is('чужой сайт', (await fetch(`http://${B}/now`, {headers: {Origin: 'https://example.com'}})).status, 403);
  for (const o of [{v: 'x', c: '5+3', sd: 'w'}, {v: 'c', c: '1+0', sd: 'w'}, {v: 'c', c: 'toString', sd: 'w'}, {v: 'c', c: '0', sd: 'q'}]) is('данные', (await mk(o)).e, 'data');
  const {a, b} = await pair({}); a.w.send('{'); await z(60); is('мусор закрывает', !!a.closed, true);
  b.w.send('x'.repeat(500)); await z(60); is('длинное закрывает', !!b.closed, true);
}
{ // много партий разом
  const t = Date.now(); const G = await Promise.all(Array.from({length: 30}, () => pair({c: '3+2'})));
  await Promise.all(G.map(g => play(g.a, g.b, 'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6'))); is('30 партий', G.every(g => g.a.s.m.split(' ').length === 6), true); console.log('30 партий по 6 ходов, мс:', Date.now() - t);
  G.forEach(g => { g.a.w.close(); g.b.w.close(); });
}
console.log('прошло', ok, 'ошибок', bad); process.exit(bad ? 1 : 0);

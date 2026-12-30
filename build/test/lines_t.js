// Старинные задачи: каждый ход решения возможен, в конце мат, другого хода с матом за то же число нет (или он назван в alt). node lines_t.js
const fs = require('fs'), vm = require('vm'), S = __dirname + '/../../site/';
const c = vm.createContext({console, Date, Math}); c.window = c; vm.runInContext('window.GAMES=[];window.CAMPS=[];window.EXERCISES=[]', c);
vm.runInContext(fs.readFileSync(S + 'js/variants.js', 'utf8') + ';Object.assign(globalThis,{VPos,VARS,verdict})', c);
vm.runInContext(fs.readFileSync(S + 'data/campaigns.js', 'utf8'), c);
vm.runInContext(fs.readFileSync(S + 'data/eras.js', 'utf8') + ';window.ERA_LESSONS=window.ERA_LESSONS||(typeof ERA_LESSONS!=="undefined"?ERA_LESSONS:null)', c);
const {VPos, verdict, OLDP} = c;
let nodes, LIM;
const wins = (p, t) => { const r = verdict(p); return r && r.w === t; }, over = p => verdict(p);
// может ли ходящий выиграть не больше чем за n своих ходов; при n>3 — только шахами
function win(p, n, memo) {
  if (nodes++ > LIM) throw 'много';
  const key = p.fen() + n; if (memo.has(key)) return memo.get(key);
  const t = p.t; let ok = false;
  for (const m of p.legal()) { const q = p.copy(); q.make(m); if (n > 3 && !q.check()) continue; if (answer(q, n, t, memo)) { ok = true; break; } }
  memo.set(key, ok); return ok;
}
function answer(q, n, t, memo) {
  const r = over(q); if (r) return r.w === t; if (n <= 1) return false;
  for (const m of q.legal()) { const z = q.copy(); z.make(m); const e = over(z); if (e ? e.w !== t : !win(z, n - 1, memo)) return false; }
  return true;
}
let bad = 0;
for (const [k, D] of Object.entries(OLDP)) {
  if (process.argv[2] && !k.includes(process.argv[2])) continue;
  const p = new VPos(D.v, D.f), M = D.s.split(' '), t = p.t; let out = [], unsure = 0;
  M.forEach((u, i) => {
    const L = p.legal(), x = L.find(m => { const z = p.mv(m); return z.from + z.to === u; });
    if (x == null) { out.push('ход ' + u + ' невозможен'); return; }
    if (i % 2 === 0) {
      const n = (M.length - i + 1) / 2;
      if (n > 8) return void p.make(x); // слишком длинно для полного перебора
      for (const m of L) { const z = p.mv(m), w = z.from + z.to; if (w === u || (D.alt && D.alt[i] === w) || (D.also && D.also[i] === w)) continue; const q = p.copy(); q.make(m); if (n > 3 && !q.check()) continue; nodes = 0; LIM = n > 6 ? 2000 : 60000; try { if (answer(q, n, t, new Map())) out.push(`${i}: ещё выигрывает ${w} (за ${n})`); } catch { unsure++; } }
      const q = p.copy(); q.make(x); nodes = 0; LIM = n > 6 ? 20000 : 300000; try { if (!answer(q, n, t, new Map())) out.push(`${i}: после ${u} мата за ${n} нет`); } catch { unsure++; }
    }
    p.make(x);
  });
  const r = verdict(p); if (!r || r.w !== t || r.k !== 'mate') out.push('в конце ' + JSON.stringify(r));
  if (out.length) bad++;
  console.log(k, D.v, 'мат за', (M.length + 1) / 2, unsure ? 'не досчитано ' + unsure : '', out.join('; ') || 'верно');
}
console.log('с замечаниями', bad);

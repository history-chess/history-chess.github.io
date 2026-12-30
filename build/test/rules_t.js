// Случайные партии по правилам каждой эпохи; позиции, ходы и исход печатаются для сверки с другой программой: node rules_t.js 4000 | python3 rules_t.py
const fs = require('fs'), vm = require('vm'), c = vm.createContext({console, Date, Math});
vm.runInContext(fs.readFileSync(__dirname + '/../../site/js/variants.js', 'utf8') + ';Object.assign(globalThis,{VPos,VARS,verdict,vbest})', c);
const {VPos, verdict} = c, N = +process.argv[2] || 2000;
let sd = 7; const rnd = () => ((sd = (sd * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
for (const v of ['india', 'shatranj', 'europe', 'china']) {
  let n = 0;
  while (n < N) {
    const p = new VPos(v), H = [];
    for (let k = 0; k < 260; k++) {
      const L = p.legal(), ver = verdict(p, H), mv = L.map(m => { const x = p.mv(m); return x.from + x.to; });
      n++;
      console.log(JSON.stringify({v, fen: p.fen(), mv, chk: p.check(), ver}));
      if (ver || !L.length) break;
      // взятия чаще: быстрее доходим до редких окончаний
      const cap = L.filter(m => p.b[m & 127]), m = cap.length && rnd() < .55 ? cap[Math.floor(rnd() * cap.length)] : L[Math.floor(rnd() * L.length)];
      const u = p.make(m); p.quiet = u[2] || (Math.abs(u[3]) === 1 && !p.V.x) ? 0 : p.quiet + 1;
      H.push({key: p.fen(), by: -p.t, chk: p.check()});
    }
  }
}

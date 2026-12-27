()=>{const sl=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const o={},put=(k,d,t)=>o[k]=d+(t?'/'+sl(t):'');
Object.assign(o,{trainer:'play',tasks:'puzzles',special:'puzzles/special',exercises:'exercises',openings:'openings',middlegame:'middlegame',endgame:'endgame',kpk:'endgame/king-and-pawn-win-or-draw',masters:'players',duels:'figures',history:'history'});
for(const c in T.th)put('theme-'+c,'puzzles',T.th[c][0]);
for(const k of ODD_K)put('u-'+k,'puzzles/special',T.odd.k[k].n);
for(const x of OBOOK)put('ob-'+x[0],'openings',T.ob.o[x[0]][0]);
for(const x of OPENINGS)put(x.id,'openings/lines',x.t);
for(const m of MIDS)put('mid-'+m[0],'middlegame',T.mid.p[m[0]][0]);
for(const l of LES)put(l.id,'lessons',T.les[l.id][0]);
for(const e of EXERCISES)put(e.id,({vision:'board-vision',mate:'checkmates',pawn:'endgame',real:'endgame',rook:'endgame',queen:'endgame',minor:'endgame',great:'endgame'})[e.k]||'exercises',e.t);
for(const e of ERAS){put('era-'+e.id,'history',T.era[e.id].t);put(e.play,'variants',T.era[e.id].play)}
for(const g of GAMES)put(g.id,'games',g.ms?g.ms+'-'+T.gm[g.id][0]:T.gm[g.id][0]);
for(const d of MASTERS)put('d-'+d.id,'players',duP(d).n);for(const d of DUELS)put('d-'+d.id,'figures',duP(d).n);
const inv={};const dup=[];for(const k in o){if(inv[o[k]])dup.push([o[k],inv[o[k]],k]);inv[o[k]]=k}
return JSON.stringify({n:Object.keys(o).length,dup,o},null,0)}

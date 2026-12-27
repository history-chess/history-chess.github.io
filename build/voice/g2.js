;{const show=(f,u,l)=>console.log(l+': '+rightWhy(f,u));
show('6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1','d1d8','мат последний ряд');
show('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4','h5f7','детский');
show('r3k2r/ppp2ppp/2n5/3q4/3N4/8/PPP2PPP/R2QK2R b KQkq - 0 1','c6d4','размен');
show('4k3/8/8/3q4/8/2N5/8/4K3 w - - 0 1','c3d5','даром');
show('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1','b5c7','вилка');
console.log(wrongWhy('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4','h5g5',{pv:['f6e4'],cp:200},'h5f7',{moves:['h5f7'],i:0}).t);
console.log(wrongWhy('6k1/5ppp/8/8/8/5q2/5PPP/3R2K1 w - - 0 1','d1d2',{pv:['f3a8'],cp:-100},'g2f3',{moves:['g2f3'],i:0}).t);
for(const k in T.co)if(typeof T.co[k]==='string'&&/undefined/.test(T.co[k]))console.log(k)}

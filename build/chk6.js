const fs=require('fs');global.window={LANG:{}};let bad=0;const L=['ru','en','de','it','hi','zh'];for(const l of L)eval(fs.readFileSync('/home/claude/site/lang/'+l+'.js','utf8'));
const shape=(x)=>typeof x==='function'?'f'+x.length:Array.isArray(x)?x.map(shape):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,shape(x[k])])):typeof x;
const cmp=(a,b,p)=>{if(typeof a!==typeof b||(typeof a==='string'&&a!==b)){bad++;console.log(p,a,b);return}if(a&&typeof a==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))k in a&&k in b?cmp(a[k],b[k],p+'.'+k):(bad++,console.log('нет',p+'.'+k))}};
const pick=l=>({hx:window.LANG[l].hx,nav:window.LANG[l].hi.nav,s:window.LANG[l].hi.s,src:window.LANG[l].hi.src});
for(const l of L.slice(1))cmp(shape(pick('ru')),shape(pick(l)),l);
eval(fs.readFileSync('/home/claude/site/data/hands.js','utf8'));const H=window.HANDS,M=window.LANG.ru.hx.mean;
for(const p in H.words){const seen={};for(const m in H.words[p]){if(!M[m]){bad++;console.log('mean',m)}for(const [c,w] of H.words[p][m]){if(seen[c]||!H.at[c]){bad++;console.log(p,c,'дважды или нет на карте')}seen[c]=1}}console.log(p,Object.keys(seen).length,'языков')}
H.art.forEach((a,i)=>{for(const l of L)if(window.LANG[l].hx.art[i][3].length!==a[3].length){bad++;console.log(l,'точки',i)}});
console.log('bad',bad);

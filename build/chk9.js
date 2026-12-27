const fs=require('fs');global.window=global;window.LANG={};const L=['ru','en','de','it','hi','zh'];for(const l of L)eval(fs.readFileSync('/home/claude/site/lang/'+l+'.js','utf8'));
const sh=(x,p,o)=>{if(typeof x==='function')o.push(p+':f'+x.length);else if(Array.isArray(x)&&!x.some(y=>typeof y==='object'))o.push(p+':a'+x.length);else if(x&&typeof x==='object')for(const k in x)sh(x[k],p+'.'+k,o);else o.push(p);return o};
const R={};let bad=0;for(const l of L){const T=LANG[l];R[l]=sh({fl:T.fl,mu:T.mu,rl:T.rl,gm:T.gm,n:T.cp.n},'',[]).sort().join('\n')}
for(const l of L)if(R[l]!==R.ru){bad++;const a=new Set(R.ru.split('\n')),b=new Set(R[l].split('\n'));console.log(l,[...a].filter(x=>!b.has(x)).slice(0,6),[...b].filter(x=>!a.has(x)).slice(0,6))}
console.log('формы: плохих',bad,'строк',R.ru.split('\n').length);

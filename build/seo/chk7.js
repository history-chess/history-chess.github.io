global.window={LANG:{}};const L=['ru','en','de','it','hi','zh'];for(const l of L)require('/home/claude/site/lang/'+l+'.js');
const W=window.LANG,e=W.en.seo;let bad=0;const say=(...a)=>{bad++;console.log(...a)};
const w=s=>[...s].reduce((a,c)=>a+(/[\u3000-\u9fff\uff00-\uffef]/.test(c)?2:1),0);
for(const l of L){const s=W[l].seo;for(const k of['p','f','u','les'])for(const x in e[k]){if(!(x in s[k]))say(l,k,x,'missing');else if(Array.isArray(e[k][x])&&k!=='u'&&e[k][x].length!==s[k][x].length)say(l,k,x,'len')}
for(const x in e.u.les)if(!s.u.les[x])say(l,'u.les',x);for(const x in s.p){const[t,d]=s.p[x];if(w(t)>66)say(l,x||'home','T',w(t),t);if(w(d)>162)say(l,x||'home','D',w(d));if(w(d)<70)say(l,x,'short',w(d))}
const T=Object.values(s.p).map(x=>x[0]);if(new Set(T).size!==T.length)say(l,'dup')}
console.log('bad',bad)

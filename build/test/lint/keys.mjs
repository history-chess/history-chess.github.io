// Одинаковы ли ключи словарей во всех языках (падежи имён фигур не сравниваются: в языках их разное число)
import vm from 'vm';import fs from 'fs';const A={},Ls=['ru','en','de','it','hi','zh'];for(const l of Ls){const w={LANG:{}};vm.runInNewContext(fs.readFileSync('/home/claude/site/lang/'+l+'.js','utf8'),{window:w});A[l]=w.LANG[l]}
const ty=x=>Array.isArray(x)?'список':typeof x,loose=/^\.(mvd|co|why)\b/;let n=0;const say=(...a)=>{n++;console.log(...a)};
const walk=(a,b,p,l,w)=>{for(const k in a){const q=p+'.'+k;if(/^\.mvd\.n\./.test(q))continue;if(!(k in b)){say(l,w,q);continue}const x=a[k],y=b[k];if(ty(x)!==ty(y)){if(!loose.test(q)&&w==='нет')say(l,'тип',q,ty(x),ty(y))}else if(x&&typeof x==='object'){if(!(loose.test(q)&&Array.isArray(x)))walk(x,y,q,l,w)}}};
for(const l of Ls.slice(1)){walk(A.ru,A[l],'',l,'нет');walk(A[l],A.ru,'',l,'лишнее')}console.log('расхождений',n);

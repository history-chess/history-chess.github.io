// Проверка всех данных сайта без браузера: ходы законны, маты ставятся, ответы верны. Запуск: node data_t.js
const fs=require('fs'),P='/home/claude/site/';global.window=global;(0,eval)(fs.readFileSync(P+'lib/chess.js','utf8')+';globalThis.Chess=globalThis.Chess||Chess');
for(const f of ['course','openings','eras','drills','campaigns'])(0,eval)(fs.readFileSync(P+`data/${f}.js`,'utf8'));
(0,eval)(fs.readFileSync(P+'js/variants.js','utf8')+';globalThis.VPos=VPos;globalThis.VARS=VARS;globalThis.verdict=typeof verdict!=="undefined"?verdict:null');
const C=Chess.Chess||Chess,uci=m=>({from:m.slice(0,2),to:m.slice(2,4),promotion:m[4]}),bad=[],n={},say=(k,x)=>{bad.push(k+': '+x)},cnt=(k,d=1)=>n[k]=(n[k]||0)+d;
// задачи
const ids=new Set;
for(const f of fs.readdirSync(P+'data').filter(x=>/^(p\d+|daily)\.csv$/.test(x))){
  for(const l of fs.readFileSync(P+'data/'+f,'utf8').trim().split('\n').slice(1)){const [id,fen,mv,r,th]=l.split(','),M=mv.split(' ');cnt(f[0]==='p'?'задачи':'задачи дня');
    if(f[0]==='p'){if(ids.has(id))say(id,'повтор');ids.add(id);if(Math.min(2600,Math.floor(r/100)*100)!==+f.slice(1,-4))say(id,'не тот файл '+r+' '+f)}
    if(M.length%2)say(id,'нечётное число ходов');for(const t of th)if(!THEMES[t])say(id,'тема '+t);
    try{const c=new C(fen);M.forEach((m,i)=>{c.move(uci(m));if(i<M.length-1&&c.isGameOver())say(id,'конец раньше срока')});const mate=[...th].some(t=>'abcd'.includes(t));if(mate&&!c.isCheckmate())say(id,'обещан мат, мата нет');if(!mate&&c.isCheckmate()&&![...th].some(t=>THEMES[t]==='mate'))cnt('мат без темы мата');if(c.isStalemate())say(id,'пат в конце')}catch(e){say(id,String(e.message||e).slice(0,80))}}}
// особые задания
const D=JSON.parse(fs.readFileSync(P+'data/odd.json'));
const go=(fen,M)=>{const c=new C(fen);for(const m of M)c.move(uci(m));return c};
for(const k in D)D[k].forEach((x,i)=>{const id=k+' '+i;cnt('особые');try{
  if(k==='rm'){const c=new C(x[0]);if(!c.remove(x[1]))throw 'нет фигуры';c.move(uci(x[2]));if(!c.isCheckmate())throw 'нет мата';
    // убрать можно только одну фигуру
    const f=x[0].split(' ')[1]==='w'?'b':'w',c0=new C(x[0]);let ok=0;for(const r of c0.board().flat().filter(Boolean))if(r.color===f&&r.type!=='k'&&r.square!==x[1]){let z;try{z=new C(x[0]);z.remove(r.square);z=new C(z.fen())}catch{continue}if(z.moves({verbose:true}).some(m=>{const y=new C(z.fen());y.move(m);return y.isCheckmate()}))ok++}if(ok)say(id,'есть ещё ответ '+ok)}
  if(k==='drop'){const c=new C(x[0]),me=c.turn()==='w'?'b':'w';c.put({type:x[1],color:me},x[2]);if(!new C(c.fen()).isCheckmate())throw 'нет мата'}
  if(k==='help'){if(!go(x[0],[x[1],x[2]]).isCheckmate())throw 'нет мата'}
  if(k==='thr'){const f=x[0].split(' ');f[1]=f[1]==='w'?'b':'w';f[3]='-';go(f.join(' '),x[2].split(' '));go(x[0],[x[3]])}
  if(k==='take'){go(x[0],[x[1],...x[3].split(' ').filter(Boolean)]);if(x[4])go(x[0],[x[4]])}
  if(k==='count'){const c=new C(x[0]),me=c.turn(),V={p:1,n:3,b:3,r:5,q:9};let s=0;for(const u of x[2].split(' ')){const m=c.move(uci(u));s+=(m.color===me?1:-1)*(V[m.captured]+(m.promotion?8:0))}if(s!==x[3])throw `счёт ${s} вместо ${x[3]}`}
  if(k==='err'){const M=x[1].split(' ');const c=go(x[0],M.slice(0,x[2]));const z=new C(c.fen());z.move(uci(x[4]));go(x[0],M);const y=go(x[0],M.slice(0,x[2]+1));for(const u of x[3].split(' '))y.move(uci(u))}
  if(k==='last'){const c=new C(x[0]);if(!c.inCheck())throw 'нет шаха'}
  if(k==='old'){const p=new VPos(x[0],x[2]);const isM=z=>z.check()&&!z.legal().length,un=m=>{const q=p.mv(m);return q.from+q.to};const m=p.legal().find(m=>un(m)===x[3]);if(m==null)throw 'нет хода';if(x[1]===1){const y=p.copy();y.make(m);if(!isM(y))throw 'нет мата'}}
}catch(e){say(id,String(e.message||e).slice(0,90))}});
// уроки, упражнения, партии, дебюты, середина
for(const e of EXERCISES){cnt('упражнения');try{const c=new C(e.fen);if(c.isGameOver())say(e.id,'позиция уже закончена')}catch(x){say(e.id,x.message)}}
for(const o of OPENINGS){cnt('дебюты урока');for(const l of o.m)try{const c=new C;l.split(' ').forEach(m=>c.move(m))}catch(x){say(o.id,x.message)}}
for(const g of GAMES){cnt('партии');try{const c=new C(g.fen||undefined);const M=(Array.isArray(g.m)?g.m:String(g.m||g.moves||'').split(' ')).filter(Boolean);M.forEach(m=>c.move(m));if(!M.length)say(g.id,'нет ходов '+Object.keys(g));if(g.mo&&g.mo[0]+2*(g.mo[1]-1)>=M.length)say(g.id,'решающий момент за концом партии')}catch(x){say(g.id,x.message)}}
for(const o of OBOOK){cnt('дебюты книги');try{const c=new C;o[3].split(' ').forEach(m=>c.move(m));if(c.fen().split(' ')[0]!==o[4].split(' ')[0])say('book '+o[0],'не та позиция')}catch(x){say('book '+o[0],x.message)}}
console.log(n);console.log('ошибок',bad.length);console.log(bad.slice(0,40).join('\n'));

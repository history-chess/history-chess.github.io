// ищет в партиях движка с самим собой позиции с единственным матом в N ходов
const fs=require('fs'),vm=require('vm'),S='/home/claude/site/';const c=vm.createContext({console,Date,Math});c.window=c;
vm.runInContext(fs.readFileSync(S+'js/variants.js','utf8')+';Object.assign(globalThis,{VPos,VARS,verdict,vbest,VLV})',c);
const {VPos,verdict,vbest,VLV}=c,v=process.argv[2],N=+process.argv[3],SEC=+process.argv[4],out=process.argv[5];
VLV[0]={d:2,ms:60,n:70};VLV[1]={d:3,ms:120,n:40};
const u=(p,m)=>{const z=p.mv(m);return z.from+z.to};let nodes=0,LIM=0;
const over=p=>verdict(p);
function chk(p,n){ // мат шахами за n; возвращает ход или null
  if(nodes++>LIM)throw 'x';const t=p.t;for(const m of p.legal()){const q=p.copy();q.make(m);if(!q.check())continue;if(ans(q,n,t,chk))return m}return null}
function all(p,n){if(nodes++>LIM)throw 'x';const t=p.t;for(const m of p.legal()){const q=p.copy();q.make(m);if(ans(q,n,t,all))return m}return null}
function ans(q,n,t,f){const r=over(q);if(r)return r.w===t&&r.k==='mate';if(n<=1)return false;for(const m of q.legal()){const z=q.copy();z.make(m);const e=over(z);if(e?e.w!==t:f(z,n-1)==null)return false}return true}
const winners=(p,n)=>{const t=p.t,W=[];for(const m of p.legal()){const q=p.copy();q.make(m);if(ans(q,n,t,all))W.push(m)}return W};
const cnt=p=>p.fen().split(' ')[0].replace(/[\d\/]/g,'').length;
function test(p){
  LIM=6000;nodes=0;let a;try{for(let n=1;n<N;n++)if(chk(p,n)!=null)return;a=chk(p,N)}catch{return}if(a==null)return;
  LIM=400000;nodes=0;let L=[];
  const q=p.copy();let line=[],sac=0,quiet=0;
  try{for(let n=N;n>=1;n--){const W=winners(q,n);if(W.length!==1)return;const m=W[0],z=q.mv(m);line.push(z.from+z.to);if(!z.cap&&n===N)quiet++;q.make(m);const r=over(q);if(r)break;
    // защита: та, что держится дольше всех; при равенстве — взятие
    let best=null,bs=-1;for(const d of q.legal()){const y=q.copy();y.make(d);let k=0;for(let i=1;i<n;i++){nodes=0;if(all(y,i)!=null){k=i;break}}const s=k*10+(q.mv(d).cap?1:0);if(s>bs){bs=s;best=d}}
    if(bs<(n-1)*10)return;const e=q.mv(best);if(e.cap&&e.to===line[line.length-1].slice(2))sac++;line.push(e.from+e.to);q.make(best)}}catch{return}
  if(line.length!==2*N-1)return;const r=over(q);if(!r||r.k!=='mate')return;
  fs.appendFileSync(out,JSON.stringify({sac,quiet,n:cnt(p),f:p.fen(),s:line.join(' ')})+'\n')}
const T0=Date.now();let g=0;
while(Date.now()-T0<SEC*1e3){const p=new VPos(v);g++;for(let i=0;i<160;i++){if(over(p))break;if(i>14)test(p);let m;if(i<6||Math.random()<.06){const L=p.legal();m=p.mv(L[Math.floor(Math.random()*L.length)])}else m=vbest(v,p.fen(),Math.random()<.5?0:1);const x=p.legal().find(z=>{const w=p.mv(z);return w.from===m.from&&w.to===m.to});if(x==null)break;p.make(x)}}
console.log(v,N,'партий',g)

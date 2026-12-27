// тысячи ходов: ищем undefined, «&», двойные знаки, пустые места
;{let n=0;const bad=new Map,len=[];const R=(()=>{let s=12345;return()=>(s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff})();
const chk=(t,w)=>{n++;if(!t)return;const m=/undefined|NaN|\[object|&|\.\.(?!\.)|\s\s|।।|。。|，，| \.|,,|\?\.|:\s*\./.exec(t);if(m){const k=m[0]+w;if(!bad.has(k))bad.set(k,t)}len.push(t.length)};
for(let g=0;g<60;g++){const c=new Chess();let pv=null;for(let i=0;i<90&&!c.isGameOver();i++){const L=c.moves({verbose:true}),P=L.filter(x=>x.captured||/\+/.test(x.san)),m=(P.length&&R()<.35?P:L)[Math.floor(R()*(P.length&&0||1)*1)]||L[Math.floor(R()*L.length)],mm=R()<.5?m:L[Math.floor(R()*L.length)],f=c.fen();
 try{chk(tellC(f,uci(mm.lan),pv,'c'),'tell');chk(tellC(f,uci(mm.lan),pv,'c',true),'raw');chk(rightWhy(f,uci(mm.lan),pv),'right');if(i%5===0){const d=new Chess(f);d.move(mm.lan);const r=d.moves({verbose:true});if(r.length){chk(wrongWhy(f,uci(mm.lan),{pv:[r[Math.floor(R()*r.length)].lan],cp:Math.floor(R()*600-200)},L[0].lan,{moves:[L[0].lan],i:0}).t,'wrong')}}}catch(e){const k='ERR '+String(e.message).slice(0,60);if(!bad.has(k))bad.set(k,f+' '+mm.san+' '+String(e.stack).split('\n')[1])}
 pv=c.move(mm.lan)}}
console.log('проверено',n,'средняя длина',Math.round(len.reduce((a,b)=>a+b,0)/len.length),'замечаний',bad.size);for(const [k,v] of bad)console.log(' ',k,'→',v.slice(0,220))}

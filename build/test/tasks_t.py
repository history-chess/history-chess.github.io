# Задания как их решает человек: неверный ход, возврат, верные ходы, подсказка, «показать решение»; штурм и повторение
import sys
from quick import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 200;L=sys.argv[2:] or ['ru']
JS="""async N=>{const out=[],st={right:0,wrong:0,solve:0,hint:0};const until=async(f,n=400)=>{while(n--&&!f())await W(60);return f()};
 location.hash='tasks';await W(600);await until(()=>Tasks.run);const all=[];for(let k=600;k<=2600;k+=100)all.push(...await load('p'+k));
 const TH=Object.keys(THEMES);const orig=Tasks.pickRow;let want=null;Tasks.pickRow=async()=>want;
 for(let n=0;n<N;n++){const th=TH[n%TH.length],pool=all.filter(p=>p.themes.includes(th));want=pool[Math.floor(Math.random()*pool.length)];const id=want.id;Tasks.next();if(!await until(()=>Tasks.run&&Tasks.row===want&&Tasks.b.movable)){out.push([id,'не началась']);continue}
  const r=Tasks.run,b=Tasks.b;let t=tx('#z-msg');if(!t||BAD.test(t))out.push([id,'начало',t]);
  if(n%5===4){document.querySelector('#z-solve').click();if(!await until(()=>r.done))out.push([id,'решение не показано']);st.solve++}
  else{let first=true;while(!r.done){if(!await until(()=>b.movable||r.done)){out.push([id,'застряла',r.i]);break}if(r.done)break;const w=want.moves[r.i];
    if(first&&n%2){first=false;const M=new Chess(r.ch.fen()).moves({verbose:true}).filter(m=>m.lan!==w);const x=M[Math.floor(Math.random()*M.length)];if(x){const y=new Chess(r.ch.fen());y.move(x.lan);if(!y.isCheckmate()){st.wrong++;b.onMove(x.from,x.to,x.promotion);await until(()=>document.querySelector('#z-msg [data-undo],#z-msg .undo'),200);await W(200);t=tx('#z-msg');if(!t||BAD.test(t))out.push([id,'ошибка',x.lan,t]);if(!r.held){out.push([id,'не держит',x.lan])}else Tasks.g.back();await W(30);if(b.movable!==r.me){out.push([id,'после возврата нельзя ходить']);break}}}}
    if(n%7===3&&!st['h'+n]){st['h'+n]=1;st.hint++;document.querySelector('#z-hint').click();document.querySelector('#z-hint').click();t=tx('#z-msg');if(BAD.test(t))out.push([id,'подсказка',t])}
    const u=want.moves[r.i];b.onMove(u.slice(0,2),u.slice(2,4),u[4]);await W(20)}st.right++}
  await until(()=>document.querySelector('#z-why .steps,#z-why ol,#z-why button,#z-why p'),60);t=tx('#z-msg');if(BAD.test(t)||t.length<30)out.push([id,'разбор',t.slice(0,300)]);if(out.length>25)break}
 Tasks.pickRow=orig;for(const k in st)if(k[0]==='h'&&k!=='hint')delete st[k];return [st,out]}"""
MODES="""async()=>{const out=[],until=async(f,n=400)=>{while(n--&&!f())await W(60);return f()};S.miss={};S.pr=900;location.hash='x';location.hash='tasks';await W(500);
 // повторение: ошибка попадает в список, решается и уходит на завтра
 await until(()=>Tasks.run&&Tasks.b.movable);let r=Tasks.run,w=Tasks.row.moves[r.i];const M=new Chess(r.ch.fen()).moves({verbose:true}).filter(m=>m.lan!==w)[0];Tasks.b.onMove(M.from,M.to,M.promotion);await W(1500);if(Object.keys(S.miss).length!==1)out.push('ошибка не попала в повторение');
 document.querySelector('[data-m=repeat]').click();await until(()=>Tasks.mode==='repeat'&&Tasks.run&&Tasks.b.movable);r=Tasks.run;while(!r.done){if(!await until(()=>Tasks.b.movable||r.done)){out.push('повторение застряло');break}if(r.done)break;const u=Tasks.row.moves[r.i];Tasks.b.onMove(u.slice(0,2),u.slice(2,4),u[4]);await W(20)}await W(200);const m=Object.values(S.miss)[0];if(!m||m.step!==1||m.due<Date.now()+8e7)out.push('повторение не отложилось '+JSON.stringify(m&&[m.step,m.due-Date.now()]));
 // штурм: десять верных, потом ошибки до конца
 document.querySelector('[data-m=storm]').click();await W(300);document.querySelector('#z-next').click();await until(()=>Tasks.st&&Tasks.run&&Tasks.b.movable);const s0=Tasks.st;if(!s0){out.push('штурм не начался');return out}
 let ok=0;for(let k=0;k<80&&Tasks.st&&ok<10;k++){if(!await until(()=>!Tasks.st||Tasks.run&&Tasks.b.movable&&!Tasks.run.done,200))break;if(!Tasks.st)break;const q=Tasks.run,n=Tasks.run.i;const u=q.row.moves[q.i];Tasks.b.onMove(u.slice(0,2),u.slice(2,4),u[4]);if(q.done||q.i>=q.row.moves.length)ok++;await W(20)}
 if(ok<10)out.push('штурм решено '+ok);for(let k=0;k<20&&Tasks.st;k++){if(!await until(()=>!Tasks.st||Tasks.run&&Tasks.b.movable,200))break;if(!Tasks.st)break;const q=Tasks.run,x=new Chess(q.ch.fen()).moves({verbose:true}).filter(m=>{const y=new Chess(q.ch.fen());y.move(m.lan);return m.lan!==q.row.moves[q.i]&&!y.isCheckmate()})[0];if(!x){break}Tasks.b.onMove(x.from,x.to,x.promotion);await W(700)}
 if(Tasks.st)out.push('штурм не кончился после ошибок');const t=tx('#z-msg');if(BAD.test(t)||!t)out.push(['штурм итог',t]);out.push('рекорд '+S.storm+' | '+t.slice(0,120));return out}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in L:
        g=page(b,l);print(l,g.evaluate(JS,N),g.E[:5],flush=True);g.context.close();g=page(b,l);print(l,g.evaluate(MODES),g.E[:5],flush=True);g.context.close()
    b.close()

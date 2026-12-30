# Прохождение игр и упражнений автоматом. python3 games_t.py <режим,режим> [языки]
# режимы: odd lessons ops book mid ex trainer duels old kpk
import sys,json,time
from quick import *
MODE=sys.argv[1].split(',');L=sys.argv[2:] or ['ru']
U="const until=async(f,n=500)=>{while(n--&&!f())await W(60);return f()},go=async k=>{location.hash='x';location.hash=k;await W(300)},ck=(k,t)=>{if(!t||t.length<4||BAD.test(t))out.push([k,'текст',String(t).slice(0,160)])},out=[];Rules.first=()=>{};"
JS={
'odd':"""async()=>{%s await Odd.load();const D=Odd.D;S.u={};let n=0;for(const k of ODD_K){await go('u-'+k);await until(()=>Odd.b&&Odd.k===k&&!Odd.fin&&tx('#x-msg').length>3);
 for(let i=0;i<D[k].length;i++){const x=D[k][(Odd.st().i)%%D[k].length],b=()=>Odd.b;clearTimeout(Odd.tm);ck(k+i,tx('#x-msg'));n++;
  // каждое пятое решаем с ошибкой
  if(i%%5===2&&b().movable&&k!=='old'){const M=Object.keys(b().pos).filter(s=>b().pos[s][0]===b().movable).flatMap(s=>b().legal(s).map(m=>[s,m.to,m.promotion])).filter(m=>k!=='help'||m[0]+m[1]!==x[1]);const w=M[Math.floor(Math.random()*M.length)];b().onMove(...w);await W(500);if(!Odd.fin){ck(k+i+' ошибка',tx('#x-msg'));await until(()=>Odd.held,60);if(Odd.held)Odd.held();await W(20)}}
  if(!Odd.fin){try{
   if(k==='rm'){b().onTap(x[1]);b().onMove(x[2].slice(0,2),x[2].slice(2,4),x[2][4])}
   else if(k==='drop')b().onTap(x[2]);
   else if(k==='help'){b().onMove(x[1].slice(0,2),x[1].slice(2,4),x[1][4]);b().onMove(x[2].slice(0,2),x[2].slice(2,4),x[2][4])}
   else if(k==='thr'){const u=x[2].split(' ')[0];b().onMove(u.slice(0,2),u.slice(2,4),u[4])}
   else if(k==='take')$('#o-o [data-o="'+(x[2]?1:0)+'"]').click();
   else if(k==='count')$('#o-o [data-o="'+x[3]+'"]').click();
   else if(k==='err'){$$('#o-o [data-o]')[x[2]].click();$('#u-pick').click()}
   else if(k==='last'){b().onTap(x[2]);b().onTap(x[1])}
   else if(k==='why'){for(const y of $$('#o-o [data-o]')){if(Odd.fin)break;y.click()}}
   else if(k==='old'){const q=x[3].search(/\\d(?=[a-i])/)+1;b().onMove(x[3].slice(0,q),x[3].slice(q));for(let j=0;j<4&&!Odd.fin;j++){await until(()=>Odd.fin||b().movable,80);if(Odd.fin)break;$('#u-hint')&&$('#u-hint').click();const f=Object.keys(b().marks).find(s=>b().marks[s]==='hint');let done=false;for(const m of b().legal(f)){b().onMove(f,m.to);await W(30);if(Odd.fin){done=true;break}if(Odd.held)Odd.held();else break}}}
  }catch(e){out.push([k+i,'сбой '+e.message])}}
  if(!Odd.fin){out.push([k+i,'не решилось']);Odd.gave=true;const w=$('#u-show');if(w)w.click();else Odd.finish('')}
  ck(k+i+' итог',tx('#x-msg'));if(out.length>30)return [n,out];Flow.stop();Odd.next();await W(15)}}
 return [n,out]}""",
'lessons':"""async()=>{%s let n=0;for(const l of [...LESSONS,...ERA_LESSONS]){await go(l.id);for(let i=0;i<l.steps.length;i++){n++;ck(l.id+i,tx('#x-msg'));if(i%%3===1){const b=Era.b,M=Object.keys(b.pos).filter(s=>b.pos[s][0]===b.movable).flatMap(s=>b.legal(s).map(m=>[s,m.to,m.promotion]));const w=M[Math.floor(Math.random()*M.length)];if(w&&!['star','take'].includes(l.steps[i].k)){b.onMove(...w);await W(40);ck(l.id+i+' ход',tx('#x-msg'));const un=$('#x-msg [data-undo]');if(un)un.click();await W(20)}}
   let k=0;while(k++<40&&Era.b.movable){Era.help();const a=(Era.b._ar||[])[0];if(!a){out.push([l.id+i,'нет подсказки']);break}const m=Era.b.legal(a[0]).find(m=>m.to===a[1]);if(!m){out.push([l.id+i,'подсказка невозможна',a]);break}Era.b.onMove(a[0],a[1],m.promotion);await W(25)}
   ck(l.id+i+' итог',tx('#x-msg'));if(i+1<l.steps.length){const x=$('#x-next');if(!x){out.push([l.id+i,'нет «дальше»']);break}Flow.stop();x.click();await W(30)}else if(!S.ex[l.id])out.push([l.id,'не зачтён'])}Flow.stop()}return [n,out]}""",
'ops':"""async()=>{%s let n=0;for(const o of OPENINGS){await go(o.id);for(let li=0;li<o.lines.length;li++)for(const test of [false,true]){n++;$$('[data-l]')[li].click();$$('[data-t]')[test?1:0].click();await W(30);const M=o.lines[li].m.split(' '),c=new Chess();let i=0;for(const s of M){const m=c.move(s);if(m.color!==o.side)continue;if(!await until(()=>Ex.b.movable,80)){out.push([o.id,li,test,'застрял',s]);break}
    if(test&&li===0&&i===1){const z=new Chess(m.before).moves({verbose:true}).find(x=>x.lan!==m.lan);Ex.b.onMove(z.from,z.to,z.promotion);ck(o.id+' ошибка',tx('#x-msg'))}i++;Ex.b.onMove(m.from,m.to,m.promotion);ck(o.id,tx('#x-msg'))}
    await W(80);for(let q=0;q<20&&test&&li>0&&!S.op[o.id+'-'+li];q++)await W(80);ck(o.id+' конец',tx('#x-msg'));if(test&&li>0&&!S.op[o.id+'-'+li])out.push([o.id,li,'не зачтён']);Flow.stop()}}return [n,out]}""",
'book':"""async()=>{%s let n=0;await Book.load();for(const o of OBOOK){await go('ob-'+o[0]);await until(()=>Drill.b&&Drill.b.movable);if(n%%2)$('#x-skip').click();let k=0;while(k++<40){if(!await until(()=>Drill.b.movable||$('#x-again'),200)){out.push([o[0],'застрял',k]);break}if($('#x-again'))break;const b=Drill.b;if(k===6&&!$('#x-back').disabled){$('#x-back').click();await W(20)}$('#x-hint').click();let a=(b._ar||[])[0];if(!a){out.push([o[0],'нет подсказки']);break}
    if(k%%7===5){const M=Object.keys(b.pos).filter(s=>b.pos[s][0]===b.movable).flatMap(s=>b.legal(s).map(m=>[s,m.to,m.promotion]));const w=M[Math.floor(Math.random()*M.length)];b.onMove(...w);await until(()=>b.movable||$('#c-go')||$('#x-again'),1500);ck(o[0]+' свой ход',tx('#x-msg'));if($('#c-back'))$(n%%3?'#c-back':'#c-go').click();continue}
    b.onMove(a[0],a[1]);await W(20);ck(o[0],tx('#x-msg'))}n++;ck(o[0]+' конец',tx('#x-msg'))}return [n,out]}""",
'mid':"""async()=>{%s let n=0;for(const m of MIDS){n++;await go('mid-'+m[0]);ck(m[0],tx('#x-msg'));for(const x of ['1','2','0']){const e=$('#m-o [data-o="'+x+'"]');e.click();await W(10);ck(m[0]+x,tx('#x-msg'))}Flow.stop();$('#m-how').click();for(let i=0;i<12&&!$('#g-n').disabled;i++){$('#g-n').click();ck(m[0]+' ход '+i,tx('#x-msg'))}$('#g-x').click();if(!$('#m-play'))out.push([m[0],'нет «сыграть»']);if(!S.ex['mid-'+m[0]])out.push([m[0],'не зачтён'])}return [n,out]}""",
'kpk':"""async()=>{%s await go('kpk');await until(()=>$('#k-w'));for(let i=0;i<60;i++){$(i%%2?'#k-w':'#k-d').click();ck('kpk',tx('#x-msg'));Flow.stop();$('#k-n').click();await W(5)}return [60,out]}""",
'ex':"""async()=>{%s let n=0,sl=[];for(const e of EXERCISES){if(window.ONLY&&!ONLY.includes(e.id))continue;if(e.kind){await go(e.id);await W(300);ck(e.id,tx('#x-msg'));continue}n++;await go(e.id);const t0=Date.now();let k=0,helped=0;const me=e.fen.split(' ')[1];while(Date.now()-t0<150e3){if(!await until(()=>Ex.g.over||Ex.b.movable||$('#x-undo'),400)){out.push([e.id,'застрял',k]);break}if(Ex.g.over)break;if($('#x-undo')){$('#x-undo').click();helped++;await W(50);if(helped>6){out.push([e.id,'движок ошибается сам']);break}continue}
    const g=Ex.g,fen=g.ch.fen();const r=await Engine.search(line(e.fen,g.ch),{go:'movetime '+(helped?900:260),tag:'h'}).catch(()=>null);if(Ex.g!==g||g.ch.fen()!==fen||!r)continue;k++;Ex.b.onMove(r.best.slice(0,2),r.best.slice(2,4),r.best[4]);await W(30);if(k===2&&!$('#x-back').disabled){$('#x-back').click();await W(30)}}
   console.log(e.id+' '+k+' '+Math.round((Date.now()-t0)/1e3)+'с '+(Ex.g.over?(S.ex[e.id]?'зачтено':'нет'):'не закончено'));if(!Ex.g.over)out.push([e.id,'не закончено за '+k]);else{ck(e.id+' итог',tx('#x-msg'));if(!S.ex[e.id])sl.push(e.id+': '+tx('#x-msg').slice(0,70))}Flow.stop()}return [n,out,'не выиграно:',sl]}""",
'trainer':"""async()=>{%s const res=[];for(const [lvl,me,coach] of [[300,'w',true],[600,'b',true],[1200,'w',false],[2000,'b',true],[2500,'w',false]]){S.set.coach=coach;S.set.bar=true;await go('trainer');Trainer.start({lvl,me});let k=0,asks=0;const g=G;while(!g.over&&k<130){if(!await until(()=>g.over||g.ask||Trainer.b.movable,400)){out.push([lvl,'застряла',k]);break}if(g.over)break;if(g.ask){asks++;ck('стоп',tx('#t-msg'));$(asks%%2?'#c-go':'#c-back').click();await W(20);continue}
   const M=g.ch.moves({verbose:true});let u;if(k%%6===4){const x=M[Math.floor(Math.random()*M.length)];u=x.lan}else{const r=await Engine.search(line(g.fen0,g.ch),{go:'depth 8',tag:'h'}).catch(()=>null);if(!r||!Trainer.b.movable)continue;u=r.best}k++;if(k===5){$('#t-hint').click();await W(60);$('#t-hint').click();await W(60);ck('подсказка',tx('#t-msg'))}Trainer.b.onMove(u.slice(0,2),u.slice(2,4),u[4]);await W(20)}
   if(!g.over){$('#t-res').click();await W(60);$('#ask-y').click();await W(100)}await W(200);ck(lvl+' итог',tx('#t-msg'));ck(lvl+' разбор',tx('#t-rev'));res.push([lvl,me,k,asks,tx('#t-msg').slice(0,60)]);
   if($('.errs button')){$('.errs button').click();await W(700);ck('ошибка в разборе',tx('#t-msg'));$('#t-fix').click();await W(100);const b=Trainer.b;if(!b.movable)out.push([lvl,'работа над ошибками не даёт ходить']);else{const M=Object.keys(b.pos).filter(s=>b.pos[s][0]===b.movable).flatMap(s=>b.legal(s).map(m=>[s,m.to,m.promotion]));b.onMove(...M[0]);await until(()=>$('#f-next')||$('#f-again'),200);ck('исправление',tx('#t-msg'))}}
   if(S.game)out.push([lvl,'закончена, но сохранена'])}return [res,out]}""",
'duels':"""async()=>{%s let n=0;for(const d of ALLD){S.du.w[d.id]=S.du.w[d.id]||0;await go('d-'+d.id);const ok=await until(()=>Duel.b&&Duel.b.movable,200);if(!ok){out.push([d.id,'не началась']);continue}n++;const b=Duel.b;for(let k=0;k<7;k++){if(!await until(()=>b.movable||$('#x-again'),500)){out.push([d.id,'застряла',k]);break}if($('#x-again'))break;if(k===2){$('#x-hint').click();await until(()=>b._ar&&b._ar.length,500);if(!(b._ar||[]).length)out.push([d.id,'нет подсказки'])}if(k===3){$('#x-talk').click();await W(20);ck(d.id+' реплика',tx('#d-say'))}if(k===4){$('#x-back').click();await W(30)}
    const M=Object.keys(b.pos).filter(s=>b.pos[s][0]===b.movable).flatMap(s=>b.legal(s).map(m=>[s,m.to,m.promotion,b.pos[m.to]?1:0])).sort((x,y)=>y[3]-x[3]||Math.random()-.5);if(!M.length)break;b.onMove(...M[0].slice(0,3));await W(20);ck(d.id,tx('#x-msg'))}
   await until(()=>b.movable||$('#x-again'),500);if(!$('#x-again')){$('#x-res').click();await W(40);const y=$('#ask-y');if(!y)out.push([d.id,'не спросил о сдаче']);else y.click();await until(()=>$('#x-again'),100)}ck(d.id+' итог',tx('#x-msg'));ck(d.id+' реплика',tx('#d-say'));if(!$('#x-again'))out.push([d.id,'нет «ещё раз»']);if(!$('.took'))out.push([d.id,'нет взятых'])}return [n,out]}""",
'old':"""async()=>{%s const res=[];for(const v of ['india','china','europe'])for(const lv of [0,2]){await go('old-'+v);const f=$('#o-set');f.lv.value=String(lv);f.me.value=lv?'-1':'1';f.requestSubmit();await W(100);const b=Era.b;let k=0;while(!$('#x-again')&&k<90){if(!await until(()=>b.movable||$('#x-again'),700)){out.push([v,'застряла',k]);break}if($('#x-again'))break;k++;if(k===5){$('#x-hint').click();await until(()=>b._ar&&b._ar.length,120)}if(k===9){$('#x-back').click();await W(30)}const M=Object.keys(b.pos).filter(s=>b.pos[s][0]===b.movable).flatMap(s=>b.legal(s).map(m=>[s,m.to,b.pos[m.to]?1:0])).sort((x,y)=>y[2]-x[2]||Math.random()-.5);if(!M.length){await W(300);continue}b.onMove(M[0][0],M[0][1]);await W(20);ck(v,tx('#x-msg'))}
   if(!$('#x-again')){$('#x-res').click();await W(50);$('#ask-y').click();await W(50)}res.push([v,lv,k,tx('#x-msg').slice(0,60)]);ck(v+' итог',tx('#x-msg'))}return [res,out]}"""}
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in L:
        for m in MODE:
            t=time.time();g=page(b,l,state="{cp:{d:{},at:''}}");g.set_default_timeout(0);g.on('console',lambda m:m.type=='log' and print('   ',m.text,flush=True))
            try:r=g.evaluate(JS[m]%U)
            except Exception as e:r=['СБОЙ',str(e)[:400]]
            print(l,m,f'{time.time()-t:.0f}с',json.dumps(r,ensure_ascii=False)[:1800],'ошибки страницы:',g.E[:4],flush=True);g.context.close()
    b.close()

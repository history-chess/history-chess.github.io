# Партии с философами целиком: какие реплики звучат и чем кончается
import sys
from playwright.sync_api import sync_playwright
JS='''async([id,best])=>{location.hash='d-'+id;await new Promise(r=>setTimeout(r,900));await Lines.load();const out=[];let last='';const see=()=>{const t=document.querySelector('#d-say').innerText.replace(/\\s+/g,' ').trim();if(t&&t!==last){last=t;out.push(t)}};see();
 for(let n=0;n<70;n++){for(let i=0;i<200&&!Duel.b.movable;i++){await new Promise(r=>setTimeout(r,60));if(document.querySelector('#x-again'))break}see();if(document.querySelector('#x-again'))break;const p=Duel.pos();let mv;
  if(p.ch){const L=p.ch.moves({verbose:true});if(best){const r=await Engine.search(p.fen,{go:'depth 10',tag:'zz'});mv=L.find(m=>m.lan===r.best)}else mv=L[Math.floor(Math.random()*L.length)];Duel.b.onMove(mv.from,mv.to,mv.promotion)}
  else{const S=[...Duel.b.pcs.keys()].filter(s=>Duel.b.legal(s).length);const s=S[Math.floor(Math.random()*S.length)],L=Duel.b.legal(s);const m=L[Math.floor(Math.random()*L.length)];Duel.b.onMove(m.from,m.to)}
  await new Promise(r=>setTimeout(r,40));see()}
 await new Promise(r=>setTimeout(r,300));see();return [out,(document.querySelector('#x-msg').innerText||'').replace(/\\s+/g,' ').slice(0,160)]}'''
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='ru');g=c.new_page();g.set_default_timeout(0);E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
    g.goto('http://127.0.0.1:8123/#');g.evaluate("localStorage.setItem('caissa-1',JSON.stringify({lang:'ru',rl:{india:1,shatranj:1,europe:1,china:1}}))");g.reload();g.wait_for_timeout(1000)
    for i,q in [('heraclitus',1),('voltaire',0),('confucius',0),('khayyam',0),('caesar',1)]:
        o,m=g.evaluate(JS,[i,q]);print('==',i,len(o));[print('   ',x[:130]) for x in o];print('  ИТОГ',m)
    # повторный заход: соперник узнаёт
    for k in range(3):
        g.goto('http://127.0.0.1:8123/#tasks');g.wait_for_timeout(500);g.goto('http://127.0.0.1:8123/#d-heraclitus');g.wait_for_timeout(900);print('снова:',g.inner_text('#d-say').replace('\n',' '))
    print(E[:5]);b.close()

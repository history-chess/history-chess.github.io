# Решает ли движок задачи базы и сколько думает
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_default_timeout(0);g.goto('http://127.0.0.1:8123/#tasks');g.wait_for_timeout(1500)
    for f in ('p1500','p2000','p2500','p2600'):
        r=g.evaluate("""async f=>{const L=await load(f),N=60,st=Math.floor(L.length/N);let ok=0,t=0;for(let i=0;i<N;i++){const x=L[i*st],c=new Chess(x.fen);c.move(uci(x.moves[0]));const a=performance.now(),r=await Engine.search(c.fen(),{go:'movetime 350'});t+=performance.now()-a;const u=new Chess(c.fen());u.move(uci(r.best));if(r.best===x.moves[1]||u.isCheckmate())ok++}return [f,ok+'/'+N,Math.round(t/N)+' мс']}""",f);print(r,flush=True)
    b.close()

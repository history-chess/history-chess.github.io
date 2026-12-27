import json,sys,time
from playwright.sync_api import sync_playwright
w=int(sys.argv[1]);f=f'/home/claude/build/seo/exr{w}.json'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='en').new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(2500)
    ids=g.evaluate("EXERCISES.filter(e=>e.fen&&e.id.startsWith('r-')&&e.k==='hist').map(e=>e.id)")[w::2];import os;o=json.load(open(f)) if os.path.exists(f) else {};t=time.time()
    for k in ids:
        if k in o:continue
        o[k]=g.evaluate("""async id=>{const e=EXERCISES.find(e=>e.id===id);const c=new Chess(e.fen),me=c.turn(),M=[],cap=e.goal==='draw'?14:26;let cut=true;while(M.length<cap){if(c.isGameOver()){cut=false;break}const r=await Engine.search(line(e.fen,c),{go:'movetime 380',tag:'z'});const m=c.move(uci(r.best));M.push(m.lan);if(m.promotion&&m.color===me&&e.goal==='win'){cut=false;break}}
      if(c.isGameOver())cut=false;while(cut&&M.length%2===0)M.pop();return[M.join(' '),cut?1:0]}""",k)
        print(len(o),len(ids),k,len(o[k][0].split()),o[k][1],round(time.time()-t),flush=True);json.dump(o,open(f,'w'))

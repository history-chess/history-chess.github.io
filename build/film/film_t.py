import sys,json
from playwright.sync_api import sync_playwright
ids=sys.argv[1].split(',');W,H=(480,270) if len(sys.argv)<3 or sys.argv[2]!='m' else (288,360)
ts=[1.6,3.4,7.2] if len(sys.argv)<4 else [float(x) for x in sys.argv[3].split(',')]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=W*len(ts),height=H*len(ids)));g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:m.type=='error' and print(m.text))
    g.goto('http://localhost:8123/index.html');g.wait_for_function('window.T||document.querySelector("#owl")')
    g.add_script_tag(url='/js/film.js?x=1')
    r=g.evaluate('''async([ids,ts,W,H])=>{document.body.innerHTML='';document.body.style.cssText='margin:0;padding:0;display:flex;flex-wrap:wrap;background:#fff';const o=[];for(const id of ids){try{await Film.ready(id)}catch(e){o.push(id+' '+e)}for(const t of ts){const c=document.createElement('canvas');c.width=W*1.5;c.height=H*1.5;c.style.cssText=`width:${W}px;height:${H}px`;document.body.append(c);const t0=performance.now();try{Film.frame(c,id,t);c.getContext('2d').getImageData(0,0,1,1)}catch(e){o.push(id+' '+t+' '+e.stack.slice(0,300))}o.push(id+' '+t+' '+Math.round(performance.now()-t0))}}return o}''',[ids,ts,W,H])
    print('\n'.join(r));g.screenshot(path='/tmp/ed/film.png',full_page=True)

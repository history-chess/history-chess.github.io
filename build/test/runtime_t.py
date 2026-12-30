# Работа страниц на слабом телефоне (процессор в 4 раза медленнее): время перехода, отклик доски, рост памяти. python3 runtime_t.py [адрес]
import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8131'
P=['trainer','tasks','exercises','campaigns','c-napoleon','masters','d-napoleon','history','hi-persia','openings','ob-italian','odd','u-thr','profile','music','online','elo','ref','alfonso','l-rook','g-opera','']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server','--enable-precise-memory-info','--js-flags=--expose-gc'])
    c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,is_mobile=True,has_touch=True,locale='ru');g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
    g.route(lambda x:not x.startswith(B),lambda r:r.abort());g.goto(B+'/ru/');g.wait_for_timeout(3500)
    s=c.new_cdp_session(g);s.send('Performance.enable');s.send('Emulation.setCPUThrottlingRate',dict(rate=4))
    g.evaluate("()=>{window.LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>LT.push(Math.round(e.duration)))).observe({type:'longtask'})}")
    keys=g.evaluate("P=>P.filter(k=>k===''||SLUGS[k])",P)
    for k in keys:
        r=g.evaluate("""async k=>{LT.length=0;const t=performance.now();nav.go(k);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const a=performance.now()-t;await new Promise(r=>setTimeout(r,2200));return [Math.round(a),LT.slice().sort((x,y)=>y-x).slice(0,4),document.querySelectorAll('*').length]}""",k)
        print(f'{k or "главная":14} кадр через {r[0]:5} мс, долгие задачи {r[1]}, элементов {r[2]}',flush=True)
    def mem():
        g.evaluate('gc()');g.wait_for_timeout(200);g.evaluate('gc()');m={x['name']:x['value'] for x in s.send('Performance.getMetrics')['metrics']};return round(m['JSHeapUsedSize']/1e6,1),int(m['Nodes']),int(m['JSEventListeners'])
    s.send('Emulation.setCPUThrottlingRate',dict(rate=1));print('память (МБ, узлы, слушатели):',mem())
    for n in range(4):
        for k in keys:g.evaluate("k=>nav.go(k)",k);g.wait_for_timeout(260)
        g.wait_for_timeout(1500);print(' после круга',n+1,mem(),flush=True)
    print('ошибки',E[:4])

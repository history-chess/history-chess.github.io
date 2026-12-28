# Скорость на медленном телефоне: 1.6 Мбит/с, задержка 150 мс, процессор в 4 раза медленнее. python3 speed.py [адрес] страницы…
import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8132'
P=sys.argv[2:] or ['/ru/','/ru/campaigns/','/ru/history/','/ru/history/spread-of-chess/','/ru/games/the-opera-game/','/ru/puzzles/','/zh/history/','/hi/']
J='''()=>{window.__l=[];window.__s=0;window.__sh=[];window.__t=0;
new PerformanceObserver(l=>l.getEntries().forEach(e=>__l.push([Math.round(e.startTime),e.size,(e.element?e.element.tagName+'.'+e.element.className:'?').slice(0,30),(e.url||'').slice(-30)]))).observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput){__s+=e.value;e.value>.005&&__sh.push([+e.value.toFixed(3),Math.round(e.startTime),...e.sources.slice(0,2).map(x=>x.node&&(x.node.nodeName+'.'+(x.node.className||x.node.id||'')).slice(0,40))])}})).observe({type:'layout-shift',buffered:true});
new PerformanceObserver(l=>l.getEntries().forEach(e=>__t+=Math.max(0,e.duration-50))).observe({type:'longtask',buffered:true})}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server'])
    for u in P:
        c=b.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,is_mobile=True,has_touch=True,locale=u[1:3]);g=c.new_page()
        g.route(lambda x:not x.startswith(B),lambda r:r.abort());g.add_init_script('('+J+')()')
        s=c.new_cdp_session(g);s.send('Network.enable');s.send('Network.emulateNetworkConditions',dict(offline=False,latency=150,downloadThroughput=200000,uploadThroughput=90000));s.send('Emulation.setCPUThrottlingRate',dict(rate=4))
        N=[];s.on('Network.loadingFinished',lambda e:N.append(e['encodedDataLength']))
        g.goto(B+u,wait_until='load');g.wait_for_timeout(5000)
        r=g.evaluate("()=>({fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),load:Math.round(performance.timing.loadEventEnd-performance.timing.navigationStart),lcp:__l,cls:+__s.toFixed(3),sh:__sh,tbt:Math.round(__t),ready:Math.round(performance.getEntriesByName('ready')[0]?.startTime||0)})")
        print(u,'FCP',r['fcp'],'LCP',r['lcp'][-1] if r['lcp'] else '', 'кандидаты',[x[0] for x in r['lcp']],'load',r['load'],'TBT',r['tbt'],'CLS',r['cls'],r['sh'][:4],'КБ',round(sum(N)/1024),'запросов',len(N),flush=True);c.close()
    b.close()

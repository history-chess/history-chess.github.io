from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131'
with sync_playwright() as p:
    b=p.chromium.launch()
    for u in ['/ru/campaigns/','/ru/puzzles/fork/','/hi/','/ru/']:
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);c.route('**cloudflareinsights**',lambda r:r.abort());g=c.new_page()
        cd=c.new_cdp_session(g);cd.send('Network.enable');cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8,'uploadThroughput':750e3/8});cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
        g.add_init_script("window.__L=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__L.push([Math.round(e.startTime),e.size,(e.element&&(e.element.tagName+'.'+e.element.className+' '+e.element.textContent.slice(0,40)))+' '+(e.url||'').slice(0,60)]))).observe({type:'largest-contentful-paint',buffered:true});window.__S=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__S.push([Math.round(e.startTime),Math.round(e.value*1000)/1000,(e.sources||[]).slice(0,4).map(s=>s.node&&(s.node.tagName||'#t')+'.'+(s.node.className||''))+''])})).observe({type:'layout-shift',buffered:true})")
        g.goto(U+u,wait_until='networkidle',timeout=90000);g.wait_for_timeout(1500);print(u);[print('  LCP',x) for x in g.evaluate('__L')];[print('  сдвиг',x) for x in g.evaluate('__S')]
        print('  ',g.evaluate("performance.getEntriesByType('resource').map(r=>r.name.split('/').pop().split('?')[0].slice(0,24)+' '+Math.round(r.startTime)+'-'+Math.round(r.responseEnd)).join(' | ')"));c.close()
    b.close()

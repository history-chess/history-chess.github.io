import gzip,sys
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131'
P=['/ru/','/ru/campaigns/','/ru/figures/julius-caesar/','/ru/puzzles/fork/','/ru/play/','/hi/','/ru/games/adams-torre-1920/']
with sync_playwright() as p:
    b=p.chromium.launch()
    for u in P:
        c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2);c.route('**cloudflareinsights**',lambda r:r.abort());g=c.new_page();R=[]
        def on(r):
            try:
                t=r.body();z=len(gzip.compress(t,6)) if not r.url.endswith(('woff2','mp3','wasm','png','jpg','webp')) else len(t);R.append((r.url.replace(U,''),len(t),z))
            except Exception:pass
        g.on('response',on)
        cd=c.new_cdp_session(g);cd.send('Network.enable');cd.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8*1.0,'uploadThroughput':750e3/8});cd.send('Emulation.setCPUThrottlingRate',{'rate':4})
        g.add_init_script("window.__l=0;window.__c=0;window.__t=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>__l=e.startTime)).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)__c+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>__t+=Math.max(0,e.duration-50))).observe({type:'longtask',buffered:true})")
        g.goto(U+u,wait_until='networkidle',timeout=90000);g.wait_for_timeout(1500)
        m=g.evaluate("[__l,__c,__t,performance.getEntriesByName('first-contentful-paint')[0].startTime,document.querySelectorAll('*').length].map(x=>Math.round(x*1000)/1000)")
        K={}
        for n,a,z in R:
            e=n.split('?')[0].split('.')[-1] if '.' in n.split('/')[-1] else 'html';k=K.setdefault(e,[0,0]);k[0]+=1;k[1]+=z
        print(u,'запросов',len(R),'КБ',round(sum(r[2] for r in R)/1024),'FCP',round(m[3]),'LCP',round(m[0]),'CLS',m[1],'TBT',round(m[2]),'узлов',m[4],{k:(v[0],round(v[1]/1024)) for k,v in K.items()})
        if u in('/ru/','/ru/figures/julius-caesar/'):print('  ',[(n.split('/')[-1][:26],round(z/1024)) for n,a,z in sorted(R,key=lambda r:-r[2])[:14]])
        c.close()
    b.close()

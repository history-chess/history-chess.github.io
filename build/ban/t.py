import json
from playwright.sync_api import sync_playwright
from PIL import Image
S='/home/claude/build/ban/'
J='''()=>[...document.querySelectorAll('.ne')].map(a=>{const r=a.getBoundingClientRect(),t=a.querySelector('.ne-t'),bt=a.querySelector('.ne-b');const over=[...a.querySelectorAll('b,.ne-s,.ne-b')].some(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.bottom>r.bottom-3||q.top<r.top+1||q.left<r.left)||e.scrollWidth>e.clientWidth+2&&e.clientWidth});const tr=t.getBoundingClientRect(),br=bt.getBoundingClientRect();return [a.className.split(' ')[1]+'/'+a.className.split(' ')[2],Math.round(r.width)+'x'+Math.round(r.height),over?'OVER':'',a.href]})'''
bad=0;seen={}
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((1280,900),(800,900),(390,844),(320,640)):
        for l in ('ru','en','de','it','hi','zh-CN'):
            c=b.new_context(viewport={'width':w,'height':h},locale=l,device_scale_factor=1);g=c.new_page();er=[]
            g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:r.status>399 and er.append(r.url))
            g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(500)
            for r in ('','tasks','trainer','exercises'):
                g.evaluate("h=>location.hash=h",r);g.wait_for_timeout(350)
                for k in ('europe','articles','news'):
                    g.evaluate("k=>{document.querySelectorAll('[data-ad]').forEach(e=>{e.querySelector('.ne')?.replaceWith(HOUSE.make(k,e.dataset.ad))})}",k)
                    for x in g.evaluate(J):
                        if x[2]: bad+=1;print(w,l,r,x)
                        seen[(x[0],w)]=x[1]
                if g.evaluate('document.documentElement.scrollWidth>innerWidth'): print('PAGE OVER',w,l,r);bad+=1
            if er: print(w,l,er);bad+=1
            print(w,l,g.evaluate("document.querySelector('.ne-footer').href"),end='  ')
            c.close()
        print()
    print('bad',bad);print(seen)

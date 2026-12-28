from playwright.sync_api import sync_playwright
bad=0
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in ['ru','en','de','it','hi','zh']:
        for w,h in ((320,640),(390,844),(1280,860)):
            c=b.new_context(viewport={'width':w,'height':h},locale=l,reduced_motion='reduce');g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
            g.goto('http://127.0.0.1:8123/#');g.evaluate(f"localStorage.setItem('caissa-1',JSON.stringify({{lang:'{l}',rl:{{india:1,shatranj:1,europe:1,china:1}}}}))")
            for k in ['','c-spain','c-romantic','campaigns','alfonso','cl-ms18','profile','history','d-kant','masters']:
                g.goto('http://127.0.0.1:8123/#'+k);g.reload();g.wait_for_timeout(700)
                r=g.evaluate("""()=>{const W=innerWidth,o=[];document.querySelectorAll('#view *, .owl, .site-head *').forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&q.right>W+1&&!e.closest('.subs,.board,.arr,.strip,.cm-row,.pcs,.hero-b')&&getComputedStyle(e).position!=='absolute')o.push(e.tagName+'.'+e.className+' '+Math.round(q.right))});return [document.documentElement.scrollWidth,o.slice(0,4)]}""")
                if r[0]>w or r[1]:bad+=1;print(l,w,k or 'home',r)
                if k=='d-schopenhauer':
                    g.evaluate('Owl.show()');g.wait_for_timeout(500);g.evaluate("Owl.ask(Owl.T().chips.les[0])");g.wait_for_timeout(500);q=g.evaluate("""()=>{const e=document.querySelector('.owl-w').getBoundingClientRect(),i=[...document.querySelectorAll('.owl-w *')].filter(x=>x.getBoundingClientRect().right>e.right+1&&!x.closest('.ow-c')).length;return [Math.round(e.left),Math.round(e.right),Math.round(e.top),Math.round(e.bottom),i,document.querySelector('.ow-l').innerText.slice(0,60).replace(/\\n/g,' ')]}""")
                    if q[0]<0 or q[1]>w or q[2]<0 or q[3]>h+1 or q[4]:bad+=1;print(l,w,'окно совы',q)
                    if w==390:g.screenshot(path=f'/tmp/lay-{l}.png')
            if E:bad+=1;print(l,w,E[:3])
            c.close()
        print(l,'готово',flush=True)
    b.close()
print('замечаний',bad)

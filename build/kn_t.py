import sys
from playwright.sync_api import sync_playwright
L=sys.argv[1:] or ['ru']
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for l in L:
        for w,h in((1280,860),(390,800)):
            c=b.new_context(locale=l,viewport={'width':w,'height':h});g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
            g.add_init_script("window.KNOCK=.005;if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify({lang:'%s'})"%l)
            for k in('','d-napoleon','tasks'):
                g.goto('http://127.0.0.1:8123/#'+k);g.reload();g.evaluate("S.set.kn=S.set.kn&&{...S.set.kn,n:Math.min(1,S.set.kn.n),d:new Date().toDateString()};save()")
                g.wait_for_timeout(300);ok=True
                try:g.wait_for_selector('.owl-p,.owl.new',timeout=6000)
                except Exception:ok=False
                g.wait_for_timeout(500);o=g.evaluate("(()=>{const d=document.querySelector('.owl-p');const r=d&&d.getBoundingClientRect();return [d&&d.innerText.replace(/\\n+/g,' | '),d&&d.className,r&&[r.left,r.top,r.right,r.bottom].map(Math.round),!!document.querySelector('.new'),document.documentElement.scrollWidth-innerWidth]})()")
                print(l,w,k or 'home',ok,o)
                if l=='ru' and ok:g.screenshot(path=f'/tmp/shots/kn-{w}-{k or "home"}.png')
                if k=='tasks' and o[0]:
                    g.click('.op-m');g.wait_for_timeout(1200);print('   ',g.evaluate("[document.querySelector('.ow-l').innerText.slice(0,260),!!document.querySelector('.new')]"))
                    if l=='ru':g.screenshot(path=f'/tmp/shots/kn-{w}-open.png')
                if k=='music' and o[0]:g.click('.op-x');g.wait_for_timeout(200);print('   x',g.evaluate("[!!document.querySelector('.owl-p'),!!document.querySelector('.new'),JSON.stringify(S.set.kn)]"))
            print('   ошибки',E);c.close()
    b.close()

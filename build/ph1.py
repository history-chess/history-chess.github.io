import sys
from playwright.sync_api import sync_playwright
L=sys.argv[1:] or ['ru']
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in L:
        c=b.new_context(viewport={'width':390,'height':844},locale=l,device_scale_factor=2);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
        g.goto('http://127.0.0.1:8123/#');g.evaluate(f"localStorage.setItem('caissa-1',JSON.stringify({{...JSON.parse(localStorage['caissa-1']||'{{}}'),lang:'{l}',rl:{{india:1,shatranj:1,europe:1,china:1}}}}))");
        for k in ['phil','d-plato','c-phil','campaigns','']:
            g.goto('http://127.0.0.1:8123/#'+k);g.reload();g.wait_for_timeout(1500);g.screenshot(path=f'/tmp/ph-{l}-{k or "home"}.png',full_page=k!='');print(l,k,g.title(),'|',g.evaluate("document.documentElement.scrollWidth"))
        g.goto('http://127.0.0.1:8123/#d-nietzsche');g.reload();g.wait_for_timeout(1500)
        for i in range(9):g.click('#x-talk');g.wait_for_timeout(120);print('  ',g.inner_text('#d-say').replace('\n',' — ')[:150])
        print(l,E[:5]);c.close()
    b.close()

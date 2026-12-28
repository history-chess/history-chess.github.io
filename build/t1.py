from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='ru').new_page();g.on('pageerror',lambda e:print('ERR',repr(e.message)[:300],(e.stack or '')[:500]))
    g.goto(U+'/ru/play/');g.wait_for_timeout(1500);print(g.evaluate("(async()=>{const c=new Chess();c.move('e4');const r=await Engine.search(line(START,c),{go:'depth 8',tag:'t'});return r.best})()"))
    g.evaluate("location.hash='theme-e'");g.wait_for_timeout(1500);print(g.url)
    g.goto(U+'/ru/net/');g.wait_for_timeout(500)

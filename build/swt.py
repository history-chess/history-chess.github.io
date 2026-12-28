from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport={'width':390,'height':844},locale='ru');c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
    c.route('**cloudflareinsights**',lambda r:r.abort());g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type=='error' and E.append(m.text[:160]))
    g.goto(U+'/ru/',wait_until='load');g.wait_for_timeout(9000)
    print('кэш после первой страницы',g.evaluate("(async()=>{const o={};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).length;return o})()"))
    g.goto(U+'/ru/philosophers/plato/',wait_until='load');g.wait_for_timeout(5000)
    t=g.evaluate("performance.getEntriesByType('resource').filter(r=>r.transferSize>0&&r.name.includes(location.host)).map(r=>r.name.split('/').pop().slice(0,30))");print('взято из сети на второй странице',t)
    c.set_offline(True);g.reload(wait_until='load');g.wait_for_timeout(2500);print('без сети: ',g.title(),'|',g.inner_text('#d-say')[:60].replace('\n',' '))
    r=g.evaluate("(async()=>{const x=await Engine.search(START,{go:'depth 8'});return x.best})()");print('движок без сети:',r)
    g.goto(U+'/ru/history/');g.wait_for_timeout(2500);print('страница, где не были:',g.title(),'|',g.evaluate("document.querySelector('h1').innerText"))
    g.goto(U+'/ru/');g.wait_for_timeout(1500);print('главная:',g.evaluate("document.querySelector('h1').innerText"));print([e for e in E if 'ERR_INTERNET' not in e][:5]);b.close()

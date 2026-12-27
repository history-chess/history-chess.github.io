from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131';O='/tmp/fl/'
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    c=b.new_context(viewport={'width':1280,'height':860},locale='ru');c.route('**cloudflareinsights**',lambda r:r.abort());c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})");g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]));g.on('response',lambda r:r.status>=400 and E.append(f'{r.status} {r.url}'))
    g.goto(U+'/ru/');g.wait_for_timeout(1500);print('до нажатия',g.evaluate("[Music.playing||false,Music.want()]"))
    g.click('.cm >> nth=0');g.wait_for_timeout(2500);print(g.url,g.evaluate("[Music.playing,Music.set,Music.id,Music.el.currentTime>0,!!$('.mu-t')]"));g.screenshot(path=O+'p1.png')
    g.click('.mu-t button');g.wait_for_timeout(900);print('выключил',g.evaluate("[Music.playing,S.set.mus]"));g.reload();g.wait_for_timeout(1200);g.click('.cm-go .btn-gold');g.wait_for_timeout(1500);print('после перезагрузки молчит',g.url,g.evaluate("Music.playing||false"))
    g.go_back();g.wait_for_timeout(900);print('назад',g.url,g.title())
    g.goto(U+'/ru/games/bird-morphy-1858/');g.wait_for_timeout(1500);print(g.title(),g.evaluate("[$('.ref').innerText.length,$('#x-cnt').innerText]"))
    g.goto(U+'/de/campaigns/golden-age/') if False else None
    print(g.evaluate("$('#foot-m').innerText"));print(E);b.close()

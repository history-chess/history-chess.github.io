from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8131'
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(locale='de',viewport={'width':393,'height':800},has_touch=True);c.route('**cloudflareinsights**',lambda r:r.abort());g=c.new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto(U+'/de/');g.wait_for_timeout(1500)
    g.evaluate("$('.hero .bd').scrollIntoView({block:'center'})");g.wait_for_timeout(400)
    f=lambda s:g.evaluate("s=>{const r=$('.hero .bd').getBoundingClientRect(),c=s.charCodeAt(0)-97,y=8-+s[1];return [r.left+(c+.5)*r.width/8,r.top+(y+.5)*r.height/8]}",s)
    a=f('d2');z=f('d4');g.touchscreen.tap(*a);g.wait_for_timeout(200);g.touchscreen.tap(*z);g.wait_for_timeout(3000);print(g.url,g.evaluate("[$('h1').innerText,S.du.g.napoleon.mv]"))
    st=lambda:g.evaluate("CAMPS.map(c=>c.id+':'+(Camp.open(c)?c.rows.map((_,i)=>+Camp.row(c,i)).join(''):'-')).join(' ')")
    print(st())
    g.evaluate("S.ex['l-india']=1;save()");print(st())
    g.evaluate("S.cp.d['cl-ind1']=2;S.du.n.harsha=2;S.cp.d['cl-ind2']=1;save()");print(st())
    g.evaluate("S.du.w.akbar=1;save()");print(st())
    g.goto(U+'/de/campaigns/ancient-india/');g.wait_for_timeout(1200);print(g.evaluate("[$('.cm-go').innerText,$('.cm-end')?.innerText,$$('.nd.lock').length]"))
    g.goto(U+'/de/games/the-evergreen-game/');g.wait_for_timeout(1200);print(g.evaluate("$('[data-t][aria-pressed=true]').innerText"))
    g.goto(U+'/de/campaigns/romantic-chess/');g.wait_for_timeout(900);g.evaluate("nav.go('g-evergreen')");g.wait_for_timeout(900);print(g.evaluate("[$('[data-t][aria-pressed=true]').innerText,$('#x-msg').innerText]"))
    g.evaluate("Era.b.onMove('d3','f5')");g.wait_for_timeout(1800);print(g.evaluate("$('#x-msg').innerText"))

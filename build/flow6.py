from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/';O='/tmp/fl/'
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    c=b.new_context(viewport={'width':1280,'height':860},locale='ru');c.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({lang:'ru',rl:{india:1,china:1,europe:1,shatranj:1}})");g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]))
    g.goto(U);g.wait_for_timeout(900)
    g.evaluate("S.cp.at='enlight';S.du.g.napoleon={md:0,me:'w',mv:['e2e4','e7e5','d1h5','b8c6','f1c4','g8f6'],help:0};location.hash='d-napoleon'");g.wait_for_timeout(1800)
    g.evaluate("$('.board',view).bd.go('h5','f7')");g.wait_for_timeout(1700);g.screenshot(path=O+'nap.png');print(g.evaluate("[$('.vt b').textContent,$('#x-msg').innerText,!!$('.btn.tick')]"));u=g.url;g.wait_for_timeout(12000);print(u,'->',g.url)
    g.evaluate("S.cp.at='china';location.hash='cl-chi2'");g.wait_for_timeout(1500)
    M=g.evaluate("OLDP['cl-chi2'].s.split(' ')")
    for i in range(0,len(M),2):g.evaluate("u=>$('.board',view).bd.go(u.slice(0,2),u.slice(2,4))",M[i]);g.wait_for_timeout(1900 if i<len(M)-1 else 1500)
    g.screenshot(path=O+'chi.png')
    g.evaluate("location.hash='u-old'");g.wait_for_timeout(2500);print('подробнее на старых матах',g.evaluate("[$$('#ref').length,($('#ref')||{innerText:''}).innerText.length]"))
    print(E);b.close()

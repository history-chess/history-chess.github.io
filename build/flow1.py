import sys,time
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
O='/tmp/fl/';import os;os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def pg(w=1280,h=860,lang='ru',touch=False):
        c=b.new_context(viewport={'width':w,'height':h},locale=lang,has_touch=touch);c.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({lang:'%s',cp:{d:{},at:'golden'}})"%lang);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]));return g
    g=pg();g.goto(U);g.wait_for_timeout(1500);g.screenshot(path=O+'home.png')
    g.evaluate("S.cp.at='golden';location.hash='g-torre'");g.wait_for_timeout(250);g.screenshot(path=O+'tr.png');g.wait_for_timeout(900);g.screenshot(path=O+'torre.png')
    def mv(g,u):g.evaluate("u=>{const b=$('.board',view).bd;b.go(u.slice(0,2),u.slice(2,4))}",u)
    import json
    mvs=g.evaluate("(()=>{const G=GAMES.find(g=>g.id==='g-torre'),c=new Chess();return G.m.split(' ').map(m=>c.move(m).lan)})()")
    for i in range(34,46,2):
        if i==44:g.wait_for_timeout(100)
        mv(g,mvs[i]);
        if i==34:g.wait_for_timeout(230);g.screenshot(path=O+'spark.png')
        g.wait_for_timeout(2300 if i<44 else 900)
    g.screenshot(path=O+'win.png');g.wait_for_timeout(700);g.screenshot(path=O+'win2.png');g.wait_for_timeout(2200);g.screenshot(path=O+'after.png');u=g.url
    for _ in range(20):
        g.wait_for_timeout(1000)
        if g.url!=u:break
    print('автопереход:',u,'->',g.url,_+4,'с');g.wait_for_timeout(1200)
    g.evaluate("S.cp.at='baghdad';location.hash='cl-shat1'");g.wait_for_timeout(900);g.screenshot(path=O+'rules.png')
    m=pg(390,844,'ru',True);m.goto(U+'#cl-chi2');m.wait_for_timeout(1500);m.screenshot(path=O+'m-rules.png');m.click('.ru-go .btn');m.wait_for_timeout(700);m.screenshot(path=O+'m-chi.png',full_page=True)
    m.evaluate("location.hash='campaigns'");m.wait_for_timeout(1300);m.screenshot(path=O+'m-camp.png')
    m.evaluate("S.set.mus=true;location.hash='c-golden'");m.wait_for_timeout(900);m.click('#mus-btn');m.wait_for_timeout(300);m.click('#mus-p .mu-r');m.wait_for_timeout(1500);m.screenshot(path=O+'m-mus.png')
    print('музыка',m.evaluate("[Music.playing,Music.id,Music.el&&Music.el.currentTime,Music.ctx&&Music.ctx.state,Music.set]"))
    print(E);b.close()

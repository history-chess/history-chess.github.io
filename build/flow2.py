from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/';O='/tmp/fl/'
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,locale='ru');c.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({lang:'ru',rl:{china:1},cp:{d:{},at:'machines'}})");g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]))
    g.goto(U);g.wait_for_timeout(1000);f=[]
    for i in range(3):f.append(g.evaluate("$('#h-foe b').textContent"));g.wait_for_timeout(5300)
    print('смена соперников',f)
    g.evaluate("S.set.mus=true;location.hash='c-golden'");g.wait_for_timeout(900);g.click('#mus-btn');g.wait_for_timeout(200);g.click('#mus-p .mu-r');g.wait_for_timeout(1200);g.screenshot(path=O+'m1.png')
    g.keyboard.press('Escape');g.evaluate("location.hash='g-fritz'");g.wait_for_timeout(900);print('сменилась музыка',g.evaluate("[Music.set,Music.id]"))
    g.click('[data-t="0"]');g.click('#g-a');g.wait_for_timeout(9000);g.screenshot(path=O+'m2.png');print('партия идёт сама',g.evaluate("$('#x-cnt').textContent"))
    g.click('[data-t="2"]');mv=g.evaluate("(()=>{const G=GAMES.find(g=>g.id==='g-fritz'),c=new Chess();return G.m.split(' ').map(m=>c.move(m).lan)})()")
    for i in (64,66,68):g.evaluate("u=>{const b=$('.board',view).bd;b.go(u.slice(0,2),u.slice(2,4))}",mv[i]);g.wait_for_timeout(2300 if i<68 else 1300)
    g.screenshot(path=O+'m3.png');g.wait_for_timeout(2500);g.screenshot(path=O+'m4.png')
    g.evaluate("location.hash='g-alphazero'");g.wait_for_timeout(700);g.evaluate("location.hash='c-machines'");g.wait_for_timeout(1000);g.screenshot(path=O+'m5.png')
    print(E);b.close()

import sys,time
from playwright.sync_api import sync_playwright
L=sys.argv[1:] or ['ru']
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for l in L:
        for w,h in((1280,860),(390,800),(320,640)):
            c=b.new_context(locale=l,viewport={'width':w,'height':h},device_scale_factor=1);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
            g.add_init_script("localStorage['caissa-1']=JSON.stringify({lang:'%s'})"%l)
            g.goto('http://127.0.0.1:8123/#music');g.wait_for_selector('.mp-b');g.wait_for_timeout(600)
            o=g.evaluate("[document.documentElement.scrollWidth,innerWidth,document.querySelectorAll('.mp-b').length,[...document.querySelectorAll('.mp-b')].filter(e=>e.scrollWidth>e.clientWidth+1).length,document.title,document.querySelector('.ref')?.innerText.slice(0,80)]")
            print(l,w,o,E)
            if l in('ru','hi','zh') and w!=320:g.screenshot(path=f'/tmp/shots/mus-{l}-{w}.png',full_page=False)
            if l=='ru' and w==1280:
                g.click('[data-m=marseillaise]');g.wait_for_timeout(1500);print(g.evaluate("[Music.playing,Music.id,Music.set,S.set.era,document.querySelector('[data-m=marseillaise]').getAttribute('aria-pressed')]"))
                g.evaluate("document.querySelector('#mp-napoleon').scrollIntoView()");g.click('#mus-btn');g.wait_for_timeout(300);g.screenshot(path='/tmp/shots/mus-panel.png')
                g.evaluate("location.hash='d-caesar'");g.wait_for_timeout(1200);print(g.evaluate("[Music.set,Music.id]"))
                g.click('#mus-btn');g.select_option('.mus-p .mu-e select','');g.wait_for_timeout(700);print(g.evaluate("[Music.set,Music.id,Music.playing]"))
                for k in('d-napoleon','d-plato','d-akbar','c-china','c-phil','d-nietzsche','d-tal','','g-legal','d-turk'):
                    g.evaluate("k=>{location.hash=k}",k);g.wait_for_timeout(900);print(k,g.evaluate("[Music.set,Music.id]"))
            c.close()
    b.close()

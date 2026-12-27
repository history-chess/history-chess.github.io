from playwright.sync_api import sync_playwright
from PIL import Image
U='http://127.0.0.1:8123/';O='/tmp/fl/'
with sync_playwright() as p:
    b=p.chromium.launch();E=[];I=[];bad=0
    for l in ['ru','en','de','it','hi','zh']:
        for w,h in [(390,844),(844,390),(1280,860),(320,640)]:
            c=b.new_context(viewport={'width':w,'height':h},locale=l,reduced_motion='reduce');c.add_init_script(f"localStorage['caissa-1']=JSON.stringify({{lang:'{l}'}})");g=c.new_page();g.on('pageerror',lambda e:E.append(l+str(e)[:200]))
            g.goto(U+'#campaigns');g.wait_for_timeout(700)
            for v in ['c','india','shatranj','europe','china']:
                g.evaluate("v=>{$$('.ru-w').forEach(d=>d.remove());Rules.show(v)}",v);g.wait_for_timeout(120)
                r=g.evaluate("(()=>{const d=$('.ru-w'),q=d.getBoundingClientRect();return [d.scrollWidth-d.clientWidth,q.left<0||q.right>innerWidth||q.top<0||q.bottom>innerHeight,[...d.querySelectorAll('.ru-m li')].filter(e=>e.scrollWidth>e.clientWidth+1).length,$('.btn',d).getBoundingClientRect().bottom>innerHeight]})()")
                if any(r):bad+=1;print(l,w,v,r)
                if w==390 and v=='c' and l in('hi','zh'):g.screenshot(path=O+f'r-{l}.png');I.append(O+f'r-{l}.png')
                if w==844 and v=='china' and l=='de':g.screenshot(path=O+'r-l.png')
            g.evaluate("$$('.ru-w').forEach(d=>d.remove())")
            g.click('#mus-btn');g.click('#mus-p summary');g.wait_for_timeout(80);r=g.evaluate("(()=>{const q=$('#mus-p').getBoundingClientRect();return [q.left<0||q.right>innerWidth+1,q.bottom>innerHeight+1,$('#mus-p').scrollWidth-$('#mus-p').clientWidth]})()")
            if any(r):bad+=1;print('муз',l,w,r)
            if w==390 and l=='de':g.screenshot(path=O+'r-de.png');I.append(O+'r-de.png')
            if w==1280 and l=='ru':
                g.keyboard.press('Escape');g.evaluate("S.cp.d={'g-zukertort':3,'mg-steinitz':2};location.hash='c-golden'");g.wait_for_timeout(700);g.screenshot(path=O+'gold.png',full_page=True)
            c.close()
    print('плохих',bad,E);b.close()
    W=Image.new('RGB',(4*400,1200),'white')
    for i,f in enumerate(I):W.paste(Image.open(f).convert('RGB'),(i*400,0))
    im=Image.open(O+'gold.png').convert('RGB');im=im.crop((0,0,1280,2300)).resize((390,701));W.paste(im,(1200,0));W.save(O+'r.png')

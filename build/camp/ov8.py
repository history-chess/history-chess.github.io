from playwright.sync_api import sync_playwright
J="""()=>{const o=[],W=innerWidth;if(document.documentElement.scrollWidth>W+1)o.push('page '+document.documentElement.scrollWidth);
const n=$('.nav');if(n.scrollWidth>n.clientWidth+2)o.push('nav '+n.scrollWidth+'/'+n.clientWidth);const hb=$('.head-in').getBoundingClientRect(),L=[...$$('.head-in > *')].map(e=>e.getBoundingClientRect());L.forEach((a,i)=>L.slice(i+1).forEach(b=>{if(a.width&&b.width&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)o.push('head overlap')}));
$$('.nd,.cm,.foe,.hero-t,.stars,.nd b,.cm b').forEach(e=>{if(e.scrollWidth>e.clientWidth+2&&e.offsetWidth)o.push('clip '+e.className+' '+e.textContent.slice(0,20))});return [...new Set(o)].slice(0,4)}"""
with sync_playwright() as p:
    b=p.chromium.launch();n=bad=0
    for l in ['ru','en','de','it','hi','zh']:
        g=b.new_context(reduced_motion='reduce',locale=l).new_page();g.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({rl:{india:1,shatranj:1,europe:1,china:1}})");g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(900)
        for k in ['','campaigns','c-baghdad','c-renaissance','c-golden','c-machines','cl-wheel','cl-chi2','g-lopez','r-kasparov','d-harsha','duels']:
            g.evaluate("k=>{history.replaceState(null,'',k?'#'+k:location.pathname);nav.here=null;route()}",k);g.wait_for_timeout(200)
            for w in [320,360,393,430,560,768,820,960,1024,1280]:
                g.set_viewport_size({'width':w,'height':800});r=g.evaluate(J);n+=1
                if r:
                    bad+=1
                    if bad<30:print(l,k or 'HOME',w,r)
    print(n,'плохих',bad)

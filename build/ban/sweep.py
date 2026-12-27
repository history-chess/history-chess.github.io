# Баннеры на всех видах страниц и ширинах: обрезка, наложение, число на странице
from playwright.sync_api import sync_playwright
J="""()=>{const o=[];const A=$$('[data-ad]').filter(e=>!e.hidden&&e.offsetWidth);if(A.length>1)o.push('count '+A.length);
 for(const a of $$('.ne')){const R=a.getBoundingClientRect();if(!R.width)continue;const P=[...a.querySelectorAll('b,.ne-s,.ne-b')].filter(e=>e.offsetWidth).map(e=>{const g=document.createRange();g.selectNodeContents(e);return[e,g.getBoundingClientRect()]});
  P.forEach(([e,r],i)=>{if(r.left<R.left+1||r.right>R.right-1||r.top<R.top||r.bottom>R.bottom)o.push('cut '+e.className+e.tagName+' '+a.className);P.slice(i+1).forEach(([f,q])=>{if(r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-3&&q.top<r.bottom-3)o.push('overlap '+a.className)})})}return o}"""
with sync_playwright() as p:
    b=p.chromium.launch();bad=n=0
    for l in ['ru','en','de','it','hi','zh']:
        g=b.new_context(locale=l).new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(900)
        for k in ['','trainer','tasks','exercises','l-rook','m-q','v-coord','ob-italian','mid-iqp','d-tal','d-caesar','duels','masters','special','u-drop','history','hi-map','era-india','old-china','g-opera','openings','kpk']:
            g.evaluate("k=>{history.replaceState(null,'','#'+k);nav.here=null;route()}",k);g.wait_for_timeout(120)
            for w in [320,360,393,480,640,768,820,900,1024,1100,1280,1440]:
                g.set_viewport_size({'width':w,'height':800});r=g.evaluate(J);n+=1
                if r:bad+=1;print(l,k or 'HOME',w,r[:3]) if bad<25 else 0
    print('проверено',n,'плохих',bad)

from playwright.sync_api import sync_playwright
B='http://localhost:8123/index.html#'
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for l in ('ru','en','de','it','hi','zh'):
        for w,h in((320,640),(350,700),(375,812),(414,896),(600,900),(820,1100),(850,700),(1024,768),(1280,680),(844,390),(667,375)):
            c=b.new_context(viewport=dict(width=w,height=h),locale=l);g=c.new_page();g.goto(B);g.evaluate(f"localStorage['caissa-1']=JSON.stringify({{lang:'{l}'}})");g.goto(B+'trainer');g.reload();g.wait_for_selector('.took',state='attached');g.wait_for_timeout(150)
            r=g.evaluate("""async()=>{const o=[];const I=[...document.querySelectorAll('.nav>a,.nv-b')].map(e=>e.getBoundingClientRect());for(let i=1;i<I.length;i++)if(I[i].left<I[i-1].right+3)o.push('тесно '+i);if(I.at(-1).right>innerWidth-6||I[0].left<4)o.push('край '+Math.round(I.at(-1).right));if(new Set(I.map(x=>Math.round(x.top/8))).size>1)o.push('строки');
              if(document.documentElement.scrollWidth>innerWidth)o.push('ширина '+document.documentElement.scrollWidth);const H=document.querySelector('.site-head').getBoundingClientRect().height;document.querySelector('#nv-b').click();await new Promise(r=>setTimeout(r,60));const L=document.querySelector('#nv-l').getBoundingClientRect();if(L.left<0||L.right>innerWidth||L.bottom>innerHeight+1)o.push('список '+[L.left,L.right,L.bottom].map(Math.round));if(document.documentElement.scrollWidth>innerWidth)o.push('ширина2');document.querySelector('#nv-b').click();
              const bd=document.querySelector('.bd').getBoundingClientRect(),t=document.querySelector('.took.dn').getBoundingClientRect();return [o.join('; '),Math.round(H),parseFloat(getComputedStyle(document.querySelector('.nv-b')).fontSize),Math.round(bd.width),Math.round(t.bottom)]}""")
            if r[0] or (w in(1280,844) ):print(l,w,h,r)
            bad+=bool(r[0]);c.close()
    print('плохо',bad);b.close()

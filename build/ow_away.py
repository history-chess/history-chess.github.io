from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in ((390,844),(600,900),(1280,860)):
        c=b.new_context(viewport={'width':w,'height':h},locale='ru');g=c.new_page();g.goto('http://127.0.0.1:8123/#');g.wait_for_timeout(2600);o=[]
        for y in (0,40,80,300,700,701,702,1500,300,0,1):
            g.evaluate(f"scrollTo(0,{y})");g.wait_for_timeout(180)
            o.append(g.evaluate("""()=>{const o=Owl.b,r={l:o.offsetLeft,t:o.offsetTop,w:o.offsetWidth},hit=[...document.querySelectorAll('.board:not(.mini)')].some(x=>{const q=x.getBoundingClientRect();return q.bottom>r.t&&q.top<r.t+r.w&&q.right>r.l&&q.left<r.l+r.w});return hit===o.classList.contains('away')}"""))
        print(w,o);c.close()
    b.close()

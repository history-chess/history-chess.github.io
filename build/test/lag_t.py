# Отклик на касание: телефон со средним процессором (в 4 раза медленнее) и связью 4G. python3 lag_t.py http://127.0.0.1:8131 [ещё адрес …]
import sys,time,statistics as st
from playwright.sync_api import sync_playwright
W="""()=>{window.EV=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>EV.push([e.name,Math.round(e.startTime),Math.round(e.duration),Math.round(e.processingStart-e.startTime),Math.round(e.processingEnd-e.processingStart)]))).observe({type:'event',durationThreshold:16,buffered:true});
window.LT=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>LT.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true});
window.until=(f,ms=12000)=>new Promise(r=>{const t=window.TAP||performance.now(),g=()=>{let x;try{x=eval(f)}catch(e){}if(x)requestAnimationFrame(()=>r(Math.round(performance.now()-t)));else performance.now()-t>ms?r(-1):requestAnimationFrame(g)};g()});
addEventListener('touchstart',()=>{window.TAP=performance.now();window.R0=performance.getEntriesByType('resource').length},{capture:true,passive:true})}"""
def run(B,cpu=4,lat=70,mbit=12):
    R={}
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--no-proxy-server'])
        for k in range(3):
            c=b.new_context(locale='ru',viewport=dict(width=390,height=844),device_scale_factor=3,is_mobile=True,has_touch=True);g=c.new_page();g.route(lambda x:not x.startswith(B),lambda r:r.abort());g.add_init_script('('+W+')()')
            s=c.new_cdp_session(g);s.send('Network.enable');s.send('Network.emulateNetworkConditions',dict(offline=False,latency=lat,downloadThroughput=mbit*125000,uploadThroughput=400000));s.send('Emulation.setCPUThrottlingRate',dict(rate=cpu))
            def add(n,v):R.setdefault(n,[]).append(v)
            def tap(sel,wait,name,pre=400):
                g.wait_for_timeout(pre);e=g.locator(sel).first;e.scroll_into_view_if_needed();g.wait_for_timeout(250);q=e.bounding_box();g.touchscreen.tap(q['x']+q['width']/2,q['y']+q['height']/2);v=g.evaluate(f"until({wait!r})");add(name,v)
                g.wait_for_timeout(700);E=g.evaluate("EV.splice(0).filter(e=>/click|pointerup|touchend|pointerdown/.test(e[0])).map(e=>e[2])");add(name+' · событие',max(E or [0]))
            def sq(x,wait,name):
                q=g.evaluate("s=>{const e=$('.play .bd.board,.play .board'),r=e.getBoundingClientRect(),[x,y]=e.bd.xy(s);return [r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8]}",x);g.touchscreen.tap(*q);add(name,g.evaluate(f"until({wait!r})"))
            g.goto(B+'/ru/');g.wait_for_timeout(4500)
            tap('#nv-b,.nav button',"[...document.querySelectorAll('.nav button')].some(e=>e.getAttribute('aria-expanded')==='true')",'меню «Тренировка»')
            g.evaluate("document.body.click()");g.wait_for_timeout(200)
            if g.locator('#h-foes [data-f=caesar]').count():
                tap('#h-foes [data-f=caesar]',"$('#h-foe b').textContent.includes('Цезарь')",'портрет: имя')
                if g.evaluate("!!$('.hero .gilt').dataset.set"):
                    tap('#h-foes [data-f=plato]',"$('.hero .gilt').dataset.set==='greece'",'портрет: доска')
                    tap('#h-foes [data-f=nietzsche]',"$('.hero .gilt').dataset.set==='vienna'",'портрет: доска')
            P="$('.play .bd .pc')&&!$('.hero')"
            IM="$('.play .bd .pc')&&!$('.hero')&&(()=>{const u=[...new Set([...document.querySelectorAll('.play .bd .pc')].map(e=>getComputedStyle(e).backgroundImage.slice(5,-2)))];window.IMS=window.IMS||{};return u.length>9&&u.every(x=>{const i=IMS[x]||(IMS[x]=Object.assign(new Image(),{src:x}));return i.complete})})()"
            tap('#h-go',P,'дуэль: доска появилась');g.wait_for_timeout(1500)
            g.goto(B+'/ru/figures/');g.wait_for_timeout(2500);g.evaluate("window.IMS={}")
            tap('a[href$="/figures/napoleon/"]',IM,'дуэль: видны фигуры');g.wait_for_timeout(1500)
            g.evaluate("EV.length=0")
            sq('e2',"$('.play .bd .sel')",'ход: фигура выбрана');g.wait_for_timeout(700);add('первое касание доски · событие',max(g.evaluate("EV.splice(0).map(e=>e[2])") or [0]))
            sq('e4',"$('.play .bd.board,.play .board').bd.pos.e4==='wp'||$('.play .bd .last')",'ход: фигура встала');add('ход · ответ соперника',g.evaluate("until(\"Object.keys(($('.play .bd.board')||$('.play .board')).bd.pos).filter(k=>'56'.includes(k[1])).length>0\")"))
            g.wait_for_timeout(700);add('ход · событие',max(g.evaluate("EV.splice(0).map(e=>e[2])") or [0]))
            # когда доска начинает слушаться после перехода: касаемся её каждые 40 мс
            for _ in range(2):
                g.goto(B+'/ru/figures/');g.wait_for_timeout(2500);q=g.locator('a[href$="/figures/napoleon/"]').first;q.scroll_into_view_if_needed();g.wait_for_timeout(300);q=q.bounding_box();g.touchscreen.tap(q['x']+q['width']/2,q['y']+q['height']/2);t0=time.time()
                g.evaluate("window.T0=TAP;addEventListener('pointerdown',e=>{if(!window.OK1&&e.target.closest&&e.target.closest('.play .board'))window.OK1=performance.now()-T0},true)")
                while time.time()-t0<4 and not g.evaluate("window.OK1||0"):
                    q=g.evaluate("()=>{const e=$('.play .bd');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.94]}")
                    if q:g.touchscreen.tap(*q)
                    g.wait_for_timeout(40)
                add('дуэль: доска слушается',g.evaluate("Math.round(window.OK1||-1)"))
                add('дуэль: движение кончилось',g.evaluate("until(\"!document.getAnimations().some(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations<9)\")"))
            tap('.nav a[href$="/history/"]',"location.pathname.endsWith('/history/')&&!document.getAnimations().some(a=>a.playState==='running'&&a.effect.getComputedTiming().iterations<9)",'раздел «История»: всё на месте')
            tap('.nav a[href$="/campaigns/"]',"location.pathname.endsWith('/campaigns/')&&$('h1')&&$('.cm')",'раздел «Кампании»')
            tap('a.cm[href$="/ancient-india/"],.cm a[href$="/ancient-india/"],a[href$="/ancient-india/"]',"location.pathname.endsWith('/ancient-india/')&&$('.nd,h1')",'кампания открылась')
            tap('.nav a[href$="/history/"]',"location.pathname.endsWith('/history/')&&$('h1')",'раздел «История»')
            tap('.nav a[href$="/players/"]',"location.pathname.endsWith('/players/')&&$('h1')",'раздел «Дуэли»')
            g.goto(B+'/ru/puzzles/');g.wait_for_timeout(3500);c.close()
        b.close()
    return R
A=sys.argv[1:] or ['http://127.0.0.1:8131'];O=[run(a) for a in A]
K=[k for o in O for k in o];K=list(dict.fromkeys(K))
for k in K:print(k.ljust(38),' | '.join(('%6d мс'%st.median(o[k]) if k in o else '      — ').ljust(12) for o in O))

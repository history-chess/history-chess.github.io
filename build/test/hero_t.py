# Главная: при смене соперника фигуры стоят на своих полях в каждом кадре, меняется только прозрачность; доска не сдвигается
from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for m in(True,False):
        c=b.new_context(locale='ru',color_scheme='dark',viewport={'width':390,'height':844} if m else {'width':1280,'height':900},device_scale_factor=2 if m else 1,is_mobile=m,has_touch=m);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(2500);g.evaluate("$('.hero-b').scrollIntoView({block:'center'})");g.wait_for_timeout(500)
        for f in('plato','caesar','nietzsche','teresa','tolstoy','kant','napoleon'):
            r=g.evaluate("""f=>new Promise(ok=>{const P=()=>{const a=$('.hero .gilt').getBoundingClientRect();return $$('.hero .board').map(b=>[...b.querySelectorAll('.pc')].map(e=>{const r=e.getBoundingClientRect();return [r.x-a.x,r.y-a.y,r.width].map(v=>v.toFixed(1)).join()}).sort().join(';'))};
              const a0=$('.hero .gilt').getBoundingClientRect(),w=P()[0];$(`#h-foes [data-f=${f}]`).click();const t0=performance.now();let n=0,off=0,gh=0,mv=0;
              const step=()=>{n++;const a=$('.hero .gilt').getBoundingClientRect();if(Math.abs(a.y-a0.y)>.5||Math.abs(a.height-a0.height)>.5)mv++;const L=P();if(L.length>1)gh++;if(L.some(x=>x!==w))off++;performance.now()-t0<900?requestAnimationFrame(step):ok({кадров:n,сдвиг:off,'доска съехала':mv,'с тающей доской':gh,набор:$('.hero .gilt').dataset.set,'лишнего':$$('.ghost').length})};requestAnimationFrame(step)})""",f)
            print(f,r)
            if r['сдвиг'] or r['доска съехала'] or r['лишнего'] or not r['с тающей доской']:bad+=1
        if m and '--shots' in sys.argv:
            for f in('caesar','kant'):
                g.wait_for_timeout(600);g.evaluate(f"$('#h-foes [data-f={f}]').click()");g.wait_for_function("$('.ghost')");g.evaluate("$('.ghost').getAnimations().forEach(a=>{a.pause();a.currentTime=190})");g.screenshot(path=f'/tmp/gh_{f}.png');g.evaluate("$('.ghost').getAnimations().forEach(a=>a.finish())")
        print(er);bad+=len(er)
    print('замечаний',bad)

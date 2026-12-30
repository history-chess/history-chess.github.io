# Музыка: обычный браузер и «айфон», где страница не может менять громкость. Нужен сайт на 8123: python3 music_t.py
from playwright.sync_api import sync_playwright
LOCK='''(()=>{const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');
Object.defineProperty(HTMLMediaElement.prototype,'volume',{get(){return this._v??1},set(v){this._v=v;setTimeout(()=>{this._v=1},0)},configurable:true})})()'''
SPY='''window.EL=[];const A=window.Audio;window.Audio=function(u){const a=u?new A(u):new A();EL.push(a);return a};window.Audio.prototype=A.prototype;
for(const k of['AudioContext','webkitAudioContext'])if(window[k]){const C=window[k];window[k]=function(){window.AC=(window.AC||0)+1;return new C()}}'''
def st(g):return g.evaluate("()=>({fixed:Sound.fixed,id:Music.id,on:Music.playing,el:Music.el&&{t:+Music.el.currentTime.toFixed(1),p:Music.el.paused,v:+Music.el.volume.toFixed(3),k:Music.el.k,m:Music.el.muted,blob:Music.el.src.startsWith('blob')},play:EL.filter(a=>!a.paused).length,all:EL.length,ac:window.AC||0})")
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    for lock in(False,True):
        c=b.new_context(locale='ru',viewport={'width':402,'height':874},has_touch=True);g=c.new_page();E=[]
        g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
        g.add_init_script(SPY+(LOCK if lock else ''));g.goto('http://127.0.0.1:8123/#music');g.wait_for_timeout(1200);print('---- громкость заперта' if lock else '---- обычный',st(g)['fixed'])
        g.click('.mp-b >> nth=0');g.wait_for_timeout(1500);print('первая',st(g));g.wait_for_timeout(2500);print('через 4 с',st(g))
        g.click('.mp-b >> nth=5');g.wait_for_timeout(700);print('смена',st(g));g.wait_for_timeout(2500);print('после',st(g))
        for i in(7,8,9,3):g.click(f'.mp-b >> nth={i}');g.wait_for_timeout(120)
        g.wait_for_timeout(3500);print('четыре подряд',st(g))
        t0=st(g)['el']['t']
        g.evaluate("()=>{const r=document.querySelector('.mp-top input[type=range]');for(const v of[20,10,5,60]){r.value=v;r.dispatchEvent(new Event('input'))}}");g.wait_for_timeout(1200);print('громкость 60',t0,st(g))
        g.evaluate("()=>{const r=document.querySelector('.mp-top input[type=range]');r.value=0;r.dispatchEvent(new Event('input'))}");g.wait_for_timeout(600);print('громкость 0',st(g))
        g.evaluate("()=>{const r=document.querySelector('.mp-top input[type=range]');r.value=30;r.dispatchEvent(new Event('input'))}");g.wait_for_timeout(600)
        g.evaluate("Music.chime(3)");g.wait_for_timeout(400);print('перебор',st(g),g.evaluate("[Music.bell.paused,Music.bell.duration,Music.bell.volume]"))
        g.evaluate("Music.chime(3)");g.wait_for_timeout(2600);print('после перебора',st(g))
        g.evaluate("Music.el.currentTime=Music.el.duration-1");i=st(g)['id'];g.wait_for_timeout(3500);print('конец мелодии',i,'→',st(g))
        g.evaluate("Music.turn(false)");g.wait_for_timeout(900);print('выключили',st(g));g.evaluate("Music.turn(true)");g.wait_for_timeout(1200);print('включили',st(g))
        g.evaluate("Music.turn(false);Music.turn(true)");g.wait_for_timeout(1200);print('выкл-вкл сразу',st(g))
        g.route('**/music/*.mp3',lambda r:r.abort());g.evaluate("Music.play('canon')");g.wait_for_timeout(1500);print('нет сети',st(g));print('ошибки',[e for e in E if 'ERR_FAILED' not in e][:5])
        c.close()
    # первое нажатие на странице после перезагрузки: музыка вступает сама
    c=b.new_context(locale='ru',viewport={'width':402,'height':874});g=c.new_page();g.add_init_script(SPY+"localStorage.setItem('caissa-1',JSON.stringify({set:{mus:true,vol:30}}))");g.goto('http://127.0.0.1:8123/#trainer');g.wait_for_timeout(900);print('до нажатия',st(g));g.click('h1 >> nth=0');g.wait_for_timeout(1500);print('после',st(g))

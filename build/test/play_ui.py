# Партии с живым соперником в двух браузерах: python3 play_ui.py. Нужны serve.py (8123) и cloud/play/dev.mjs (8788)
import json,random,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8123/index.html';BAD=[];OK=[0]
def is_(n,x,y=True):
    if x==y:OK[0]+=1
    else:BAD.append(n);print('НЕТ',n,repr(x)[:300],'ждали',repr(y)[:200])
def ctx(b,w,h,lang,av,nm=''):
    c=b.new_context(viewport={'width':w,'height':h},locale='ru-RU')
    c.add_init_script("window.PLAY='http://127.0.0.1:8788';try{if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify(%s)}catch(e){}"%json.dumps({'lang':lang,'set':{'coach':True,'bar':True,'nm':nm,'av':av,'kn':{'d':'x','off':9e15}}}))
    p=c.new_page();p.on('pageerror',lambda e:(BAD.append('js'),print('ОШИБКА',lang,e)));return p
MV="""()=>{const o=Online,g=o.g,s=o.s;if(!o.live()||o.turn()!==s.me||g.wait)return null;
 const L=g.C?g.ch.moves({verbose:true}):g.p.legal().map(m=>g.p.mv(m));if(!L.length)return null;
 const cap=L.filter(m=>g.C?m.captured||m.promotion:m.cap),m=(cap.length&&Math.random()<.5?cap:L)[Math.random()*(cap.length&&Math.random()<0?1:(cap.length?cap.length:L.length))|0]||L[0];
 o.move(m.from,m.to,m.promotion);return m.from+m.to+(m.promotion||'')}"""
def host(A,Z,v,c='0',sd='w'):
    A.goto('about:blank');A.goto(B+'#online');A.wait_for_selector('#ol-f');A.wait_for_timeout(250)
    for k,x in (('v',v),('c',c),('sd',sd)):A.click(f'#ol-f label:has(input[name={k}][value="{x}"])')
    A.click('#ol-f .btn-gold');A.wait_for_selector('#ol-u');u=A.url;Z.goto('about:blank');Z.goto(u);Z.wait_for_selector('#ol-j');Z.click('#ol-j');A.wait_for_selector('.ol-p');Z.wait_for_selector('.ol-p');A.wait_for_timeout(200)
def run(A,Z,n):
    k=0;idle=0
    while k<n and idle<200:
        d=False
        for p in (A,Z):
            if p.evaluate(MV):k+=1;d=True;p.wait_for_timeout(15)
        if A.evaluate("Online.s.st")=='over':break
        if d:idle=0
        else:idle+=1;A.wait_for_timeout(15)
    A.wait_for_timeout(200);return k
def same(A,Z,n):
    q="JSON.stringify(Object.entries(Online.b.pos||{}).sort())+Online.g.m";t=0
    while A.evaluate(q)!=Z.evaluate(q) and t<20:A.wait_for_timeout(100);t+=1
    if t:print('   доски сошлись через',t*100,'мс' if t<20 else 'мс: НЕ СОШЛИСЬ')
    is_(n,A.evaluate(q),Z.evaluate(q))
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server'])
    A=ctx(b,1280,860,'ru','lion','Анна');Z=ctx(b,390,844,'en','fox')
    # все правила: случайные ходы
    for v,n in (('c',400),('europe',120),('shatranj',160),('india',160),('china',80)):
        host(A,Z,v,sd=random.choice('wb'));k=run(A,Z,n);same(A,Z,v+' доски');st=A.evaluate("[Online.s.st,JSON.stringify(Online.s.r)]")
        is_(v+' конец и строка',bool(A.inner_text('#t-msg').strip()) and bool(Z.inner_text('#t-msg').strip()));print(v,'ходов',k,st,'|',A.inner_text('#t-msg').replace('\n',' ')[:90],'|',Z.inner_text('#t-msg').replace('\n',' ')[:90])
        if v=='china':A.screenshot(path='/tmp/ol/x1.png');Z.screenshot(path='/tmp/ol/x2.png')
        if v=='europe':A.screenshot(path='/tmp/ol/x3.png')
    is_('счётчики',A.evaluate("S.on&&S.on.n>=0"))
    # обрыв связи: ход сделан без сети и уходит после подключения
    host(A,Z,'c','5+3');run(A,Z,4)
    A.evaluate("Online.c.w.close()");m=A.evaluate(MV);n=len(A.evaluate("Online.g.m").split());A.wait_for_timeout(2500)
    is_('ход дошёл после обрыва',len(Z.evaluate("Online.s.m").split()),n);same(A,Z,'доски после обрыва')
    # обновили страницу, сменили язык
    A.reload();A.wait_for_selector('.ol-p');A.wait_for_timeout(400);same(A,Z,'после обновления');is_('место то же',A.evaluate("Online.s.i"),0)
    A.evaluate("nav.lang('de')");A.wait_for_timeout(900);is_('язык сменился, партия та же',[A.evaluate("S.lang"),A.evaluate("!!Online.live()")],['de',True]);same(A,Z,'после смены языка')
    # сова молчит
    A.evaluate("Owl.show&&Owl.show()");A.wait_for_timeout(300);is_('сова молчит',A.evaluate("Owl.load().then(()=>Owl.board('best'))"),'<p>'+A.evaluate("T.on.owl")+'</p>')
    # вторая вкладка с той же партией
    T2=A.context.new_page();T2.goto(A.url);T2.wait_for_selector('.ol-p');T2.wait_for_timeout(400);is_('вторая вкладка',T2.evaluate("Online.s.i"),0);T2.close();Z.wait_for_timeout(300);is_('первая на связи',Z.evaluate("Online.foe().on"),1)
    # зритель
    V=ctx(b,1000,800,'it','cat');V.goto(A.url);V.wait_for_selector('.ol-p');V.wait_for_timeout(300);is_('зритель',[V.evaluate("Online.live()"),V.inner_text('#ol-a')],[False,'']);V.context.close()
    # случайный соперник
    A.evaluate("nav.lang('ru')");A.goto('about:blank');Z.goto('about:blank')
    for p in (A,Z):p.goto(B+'#online');p.wait_for_selector('#ol-q')
    A.click('#ol-q .btn-gold');A.wait_for_selector('#ol-t');A.wait_for_timeout(300)
    Z.evaluate("Online.lobby()");Z.wait_for_timeout(400);print('очередь:',Z.inner_text('#ol-w'))
    Z.click('#ol-q .btn-gold');A.wait_for_selector('.ol-p');Z.wait_for_selector('.ol-p');A.wait_for_timeout(300);is_('нашлись',[A.evaluate("Online.s.q"),A.evaluate("Online.s.c")],[1,'10+5'])
    p=A if A.evaluate("Online.turn()===Online.s.me") else Z;p.click('#ol-res');p.wait_for_timeout(400);is_('отмена без счёта',A.evaluate("JSON.stringify(Online.s.r)"),'{"w":"","k":"void"}');is_('новый соперник',A.is_visible('#ol-nx'));print(A.inner_text('#t-msg'),A.inner_text('#ol-a'))
    # нет такой партии
    A.goto('about:blank');A.goto(B+'#g=aaaaaaaaaa');A.wait_for_selector('#ol-m .msg');is_('нет партии',A.inner_text('#ol-m'),A.evaluate("T.on.none"))
    # сервис недоступен
    A.evaluate("Online.URL='http://127.0.0.1:9'");A.click('#ol-f .btn-gold');A.wait_for_timeout(800);is_('сервис молчит',A.inner_text('#ol-m'),A.evaluate("T.on.dead"))
    # ширины и языки
    for l in ('ru','en','de','it','hi','zh'):
        for w,h in ((320,568),(390,844),(740,360),(1280,800)):
            P=ctx(b,w,h,l,'owl');P.goto(B+'#online');P.wait_for_selector('#ol-f');P.wait_for_timeout(150)
            def wide(n):
                x=P.evaluate("""()=>{const W=document.documentElement.clientWidth,o=[];if(document.documentElement.scrollWidth>W)o.push('страница '+document.documentElement.scrollWidth);
                 for(const e of document.querySelectorAll('#view .btn,#view .seg span,#view .ol-n,#view .chip,#view h1,#view legend')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>W+1||e.scrollWidth>e.clientWidth+1&&!e.matches('.ol-n'))o.push(e.textContent.slice(0,30)+' '+e.scrollWidth+'>'+e.clientWidth)}return o}""")
                is_(f'{l} {w} {n}',x,[])
            wide('вход')
            if w in (320,740):
                P.click('#ol-f .btn-gold');P.wait_for_selector('#ol-u');P.wait_for_timeout(150);wide('ждём');Z.goto('about:blank');Z.goto(P.url);Z.wait_for_selector('#ol-j');Z.click('#ol-j');P.wait_for_selector('.ol-p');P.wait_for_timeout(150);wide('партия')
            P.context.close()
    b.close()
print('прошло',OK[0],'ошибок',len(BAD),BAD[:20]);sys.exit(bool(BAD))

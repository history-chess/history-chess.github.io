# Кампании: пройденное до переезда ступеней не теряется, битва на Нармаде играется до конца. python3 camp_t.py
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def page(cp,ex={},du={},l='ru',**k):
        c=b.new_context(locale=l,viewport=dict(width=402,height=874),device_scale_factor=2,is_mobile=True,has_touch=True,**k);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
        g.add_init_script("if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify(%s)"%json.dumps(dict(lang=l,rl=dict(india=1,shatranj=1,europe=1,china=1),cp=cp,ex=ex,du=dict(w=du,n={},b={},k={}))));g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1400);return g
    st="()=>CAMPS.map(c=>c.id+':'+(Camp.over(c)?'пройдена':Camp.open(c)?'открыта, доступно '+c.rows.filter((r,i)=>Camp.row(c,i)).length+' из '+c.rows.length:'закрыта')).join('; ')+' | '+JSON.stringify([S.cp.o,S.cp.ps])"
    def show(n,g):print(n,'\n  ',g.evaluate(st))
    show('новичок',page({'d':{},'at':''}))
    show('Индия пройдена по-старому (Акбар)',page({'d':{'cl-ind1':3,'cl-ind2':3,'g-mohesh':3,'g-sultan':2},'at':'india','o':{}},{'l-india':1},{'akbar':2}))
    show('Индия до пятой ступени',page({'d':{'cl-ind1':3,'cl-ind2':3},'at':'india','o':{}},{'l-india':1,'g-anand':1},{}))
    show('Индия, Багдад, Китай до пятой',page({'d':{'cl-ind1':3,'cl-ind2':3,'cl-shat1':3,'cl-h55':3,'cl-dilaram':2,'cl-armies':3,'cl-chi1':3,'cl-chi2':3,'g-ding':3},'at':'china','o':{}},{'l-india':1,'g-anand':1,'g-mohesh':1,'l-china':1,'g-liu':1},{'akbar':2,'timur':2}))
    show('очень старая запись без o',page({'d':{'cl-ind1':3,'cl-ind2':3,'g-mohesh':3,'g-sultan':2},'at':'india'},{'l-india':1},{'akbar':2}))
    g=page({'d':{},'at':'india'});g.evaluate("nav.go('old-narmada')");g.wait_for_timeout(1500);g.screenshot(path='/tmp/nar.png')
    # играет сильный бот за Пулакешина
    r=g.evaluate("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));let n=0;for(;n<120;n++){while(!active.b.movable&&!$('#x-again'))await W(40);if($('#x-again'))break;const p=new VPos('india',active.step.L.length?active.step.L.at(-1).a:active.step.start);const m=vbest('india',p.fen(),1);active.b.onMove(m.from,m.to);await W(30)}return [n,$('#x-msg').innerText.slice(0,600)]}""");print(r)
    g.wait_for_timeout(900);g.screenshot(path='/tmp/nar2.png')
    g.evaluate("$('[data-an]').click()");g.wait_for_timeout(9000);print('разбор:',g.evaluate("$('#t-rev').innerText.slice(0,200)"))
    g.evaluate("nav.go('c-india')");g.wait_for_timeout(1500);g.screenshot(path='/tmp/cind.png',full_page=True)
    g.evaluate("nav.go('era-india')");g.wait_for_timeout(1500);g.screenshot(path='/tmp/era.png',full_page=True)
    g.evaluate("nav.go('g-anand')");g.wait_for_timeout(1500);g.screenshot(path='/tmp/anand.png')
    print('ошибки',E)

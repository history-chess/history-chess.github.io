# Проверка новой части: мультик, закрытые ступени, рукопись, профиль, перенос, шутки совы. Запуск: python3 new_t.py ru en ...
import sys,json
from playwright.sync_api import sync_playwright
B='http://localhost:8123/index.html';bad=[]
def ck(n,v):
    if not v:bad.append(n);print('НЕТ',n)
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in sys.argv[1:] or ['ru']:
        for w in (390,1280):
            c=b.new_context(viewport=dict(width=w,height=860),locale=l);c.grant_permissions(['clipboard-read','clipboard-write'],origin='http://localhost:8123');g=c.new_page();g.on('pageerror',lambda e:bad.append(f'{l} {e}') or print('ERR',l,e))
            g.goto(B);g.evaluate(f"localStorage['caissa-1']=JSON.stringify({{lang:'{l}'}})");g.goto(B+'#c-india');g.reload();g.wait_for_selector('.film')
            # мультик
            g.click('.fm-p');g.wait_for_selector('.fm-s canvas');g.wait_for_timeout(1500);a=g.inner_text('.fm-c p');ck(f'{l} подпись 1',len(a)>8)
            if w==390 or l=='ru':g.screenshot(path=f'/tmp/ed/f1-{l}-{w}.png')
            g.evaluate('Cine.seek(6.4)');g.wait_for_timeout(700);x=g.inner_text('.fm-c p');ck(f'{l} подпись 2',x!=a and len(x)>8);ck(f'{l} высота подписи',g.evaluate("(()=>{const e=document.querySelector('.fm-c');return e.scrollHeight<=e.clientHeight+1&&document.documentElement.scrollWidth<=innerWidth})()"))
            if l=='ru':g.screenshot(path=f'/tmp/ed/f2-{l}-{w}.png')
            g.click('.fm-x');g.wait_for_selector('.fm-e');g.wait_for_timeout(500);ck(f'{l} кнопка в путь',g.evaluate("!!document.querySelector('.fm-e a.btn-gold')"))
            if l=='ru':g.screenshot(path=f'/tmp/ed/f3-{l}-{w}.png')
            g.click('.fm-x');g.wait_for_timeout(200);ck(f'{l} обложка вернулась',g.evaluate("!!document.querySelector('.film .fm-p')"))
            # закрытая ступень
            n=g.locator('.nd.lock').first;n.scroll_into_view_if_needed();n.click();g.wait_for_timeout(200);ck(f'{l} пояснение',g.locator('.nd-why').count()==1 and g.evaluate('nav.here')=='c-india')
            g.goto(B+'#c-machines');g.reload();g.wait_for_selector('.nd');ck(f'{l} закрытая кампания',g.locator('.cm-lock').count()==1 and g.evaluate("S.cp.at")!='machines')
            g.locator('.nd').nth(1).click();ck(f'{l} пояснение кампании',g.locator('.nd-why').count()==1)
            g.goto(B+'#g-larsen');g.reload();g.wait_for_selector('.cm-b');ck(f'{l} вольная игра',g.locator('.cm-b small').count()==1)
            # все задачи рукописи решаются
            for k in g.evaluate('LEAVES.map(x=>x[0])'):
                g.goto(B+'#'+k);g.reload();g.wait_for_selector('.board');g.evaluate("(()=>{Rules.first=()=>{};document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.ru-w').forEach(d=>d.remove())})()")
                if w==1280 and l=='ru':
                    M=g.evaluate(f"OLDP['{k}'].s.split(' ')")
                    for i in range(0,len(M),2):
                        u=M[i] if i<len(M)-1 or k!='cl-ms55' else 'd2b1'
                        g.evaluate(f"Camp.b.onMove('{u[:2]}','{u[2:]}')");g.wait_for_timeout(1150 if i<len(M)-1 else 300)
                    ck(k+' решена',g.evaluate(f"S.cp.d['{k}']")==3)
                ck(k+' миниатюра',g.locator('.ms-s img').count()==1)
            g.goto(B+'#alfonso');g.reload();g.wait_for_selector('.ms-b');ck(f'{l} листов',g.locator('.ms-b').count()==9);g.locator('.ms-b').first.click();g.wait_for_timeout(500);ck(f'{l} переход с листа',g.evaluate('nav.here')=='cl-alf64')
            # профиль и перенос
            g.evaluate("Object.assign(S,{pr:1500,pn:200,tr:1300,tn:40});S.cp.d['cl-ind1']=3;S.ex['l-india']=1;S.du.w.napoleon=2;S.set.nm='Анна<b>';save()")
            g.goto(B+'#profile');g.reload();g.wait_for_selector('.pf-n');u=g.evaluate("Prof.pack()");print(l,w,'ссылка',len(u))
            c2=b.new_context(viewport=dict(width=w,height=860),locale=l);h=c2.new_page();h.on('pageerror',lambda e:bad.append(f'{l}2 {e}') or print('ERR2',l,e));h.goto(B);h.evaluate(f"localStorage['caissa-1']=JSON.stringify({{lang:'{l}',pr:900,pn:20,cp:{{d:{{'cl-ind2':2}},at:''}}}})")
            h.evaluate("location.hash='p="+u+"'");h.reload();h.wait_for_timeout(500);r=h.evaluate(f"(async()=>{{const x=await Prof.unpack(Prof.come);Prof.merge(x);return [S.pr,S.pn,S.cp.d['cl-ind1'],S.cp.d['cl-ind2'],S.du.w.napoleon,S.set.nm]}})()");ck(f'{l} перенос {r}',r==[1500,200,3,2,2,'Аннаb'])
            h.goto(B+'#profile');h.wait_for_timeout(300);h.evaluate("Prof.come=null");c2.close()
            g.evaluate("Prof.share(campOf('india'))");g.wait_for_function("document.querySelector('dialog.shr img').src.startsWith('blob')");g.wait_for_timeout(400)
            if w==390:g.screenshot(path=f'/tmp/ed/sh-{l}.png')
            g.click('#sh-c');lk=g.evaluate('navigator.clipboard.readText()');ck(f'{l} ссылка вызова {lk}','#v=' in lk);g.keyboard.press('Escape')
            # шутки
            q=dict(ru='пошути',en='tell me a joke',de='erzähl einen Witz',it='raccontami una barzelletta',hi='एक चुटकुला सुनाओ',zh='讲个笑话')[l]
            j=g.evaluate("async q=>{await Owl.show();const a=await Owl.answer(q);return [a,T.hp.jk.some(x=>a.includes(x))]}",q);ck(f'{l} шутка {j[0][:80]}',j[1])
            f=dict(ru='расскажи что-нибудь интересное',en='something interesting',de='etwas interessantes',it='qualcosa di interessante',hi='कुछ दिलचस्प',zh='有意思的')[l];j=g.evaluate("q=>Owl.intent(q).id",f);ck(f'{l} факт {j}',j=='joke')
            c.close()
        print(l,'готово',flush=True)
    b.close()
print('ошибок',len(bad),bad[:10])

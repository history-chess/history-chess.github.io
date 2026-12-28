# Сохранение по коду: два устройства, слияние, обрыв связи, неверный код, выход и удаление.
# Нужны сайт (8123) и локальный сервис: node build/cloud/dev.mjs путь/к/node_modules (8787). python3 cloud_t.py [адрес сайта]
import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123/index.html#profile';OK=BAD=0
def ck(n,x,i=''):
    global OK,BAD
    OK+=bool(x);BAD+=not x
    print('  да ' if x else 'НЕТ ',n,i if not x else '',flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);E=[]
    def dev(seed=None,u=B):
        c=b.new_context(viewport=dict(width=390,height=844),locale='ru',has_touch=True,permissions=['clipboard-read','clipboard-write'],accept_downloads=True);c.add_init_script("window.CLOUD='http://127.0.0.1:8787'")
        if seed:c.add_init_script("if(!localStorage['caissa-1'])localStorage['caissa-1']=%s"%json.dumps(json.dumps(seed)))
        g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)));g.goto(u);g.wait_for_selector('.ac');return c,g
    A={'pr':1500,'pn':100,'ps':80,'tr':900,'tn':4,'best':12,'ex':{'l-rook':True,'m-q':{'n':2,'clean':True}},'set':{'nm':'Анна','av':'plato'},'lang':'ru'}
    ca,a=dev(A);a.click('#cs-mk');a.wait_for_selector('.cs-c b');code=a.inner_text('.cs-c b');ck('код выдан',len(code)==14,code)
    a.wait_for_selector('#cs-q canvas');a.wait_for_function("Cloud.st==='ok'");ck('сохранено',a.evaluate("Cloud.m.r")==1);ck('подпись «Сохранено»','Сохранено' in a.inner_text('#cs-t'),a.inner_text('#cs-t'))
    a.click('#cs-cp');ck('код в буфере',a.evaluate("navigator.clipboard.readText()")==code)
    with a.expect_download() as d:a.click('#cs-im')
    d.value.save_as('/tmp/ft/code.png');ck('картинка с кодом',True)
    cb,g=dev({'pr':700,'pn':10,'ps':3,'tr':1200,'tn':20,'best':3,'ex':{'l-pawn':True},'lang':'ru','set':{}})
    g.click('#cs-hv');g.fill('#cs-i','AAAA-BBBB-CCCC');g.click('#cs-f button');g.wait_for_selector('#cs-m.bad');ck('неверный код отклонён','нет' in g.inner_text('#cs-m'))
    w=code[:-1]+('0' if code[-1]!='0' else '1');g.fill('#cs-i',w);g.click('#cs-f button');g.wait_for_timeout(500);ck('опечатка отклонена',g.evaluate('!Cloud.m'))
    g.fill('#cs-i',code.lower().replace('-',' '));g.click('#cs-f button');g.wait_for_selector('.cs-c b');g.wait_for_function("Cloud.st==='ok'")
    s=g.evaluate("({pr:S.pr,pn:S.pn,ps:S.ps,tr:S.tr,tn:S.tn,best:S.best,ex:S.ex,nm:S.set.nm,av:S.set.av})");ck('слияние',s['pr']==1500 and s['ps']==80 and s['tr']==1200 and s['best']==12 and s['ex'].get('l-pawn') and s['ex'].get('l-rook') and s['ex'].get('m-q',{}).get('n')==2 and s['nm']=='Анна' and s['av']=='plato',s)
    a.evaluate("Cloud.sync(true)");a.wait_for_function("S.tr===1200&&S.ex['l-pawn']");ck('первое устройство получило прогресс второго',True)
    # одновременные изменения
    a.evaluate("S.best=20;save()");g.evaluate("S.storm=9;save()");a.evaluate("Cloud.sync()");a.wait_for_function("Cloud.st==='ok'");g.evaluate("Cloud.sync()");g.wait_for_function("Cloud.st==='ok'&&S.best===20");a.evaluate("Cloud.sync(true)");a.wait_for_function("S.storm===9");ck('одновременные изменения сложились',True)
    # само сохраняется через несколько секунд, лишних записей нет
    r=a.evaluate("Cloud.m.r");a.evaluate("S.best=21;save()");a.wait_for_function(f"Cloud.m.r==={r+1}",timeout=15000);ck('само сохранилось',True)
    a.evaluate("save()");a.wait_for_timeout(7500);ck('без изменений не пишет',a.evaluate("Cloud.m.r")==r+1,a.evaluate("Cloud.m.r"))
    ca.set_offline(True);a.evaluate("S.best=22;save();Cloud.sync()");a.wait_for_function("Cloud.st==='off'");ck('обрыв связи виден','Нет связи' in a.inner_text('#cs-t'));ca.set_offline(False);a.wait_for_function("Cloud.st==='ok'",timeout=20000);ck('после связи дописал',a.evaluate("(async()=>{const k=await Cloud.key(Cloud.m.c);return (await Cloud.open(k,(await Cloud.call(k))[1].d)).best})()")==22)
    # сервер видит только шифр
    x=a.evaluate("(async()=>{const k=await Cloud.key(Cloud.m.c);return (await Cloud.call(k))[1]})()");ck('на сервере шифр','Анна' not in json.dumps(x) and len(x['d'])<4000,len(x['d']))
    # выход и удаление
    g.click('#cs-o');g.wait_for_selector('#cs-mk');ck('выход оставляет прогресс',g.evaluate("S.best>=20&&!localStorage['caissa-key']"))
    g.click('#cs-hv');g.fill('#cs-i',code);g.click('#cs-f button');g.wait_for_selector('.cs-c b');g.wait_for_function("Cloud.st==='ok'")
    a.click('#cs-d');a.click('#cs-y');a.wait_for_selector('#cs-mk');g.evaluate("Cloud.sync(true)");g.wait_for_selector('#cs-mk');ck('удалённое пропало и на втором','удалили' in g.inner_text('#cs-m'),g.inner_text('#cs-m'))
    if '8131' in B:
        c1,h=dev(A);h.click('#cs-mk');h.wait_for_function("Cloud.st==='ok'");u=h.evaluate("Cloud.link(Cloud.m.c)");c2,q=dev({'pr':600,'pn':0,'tr':600,'tn':0,'set':{},'lang':'ru'},u);q.wait_for_selector('#pf-y');q.click('#pf-y');q.wait_for_function("S.pr===1500");ck('ссылка из QR открывает кабинет',True);ck('код не остался в адресе','#k=' not in q.url,q.url);h.click('#cs-d');h.click('#cs-y');h.wait_for_selector('#cs-mk')
    b.close()
print('верно',OK,'неверно',BAD,'ошибок страницы',E[:4])

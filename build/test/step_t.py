# Просмотр ходов и разбор партий: python3 step_t.py. Нужны serve.py (8123) и cloud/play/dev.mjs (8788)
import json,re,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8123/index.html';BAD=[];OK=[0]
def ck(n,v,x=''):
    if v:OK[0]+=1
    else:BAD.append(n);print('НЕТ',n,str(x)[:400])
def ctx(b,w,h,lang='ru',nm='',mob=False):
    c=b.new_context(viewport={'width':w,'height':h},locale='ru-RU',has_touch=mob,is_mobile=mob)
    c.add_init_script("window.PLAY='http://127.0.0.1:8788';try{if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify(%s)}catch(e){}"%json.dumps({'lang':lang,'set':{'coach':False,'bar':True,'mus':False,'nm':nm,'av':'owl'}}))
    p=c.new_page();p.on('pageerror',lambda e:(BAD.append('js'),print('ОШИБКА',lang,str(e)[:500])));p.on('console',lambda m:m.type=='warning' and 'js:' not in m.text and 'GL' not in m.text and (BAD.append('warn'),print('ВНИМАНИЕ',lang,m.text[:300])));return p
POS="JSON.stringify(Object.entries(Step.now.b.pos).sort())"
shut="document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
G='e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 f6d5 g5f7 e8f7 d1f3 f7e6 b1c3 c6e7'.split()
def walk(g,n,name):
    # назад до начала и обратно: доска, подпись, пояснение, запись
    live=g.evaluate(POS);seen=[]
    for i in range(n-1,-1,-1):
        g.click('.stp [data-go=prev]');g.wait_for_timeout(30)
        seen.append(g.evaluate("[Step.now.i,document.querySelector('.stp-w').innerText.length,(document.querySelector('.moves [aria-current]')||{dataset:{}}).dataset.i||'0']"))
    ck(name+' назад до начала',[s[0] for s in seen]==list(range(n-1,-1,-1)),seen);ck(name+' ход отмечен в записи',all(str(s[0])==s[2] for s in seen),seen)
    ck(name+' пояснения есть',all(s[1]>12 for s in seen[:-1]),seen);ck(name+' в начале кнопка погасла',g.evaluate("document.querySelector('.stp [data-go=prev]').disabled"))
    ck(name+' начальная позиция',g.evaluate("(b=>b.pos.e1&&b.pos.e1[1]==='k')(Step.now.b)"));ck(name+' ходить нельзя',g.evaluate("Step.now.b.movable")=='')
    if n>3:
        g.click('.moves [data-i="3"]');ck(name+' нажатие на ход',g.evaluate("Step.now.i")==3)
    g.click('.stp [data-go=last]');g.wait_for_timeout(60);ck(name+' возврат к партии',g.evaluate(POS)==live and g.evaluate("Step.now.i")is None and g.evaluate("document.querySelector('.stp-w').hidden"))
def study(g,name,names=None):
    g.wait_for_function("Study.d&&Study.d.ok",timeout=120000);t=g.inner_text('.sd-t');ck(name+' таблица',len(re.findall(r'\d+%',t))==2 or '—' in t,t)
    if names:ck(name+' имена',all(x in t for x in names),t)
    ck(name+' оценён каждый ход',g.evaluate("Study.d.K.length===Study.d.N&&Study.d.W.length===Study.d.N+1&&Study.d.W.every(x=>x>=0&&x<=100)"))
    ck(name+' знаки в записи',g.evaluate("Study.d.K.filter(k=>/blun|mist|inac/.test(k)).length===document.querySelectorAll('.moves :is(.blun,.mist,.inac)').length"))
    for i in g.evaluate("Study.d.K.map((k,i)=>k==='blun'||k==='mist'?i:-1).filter(i=>i>=0).slice(0,3)"):
        g.evaluate(f"Step.now.go({i+1})");x=g.inner_text('.stp-w');ck(name+' ошибка объяснена',len(x)>40 and 'undefined' not in x and 'null' not in x,x)
        g.click('[data-show]');g.wait_for_timeout(40);ck(name+' две стрелки',g.evaluate("Step.now.b._ar.length")==2);g.click('[data-show]')
    bx=g.query_selector('.sd-g').bounding_box();g.evaluate("document.querySelector('.sd-g').scrollIntoView({block:'center'})");bx=g.query_selector('.sd-g').bounding_box();g.mouse.click(bx['x']+bx['width']*.5,bx['y']+20);ck(name+' нажатие на график',abs(g.evaluate("Step.now.i")-g.evaluate("Study.d.N")/2)<=1)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);only=sys.argv[1:]
    if not only or 'solo' in only:
        for l in('ru','en','de','it','hi','zh'):
            g=ctx(b,390,844,l,mob=True);g.goto(B);g.wait_for_timeout(300);g.evaluate("m=>{S.game={fen0:START,me:'w',lvl:600,log:[],help:0,m};save();location.hash='trainer'}",G);g.reload();g.wait_for_selector('.stp');g.wait_for_timeout(900)
            walk(g,16,'тренажёр '+l);g.evaluate("G.res=true;Trainer.finish()");g.click('[data-an]');study(g,'тренажёр '+l)
            if g.query_selector('[data-fix]'):
                g.click('[data-fix]');ck('работа над ошибками '+l,g.is_visible('#t-msg') and g.evaluate("Step.now.b.movable")!='');g.click('.stp [data-go=prev]');ck('снова листаем '+l,g.evaluate("Step.now.i")is not None)
            # новая партия на той же доске
            g.evaluate("Trainer.start({lvl:600,me:'w'})");g.wait_for_timeout(200);ck('новая партия чистая '+l,g.evaluate("!Step.now.L.length&&!Step.now.full&&!document.querySelector('.play').classList.contains('back')&&!document.querySelector('#t-rev').innerHTML"))
            g.evaluate("Trainer.b.onMove('e2','e4')");g.wait_for_function("G.ch.history().length===2",timeout=20000);g.context.close()
        g=ctx(b,1280,860);g.goto(B);g.wait_for_timeout(300)
        for v in('c','india','china','europe','shatranj'):
            d=g.evaluate("v=>(DUELS.find(d=>d.r===v)||MASTERS.find(d=>d.r===v)||{}).id",v)
            if not d:continue
            mv=G if v=='c' else g.evaluate("v=>{const p=new VPos(v),O=[];let s=5;for(let i=0;i<14;i++){const L=p.legal();s=(s*31+11)%997;const m=p.mv(L[s%L.length]);O.push(m.from+m.to);p.make(L[s%L.length])}return O}",v)
            g.evaluate("([d,m])=>{S.du.g[d]={md:1,me:'w',mv:m,help:0};S.du.n[d]=2;for(const x of DUELS)S.du.n[x.id]=2;save();location.hash='d-'+d}",[d,mv]);g.wait_for_timeout(500);g.reload();g.wait_for_selector('.stp');g.wait_for_timeout(700);g.evaluate(shut)
            n=len(mv);
            if g.evaluate("Step.now.L.length")!=n:print('  дуэль',v,'уже пошла дальше');n=g.evaluate("Step.now.L.length")
            walk(g,n,'дуэль '+v);g.keyboard.press('ArrowLeft');ck('клавиша влево '+v,g.evaluate("Step.now.i")==n-1);g.keyboard.press('ArrowRight');ck('клавиша вправо '+v,g.evaluate("Step.now.i")is None)
            g.click('#x-res');g.click('#ask-y');g.wait_for_selector('[data-an]');g.click('[data-an]');study(g,'дуэль '+v)
        g.context.close()
    if not only or 'online' in only:
        A=ctx(b,1280,860,'ru','Анна');Z=ctx(b,390,844,'en','Bob',mob=True)
        MV="""()=>{const o=Online,g=o.g,s=o.s;if(!o.live()||o.turn()!==s.me||g.wait||o.step.i!=null)return 0;const L=g.C?g.ch.moves({verbose:true}):g.p.legal().map(m=>g.p.mv(m));if(!L.length)return 0;const m=L[(g.L.length*7+3)%L.length];o.move(m.from,m.to,m.promotion);return 1}"""
        for v in('c','europe','china'):
            A.goto('about:blank');A.goto(B+'#online');A.wait_for_selector('#ol-f');A.wait_for_timeout(250)
            for k,x in(('v',v),('c','0'),('sd','w')):A.click(f'#ol-f label:has(input[name={k}][value="{x}"])')
            A.click('#ol-f .btn-gold');A.wait_for_selector('#ol-u');ck('приглашение без лишней заглавной','ез часов' in A.inner_text('#view') and ', без часов' in A.inner_text('#view'));Z.goto('about:blank');Z.goto(A.url);Z.wait_for_selector('#ol-j');Z.click('#ol-j');A.wait_for_selector('.ol-p');Z.wait_for_selector('.ol-p');A.wait_for_timeout(300)
            def ply(n):
                k=0
                while k<n:
                    for p in(A,Z):
                        if k<n and p.evaluate(MV):k+=1;p.wait_for_timeout(80)
            ply(11);A.wait_for_timeout(200)  # ходит чёрный (Z)
            for _ in range(3):A.click('.stp [data-go=prev]')
            ck(v+' листаем во время партии',A.evaluate("Step.now.i")==8);x=A.inner_text('.stp-w');ck(v+' без подсказок',len(x)<70,x);old=A.evaluate(POS)
            Z.evaluate(MV);A.wait_for_timeout(400);ck(v+' новый ход не сбивает',A.evaluate("Step.now.i")==8 and A.evaluate(POS)==old and A.evaluate("Step.now.L.length")==12);ck(v+' кнопка горит',A.evaluate("document.querySelector('.stp').classList.contains('new')"));ck(v+' ходить из прошлого нельзя',A.evaluate("Online.b.movable")=='')
            A.click('[data-live]');A.wait_for_timeout(300);ck(v+' вернулись',A.evaluate(POS)==Z.evaluate(POS) and A.evaluate("Online.b.movable")=='w')
            ply(6);A.wait_for_timeout(300);A.click('.stp [data-go=prev]');Z.click('#ol-res');Z.click('#ask-y');A.wait_for_function("Online.g.over");A.wait_for_timeout(300)
            ck(v+' конец виден и тому, кто листал',A.is_visible('#t-msg') and A.evaluate("Step.now.i")is None);A.click('#ol-rv');study(A,v+' онлайн',['Анна','Bob']);A.screenshot(path=f'/tmp/st-{v}.png')
            ck(v+' пояснения после партии',(A.evaluate("Step.now.go(4)"),len(A.inner_text('.stp-w'))>25)[1])
            Z.click('.stp [data-go=prev]');ck(v+' у второго тоже',len(Z.inner_text('.stp-w'))>25,Z.inner_text('.stp-w'))
            A.reload();A.wait_for_selector('.ol-p');A.wait_for_timeout(500)
        A.goto('about:blank');A.goto(B+'#online');A.wait_for_selector('[data-old]');ck('три сыгранные партии',A.evaluate("document.querySelectorAll('[data-old]').length")==3);x=A.inner_text('.ol-l:has([data-old])');ck('итог и правила',x.count('победа')==3 and 'без часов' in x,x)
        A.screenshot(path='/tmp/st-shelf.png',full_page=True);A.click('[data-old="2"]');study(A,'из списка',['Анна','Bob']);walk_ok=A.evaluate("Step.now.full");ck('листается',walk_ok);A.click('#ol-back');A.wait_for_selector('#ol-q');ck('назад к партиям',True)
        A.click('[data-old="0"]');A.wait_for_timeout(300);A.evaluate("nav.go('history')");A.wait_for_timeout(700);ck('ушли посреди разбора',A.evaluate("Study.d===null"))
    b.close()
print('прошло',OK[0],'ошибок',len(BAD),BAD[:12])

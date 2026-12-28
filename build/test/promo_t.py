# Превращение пешки: касанием, мышью, перетаскиванием; откат и касание мимо во время выбора; сдача с подтверждением
from playwright.sync_api import sync_playwright
import sys
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123/index.html#';bad=[]
def ck(n,v):
    print('ok ' if v else 'НЕТ',n);v or bad.append(n)
with sync_playwright() as p:
    b=p.chromium.launch()
    for touch in (True,False):
        c=b.new_context(viewport=dict(width=390 if touch else 1280,height=860),has_touch=touch,is_mobile=touch,locale='ru');g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
        w='касание' if touch else 'мышь'
        def new(me='w',m=None):
            fen='7k/P7/8/8/8/8/8/K7 w - - 0 1' if me=='w' else 'k7/8/8/8/8/8/7p/7K b - - 0 1'
            fen='6nk/P6p/8/8/8/8/5PPP/K7 w - - 0 1' if me=='w' else '7k/5ppp/8/8/8/8/p6P/6NK b - - 0 1'
            g.goto(B+'trainer');g.reload();g.wait_for_selector('.board');g.wait_for_timeout(500)
            g.evaluate("([f,me])=>{Trainer.reply=()=>{};Trainer.start({lvl:300,me,fen:f});window.MV=[];const o=Trainer.b.onMove;Trainer.b.onMove=(a,z,p)=>{MV.push([a,z,p]);return o(a,z,p)}}",[fen,me]);g.wait_for_timeout(300)
        def at(s):
            return g.evaluate("s=>{const r=Trainer.b.el.getBoundingClientRect(),[x,y]=Trainer.b.xy(s);return [r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8]}",s)
        tap=lambda s:(g.touchscreen.tap(*at(s)) if touch else g.mouse.click(*at(s)))
        for me,f,t in (('w','a7','a8'),('b','a2','a1')):
            new(me);tap(f);g.wait_for_timeout(120);tap(t);g.wait_for_timeout(500)
            ck(f'{w} {me}: выбор открыт и ждёт',g.locator('.promo').count()==1 and g.evaluate('MV.length')==0)
            if g.locator('.promo').count():
                k=g.locator('.promo [data-p=n]').first;(k.tap() if touch else k.click());g.wait_for_timeout(200)
            ck(f'{w} {me}: конь {g.evaluate("MV")}',g.evaluate('MV.length&&MV[0][2]')=='n')
        # касание мимо отменяет, потом можно снова
        new();tap('a7');tap('a8');g.wait_for_timeout(400);tap('e4');g.wait_for_timeout(300)
        ck(f'{w}: касание мимо отменяет',g.locator('.promo').count()==0 and g.evaluate("MV.length===0&&Trainer.b.pcs.get('a7').style.transform==='translate(0%, 100%)'"))
        tap('a7');tap('a8');g.wait_for_timeout(400);ck(f'{w}: снова открывается',g.locator('.promo').count()==1)
        # откат во время выбора
        g.goto(B+'trainer');g.reload();g.wait_for_timeout(700)
        g.evaluate("()=>{Trainer.reply=()=>{};Trainer.start({lvl:300,me:'w',fen:'6nk/7p/P7/8/8/8/5PPP/K7 w - - 0 1'});G.ch.move('a7');G.ch.move('h5');Trainer.draw();Trainer.wake()}");g.wait_for_timeout(300)
        n0=g.evaluate('G.ch.history().length');tap('a7');tap('a8');g.wait_for_timeout(400);x=g.locator('#t-back');(x.tap() if touch else x.click());g.wait_for_timeout(400)
        ck(f'{w}: откат закрывает выбор, партия цела',g.locator('.promo').count()==0 and g.evaluate('G.ch.history().length')==n0 and g.evaluate("[...Trainer.b.pcs].every(([s,n])=>{const [x,y]=Trainer.b.xy(s);return n.style.transform===`translate(${x*100}%, ${y*100}%)`})"))
        (x.tap() if touch else x.click());g.wait_for_timeout(300);ck(f'{w}: второй откат возвращает ход',g.evaluate('G.ch.history().length')==n0-2)
        # перетаскивание
        if not touch:
            new();x0,y0=at('a7');x1,y1=at('a8');g.mouse.move(x0,y0);g.mouse.down();g.mouse.move(x1,y1,steps=5);g.mouse.up();g.wait_for_timeout(300);ck('перетаскивание: выбор ждёт',g.locator('.promo').count()==1 and g.evaluate('MV.length')==0);g.click('.promo [data-p=r]');ck('перетаскивание: ладья',g.evaluate('MV[0][2]')=='r')
            new();g.evaluate("Trainer.b.el.focus()")
        # сдача
        g.evaluate("()=>{Trainer.start({lvl:300,me:'w'});G.ch.move('e4');G.ch.move('e5');Trainer.draw()}");g.wait_for_timeout(200)
        r=g.locator('#t-res');(r.tap() if touch else r.click());g.wait_for_timeout(300);ck(f'{w}: сдача спрашивает',g.locator('dialog.ask').count()==1 and not g.evaluate('G.over'))
        if g.locator('dialog.ask').count():
            g.click('#ask-n');g.wait_for_timeout(200);ck(f'{w}: передумал',not g.evaluate('G.over') and g.locator('dialog').count()==0)
            (r.tap() if touch else r.click());g.wait_for_timeout(200);g.click('#ask-y');g.wait_for_timeout(300);ck(f'{w}: сдался',g.evaluate('G.over'))
        ck(f'{w}: без ошибок {E[:3]}',not E);c.close()
    b.close()
print('не прошло:',bad)

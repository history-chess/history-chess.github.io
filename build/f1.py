from t import *
def click(pg,sq):
    pg.evaluate("""s=>{const b=(location.hash.slice(1)==='trainer'?Trainer:location.hash.startsWith('#t')?Tasks:Ex).b,r=b.el.getBoundingClientRect(),[x,y]=b.xy(s),o={clientX:r.left+(x+.5)*r.width/8,clientY:r.top+(y+.5)*r.height/8,bubbles:true,pointerId:1,button:0};b.el.dispatchEvent(new PointerEvent('pointerdown',o));b.el.dispatchEvent(new PointerEvent('pointerup',o))}""",sq)
def mv(pg,u): click(pg,u[:2]); click(pg,u[2:4])
with sync_playwright() as p:
    b,pg=session(p)
    pg.goto(URL+'#trainer'); pg.wait_for_timeout(2500)
    msg=lambda s='#t-msg':pg.inner_text(s)
    print('1',msg())
    mv(pg,'e2e4'); pg.wait_for_timeout(2500); print('2',msg())
    pg.click('#t-hint'); pg.wait_for_timeout(900); print('hint',msg()); pg.click('#t-hint'); pg.wait_for_timeout(500); print('hint2',msg()); pg.screenshot(path='/tmp/b1.png')
    # грубая ошибка: ставим ферзя под бой
    pg.evaluate("Trainer.start({lvl:600,me:'w',fen:'rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2'})"); pg.wait_for_timeout(1200)
    mv(pg,'d1g4'); pg.wait_for_timeout(1500); print('blunder',msg()); pg.screenshot(path='/tmp/b2.png')
    pg.click('#c-back'); pg.wait_for_timeout(800); print('back',msg(),pg.evaluate("Trainer.b.pos.d1"))
    mv(pg,'d1h5'); pg.wait_for_timeout(1500); print('q',msg()); 
    if pg.query_selector('#c-go'): pg.click('#c-go'); pg.wait_for_timeout(1800); print('go',msg())
    # авто-партия: ходы движка за ученика, потом сдача
    for i in range(6):
        u=pg.evaluate("(async()=>{const r=await G.pre;return r.lines[Math.min(3,r.lines.length-1)].pv[0]})()"); mv(pg,u); pg.wait_for_timeout(1500)
    print('list',pg.inner_text('#t-moves').replace('\n',' '))
    pg.reload(); pg.wait_for_timeout(1500); print('restored',msg(),pg.evaluate("G.ch.history().length"))
    pg.click('#t-res'); pg.wait_for_timeout(500); print('res',msg(),pg.inner_text('#t-rev')); pg.screenshot(path='/tmp/b3.png',full_page=True)
    if pg.query_selector('#t-fix'):
        pg.click('#t-fix'); pg.wait_for_timeout(400); print('fix',msg()); u=pg.evaluate("G.log.filter(l=>l.k&&l.k!=='inac').sort((a,b)=>a.ply-b.ply)[0].best"); mv(pg,u); pg.wait_for_timeout(1500); print('fix2',msg())
    # мат движку
    pg.evaluate("Trainer.start({lvl:300,me:'w'})"); pg.wait_for_timeout(1000)
    print('rate before',pg.evaluate("S.tr"))
    pg.evaluate("Trainer.start({lvl:300,me:'w',fen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1'})"); pg.wait_for_timeout(900); mv(pg,'a1a8'); pg.wait_for_timeout(700); print('mate',msg())
    # превращение
    pg.evaluate("Trainer.start({lvl:300,me:'w',fen:'8/P5k1/8/8/8/8/5PPP/6K1 w - - 0 1'})"); pg.wait_for_timeout(900); mv(pg,'a7a8'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/b4.png'); pg.click('.promo button[data-p=q]'); pg.wait_for_timeout(1800); print('promo',msg(),pg.evaluate("G.ch.fen()"))
    # задания
    pg.goto(URL+'#tasks'); pg.wait_for_timeout(1800)
    Z=lambda:pg.inner_text('#z-msg')
    def solve(n=20):
        for _ in range(n):
            if pg.evaluate("Tasks.run.done"): break
            u=pg.evaluate("Tasks.b.movable?Tasks.row.moves[Tasks.run.i]:null")
            if u:
                mv(pg,u); 
                if len(u)>4: pg.wait_for_timeout(100); pg.click(f'.promo button[data-p={u[4]}]')
            pg.wait_for_timeout(450)
    print('task',Z()); solve(); print('solved',Z().replace('\n',' | '),pg.inner_text('#z-rate')); pg.screenshot(path='/tmp/b5.png')
    pg.click('#z-next'); pg.wait_for_timeout(1500)
    w=pg.evaluate("(()=>{const r=Tasks.run,m=r.ch.moves({verbose:true}).find(m=>m.lan!==r.row.moves[r.i]&&!m.promotion);return m.lan})()"); mv(pg,w); pg.wait_for_timeout(300); print('wrong',Z(),pg.inner_text('#z-rate')); pg.wait_for_timeout(900); pg.click('#z-solve'); pg.wait_for_timeout(5000); print('shown',Z().replace('\n',' | '))
    pg.click('[data-m=repeat]'); pg.wait_for_timeout(1500); print('repeat',Z(),pg.inner_text('#z-note')); solve(); print(Z().split('\n')[0], pg.evaluate("Object.values(S.miss).map(m=>m.step)"))
    pg.click('[data-m=storm]'); pg.wait_for_timeout(200); pg.click('#z-next'); pg.wait_for_timeout(900)
    for _ in range(30):
        u=pg.evaluate("Tasks.st&&Tasks.b.movable&&Tasks.run&&!Tasks.run.done?Tasks.row.moves[Tasks.run.i]:null")
        if u:
            mv(pg,u)
            if len(u)>4: pg.wait_for_timeout(80); pg.click(f'.promo button[data-p={u[4]}]')
        pg.wait_for_timeout(300)
    print('storm',Z(),pg.inner_text('#z-rate')); pg.evaluate("Tasks.st.t=Date.now()"); pg.wait_for_timeout(600); print(Z())
    pg.goto(URL+'#theme-w'); pg.wait_for_timeout(2500); print('theme',Z(),pg.evaluate("Tasks.row.themes+' '+Tasks.row.rating"),pg.inner_text('#z-note'))
    print(pg.errs); b.close()

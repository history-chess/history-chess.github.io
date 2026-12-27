# Партии по старым правилам в самом сайте: ходы человека — случайные законные, соперник отвечает из потока; перезагрузка, возврат, подсказка
from ne_h import *
with sync_playwright() as p:
    b,pg=session(p,390,844,touch=False); X=lambda:pg.inner_text('#x-msg').replace('\n',' | ')
    for v in ('india','china','europe'):
        pg.goto(URL+'#old-'+v); pg.wait_for_timeout(900); print(v,'|',X())
        res=[]
        for g in range(2):
            for k in range(140):
                pg.wait_for_function("Era.b.movable||document.querySelector('#x-again')",timeout=15000)
                if pg.query_selector('#x-again'): break
                m=pg.evaluate("()=>{const b=Era.b,L=[];for(const s in b.pos)if(b.pos[s][0]===b.movable)for(const m of b.legal(s))L.push([m.from,m.to,!!m.cap]);const c=L.filter(x=>x[2]);const P=c.length&&Math.random()<.6?c:L;return P[Math.floor(Math.random()*P.length)]}")
                pg.evaluate('scrollTo(0,0)'); mv(pg,m[0],m[1]); pg.wait_for_timeout(30)
                if g==0 and k==3:
                    pg.wait_for_function("Era.b.movable",timeout=15000); f0=pg.evaluate("JSON.stringify(Era.b.pos)"); print('  ',X())
                    pg.reload(); pg.wait_for_timeout(900); print('   после перезагрузки та же позиция:',pg.evaluate("JSON.stringify(Era.b.pos)")==f0,X())
                    pg.click('#x-back'); pg.wait_for_timeout(200); print('   возврат:',X()); pg.click('#x-hint'); pg.wait_for_timeout(2300); print('   подсказка:',pg.evaluate("JSON.stringify(Era.b._ar)")); pg.evaluate('scrollTo(0,0)')
                    s=pg.evaluate("Object.keys(Era.b.pos).find(q=>Era.b.pos[q][1]==='n'&&Era.b.pos[q][0]===Era.b.movable)"); tap(pg,s); print('   касание:',X()); pg.screenshot(path=f'/tmp/o-{v}.png'); tap(pg,s)
            res.append((k,X()[:70]))
            if g==0 and pg.query_selector('#x-again'):
                pg.click('#x-again') 
        print('  итоги',res)
    # за чёрных
    pg.goto(URL+'#old-china'); pg.wait_for_timeout(600); pg.check('input[name=me][value="-1"]',force=True); pg.check('input[name=lv][value="2"]',force=True); pg.click('#o-set button'); pg.wait_for_timeout(2500); print('чёрными:',X(),pg.evaluate('Era.b.white')); pg.screenshot(path='/tmp/o-black.png')
    print('ошибки',pg.errs); b.close()

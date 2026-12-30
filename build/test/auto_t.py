# Автопереход к следующему заданию на телефоне: касания и прокрутка его только придерживают, отменяют «Остаться здесь», другая кнопка и листание ходов. python3 auto_t.py
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8123/'
SOLVE={'cl-ind1':"""async()=>{const M=OLDP['cl-ind1'].s.split(' ');for(let i=0;i<M.length;i+=2){while(!active.b.movable)await W(60);active.b.onMove(M[i].slice(0,2),M[i].slice(2,4))}}""",
'tasks':"""async()=>{while(!Tasks.run||!Tasks.b.movable)await W(60);const r=Tasks.run;while(!r.done){while(!Tasks.b.movable&&!r.done)await W(60);if(r.done)break;const u=Tasks.row.moves[r.i];Tasks.b.onMove(u.slice(0,2),u.slice(2,4),u[4]);await W(30)}}""",
'x':"""async()=>{$('#x-msg').innerHTML='';active.msg('<p>'+'Проверка перехода. '.repeat(12)+'</p><div class="row"><a class="btn btn-gold" href="#l-bishop">Дальше</a></div>','ok')}"""}
P={'cl-ind1':'cl-ind1','tasks':'tasks','x':'l-rook'}
with sync_playwright() as p:
    b=p.chromium.launch();bad=0
    for k in P:
        for how in('без касаний','листать','касание доски','касание пустого места','держать палец 3 с','листать 4 раза','кнопка музыки','остаться','листать ходы','клавиша влево'):
            c=b.new_context(locale='ru',viewport=dict(width=402,height=780),device_scale_factor=2,is_mobile=True,has_touch=True);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)))
            g.add_init_script("if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify({lang:'ru',rl:{india:1,shatranj:1,europe:1,china:1}})");g.goto(B);g.wait_for_function("typeof T!=='undefined'&&T&&typeof active!=='undefined'&&active");g.evaluate("window.W=ms=>new Promise(r=>setTimeout(r,ms));Camp.reach=()=>true;Rules.off=true")
            s=c.new_cdp_session(g);T=lambda t,*q:s.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y) for x,y in q]))
            g.evaluate("k=>nav.go(k)",P[k]);g.wait_for_timeout(700);g.evaluate("(%s)()"%SOLVE[k]);g.wait_for_selector('.tick',timeout=9000)
            g.evaluate("()=>{const a=$('.tick');window.T0=performance.now();window.GO=0;a.addEventListener('click',()=>window.GO=window.GO||performance.now()-T0)}");t=g.evaluate("getComputedStyle($('.tick')).getPropertyValue('--t')");g.wait_for_timeout(600)
            def swipe(d=-160):
                T('touchStart',(200,600))
                for i in range(1,9):T('touchMove',(200,600+d*i/8));g.wait_for_timeout(16)
                T('touchEnd')
            y0=g.evaluate('scrollY')
            if how=='листать':swipe()
            if how=='листать 4 раза':
                for i in range(4):swipe(-160 if i%2==0 else 160);g.wait_for_timeout(500)
            if how=='касание доски':r=g.query_selector('.bd').bounding_box();g.touchscreen.tap(r['x']+r['width']*.45,r['y']+r['height']*.45)
            if how=='касание пустого места':g.touchscreen.tap(6,g.evaluate("$('.tick').getBoundingClientRect().top-30"))
            if how=='держать палец 3 с':T('touchStart',(200,300));g.wait_for_timeout(3000);T('touchEnd')
            if how=='кнопка музыки':g.evaluate("$('#mus-btn').click()")
            if how=='остаться':g.evaluate("$('.stay').click()")
            if how=='листать ходы':
                if not g.evaluate("!!$('.stp [data-go]')&&($('.stp [data-go=prev]').click(),true)"):c.close();continue
            if how=='клавиша влево':g.keyboard.press('ArrowLeft')
            y1=g.evaluate('scrollY');g.wait_for_timeout(11000);go=round(g.evaluate('GO'));want=how not in('остаться','листать ходы','клавиша влево');ok=bool(go)==want and not E;bad+=not ok
            print('ok ' if ok else 'НЕТ',k,how,'| счёт',t,'| переход через',go,'мс | прокрутка',round(y0),round(y1),E[:2],flush=True);c.close()
    print('ошибок',bad)

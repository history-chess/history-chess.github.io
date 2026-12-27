from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/';O='/tmp/fl/'
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    c=b.new_context(viewport={'width':1280,'height':860},locale='ru');c.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({lang:'ru',rl:{india:1,china:1,europe:1,shatranj:1}})");g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and E.append(m.text[:200]))
    g.goto(U);g.wait_for_timeout(900)
    go=lambda k:(g.evaluate("k=>location.hash=k",k),g.wait_for_timeout(1100))
    mv=lambda u:g.evaluate("u=>{const b=$('.board',view).bd;b.go(u.slice(0,2),u.slice(2,4))}",u)
    # урок: шаг и автопереход к следующему шагу
    go('l-mate');h=g.evaluate("(()=>{Era.help();return Era.b._ar[0]})()");mv(h[0]+h[1]);g.wait_for_timeout(400);print('урок: таймер',g.evaluate("[!!$('.btn.tick'),!!$('.stay'),$('#x-cnt').textContent]"));g.wait_for_timeout(9000);print('  шаг после ожидания',g.evaluate("$('#x-cnt').textContent"))
    # особое задание
    go('u-count');v=g.evaluate("Odd.D.count[Odd.st().i%Odd.D.count.length][3]");g.click(f"[data-o='{v}']");g.wait_for_timeout(500);g.screenshot(path=O+'u.png');print('особое:',g.evaluate("[!!$('.btn.tick'),!!$('.vic'),Odd.st().i]"));g.click('.stay');print('  остался',g.evaluate("[!!$('.btn.tick'),!!$('.stay')]"))
    # задача: решение по ходам
    go('tasks');g.wait_for_timeout(3000)
    for _ in range(8):
        if g.evaluate("!Tasks.run||Tasks.run.done"):break
        u=g.evaluate("Tasks.b.movable?Tasks.row.moves[Tasks.run.i]:''")
        if u:g.evaluate("u=>{const b=Tasks.b;b.mt=Date.now();b.onMove(u.slice(0,2),u.slice(2,4),u[4])}",u)
        g.wait_for_timeout(1600)
    print('задача:',g.evaluate("[Tasks.run&&Tasks.run.done,!!$('.btn.tick'),Tasks.row.id]"));g.screenshot(path=O+'t.png');a=g.evaluate("Tasks.row.id");g.wait_for_timeout(12500);print('  следующая',a,g.evaluate("Tasks.row.id"))
    # поединок: победа
    go('d-caesar');g.evaluate("S.cp.at='';Duel.leave()");go('duels');go('d-caesar')
    g.wait_for_timeout(500)
    print('дуэль',g.evaluate("[$('.sp .face')&&$('.sp .face').getAttribute('src'),$('#x-cnt').textContent]"))
    # переход по карточке: портрет
    go('duels');g.click('.cards.faces a >> nth=0');g.wait_for_timeout(260);g.screenshot(path=O+'d.png');g.wait_for_timeout(900);print(g.url)
    go('campaigns');g.wait_for_timeout(300);g.screenshot(path=O+'cw.png')
    print(E);b.close()

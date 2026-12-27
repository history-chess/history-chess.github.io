from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='ru',viewport={'width':1200,'height':900}).new_page();g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1500)
    # первый ход с порога
    g.click('#h-foes [data-f=greco]');g.wait_for_timeout(200);print(g.evaluate("[$('#h-foe').innerText,$('#h-go').getAttribute('href')]"))
    sq=lambda s:g.evaluate("s=>{const r=$('.hero .bd').getBoundingClientRect(),c=s.charCodeAt(0)-97,y=8-+s[1];return [r.left+(c+.5)*r.width/8,r.top+(y+.5)*r.height/8]}",s)
    a=sq('e2');c=sq('e4');g.mouse.click(*a);g.wait_for_timeout(150);g.mouse.click(*c);g.wait_for_timeout(3500)
    print(g.url,g.evaluate("[S.du.g.greco,$('#x-msg').innerText.slice(0,200),$('#d-say').innerText,$('.cm-b')?.innerText]"))
    # победа над соперником кампании: что предлагают дальше
    print(g.evaluate("""async()=>{S.cp.at='renaissance';S.du.w.lopez=2;const c=campOf('renaissance');return [Camp.next('d-lopez'),Camp.next('d-greco'),Camp.next('g-gift'),Camp.at('d-napoleon'),Camp.home('d-napoleon').id]}"""))
    # новые поединки по старым правилам: ход соперника
    for k in ['harsha','khosrow','adli','timur','turk','staunton','anderssen','lucena','lopez']:
        g.evaluate("k=>{location.hash='d-'+k}",k);g.wait_for_timeout(700)
        r=g.evaluate("""async()=>{const b=Duel.b,L=[];const sq=b.cols?null:null;const f=Object.keys(b.pos).filter(s=>b.pos[s][0]==='w'||b.pos[s][0]===0);let m=null;for(const s in b.pos){const x=b.legal(s);if(x&&x.length&&(m=x.find(z=>z.to[1]==='3'||z.to[1]==='4')))break}if(!m)return 'нет хода';b.onMove(m.from,m.to,m.promotion);for(let i=0;i<140;i++){await new Promise(r=>setTimeout(r,60));if(b.movable)break}return [$('h1').innerText,b.movable,$('#d-say').innerText.slice(0,90),$('#x-msg').innerText.slice(0,120)]}""")
        print(k,r)
    g.evaluate("location.hash='r-kasparov'");g.wait_for_timeout(2500);print(g.evaluate("[$('h1').innerText,$('#x-msg').innerText,$('.cm-b').innerText]"))
    print(g.evaluate("Engine.search('1r6/5kp1/RqQb1p1p/1p1PpP2/1Pp1B3/2P4P/6P1/5K2 b - - 14 45',{go:'movetime 3000',mpv:3,tag:'z'}).then(r=>r.lines.map(l=>[l.cp,l.mate,l.pv.slice(0,6).join(' ')]))"))

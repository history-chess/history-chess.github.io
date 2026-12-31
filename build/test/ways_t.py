# Каждая своя фигура на каждой доске: после касания видны её ходы, а если пойти некуда, её поля пустыми кружками. Старинные задачи решаются касаниями.
# python3 tip_t.py [адрес] [язык]
import sys,json
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8123';L=sys.argv[2] if len(sys.argv)>2 else 'ru'
XY="s=>{const e=$('.play .bd'),r=e.getBoundingClientRect(),[x,y]=e.bd.xy(s);return [r.x+(x+.5)*r.width/e.bd.nc,r.y+(y+.5)*r.height/e.bd.nr]}"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-proxy-server']);E=[];bad=[];stat={}
    c=b.new_context(viewport=dict(width=402,height=874),device_scale_factor=2,is_mobile=True,has_touch=True,locale=L);g=c.new_page();g.on('pageerror',lambda e:E.append(str(e)))
    g.add_init_script("if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify(%s)"%json.dumps(dict(lang=L,rl=dict(india=1,shatranj=1,europe=1,china=1))))
    g.route(lambda x:not x.startswith(B),lambda r:r.abort());g.goto(B+(f'/{L}/' if '8131' in B else '/'));g.wait_for_timeout(2000)
    K=g.evaluate("()=>Object.keys(SLUGS)")
    P=[k for k in K if k in g.evaluate("()=>Object.keys(OLDP)")]
    D=[k for k in K if k.startswith('d-')];G=['trainer','tasks','exercises']+[k for k in K if k.startswith(('u-','l-','old-','eg-','r-'))]
    if len(sys.argv)>3:P=[k for k in P if k in sys.argv[3:]];G=[k for k in D+G if k in sys.argv[3:]];D=[]
    def tap(s):g.touchscreen.tap(*g.evaluate(XY,s))
    for k in P+D[::6]+G:
        g.evaluate("k=>nav.go(k)",k);g.wait_for_timeout(700)
        g.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        try:g.wait_for_function("()=>{const e=$('.play .bd');return e&&e.bd&&e.bd.movable&&!e.bd.onTap}",timeout=4000)
        except Exception:stat.setdefault('без хода',[]).append(k);continue
        g.evaluate("()=>{const r=$('.play .bd').getBoundingClientRect();scrollBy(0,r.top-130)}");g.wait_for_timeout(120)
        for s in g.evaluate("()=>{const d=$('.play .bd').bd;return Object.keys(d.pos).filter(q=>d.pos[q][0]===d.movable)}"):
            tap(s);r=g.evaluate("()=>{const d=$('.play .bd').bd;return {sel:d.sel,n:(d.dest||[]).length,way:$$('.play .sqs .way').length,t:d.pos[d.sel]}}")
            if r['sel']!=s:bad.append((k,s,'не выбралась',r))
            elif not r['n'] and not r['way']:bad.append((k,s,'не видно ни одного поля',r))
            elif r['n'] and r['way']:bad.append((k,s,'лишние кружки',r))
            if r['way']:stat.setdefault('без хода, поля показаны: '+r['t'][1],[]).append(k+':'+s)
            tap(s)
        if k in P:
            M=g.evaluate("k=>OLDP[k].s.split(' ').map(two)",k)
            for i in range(0,len(M),2):
                try:g.wait_for_function("()=>$('.play .bd').bd.movable",timeout=5000)
                except Exception:bad.append((k,i,'не дождались хода'));break
                f,t=M[i];tap(f);tap(t);g.wait_for_timeout(60)
            try:g.wait_for_selector('#x-again',timeout=5000);stat.setdefault('решено касаниями',[]).append(k)
            except Exception:bad.append((k,'','задача не решилась',g.evaluate("()=>$('#x-msg').innerText")))
    for x,y in stat.items():print(len(y),x,y[:6])
    print('плохо',len(bad));[print(' ',x) for x in bad[:25]];print('ошибки',E[:5]);b.close()

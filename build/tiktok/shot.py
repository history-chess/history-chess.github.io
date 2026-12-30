import sys,base64,io,json
from playwright.sync_api import sync_playwright
def page(p):
    b=p.chromium.launch(args=['--use-gl=swiftshader'] if 0 else [])
    g=b.new_context(locale='ru',viewport={'width':600,'height':900}).new_page()
    g.on('console',lambda m:print('console',m.type,m.text[:200]) if m.type=='error' else None);g.on('pageerror',lambda e:print('ERR',e))
    g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(700)
    s=open('/home/claude/site/js/film.js',encoding='utf8').read();x=open('/home/claude/build/tiktok/tt.js',encoding='utf8').read()
    a='  return {SC, CUT, CUT2, END, frame, ready, AC, badge, readyB};';assert s.count(a)==1
    s=s.replace(a,x+'\n  return {SC, CUT, CUT2, END, frame, ready, AC, badge, readyB, TT};')
    def r(a,b):
        nonlocal s
        assert s.count(a)==1,a;s=s.replace(a,b)
    # злые брови и открытый рот у говорящей фигуры
    r("if (m === 'a') ln(","if (m === 'g') ln(`M${ex - 5} ${Y - 8 + e * 2.6}L${ex + 5} ${Y - 8 - e * 2.6}`, 3.2);\n          if (m === 'a') ln(")
    r("if (m === 'v') ln(`M${X - 5} ${my - 1}q5 5 10 0`, 2.4);","if (o.say && mod(t * 5.2, 2) < 1.1) oval(X, my + 1, 4.2, 3.4 + 1.4 * abs(sin(t * 17)), '#6B1F1C', 2);\n          else if (m === 'v') ln(`M${X - 5} ${my - 1}q5 5 10 0`, 2.4);")
    r("else if (m === 'a' || m === 's')","else if (m === 'a' || m === 's' || m === 'g')")
    F='/home/claude/build/tiktok/node_modules/@fontsource/balsamiq-sans/files/'
    ff=[('cyrillic','U+0400-04FF'),('latin','U+0000-00FF,U+2010-2030')]
    css=''.join("@font-face{font-family:'Balsamiq Sans';font-weight:700;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(base64.b64encode(open(F+f'balsamiq-sans-{n}-700-normal.woff2','rb').read()).decode(),u) for n,u in ff)
    g.add_style_tag(content=css);g.add_script_tag(content=s)
    g.evaluate("""async()=>{await Promise.all([document.fonts.load("700 40px 'Balsamiq Sans'",'Привет abc'),document.fonts.load("700 40px 'HC Brand'",'History')]);await Film.TT.ready();window.CV=document.createElement('canvas');CV.width=1080;CV.height=1920}""")
    return b,g
def jpg(g,id,t,q=.93):
    d=g.evaluate("([i,t,q])=>{Film.TT.frame(CV,i,t);return CV.toDataURL('image/jpeg',q)}",[id,t,q]);return base64.b64decode(d.split(',')[1])
if __name__=='__main__':
    from PIL import Image
    with sync_playwright() as p:
        b,g=page(p);id=sys.argv[1];T=[float(x) for x in sys.argv[2].split(',')]
        I=[Image.open(io.BytesIO(jpg(g,id,t))).resize((360,640)) for t in T]
        n=min(5,len(I));r=-(-len(I)//n);W=Image.new('RGB',(n*364,r*644),'white')
        for i,m in enumerate(I):W.paste(m,((i%n)*364,(i//n)*644))
        W.save(sys.argv[3])

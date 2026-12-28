# Раскадровка мультиков: python3 filmsheet.py wide|tall id,id t,t,t
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
wide=sys.argv[1]=='wide';T=[float(x) for x in sys.argv[3].split(',')];w,h=(480,270) if wide else (240,300)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ОШИБКА',e))
    g.goto('http://localhost:8123/index.html');g.wait_for_function("typeof T!=='undefined'&&T&&window.LANG");g.evaluate("loadScript('js/film.js')");g.wait_for_function('window.Film')
    ids=g.evaluate('Object.keys(Film.SC)') if sys.argv[2]=='all' else sys.argv[2].split(',');W=Image.new('RGB',(len(T)*(w+4),len(ids)*(h+4)),(255,255,255))
    for r,k in enumerate(ids):
        for c,t in enumerate(T):
            d=g.evaluate("async([k,t,w,h])=>{await Film.ready(k);const c=document.createElement('canvas');c.width=w*2;c.height=h*2;try{Film.frame(c,k,t)}catch(e){return 'ERR '+k+' '+t+' '+e.stack.slice(0,300)}return c.toDataURL('image/jpeg',.9)}",[k,t,w,h])
            if d.startswith('ERR'):print(d);continue
            W.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).resize((w,h)),(c*(w+4),r*(h+4)))
    b.close()
W.save('/tmp/ft/film.png')

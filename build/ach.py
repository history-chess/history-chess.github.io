# Рисует награды из js/film.js: python3 ach.py [sheet] — лист для просмотра, без аргумента — файлы img/ach/*.webp
import sys,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=1700,height=1300));g.on('pageerror',lambda e:print('ОШИБКА',e))
    g.goto('http://localhost:8123/index.html');g.wait_for_function("typeof T!=='undefined'&&T&&window.LANG");g.evaluate("loadScript('js/film.js')");g.wait_for_function('window.Film');g.wait_for_timeout(500)
    ids=g.evaluate('Object.keys(Film.AC)')
    sheet='sheet' in sys.argv;T=[float(x) for x in sys.argv[2:]] or [2.9];I=[]
    for k in ids:
        for t in (T if sheet and len(sys.argv)>2 else [g.evaluate('k=>Film.AC[k].s||2.9',k)]):
            d=g.evaluate("async([k,t,n])=>{await Film.readyB(k);const c=document.createElement('canvas');c.width=c.height=n;try{Film.badge(c,k,t)}catch(e){return 'ERR '+k+' '+e.message}return c.toDataURL('image/png')}",[k,t,240 if sheet else 512])
            if d.startswith('ERR'):print(d);continue
            I.append((k,Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))))
    b.close()
if sheet:
    n=8 if len(T)==1 else len(T)*2;W=Image.new('RGB',(n*246,((len(I)+n-1)//n)*246),(244,239,231))
    for i,(k,m) in enumerate(I):W.paste(m,((i%n)*246+3,(i//n)*246+3),m)
    W.save('/tmp/ft/ach.png')
else:
    import os
    O='/home/claude/site/img/ach/';os.makedirs(O,exist_ok=True)
    for k,m in I:m.resize((256,256),Image.LANCZOS).save(f'{O}{k}.webp',quality=82,method=6)
    print(len(I),sum(os.path.getsize(O+f) for f in os.listdir(O)))

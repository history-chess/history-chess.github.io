from playwright.sync_api import sync_playwright
import base64,io,os
from PIL import Image
T=dict(india=3.1,baghdad=3.6,china=3.3,spain=3.6,renaissance=3.2,enlight=3,romantic=3.2,vienna=3.2,golden=3,coldwar=1.5,machines=6.9,phil=3.4,home=2.4)
O='/home/claude/site/img/film/';os.makedirs(O,exist_ok=True);tot=0
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.goto('http://localhost:8123/index.html');g.wait_for_function('window.T||document.querySelector("#owl")');g.add_script_tag(url='/js/film.js?x=2')
    for k,t in T.items():
        s=g.evaluate('''async([k,t])=>{await Film.ready(k,900);const c=document.createElement('canvas');c.width=1920;c.height=1080;Film.frame(c,k,t);return c.toDataURL('image/png')}''',[k,t])
        im=Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')
        for n,w,q in(('',1200,80),('-s',480,78)):
            f=f'{O}{k}{n}.webp';im.resize((w,w*9//16),1).save(f,quality=q,method=6);tot+=os.path.getsize(f)
print(round(tot/1e3),'КБ')

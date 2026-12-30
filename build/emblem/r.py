from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import io,os
O='/home/claude/out/History Chess эмблема.png'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(viewport={'width':1080,'height':1080},device_scale_factor=2).new_page()
    import base64;h=open('e.html',encoding='utf8').read().replace('http://127.0.0.1:8123/fonts/brand.woff2','data:font/woff2;base64,'+base64.b64encode(open('/home/claude/site/fonts/brand.woff2','rb').read()).decode());open('/tmp/em.html','w',encoding='utf8').write(h);g.on('pageerror',lambda e:print(e));g.goto('file:///tmp/em.html');g.wait_for_function("document.title==='ok'");g.wait_for_timeout(300)
    I=Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1080,1080),Image.LANCZOS);I.save(O,optimize=True);print(os.path.getsize(O))
m=Image.new('L',(1080,1080),0);ImageDraw.Draw(m).ellipse((0,0,1079,1079),fill=255)
W=Image.new('RGB',(1500,760),'white');W.paste(I.resize((740,740)),(10,10));c=I.copy();x=770
for z in(400,160,64):
    q=I.resize((z,z),Image.LANCZOS);W.paste(q,(x,20),m.resize((z,z)));x+=z+20
W.save('/tmp/em.png')

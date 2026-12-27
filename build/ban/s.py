from playwright.sync_api import sync_playwright
from PIL import Image
S='/home/claude/build/ban/'
with sync_playwright() as p:
    b=p.chromium.launch()
    def shot(w,h,l,items,out,dark=False,cols=1):
        c=b.new_context(viewport={'width':w,'height':h},locale=l,color_scheme='dark' if dark else 'light');g=c.new_page();ims=[]
        for route,slot,k in items:
            g.goto('http://127.0.0.1:8123/#'+route);g.reload();g.wait_for_timeout(700)
            g.evaluate("([s,k])=>document.querySelector('.ne-'+s).replaceWith(HOUSE.make(k,s))",[slot,k]);e=g.locator('.ne-'+slot).first;e.scroll_into_view_if_needed();g.wait_for_timeout(350)
            e.screenshot(path=S+'x.png');ims.append(Image.open(S+'x.png').convert('RGB').copy())
        c.close();return ims
    A=shot(1280,900,'ru',[('','home','europe'),('exercises','exercises','articles'),('','footer','news')],'')
    B=shot(1280,900,'zh-CN',[('tasks','tasks',k) for k in('europe','articles','news')],'')
    C=shot(390,844,'ru',[('','home','europe'),('exercises','exercises','articles'),('','footer','news')],'')
    D=shot(390,844,'zh-CN',[('','home','news'),('','footer','articles')],'');E=shot(390,844,'hi',[('','home','articles'),('','footer','europe')],'')
    F=shot(800,900,'it',[('','home','europe'),('','home','articles')],'')
    def pack(rows,out):
        W=max(sum(i.width+14 for i in r) for r in rows);H=sum(max(i.height for i in r)+14 for r in rows);o=Image.new('RGB',(W,H),'#F4EFE7');y=0
        for r in rows:
            x=0
            for i in r:o.paste(i,(x,y));x+=i.width+14
            y+=max(i.height for i in r)+14
        o.save(S+out)
    pack([[A[0]],[A[1]],[A[2]],B],'wide.png');pack([C[:2],[C[2],D[0]],[D[1],E[0]],[E[1]],[F[0]],[F[1]]],'slim.png')

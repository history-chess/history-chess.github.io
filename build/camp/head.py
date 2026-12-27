from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    for l in ['ru','de','it','hi','zh','en']:
      for H in (800,390):
        for w in [320,360,390,430,560,640,768,800,900,1000,1100,1280]:
            c=b.new_context(viewport={'width':w,'height':H},locale=l,reduced_motion='reduce');c.add_init_script(f"localStorage['caissa-1']=JSON.stringify({{lang:'{l}'}})");g=c.new_page();g.goto('http://127.0.0.1:8123/#campaigns');g.wait_for_timeout(500)
            r=g.evaluate("[document.documentElement.scrollWidth,$('.head-in').getBoundingClientRect().height,...[...$('.head-in').children].map(e=>Math.round(e.getBoundingClientRect().right))]")
            ov=g.evaluate("(()=>{const L=[$('.brand'),...$$('.nav a'),$('.mus'),$('.lang')].map(e=>e.getBoundingClientRect());for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)return [i,j]}return 0})()")
            if r[0]>w or (ov and (H==800 or w>=560)) or max(r[2:])>w:print(l,w,H,r,ov)
            if l=='ru' and H==800 and w in(320,390,640,800,1000):g.screenshot(path=f'/tmp/fl/h{w}.png',clip={'x':0,'y':0,'width':w,'height':130});I.append(Image.open(f'/tmp/fl/h{w}.png'))
            c.close()
    W=Image.new('RGB',(1000,5*135),'white');[W.paste(im,(0,i*135)) for i,im in enumerate(I)];W.save('/tmp/fl/h.png');b.close()

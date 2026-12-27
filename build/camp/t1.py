import sys
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as p:
    b=p.chromium.launch();I=[]
    for l,k,w in [x.split(':') for x in sys.argv[2:]]:
        g=b.new_context(locale=l,viewport={'width':int(w),'height':850}).new_page();g.on('pageerror',lambda e:print('ERR',k,e));g.on('console',lambda m:m.type in('error','warning') and print('C',k,m.text[:200]));g.goto(f'http://127.0.0.1:8123/#{k}');g.wait_for_timeout(1900);g.screenshot(path='/tmp/s.png',full_page=True);I.append(Image.open('/tmp/s.png').convert('RGB'));print(k,I[-1].size)
    H=min(int(2600),max(i.height for i in I));o=Image.new('RGB',(sum(i.width+12 for i in I),H),'#888');x=0
    for i in I:o.paste(i.crop((0,0,i.width,min(H,i.height))),(x,0));x+=i.width+12
    o.save(sys.argv[1])

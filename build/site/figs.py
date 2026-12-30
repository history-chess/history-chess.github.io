# Картинка для ссылки на каждого соперника: og/<язык>/<ключ>.jpg. Запуск при новых портретах или именах, сайт должен работать на 8123
from playwright.sync_api import sync_playwright
import os,io,sys
from PIL import Image
R='/home/claude/site/og'
Q={'ru':'Ваш ход','en':'Your move','de':'Sie sind am Zug','it':'Tocca a te','hi':'आपकी चाल','zh':'该你走了'}
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in sys.argv[1:] or list(Q):
        os.makedirs(f'{R}/{l}',exist_ok=True)
        g=b.new_context(locale=l,viewport={'width':1200,'height':630}).new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1300)
        assert g.evaluate('S.lang')==l
        ids=g.evaluate('ALLD.map(d=>d.id)')
        g.evaluate("document.body.innerHTML='<div id=og></div>'")
        g.add_style_tag(content="""#og{position:fixed;inset:0;background:#1A1611;color:#F3EADB;overflow:hidden}
#og .f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.34}
#og .s{position:absolute;inset:0;background:linear-gradient(90deg,rgba(26,22,17,.35),#1A1611 62%)}
#og .p{position:absolute;left:62px;top:84px;width:430px;height:430px}
#og .t{position:absolute;left:552px;right:56px;top:62px;bottom:64px;display:flex;flex-direction:column;justify-content:center;gap:16px}
#og .hero-n{font-size:46px;margin:0 0 10px}
#og h1{font:700 84px/1.02 var(--display);margin:0;color:#ECD8A2;text-wrap:balance}
#og .r{font:500 32px/1.25 var(--display);color:#BBAF9C;margin:0}
#og .q{font-style:italic;font-size:36px;line-height:1.25;margin:4px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
#og .b{align-self:flex-start;margin-top:14px;padding:12px 30px 14px;font:700 36px/1.1 var(--display);background:linear-gradient(100deg,#a9874a,#e3cc97 50%,#b8965a);color:#1A1611;border-radius:3px}
#og .meander{position:absolute;left:0;right:0;bottom:0;margin:0}""")
        n=0
        for i in ids:
            g.evaluate("""([i,q])=>{const d=duOf(i),p=duP(d),e=document.getElementById('og'),s=d.m?p.r:p.hi;
              e.innerHTML=`<img class="f" src="${Dare.film(d)}"><div class="s"></div><img class="p" src="${ROOT}img/${i}.svg"><div class="t"><p class="hero-n">History Chess</p><h1>${p.n}</h1><p class="r">${p.y}</p><p class="q">${s}</p><span class="b">${q}</span></div><div class="meander"></div>`;
              const h=e.querySelector('h1');let z=84;while((h.scrollWidth>h.clientWidth||h.offsetHeight>190)&&z>44)h.style.fontSize=(z-=4)+'px';
              return Promise.all([...e.querySelectorAll('img')].map(x=>x.decode().catch(()=>0)))}""",[i,Q[l]])
            g.wait_for_timeout(40)
            Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'{R}/{l}/{i}.jpg',quality=82,optimize=True,progressive=True);n+=1
        print(l,n,round(sum(os.path.getsize(f'{R}/{l}/{f}') for f in os.listdir(f'{R}/{l}'))/1e6,1),'МБ',flush=True)

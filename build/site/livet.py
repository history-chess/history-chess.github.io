import sys,random,json
from playwright.sync_api import sync_playwright
from PIL import Image
U='http://127.0.0.1:8131'
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def new(l='en',js=True,w=1200,**k):
        c=b.new_context(locale=l,viewport={'width':w,'height':850},java_script_enabled=js,**k);c.route('**cloudflareinsights**',lambda r:r.abort());g=c.new_page()
        g.on('pageerror',lambda e:E.append(str(e)[:200]));g.on('response',lambda r:r.status>=400 and E.append(f'{r.status} {r.url}'));return g
    # прямой вход на случайные страницы: содержимое то же, язык тот же
    M=[u for l in ['ru','en','de','it','hi','zh'] for u in __import__('re').findall(r'<loc>https://history-chess.github.io(.*?)</loc>',open(f'/home/claude/history-chess.github.io/sitemap-{l}.xml').read())]
    random.seed(4);g=new();bad=0
    for u in random.sample(M,70):
        g.goto(U+u)
        try:g.wait_for_function("document.querySelector('#ref')||document.querySelector('.is-home')",timeout=8000)
        except Exception:print('ЖДАЛ',u,g.evaluate("[$('#ref'),document.body.innerText.length,$('#view').innerHTML.slice(0,200)]"));continue
        g;g.wait_for_timeout(120)
        r=g.evaluate("[location.pathname,document.documentElement.lang.slice(0,2),document.title,$('link[rel=canonical]').href,$$('.nav a').map(a=>a.getAttribute('href')).join(),$$('#view h1').length]")
        if r[0]!=u or r[1]!=u[1:3] or not r[3].endswith(u) or '/'+u[1:3]+'/play/' not in r[4] or r[5]!=1:bad+=1;print('BAD',u,r)
    print('прямой вход: плохих',bad)
    g=new('de');g.goto(U+'/');g.wait_for_timeout(1500);print('корень, немец:',g.evaluate("[location.pathname,document.documentElement.lang,document.title,$('link[rel=canonical]').href,document.documentElement.className]"))
    g.click('.nav a >> nth=1');g.wait_for_timeout(700);print('клик:',g.url);g.click('#lang-btn');g.click('#lang-list [data-lang=it]');g.wait_for_timeout(900);print('язык:',g.url,g.title())
    g.go_back();g.wait_for_timeout(700);print('назад:',g.url,g.title());g.go_back();g.wait_for_timeout(700);print('назад:',g.url,g.title())
    g.goto(U+'/#ob-italian');g.wait_for_timeout(1200);print('старая ссылка:',g.url,g.title())
    g.goto(U+'/ru/play/');g.wait_for_timeout(1200);g.evaluate("document.querySelector('[data-sq=e2],.board')!==null")
    print('движок:',g.evaluate("Engine.search(START,{go:'depth 8',tag:'t'}).then(r=>r.best)"))
    g.evaluate("location.hash='theme-e'");g.wait_for_timeout(1500);print('внутренний переход:',g.url)
    r=g.goto(U+'/ru/net-takoy/');print('404:',r.status,g.title())
    print('ошибки:',[e for e in E if 'net-takoy' not in e][:8])
    I=[]
    for u in ['/ru/openings/italian-game/','/en/','/zh/history/chess-pieces/','/ru/net/']:
        g=new('ru',js=False);
        try:g.goto(U+u)
        except Exception as e:print(e)
        g.wait_for_timeout(400);g.screenshot(path='/tmp/n.png',full_page=True);I.append(Image.open('/tmp/n.png').convert('RGB'))
    H=2400;o=Image.new('RGB',(sum(i.width+12 for i in I),H),'#888');x=0
    for i in I:o.paste(i.crop((0,0,i.width,min(H,i.height))),(x,0));x+=i.width+12
    o.resize((o.width//3,H//3)).save('/tmp/nojs.png')

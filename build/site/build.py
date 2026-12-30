# Сборка сайта: исходники -> готовые страницы всех разделов на шести языках, карта сайта, номера версий.
# Запуск: python3 build.py [--only ключ,ключ] ; результат сразу в клоне репозитория
import os,re,sys,json,hashlib,shutil,subprocess,datetime,threading,http.server,functools,time
from playwright.sync_api import sync_playwright
S='/home/claude/site';R='/home/claude/history-chess.github.io';B='https://history-chess.github.io';HERE=os.path.dirname(os.path.abspath(__file__))
L=['ru','en','de','it','hi','zh'];HL={'zh':'zh-Hans'};OG={'ru':'ru_RU','en':'en_US','de':'de_DE','it':'it_IT','hi':'hi_IN','zh':'zh_CN'}
KEY='b7c1e94fd25a4c0e8a63f0d9275be418'
only=sys.argv[sys.argv.index('--only')+1].split(',') if '--only' in sys.argv else None
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s):os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(s)
# 1. файлы
if not only:
    for d in L+['js','css','lang','data','fonts']:shutil.rmtree(f'{R}/{d}',ignore_errors=True)
for d,_,F in os.walk(S):
    for f in F:
        r=os.path.relpath(os.path.join(d,f),S)
        if r=='index.html':continue
        os.makedirs(os.path.dirname(f'{R}/{r}') or R,exist_ok=True);shutil.copy(f'{S}/{r}',f'{R}/{r}')
h=lambda p:hashlib.sha256(open(f'{R}/{p}','rb').read()).hexdigest()[:8]
T=rd(f'{S}/index.html');T=re.sub(r'<meta name="claude:search".*?>\n?','',T)
JS=re.findall(r'<script src="([^"]+)"></script>',T);CSS=re.findall(r'<link rel="stylesheet" href="([^"]+)">',T)
for p in(f'{R}/css/fonts.css',f'{R}/css/zh.css'):wr(p,re.sub(r'\.\./fonts/([\w-]+\.woff2)',lambda m:f'../fonts/{m[1]}?v={h("fonts/"+m[1])}',rd(p)))
# рисунки фигур и досок получают общий номер версии: повторный визит берёт их с устройства, не спрашивая сервер
IV='?v='+hashlib.sha256(b''.join(open(f'{d}/{f}','rb').read() for x in('pc','tx') for d,_,F in sorted(os.walk(f'{R}/img/{x}')) for f in sorted(F))).hexdigest()[:8]
for f in os.listdir(f'{R}/css'):wr(f'{R}/css/{f}',re.sub(r'(/img/(?:pc|tx)/[\w/-]+\.webp)',lambda m:m[1]+IV,rd(f'{R}/css/{f}')))
a="const IMGV = '';";b=rd(f'{R}/js/boards.js');assert b.count(a)==1;wr(f'{R}/js/boards.js',b.replace(a,f"const IMGV = '{IV}';"))
# 2. один скрипт и одни стили вместо тридцати файлов; ads.js остаётся отдельным, его правят руками
esb=lambda a,ext:subprocess.run([f'{HERE}/node_modules/.bin/esbuild',f'--loader={ext}','--minify-whitespace','--minify-syntax','--charset=utf8'],input=a,capture_output=True,text=True,check=True).stdout
app=[f for f in JS if f!='ads.js'];wr(f'{R}/js/app.js',''.join(esb(rd(f'{R}/{f}'),'js').rstrip().rstrip(';')+';\n' for f in app));wr(f'{R}/css/app.css',esb('\n'.join(rd(f'{R}/{f}') for f in CSS),'css'))
wr(f'{R}/js/film.js',esb(rd(f'{R}/js/film.js'),'js'))  # мультики: отдельный файл, грузится по нажатию
subprocess.run(['node','--check',f'{R}/js/app.js'],check=True)
HIDE={'profile'}  # страница нужна посетителю, а не поиску
for f in app:
    if f not in('js/variants.js','js/film.js') and not f.startswith('lib/'):os.remove(f'{R}/{f}')
for f in CSS:os.remove(f'{R}/{f}')
for f in os.listdir(f'{R}/css'):
    if f!='app.css':wr(f'{R}/css/{f}',esb(rd(f'{R}/css/{f}'),'css'))
D=[f'{d}/{f}' for d in('lang','data','css') for f in sorted(os.listdir(f'{R}/{d}')) if f!='app.css']+['js/variants.js','js/film.js','snd/board.mp3']
FV=json.dumps({f:h(f) for f in D},separators=(',',':'))
V=h('js/app.js')+h('css/app.css')+hashlib.sha256(FV.encode()).hexdigest()[:4]
# 3. шаблон
T=re.sub(r'<link rel="stylesheet"[^>]*>\n?','',T);T=re.sub(r'<script src=[^>]*></script>\n?','',T)
T=T.replace('</body>','@@END@@</body>') if '</body>' in T else T+'@@END@@'
HEAD=f'''<link rel="icon" href="/icon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#1A1611">
<link rel="stylesheet" href="/css/app.css?v={h('css/app.css')}">
<script>window.ROOT='/';window.PATHS=1;window.FV={FV}</script>
'''
SCR=f'''<script defer src="/ads.js?v={h('ads.js')}"></script>
<script defer src="/js/app.js?v={h('js/app.js')}"></script>
<!-- Счётчик посещений: Cloudflare Web Analytics -->
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token":"934d8a75c13848fd820594295ddda074"}}'></script>
'''
# шрифты первого экрана запрашиваются сразу, чтобы текст не перерисовывался
FONT={'ru':['ebg-ru','cg-ru','brand'],'hi':['tiro-hi','brand'],'zh':['sc4-0','sc7-0','brand']}
fonts=lambda l:''.join(f'<link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/{f}.woff2?v={h("fonts/"+f+".woff2")}">\n' for f in FONT.get(l,['ebg-la','cg-la','brand']))
esc=lambda s:s.replace('&','&amp;').replace('"','&quot;').replace('<','&lt;')
NL='\n'
# картинка для ссылки: у соперников (site/figs.py), кампаний и рукописи своя, у остальных страниц общая на язык
ogi=lambda l,k:f'og/{l}/{k[2:]}.jpg' if k[:2]=='d-' and os.path.exists(f'{R}/og/{l}/{k[2:]}.jpg') else f'img/film/og-{k[2:]}.jpg' if os.path.exists(f'{R}/img/film/og-{k[2:]}.jpg') and k[:2]=='c-' else 'img/ms/og.jpg' if k=='alfonso' or k.startswith('cl-ms') else 'share-'+l+'.png' if os.path.exists(R+'/share-'+l+'.png') else 'share.png'
def page(l,k,q,root=False):
    u=lambda x:B+(f'/{x}/'+(SL[k]+'/' if k else ''))
    own=B+'/' if root else u(l);alt=''.join(f'<link rel="alternate" hreflang="{HL.get(x,x)}" href="{u(x)}">\n' for x in L)+f'<link rel="alternate" hreflang="x-default" href="{u("en") if k else B+"/"}">\n'
    s=T;s=re.sub(r'<html[^>]*>',f'<html lang="{HL.get(l,l)}">',s,count=1);s=re.sub(r'<title>.*?</title>\n?','',s,flags=re.S);s=re.sub(r'<meta name="description"[^>]*>\n?','',s)
    m=f'''<title>{esc(q["t"])}</title>
<meta name="description" content="{esc(q["d"])}">
<link rel="canonical" href="{own}">
{alt}<meta property="og:type" content="{'website' if not k else 'article'}">
<meta property="og:site_name" content="History Chess">
<meta property="og:title" content="{esc(q["t"])}">
<meta property="og:description" content="{esc(q["d"])}">
<meta property="og:url" content="{own}">
<meta property="og:locale" content="{OG[l]}">{NL+'<meta name="robots" content="noindex">' if k in HIDE else ''}
<meta property="og:image" content="{B}/{ogi(l,k)}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld(l,k,q,own),ensure_ascii=False,separators=(',',':')).replace('</','<\\/')}</script>
{fonts(l)}'''+HEAD+(f'<link id="css-zh" rel="stylesheet" href="/css/zh.css?v={h("css/zh.css")}">\n' if l=='zh' else '')+f'<link rel="preload" as="script" fetchpriority="low" href="/lang/{l}.js?v={h(f"lang/{l}.js")}">\n'
    if k=='history' or k.startswith('hi-'):m+=f'<link rel="preload" as="script" href="/lang/hist-{l}.js?v={h(f"lang/hist-{l}.js")}">\n'
    if root:m+=f"<script>try{{var s=JSON.parse(localStorage['caissa-1']||'{{}}').lang,g=s||(navigator.language||'en').slice(0,2);if(g!=='en'){{var c=document.documentElement.classList;c.add('wait-lang');setTimeout(function(){{c.remove('wait-lang')}},3500)}}}}catch(e){{}}</script>\n"
    s=s.replace('</head>',m+'</head>',1)
    s=s.replace('>К содержанию</a>',f'>{SKIP[l]}</a>',1);s=re.sub(r'<header class="site-head">.*?</header>',lambda _:q['head'],s,count=1,flags=re.S);s=re.sub(r'<main id="view"[^>]*></main>',lambda _:f'<main id="view" tabindex="-1" data-lz class="{q["cls"]}">{q["view"]}</main>',s,count=1)
    s=re.sub(r'<footer class="foot">.*?</footer>',lambda _:q['foot'],s,count=1,flags=re.S);s=s.replace('@@END@@',SCR)
    return s
def ld(l,k,q,own):
    hl=HL.get(l,l);org={'@type':'Organization','@id':B+'/#org','name':'History Chess','url':B+'/','logo':B+'/icon.png'};G=[]
    if not k:
        G+=[{'@type':'WebSite','@id':B+'/#site','name':'History Chess','url':B+'/','inLanguage':[HL.get(x,x) for x in L],'publisher':{'@id':B+'/#org'}},org,
            {'@type':'WebApplication','name':'History Chess','url':own,'applicationCategory':'EducationalApplication','operatingSystem':'Any','browserRequirements':'JavaScript','inLanguage':hl,'isAccessibleForFree':True,'description':q['d'],'offers':{'@type':'Offer','price':'0','priceCurrency':'EUR'}}]
    else:
        C=[('History Chess',f'{B}/{l}/')]+[(n,f'{B}/{l}/{SL[x]}/') for x,n in q['crumb']]+[(q['n'],own)]
        G.append({'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':x} for i,(n,x) in enumerate(C)]})
        kind=k.split('-')[0];base={'name':q['n'],'headline':q['n'],'description':q['d'],'url':own,'inLanguage':hl,'isAccessibleForFree':True,'publisher':org}
        if kind in('hi','mg','g','era') and k!='hi-elo':G.append({'@type':'Article','author':org,'image':B+'/share.png','mainEntityOfPage':own,**base})
        elif k=='hi-elo':G.append({'@type':'WebApplication','applicationCategory':'UtilitiesApplication','operatingSystem':'Any','offers':{'@type':'Offer','price':'0','priceCurrency':'EUR'},**{a:b for a,b in base.items() if a!='headline'}})
        elif '-' in k:G.append({'@type':'LearningResource','learningResourceType':'Exercise' if kind not in('l','ob','op') else 'Lesson','educationalUse':'practice','about':{'@type':'Thing','name':'Chess'},**base})
        else:G.append({'@type':'CollectionPage',**{a:b for a,b in base.items() if a!='headline'}})
    return {'@context':'https://schema.org','@graph':G}
# 4. сервер: незнакомый адрес получает заготовку, и сайт рисует страницу сам
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k):super().__init__(*a,directory=R,**k)
    def log_message(s,*a):pass
    def do_GET(s):
        p=s.path.split('?')[0]
        if p.endswith('/'):
            b=(re.sub(r'<html[^>]*>','<html lang="ru">',T,count=1).replace('</head>',HEAD+'</head>').replace('@@END@@',re.sub(r'<script defer src="https:.*?</script>\n','',SCR))).encode();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8');s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
        else:super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8140),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
SNAP=rd(f'{HERE}/snap.js');OUT={};SKIP={}
with sync_playwright() as pw:
    b=pw.chromium.launch();E=[];first=True
    for l in L:
        c=b.new_context(locale=l,viewport={'width':1280,'height':900},reduced_motion='reduce');g=c.new_page();g.on('pageerror',lambda e:E.append(f'{l} {e}'));g.on('response',lambda r:r.status>=400 and E.append(f'{l} {r.status} {r.url}'))
        g.goto(f'http://127.0.0.1:8140/{l}/');g.wait_for_function("window.LANG&&document.querySelector('#view').children.length");g.wait_for_timeout(500);g.add_script_tag(content=SNAP)
        if first:SL=g.evaluate('SLUGS');KK=['']+list(SL);first=False
        SKIP[l]=g.evaluate('T.skip')
        for k in (only or KK):OUT[l,k]=g.evaluate('k=>snap(k)',k)
        c.close();print(l,len([1 for x in OUT if x[0]==l]),flush=True)
    b.close()
print('ошибок:',len(E),E[:6])
# 5. запись; дата меняется только у изменившихся страниц
lm=f'{R}/tools/lastmod.json';LM=json.load(open(lm)) if os.path.exists(lm) else {};today=datetime.date.today().isoformat();new=0;size=0
for (l,k),q in OUT.items():
    s=page(l,k,q);wr(f'{R}/{l}/'+(SL[k]+'/' if k else '')+'index.html',s);size+=len(s.encode())
    a=f'/{l}/'+(SL[k]+'/' if k else '');z=hashlib.sha256((q['t']+q['d']+re.sub(r'<[^>]+>','',q['view'])).encode()).hexdigest()[:12]
    if k not in HIDE and LM.get(a,['',''])[0]!=z:LM[a]=[z,today];new+=1
if ('en','') in OUT:wr(f'{R}/index.html',page('en','',OUT['en',''],True));LM['/']=[LM['/en/'][0],LM['/en/'][1]]
if not only:
    live={f'/{l}/'+(SL[k]+'/' if k else '') for l in L for k in KK if k not in HIDE}|{'/'};LM={k:v for k,v in LM.items() if k in live}
wr(lm,json.dumps(LM,indent=0,sort_keys=True))
u=lambda l,k:f'/{l}/'+(SL[k]+'/' if k else '')
for l in L:
    o='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    for k in KK:
        if u(l,k) in LM:o+=f'<url><loc>{B}{u(l,k)}</loc><lastmod>{LM[u(l,k)][1]}</lastmod>'+''.join(f'<xhtml:link rel="alternate" hreflang="{HL.get(x,x)}" href="{B}{u(x,k)}"/>' for x in L)+f'<xhtml:link rel="alternate" hreflang="x-default" href="{B}{u("en",k) if k else "/"}"/></url>\n'
    wr(f'{R}/sitemap-{l}.xml',o+'</urlset>\n')
wr(f'{R}/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<sitemap><loc>{B}/sitemap-{l}.xml</loc><lastmod>{max(v[1] for a,v in LM.items() if a.startswith(f"/{l}/"))}</lastmod></sitemap>\n' for l in L)+'</sitemapindex>\n')
wr(f'{R}/robots.txt',f'User-agent: *\nAllow: /\nDisallow: /tools/\n\nSitemap: {B}/sitemap.xml\n');wr(f'{R}/{KEY}.txt',KEY)
N={'ru':'Такой страницы нет','en':'Page not found','de':'Diese Seite gibt es nicht','it':'Pagina non trovata','hi':'यह पेज नहीं मिला','zh':'找不到页面'};M={l:[(OUT[l,k]['n'],u(l,k)) for k in('trainer','tasks','openings','masters','history')] for l in L} if not only else None
if M:wr(f'{R}/404.html',f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 | History Chess</title><link rel="icon" href="/icon-48.png"><link rel="stylesheet" href="/css/app.css?v={h('css/app.css')}"></head><body><header class="site-head"><div class="head-in"><a class="brand" href="/"><span class="seal" aria-hidden="true">H</span><span class="brand-name">History Chess</span></a></div></header><main class="cat"><h1 class="brand-name" style="font-size:4rem">404</h1>'''+''.join(f'<section lang="{HL.get(l,l)}" style="margin-top:1.4rem"><h2 style="font-size:1.35rem"><a href="/{l}/">{N[l]}</a></h2><p>'+' · '.join(f'<a href="{a}">{n}</a>' for n,a in M[l])+'</p></section>' for l in L)+'</main></body></html>')
print('страниц',len(OUT),'изменилось',new,'вес',round(size/1e6,1),'МБ, в среднем',round(size/len(OUT)/1e3),'КБ')

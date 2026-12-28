# Обход собранного сайта: битые ссылки и файлы, якоря, заголовки, описания, hreflang, повторы id, картинки без alt, JSON-LD
import os,re,sys,json,html,collections
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote,urljoin
R=sys.argv[1] if len(sys.argv)>1 else '/home/claude/history-chess.github.io'
class P(HTMLParser):
    def __init__(s):
        super().__init__();s.l=[];s.a=[];s.ids=[];s.t='';s.d='';s.c='';s.h=[];s.h1=0;s.alt=0;s.lang='';s.ld=[];s.cur=None;s.robots='';s.btn=0;s.stack=[];s.nobtn=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        if t=='html':s.lang=a.get('lang','')
        if 'id' in a:s.ids.append(a['id'])
        if t=='a' and 'href' in a:s.a.append(a['href'])
        if t in('script','img','source','audio','video') and a.get('src'):s.l.append(a['src'])
        if a.get('srcset'):s.l+= [x.split()[0] for x in a['srcset'].split(',') if x.strip()]
        if t=='img' and 'alt' not in a:s.alt+=1
        if t=='link':
            r=a.get('rel','')
            if r=='canonical':s.c=a.get('href')
            elif r=='alternate':s.h.append((a.get('hreflang'),a.get('href')))
            elif a.get('href'):s.l.append(a['href'])
        if t=='meta':
            if a.get('name')=='description':s.d=a.get('content','')
            if a.get('name')=='robots':s.robots=a.get('content','')
            if a.get('property')=='og:image':s.l.append(a['content'])
        if t=='h1':s.h1+=1
        if t=='title' and not s.t:s.cur='t'
        if t=='script' and a.get('type')=='application/ld+json':s.cur='ld';s.ld.append('')
    def handle_endtag(s,t):
        if t in('title','script'):s.cur=None
    def handle_data(s,d):
        if s.cur=='t':s.t+=d
        elif s.cur=='ld':s.ld[-1]+=d
S='https://history-chess.github.io'
pages={}
for r,ds,fs in os.walk(R):
    if '.git' in ds:ds.remove('.git')
    for f in fs:
        if f.endswith('.html'):
            p=P();x=open(os.path.join(r,f),encoding='utf8').read();p.feed(x);p.raw=x
            u='/'+os.path.relpath(os.path.join(r,f),R).replace('index.html','');pages[u]=p
bad=collections.defaultdict(list)
def ex(u):
    p=unquote(urlsplit(u).path)
    if p.endswith('/'):return p in pages
    return os.path.isfile(R+p)
C={}
def ok(u):
    if u not in C:C[u]=ex(u)
    return C[u]
T=collections.defaultdict(list);D=collections.defaultdict(list);inn=collections.Counter()
for u,p in pages.items():
    base=S+u
    for h in set(p.a+p.l):
        if re.match(r'(mailto|data|javascript|tg):',h):continue
        f=urljoin(base,h);q=urlsplit(f)
        if q.netloc!='history-chess.github.io':
            continue
        if not ok(q.path):bad['битая'].append((u,h))
        elif q.path!=u and h in p.a:inn[q.path]+=1
        if q.fragment and q.path in pages and q.fragment not in pages[q.path].ids:bad['якорь'].append((u,h))
    if u.startswith('/google') or u=='/404.html':continue
    idx='noindex' not in p.robots
    if not p.t:bad['нет title'].append(u)
    if not p.d:bad['нет description'].append(u)
    if idx:T[p.t].append(u);D[p.d].append(u)
    if p.h1!=1:bad['h1'].append((u,p.h1))
    if p.alt:bad['alt'].append((u,p.alt))
    du=[k for k,n in collections.Counter(p.ids).items() if n>1]
    if du:bad['повтор id'].append((u,du[:5]))
    l=u.split('/')[1]
    if len(l)==2 and p.lang[:2]!=l:bad['lang'].append((u,p.lang))
    if idx and p.c!=S+u:bad['canonical'].append((u,p.c))
    for k,h in p.h:
        q=urlsplit(h).path
        if q not in pages:bad['hreflang'].append((u,h))
        elif q!=u and (S+u) not in [x for _,x in pages[q].h]:bad['hreflang без ответа'].append((u,h))
    for j in p.ld:
        try:json.loads(j)
        except Exception as e:bad['json-ld'].append((u,str(e)))
    b=re.sub(r'<(script|style)[\s\S]*?</\1>','',p.raw);b=html.unescape(re.sub(r'<[^>]+>',' ',b))
    m=re.search(r'.{0,30}(undefined|\bNaN\b|\[object|\{\d\}|\$\{).{0,30}',b)
    if m:bad['мусор в тексте'].append((u,m[0]))
    if len(p.t)>75 and l not in('zh',):bad['длинный title'].append((u,len(p.t)))
for n,X in(('повтор title',T),('повтор description',D)):
    for k,v in X.items():
        if len(v)>1:bad[n].append((k[:60],len(v),v[:3]))
sm=set()
for f in os.listdir(R):
    if f.startswith('sitemap'):sm|=set(re.findall(r'<loc>(.*?)</loc>',open(f'{R}/{f}').read()))
for u in sm:
    if u.endswith('.xml'):continue
    q=urlsplit(u).path
    if q not in pages or 'noindex' in pages[q].robots:bad['карта сайта'].append(u)
for u,p in pages.items():
    if 'noindex' not in p.robots and S+u not in sm and len(u)>1:bad['нет в карте'].append(u)
    if not inn[u] and 'noindex' not in p.robots:bad['нет входящих ссылок'].append(u)
print('страниц',len(pages))
for k,v in bad.items():print(k,len(v),v[:6])

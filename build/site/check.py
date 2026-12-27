# Проверка готовых страниц без браузера: ссылки, языки, заголовки, карта сайта
import os,re,json,collections,html
R='/home/claude/history-chess.github.io';B='https://history-chess.github.io';L=['ru','en','de','it','hi','zh'];P={}
for l in L+['']:
    for d,_,F in os.walk(f'{R}/{l}' if l else R):
        if not l and d!=R:continue
        if 'index.html' in F:P['/'+os.path.relpath(d,R).replace('.','').strip('/')+('/' if d!=R else '')]=open(d+'/index.html',encoding='utf8').read()
bad=collections.Counter();ex=collections.defaultdict(list)
def say(k,*a):
    bad[k]+=1
    if len(ex[k])<4:ex[k].append(a)
T=collections.defaultdict(dict);inb=collections.Counter();H={}
for u,s in P.items():
    l=u.split('/')[1] or 'root';t=html.unescape(re.search(r'<title>(.*?)</title>',s)[1])
    if t in T[l]:say('dup title',u,t)
    T[l][t]=u;d=re.search(r'name="description" content="(.*?)"',s)[1]
    if len(d)<(16 if l=='zh' else 50):say('short desc',u,d)
    if 'can'+re.search(r'rel="canonical" href="(.*?)"',s)[1]!='can'+B+u:say('canonical',u)
    H[u]=dict(re.findall(r'<link rel="alternate" hreflang="(.*?)" href="(.*?)"',s))
    v=s[s.index('<main'):s.index('</main>')];n=len(re.findall('<h1',v))
    if n!=1:say('h1',u,n)
    x=re.sub(r'<[^>]+>',' ',v);x=re.sub(r'\s+',' ',x)
    if len(x)<(170 if l=='zh' else 380):say('thin',u,len(x))
    for a in re.findall(r'<a [^>]*href="([^"]*)"',s):
        if a.startswith('#') and a not in('#view','#path','#eras'):say('hash',u,a)
        elif a.startswith('/'):
            if a.split('?')[0] not in P:say('dead',u,a)
            else:inb[a]+=(a!=u)
    for a in re.findall(r'(?:src|href)="(/[^"]+\.(?:js|css|png|svg|jpg|webp)[^"]*)"',s):
        if not os.path.exists(R+a.split('?')[0]):say('asset',u,a)
    try:json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',s,re.S)[1])
    except Exception as e:say('ld',u,e)
    if re.search(r'undefined|\[object O|NaN',x):say('junk',u)
for u,h in H.items():
    if len(h)!=7:say('hreflang n',u,len(h))
    for a in h.values():
        q=a[len(B):]
        if q not in P:say('hreflang dead',u,a)
        elif u!='/' and q!='/' and B+u not in H[q].values():say('hreflang back',u,a)
for u in P:
    if not inb[u] and u!='/':say('orphan',u)
S=set()
for l in L:S|=set(re.findall(r'<loc>(.*?)</loc>',open(f'{R}/sitemap-{l}.xml').read()))
if S!={B+u for u in P if u!='/'}:say('sitemap',len(S),len(P))
print('страниц',len(P),'в карте',len(S),'замечания',dict(bad))
for k in ex:print(k,ex[k])

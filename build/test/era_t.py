# Всё стоит в своём времени: годы партий, задач и соперников кампании входят в годы самой кампании; мультики — тоже. python3 era_t.py
import re
from playwright.sync_api import sync_playwright
# годы, которые в подписи не названы
SELF={'cl-ind1':(600,650),'cl-ind2':(600,650),'cl-shat1':(800,950),'cl-wheel':(900,1300),'cl-chi1':(700,1279),'cl-chi2':(700,1279),'cl-eur1':(1100,1474),'cl-eur2':(1100,1474),'l-india':(600,650),'l-china':(700,1279),'l-europe':(1283,1283),'r-phil':(1996,2017),'cl-armies':(800,900),'d-seneca':(-4,65)}
R={'I':1,'V':5,'X':10}
def rom(s):
    n=0
    for i,c in enumerate(s):n+=-R[c] if i+1<len(s) and R[c]<R[s[i+1]] else R[c]
    return n
def years(t):
    bc='до н' in t
    y=[int(x) for x in re.findall(r'(?<!\d)(\d{3,4})(?!\d)',t)]
    if y:return (min(y),max(y)) if not bc else (-max(y),-min(y))
    c=[rom(x) for x in re.findall(r'(?<![А-Яа-яA-Za-z])([IVX]+)(?=[–\s])',t)]
    if c:return ((min(c)-1)*100,max(c)*100) if not bc else (-max(c)*100,-(min(c)-1)*100)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='ru').new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1500);g.evaluate("loadScript('js/film.js')");g.wait_for_function('window.Film')
    C=g.evaluate("()=>CAMPS.map(c=>({id:c.id,y:T.cp.n[c.id][1],k:c.rows.flat().map(k=>[k,titleOf(k),Camp.sub(k)]),f:Film.SC[c.id]?Film.SC[c.id].ids.filter(x=>ALLD.some(d=>d.id===x)).map(x=>[x,duP(duOf(x)).n,duP(duOf(x)).y]):[]}))")
    bad=0;OWN={'china':(-500,1279),'phil':(-600,1900)}
    for c in C:
        a=OWN.get(c['id']) or years(c['y']);print(c['id'],c['y'],a)
        if c['id']=='machines':c['f']=[]  # Филидор там нарочно: спорит с машиной о своей ничьей
        for k,n,s in c['k']+[['мультик '+x,n,s] for x,n,s in c['f']]:
            y=SELF.get(k) or years(s)
            if k.startswith('r-') and not y:continue
            ok=y and y[0]<=a[1] and y[1]>=a[0]
            if not ok:bad+=1;print('   НЕ В СВОЁ ВРЕМЯ',k,n,s,y)
    print('замечаний',bad)

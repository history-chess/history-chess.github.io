# Все страницы: ошибки, пустые разборы, заголовки
import sys,json
from playwright.sync_api import sync_playwright
langs=sys.argv[1].split(',')
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in langs:
        g=b.new_context(reduced_motion='reduce',locale=l,viewport={'width':1200,'height':900}).new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:160]));g.on('console',lambda m:m.type in('warning','error') and E.append(m.text[:200]))
        g.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({rl:{india:1,shatranj:1,europe:1,china:1}})");g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1200)
        g.evaluate("l=>nav.lang(l)",l);g.wait_for_timeout(500)
        K=g.evaluate("['',...Object.keys(SLUG)]");seen={};n=0
        for k in K:
            E.clear();r=g.evaluate("""async k=>{const a=Ref.add;let q;Ref.add=function(x){return q=a.call(this,x)};location.hash=k||'x-none';nav.here=null;if(k==='')history.replaceState(null,'','#');route();Ref.add=a;await q;await new Promise(r=>setTimeout(r,60));const e=$('#ref');return [document.title,$('meta[name=description]').content,view.innerText.length,e?e.querySelector('.ref-b')?.innerText.length||0:-1,$$('h1').length,view.innerText.match(/undefined|NaN|\\[object|null/)?.[0]||'']}""",k)
            t,d,n0,rl,h1,bad=r
            w=[]
            if t in seen:w.append('dup title '+seen[t])
            seen[t]=k
            if len(t)>(38 if l=='zh' else 78):w.append('long title %d'%len(t))
            if not(24 if l=='zh' else 50)<=len(d)<=162:w.append('desc %d'%len(d))
            if h1!=1:w.append('h1 %d'%h1)
            if bad and k!='u-help':w.append('BAD '+bad)
            if rl<=0 and k.split('-')[0] not in('trainer','tasks','special','exercises','openings','middlegame','endgame','masters','duels','history','','era','old','d'):w.append('ref %d'%rl)
            if n0<(170 if l=='zh' else 420):w.append('text %d'%n0)
            if E or w:n+=1;print(l,k or 'HOME',w,E[:2],'|',t if 'title' in str(w) else '')
        print(l,len(K),'страниц, замечаний',n)

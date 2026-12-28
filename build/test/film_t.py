# Мультики и награды: каждый кадр рисуется без ошибок, сколько миллисекунд уходит на кадр
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ОШИБКА',e))
    g.goto('http://localhost:8123/index.html');g.wait_for_function("typeof T!=='undefined'&&T&&window.LANG");g.evaluate("loadScript('js/film.js')");g.wait_for_function('window.Film')
    print('ценность наград совпадает:',g.evaluate("Awards.G.flat().filter(([i,k])=>!Film.AC[i]||Film.AC[i].k!==k).map(x=>x[0])"),'лишние:',g.evaluate("Object.keys(Film.AC).filter(i=>!Awards.G.flat().some(x=>x[0]===i))"),'без текста:',g.evaluate("Object.values(LANG).flatMap(l=>Awards.G.flat().filter(([i])=>!l.pf.a[i]||l.pf.a[i].length!==2).map(x=>x[0]))"))
    for k in g.evaluate('Object.keys(Film.SC)'):
        r=g.evaluate('''async k=>{await Film.ready(k);const o=[];for(const [w,h] of [[780,975],[1500,844]]){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const S=[[],[],[]];for(let t=0;t<Film.END+4;t+=.083){const a=performance.now();try{Film.frame(c,k,t)}catch(e){return k+' '+t+' '+e.stack.slice(0,200)}x.getImageData(0,0,1,1);S[t<Film.CUT?0:t<Film.CUT2?1:2].push(performance.now()-a)}o.push(S.map(s=>s.sort((a,b)=>a-b)[Math.floor(s.length*.9)].toFixed(1)).join('/'))}return o.join('  ')}''',k);print(k,'мс на кадр (место/происшествие/разговор), телефон и компьютер:',r,flush=True)
    r=g.evaluate('''async()=>{const c=document.createElement('canvas');c.width=c.height=500;const o=[];for(const k in Film.AC){await Film.readyB(k);let m=0;for(let t=0;t<12;t+=.1){const a=performance.now();try{Film.badge(c,k,t)}catch(e){return k+' '+t+' '+e.stack.slice(0,200)}m=Math.max(m,performance.now()-a)}o.push([Math.round(m),k])}return o.sort((a,b)=>b[0]-a[0]).slice(0,5).join(' ')}''');print('награды, самые тяжёлые:',r)
    b.close()

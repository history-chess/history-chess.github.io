# Образцовые решения упражнений (движок) и примеры задач по темам
import json
from playwright.sync_api import sync_playwright
STUB="window.LANG&&0"
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='en').new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1500)
    th=g.evaluate("""async()=>{const o={},pool=[];for(const r of [900,1000,1100,1200,1300,1400,1500,1600,1700,1800])pool.push(...(await load('p'+r)).map(x=>({...x,r})));
      const seen=new Set;for(const c of Object.keys(THEMES)){const ok=x=>!seen.has(x.fen)&&x.moves.length<=(('cdLDEFGHIC'.includes(c))?10:7);let L=pool.filter(x=>ok(x)&&mainTheme(x.themes)===c);if(L.length<2)L=[...L,...pool.filter(x=>ok(x)&&x.themes.includes(c)&&!L.includes(x))];
        L=L.filter((_,i)=>i%Math.ceil(L.length/90)===0);// понятные примеры: средний рейтинг, есть что объяснить
        L=L.map(x=>{let n=0;try{const s=solTalk(x);n=s.L.reduce((a,y)=>a+y.t.length,0)+(s.r?40:0)}catch{}return[x,n]}).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[0]).sort((a,b)=>a.r-b.r);const pickd=[L[Math.floor(L.length*.2)],L[Math.floor(L.length*.75)]].filter((x,i,a)=>x&&a.indexOf(x)===i);pickd.forEach(x=>seen.add(x.fen));o[c]=pickd.map(x=>[x.fen,x.moves.join(' '),x.themes])}return o}""")
    print({k:len(v) for k,v in th.items() if len(v)<2})
    json.dump(th,open('/home/claude/build/seo/th.json','w'),separators=(',',':'))
    print(g.evaluate('EXERCISES.filter(e=>e.fen).length'))

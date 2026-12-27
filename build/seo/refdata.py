# Образцовые решения упражнений (движок) и примеры задач по темам
import json
from playwright.sync_api import sync_playwright
STUB="window.LANG&&0"
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='en').new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1500)
    th=g.evaluate("""async()=>{const o={},pool=[];for(const r of [900,1000,1100,1200,1300,1400,1500,1600,1700,1800])pool.push(...(await load('p'+r)).map(x=>({...x,r})));
      const seen=new Set;for(const c of Object.keys(THEMES)){const ok=x=>!seen.has(x.fen)&&x.moves.length<=(('cdLDEFGHIC'.includes(c))?10:7);let L=pool.filter(x=>ok(x)&&mainTheme(x.themes)===c);if(L.length<2)L=[...L,...pool.filter(x=>ok(x)&&x.themes.includes(c)&&!L.includes(x))];
        // понятные примеры: средний рейтинг, есть что объяснить
        L=L.map(x=>{let n=0;try{const s=solTalk(x);n=s.L.reduce((a,y)=>a+y.t.length,0)+(s.r?40:0)}catch{}return[x,n]}).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[0]).sort((a,b)=>a.r-b.r);const pickd=[L[Math.floor(L.length*.2)],L[Math.floor(L.length*.75)]].filter((x,i,a)=>x&&a.indexOf(x)===i);pickd.forEach(x=>seen.add(x.fen));o[c]=pickd.map(x=>[x.fen,x.moves.join(' '),x.themes])}return o}""")
    print({k:len(v) for k,v in th.items() if len(v)<2})
    ex=g.evaluate("""async()=>{const o={};for(const e of EXERCISES){if(!e.fen)continue;const c=new Chess(e.fen),me=c.turn(),M=[],cap=e.goal==='draw'?14:26;let cut=true;while(M.length<cap){if(c.isGameOver()){cut=false;break}const r=await Engine.search(line(e.fen,c),{go:'depth 18',tag:'z'});const m=c.move(uci(r.best));M.push(m.lan);if(m.promotion&&m.color===me&&e.goal==='win'){cut=false;break}}
      if(c.isGameOver())cut=false;while(cut&&M.length%2===0)M.pop();o[e.id]=[M.join(' '),cut?1:0]}return o}""")
    print({k:(len(v[0].split()),v[1]) for k,v in ex.items()})
    json.dump({'th':th,'ex':ex},open('/home/claude/site/data/ref.json','w'),separators=(',',':'));

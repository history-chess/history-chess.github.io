# какие знаки какой жирности видны на китайских страницах
from playwright.sync_api import sync_playwright
import glob,json,random,os
R='/home/claude/history-chess.github.io/zh/';A=sorted(os.path.dirname(f)[len(R)-4:]+'/' for f in glob.glob(R+'**/index.html',recursive=True))
A=[a.replace('//','/') for a in A];random.seed(3);P=A;O=[]
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(viewport=dict(width=390,height=844),java_script_enabled=True,locale='zh');g=c.new_page()
    g.route('**/*',lambda r:r.continue_() if r.request.resource_type in('document','stylesheet') else r.abort())
    for u in P:
        g.goto('http://127.0.0.1:8132'+u,wait_until='domcontentloaded')
        O.append([u,g.evaluate('''()=>{const o={400:new Set,700:new Set},w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode()){const e=n.parentElement;if(!e||/SCRIPT|STYLE/.test(e.tagName))continue;const s=getComputedStyle(e);if(!e.getClientRects().length)continue;const k=+s.fontWeight>=550?700:400;for(const c of n.data)if(c>'\\u2e7f')o[k].add(c)}return{400:[...o[400]].join(''),700:[...o[700]].join('')}}''')])
    b.close()
json.dump(O,open('/tmp/ft/zh.json','w'),ensure_ascii=False)
for k in('400','700'):
    n=[len(x[1][k]) for x in O];print(k,'в среднем',sum(n)/len(n),'макс',max(n),'главная',n[0],'всего разных',len(set(''.join(x[1][k] for x in O))))

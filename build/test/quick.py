# Общая заготовка: сайт в исходниках, короткие паузы ускорены в 12 раз, долгие (сторожа движка) не тронуты
from playwright.sync_api import sync_playwright
B='http://localhost:8123/index.html#'
FAST="{const st=window.setTimeout;window.setTimeout=(f,t,...a)=>st(f,t<3000?(t||0)/12:t,...a)}"
def page(b,l='ru',w=1280,h=860,state='{}',fast=True,calm=True):
    c=b.new_context(viewport=dict(width=w,height=h),locale=l,reduced_motion='reduce' if calm else 'no-preference');g=c.new_page();g.E=[]
    g.on('pageerror',lambda e:g.E.append(str(e)[:300]));g.on('console',lambda m:m.type=='error' and g.E.append(m.text[:300]))
    if fast:g.add_init_script(FAST)
    g.add_init_script("if(!localStorage['caissa-1'])localStorage['caissa-1']=JSON.stringify(Object.assign({lang:'%s',rl:{india:1,shatranj:1,europe:1,china:1}},%s))"%(l,state))
    g.goto(B);g.wait_for_function("typeof T!=='undefined'&&T&&typeof active!=='undefined'&&active");g.evaluate("window.W=ms=>new Promise(r=>setTimeout(r,ms));window.BAD=/undefined|NaN|\\[object|null\\b/;window.tx=s=>{const e=document.querySelector(s);return e?e.innerText:''}");return g

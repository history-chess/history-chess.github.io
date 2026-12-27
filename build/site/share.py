# Картинка для ссылок в мессенджерах, своя на каждом языке
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in ['ru','en','de','it','hi','zh']:
        g=b.new_context(locale=l,viewport={'width':1200,'height':630}).new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1200)
        g.evaluate("""()=>{const t=T.cp.h.t,F=['caesar','harsha','suli','alfonso','greco','napoleon','turk','morphy','fischer'].map(x=>`<img src="img/${x}.svg" style="width:112px;height:112px">`).join('');
          document.body.innerHTML=`<div style="position:fixed;inset:0;background:#1A1611;color:#F3EADB;display:grid;grid-template-rows:auto 1fr auto auto;padding:54px 60px 0"><p class="hero-n" style="font-size:66px;margin:0">History Chess</p><h1 style="font:700 ${t.length>60?64:70}px/1.1 var(--display);margin:0;align-self:center;text-wrap:balance;max-width:1040px">${t}</h1><div style="display:flex;justify-content:space-between;margin-bottom:40px">${F}</div><div class="meander" style="margin:0 -60px"></div></div>`}""")
        g.wait_for_timeout(700);g.screenshot(path=f'/home/claude/history-chess.github.io/share-{l}.png')

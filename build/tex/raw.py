# Рисунки фигур из css: каждая svg в png 1024, исходники для объёма.
import re,urllib.parse,os,sys
from playwright.sync_api import sync_playwright
CSS='/home/claude/build/tex/svg/'
S=sys.argv[1:] or 'classic medieval greece egypt china india arena alchemy forge orbit rose sky candy baghdad renaissance empire romantic vienna golden coldwar digital castile rococo'.split()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1024,'height':1024})
    for s in S:
        t=open(CSS+('pieces.css' if s=='classic' else f'set-{s}.css'),encoding='utf8').read()
        for k,u in re.findall(r'--([wb][kqrbnp]):url\("data:image/svg\+xml,(.*?)"\)',t):
            v=urllib.parse.unquote(u);os.makedirs('raw/'+s,exist_ok=True)
            g.set_content(f'<style>*{{margin:0}}html,body{{background:transparent}}img{{width:1024px;height:1024px;display:block}}</style><img src="data:image/svg+xml,{urllib.parse.quote(v)}">')
            g.wait_for_timeout(60);g.screenshot(path=f'raw/{s}/{k}.png',omit_background=True)
        print(s,len(os.listdir('raw/'+s)))
    b.close()

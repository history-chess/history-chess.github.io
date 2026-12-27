from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1260,'height':430})
    g.set_content('<body style="margin:0;background:#191410;display:flex;gap:10px">'+''.join(open(f'{n}.svg').read().replace('<svg ','<svg width="410" height="420" ',1).replace('id="','id="%d'%i).replace('url(#','url(#%d'%i).replace('href="#','href="#%d'%i) for i,n in enumerate(('ne-dome','ne-temple','ne-laurel')))+'</body>')
    g.screenshot(path='art.png')

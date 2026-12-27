from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    c=b.new_context(viewport={'width':1280,'height':1500},locale='ru');g=c.new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(900);g.locator('.ne-home').scroll_into_view_if_needed();g.wait_for_timeout(300);g.screenshot(path='/home/claude/build/ban/p1.png')
    # повторов на странице нет, ротация работает
    from collections import Counter
    C=Counter();dup=0
    for i in range(40):
        g.evaluate("h=>location.hash=h",['tasks','exercises','trainer',''][i%4]);g.wait_for_timeout(120)
        k=g.evaluate("[...document.querySelectorAll('.ne')].map(a=>a.className.split('ne-k-')[1])");dup+=len(set(k))<len(k);C.update(k)
    print('повторы',dup,C,'пустых рамок',g.locator('.ad-free').count())
    c=b.new_context(viewport={'width':390,'height':844},locale='ru',color_scheme='dark');g=c.new_page();g.goto('http://127.0.0.1:8123/#tasks');g.wait_for_timeout(900);g.locator('.ne-tasks').scroll_into_view_if_needed();g.wait_for_timeout(300);g.screenshot(path='/home/claude/build/ban/p2.png')

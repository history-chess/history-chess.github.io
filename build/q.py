import sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_context(locale='en').new_page();g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(700);print(g.evaluate(open(sys.argv[1]).read()))

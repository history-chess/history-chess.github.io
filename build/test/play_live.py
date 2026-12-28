# Приглашение на собранном сайте (8131): ссылка без языка открывается на языке друга, обновление, назад, смена языка
import json,sys
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8131/'
def dev(b,loc,w=390,h=844):
    c=b.new_context(viewport={'width':w,'height':h},locale=loc);c.add_init_script("window.PLAY='http://127.0.0.1:8788'")
    p=c.new_page();p.on('pageerror',lambda e:print('ОШИБКА',loc,e));p.on('response',lambda r:r.status>=400 and print(r.status,r.url));return p
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--no-proxy-server']);A=dev(b,'ru-RU',1280,860);Z=dev(b,'zh-CN')
    A.goto(B+'ru/online/');A.wait_for_selector('#ol-f');A.wait_for_timeout(600);A.click('#ol-f .btn-gold');A.wait_for_selector('#ol-u');u='http://'+A.inner_text('#ol-u');print(A.url,'|',u)
    Z.goto(u);Z.wait_for_selector('#ol-j');Z.wait_for_timeout(500);print('друг:',Z.url,Z.inner_text('h1'));Z.click('#ol-j');Z.wait_for_selector('.ol-p');A.wait_for_selector('.ol-p');A.wait_for_timeout(500)
    print(A.url,A.title(),A.inner_text('#t-msg'),'|',Z.inner_text('#t-msg'),[A.evaluate("Online.s.me"),Z.evaluate("Online.s.me")])
    Z.reload();Z.wait_for_selector('.ol-p');Z.wait_for_timeout(500);print('обновил:',Z.url,Z.evaluate("Online.s.i"))
    Z.evaluate("nav.lang('en')");Z.wait_for_timeout(900);print('язык:',Z.url,Z.evaluate("Online.live()"))
    Z.evaluate("nav.go('history')");Z.wait_for_timeout(900);print('ушёл:',Z.url,Z.is_visible('#ol-chip'));Z.go_back();Z.wait_for_selector('.ol-p');Z.wait_for_timeout(900);print('назад:',Z.url,Z.evaluate("Online.live()"),Z.evaluate("!!$('#ol-chip')"))
    n=Z.evaluate("performance.getEntriesByType('resource').filter(e=>/av\\//.test(e.name)).length");print('аватарок загружено',n)
    b.close()

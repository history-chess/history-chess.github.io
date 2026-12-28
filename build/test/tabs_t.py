# Две вкладки: прогресс из одной не затирается другой
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from quick import *
with sync_playwright() as p:
    b=p.chromium.launch();c=b.new_context(locale='ru');A=c.new_page();A.goto(B+'tasks');A.wait_for_function("window.LANG&&T&&active");Z=c.new_page();Z.goto(B+'trainer');Z.wait_for_function("T&&active")
    A.evaluate("()=>{S.pn=7;S.ex['m-q']=1;S.du.w.napoleon=2;save()}");Z.wait_for_timeout(300)
    Z.evaluate("()=>{S.tn=3;save()}");A.wait_for_timeout(300)
    r=A.evaluate("()=>{const x=JSON.parse(localStorage['caissa-1']);return [x.pn,x.ex['m-q'],x.du.w.napoleon,x.tn,S.tn]}");print(r,'ладно' if r==[7,1,2,3,3] else 'НЕ ТАК');b.close()

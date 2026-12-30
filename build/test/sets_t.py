# Фигуры эпох: на каждой ступени кампаний и у каждого соперника стоит свой набор, картинки загружаются, имена есть на шести языках, выключатель работает
import re,sys
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
with sync_playwright() as p:
    b=p.chromium.launch();bad=[];miss=[]
    for l in('ru','en','de','it','hi','zh'):
        g=b.new_context(locale=l).new_page();g.goto(U);g.wait_for_timeout(1500)
        r=g.evaluate("()=>({l:S.lang,no:SKINS.filter(k=>!T.skin[k]||T.skin[k].length<2||!BOARDS[k]||BOARDS[k].length!==3),sw:T.skEra,n:SKINS.length,dup:SKINS.length-new Set(SKINS.map(k=>T.skin[k][0])).size})")
        print(r)
        if r['no'] or not r['sw'] or r['dup']:bad.append((l,r))
    c=b.new_context(locale='ru',viewport={'width':390,'height':844},is_mobile=True,has_touch=True);g=c.new_page()
    g.on('pageerror',lambda e:bad.append(str(e)));g.on('response',lambda r:r.status>=400 and miss.append(r.url))
    g.goto(U);g.wait_for_timeout(1500)
    K=g.evaluate("""()=>{const o={};CAMPS.forEach(c=>c.rows.flat().forEach(k=>o[k]=c.id));DUELS.concat(PHIL,MASTERS).forEach(d=>o['d-'+d.id]=o['d-'+d.id]||'');Object.keys(o).forEach(k=>S.cp.d[k]=3);['old-india','old-europe','old-china'].forEach(k=>o[k]='');
      ['chess','india','china','shatranj','europe'].forEach(v=>{S.rl=S.rl||{};S.rl[v]=1});save();return o}""")
    seen={}
    for k in K:
        g.evaluate("k=>{location.hash=k}",k);g.wait_for_timeout(700)
        r=g.evaluate("()=>{$$('dialog[open]').forEach(d=>d.close());const p=$('.play'),b=$('.bd .pc');return p?[p.dataset.set||'',!!$('.board.xq'),b?getComputedStyle(b).backgroundImage.replace(/.*img.pc.([a-z]+).*/,'$1'):'',$('.skins em')?$('.skins em').textContent:'']:null}")
        if not r:bad.append((k,'нет доски'));continue
        s,xq,im,nm=r;w='xq' if xq else s
        seen.setdefault(w or 'обычные',[]).append(k)
        if im and im!=w:bad.append((k,'набор',w,'картинка',im))
        if not w:bad.append((k,'без набора эпохи'))
    for a,x in seen.items():print(a,len(x),' '.join(x))
    print('не загрузилось',set(miss));print('замечаний',len(bad),bad)

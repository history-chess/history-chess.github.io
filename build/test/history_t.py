# раскладка истории на шести языках: ничего не вылезает, все остановки, годы, чемпионы открываются
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0] or '.')
from quick import *
JS="""async()=>{const out=[];const ck=(k,s)=>{const t=tx(s);if(!t||BAD.test(t)||t.length<40)out.push([k,t.slice(0,80)])};location.hash='history';let n=300;while(n--&&!document.querySelector('#mp-o'))await W(60);Lazy.off();await W(60);
 const over=k=>{if(document.documentElement.scrollWidth>innerWidth+1){const e=[...document.querySelectorAll('#view *')].find(e=>e.getBoundingClientRect().right>innerWidth+2&&!e.closest('.mapw,.plot,.shelf'));out.push([k,'ширина',document.documentElement.scrollWidth,e&&(e.className||e.tagName)])}
  document.querySelectorAll('.ep-t button,.fx dt,.fx dd,.story .btn').forEach(e=>{if(e.scrollWidth>e.clientWidth+1)out.push([k,'тесно',e.textContent.slice(0,30)])})};
 let H=0;for(let i=0;i<25;i++){ck('карта '+i,'#mp-c');over('карта '+i);H=Math.max(H,document.querySelector('#mp-c').offsetHeight);const m=document.querySelector('.mp[aria-pressed=true]');if(m){const w=document.querySelector('#h-map .mapw').getBoundingClientRect(),r=m.getBoundingClientRect();if(r.left<w.left||r.right>w.right||r.top<w.top-1||r.bottom>w.bottom+1)out.push(['точка вне окна',i,Math.round(r.left-w.left),Math.round(r.top-w.top)])}document.querySelector('#mp-m').click();await W(20)}
 for(let i=0;i<9;i++){document.querySelectorAll('.tm-l button')[i].click();ck('годы '+i,'#tm-c');over('годы '+i)}
 for(let i=0;i<22;i++){ck('чемпион '+i,'#ch-c');over('чемпион');document.querySelector('#ch-n').click()}
 document.querySelectorAll('[data-l]').forEach((b,i)=>{if(b.closest('.ln-t')){b.click();const t=b.nextElementSibling.innerText;if(t.length<60||BAD.test(t))out.push(['дата',i,t])}});over('даты');
 for(const p of document.querySelectorAll('.hs-p'))if(p.textContent.length<50||BAD.test(p.textContent))out.push(['абзац',p.textContent]);
 return [H,document.documentElement.scrollHeight,out.slice(0,12)]}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in ('ru','en','de','it','hi','zh'):
        for w,h in((320,640),(390,844),(820,1100),(1280,800)):
            g=page(b,l,w,h);print(l,w,g.evaluate(JS),g.E[:3],flush=True);g.context.close()
    b.close()

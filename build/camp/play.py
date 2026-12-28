# Проходим все решающие моменты, старинные задачи и дороги
import sys
from playwright.sync_api import sync_playwright
langs=sys.argv[1].split(',')
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in langs:
        g=b.new_context(reduced_motion='reduce',locale=l,viewport={'width':1200,'height':900}).new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:200]))
        g.add_init_script("localStorage['caissa-1']=localStorage['caissa-1']||JSON.stringify({rl:{india:1,shatranj:1,europe:1,china:1}})");g.goto('http://127.0.0.1:8123/');g.wait_for_timeout(1500)
        g.evaluate("window.S0=()=>JSON.stringify(S.cp);Camp.was(CAMPS[0]);CAMPS.forEach(c=>S.cp.o[c.id]=2)")
        r=g.evaluate("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];
          const go=async k=>{location.hash=k;await W(60)};
          for(const c of CAMPS){await go('c-'+c.id);for(const k of c.rows.flat()){
            if(OLDP[k]){await go(k);const M=OLDP[k].s.split(' ');for(let i=0;i<M.length;i+=2){let t=0;while(!Camp.b.movable&&t++<60)await W(50);if(!Camp.b.movable){out.push([k,'stuck',i]);break}Camp.b.onMove(M[i].slice(0,2),M[i].slice(2))}await W(80);if(S.cp.d[k]!==3)out.push([k,'stars',S.cp.d[k]]);if(!$('#x-msg .btn-gold'))out.push([k,'no next']);if(/undefined|null|\\[obj/.test($('#x-msg').innerText))out.push([k,$('#x-msg').innerText])}
            else if(/^m?g-/.test(k)){const G=GAMES.find(x=>x.id===k);await go(k);if(!G.mo){out.push([k,'no moment']);continue}if($('[data-t="2"]').getAttribute('aria-pressed')!=='true')out.push([k,'mode']);let n=0;while(n<G.mo[1]){let t=0;while(!Era.b.movable&&t++<80)await W(50);if(!Era.b.movable){out.push([k,'stuck',n]);break}const w=Era.want;Era.b.onMove(w.from,w.to,w.promotion);n++}await W(80);if(S.cp.d[k]!==3)out.push([k,'stars',S.cp.d[k]]);const m=$('#x-msg').innerText;if(!$('#x-msg .btn-gold')||/undefined|\\[obj/.test(m))out.push([k,'end',m]);if(G.cp&&!m.includes(T.gm[k][3][G.mo[0]+2*(G.mo[1]-1)+1].slice(0,20)))out.push([k,'note missing'])}
          }}return out}""")
        print(l,r,E[:5])
        # баллы и открытие
        print(l,g.evaluate("CAMPS.map(c=>[c.id,Camp.open(c),Camp.over(c),Camp.sum(c).join('/')].join(' '))"))

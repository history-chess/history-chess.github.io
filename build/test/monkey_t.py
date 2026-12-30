# «Обезьяна»: быстрые случайные нажатия во время партии и задач. Ищет зависания, ошибки и расхождение доски с партией.
# python3 monkey_t.py [сколько действий] [страницы…]
import sys,json,time,random
from quick import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 60
P=sys.argv[2:] or ['trainer','tasks','d-napoleon','d-tal','d-akbar','old-china','m-q','ob-italian','op-ruy','l-rook','u-thr','cl-ms38','l-china','mid-iqp','kpk','u-old','d-plato']
JS="""async([k,N,seed])=>{let s=seed;const R=()=>(s=(s*16807)%2147483647)/2147483647,out=[];Rules.first=()=>{};
 const bd=()=>{const e=$('.play .board');return e&&e.bd},rand=a=>a[Math.floor(R()*a.length)];
 const settle=async()=>{for(let i=0;i<5000;i++){const b=bd();if(!b)return 'нет доски';if(b.movable||b.onTap||(typeof G!=='undefined'&&G&&G.over)||$('#k-n')||tx('.play .msg').startsWith(T.z.none||'На сегодня всё')||$('.play .row .btn')||$('.play .opts button:not([disabled])')||$('#x-undo,[data-undo]')||$('.board .promo')||$('dialog[open]')||$('#t-stop button')||($('#u-next')&&Odd.fin)||(Tasks.mode==='storm'&&!Tasks.st&&k==='tasks'))return '';await W(60)}return 'зависло: '+tx('.play .msg').slice(0,120)};
 location.hash='x';await W(20);location.hash=k;await W(500);
 const log=[];
 for(let i=0;i<N;i++){const b=bd(),x=R();if(!b){location.hash='x';await W(30);location.hash=k;await W(300);continue}
  if(x<.5&&b.movable){const M=Object.keys(b.pos).filter(q=>b.pos[q][0]===b.movable).flatMap(q=>b.legal(q).map(m=>[q,m.to,m.promotion]));if(M.length){const m=rand(M);log.push(m.join(''));b.onMove(...m);if(R()<.4){const B=$$('.play .tools button:not([disabled])');if(B.length){const e=rand(B);log.push('сразу '+(e.id||e.textContent));e.click()}}}}
  else if(x<.9){const B=$$('.play button:not([disabled]):not(.stay)').filter(e=>e.offsetParent&&!e.closest('form.setup'));if(B.length){const e=rand(B);log.push(e.id||e.textContent.slice(0,20));e.click();if(R()<.3&&e.isConnected&&!e.disabled)e.click()}}
  else if(x<.96){const f=$('.play form.setup');if(f){log.push('новая');f.requestSubmit()}}
  else{log.push('уход');location.hash=rand(['x','history','tasks','trainer']);await W(R()*400);location.hash=k;await W(200)}
  const d=$('dialog[open]');if(d){const y=$('#ask-y',d),n=$('#ask-n',d);if(y){log.push('диалог');(R()<.4?y:n).click()}else d.close()}
  await W(rand([0,0,30,120,500,1500]))}
 const r=await settle();if(r)out.push([r,log.slice(-14)]);
 {const b=bd();if(b&&!b.$pr){for(let i=0;i<60&&[...b.$pc.children].some(n=>n.getAnimations().length);i++)await W(300);const bad=[];
  for(const [q,n] of b.pcs){const [i,j]=b.xy(q);if(n.style.transform.replace(/,\\s*/,',')!==`translate(${i*100}%,${j*100}%)`)bad.push('не на месте '+q+' '+n.p+' '+n.style.transform);if(b.pos[q]!==n.p)bad.push('не та фигура '+q);if(n.classList.contains('drag'))bad.push('в руке '+q)}
  if(b.pcs.size!==Object.keys(b.pos).length||b.$pc.children.length!==b.pcs.size)bad.push(`фигур на доске ${b.$pc.children.length}, в записи ${Object.keys(b.pos).length}`);if(bad.length)out.push(['ФИГУРЫ',bad.slice(0,4),log.slice(-14)])}}
 const b=bd();if(b&&k==='trainer'&&G&&!b.view&&!$('#f-again,#f-next')){const c=G.ch.fen().split(' ')[0],p=new Chess(c+' w - - 0 1');for(const q of 'abcdefgh')for(const n of '12345678'){const a=p.get(q+n),z=b.pos[q+n];if((a?a.color+a.type:'')!==(z||'')&&!b.$pr){out.push(['доска не совпала с партией',q+n,a&&a.type,z,log.slice(-14)]);return out}}}
 return out}"""
if __name__=='__main__':
    bad=0
    with sync_playwright() as p:
        b=p.chromium.launch()
        for k in P:
            for sd in (11,222,3333):
                g=page(b,'ru',state="{cp:{d:{},at:''}}",calm=sd!=222);g.set_default_timeout(0)
                g.add_init_script("addEventListener('unhandledrejection',e=>console.error('ОТКАЗ '+(e.reason&&e.reason.stack||e.reason)))");g.reload();g.wait_for_function("typeof T!=='undefined'&&T&&active");g.evaluate("window.W=ms=>new Promise(r=>setTimeout(r,ms));window.tx=s=>{const e=document.querySelector(s);return e?e.innerText:''}")
                try:r=g.evaluate(JS,[k,N,sd*7919])
                except Exception as e:r=['СБОЙ '+str(e)[:300]]
                if r or g.E:bad+=1;print(k,sd,json.dumps(r,ensure_ascii=False)[:900],g.E[:3],flush=True)
                g.context.close()
            print('·',k,flush=True)
        b.close()
    print('плохих прогонов:',bad)

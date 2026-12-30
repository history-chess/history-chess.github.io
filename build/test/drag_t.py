# Перетаскивание фигур: второй палец, смена позиции на ходу, отпускание мимо, отмена. python3 drag_t.py
from quick import *
JS="""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),out=[];location.hash='trainer';await W(900);const f=$('.setup');if(f){f.requestSubmit();await W(900)}
 const b=$('.play .board').bd,R=()=>b.el.getBoundingClientRect(),c=q=>{const [x,y]=b.xy(q),r=R();return [r.left+(x+.5)*r.width/8,r.top+(y+.5)*r.height/8]};
 const ev=(t,q,id=1,d=[0,0])=>{const [x,y]=c(q);b.el.dispatchEvent(new PointerEvent(t,{pointerId:id,clientX:x+d[0],clientY:y+d[1],bubbles:true,button:t==='pointermove'?-1:0,isPrimary:id===1}))};
 const ok=n=>{const bad=[];for(const [s,x] of b.pcs){const [i,j]=b.xy(s),w=`translate(${i*100}%, ${j*100}%)`;if(x.style.transform.replace(/, ?/,', ')!==w)bad.push(s+' '+x.p+' '+x.style.transform);if(x.classList.contains('drag'))bad.push(s+' в руке')}
  const dom=[...b.$pc.children].filter(x=>!x.getAnimations().length).length;if(dom!==b.pcs.size)bad.push('фигур '+dom+' вместо '+b.pcs.size);if(bad.length)out.push([n,bad])};
 const go=async(...a)=>{for(const x of a)ev(...x);await W(50)};
 await go(['pointerdown','e2'],['pointermove','e3'],['pointerdown','d2',2],['pointermove','d3',2],['pointerup','d3',2],['pointerup','h5']);ok('второй палец на своей фигуре');
 await go(['pointerdown','e2'],['pointermove','e3'],['pointerdown','e7',2],['pointerup','e7',2],['pointerup','h5']);ok('второй палец на чужой');
 await go(['pointerdown','g1'],['pointermove','g4'],['pointercancel','g4']);ok('отмена касания');
 await go(['pointerdown','g1'],['pointermove','g4'],['pointerdown','b1',2],['pointercancel','b1',2],['pointermove','h4'],['pointerup','h4']);ok('отмена второго касания');
 ev('pointerdown','g1');ev('pointermove','f4');const F=b.pos.g1?'rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1':'';b.set(F,{});ev('pointermove','c4');ev('pointerup','c4');await W(400);ok('позиция сменилась, пока держали');
 b.set('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',{anim:false});await W(60);
 let n=0;const om=b.onMove;b.onMove=()=>n++;b.movable='w';ev('pointerdown','e2');ev('pointermove','e4');b.movable='';ev('pointerup','e4');await W(50);if(n)out.push('ход принят после конца партии');ok('партия кончилась, пока держали');b.onMove=om;b.movable='w';
 return out}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    for w,h in((402,874),(1280,860)):
        g=page(b,'ru',w,h,fast=False);g.set_default_timeout(30000);r=g.evaluate(JS);print(w,'верно' if not r else r,g.E[:3])

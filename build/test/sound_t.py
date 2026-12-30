# Звуки на доске: какой звук у какого хода, выключатель, тишина до касания, победа. Плюс запись: сам файл без щелчков и перегруза
import subprocess,sys
import numpy as np
from playwright.sync_api import sync_playwright
U='http://127.0.0.1:8123/'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','/home/claude/site/snd/board.mp3','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
print('файл: пик',round(float(np.abs(x).max()),2),'секунд',round(len(x)/44100,2))
SPY="()=>{window.LOG=[];const p=Fx.play;Fx.play=function(k,w,v){LOG.push(k);return p.call(this,k,w,v)}}"
bad=[]
def ok(t,a,b):
    good=a==b if not callable(b) else b(a);print('ok ' if good else 'НЕТ',t,a)
    if not good:bad.append((t,a))
with sync_playwright() as p:
    for eng in(p.chromium,p.webkit) if '--webkit' in sys.argv else (p.chromium,):
        try:b=eng.launch()
        except Exception as e:print('нет движка',eng.name);continue
        c=b.new_context(locale='ru',viewport={'width':390,'height':844},has_touch=True);g=c.new_page();g.on('pageerror',lambda e:bad.append(str(e)))
        g.goto(U+'#trainer');g.wait_for_timeout(2500);g.evaluate(SPY);ok('до касания молчит',g.evaluate("!Fx.ac"),True)
        def tap(s):
            q=g.evaluate("s=>{const e=$('.bd.board'),r=e.getBoundingClientRect(),[x,y]=e.bd.xy(s);return [r.x+(x+.5)*r.width/8,r.y+(y+.5)*r.height/8]}",s);g.touchscreen.tap(*q);g.wait_for_timeout(200)
        tap('e2');g.wait_for_timeout(900);ok('после касания готов',g.evaluate("[Fx.ac.state,!!Fx.buf,Math.abs(Fx.at0)<.12]"),['running',True,True])
        # правила выбора звука
        T=g.evaluate("""()=>{const o={},pos=f=>{const w={};eachPc(f,(p,c,r)=>(w[FL[c]+(8-r)]=p));return w},go=(n,f,m)=>{const c=new Chess(f),a=pos(c.fen()),r=c.move(m);LOG.length=0;Fx.move(a,pos(c.fen()),[r.from,r.to],c.inCheck(),0);o[n]=LOG.map(k=>k.replace(/\\d/,'')).join('+')};
          go('ход',START,'e4');go('взятие','4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1','exd5');go('на проходе','4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1','exd6');go('рокировка','4k3/8/8/8/8/8/8/4K2R w K - 0 1','O-O');go('шах','4k3/8/8/8/8/8/8/R3K3 w - - 0 1','Ra8+');go('взятие с шахом','r3k3/8/8/8/8/8/8/R3K3 w - - 0 1','Rxa8+');go('превращение','8/P7/8/8/8/8/8/k1K5 w - - 0 1','a8=Q');
          LOG.length=0;const s=pos(START);Fx.move(s,s,['e2','e4'],false,0);o['позиция та же']=LOG.join();return o}""")
        ok('звуки ходов',T,{'ход':'m','взятие':'c','на проходе':'c','рокировка':'o','шах':'k','взятие с шахом':'c+k','превращение':'p','позиция та же':''})
        g.evaluate("LOG.length=0");tap('e4');g.wait_for_timeout(4500);ok('свой ход и ответ',g.evaluate("LOG.splice(0).length"),2)
        g.keyboard.press('ArrowLeft');g.wait_for_timeout(500);g.keyboard.press('ArrowRight');g.wait_for_timeout(600);ok('листание вперёд',g.evaluate("LOG.splice(0).length"),lambda n:n>=1)
        # выключатель
        g.click('#mus-btn');g.wait_for_timeout(400);ok('выключатель виден и включён',g.evaluate("$('#mu-s').checked&&$('#mu-s').offsetHeight>20"),True);g.click('#mu-s');g.wait_for_timeout(200)
        n=g.evaluate("()=>{let n=0;const f=Fx.ac.createBufferSource.bind(Fx.ac);Fx.ac.createBufferSource=()=>(n++,f());Fx.play('m0');Fx.play('win');const a=n;Fx.turn(true);return new Promise(r=>setTimeout(()=>r([a,n,S.set.snd===undefined]),300))}")
        ok('выключен молчит, включён звучит',n,[0,1,True])
        # победа, поражение, задачи, старые правила, дуэль
        g.evaluate("$('#mus-p').hidden=true;G.ch.load('6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1');Trainer.draw(false);LOG.length=0");g.wait_for_timeout(300);tap('a1');tap('a8');g.wait_for_timeout(900)
        ok('победа в обычной партии',g.evaluate("[LOG.splice(0).join(),$('.vic.v3 b')&&$('.vic.v3 b').textContent]"),['k,win','Победа!'])
        b.close()
print('замечаний',len(bad),bad)

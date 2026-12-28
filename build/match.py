# Матчи: личность в своей манере против ровного движка той же силы
import sys,json,time
from playwright.sync_api import sync_playwright
ids=sys.argv[1].split(',');N=int(sys.argv[2])
JS='''async([id,N])=>{const d=duOf(id);let w=0,dr=0,l=0,ill=0,len=0;for(let k=0;k<N;k++){const ch=new Chess(),me=k%2?'b':'w';let res=null;
 for(let i=0;i<150&&!ch.isGameOver();i++){const u=ch.turn()===me?await duelBot(d,ch,d.lv):await Engine.bot(line(START,ch),d.lv);try{ch.move(uci(u))}catch{ill++;break}
  if(i>30&&i%8===0&&!ch.isGameOver()){const r=await Engine.search(line(START,ch),{go:'depth 12'}),v=Engine.score(r.lines[0])*(ch.turn()===me?1:-1);if(Math.abs(v)>650){res=v>0?1:0;break}}}
 if(res==null){if(ch.isCheckmate())res=ch.turn()===me?0:1;else if(ch.isGameOver())res=.5;else{const r=await Engine.search(line(START,ch),{go:'depth 14'}),v=Engine.score(r.lines[0])*(ch.turn()===me?1:-1);res=v>150?1:v<-150?0:.5}}
 len+=ch.history().length;if(res===1)w++;else if(res===.5)dr++;else l++}return {id,w,dr,l,ill,len:Math.round(len/N)}}'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.set_default_timeout(0);g.goto('http://127.0.0.1:8123/#masters');g.wait_for_timeout(1500)
    for i in ids:
        t=time.time();r=g.evaluate(JS,[i,N]);print(json.dumps(r),round((r['w']+r['dr']/2)/N*100),'%',round(time.time()-t),'с',flush=True)
    b.close()

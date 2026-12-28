from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch()
    for cpu in (1,4):
        c=b.new_context(viewport={'width':390,'height':844},locale='ru');g=c.new_page();g.goto('http://127.0.0.1:8123/#d-plato');g.wait_for_timeout(1200)
        if cpu>1:c.new_cdp_session(g).send('Emulation.setCPUThrottlingRate',{'rate':cpu})
        r=g.evaluate('''async()=>{const F=[START,'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3','r2q1rk1/ppp2ppp/2np1n2/2b1p1B1/2B1P1b1/2NP1N2/PPP2PPP/R2Q1RK1 w - - 4 8','2r2rk1/pp1qbppp/2n1pn2/3p4/3P1B2/2PBPN1P/PP1N1PP1/R2Q1RK1 w - - 1 13','8/5pk1/6p1/3R4/1p2P3/5PK1/r7/8 w - - 0 45'];
          const o={};for(const lv of [300,600,900,1300,1600,2000,2300,2500,2850]){const t=[];let ill=0;for(const f of F){const a=performance.now();const u=await Engine.bot(f,lv);t.push(Math.round(performance.now()-a));if(!new Chess(f).moves({verbose:true}).some(m=>m.lan===u))ill++}o[lv]=[Math.max(...t),Math.round(t.reduce((x,y)=>x+y)/t.length),ill]}
          const D={};for(const d of [...DUELS,...PHIL].filter(d=>d.r==='c')){const t=[];for(const f of ['e4 e5 Nf3 Nc6 Bc4 Bc5 d3 Nf6 O-O d6 Nc3 O-O Bg5 Bg4','d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6 cxd5 Nxd5']){const ch=new Chess();f.split(' ').forEach(m=>ch.move(m));const a=performance.now();await duelBot({...d,bk:null},ch,d.lv);t.push(Math.round(performance.now()-a))}D[d.id]=Math.max(...t)}
          return [o,D]}''')
        print('процессор /',cpu);print(' уровень: [худшее мс, среднее мс, незаконных]',json.dumps(r[0]));print(' личности, мс:',json.dumps(r[1]));c.close()
    b.close()

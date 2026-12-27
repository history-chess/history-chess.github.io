;{const run=(t,g)=>{console.log('## '+t);const c=new Chess();let pv=null;for(const s of g.split(' ')){const f=c.fen(),m=c.move(s);console.log(nt(m.san)+' | '+tellC(f,uci(m.lan),pv,'c')+' || '+tellC(f,uci(m.lan),pv,'c',true));pv=m}};
run('опера','e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#');
run('индийская','d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7 Ne1 Nd7 f3 f5 Be3 f4 Bf2 g5 c5 Nxc5 b4 Na6 Nd3')}

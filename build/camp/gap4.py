import chess,chess.engine,json
SF='/home/claude/dl/sfn/stockfish/stockfish-ubuntu-x86-64-avx2'
N={k:v[0] for k,v in json.load(open('new2.json')).items()}
X={'g-fool':'e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#','g-damiano':'e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+ Kg6 Qf5+ Kh6 d4+ g5 h4 Kg7 Qf7+ Kh6 hxg5#','g-bowdler':'e4 e5 Bc4 Bc5 d3 c6 Qe2 d6 f4 exf4 Bxf4 Qb6 Qf3 Qxb2 Bxf7+ Kd7 Ne2 Qxa1 Kd2 Bb4+ Nbc3 Bxc3+ Nxc3 Qxh1 Qg4+ Kc7 Qxg7 Nd7 Qg3 b6 Nb5+ cxb5 Bxd6+ Kb7 Bd5+ Ka6 d4 b4 Bxb4 Kb5 c4+ Kxb4 Qb3+ Ka5 Qb5#'}
R={'g-bogo':(45,63),'g-sultan':(104,129),'g-fool':(6,15),'g-damiano':(4,21),'g-bowdler':(12,45),'g-reti24':(38,49),'g-torre':(30,45),'g-geller':(39,52),'g-fritz':(60,69)}
N.update(X);e=chess.engine.SimpleEngine.popen_uci(SF)
for k,(a,z) in R.items():
    b=chess.Board();s=k+': '
    for i,m in enumerate(N[k].split()):
        if a<=i<z and (i-a)%2==0:
            v=[(b.san(x['pv'][0]),x['score'].pov(b.turn).score(mate_score=10000)) for x in e.analyse(b,chess.engine.Limit(time=.7),multipv=3)]
            s+=f"{i}{m}:"+','.join(f'{p}{c}' for p,c in v)+'  '
        b.push_san(m)
    print(s)
e.quit()

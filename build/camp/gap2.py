import chess,chess.engine,json
from multiprocessing import Pool
SF='/home/claude/dl/sfn/stockfish/stockfish-ubuntu-x86-64-avx2'
G=json.load(open('games.json'))
OLD={'mohesh':'e4 d6 d4 g6 c4 Bg7 Nc3 Nf6 f4 O-O Nf3 Bg4 Bd3 e5 fxe5 dxe5 d5 Nxe4 Nxe4 f5 Neg5 e4 Ne6 exf3 Nxd8 fxg2 Rg1 Bxd1 Ne6 Bg4 Nxf8 Kxf8 Rxg2 Nd7'}
import re
for f in('/home/claude/site/data/eras.js','/home/claude/site/data/drills.js'):
    for i,m in re.findall(r"\{id:'(m?g-[a-z]+)'.*?m:'([^']+)'",open(f).read()):G[i]=m
H={k:'w' for k in G};
for k in ['smother','smith','turk','bourd','paulsen','hampstein','meitner','marshall','rotlewi','nezh','kk16','g-mohesh','g-anand','g-ding','mg-smyslov','mg-tal','mg-fischer','mg-alekhine','mg-nimzowitsch','mg-steinitz0']:H[k]='b'
W={'polerio':10,'topalov':46,'mg-lasker':26,'mg-tal':39,'mg-fischer':33,'mg-capablanca':28,'fs6':36,'kk16':29,'meitner':19,'bourd':61,'turk':7,'mg-steinitz':38,'schlech':80}
def work(k):
    e=chess.engine.SimpleEngine.popen_uci(SF);b=chess.Board();o=[];M=G[k].split();L=len(M)
    for i,s in enumerate(M):
        if (b.turn==chess.WHITE)==(H[k]=='w') and k in W and i in range(W[k],W[k]+16):
            a=e.analyse(b,chess.engine.Limit(time=.2),multipv=3);v=[(b.san(x['pv'][0]),x['score'].pov(b.turn).score(mate_score=10000)) for x in a]
            mv=b.parse_san(s);p=next((c for m,c in v if m==s),None)
            if p is None:
                c=b.copy();c.push(mv);p=-e.analyse(c,chess.engine.Limit(time=.2))['score'].pov(c.turn).score(mate_score=10000) if not c.is_game_over() else 10000
            o.append((i,s,p,v[0],v[1] if len(v)>1 else None))
        b.push_san(s)
    e.quit();return k,o
if __name__=='__main__':
    json.dump(G,open('all.json','w'))
    with Pool(2) as P:R=dict(P.imap_unordered(work,list(W)))
    json.dump(R,open('gap2.json','w'))
    for k in W:
        print('##',k,' '.join(f"{i}{s}{'=' if s==b[0] else '('+b[0]+')'}{p}/{b[1] if s!=b[0] else (c[1] if c else '-')}" for i,s,p,b,c in R[k]))

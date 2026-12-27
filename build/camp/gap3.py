import chess,chess.engine,json
from multiprocessing import Pool
SF='/home/claude/dl/sfn/stockfish/stockfish-ubuntu-x86-64-avx2'
import re
G={k:v[0] for k,v in json.load(open('new2.json')).items()}
A=json.load(open('all.json'))
for k in ['g-anand','g-ding','mg-chigorin','mg-menchik','mg-euwe','mg-smyslov','mg-petrosian']:G[k]=A[k]
R={k:v[1] for k,v in json.load(open('new2.json')).items()};H={k:'w' if R.get(k,'1-0')=='1-0' else 'b' for k in G}
for k in ['g-anand','g-ding','mg-smyslov']:H[k]='b'
def work(k):
    e=chess.engine.SimpleEngine.popen_uci(SF);b=chess.Board();o=[];M=G[k].split();L=len(M)
    for i,s in enumerate(M):
        if (b.turn==chess.WHITE)==(H[k]=='w') and i>=max(8,L-46 if L<110 else L-60):
            a=e.analyse(b,chess.engine.Limit(time=.15),multipv=3);v=[(b.san(x['pv'][0]),x['score'].pov(b.turn).score(mate_score=10000)) for x in a]
            mv=b.parse_san(s);p=next((c for m,c in v if m==s),None)
            if p is None:
                c=b.copy();c.push(mv);p=-e.analyse(c,chess.engine.Limit(time=.15))['score'].pov(c.turn).score(mate_score=10000) if not c.is_game_over() else 10000
            o.append((i,s,p,v[0],v[1] if len(v)>1 else None))
        b.push_san(s)
    e.quit();return k,o
if __name__=='__main__':
    with Pool(2) as P:R=dict(P.imap_unordered(work,list(G)))
    json.dump(R,open('gap3.json','w'))
    for k in G:
        print('##',k,H[k],len(G[k].split()),' '.join(f"{i}{s}{'=' if s==b[0] else '('+b[0]+')'}{p}/{b[1] if s!=b[0] else (c[1] if c else '-')}" for i,s,p,b,c in R[k]))

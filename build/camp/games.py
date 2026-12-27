# Партии кампаний: проверка ходов
import json,chess,re
D=json.load(open('/home/claude/db/camp.json'))
def pick(k,y,n=None,s=None):
    for a in D[k]:
        if a[0]==str(y) and (n is None or len(a[8].split())==n) and (s is None or s in a[8]):return a[8]
    raise Exception((k,y,n))
def clean(t):return ' '.join(x for x in re.sub(r'\d+\.+','',t).split())
G={
'lopez':'e4 e5 f4 d6 Bc4 c6 Nf3 Bg4 fxe5 dxe5 Bxf7+ Kxf7 Nxe5+ Ke8 Qxg4 Nf6 Qe6+ Qe7 Qc8+ Qd8 Qxd8+ Kxd8 Nf7+',
'polerio':'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Nce7 d4 c6 Bg5 h6 Bxe7 Bxe7 O-O-O Rf8 Qe4 Rxf2 dxe5 Bg5+ Kb1 Rd2 h4 Rxd1+ Rxd1 Bxh4 Nxd5 cxd5 Rxd5 Qg5 Rd6+ Ke7 Rg6 Qd2 Rxg7+ Kf8 Rg8+ Ke7 Qh7#',
'gift':'e4 e6 d4 Nf6 Bd3 Nc6 Nf3 Be7 h4 O-O e5 Nd5 Bxh7+ Kxh7 Ng5+ Bxg5 hxg5+ Kg8 Qh5 f5 g6 Re8 Qh8#',
'smother':'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 Re1 O-O c3 Qe7 d4 exd4 e5 Ng4 cxd4 Nxd4 Nxd4 Qh4 Nf3 Qxf2+ Kh1 Qg1+ Nxg1 Nf2#',
'legal':'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#',
'smith':'e4 e5 Bc4 Nf6 d3 c6 Bg5 h6 Bxf6 Qxf6 Nc3 b5 Bb3 a5 a3 Bc5 Nf3 d6 Qd2 Be6 Bxe6 fxe6 O-O g5 h3 Nd7 Nh2 h5 g3 Ke7 Kg2 d5 f3 Nf8 Ne2 Ng6 c3 Rag8 d4 Bb6 dxe5 Qxe5 Nd4 Kd7 Rae1 h4 Qf2 Bc7 Ne2 hxg3 Qxg3 Qxg3+ Nxg3 Nf4+ Kh1 Rxh3 Rg1 Rxh2+ Kxh2 Rh8+ Nh5 Rxh5+ Kg3 Nh3+ Kg4 Rh4#',
'remusat':'Nc3 e5 Nf3 d6 e4 f5 h3 fxe4 Nxe4 Nc6 Nfg5 d5 Qh5+ g6 Qf3 Nh6 Nf6+ Ke7 Nxd5+ Kd6 Ne4+ Kxd5 Bc4+ Kxc4 Qb3+ Kd4 Qd3#',
'turk':'e4 e5 Qf3 Nc6 Bc4 Nf6 Ne2 Bc5 a3 d6 O-O Bg4 Qd3 Nh5 h3 Bxe2 Qxe2 Nf4 Qe1 Nd4 Bb3 Nxh3+ Kh2 Qh4 g3 Nf3+ Kg2 Nxe1+ Rxe1 Qg4 d3 Bxf2 Rh1 Qxg3+ Kf1 Bd4 Ke2 Qg2+ Kd1 Qxh1+ Kd2 Qg2+ Ke1 Ng1 Nc3 Bxc3+ bxc3 Qe2#',
'bertrand':'Nf3 Nc6 e4 e5 d4 Nxd4 Nxd4 exd4 Bc4 Bc5 c3 Qe7 O-O Qe5 f4 dxc3+ Kh1 cxb2 Bxf7+ Kd8 fxe5 bxa1=Q Bxg8 Be7 Qb3 a5 Rf8+ Bxf8 Bg5+ Be7 Bxe7+ Kxe7 Qf7+ Kd8 Qf8#',
'bourd':pick('mcd',1834,74,'e5 Nxc6 bxc6'),
'evergreen':pick('ever',1852),'paulsen':pick('paul',1857,56),'muzio':pick('mor2',1858,39),
'hampstein':pick('vien',1859),
'meitner':'e4 e5 Nc3 Bc5 Na4 Bxf2+ Kxf2 Qh4+ Ke3 Qf4+ Kd3 d5 Kc3 Qxe4 Kb3 Na6 a3 Qxa4+ Kxa4 Nc5+ Kb4 a5+ Kxc5 Ne7 Bb5+ Kd8 Bc6 b6+ Kb5 Nxc6 Kxc6 Bb7+ Kb5 Ba6+ Kc6 Bb7+',
'reti':pick('rt',1910,21),'schlech':pick('schl',1910,116),'zuk':pick('kol',1883,65),
'edlasker':'d4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#',
'marshall':pick('lb',1912,46),'rotlewi':pick('rr',1907,50),
'nezh':pick('ps',1958),'fs6':pick('fs',1972,81),'kk16':pick('kak',1985,80,'Nb5'),'db1':pick('db',1996,73),'db2':pick('db',1997,89),'topalov':pick('gem',1999,87),
'alpha':'Nf3 Nf6 c4 b6 d4 e6 g3 Ba6 Qc2 c5 d5 exd5 cxd5 Bb7 Bg2 Nxd5 O-O Nc6 Rd1 Be7 Qf5 Nf6 e4 g6 Qf4 O-O e5 Nh5 Qg4 Re8 Nc3 Qb8 Nd5 Bf8 Bf4 Qc8 h3 Ne7 Ne3 Bc6 Rd6 Ng7 Rf6 Qb7 Bh6 Nd5 Nxd5 Bxd5 Rd1 Ne6 Bxf8 Rxf8 Qh4 Bc6 Qh6 Rae8 Rd6 Bxf3 Bxf3 Qa6 h4 Qa5 Rd1 c4 Rd5 Qe1+ Kg2 c3 bxc3 Qxc3 h5 Re7 Bd1 Qe1 Bb3 Rd8 Rf3 Qe4 Qd2 Qg4 Bd1 Qe4 h6 Nc7 Rd6 Ne6 Bb3 Qxe5 Rd5 Qh8 Qb4 Nc5 Rxc5 bxc5 Qh4 Rde8 Rf6 Rf8 Qf4 a5 g4 d5 Bxd5 Rd7 Bc4 a4 g5 a3 Qf3 Rc7 Qxa3 Qxf6 gxf6 Rfc8 Qd3 Rf8 Qd6 Rfc8 a4'}
O={}
for k,m in G.items():
    b=chess.Board();o=[];ok=True
    for s in m.split():
        try:mv=b.parse_san(s);o.append(b.san(mv));b.push(mv)
        except Exception as e:print('BAD',k,len(o),s,b.fen());ok=False;break
    O[k]=' '.join(o);print(k,len(o),'мат' if b.is_checkmate() else '','' if ok else '!!!',b.fen()[:50])
json.dump(O,open('games.json','w'))

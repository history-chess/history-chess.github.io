import json,chess
from collections import OrderedDict
W=[('g-sultan','1930','Mir Sultan Khan','Jose Raul',129,0),('g-bruehl','1783','Count Bruehl','Philidor',94,0),('g-cochrane','1841','Cochrane','Staunton',42,0),('g-bird','1858','Bird, Henry','Morphy',58,0),('g-kolisch','1860','Kolisch','Anderssen',49,0),('g-kolisch2','1860','Kolisch','Anderssen',32,0),('g-mongredien','1862','Steinitz','Mongredien',57,0),('g-spiel','1914','Spielmann','Flamberg',29,0),('g-bogo','1922','Bogoljubow','Alekhine',106,0),('g-reti24','1924','Reti, Richard','Bogoljubow',49,0),('g-torre','1920','Edwin Ziegler','Carlos Torre',45,0),('g-tarrasch','1914','Nimzowitsch','Tarrasch',64,0),('g-bond','1960','Spassky, Boris','Bronstein',45,0),('g-geller','1953','Geller','Euwe',52,0),('g-byrne','1963','Byrne, Robert','Fischer',42,0),('g-larsen','1970','Larsen, Bent','Spassky',34,0),('g-dragon','1974','Karpov, Anatoly','Kort',53,0),('g-db97','1997','Comp Deep Blue','Kasparov',37,0),('g-fritz','2006','Computer','Kramnik',69,0)]
O={}
for l in open('/home/claude/db/games.tsv',encoding='utf8',errors='replace'):
    if l[:4] not in {w[1] for w in W}:continue
    p=l.rstrip('\n').split('\t')
    for w in W:
        if p[0]==w[1] and p[1].startswith(w[2]) and p[2].startswith(w[3]) and len(p[8].split())==w[4] and w[0] not in O:O[w[0]]=[p[8],p[3],p[6]]
for k,(m,r,e) in O.items():
    b=chess.Board();o=[]
    for s in m.split():mv=b.parse_san(s);o.append(b.san(mv));b.push(mv)
    O[k]=[' '.join(o),r,e];print(k,len(o),r,e,'мат' if b.is_checkmate() else '',' '.join(o[-16:]))
print('нет',[w[0] for w in W if w[0] not in O]);json.dump(O,open('new2.json','w'))

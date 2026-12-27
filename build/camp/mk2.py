import json,re,chess
N={k:v[0] for k,v in json.load(open('new2.json')).items()}
X=open('gap4.py').read();X=eval(re.search(r"^X=(\{.*\})$",X,re.M)[1]);N.update(X)
N['g-korchnoi']=N.pop('g-dragon');N['g-kolisch']=N.pop('g-kolisch2')
L=[('g-sultan','w',96,118,4,'1–0'),('g-damiano','w',4,4,9,'1–0'),('g-fool','w',6,6,5,'1–0'),('g-bowdler','w',12,30,8,'1–0'),('g-cochrane','b',17,37,3,'0–1'),('g-kolisch','b',15,29,2,'0–1'),('g-bird','b',15,35,7,'0–1'),('g-mongredien','w',14,30,7,'1–0'),('g-spiel','w',14,22,4,'1–0'),('g-tarrasch','b',21,35,5,'0–1'),('g-bogo','b',43,57,5,'0–1'),('g-reti24','w',28,46,2,'1–0'),('g-torre','w',20,34,6,'1–0'),('g-geller','b',23,43,5,'0–1'),('g-bond','w',14,30,8,'1–0'),('g-byrne','b',19,29,7,'0–1'),('g-larsen','b',9,23,6,'0–1'),('g-korchnoi','w',18,38,8,'1–0'),('g-db97','w',8,14,4,'1–0'),('g-fritz','w',46,64,3,'1–0')]
o=[]
for i,sd,at,a,n,res in L:
    M=N[i].split();assert (a%2==0)==(sd=='w')==(at%2==0),i;assert a+2*(n-1)<len(M),(i,len(M))
    b=chess.Board()
    for m in M:b.push_san(m)
    o.append("{id:'%s',cp:1,side:'%s',at:%d,mo:[%d,%d],res:'%s',m:'%s'}"%(i,sd,at,a,n,res,' '.join(M)))
p='/home/claude/site/data/campaigns.js';s=open(p).read()
s=re.sub(r",?\n/\*\+\*/[\s\S]*?/\*-\*/",'',s)
i=s.index('\n);\n// Решающие моменты');s=s[:i]+',\n/*+*/\n'+',\n'.join(o)+'\n/*-*/'+s[i:]
R={'india':"[['l-india'],['cl-ind1'],['g-mohesh','d-harsha'],['cl-ind2'],['g-sultan','g-anand'],['d-akbar']]",
'china':"[['l-china'],['cl-chi1'],['d-suntzu','g-liu'],['cl-chi2'],['g-ding'],['d-wen']]",
'renaissance':"[['g-amor'],['g-damiano'],['d-teresa','d-lucena'],['g-lopez'],['d-lopez','g-polerio'],['g-fool'],['g-gift'],['g-greco','g-smother'],['d-greco']]",
'enlight':"[['g-legal'],['d-charles','d-franklin'],['g-bowdler'],['g-smith'],['d-philidor','g-remusat'],['g-turk'],['d-turk','g-bertrand'],['d-napoleon']]",
'romantic':"[['g-bourd'],['d-staunton','r-bourd'],['g-cochrane'],['g-immortal'],['g-evergreen'],['g-kolisch','g-paulsen'],['d-anderssen'],['g-opera'],['g-bird'],['d-morphy']]",
'vienna':"[['g-hamppe'],['g-mongredien'],['g-meitner'],['g-schlechter','r-lasker'],['g-reti'],['g-spiel'],['d-steinitz']]",
'golden':"[['g-zukertort'],['mg-steinitz','mg-chigorin'],['mg-lasker','d-tolstoy'],['g-rotlewi'],['g-edlasker','g-marshall'],['g-tarrasch'],['mg-capablanca','r-capa'],['g-torre'],['g-bogo'],['mg-alekhine','mg-nimzowitsch'],['g-reti24'],['d-capablanca','d-lasker'],['mg-menchik','mg-euwe'],['mg-botvinnik'],['d-alekhine']]",
'coldwar':"[['g-geller'],['mg-smyslov','d-botvinnik'],['mg-fischer'],['g-nezh'],['mg-tal','r-reyk'],['g-bond'],['g-byrne'],['mg-petrosian','g-larsen'],['g-reyk'],['g-korchnoi'],['g-octopus','r-octopus'],['d-tal','d-fischer']]",
'machines':"[['g-deepblue'],['r-kasparov'],['g-db97'],['g-topalov'],['g-fritz'],['g-alphazero'],['r-phil']]"}
for k,v in R.items():s,n=re.subn(r"(\{id:'%s'.*?rows:)\[\[.*?\]\]\}"%k,lambda m:m[1]+v+'}',s);assert n==1,k
open(p,'w').write(s)
SL={'g-sultan':'sultan-khan-capablanca-1930','g-damiano':'damiano-1512','g-fool':'greco-bishop-mate','g-bowdler':'bowdler-conway-1788','g-cochrane':'cochrane-staunton-1841','g-kolisch':'kolisch-anderssen-1860','g-bird':'bird-morphy-1858','g-mongredien':'steinitz-mongredien-1862','g-spiel':'spielmann-flamberg-1914','g-tarrasch':'nimzowitsch-tarrasch-1914','g-bogo':'bogoljubow-alekhine-1922','g-reti24':'reti-bogoljubow-1924','g-torre':'adams-torre-1920','g-geller':'geller-euwe-1953','g-bond':'spassky-bronstein-1960','g-byrne':'robert-byrne-fischer-1963','g-larsen':'larsen-spassky-1970','g-korchnoi':'karpov-korchnoi-1974','g-db97':'deep-blue-kasparov-1997-game-6','g-fritz':'deep-fritz-kramnik-2006'}
p='/home/claude/site/data/slugs.js';s=open(p).read()
for k,v in SL.items():
    if f'"{k}"' not in s:s=s.replace('"g-polerio":',f'"{k}":"games/{v}",\n"g-polerio":',1)
open(p,'w').write(s)

import json,chess,subprocess,re
G=json.load(open('/home/claude/build/camp/games.json'));p='/home/claude/site/data/campaigns.js';s=open(p).read()
L=[('lopez','lopez','w',10,5),('polerio','polerio','w',10,3),('gift','gift','w',12,6),('smother','smother','b',21,3),('legal','legal','w',8,3),('smith','smith','b',53,7),('remusat','remusat','w',16,6),('turk','turk','b',21,3),('bertrand','bertrand','w',26,5),('bourd','bourd','b',63,6),('evergreen','evergreen','w',38,5),('paulsen','paulsen','b',33,4),('hamppe','hampstein','b',37,5),('meitner','meitner','b',31,3),('schlechter','schlech','w',110,3),('reti','reti','w',16,3),('zukertort','zuk','w',54,6),('edlasker','edlasker','w',20,8),('marshall','marshall','b',41,3),('rotlewi','rotlewi','b',43,4),('nezh','nezh','b',47,5),('reyk','fs6','w',74,4),('octopus','kk16','b',67,5),('deepblue','db1','w',64,5),('topalov','topalov','w',46,5),('alphazero','alpha','w',92,4)]
RES={'smother':'0–1','smith':'0–1','turk':'0–1','bourd':'0–1','paulsen':'0–1','hamppe':'0–1','meitner':'½–½','marshall':'0–1','rotlewi':'0–1','nezh':'0–1','octopus':'0–1'}
o=[]
for i,k,sd,a,n in L:
    M=G[k].split();assert (a%2==0)==(sd=='w'),i;assert a+2*(n-1)<len(M),(i,len(M))
    o.append("{id:'g-%s',cp:1,side:'%s',at:%d,mo:[%d,%d],res:'%s',m:'%s'}"%(i,sd,max(0,min(a,(a//2 if a>40 else a)//2*2+(sd=='b'))) if a>40 else a,a,n,RES.get(i,'1–0'),G[k]))
s=s.replace('@@G@@',',\n'.join(o))
def fen(k,ply):
    b=chess.Board()
    for x in G[k].split()[:ply]:b.push_san(x)
    return b.fen()
A=json.load(open('/home/claude/build/camp/all.json'));G['capa']=A['mg-capablanca']
R=[('r-bourd','bourd',55,'win',0,0),('r-lasker','schlech',107,'draw',14,0),('r-capa','capa',34,'win',0,2000),('r-reyk','fs6',44,'win',0,2000),('r-octopus','kk16',45,'win',0,2000),('r-kasparov','db2',89,'draw',14,0)]
o=[]
for i,k,a,g,h,bot in R:
    f=fen(k,a);print(i,f);o.append("{id:'%s',lv:[1600,2500],fen:'%s',goal:'%s',%s%sk:'hist'}"%(i,f,g,f'hold:{h},' if h else '',f'bot:{bot},' if bot else ''))
s=s.replace('@@R@@',',\n'.join(o))
O=json.load(open('/home/claude/site/data/odd.json'))['old']
js="const {solve,line}=require('/home/claude/build/camp/solve.js');const O=%s;const r={};for(const [v,n,f] of O){const p=new VPos(v,f);const s=solve(p,n,false);if(s.d!==n||s.f.length!==1)continue;const l=line(p,n,false);if(l.includes('('))continue;(r[v]=r[v]||[]).push([n,f,l])}console.log(JSON.stringify(r))"%json.dumps([x for x in O if x[1]==2])
r=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout)
for v in r:print(v,len(r[v]),r[v][:6])
json.dump(r,open('/home/claude/build/camp/old2.json','w'))
open('/home/claude/build/camp/campaigns.tmp.js','w').write(s)

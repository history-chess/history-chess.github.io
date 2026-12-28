import sys;sys.path.insert(0,'/tmp/own')
from perf import *
from music21 import converter
W=sys.argv[1:]
want=lambda n:not W or n in W
def abc(s,m='2/4',l='1/16',k='D'):
    r=converter.parse(f'X:1\nT:x\nM:{m}\nL:{l}\nK:{k}\n{s}\n',format='abc').flatten()
    return [(float(n.offset),float(n.quarterLength),p.midi) for n in r.notes for p in n.pitches if n.quarterLength>0]
def shift(N,dt,tr=0):return [(a+dt,b,p+tr) for a,b,p in N]
def length(N):return round(max(a+b for a,b,_ in N)*4)/4
DIA=lambda key:[(key+i)%12 for i in(0,2,4,5,7,9,11)]
def third(p,key,k=2):
    D=DIA(key);q=p;c=0
    while c<k:
        q-=1
        if q%12 in D:c+=1
    return q
def field(bars,q0,beats,out,roll=(),soft=0,big=True):
    """полевой барабан: такты по beats четвертей"""
    P=[(0,102),(.5,58),(.75,64),(1,92),(1.5,58),(1.75,64)] if beats==2 else [(0,102),(.75,56),(1,84),(1.5,60),(2,96),(2.75,56),(3,84),(3.25,56),(3.5,64),(3.75,60)]
    for b in range(bars):
        t=q0+b*beats
        if b in roll:
            for i in range(beats*8):out.append(('sn',t+i/8,.1,50,46+i*(44//(beats*8))+(16 if i==0 else 0)-soft))
        else:
            for a,v in P:out.append(('sn',t+a,.1,50,v-soft))
            out.append(('sn',t-.06,.05,50,40-soft//2)) if b%2==0 else None
        if big:
            out.append(('bd',t,.5,49,92-soft));out.append(('bd',t+beats/2,.5,49,74-soft)) if beats>2 or b%4==3 else None
S=lambda q,bpm:q*60/bpm
def out(N,inst,name,bpm,**k):write([(a,S(s,bpm),S(d,bpm),p,v) for a,s,d,p,v in N],inst,'/tmp/own/'+name,**k)
if want('paris'):
    A=abc('(d2d>e) (d2d>e)|(d2d>e) (gfe)d|e2e>f e2e>f|e2e>f agfe|f2f>g f2f>g|f2f>g bagf|e2e>d e2e>d|efge cABc|d2d>e d2d>e|d2d>e gfed|e2e>f e2e>f|e2e>f agfe|f2fd a3g|f2fd a3g|fede f2e2|d2d2 d4|')
    B1=abc('a8-|a2f2 b2a2|g2gf g2gf|g2gf g4|g8|g2e2 a2g2|f2fe f2fe|f2fe f4|');B2=abc('ABcd cBAG|FGAB AGFE|d2d2 e2e2|f2f2 e4|ABcd cBAG|FGAB AGFE|d2e2 f2d2|d2d2 d4|')
    B3=abc('c2d2 e2f2|g2f2 e2d2|c2d2 e2f2|g2f2 e4|ABcd cBAG|FGAB AGFE|d2e2 f2e2|d2d2 d4|')
    R=abc('(EF/G/)|AB cB AGEG|cdec d2ef/g/|a=ged cAGE|GFGA G2EF/G/|ABcB AGEG|cdec d2ef/g/|a=ged cAGE|A2AB A2ef/g/|a=ged cdef|gega g2ef/g/|a=ged cAGE|GFGA G2EF/G/|ABcB AGEG|cdec d2ef/g/|a=ged cAGE|A2AB A2z2|',m='4/4',l='1/8',k='A dor')
    N=[];t=4
    field(2,0,2,N,roll=(1,));
    seq=[(A,1),(B1,2),(B1,3),(B2,2),(B2,3),(B3,2),(B3,3),(A,3)]
    for s,m in seq:
        L=16 if len(s)>60 else 16
        for a,d,p in s:
            N.append(('f1',t+a,d*.92,p,88));
            if m&1:N.append(('f2',t+a,d*.92,third(p,2),72))
            else:N.append(('f2',t+a,d*.92,p,70))
        bars=round(length(s)/2);field(bars,t,2,N,roll=(bars-1,));t+=bars*2
    field(2,t,2,N,roll=(1,));t+=4
    # «Бонапарт переправляется через Рейн»: медленнее, в две флейты
    t2=t;M=R;off=0
    for rep in(0,1):
        for a,d,p in M:
            s=t+a*1.0
            N.append(('f1',s,d*.95,p,84))
            if rep:N.append(('f2',s,d*.95,third(p,7),66))
        bars=16;field(bars,t+1,4,N,roll=(3,7,11,15),soft=14);t+=64
    inst={'f1':(0,72,54,80),'f2':(0,73,74,74),'sn':(128,56,60,118),'bd':(128,59,64,122)}
    # бочка и малый — разные наборы, поэтому играем их отдельно и сводим
    D=[n for n in N if n[0]!='bd'];Bd=[n for n in N if n[0]=='bd']
    out(D,{k:inst[k] for k in('f1','f2','sn')},'paris-a',92,rev=(.5,.5,.8,.3));out(Bd,{'bd':inst['bd']},'paris-b',92,rev=(.5,.5,.8,.3))
    subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/own/paris-a.wav','-i','/tmp/own/paris-b.wav','-filter_complex','amix=inputs=2:normalize=0:duration=longest','/tmp/own/paris.wav'])
if want('seikilos'):
    a,c,d,e,g,f,x=69,73,74,76,67,66,64
    # высоты по буквам C Z Z KIZ I / K I Z IK O C OF / C K Z I KI K C OF / C K O I Z K C C CX, длительности в хронах
    V=[[(a,1),(e,2),(e,3),(c,1),(d,1),(e,1),(d,3)],[(c,2),(d,1),(e,2),(d,.5),(c,.5),(g,1),(a,2),(g,1),(f,2)],[(a,1),(c,1),(e,1),(d,1),(c,1),(d,1),(c,1),(a,2),(g,1),(f,2)],[(a,1),(c,1),(g,1),(d,1),(e,1),(c,1),(a,1),(a,2),(a,1),(x,2)]]
    N=[];t=0;q=.5
    def drone(t0,n,v=52):
        for i in range(n):
            for s,p in((0,45),(1.5,52),(3,57),(4.5,52)):N.append(('ly',t0+i*6*q+s*q,1.8,p,v+(8 if s==0 else 0)))
    def drum(t0,n,v=48):
        for i in range(n):
            for s,k,w in((0,61,14),(1,60,-8),(2,60,0),(3,61,6),(5,60,-4)):N.append(('dr',t0+i*6*q+s*q,.2,k,v+w))
    def voice(k,t0,tr,v,orn=False):
        s=t0
        for L in V:
            tot=sum(x[1] for x in L)
            for p,z in L:
                N.append((k,s,z*q*.97,p+tr,v+(6 if z>=2 else 0)));s+=z*q*12/tot
        return s
    drone(0,2);t=12*q
    for i,(k,tr,dr,bk) in enumerate([('ly2',0,0,1),('fl',0,1,1),('sh',-12,1,1),('fl',0,1,1)]):
        drone(t,8,50 if i else 46)
        if dr:drum(t,8)
        voice(k,t,tr,84 if k!='sh' else 66)
        if i==3:voice('ly2',t,0,70);voice('sh',t,-12,48)
        t+=48*q
        if i<3:drone(t,2,46);drum(t,2,40) if dr else None;t+=12*q
    drone(t,1,44)
    inst={'ly':(0,46,54,88),'ly2':(0,24,60,104),'fl':(0,75,72,72),'sh':(0,71,46,70),'dr':(128,48,64,86)}
    write(N,inst,'/tmp/own/seikilos',rate=1,rev=(.85,.3,.9,.5),jit=.014)
if want('jasmine'):
    num={'1':0,'2':2,'3':4,'5':7,'6':9};base=67
    def J(s):
        R=[];t=0
        for w in s.split():
            n,dur=w.split(':');o=n.count("'")*12-n.count(',')*12;R.append((t,float(dur),base+num[n[0]]+o)) if n[0]!='0' else None;t+=float(dur)
        return R,t
    M,L=J("3:1 3:.5 5:.5 6:.5 1':.5 1':.5 6:.5 5:1 5:.5 6:.5 5:2 3:1 3:.5 5:.5 6:.5 1':.5 1':.5 6:.5 5:1 5:.5 6:.5 5:2 5:1 5:1 5:1 3:.5 5:.5 6:1 6:1 5:2 3:1 2:.5 3:.5 5:1 3:.5 2:.5 1:1 1:.5 2:.5 1:2 3:.5 2:.5 1:.5 3:.5 2:1.5 3:.5 5:1 6:.5 1':.5 5:2 2:1 3:.5 5:.5 2:.5 3:.5 1:.5 6,:.5 5,:2 6,:1 1:1 2:1.5 3:.5 1:.5 2:.5 1:.5 6,:.5 5,:4")
    N=[];t=0
    pent=[0,2,4,7,9]
    ch=[0,0,0,0,0,0,0,0,4,4,0,0,0,0,0,0,0,0,4,4,1,1,4,4,1,1,4,4]
    roots={0:[43,50,55,59,62],4:[40,47,52,55,59],1:[45,52,57,59,64]}
    def acc(t0,beats,v=48):
        for b in range(0,int(beats),2):
            R=roots[ch[(b//2)%len(ch)]] if beats>8 else roots[0]
            for i,s in enumerate((0,.5,1,1.5)):N.append(('zh2',t0+b+s,1.6,R[(0,2,3,4)[i]],v+(8 if i==0 else -4)))
    acc(0,8,46)
    for i,s in enumerate((79,76,74,71,69,67,64,62)):N.append(('zh',6+i*.12,1.5,s,54+i*2))
    t=8
    for i,(k,tr,v) in enumerate([('zh',0,84),('fl',0,78),('er',0,70)]):
        acc(t,L)
        for a,d,p in M:
            N.append((k,t+a,d*(1.4 if k=='zh' else .97),p+tr,v+(5 if a%2==0 else 0)))
            if k=='zh' and d>=2:
                for j in range(1,int(d*4)):N.append(('zh',t+a+j*.25,.3,p+tr,max(40,v-26+j*2-(j>4)*j*2)))
            if i==2 and d>=1:N.append(('zh',t+a,1.2,p-12,58))
        t+=L
        if i<2:acc(t,4,44);t+=4
    N.append(('zh2',t,3,43,50));N.append(('zh',t+.1,3,67,56));N.append(('zh',t+.25,3,74,50))
    inst={'zh':(0,107,58,112),'zh2':(0,107,76,84),'fl':(0,73,50,92),'er':(8,40,68,86)}
    out(N,inst,'jasmine',69,rev=(.8,.35,.9,.45),jit=.012)
R2=lambda f:notes('/tmp/mid/%s.midi'%f)
if want('belle'):
    R=R2('belle');ids=sorted({r[0] for r in R});D=max(r[2]+r[3] for r in R);N=[]
    print('belle',ids,D,[(i,sum(r[0]==i for r in R)) for i in ids])
    V=[('dr',)]+[None]*4;T=ids[1:]
    for rep,(sets,v) in enumerate([(['re','lu','lu','lu'],80),(['vi','vi','vi','ce'],76),(['re','lu','vi','ce'],82),(['re','vi','vi','ce'],86)]):
        o=rep*D
        for tr,p,s,d,n,vv,b in R:
            if tr==ids[0]:
                if rep:N.append(('dr',o+s,.2,61 if (b%2)<.01 else 60,58+(10 if (b%2)<.01 else 0)))
            else:
                i=T.index(tr);k=sets[i];N.append((k,o+s,d,n,v-(0 if i==0 else 12)));
                if rep==3 and i==0:N.append(('lu',o+s,d,n,70))
    write(N,{'re':(0,74,50,96),'lu':(0,24,70,96),'vi':(30,49,78,84),'ce':(40,49,88,92),'dr':(128,48,60,80)},'/tmp/own/belle',rate=.92,rev=(.7,.4,.8,.42))
if want('milan'):
    R=R2('milan');D=max(r[2]+r[3] for r in R);N=[]
    for rep in(0,1):
        for tr,p,s,d,n,v,b in R:N.append(('g',rep*D+s,max(d,.9),n,(76 if rep==0 else 82)+(8 if b%2<.01 else 0)-(6 if n<55 else 0)))
    write(N,{'g':(0,24,60,110)},'/tmp/own/milan',rate=.86,rev=(.6,.4,.8,.4),jit=.012,seed=5)
def keys(f,name,prog,rate,**k):
    R=R2(f);ids=sorted({r[0] for r in R});N=[]
    top={}
    for r in R:top[round(r[2],2)]=max(top.get(round(r[2],2),0),r[4])
    for tr,p,s,d,n,v,b in R:
        ph=math.sin(math.pi*((s%8)/8));m=(8 if n==top[round(s,2)] else -8)
        N.append(('k',s,d,n,(66 if v in(90,) else v*.72)+m+ph*10+(5 if b%1<.01 else 0)))
    write(N,{'k':prog},'/tmp/own/'+name,rate=rate,jit=.009,**k)
if want('sauvages'):keys('sauvages','sauvages',(8,6,64,110),.98,rev=(.5,.5,.8,.35))
if want('tambourin'):keys('tambourin','tambourin',(0,6,64,112),1.5,rev=(.5,.5,.8,.35))
if want('turca'):keys('turca','turca',(8,0,64,112),1.18,rev=(.55,.45,.8,.35))
if want('swan'):
    R=R2('swan');keys('swan','swan',(8,0,64,112),1.0,rev=(.7,.4,.8,.42))
if want('moonlight'):
    R=R2('moon');N=[];P=[]
    for tr,p,s,d,n,v,b in R:
        if tr==sorted({r[0] for r in R})[0]:
            mel=n>=66 and d>=.6 or n>=68 and d>=.2 and False
            v=64 if mel else 42+3*math.sin(s*math.pi/4)+(3 if b%1<.01 else 0)
        else:v=50 if n<45 else 45
        ph=6*math.sin(math.pi*((s%16)/16));N.append(('k',s,d,n,v+ph))
    T=max(r[2] for r in R);i=0
    while i<T+2:P+=[(i+.06,127),(i+1.96,0)];i+=2
    write(N,{'k':(8,0,64,115)},'/tmp/own/moonlight',rate=.9,rev=(.75,.35,.85,.45),jit=.012,ped={'k':P},lift=6)

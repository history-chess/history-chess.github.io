import sys;sys.path.insert(0,'/tmp/own')
from perf import *
# состав оркестра: дорожка -> (банк, программа, панорама, громкость)
def orch(f,out,M,rate=1,lift=0,seed=3):
    R=notes('/tmp/mid/%s.midi'%f);ids=sorted({r[0] for r in R});inst={};N=[]
    for t,i in zip(ids,M):
        inst[t]=i
    for t,p,s,d,n,v,b in R:
        f=b%1;v+= (3 if f<.01 else 0)
        N.append((t,s,d,n,v))
    write(N,inst,'/tmp/own/'+out,rate=rate,lift=lift,seed=seed)
fl=(0,73,56,84);ob=(0,68,70,80);cl=(0,71,58,84);bn=(0,70,72,86);hn=(0,60,44,80);hn2=(0,60,40,78);tr=(0,56,80,66);ti=(0,47,66,88)
v1=(20,48,30,108);v2=(25,48,46,102);va=(30,48,78,104);vc=(40,48,92,108);cb=(50,48,100,104)
W=sys.argv[1:]
def go(n,*a,**k):
    if not W or n in W:orch(*a,**k)
go('beethoven-7','s72','beethoven-7',[fl,ob,cl,bn,hn,tr,ti,v1,v2,va,vc,cb],rate=.96)
go('eroica-march','eroica2','eroica-march',[fl,ob,cl,bn,hn,hn2,tr,ti,v1,v2,va,vc,cb],rate=1.0)
go('eroica-scherzo','eroica3','eroica-scherzo',[fl,ob,cl,bn,hn,tr,ti,v1,v2,va,vc,cb],rate=.97)
go('egmont','egmont','egmont',[fl,fl,ob,cl,bn,hn,hn2,tr,ti,v1,v2,va,vc,cb])
go('mehul-menuet','mehul3','mehul-menuet',[fl,ob,cl,bn,hn,ti,v1,v2,va,vc,cb])
go('mehul-finale','mehul4','mehul-finale',[fl,ob,cl,bn,hn,ti,v1,v2,va,vc,cb])
go('march-woo29','woo29','march-woo29',[(0,71,46,100),(0,60,64,92),(0,70,84,100)],rate=.95)

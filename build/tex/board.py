# Фактуры досок: серое поле, которое ложится на цвет полей наложением hard-light (0,5 — без изменений).
from rel import *
from PIL import Image
Q=150;W=Q*8
yy,xx=np.mgrid[0:W,0:W].astype(np.float32)
sx,sy=(xx//Q).astype(int),(yy//Q).astype(int);ux,uy=(xx%Q)/Q,(yy%Q)/Q
dark=((sx+sy)%2==1)            # поле a8 светлое
R=np.random.default_rng(7)
def cut(f,seed,flip=True,pad=1.7):
    # каждое поле выпилено из своего места большой заготовки
    r=np.random.default_rng(seed);H,V=f.shape[:2];o=np.zeros((W,W)+f.shape[2:],np.float32)
    for j in range(8):
        for i in range(8):
            y,x=r.integers(0,H-Q),r.integers(0,V-Q);t=f[y:y+Q,x:x+Q]
            if flip and r.random()<.5:t=t[:,::-1]
            if flip and r.random()<.5:t=t[::-1]
            o[j*Q:j*Q+Q,i*Q:i*Q+Q]=t
    return o
def per(seed,s):return np.random.default_rng(seed).standard_normal((8,8)).astype(np.float32)[sy,sx]*s
def seam(w=1.3,deep=.2,hi=.1):
    # фаска: слева и сверху светлая грань, справа и снизу тень, между полями щель
    dl=np.minimum(ux,uy)*Q;dr=np.minimum(1-ux,1-uy)*Q
    return hi*np.exp(-(dl/(w*1.8))**2)-deep*np.exp(-(dr/(w*1.5))**2)-deep*.6*np.exp(-(dl/(w*.55))**2)
def sheen(a=.05):return a*(1-(xx+yy)/W)-.035*np.clip(np.hypot(xx/W-.5,yy/W-.5)*1.9-.75,0,1)
def warp(f,dx,dy):
    H,V=f.shape;Y,X=np.mgrid[0:H,0:V].astype(np.float32);return cv2.remap(f.astype(np.float32),(X+dx).astype(np.float32),(Y+dy).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
B=2400
def wood(seed=1,warm=1.):
    Y,X=np.mgrid[0:B,0:B].astype(np.float32)
    w1=noise((B,B),520,1700,seed,3)*70;w2=noise((B,B),70,900,seed+1,2)*5
    v=X+w1*.8+w2+20*np.sin(Y/900+seed)
    r=(v/23)%1;ring=np.where(r<.82,r/.82,(1-r)/.18)          # годовые кольца: плавно темнеют и обрываются
    ring=g(ring,1.1)-.5;amp=.6+.4*np.clip(noise((B,B),300,1200,seed+2,2),-1,1.4)
    fib=noise((B,B),2.2,170,seed+3,3);fib2=noise((B,B),9,420,seed+4,2)
    por=np.clip(noise((B,B),1.6,34,seed+5,2)-1.35,0,1.2)
    ray=noise((B,B),60,16,seed+6,3)*.35                        # муар поперёк волокна
    t=-(ring*amp*.34+fib*.055+fib2*.06+por*.22)+ray*.055
    o=cut(t,seed+9);o=np.where(dark,o*1.0,o*.62)
    return .5+o*.62+per(seed+11,.028)+seam()+sheen(),(1.,.955,.86)
def marble(seed=2):
    b=noise((B,B),420,420,seed,6,.55);q1=noise((B,B),300,300,seed+1,5,.6)*95;q2=noise((B,B),300,300,seed+2,5,.6)*95
    def veins(f,w):return np.exp(-(np.abs(f)/w)**1.0)
    v1=veins(warp(noise((B,B),340,520,seed+3,3,.45),q1,q2),.045);v2=veins(warp(noise((B,B),150,210,seed+4,3,.45),q2,q1),.035)*np.clip(noise((B,B),500,500,seed+6,2),0,1)
    cl=cut(b,seed+9);vv=cut(np.dstack([v1,v2]),seed+9)
    o=np.where(dark,cl*.035+vv[...,0]*.20+vv[...,1]*.11,cl*.026-vv[...,0]*.17-vv[...,1]*.10)
    return .5+o+per(seed+11,.018)+seam(1.1,.16,.12)+sheen(.06),(1.,1.,1.02)
def stonegrain(seed,s=1.):return noise((W,W),2.2,2.2,seed,2)*.028*s+noise((W,W),9,9,seed+1,3)*.02*s
def papyrus(seed=3):
    a=noise((B,B),260,3.2,seed,3);b=noise((B,B),4.2,300,seed+1,3);k=noise((B,B),11,700,seed+2,2)
    st=np.clip(noise((B,B),700,2.0,seed+3,2)-1.2,0,1)
    t=a*.045+b*.05+k*.035-st*.13;o=cut(t,seed+4,False)
    return .5+np.where(dark,o*1.05,o*.8)+noise((W,W),240,240,seed+5,4)*.028+per(seed+11,.02)+seam(1.,.13,.07)+sheen(),(1.,.95,.82)
def pits(seed,n,rmax,deep):
    r=np.random.default_rng(seed);m=np.zeros((W,W),np.float32);l=np.zeros((W,W),np.float32)
    for _ in range(n):
        x,y,q=r.integers(0,W),r.integers(0,W),r.random()**3*rmax+1.1;ax=(q,q*r.uniform(.5,1));an=r.uniform(0,180)
        cv2.ellipse(m,((float(x),float(y)),(ax[0]*2,ax[1]*2),an),1,-1,cv2.LINE_AA);cv2.ellipse(l,((float(x+.9),float(y+1.1)),(ax[0]*2,ax[1]*2),an),1,-1,cv2.LINE_AA)
    return -m*deep+np.clip(l-m,0,1)*deep*.8
def sand(seed=4):
    lay=noise((B,B),900,34,seed,4);o=cut(lay,seed+3,False)*.04
    return .5+o+stonegrain(seed,1.25)+pits(seed,900,3.4,.13)+per(seed+11,.026)+seam(1.5,.2,.11)+sheen(),(1.,.95,.85)
def clay(seed=5):
    m=cut(noise((B,B),190,190,seed,5,.55),seed+3)*.042;edge=np.minimum(np.minimum(ux,1-ux),np.minimum(uy,1-uy))*Q
    burn=-.10*np.exp(-(edge/13)**2)*(1+.5*noise((W,W),40,40,seed+1,2))
    rid=np.sin(uy*Q/2.6+noise((W,W),160,60,seed+2,2)*1.1)*.012
    return .5+m+burn+rid+stonegrain(seed,1.)+pits(seed,420,2.2,.12)+per(seed+11,.03)+seam(1.8,.22,.12)+sheen(),(1.,.93,.83)
def mosaic(seed=6):
    c=Q/6;r=np.random.default_rng(seed);jx=noise((W,W),60,60,seed,2)*1.1;jy=noise((W,W),60,60,seed+1,2)*1.1
    X=xx+jx;Y=yy+jy;ix=np.clip((X//c).astype(int),0,47);iy=np.clip((Y//c).astype(int),0,47);fx=X%c;fy=Y%c
    tn=r.standard_normal((48,48)).astype(np.float32)[iy,ix]*.052;gx=r.standard_normal((48,48)).astype(np.float32)[iy,ix];gy=r.standard_normal((48,48)).astype(np.float32)[iy,ix]
    tilt=((fx/c-.5)*gx+(fy/c-.5)*gy)*.05
    e=np.minimum(np.minimum(fx,c-fx),np.minimum(fy,c-fy));gr=np.exp(-(e/1.35)**2);tl=np.exp(-((np.minimum(fx,fy)-2.6)/1.1)**2);br=np.exp(-((np.minimum(c-fx,c-fy)-2.6)/1.2)**2)
    return .5+tn+tilt+tl*.075-br*.075-gr*.2+stonegrain(seed,.5)+sheen(),(1.,.95,.88)
def engrave(lines,deep=.17,soft=1.):
    # гравировка: тёмная канавка и светлый нижний край
    a=g(lines,soft);return -a*deep+np.clip(np.roll(np.roll(a,2,0),2,1)-a,0,1)*deep*.9
def tileart(fn,ss=4):
    t=np.zeros((Q*ss,Q*ss),np.float32);fn(t,Q*ss);t=cv2.resize(t,(Q,Q),interpolation=cv2.INTER_AREA);return np.tile(t,(8,8))
def poly(t,p,s,w,closed=False):cv2.polylines(t,[np.int32(np.array(p,np.float32)*s/60)],closed,1.,int(w*s/60),cv2.LINE_AA)
def jali(seed=7):
    def f(t,s):
        poly(t,[(30,4),(37.5,22.5),(56,30),(37.5,37.5),(30,56),(22.5,37.5),(4,30),(22.5,22.5)],s,1.5,True)
        for a,b in(((0,0),(22,22)),((60,0),(38,22)),((0,60),(22,38)),((60,60),(38,38))):poly(t,[a,b],s,1.5)
        cv2.circle(t,(s//2,s//2),int(6*s/60),1.,int(1.5*s/60),cv2.LINE_AA);cv2.circle(t,(s//2,s//2),int(1.6*s/60),1.,-1,cv2.LINE_AA)
    m,_=marble(seed);return .5+(m-.5)*.62+engrave(tileart(f),.19)+stonegrain(seed,.4),(1.,.96,.88)
def lattice(seed=8):
    def f(t,s):
        poly(t,[(10,10),(50,10),(50,50),(10,50)],s,1.8,True);poly(t,[(20,20),(40,20),(40,40),(20,40)],s,1.8,True)
        for a in(((30,0),(30,20)),((30,40),(30,60)),((0,30),(20,30)),((40,30),(60,30)),((10,0),(10,10)),((50,0),(50,10)),((10,50),(10,60)),((50,50),(50,60)),((0,10),(10,10)),((50,10),(60,10)),((0,50),(10,50)),((50,50),(60,50))):poly(t,a,s,1.8)
    w,_=wood(seed);return .5+(w-.5)*.6+engrave(tileart(f),.17),(1.,.94,.86)
def silk(seed=9):
    def f(t,s):
        for oy in(0,1,2,3,4):
            for ox in(-1,0,1,2):
                cx=int((ox*60+(30 if oy%2 else 0))*s/60);cy=int((oy*15+15)*s/60)
                for r in(28,19,10):cv2.ellipse(t,(cx,cy),(int(r*s/60),int(r*s/60)*1),0,180,360,1.,int(1.3*s/60),cv2.LINE_AA)
    th=np.sin(xx*np.pi/1.5)*.012+np.sin(yy*np.pi/2.)*.018;sl=noise((W,W),240,2.4,seed,2)*.02+noise((W,W),2.4,240,seed+1,2)*.014
    fold=noise((W,W),420,240,seed+2,3)*.03;t=g(tileart(f),.8)
    return .5+th+sl+fold+np.where(dark,t*.13,-t*.10)+per(seed+11,.012)+seam(1.,.12,.05)+sheen(.07),(1.,.96,.88)
def jade(seed=10):
    q1=noise((B,B),260,260,seed,4)*120;q2=noise((B,B),260,260,seed+1,4)*120;cl=warp(noise((B,B),240,240,seed+2,6,.6),q1,q2)
    fl=np.clip(warp(noise((B,B),60,90,seed+3,4,.6),q2,q1)-.9,0,1.5);cr=np.exp(-np.abs(warp(noise((B,B),420,420,seed+4,3),q1,q2))/.02)
    o=cut(np.dstack([cl,fl,cr]),seed+5);glow=.05*np.exp(-(((ux-.34)/.34)**2+((uy-.3)/.3)**2))
    return .5+o[...,0]*.06+o[...,1]*.10-o[...,2]*.055+glow+per(seed+11,.022)+seam(1.6,.17,.17)+sheen(.06),(.97,1.,.97)
def stone(seed=11):
    m=cut(noise((B,B),170,170,seed,6,.6),seed+2)*.045;edge=np.minimum(np.minimum(ux,1-ux),np.minimum(uy,1-uy))*Q+noise((W,W),14,14,seed+3,3)*2.2
    chip=np.where(edge<2.6,-.2,0)+.08*np.exp(-((edge-4.6)/1.6)**2)
    r=np.random.default_rng(seed);c=np.zeros((W,W),np.float32)
    for _ in range(26):
        x,y,a=r.integers(0,W),r.integers(0,W),r.uniform(0,6.3);p=[(x,y)]
        for _ in range(r.integers(5,13)):a+=r.normal(0,.5);x+=np.cos(a)*9;y+=np.sin(a)*9;p.append((x,y))
        cv2.polylines(c,[np.int32(p)],False,1.,1,cv2.LINE_AA)
    ch=np.clip(noise((W,W),3,26,seed+5,2)-1.5,0,1)*.1
    return .5+m+g(chip.astype(np.float32),.8)+engrave(c,.17,.7)-ch+stonegrain(seed,1.35)+pits(seed,700,3.,.14)+per(seed+11,.035)+sheen(),(1.,.99,.97)
def stars(seed=12):
    neb=noise((W,W),420,420,seed,6,.55)*.028+noise((W,W),900,240,seed+1,4)*.018;r=np.random.default_rng(seed);s=np.zeros((W,W),np.float32)
    for _ in range(520):
        x,y=r.integers(4,W-4),r.integers(4,W-4);q=r.random()**5;cv2.circle(s,(int(x*8),int(y*8)),int(8*(.5+q*2.1)),float(.35+.65*r.random()),-1,cv2.LINE_AA,3)
    for _ in range(13):
        x,y=r.integers(30,W-30),r.integers(30,W-30);l=r.integers(9,20)
        for dx,dy in((1,0),(0,1)):
            for t in range(-l,l+1):
                X,Y=x+dx*t,y+dy*t
                if 0<=X<W and 0<=Y<W:s[Y,X]=max(s[Y,X],(1-abs(t)/l)**1.6)
    st=np.clip(s+g(s,3.2)*1.5,0,1);br=noise((W,W),300,1.4,seed+4,2)*.012
    return .5+neb+br+np.where(dark,st*.42,st*.2)+per(seed+11,.014)+seam(1.1,.16,.12)+sheen(.07),(1.,1.,1.03)
def paper(seed=13):
    a=np.zeros((W,W),np.float32);c=W//2
    def ci(r,w=3):cv2.circle(a,(c,c),int(r*3),1.,w,cv2.LINE_AA)
    ci(186);ci(180,1);ci(150);ci(75);ci(71,1);P=lambda *p:cv2.polylines(a,[np.int32([(c+x*3,c+y*3) for x,y in p])],True,1.,3,cv2.LINE_AA)
    P((0,-150),(130,75),(-130,75));P((-106,-106),(106,-106),(106,106),(-106,106))
    for i in range(72):
        t=i*np.pi/36;r1=558;r2=540 if i%6 else 522;cv2.line(a,(int(c+np.cos(t)*r1),int(c+np.sin(t)*r1)),(int(c+np.cos(t)*r2),int(c+np.sin(t)*r2)),1.,2,cv2.LINE_AA)
    ink=g(a,.8)*(.7+.3*np.clip(noise((W,W),30,30,seed,3)+.5,0,1))
    fib=noise((W,W),26,2.2,seed+1,3)*.012+noise((W,W),2.2,26,seed+2,3)*.012;mot=noise((W,W),330,330,seed+3,6,.6)*.028
    st=np.abs(noise((W,W),430,430,seed+4,3)-.5);ring=np.exp(-(st/.03)**2)*.035
    return .5+mot-ring+fib-np.where(dark,ink*.12,ink*.17)+per(seed+11,.014)+seam(1.,.12,.06)+sheen(),(1.,.95,.84)
def satin(seed=14):
    br=noise((B,B),420,1.8,seed,3)*.009+noise((B,B),500,14,seed+1,2)*.005;o=cut(br,seed+2,False)
    gl=.04*(1-(ux+uy))+.02
    return .5+o+gl+noise((W,W),300,300,seed+3,4)*.012+per(seed+11,.012)+seam(1.5,.15,.16)+sheen(.05),(1.,1.,1.)
# сила фактуры на светлых и тёмных полях и оттенок теней (степени для красного, зелёного, синего)
K=dict(wood=(.55,.92,(.72,1.,1.42)),marble=(.62,.95,(1.,1.,.96)),papyrus=(.42,.72,(.7,1.,1.5)),sand=(.5,.85,(.8,1.,1.3)),clay=(.5,.85,(.7,1.05,1.4)),
 mosaic=(.55,.8,(.85,1.,1.18)),jali=(.62,.8,(.75,1.02,1.35)),lattice=(.62,.75,(.75,1.02,1.35)),silk=(.75,.9,(.75,1.,1.4)),jade=(.75,1.,(1.08,.94,1.05)),
 stone=(.42,.82,(.95,1.,1.05)),stars=(.45,1.,(1.06,1.,.9)),paper=(.75,.9,(.75,1.,1.45)),satin=(.26,1.,(1.,1.,1.)))
def out(name,r,q=76):
    f,_=r;kl,kd,e=K[name];d=np.clip(f-.5,-.46,.46);d=d*np.where(dark,kd,np.where(d<0,kl,1.));f=.5+d
    c=np.dstack([np.where(f<.5,.5*(2*f)**e[i],f) for i in range(3)])
    im=(np.clip(c,0,1)*255+.5).astype(np.uint8);os.makedirs('out/tx',exist_ok=True);p=f'out/tx/{name}.webp';Image.fromarray(im).save(p,quality=q,method=6);return os.path.getsize(p)
ALL=dict(wood=wood,marble=marble,papyrus=papyrus,sand=sand,clay=clay,mosaic=mosaic,jali=jali,lattice=lattice,silk=silk,jade=jade,stone=stone,stars=stars,paper=paper,satin=satin)
if __name__=='__main__':
    for n in sys.argv[1:] or ALL:print(n,out(n,ALL[n]())//1024,'КБ',flush=True)

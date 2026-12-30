# Фактуры досок: серое поле, которое ложится на цвет полей наложением hard-light (0,5 — без изменений).
# Правило одно: рисунок материала читается, но спокойнее фигур. Крупные мягкие переходы, волокно и зерно едва заметны, резких линий нет.
from rel import *
from PIL import Image
Q=192;W=Q*8;U=Q/150            # 192 точки на поле: хватает экранам с тройной плотностью; U переводит старые размеры
yy,xx=np.mgrid[0:W,0:W].astype(np.float32)
sx,sy=(xx//Q).astype(int),(yy//Q).astype(int);ux,uy=(xx%Q)/Q,(yy%Q)/Q
dark=((sx+sy)%2==1)            # поле a8 светлое
B=int(2400*U)
def nz(sx_,sy_,seed,o=3,p=.5,s=None):return noise((s or B,)*2,max(1.2,sx_*U),max(1.2,sy_*U),seed,o,p)
def fz(sx_,sy_,seed,o=3,p=.5):return nz(sx_,sy_,seed,o,p,W)
def cut(f,seed,flip=True):
    # каждое поле выпилено из своего места большой заготовки
    r=np.random.default_rng(seed);H,V=f.shape[:2];o=np.zeros((W,W)+f.shape[2:],np.float32)
    for j in range(8):
        for i in range(8):
            y,x=r.integers(0,H-Q),r.integers(0,V-Q);t=f[y:y+Q,x:x+Q]
            if flip and r.random()<.5:t=t[:,::-1]
            if flip and r.random()<.5:t=t[::-1]
            o[j*Q:j*Q+Q,i*Q:i*Q+Q]=t
    return o
def per(seed,s):return np.random.default_rng(seed).uniform(-1,1,(8,8)).astype(np.float32)[sy,sx]*s
def seam(deep=.07,hi=.045,w=2.2):
    # мягкая фаска: поле чуть светлее у левого верхнего края и чуть темнее у правого нижнего
    a=np.minimum(ux,uy)*Q/U;b=np.minimum(1-ux,1-uy)*Q/U
    return hi*np.exp(-(a/w)**1.3)-deep*np.exp(-(b/w)**1.3)
def lay(a=.035):
    # свет слева сверху и лёгкая тень к краям всей доски
    return a*(.5-(xx+yy)/(2*W))*2-.02*np.clip(np.hypot(xx/W-.5,yy/W-.5)*1.7-.7,0,1)
def warp(f,dx,dy):
    H,V=f.shape;Y,X=np.mgrid[0:H,0:V].astype(np.float32);return cv2.remap(f.astype(np.float32),(X+dx).astype(np.float32),(Y+dy).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
def turn(f,a):
    H,V=f.shape;return cv2.warpAffine(f,cv2.getRotationMatrix2D((V/2,H/2),a,1.45),(V,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def S(x):x=np.clip(x,0,1);return x*x*(3-2*x)
def wood(seed=1):
    # продольный распил: ровные слои с лёгким изгибом, мягкий край кольца, тонкое волокно вдоль
    Y,X=np.mgrid[0:B,0:B].astype(np.float32)/U
    bend=nz(620,2600,seed,2)*62+nz(120,1500,seed+1,2)*7
    v=X+bend+nz(210,2600,seed+2,1)*26                             # кольца то шире, то уже
    r=(v/18)%1;ring=np.where(r<.78,(r/.78)**1.7,1-(r-.78)/.22)   # летний слой темнеет плавно и мягко обрывается
    ring=g(ring,1.5*U)*(.7+.3*S(nz(260,1500,seed+4,2)*.7+.5))
    tone=nz(210,2200,seed+5,2)
    fib=g(nz(1.5,95,seed+6,2),.45*U);fib2=g(nz(5,260,seed+8,2),.8*U)
    t=-(ring-.33)*.078+tone*.02+fib*.017+fib2*.016
    glow=nz(330,190,seed+7,2)*.013                                 # перелив поперёк волокна
    o=cut(t+glow,seed+9)
    return .5+np.where(dark,o*1.1,o*.72)+per(seed+11,.018)+seam()+lay(),(1.,.97,.9)
def marble(seed=2,k=1.):
    # жилы идут наискосок, ветвятся и пропадают; края у них размыты
    q1=nz(380,380,seed+1,4)*85*U;q2=nz(380,380,seed+2,4)*85*U;q3=nz(70,70,seed+3,3)*9*U
    def vein(sd,sx_,sy_,w,m):
        f=turn(warp(nz(sx_,sy_,sd,2,.4),q1+q3,q2-q3),34)
        w=w*(.55+.9*S(nz(300,300,sd+50,2)*.6+.5));k_=S(nz(420,420,sd+60,2)*.8+m)
        return (np.exp(-(np.abs(f)/w)**1.25)*.75+np.exp(-np.abs(f)/(w*5))*.25)*k_
    v=g(vein(seed+10,250,1500,.035,.42)+vein(seed+20,130,900,.022,.12)*.6,.7*U)
    cl=g(warp(nz(330,330,seed+4,5,.5),q1,q2),3*U)
    o=cut(np.dstack([v,cl]),seed+9);v,cl=o[...,0],o[...,1]
    return .5+(np.where(dark,cl*.03+v*.15,cl*.022-v*.13))*k+per(seed+11,.012)+seam(.065,.05)+lay(.04),(1.,1.,1.01)
def grain(seed,s=1.):return g(fz(2.4,2.4,seed,2),.8*U)*.014*s+fz(16,16,seed+1,3)*.012*s
def papyrus(seed=3):
    # полоски тростника крест-накрест: тонкие, спокойные
    a=g(nz(520,4.5,seed,3),.7*U);b=g(nz(4.5,560,seed+1,3),.7*U);t=a*.013+b*.015+nz(300,300,seed+2,4)*.018
    o=cut(t,seed+4,False)
    return .5+np.where(dark,o,o*.9)+grain(seed+5,.5)+per(seed+11,.016)+seam(.055,.04)+lay(),(1.,.97,.88)
def sand(seed=4):
    o=cut(nz(1100,46,seed,4,.45),seed+3,False)*.028
    return .5+o+grain(seed,1.)+per(seed+11,.018)+seam(.075,.05,2.6)+lay(),(1.,.97,.9)
def clay(seed=5):
    m=cut(nz(230,230,seed,4,.5),seed+3)*.032;e=np.minimum(np.minimum(ux,1-ux),np.minimum(uy,1-uy))*Q/U
    return .5+m-.05*np.exp(-(e/15)**1.6)+grain(seed,.8)+per(seed+11,.022)+seam(.07,.05,2.8)+lay(),(1.,.96,.88)
def mosaic(seed=6):
    # камешки с мягкими краями, швы неглубокие
    c=Q/6;r=np.random.default_rng(seed);X=xx+fz(80,80,seed,2)*1.1*U;Y=yy+fz(80,80,seed+1,2)*1.1*U
    ix=np.clip((X//c).astype(int),0,47);iy=np.clip((Y//c).astype(int),0,47);fx=(X%c)/c-.5;fy=(Y%c)/c-.5
    tn=np.clip(r.standard_normal((48,48)),-1.6,1.6).astype(np.float32)[iy,ix]*.026
    d=(np.abs(fx*2)**5+np.abs(fy*2)**5)**.2                         # скруглённый квадрат
    gap=S((d-.86)/.14);rim=np.exp(-((d-.80)/.09)**2)*(-(fx+fy))*1.1
    return .5+g(tn+rim*.09-gap*.10,.7*U)+grain(seed,.5)+lay(),(1.,.97,.92)
def carve(lines,deep=.07,soft=1.1):
    # неглубокая резьба: тень в канавке и мягкий свет по нижнему краю
    a=g(lines,soft*U);k=max(1,round(2*U));return -a*deep+(np.roll(np.roll(a,k,0),k,1)-a).clip(0,1)*deep*.8
def tileart(fn,ss=4):
    t=np.zeros((Q*ss,Q*ss),np.float32);fn(t,Q*ss);t=cv2.resize(t,(Q,Q),interpolation=cv2.INTER_AREA);return np.tile(t,(8,8))
def poly(t,p,s,w,closed=False):cv2.polylines(t,[np.int32(np.array(p,np.float32)*s/60)],closed,1.,max(1,int(w*s/60)),cv2.LINE_AA)
def jali(seed=7):
    # восьмиконечная звезда инкрустацией: сама звезда чуть светлее поля, по краю тонкая канавка
    ST=[(30,5),(36.5,23.5),(55,30),(36.5,36.5),(30,55),(23.5,36.5),(5,30),(23.5,23.5)]
    def f(t,s):
        poly(t,ST,s,1.1,True);cv2.circle(t,(s//2,s//2),int(5.2*s/60),1.,int(1.1*s/60),cv2.LINE_AA)
        for a,b in(((0,0),(22,22)),((60,0),(38,22)),((0,60),(22,38)),((60,60),(38,38))):poly(t,[a,b],s,.9)
    def h(t,s):cv2.fillPoly(t,[np.int32(np.array(ST,np.float32)*s/60)],1.,cv2.LINE_AA)
    m,_=marble(seed,.45);st=g(tileart(h),.8*U)
    return m+st*.022+carve(tileart(f),.075)+grain(seed,.3),(1.,.98,.92)
def lattice(seed=8):
    def f(t,s):
        poly(t,[(10,10),(50,10),(50,50),(10,50)],s,1.2,True);poly(t,[(20,20),(40,20),(40,40),(20,40)],s,1.2,True)
        for a in(((30,0),(30,20)),((30,40),(30,60)),((0,30),(20,30)),((40,30),(60,30)),((10,0),(10,10)),((50,0),(50,10)),((10,50),(10,60)),((50,50),(50,60)),((0,10),(10,10)),((50,10),(60,10)),((0,50),(10,50)),((50,50),(60,50))):poly(t,a,s,1.2)
    w,_=wood(seed);return .5+(w-.5)*.6+carve(tileart(f),.06),(1.,.97,.91)
def silk(seed=9):
    def f(t,s):
        for oy in range(5):
            for ox in(-1,0,1,2):
                cx=int((ox*60+(30 if oy%2 else 0))*s/60);cy=int((oy*15+15)*s/60)
                for r in(28,19,10):cv2.ellipse(t,(cx,cy),(int(r*s/60),)*2,0,180,360,1.,int(1.2*s/60),cv2.LINE_AA)
    t=g(tileart(f),1.2*U);fold=fz(520,300,seed+2,3)*.03;sl=g(fz(300,5,seed,2),1.*U)*.006
    return .5+fold+sl+np.where(dark,t*.06,-t*.05)+per(seed+11,.01)+seam(.055,.035)+lay(.05),(1.,.98,.92)
def jade(seed=10):
    q1=nz(320,320,seed,4)*110*U;q2=nz(320,320,seed+1,4)*110*U;cl=g(warp(nz(300,300,seed+2,5,.5),q1,q2),2.4*U)
    fl=g(S(warp(nz(80,130,seed+3,3,.5),q2,q1)-.6),2.*U);o=cut(np.dstack([cl,fl]),seed+5)
    glow=.035*np.exp(-(((ux-.36)/.4)**2+((uy-.32)/.36)**2))
    return .5+o[...,0]*.045+o[...,1]*.05+glow+per(seed+11,.016)+seam(.075,.07,2.8)+lay(.045),(.98,1.,.98)
def stone(seed=11):
    # тёсаный известняк: пятна и зерно, края слегка скруглены
    m=cut(nz(210,210,seed,4,.46),seed+2)*.026;e=np.minimum(np.minimum(ux,1-ux),np.minimum(uy,1-uy))*Q/U+g(fz(26,26,seed+3,3),1.5*U)*1.3
    return .5+m-.075*np.exp(-(e/2.6)**2)+.03*np.exp(-((e-6)/2.6)**2)+grain(seed,1.15)+per(seed+11,.02)+lay(),(1.,.99,.98)
def stars(seed=12):
    neb=fz(520,520,seed,5,.5)*.032;r=np.random.default_rng(seed);s=np.zeros((W,W),np.float32)
    for _ in range(300):
        x,y=r.integers(6,W-6),r.integers(6,W-6);q=r.random()**5
        cv2.circle(s,(int(x*8),int(y*8)),int(8*U*(.55+q*1.7)),float(.3+.6*r.random()),-1,cv2.LINE_AA,3)
    st=np.clip(g(s,.7*U)*1.1+g(s,4*U)*1.6,0,1)
    return .5+neb+np.where(dark,st*.3,st*.1)+per(seed+11,.012)+seam(.065,.05)+lay(.05),(1.,1.,1.02)
def paper(seed=13):
    a=np.zeros((W,W),np.float32);c=W//2;k=U
    def ci(r,w=2.4):cv2.circle(a,(c,c),int(r*3*k),1.,max(1,round(w*k)),cv2.LINE_AA)
    ci(186);ci(180,1);ci(150);ci(75);ci(71,1);P=lambda *p:cv2.polylines(a,[np.int32([(c+x*3*k,c+y*3*k) for x,y in p])],True,1.,round(2.4*k),cv2.LINE_AA)
    P((0,-150),(130,75),(-130,75));P((-106,-106),(106,-106),(106,106),(-106,106))
    for i in range(72):
        t=i*np.pi/36;r1=558*k;r2=(540 if i%6 else 522)*k;cv2.line(a,(int(c+np.cos(t)*r1),int(c+np.sin(t)*r1)),(int(c+np.cos(t)*r2),int(c+np.sin(t)*r2)),1.,max(1,round(1.6*k)),cv2.LINE_AA)
    ink=g(a,1.1*U)*(.75+.25*S(fz(60,60,seed,3)+.5));mot=fz(420,420,seed+3,5,.5)*.026
    return .5+mot+grain(seed+1,.5)-np.where(dark,ink*.06,ink*.08)+per(seed+11,.012)+seam(.055,.035)+lay(),(1.,.98,.9)
def satin(seed=14):
    # гладкая матовая поверхность: только свет
    return .5+.03*(1-(ux+uy))+fz(420,420,seed+3,3)*.008+per(seed+11,.008)+seam(.06,.06,2.6)+lay(.045),(1.,1.,1.)
# ---- фактуры к эпохам, у которых своих досок не было ----
def turned(fn,seed,ss=4,turn_=True):
    # рисунок поля, повёрнутый у каждого поля по-своему: повтор не бросается в глаза
    t=np.zeros((Q*ss,Q*ss),np.float32);fn(t,Q*ss);t=cv2.resize(t,(Q,Q),interpolation=cv2.INTER_AREA);r=np.random.default_rng(seed);o=np.zeros((W,W),np.float32)
    for j in range(8):
        for i in range(8):o[j*Q:j*Q+Q,i*Q:i*Q+Q]=np.rot90(t,int(r.integers(0,4))) if turn_ else t
    return o
def fillp(t,p,s,v=1.):cv2.fillPoly(t,[np.int32(np.array(p,np.float32)*s/60)],v,cv2.LINE_AA)
def arc(t,c,r,a0,a1,s,w):cv2.ellipse(t,(int(c[0]*s/60),int(c[1]*s/60)),(int(r*s/60),)*2,0,a0,a1,1.,max(1,int(w*s/60)),cv2.LINE_AA)
def girih(seed=15):
    # глазурованные изразцы: звезда в плетёной рамке, полосы переходят с поля на поле
    c=np.array([30.,30.]);pt=lambda r,a:(c+r*np.array([np.cos(np.radians(a)),np.sin(np.radians(a))])).tolist()
    ST=[pt(19 if i%2==0 else 13.2,i*22.5) for i in range(16)]
    def f(t,s):
        poly(t,ST,s,1.3,True);poly(t,[pt(7.5 if i%2==0 else 5.2,i*22.5+22.5) for i in range(16)],s,1.,True)
        for q in range(4):
            a=q*90
            for d in(-1,1):
                poly(t,[pt(19,a+d*45),pt(27,a+d*24),pt(31,a+d*14)],s,1.3);poly(t,[pt(19,a),pt(25.5,a+d*13),pt(31.5,a+d*14)],s,1.3)
    def h(t,s):fillp(t,ST,s)
    m=cut(nz(260,260,seed,4,.5),seed+3)*.024;glaze=.04*np.exp(-(((ux-.3)/.3)**2+((uy-.26)/.22)**2))
    return .5+m+g(tileart(h),.9*U)*.024+carve(tileart(f),.085,1.)+glaze+per(seed+11,.016)+seam(.08,.06,2.8)+lay(.045),(.98,1.,1.02)
def intarsia(seed=16):
    # наборное дерево: рамка из косых зубчиков и ромб, волокно у каждой вставки своё
    def tooth(t,s):
        n=10;a=5.5;b=9.5;k=(60-2*a)/n
        for i in range(n):
            x=a+i*k
            for P_ in([(x,a),(x+k,a),(x+k/2,b)],[(x,60-a),(x+k,60-a),(x+k/2,60-b)],[(a,x),(a,x+k),(b,x+k/2)],[(60-a,x),(60-a,x+k),(60-b,x+k/2)]):fillp(t,P_,s)
    def dia(t,s):fillp(t,[(30,17),(43,30),(30,43),(17,30)],s)
    def f(t,s):
        poly(t,[(5,5),(55,5),(55,55),(5,55)],s,.8,True);poly(t,[(10,10),(50,10),(50,50),(10,50)],s,.8,True);poly(t,[(30,17),(43,30),(30,43),(17,30)],s,.8,True);poly(t,[(30,23.5),(36.5,30),(30,36.5),(23.5,30)],s,.7,True)
    w,_=wood(seed);w2=np.rot90(w);d=g(tileart(dia),.6*U);tt=g(tileart(tooth),.6*U);b=.5+(w-.5)*.75
    b=b*(1-d)+(.5+(w2-.5)*.75)*d;sg=np.where(dark,1.,-.8)
    return b+sg*(tt*.046+d*.05)+carve(tileart(f),.045,.8),(1.,.97,.9)
def parquet(seed=17):
    # паркет «Версаль»: рама, внутри косое плетение планок, у встречных планок волокно идёт накрест
    m=np.minimum(np.minimum(ux,1-ux),np.minimum(uy,1-uy))*60;X,Y=ux*60-30,uy*60-30;p1,p2=(X+Y)/1.4142,(X-Y)/1.4142
    k=9.6;i1,i2=np.floor(p1/k+.5),np.floor(p2/k+.5);f1,f2=np.abs(p1/k-i1+0)*k,np.abs(p2/k-i2)*k
    over_=((i1+i2)%2==0);inner=m>8
    a=noise((B,B),1.6*U,110*U,seed,3);a=turn(a,45)[:W,:W];b=turn(noise((B,B),1.6*U,110*U,seed+1,3),-45)[:W,:W]
    fr=noise((B,B),1.6*U,110*U,seed+2,3)[:W,:W];fr2=fr.T;side=np.where(np.minimum(ux,1-ux)<np.minimum(uy,1-uy),fr,fr2)
    gr=np.where(inner,np.where(over_,a,b),side);r=np.random.default_rng(seed);tn=r.standard_normal((41,41)).astype(np.float32)
    idx=tn[(i1+20+sx*3).astype(int)%41,(i2+20+sy*5).astype(int)%41];tone=np.where(inner,idx*.016+np.where(over_,.012,-.012),0)
    e=np.where(inner,np.minimum(np.abs(np.abs(p1/k-i1)-.5),np.abs(np.abs(p2/k-i2)-.5))*k,9);e=np.minimum(e,np.abs(m-8));dg=np.abs(np.abs(X)-np.abs(Y));e=np.where(m<8,np.minimum(e,dg*.7+0),e)
    gap=np.exp(-(e/.42)**1.6);return .5+g(gr,.7*U)*.016+nz(200,200,seed+5,3)[:W,:W]*.012+tone-gap*.075+per(seed+11,.014)+seam(.06,.045)+lay(),(1.,.97,.9)
def damask(seed=18):
    # тиснёный узор викторианских обоев: пальметта, стебли и бутоны
    def leaf(t,s,x,y,L_,wd,a):
        q=np.linspace(0,1,24);w=np.sin(q*np.pi)**.8*wd;P_=np.vstack([np.c_[q*L_,w],np.c_[q[::-1]*L_,-w[::-1]]]);c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));P_=P_@np.array([[c_,s_],[-s_,c_]])+[x,y];fillp(t,P_,s)
    def f(t,s):
        for a in(-90,-122,-58,-150,-30):leaf(t,s,30,34,19-abs(a+90)*.07,3.4,a)
        for d in(-1,1):
            leaf(t,s,30+d*3,42,13,2.4,90-d*62);leaf(t,s,30+d*9,49,9,2.,90-d*110);arc(t,(30+d*9,40),6.5,0,300 if d>0 else 330,s,1.3);cv2.circle(t,(int((30+d*17)*s/60),int(24*s/60)),int(1.9*s/60),1.,-1,cv2.LINE_AA)
        leaf(t,s,30,55,14,2.6,-90);cv2.circle(t,(s//2,int(37*s/60)),int(3*s/60),1.,-1,cv2.LINE_AA)
        for x,y in((0,0),(60,0),(0,60),(60,60)):cv2.circle(t,(int(x*s/60),int(y*s/60)),int(3.4*s/60),1.,int(1.2*s/60),cv2.LINE_AA)
    t=g(tileart(f),1.*U);wv=g(fz(1.6,14,seed),.5*U)*.010+g(fz(14,1.6,seed+1),.5*U)*.010;k=max(1,round(1.6*U));em=(np.roll(np.roll(t,k,0),k,1)-t)
    return .5+np.where(dark,t*.075,-t*.05)-em*.05+wv*(1-t*.6)+fz(420,420,seed+3,3)*.012+per(seed+11,.012)+seam(.06,.045)+lay(.045),(1.,.98,.95)
def secession(seed=19):
    # венский Сецессион: квадрат в квадрате, по углам шахматные вставки, по оси три точки
    def ln(t,s):
        poly(t,[(7,7),(53,7),(53,53),(7,53)],s,1.1,True);poly(t,[(10.500,10.500),(49.500,10.500),(49.500,49.500),(10.500,49.500)],s,.7,True)
    def ch(t,s):
        for cx,cy in((7,7),(53,7),(7,53),(53,53)):
            for i in range(3):
                for j in range(3):
                    if (i+j)%2==0:x,y=cx+(i-1.5)*3.4,cy+(j-1.5)*3.4;fillp(t,[(x,y),(x+3.4,y),(x+3.4,y+3.4),(x,y+3.4)],s)
        for d in(-6.5,0,6.5):fillp(t,[(30+d-1.7,28.300),(30+d+1.7,28.300),(30+d+1.7,31.700),(30+d-1.7,31.700)],s)
    m,_=marble(seed,.55);c=g(tileart(ch),.6*U)
    return m+np.where(dark,c*.09,-c*.075)+carve(tileart(ln),.075,.9),(1.,1.,.98)
def deco(seed=20):
    # ар-деко: лучистый веер по лаку, веера стоят чешуёй
    def f(t,s):
        for cx,cy in((30,60),(0,30),(60,30),(30,0)):
            for r in(29.5,26.5,13):arc(t,(cx,cy),r,180,360,s,1. if r!=26.5 else .7)
            for a in range(190,360,20):
                c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));poly(t,[(cx+c_*13,cy+s_*13),(cx+c_*26.5,cy+s_*26.5)],s,.8)
    # нижние веера перекрывают верхние: рисуем рядами с заливкой
    ss=4;S_=Q*ss;t=np.zeros((S_,S_),np.float32)
    for cy in(0,30,60,90):
        for cx in((30,) if (cy//30)%2==0 else (0,60)):
            cc=(int(cx*S_/60),int(cy*S_/60));cv2.ellipse(t,cc,(int(29.5*S_/60),)*2,0,180,360,0.,-1)
            for r,w in((29.5,1.1),(26,.7),(12,.8)):cv2.ellipse(t,cc,(int(r*S_/60),)*2,0,180,360,1.,max(1,int(w*S_/60)),cv2.LINE_AA)
            for a in range(195,360,15):
                c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));cv2.line(t,(int(cc[0]+c_*12*S_/60),int(cc[1]+s_*12*S_/60)),(int(cc[0]+c_*26*S_/60),int(cc[1]+s_*26*S_/60)),1.,max(1,int(.75*S_/60)),cv2.LINE_AA)
    t=np.tile(cv2.resize(t,(Q,Q),interpolation=cv2.INTER_AREA),(8,8));t=g(t,.7*U)
    gl=.045*np.exp(-((ux+uy-.55)/.22)**2);return .5+np.where(dark,t*.095,-t*.058)+gl+fz(420,420,seed+3,3)*.008+per(seed+11,.010)+seam(.075,.06,2.6)+lay(.045),(1.,.99,.95)
def atomic(seed=21):
    # пластик пятидесятых: звёздочки-вспышки, орбиты и крапинки
    r=np.random.default_rng(seed);k=8;S_=W*2;t=np.zeros((S_,S_),np.float32);u=S_/480
    for j in range(8):
        for i in range(8):
            cx,cy=(i*60+30+r.uniform(-9,9))*u,(j*60+30+r.uniform(-9,9))*u;a0=r.uniform(0,np.pi)
            if (i*3+j*5)%4==0:
                for q in range(3):cv2.ellipse(t,(int(cx),int(cy)),(int(17*u),int(6*u)),np.degrees(a0)+q*60,0,360,.8,max(1,int(.9*u)),cv2.LINE_AA)
                cv2.circle(t,(int(cx),int(cy)),int(2.4*u),1.,-1,cv2.LINE_AA)
            else:
                n=8
                for q in range(n):
                    L_=(17 if q%2==0 else 9)*u*r.uniform(.85,1.1);a=a0+q*2*np.pi/n;cv2.line(t,(int(cx+np.cos(a)*2*u),int(cy+np.sin(a)*2*u)),(int(cx+np.cos(a)*L_),int(cy+np.sin(a)*L_)),1.,max(1,int(1.*u)),cv2.LINE_AA);cv2.circle(t,(int(cx+np.cos(a)*L_),int(cy+np.sin(a)*L_)),int((1.7 if q%2==0 else 1.1)*u),1.,-1,cv2.LINE_AA)
    for _ in range(520):cv2.circle(t,(int(r.uniform(0,S_)),int(r.uniform(0,S_))),int(r.uniform(.5,1.1)*u),.7,-1,cv2.LINE_AA)
    t=g(cv2.resize(t,(W,W),interpolation=cv2.INTER_AREA),.7*U)
    return .5+np.where(dark,t*.10,-t*.07)+g(fz(3,3,seed+2,2),.8*U)*.010+per(seed+11,.010)+seam(.06,.05)+lay(.045),(1.,1.,.98)
def circuit(seed=22):
    # печатная плата: дорожки под сорок пять градусов, площадки и микросхема
    def f(t,s):
        for P_ in([(0,12),(14,12),(22,20),(22,24)],[(0,20),(10,20),(17,27),(21,27)],[(60,16),(46,16),(39,23),(39,24)],[(60,40),(48,40),(43,35),(40,35)],[(18,60),(18,50),(25,43),(25,40)],[(34,60),(34,40)],[(42,60),(42,52),(52,42),(52,30)],[(28,0),(28,20)],[(44,0),(44,8),(36,16),(36,20)],[(8,60),(8,38),(14,32),(20,32)]):poly(t,P_,s,1.5)
        for x,y in((14,12),(10,20),(46,16),(48,40),(18,50),(52,30),(44,8),(8,38)):cv2.circle(t,(int(x*s/60),int(y*s/60)),int(2.2*s/60),1.,-1,cv2.LINE_AA)
        fillp(t,[(20,21),(41,21),(41,39),(20,39)],s,.55);poly(t,[(20,21),(41,21),(41,39),(20,39)],s,1.2,True)
    t=g(turned(f,seed),.7*U);k=max(1,round(1.4*U));em=np.roll(np.roll(t,k,0),k,1)-t
    return .5+np.where(dark,t*.066,-t*.044)-em*.04+g(fz(2,2,seed+2,2),.7*U)*.010+per(seed+11,.012)+seam(.07,.05)+lay(.04),(.99,1.,1.)
def azulejo(seed=23):
    # изразцы мудехар: четырёхлистник в квадрате, по углам четверти розеток
    def lobe(k=1.):
        P_=[]
        for a in np.linspace(0,2*np.pi,97)[:-1]:
            r=(10.5+4.2*abs(np.cos(2*a))**.8)*k;P_.append((30+r*np.cos(a),30+r*np.sin(a)))
        return P_
    def f(t,s):
        poly(t,lobe(1.25),s,1.2,True);poly(t,lobe(.8),s,.9,True);poly(t,[(30,2.5),(57.5,30),(30,57.5),(2.5,30)],s,1.1,True)
        for x,y in((0,0),(60,0),(0,60),(60,60)):
            for r in(8.5,14):cv2.circle(t,(int(x*s/60),int(y*s/60)),int(r*s/60),1.,max(1,int(1.1*s/60)),cv2.LINE_AA)
        for a in range(0,360,45):
            c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));poly(t,[(30+c_*3.2,30+s_*3.2),(30+c_*7.5,30+s_*7.5)],s,1.3)
    def h(t,s):
        fillp(t,lobe(1.25),s)
        for x,y in((0,0),(60,0),(0,60),(60,60)):cv2.circle(t,(int(x*s/60),int(y*s/60)),int(8.5*s/60),1.,-1,cv2.LINE_AA)
    glaze=.035*np.exp(-(((ux-.3)/.3)**2+((uy-.26)/.22)**2));k=g(tileart(h),.8*U)
    return .5+fz(420,420,seed+3,3)*.012+np.where(dark,k*.045,-k*.032)+carve(tileart(f),.07,1.)+glaze+per(seed+11,.016)+seam(.08,.06,2.8)+lay(.045),(1.,1.,.98)
def rocaille(seed=24):
    # рококо: завитки по углам рамки и раковина в середине
    def curl(fx,fy,sw):
        # завиток вдоль края: прямая, потом спираль внутрь; fx, fy — отражения, sw — вдоль другой стороны
        q=np.linspace(0,1,70);a=-np.pi/2-q*2.15*np.pi;r=8.2*(1-q)**.72+.9;P_=[(27,6.8),(22,6.4)]+[(17+rr*np.cos(aa),14.6+rr*np.sin(aa)) for rr,aa in zip(r,a)]
        P_=[(y,x) if sw else (x,y) for x,y in P_];return [(60-x if fx else x,60-y if fy else y) for x,y in P_]
    def f(t,s):
        for fx in(0,1):
            for fy in(0,1):
                for sw in(0,1):poly(t,curl(fx,fy,sw),s,1.15)
        for a in range(-160,-10,30):
            c_,s_=np.cos(np.radians(a)),np.sin(np.radians(a));poly(t,[(30+c_*2,37+s_*2),(30+c_*12,37+s_*12)],s,1.)
        for k in range(5):
            a=np.radians(-160+k*30+15);c0=(30+11.6*np.cos(a),37+11.6*np.sin(a));cv2.ellipse(t,(int(c0[0]*s/60),int(c0[1]*s/60)),(int(3.2*s/60),int(2.6*s/60)),np.degrees(a)+90,180,360,1.,max(1,int(1.1*s/60)),cv2.LINE_AA)
        arc(t,(26,38.5),2.4,0,360,s,1.);arc(t,(34,38.5),2.4,0,360,s,1.)
    def h(t,s):
        P_=[(30,38)]+[(30+13*np.cos(np.radians(a)),37+13*np.sin(np.radians(a))) for a in range(-165,-14,5)];fillp(t,P_,s)
    k=g(tileart(h),.8*U);t=g(tileart(f),.6*U)
    return .5+fz(420,420,seed+3,3)*.012+np.where(dark,k*.03+t*.075,-k*.014-t*.03)+carve(tileart(f),.012,.9)+per(seed+11,.012)+seam(.06,.045)+lay(.045),(1.,.99,.97)
# сила фактуры на светлых и тёмных полях и оттенок теней (степени для красного, зелёного, синего)
K=dict(wood=(.62,1.,(.8,1.,1.28)),marble=(.8,1.,(1.,1.,.98)),papyrus=(.7,1.,(.8,1.,1.3)),sand=(.62,1.,(.86,1.,1.2)),clay=(.62,1.,(.8,1.03,1.25)),
 mosaic=(.75,1.,(.9,1.,1.12)),jali=(.8,1.,(.84,1.01,1.22)),lattice=(.8,1.,(.84,1.01,1.22)),silk=(.85,1.,(.84,1.,1.25)),jade=(.55,1.,(1.05,.96,1.03)),
 stone=(.55,1.,(.97,1.,1.03)),stars=(.6,1.,(1.04,1.,.94)),paper=(.85,1.,(.84,1.,1.28)),satin=(.45,1.,(1.,1.,1.)),
 girih=(.8,1.,(1.02,.98,1.)),intarsia=(.75,1.,(.82,1.,1.25)),parquet=(.7,1.,(.82,1.,1.25)),damask=(.9,1.,(.98,1.,1.05)),secession=(.85,1.,(1.,1.,1.02)),deco=(.9,1.,(.98,1.,1.04)),atomic=(.9,1.,(1.,1.,1.02)),circuit=(.9,1.,(1.,1.,1.)),azulejo=(.8,1.,(1.,1.,1.)),rocaille=(.85,1.,(1.,1.,1.02)))
def out(name,r,q=90):
    f,_=r;kl,kd,e=K[name];d=np.clip(f-.5,-.46,.46);d=d*np.where(dark,kd,np.where(d<0,kl,1.));f=.5+d
    c=np.dstack([np.where(f<.5,.5*(2*f)**e[i],f) for i in range(3)])
    # полшага случайного шума перед округлением: без него на плавных переходах видны ступени
    n=np.random.default_rng(99).uniform(-.5,.5,(W,W,1));im=np.clip(c*255+.5+n,0,255).astype(np.uint8)
    os.makedirs('out/tx',exist_ok=True);p=f'out/tx/{name}.webp';Image.fromarray(im).save(p,quality=q,method=6);return os.path.getsize(p)
ALL=dict(wood=wood,marble=marble,papyrus=papyrus,sand=sand,clay=clay,mosaic=mosaic,jali=jali,lattice=lattice,silk=silk,jade=jade,stone=stone,stars=stars,paper=paper,satin=satin,girih=girih,intarsia=intarsia,parquet=parquet,damask=damask,secession=secession,deco=deco,atomic=atomic,circuit=circuit,azulejo=azulejo,rocaille=rocaille)
if __name__=='__main__':
    for n in sys.argv[1:] or ALL:print(n,out(n,ALL[n]())//1024,'КБ',flush=True)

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
# сила фактуры на светлых и тёмных полях и оттенок теней (степени для красного, зелёного, синего)
K=dict(wood=(.62,1.,(.8,1.,1.28)),marble=(.8,1.,(1.,1.,.98)),papyrus=(.7,1.,(.8,1.,1.3)),sand=(.62,1.,(.86,1.,1.2)),clay=(.62,1.,(.8,1.03,1.25)),
 mosaic=(.75,1.,(.9,1.,1.12)),jali=(.8,1.,(.84,1.01,1.22)),lattice=(.8,1.,(.84,1.01,1.22)),silk=(.85,1.,(.84,1.,1.25)),jade=(.55,1.,(1.05,.96,1.03)),
 stone=(.55,1.,(.97,1.,1.03)),stars=(.6,1.,(1.04,1.,.94)),paper=(.85,1.,(.84,1.,1.28)),satin=(.45,1.,(1.,1.,1.)))
def out(name,r,q=90):
    f,_=r;kl,kd,e=K[name];d=np.clip(f-.5,-.46,.46);d=d*np.where(dark,kd,np.where(d<0,kl,1.));f=.5+d
    c=np.dstack([np.where(f<.5,.5*(2*f)**e[i],f) for i in range(3)])
    # полшага случайного шума перед округлением: без него на плавных переходах видны ступени
    n=np.random.default_rng(99).uniform(-.5,.5,(W,W,1));im=np.clip(c*255+.5+n,0,255).astype(np.uint8)
    os.makedirs('out/tx',exist_ok=True);p=f'out/tx/{name}.webp';Image.fromarray(im).save(p,quality=q,method=6);return os.path.getsize(p)
ALL=dict(wood=wood,marble=marble,papyrus=papyrus,sand=sand,clay=clay,mosaic=mosaic,jali=jali,lattice=lattice,silk=silk,jade=jade,stone=stone,stars=stars,paper=paper,satin=satin)
if __name__=='__main__':
    for n in sys.argv[1:] or ALL:print(n,out(n,ALL[n]())//1024,'КБ',flush=True)

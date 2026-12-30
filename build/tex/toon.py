# Рисованные наборы: тот же рисунок, но каждая деталь выпуклая, со светом, металлом и тканью.
from rel import *
from celtic import svgs,shadow,save
from PIL import Image
def lin(c):
    import colorsys;return colorsys.rgb_to_hsv(*c)
def toon(v,png,seed):
    im=cv2.cvtColor(cv2.imread(png,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
    A0=im[...,3];im=cv2.resize(im*np.dstack([A0]*3+[np.ones_like(A0)]),(N,N),interpolation=cv2.INTER_AREA);A=im[...,3];rgb=im[...,:3]/np.maximum(A,1e-4)[...,None]
    oc=hexc(re.search(r'<g[^>]*stroke="(#[0-9a-fA-F]{3,6})"',v).group(1))
    dist=np.linalg.norm(rgb-oc,axis=2);line=np.clip(1.25-dist/.17,0,1)*(A>.4)
    solid=(A>.5).astype(np.float32);fill=((line<.45)&(A>.5)).astype(np.float32)
    hl=inflate(fill);hg=inflate(solid)
    d1,s1,r1,_=light(g(hl,2.),.92);d2,s2,r2,_=light(g(hg,13),1.3)
    hsv=cv2.cvtColor(np.clip(rgb,0,1).astype(np.float32),cv2.COLOR_RGB2HSV);H,S,V=hsv[...,0],hsv[...,1],hsv[...,2]
    gold=((H>26)&(H<52)&(S>.42)&(V>.6)).astype(np.float32);fire=((H>8)&(H<=30)&(S>.7)&(V>.85)).astype(np.float32);glow=((H>150)&(H<185)&(S>.45)&(V>.7)).astype(np.float32)
    white=((S<.16)&(V>.82)).astype(np.float32);gold=g(gold,1.2);white=g(white,1.2);em=g(np.maximum(fire*.8,glow*.6),1.5)
    lit=(.62*d1+.38*d2)-.5
    k=1-em
    # тень насыщеннее и темнее, свет теплее
    m=rgb.mean(2,keepdims=True);deep=np.clip(m+(rgb-m)*1.25,0,1)*np.array([.46,.40,.44]);deep=over(deep,np.clip(rgb*np.array([.62,.56,.56]),0,1),white)
    c=rgb.copy();c=over(c,deep,np.clip(-lit*1.35,0,.85)*k)
    hi=1-(1-rgb)*np.array([.42,.46,.55]);c=over(c,hi,np.clip(lit*1.5,0,.8)*(.55+.45*(1-white)))
    # материал: ткань и камень чуть зернистые, золото с полосой блика
    gr=noise((N,N),5,5,seed,3)*.5+noise((N,N),2.4,60,seed+1,2)*.5;c=np.clip(c*(1+gr[...,None]*.026*(1-gold[...,None])),0,1)
    band=np.clip(np.sin((d1*2.2+d2*1.1)*3.4)-.25,0,1);c=over(c,np.array([1.,.95,.74],np.float32)*np.ones_like(c),gold*band*.42)
    c=over(c,np.array([.45,.25,.05],np.float32)*np.ones_like(c),gold*np.clip(-lit*1.2,0,.4))
    ao=np.clip(1-g(hl,2)/22,0,1)**2*fill;c=over(c,deep,ao*.34*k)
    sp=np.clip(.6*s1+.4*s2,0,1);c=np.clip(c+(sp**40*(.42+.4*gold)+np.clip(s2**9-.4,0,1)*.1)[...,None]*k[...,None],0,1)
    c=over(c,np.clip(rgb*1.15+.12,0,1),em*.55)
    # контур: не чёрная полоса, а тёмная грань со светом сверху
    e=np.clip(np.roll(np.roll(line,2,0),1,1)-line,0,1)
    lc=oc*.82+np.clip(oc*1.0+.10,0,1)*np.clip(d2-.35,0,1)[...,None]*.5
    c=over(c,np.clip(lc,0,1),np.clip(line*1.15,0,1));c=over(c,hi,e*fill*.38)
    return c,A
if __name__=='__main__':
    for s in sys.argv[1:] or 'medieval greece egypt china india arena alchemy forge orbit baghdad renaissance empire romantic vienna golden coldwar digital castile rococo'.split():
        V=svgs(f'svg/set-{s}.css');t=0
        for k,v in V.items():
            C,A=toon(v,f'raw/{s}/{k}.png',zlib.crc32((s+k).encode())%999);C,A=shadow(C,A,.3);f=f'out/{s}/{k}.webp';save(C,A,f);t+=os.path.getsize(f)
        print(s,t//1024,'КБ',flush=True)

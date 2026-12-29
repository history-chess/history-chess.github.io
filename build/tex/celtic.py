from rel import *
P='kqrbnp'
def svgs(css):
    t=open(css,encoding='utf8').read()
    return {k:urllib.parse.unquote(u) for k,u in re.findall(r'--([wb][kqrbnp]):url\("data:image/svg\+xml,(.*?)"\)',t)}
def rs(v):
    r=subprocess.run(['rsvg-convert','-w',str(N),'-h',str(N)],input=v.encode(),capture_output=True,check=True).stdout
    return cv2.imdecode(np.frombuffer(r,np.uint8),cv2.IMREAD_UNCHANGED)[:,:,3].astype(np.float32)/255
def parts(v):
    ps=re.findall(r'<path[^>]*/>',v);hd=re.match(r'<svg[^>]*>',v).group(0);st=re.search(r'<style.*?</style>',v,re.S).group(0)
    w=lambda x:hd+st+x+'</svg>'
    main=[p for p in ps if 'id="main"' in p][0];bd=[p for p in ps if 'id="boundary"' in p]
    deco=[p for p in ps if p is not main and p not in bd]
    d=re.search(r' d="([^"]+)"',main).group(1)
    body=rs(w(f'<path d="{d}" fill="#000"/>'))
    line=rs(w(main.replace('fill="url(#main-gradient)"','fill="none"')))
    out=rs(w(f'<path d="{d}" fill="#000" stroke="#000" stroke-width="22" stroke-linejoin="round"/>'))
    line=rs(w(f'<path d="{d}" fill="none" stroke="#000" stroke-width="15" stroke-linejoin="round"/>'))
    soft=rs(w(''.join(p.replace('opacity=".5"','') for p in deco if 'opacity=".5"' in p) or '<g/>'))
    hard=rs(w(''.join(p for p in deco if 'opacity=".5"' not in p) or '<g/>'))
    return body,line,out,soft,hard
MAT={
 # base, тёмная жилка, светлая жилка, контур, сила волокна, блик, тень
 ('classic','w'):dict(b='#F8EBCD',d='#CFA66C',l='#FFFAEB',o='#3A2817',gr=.6,sp=.5,sh='#96652F',rim='#FFE3B0'),
 ('classic','b'):dict(b='#5E432F',d='#2A1A10',l='#8A654A',o='#140C06',gr=.7,sp=.5,sh='#120A05',rim='#C79468'),
 ('rose','w'):dict(b='#FBE3EA',d='#EDB9CA',l='#FFFFFF',o='#7A3350',gr=.16,sp=.8,sh='#B9617F',rim='#FFD5E2'),
 ('rose','b'):dict(b='#BF3E72',d='#86204A',l='#E06C9A',o='#3A0C22',gr=.18,sp=.75,sh='#4A0E2A',rim='#FF9FC4'),
 ('sky','w'):dict(b='#E3EFFA',d='#B5CFE8',l='#FFFFFF',o='#27466A',gr=.16,sp=.8,sh='#6C93BC',rim='#CFE8FF'),
 ('sky','b'):dict(b='#2F62A8',d='#1A3E76',l='#5E90D2',o='#0E2038',gr=.18,sp=.75,sh='#0D2142',rim='#9CC8FF'),
 ('candy','w'):dict(b='#FAB6CB',d='#EE8AA9',l='#FFE3EC',o='#7C2748',gr=.16,sp=.85,sh='#C2527A',rim='#FFE0EA'),
 ('candy','b'):dict(b='#5B9EDC',d='#3777BC',l='#9CCBF5',o='#143256',gr=.18,sp=.85,sh='#1C4A80',rim='#CBE7FF'),
}
def piece(v,m,seed,wood):
    body,line,out,soft,hard=parts(v);B=body>.5
    h=inflate(body)
    hs=g(h,5)
    # бороздки по внутренним линиям и валики между ними
    hh=hs*1.0-g(soft,3.2)*16-g(hard,3)*12
    d,sp,rim,n=light(g(hh,2.2),.95);d2,sp2,_,_=light(g(hs,15),1.75);d=.5*d+.5*d2
    yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
    # волокно: вытянуто сверху вниз и огибает форму
    if wood:
        bend=(xx-N/2)*(1+.18*np.sin(yy/N*3.1+seed))+hs*.7*np.sign(xx-N/2)*0
        wv=noise((N,N),260,330,seed,3)*34
        ring=np.sin((bend+wv+seed*37)/9.5+noise((N,N),90,500,seed+1,2)*1.3)
        fib=noise((N,N),4.2,150,seed+2,3)
        por=np.clip(noise((N,N),2.6,46,seed+3,2)-1.15,0,1)
        tone=.5*ring+.42*fib
    else:
        tone=noise((N,N),200,200,seed,4)*.8;por=np.zeros((N,N),np.float32)
    b,dk,lt,sh,rc=[hexc(m[k]) for k in('b','d','l','sh','rim')]
    c=np.ones((N,N,3),np.float32)*b
    c=over(c,dk,np.clip(tone,0,1.6)*m['gr']*.55);c=over(c,lt,np.clip(-tone,0,1.6)*m['gr']*.42);c=over(c,dk*.8,np.clip(por*1.6,0,1)*m['gr'])
    # свет
    dif=np.clip(d,-.3,1);lit=(dif-.42)
    c=over(c,sh,np.clip(-lit*1.3,0,.86)*(.8 if m['b'][1] in 'EF' else 1))
    c=over(c,lt,np.clip((lit-.12)*1.1,0,.5))
    # затенение у краёв и под валиками
    ao=np.clip(1-hs/46,0,1)**2;c=over(c,sh,ao*.34)
    ao2=np.clip(g(soft,9)*1.0-soft*.3,0,1);c=over(c,sh,ao2*.36)
    c=over(c,rc,np.clip((rim-.62)*1.5,0,1)**2*np.clip(1-hs/90,0,1)*.42)
    s1=(sp*.55+sp2*.45)**46*m['sp'];s2=np.clip(sp2**10-.35,0,1)*.2
    c=np.clip(c+(s1+s2)[...,None]*np.array([1,.985,.95]),0,1)
    # линии рисунка
    o=hexc(m['o']);
    c=over(c,o*.6+sh*.4,np.clip(soft,0,1)*.6);c=over(c,o,np.clip(hard,0,1)*.95)
    hl=np.clip(np.roll(soft,3,0)-soft,0,1);c=over(c,lt,hl*.35*(h>4))
    rgb=over(np.ones_like(c)*o,c,body*(1-line*.96));a=np.clip(out,0,1)
    return rgb,a
def shadow(rgb,a,st=.34):
    # мягкая тень на поле
    e=np.roll(np.roll(a,10,1),12,0);s=np.clip(g(e,13),0,1)*st
    base=np.zeros_like(a);ys=np.where(a.max(1)>.5)[0]
    A=a+s*(1-a);col=np.array([.09,.05,.02],np.float32)
    C=(rgb*a[...,None]+col*(s*(1-a))[...,None])/np.maximum(A,1e-5)[...,None]
    return C,A
def save(C,A,f,w=288,q=88):
    pre=np.dstack([C*A[...,None],A]).astype(np.float32);s=cv2.resize(pre,(w,w),interpolation=cv2.INTER_AREA);al=np.maximum(s[...,3:],1e-5)
    im=np.dstack([np.clip(s[...,:3]/al,0,1),s[...,3]]);im=(im*255+.5).astype(np.uint8)
    from PIL import Image
    os.makedirs(os.path.dirname(f),exist_ok=True);Image.fromarray(im,'RGBA').save(f,quality=q,method=6,alpha_quality=92)
if __name__=='__main__':
    for s in sys.argv[1:] or['classic','rose','sky','candy']:
        V=svgs('svg/pieces.css' if s=='classic' else f'svg/set-{s}.css');t=0
        for k,v in V.items():
            C,A=piece(v,MAT[s,k[0]],zlib.crc32(k.encode())%97+(3 if k[0]=='w' else 50),s=='classic');C,A=shadow(C,A);f=f'out/{s}/{k}.webp';save(C,A,f);t+=os.path.getsize(f)
        print(s,t)

# Сянци: деревянные шашки с резьбой и цельная доска
from rel import *
from celtic import shadow
from PIL import Image
import board as bd
def rsv(v):
    r=subprocess.run(['rsvg-convert','-w',str(N),'-h',str(N)],input=v.encode(),capture_output=True,check=True).stdout
    return cv2.cvtColor(cv2.imdecode(np.frombuffer(r,np.uint8),cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA).astype(np.float32)/255
t=open('svg/xiangqi.css',encoding='utf8').read();os.makedirs('out/xq',exist_ok=True)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);rr=np.hypot(xx-N/2,yy-N/2)/(N*.44)
tot=0
for sel,k,u in re.findall(r'^(\.xq|\.han \.xq) \.pc\.([wb][a-z])(?:,[^{]*)?\{background-image:url\("data:image/svg\+xml,(.*?)"\)',t,re.M):
    v=urllib.parse.unquote(u);v=re.sub(r'<circle cx="50" cy="53"[^>]*/>','',v,count=1);im=rsv(v);A=im[...,3];rgb=im[...,:3]
    seed=zlib.crc32((sel+k).encode())%500
    base=np.array([.965,.906,.769]);ink=np.clip(np.linalg.norm(rgb-base,axis=2)/.30,0,1)*(rr<.93)
    cor=np.clip((1.02-rr)/.02,0,1);prof=np.where(rr<.80,1.,np.sqrt(np.clip(1-((rr-.80)/.21)**2,0,1)));h=prof*46-.0*rr-g(ink,2.6)*9+4*np.exp(-((rr-.80)/.035)**2)
    d,sp,rim,_=light(g(h,2.4),1.)
    wv=noise((N,N),300,520,seed,3)*46;ring=np.sin((xx+wv)/13+noise((N,N),80,420,seed+1,2));fib=noise((N,N),3.6,130,seed+2,3);tone=ring*.45+fib*.4
    w=np.ones((N,N,3),np.float32)*hexc('#F1DCAE');w=over(w,hexc('#BB8648'),np.clip(tone,0,1.4)*.3);w=over(w,hexc('#FFF4D8'),np.clip(-tone,0,1.4)*.25)
    c=over(w,rgb,ink);lit=d-L[2]
    c=over(c,hexc('#5E3512')*np.ones_like(c),np.clip(-lit*1.5,0,.8));c=over(c,np.ones_like(c)*hexc('#FFF6DE'),np.clip(lit*1.3,0,.6))
    c=np.clip(c+(sp**36*.3)[...,None]*(1-ink*.6)[...,None],0,1);edge=np.exp(-((rr-.985)/.03)**2);c=over(c,hexc('#4A2A0E')*np.ones_like(c),edge*.75)
    C,Al=shadow(c,cor,.42);pre=np.dstack([C*Al[...,None],Al]).astype(np.float32);s=cv2.resize(pre,(264,264),interpolation=cv2.INTER_AREA);al=np.maximum(s[...,3:],1e-5)
    f=f"out/xq/{'h' if 'han' in sel else ''}{k}.webp";Image.fromarray((np.dstack([np.clip(s[...,:3]/al,0,1),s[...,3]])*255+.5).astype(np.uint8),'RGBA').save(f,quality=86,method=6);tot+=os.path.getsize(f)
print('шашки',tot//1024)
# доска: широкие ламели
H,Wd=1200,1080;Y,X=np.mgrid[0:H,0:Wd].astype(np.float32);B=np.ones((H,Wd,3),np.float32)*hexc('#EBCF9B');o=np.zeros((H,Wd),np.float32);pl=(X//216).astype(int)
for i in range(5):
    sd=70+i*9;v=X+noise((H,Wd),300,1500,sd,3)*60+noise((H,Wd),60,700,sd+1,2)*5;r=(v/27)%1;ring=g(np.where(r<.8,r/.8,(1-r)/.2),1.2)-.5
    t1=ring*.75+noise((H,Wd),2.4,170,sd+2,3)*.2+np.random.default_rng(sd).normal()*.12;o=np.where(pl==i,t1,o)
B=over(B,hexc('#B4823F')*np.ones_like(B),np.clip(o,0,1)*.5);B=over(B,hexc('#FBEBC6')*np.ones_like(B),np.clip(-o,0,1)*.45)
e=np.minimum(X%216,216-X%216);e[:, :3]=9;e[:,-3:]=9;B=over(B,hexc('#5B3A16')*np.ones_like(B),np.exp(-(e/1.1)**2)*.45);s=1-.10*np.clip(np.hypot(X/Wd-.45,Y/H-.4)*1.5-.3,0,1);B*=s[...,None]
Image.fromarray((np.clip(B,0,1)*255).astype(np.uint8)).save('out/tx/xq.webp',quality=74,method=6);print('доска',os.path.getsize('out/tx/xq.webp')//1024)
W=Image.new('RGB',(7*264,528));bg=Image.open('out/tx/xq.webp').resize((7*264,2050)).crop((0,0,7*264,528));W.paste(bg)
for i,k in enumerate('wk wa wb wn wr wc wp'.split()):
    a=Image.open(f'out/xq/{k}.webp');W.paste(a,(i*264,0),a);a=Image.open(f'out/xq/hb{k[1]}.webp');W.paste(a,(i*264,264),a)
W.save('/tmp/s.png')

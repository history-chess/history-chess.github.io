# Звук роликов: голоса-бормотание по буквам, шумы и музыка. Всё синтезируется здесь, музыка CC0 с сайта
import numpy as np,subprocess,sys,json,wave
from scipy.signal import lfilter,butter,sosfilt
SR=44100;rng=np.random.default_rng(7)
def T(d):return np.arange(int(d*SR))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,min(b,SR/2-100)],'bandpass',fs=SR,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'lowpass',fs=SR,output='sos'),x)
def hp(x,a,o=2):return sosfilt(butter(o,a,'highpass',fs=SR,output='sos'),x)
def nz(d):return rng.standard_normal(int(d*SR))
def sw(f0,f1,d,k=1):
    t=T(d);f=f0*(f1/f0)**((t/d)**k);return np.sin(2*np.pi*np.cumsum(f)/SR)
def env(d,a=.004,k=5):
    t=T(d);return np.minimum(1,t/a)*np.exp(-k*t/d)
def damp(fs,d,ks,am):
    t=T(d);return sum(a*np.sin(2*np.pi*f*t+i)*np.exp(-k*t) for i,(f,k,a) in enumerate(zip(fs,ks,am)))
def norm(x):return x/(np.max(np.abs(x))+1e-9)
def cat(L,g=0):
    out=[]
    for x in L:out+= [x,np.zeros(int(g*SR))]
    return np.concatenate(out)
def place(P,d):
    y=np.zeros(int(d*SR)+SR)
    for t,x in P:
        i=int(t*SR);y[i:i+len(x)]+=x[:len(y)-i]
    return y[:int(d*SR)]
wood=lambda f=900,d=.12:norm(damp([f,f*1.62,f*2.7],d,[45,60,90],[1,.6,.35])+.5*bp(nz(d),1500,5000)*np.exp(-T(d)*140))
def saw(f):return 2*np.mod(np.cumsum(f)/SR,1)-1
SFX={
 'pop':lambda:sw(420,980,.07)*env(.07,.003,3)*.7,
 'tap':lambda:wood(420,.09),
 'clack':lambda:wood(820,.14),
 'bonk':lambda:norm(sw(520,190,.22,.5)*env(.22,.002,6)+.5*wood(1100,.22)),
 'thud':lambda:norm(sw(130,42,.42,.5)*env(.42,.003,5)+.6*lp(nz(.42),420)*np.exp(-T(.42)*18)),
 'crash':lambda:norm(place([(rng.random()*.22,damp(rng.uniform(2200,8200,3),.35,[16,22,30],[1,.7,.5])*rng.uniform(.4,1)) for _ in range(16)],.8)+.5*np.pad(hp(nz(.3),3000)*np.exp(-T(.3)*16),(0,int(.8*SR)-int(.3*SR)))),
 'hit':lambda:norm(lp(sum(saw(np.full(int(1.1*SR),f)) for f in(73.4,110,146.8,174.6,220)),1700)*env(1.1,.006,5)+.8*np.pad(sw(110,45,.3)*env(.3),(0,int(1.1*SR)-int(.3*SR)))),
 'scratch':lambda:norm(cat([bp(nz(.09),700,2600)*np.hanning(int(.09*SR)),bp(nz(.16),1400,5200)*np.hanning(int(.16*SR)),bp(nz(.12),500,1500)*np.hanning(int(.12*SR))])),
 'crick':lambda:norm(place([(b+k*.045,np.sin(2*np.pi*4550*T(.03))*np.hanning(int(.03*SR))) for b in(0,.42) for k in range(5)],1.0)),
 'whoosh':lambda:norm(bp(nz(.38),500,3800,1)*np.hanning(int(.38*SR))**1.5),
 'shiver':lambda:norm(np.sin(2*np.pi*np.cumsum(760+60*np.sin(2*np.pi*13*T(.9)))/SR)*(.5+.5*np.sin(2*np.pi*13*T(.9)))*np.hanning(int(.9*SR))),
 'gallop':lambda:norm(place([(b+k,wood(360,.08)*(1 if k else .7)) for b in(0,.3,.6) for k in(0,.09,.18)],1.0)),
 'slideup':lambda:norm(np.sin(2*np.pi*np.cumsum(480*(2.6)**(T(.55)/.55)*(1+.02*np.sin(2*np.pi*9*T(.55))))/SR)*np.hanning(int(.55*SR))**.5),
 'slidedown':lambda:norm(np.sin(2*np.pi*np.cumsum(1250*(.3)**(T(.9)/.9)*(1+.025*np.sin(2*np.pi*8*T(.9))))/SR)*np.hanning(int(.9*SR))**.5),
 'door':lambda:norm(cat([bp(saw(70+50*np.sin(2*np.pi*2.2*T(.34))+14*rng.standard_normal(int(.34*SR)).cumsum()/900),500,2600)*np.hanning(int(.34*SR)),wood(240,.16)*2.2])),
 'gong':lambda:norm(damp([196,293,411,528,730],1.6,[2.4,3,3.6,4.4,6],[1,.7,.6,.4,.3])),
 'hop1':lambda:sw(330,760,.13)*env(.13,.004,3),
 'hop2':lambda:sw(410,940,.13)*env(.13,.004,3),
 'pant':lambda:norm(cat([bp(nz(.24),600,2200)*np.hanning(int(.24*SR)),bp(nz(.28),350,1300)*np.hanning(int(.28*SR))*.8,bp(nz(.24),600,2200)*np.hanning(int(.24*SR)),bp(nz(.28),350,1300)*np.hanning(int(.28*SR))*.8],.03)),
 'tick':lambda:wood(1900,.05),
 'boing':lambda:norm(np.sin(2*np.pi*np.cumsum(230+150*np.sin(2*np.pi*17*T(.7))*np.exp(-T(.7)*5))/SR)*env(.7,.004,4)),
}
def brass(f,d):
    t=T(d);v=f*(1+.006*np.sin(2*np.pi*5.5*t)*np.minimum(1,t*4));return lp(saw(v)+.6*saw(v*1.004),2600)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)
SFX['fanfare']=lambda:norm(place([(0,brass(392,.13)),(.14,brass(392,.13)),(.28,brass(392,.13)),(.42,brass(523,.34)),(.42,brass(330,.34)),(.78,brass(466,.16)),(.95,brass(523,.7)),(.95,brass(659,.7)),(.95,brass(392,.7))],1.75))
# --- голос: гласные настоящими формантами, согласные шумом
VW={'а':(780,1250),'я':(700,1500),'о':(520,880),'ё':(500,1100),'у':(330,720),'ю':(330,1100),'э':(520,1800),'е':(450,1950),'и':(300,2300),'ы':(340,1650)}
FR={'с':(4500,9000),'ц':(4200,8500),'з':(3500,8000),'ш':(2000,5000),'щ':(2500,6000),'ж':(1800,4500),'ч':(2500,6000),'ф':(1500,7000),'х':(900,2600)}
def reso(x,f,b):
    r=np.exp(-np.pi*b/SR);return lfilter([1-r],[1,-2*r*np.cos(2*np.pi*f/SR),r*r],x)
VO={'king':(118,.92,1),'kingl':(150,.95,.6),'pawn':(330,1.45,1),'queen':(265,1.2,1.1),'granny':(235,1.18,1),'horse':(165,1.0,1),'bq':(210,1.12,1),'bqw':(180,1.12,.45),'nap':(178,1.02,1),'owl':(300,1.3,1),'plato':(98,.88,1),'kant':(150,.98,1)}
def voice(s,w):
    if w=='crowd':
        L=[voice(s,x) for x in('granny','pawn','horse','king')];n=max(map(len,L))+2600;y=np.zeros(n)
        for i,x in enumerate(L):y[i*800:i*800+len(x)]+=x
        return norm(y)
    f0,fs,vol=VO[w];C=[c for c in s.lower()];N=len(C)
    W=[1.55 if c in VW else .15 if c in 'ьъ' else 1.0 if c in ' ,.…' else .75 for c in C];tot=N*.062;W=np.array(W)*tot/sum(W)
    q=s.strip()[-1];y=[];t0=0;ph=0
    for c,d in zip(C,W):
        n=max(8,int(d*SR));t=np.arange(n)/SR;k=(t0+t)/tot
        f=f0*(1+.16*np.sin(2*np.pi*(1.7*k+.1))+(.42*np.clip((k-.72)/.28,0,1) if q=='?' else -.2*k)+.03*np.sin(2*np.pi*6*(t0+t)));f=f*(1+.05*rng.standard_normal())
        p=ph+np.cumsum(f)/SR;ph=p[-1];src=(2*np.mod(p,1)-1)*.6+.4*np.sign(np.sin(2*np.pi*p))
        e=np.minimum(1,np.minimum(t/.012,(n/SR-t)/.012))
        if c in VW:
            a,b=VW[c];x=(reso(src,a*fs,90)*1.0+reso(src,b*fs,120)*.8+reso(src,2700*fs,200)*.3)*e
        elif c in FR:
            a,b=FR[c];x=bp(rng.standard_normal(n+400),a,b)[400:]*.05*e+(reso(src,260*fs,90)*.25*e if c in 'зж' else 0)
        elif c in 'мнлрйв':x=(reso(src,280*fs,80)*.6+reso(src,1200*fs,200)*.12)*e
        elif c in 'пткбдг':x=np.where(t<n/SR*.5,0,1)*bp(rng.standard_normal(n+400),700,4500)[400:]*.05*e+(reso(src,220*fs,90)*.25*e if c in 'бдг' else 0)
        elif c.isdigit():a,b=list(VW.values())[int(c)];x=(reso(src,a*fs,90)+reso(src,b*fs,120)*.8)*e
        else:x=np.zeros(n)
        y.append(x);t0+=n/SR
    y=np.concatenate(y);return hp(norm(y),120)*vol
def music(name):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'/home/claude/site/music/{name}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True);y=np.frombuffer(r.stdout,np.float32).astype(float);return y[max(0,int(np.argmax(np.abs(y)>.03*np.abs(y).max()))-400):]  # без тишины в начале
def mix(m,out):
    n=int(m['len']*SR);y=np.zeros(n+SR)
    def put(t,x,v):
        i=int(t*SR);x=x[:len(y)-i];y[i:i+len(x)]+=x*v
    name,st,vol=m['music'];M=music(name);t=np.arange(n)/SR
    rate=np.ones(n)
    if m['turbo']:rate=np.where(t<7.6,1+1.1*np.clip((t-1.5)/5.8,0,1)**1.4,1.0)
    idx=st*SR+np.cumsum(rate);b=np.interp(idx,np.arange(len(M)),M);b=b/np.sqrt(np.mean(b**2))*.12
    g=np.ones(n)
    for a,z in m['mute']:g*=1-np.clip((t-a)/.05,0,1)*np.clip((z-t)/.12+1,0,1)
    for a,z,w,s in m['say']:
        d=len(s)*.062;g*=1-.45*np.clip((t-a+.08)/.08,0,1)*np.clip((a+d+.15-t)/.15,0,1)
    b*=g*vol/.3*np.minimum(1,(m['len']-t)/.35)
    y[:n]+=b
    for a,z,w,s in m['say']:put(a,SFX['pop'](),.16);put(a+.05,voice(s,w),.34)
    for a,k,v in m['sfx']:put(a,SFX[k](),v*.34)
    put(m['len']-1.45,SFX['pop'](),.2);put(m['len']-1.4,damp([523,659,784,1046],1.2,[5,5,5,4],[1,.8,.8,.9]),.09)
    y=np.tanh(y[:n]*1.3)/1.3
    w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype(np.int16).tobytes());w.close()
if __name__=='__main__':
    m=json.load(open('meta.json'))
    for k in(sys.argv[1:] or m):mix(m[k],f'out/{k}.wav');print(k,m[k]['len'])

# Звуки на доске: стук дерева (записи Kenney «Impact Sounds», CC0) и мягкие струны. Всё в одном файле, разметка печатается для js/sound.js
import subprocess,numpy as np,json,sys
SR=44100;rng=np.random.default_rng(5)
def rd(n):
    r=subprocess.run(['ffmpeg','-v','error','-i',f'src/{n}.ogg','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;x=np.frombuffer(r,np.float32).astype(float);return x/np.abs(x).max()
def rate(x,k):                                            # быстрее и выше: фигура меньше доски
    n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)
def lp(x,f,order=2):                                      # срез верха, чтобы стук не щёлкал
    F=np.fft.rfft(x,len(x)+4096);q=np.fft.rfftfreq(len(x)+4096,1/SR);return np.fft.irfft(F/np.sqrt(1+(q/f)**(2*order)))[:len(x)]
def hp(x,f):
    F=np.fft.rfft(x,len(x)+4096);q=np.fft.rfftfreq(len(x)+4096,1/SR);return np.fft.irfft(F*(q/f)**2/np.sqrt(1+(q/f)**4))[:len(x)]
def mix(L,dur):
    o=np.zeros(int(dur*SR))
    for x,at,g in L:
        a=int(at*SR);n=min(len(x),len(o)-a);o[a:a+n]+=x[:n]*g
    return o
W=[rd(f'impactWood_light_00{i}') for i in range(5)];M=[rd(f'impactWood_medium_00{i}') for i in range(5)]
def tock(i,k=2.45,body=.5,bk=1.25):                       # фигура встала на поле: светлый стук и глухой отклик доски
    a=rate(W[i%5],k);b=rate(M[(i+1)%5],bk);x=mix([(a,0,1.),(b,.0006,body)],.18);x=hp(lp(x,4200),170);return x+.10*lp(np.convolve(x,AIR)[:len(x)],2400)
AIR=rng.standard_normal(int(.09*SR))*np.exp(-np.arange(int(.09*SR))/SR*38);AIR/=np.sqrt((AIR**2).sum())    # отзвук комнаты
def string(hz,dur=1.4,soft=1.):                           # щипок: обертоны гаснут тем быстрее, чем они выше
    t=np.arange(int(dur*SR))/SR;x=np.zeros_like(t)
    for n in range(1,9):
        f=hz*n*np.sqrt(1+.00012*n*n)
        if f>7000:break
        x+=np.sin(2*np.pi*f*t+rng.uniform(0,.6))*(n**-1.75)*abs(np.sin(np.pi*n*.31))*np.exp(-t*(2.6+1.15*n*soft)*(hz/440)**.35)
    a=np.minimum(1,t/.006);r=np.minimum(1,(dur-t)/.12);return x*a*r
def room(x,wet=.16):                                      # немного воздуха, чтобы струны не звучали сухо
    n=int(.9*SR);h=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*6.5);h=lp(h,2600);h/=np.sqrt((h**2).sum());N=len(x)+n;y=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N))[:len(x)];return x+wet*y
def chord(N,step,dur,g=None):
    return room(mix([(string(hz,dur-i*step),i*step,(g or [1]*len(N))[i]) for i,hz in enumerate(N)],dur))
C4,E4,G4,A4,C5,D5,E5,G5,A5,C6,E6=[261.63*2**(k/12) for k in(0,4,7,9,12,14,16,19,21,24,28)]
nr=lambda x,p:x/np.abs(x).max()*p
S={}
for i,k in enumerate((2.45,2.62,2.34,2.54)):S[f'm{i}']=nr(tock(i,k),.5)
S['c0']=nr(mix([(rate(W[2],3.5),0,.55),(tock(0,2.05,.95,1.1),.052,1.)],.24),.62)      # фигура о фигуру, потом тяжелее о доску
S['c1']=nr(mix([(rate(W[4],3.2),0,.55),(tock(3,1.95,.95,1.05),.060,1.)],.24),.62)
S['o']=nr(mix([(tock(1,2.5),0,.85),(tock(2,2.2,.7),.135,1.)],.32),.55)                  # рокировка: король и ладья
S['k']=nr(mix([(tock(3,2.5),0,1.),(room(string(E5,.62)),.012,.30)],.66),.52)            # шах: тот же стук и тихая нота
S['p']=nr(mix([(tock(0,2.45),0,1.),(chord([C5,E5,G5],.075,.95),.03,.42)],1.),.52)         # превращение
S['ok']=nr(chord([E5,A5],.09,.85,[.9,1]),.26)
S['good']=nr(chord([C5,E5,G5,C6],.095,1.5,[.9,.9,.95,1]),.30)
S['win']=nr(chord([C4,G4,C5,E5,G5,C6,E6],.105,2.7,[1,.85,.85,.85,.9,1,.7]),.36)
S['end']=nr(chord([A4,E4],.24,1.5,[.8,1]),.24)                                          # партия закончилась не победой
def horn(hz,dur):                                          # мягкий гудок: мало обертонов, плавный вход и выход
    t=np.arange(int(dur*SR))/SR;v=hz*(1-.012*t/dur);x=sum(g*np.sin(2*np.pi*n*np.cumsum(v)/SR) for n,g in((1,1.),(2,.42),(3,.22),(4,.07)))
    return x*np.minimum(1,t/.014)*np.minimum(1,(dur-t)/.075)**1.5
S['bad']=nr(lp(mix([(horn(392.,.15),0,.85),(horn(293.66,.24),.145,1.)],.42),2200),.27)       # неверный ход: два тихих тона вниз
gap=int(.06*SR);out=[np.zeros(int(.05*SR))];at={};n=len(out[0])
for k,x in S.items():
    f=int(.012*SR);x=x.copy();x[-f:]*=np.linspace(1,0,f);at[k]=[round(n/SR,4),round(len(x)/SR,3)];out+=[x,np.zeros(gap)];n+=len(x)+gap
y=np.concatenate(out);y.astype(np.float32).tofile('/tmp/b.f32')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','/tmp/b.f32','-ar','44100','-c:a','libmp3lame','-q:a','5',sys.argv[1]],check=True)
print(json.dumps(at));print(len(y)/SR)
if __name__=='__main__':
    sys.path.insert(0,'/tmp');from an import info
    for k,x in S.items():print(k.ljust(5),info(x))

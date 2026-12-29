# Объём и материал для фигур: свет сверху слева, полировка, древесина/кость/камень. Контуры и формы прежние.
import numpy as np,cv2,re,urllib.parse,os,sys,subprocess,zlib
from scipy import ndimage as nd
N=768
def noise(shape,sx,sy,seed,oct=4,gain=.5):
    r=np.random.default_rng(seed);H,W=shape;o=np.zeros(shape,np.float32);a=1;t=0
    for i in range(oct):
        g=r.standard_normal((max(2,int(H/sy*2**i))+3,max(2,int(W/sx*2**i))+3)).astype(np.float32)
        o+=a*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC);t+=a*a;a*=gain
    return (o/float(np.sqrt(t))).astype(np.float32)
def g(a,s):return cv2.GaussianBlur(a.astype(np.float32),(0,0),s) if s>0 else a
def hexc(h):
    h=h.lstrip('#');h=''.join(c*2 for c in h) if len(h)==3 else h
    return np.array([int(h[i:i+2],16) for i in(0,2,4)],np.float32)/255
def inflate(m,it=0):
    # задача Пуассона на маске: пухлая форма, корень делает её круглой
    S=192;s=cv2.resize(m.astype(np.float32),(S,S),interpolation=cv2.INTER_AREA);b=(s>.5).astype(np.float32);u=np.zeros((S,S),np.float32)
    for lv in(24,48,96,192):
        bb=(cv2.resize(b,(lv,lv),interpolation=cv2.INTER_AREA)>.5).astype(np.float32);u=cv2.resize(u,(lv,lv),interpolation=cv2.INTER_LINEAR)*bb;c=(S/lv)**2
        k=np.array([[0,.25,0],[.25,0,.25],[0,.25,0]],np.float32)
        for _ in range({24:300,48:500,96:900,192:1300}[lv]):u=(cv2.filter2D(u,-1,k,borderType=cv2.BORDER_CONSTANT)+.25*c)*bb
    h=np.sqrt(np.maximum(u,0))*(m.shape[0]/S)
    return cv2.resize(h,m.shape[::-1],interpolation=cv2.INTER_CUBIC)*(m>.5)
L=np.array([-.52,-.68,.62]);L/=np.linalg.norm(L)
Hv=L+np.array([0,0,1]);Hv/=np.linalg.norm(Hv)
L2=np.array([.75,.35,.35]);L2/=np.linalg.norm(L2)
def light(h,k=1.):
    gy,gx=np.gradient(h);n=np.dstack([-gx*k,-gy*k,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    d=n@L;sp=np.clip(n@Hv,0,1);rim=np.clip(n@L2,0,1);return d,sp,rim,n
def over(a,b,al):al=al[...,None] if al.ndim==2 else al;return a*(1-al)+b*al

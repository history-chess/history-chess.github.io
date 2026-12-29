import sys,numpy as np
from PIL import Image
def h(c):return np.array([int(c[i:i+2],16) for i in(1,3,5)],np.float32)/255
def mk(t,l,d,s=520):
    x=np.asarray(Image.open(f'out/tx/{t}.webp').convert('RGB'),np.float32)/255;W=x.shape[0];q=W//8;y,z=np.mgrid[0:W,0:W]//q
    b=np.where(((y+z)%2)[...,None]==1,h(d),h(l));r=np.where(x<=.5,2*x*b,1-2*(1-x)*(1-b));return Image.fromarray((np.clip(r,0,1)*255).astype(np.uint8)).resize((s,s),3)
L=[a.split(',') for a in sys.argv[2:]];n=(len(L)+1)//2 if len(L)>4 else len(L);W=Image.new('RGB',(n*530,530*(2 if len(L)>4 else 1)),'white')
for i,(t,l,d) in enumerate(L):W.paste(mk(t,l,d),((i%n)*530,(i//n)*530))
W.save(sys.argv[1])

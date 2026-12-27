import numpy as np,json,re
from scipy.optimize import least_squares
exec(open('proj.py').read().split("best=None")[0])
def albers(p,la,lo):
    l0,p1,p2,k,x0,y0,rot=p;p1*=D;p2*=D;n=(np.sin(p1)+np.sin(p2))/2;C=np.cos(p1)**2+2*n*np.sin(p1)
    r=np.sqrt(np.maximum(C-2*n*np.sin(la*D),1e-9))/n*k;t=n*(lo-l0)*D+rot*D;return x0+r*np.sin(t),y0+r*np.cos(t)
def lcc(p,la,lo):
    l0,p1,p2,k,x0,y0,rot=p;p1*=D;p2*=D;n=np.log(np.cos(p1)/np.cos(p2))/np.log(np.tan(np.pi/4+p2/2)/np.tan(np.pi/4+p1/2));r=k/np.tan(np.pi/4+la*D/2)**n;t=n*(lo-l0)*D;return x0+r*np.sin(t),y0+r*np.cos(t)
def eqdc(p,la,lo):
    l0,p1,p2,k,x0,y0,rot=p;p1*=D;p2*=D;n=(np.cos(p1)-np.cos(p2))/(p2-p1);G=np.cos(p1)/n+p1;r=(G-la*D)*k;t=n*(lo-l0)*D;return x0+r*np.sin(t),y0+r*np.cos(t)
for n,f in(('albers',albers),('lcc',lcc),('eqdc',eqdc)):
  for g in ([60,20,55,400,460,0,0],[70,10,60,450,460,-200,0]):
    def r(p): x,y=f(p,la,lo);return np.nan_to_num(np.r_[x-X[:,0],y-X[:,1]],nan=1e3)
    try:s=least_squares(r,g,x_scale=[10,10,10,100,100,100,1]);print(n,s.x.round(1),np.abs(s.fun).max().round(1));
    except Exception as e:print(n,e)

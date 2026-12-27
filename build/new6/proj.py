import numpy as np,json
from scipy.optimize import least_squares
P={'kannauj':((27.06,79.92),(586,374)),'baghdad':((33.3,44.4),(372,332)),'cordoba':((37.9,-4.8),(133,193)),'einsiedeln':((47.1,8.75),(229,173)),'constantinople':((41,29),(303,256)),'novgorod':((58.5,31.3),(352,135)),'lewis':((58.2,-6.9),(219,68)),'changan':((34.3,108.9),(731,264)),'nara':((34.7,135.8),(853,171)),'ayutthaya':((14.35,100.6),(747,419)),'valencia':((39.5,-.4),(160,197)),'salerno':((40.7,14.8),(233,230)),'samarkand':((39.65,66.95),(499,291))}
D=np.pi/180
def laea(p,la,lo):
    a0,l0,k,x0,y0=p;a0*=D;l=(lo-l0)*D;a=la*D
    q=np.sqrt(2/(1+np.sin(a0)*np.sin(a)+np.cos(a0)*np.cos(a)*np.cos(l)))
    return x0+k*q*np.cos(a)*np.sin(l),y0-k*q*(np.cos(a0)*np.sin(a)-np.sin(a0)*np.cos(a)*np.cos(l))
def aeqd(p,la,lo):
    a0,l0,k,x0,y0=p;a0*=D;l=(lo-l0)*D;a=la*D
    c=np.arccos(np.sin(a0)*np.sin(a)+np.cos(a0)*np.cos(a)*np.cos(l));q=c/np.sin(c)
    return x0+k*q*np.cos(a)*np.sin(l),y0-k*q*(np.cos(a0)*np.sin(a)-np.sin(a0)*np.cos(a)*np.cos(l))
la=np.array([v[0][0] for v in P.values()]);lo=np.array([v[0][1] for v in P.values()]);X=np.array([v[1] for v in P.values()],float)
best=None
for n,f in(('laea',laea),('aeqd',aeqd)):
    def r(p): x,y=f(p,la,lo);return np.r_[x-X[:,0],y-X[:,1]]
    s=least_squares(r,[40,65,400,480,270]);print(n,s.x.round(2),np.abs(s.fun).max().round(2))
    if best is None or s.cost<best[1]:best=(f,s.cost,s.x)
f,_,p=best
L={'en':(52.5,-1.5),'cy':(52.4,-4.1),'ga':(53.3,-8),'is':(64.9,-18.5),'pt':(39.7,-8.2),'es':(40,-4),'ca':(41.7,1.9),'eu':(43.2,-2.4),'fr':(46.8,2.4),'nl':(52.3,5.4),'de':(51,10.3),'it':(43,12.3),'da':(56,9.5),'nb':(61,9),'sv':(60.5,15.3),'fi':(62.5,26),'et':(58.7,25.6),'lv':(56.9,25),'lt':(55.3,23.9),'pl':(52.2,19.2),'cs':(49.8,15.3),'sk':(48.7,19.6),'hu':(47,19.4),'sl':(46.1,14.8),'hr':(44.6,16.4),'ro':(45.8,25),'bg':(42.7,25.3),'el':(39.2,22),'uk':(49,31.5),'ru':(55.7,40),'tr':(39,34.5),'ka':(42,43.5),'hy':(40.2,45),'ar':(30,41),'he':(31.6,35),'fa':(32.5,54),'hi':(26,79),'mn':(47,104),'zh':(35,107)}
o={k:[round(float(v)) for v in f(p,*c)] for k,c in L.items()};json.dump(o,open('langpts.json','w'));print(o)

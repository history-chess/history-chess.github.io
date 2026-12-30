# Листы мелких фигур: img/pc/<набор>/s.webp. Маленьким доскам хватает одного файла вместо двенадцати больших.
import os,sys
from PIL import Image
S='/home/claude/site/img/pc';C=108
def make(n,cols,pre='',out='s',k=1.):
    W=Image.new('RGBA',(C*len(cols),C*2));z=round(C*k)
    for y,c in enumerate('wb'):
        for x,p in enumerate(cols):W.paste(Image.open(f'{S}/{n}/{pre}{c}{p}.webp').convert('RGBA').resize((z,z),Image.LANCZOS),(x*C+(C-z)//2,y*C+(C-z)//2))
    f=f'{S}/{n}/{out}.webp';W.save(f,quality=82,alpha_quality=88,method=6);return os.path.getsize(f)
def all():
    t=0
    for n in sorted(os.listdir(S)):
        r=[make(n,'kabnrcp','','s',.96),make(n,'kabnrcp','h','hs',.96)] if n=='xq' else [make(n,'kqrbnp')];t+=sum(r);print(n,[x//1024 for x in r])
    print('всего КБ',t//1024)
if __name__=='__main__':all()

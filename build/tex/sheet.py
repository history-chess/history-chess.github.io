import sys
from PIL import Image
s,o=sys.argv[1:3];l,d=(sys.argv[3:5]+['#EFE3C8','#B8935B'])[:2] if len(sys.argv)>4 else('#EFE3C8','#B8935B')
W=Image.new('RGB',(6*300,600))
for j,c in enumerate('wb'):
    for i,p in enumerate('kqrbnp'):
        W.paste(l if (i+j)%2 else d,(i*300,j*300,i*300+300,j*300+300));im=Image.open(f'out/{s}/{c}{p}.webp').convert('RGBA').resize((300,300),3);W.paste(im,(i*300,j*300),im)
W.save(o)

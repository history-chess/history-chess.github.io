# Готовые картинки -> сайт: img/pc/<набор>/<фигура>.webp, img/tx/<фактура>.webp и -s (для маленьких досок), стили
import os,re,shutil,sys
from PIL import Image
S='/home/claude/site'
def fresh(d):shutil.rmtree(f'{S}/img/{d}',ignore_errors=True);os.makedirs(f'{S}/img/{d}')
fresh('tx')
for f in sorted(os.listdir('out/tx')):
    if f=='xq.webp':shutil.copy(f'out/tx/{f}',f'{S}/img/tx/{f}');continue
    im=Image.open(f'out/tx/{f}')
    # доска на телефоне и на компьютере не больше 1200 точек, маленькая (до 200 точек шириной) обходится 600
    for z,q,e in((1200,86,''),(600,82,'-s')):im.resize((z,z),Image.LANCZOS).save(f'{S}/img/tx/{f[:-5]}{e}.webp',quality=q,method=6)
if sys.argv[1:]==['tx']:sys.exit()                    # только фактуры, фигуры и стили не трогаем
fresh('pc')
N='classic medieval greece egypt china india arena alchemy forge orbit rose sky candy baghdad castile renaissance empire romantic vienna golden coldwar digital rococo'.split()
for n in N+['xq']:shutil.copytree(f'out/{n}',f'{S}/img/pc/{n}')
import sheet;sheet.all()
P=[c+p for c in 'wb' for p in 'kqrbnp']
o='/* Фигуры: картинки с объёмом, их делает build/tex. Классический набор и его цветные варианты сделаны по рисункам Celtic (Maurizio Monge, MIT). Наборы задают переменные, доска их читает. */\n'
for n in N:
    o+=(':root,\n' if n=='classic' else '')+f"[data-set='{n}'] {{\n"+''.join(f"  --{k}: url('/img/pc/{n}/{k}.webp');\n" for k in P)+f"  --sheet: url('/img/pc/{n}/s.webp');\n}}\n"
o+=''.join(f'.pc.{k} {{\n  background-image: var(--{k});\n}}\n' for k in P)
# маленьким доскам и большой, пока её картинки грузятся (.lite), все фигуры даёт один лист (sheet.py): столбцы k q r b n p, верхний ряд белые, нижний чёрные
SM=':is(.mini, .mb, .sk-row, .sk-who, .lite)';pos=lambda i,n:f'{round(100*i/(n-1),3):g}%'
o+=f'/* маленькие доски и большая, пока грузятся её картинки (.lite): все фигуры набора на одном листе */\n{SM} .pc {{\n  background-image: var(--sheet);\n  background-size: 600% 200%;\n}}\n'
o+=''.join(f"{SM} .pc.{k} {{\n  background-position: {pos('kqrbnp'.index(k[1]),6)} {'0' if k[0]=='w' else '100%'};\n}}\n" for k in P)
open(f'{S}/css/pieces.css','w',encoding='utf8').write(o)
for n in N[1:]:
    if os.path.exists(f'{S}/css/set-{n}.css'):os.remove(f'{S}/css/set-{n}.css')
t=open('svg/xiangqi.css',encoding='utf8').read()
t=re.sub(r'(\.han )?(\.xq \.pc\.([wb][a-z]))((?:,[^{]*)?)\{background-image:url\("data:image/svg\+xml,.*?"\)',lambda m:f"{m[1] or ''}{m[2]}{m[4]}{{background-image:url('/img/pc/xq/{'h' if m[1] else ''}{m[3]}.webp')",t)
t=t.replace("linear-gradient(100deg,#E9CF98,#DDBB7C 45%,#E6C88E)}","url('/img/tx/xq.webp') 0 0/100% 100%,#E6C88E}").replace('.board.xq::before{display:none}\n','').replace('.board.xq{','.board.xq{background-blend-mode:normal;')
t=t.replace('background-size:92% 92%','background-size:96% 96%')
SX='.xq:is(.mini, .mb)'
t+=f"\n/* маленькая доска: все фишки на одном листе */\n{SX} .pc.pc{{background-image:url('/img/pc/xq/s.webp');background-size:700% 200%}}\n.han {SX} .pc.pc,{SX}.han .pc.pc{{background-image:url('/img/pc/xq/hs.webp')}}\n"
t+=''.join(f"{SX} .pc.{c}{p}{{background-position:{pos(i,7)} {'0' if c=='w' else '100%'}}}\n" for c in 'wb' for i,p in enumerate('kabnrcp'))
open(f'{S}/css/xiangqi.css','w',encoding='utf8').write(t);print(len(t))

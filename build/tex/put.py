# Готовые картинки -> сайт: img/pc/<набор>/<фигура>.webp, img/tx/<фактура>.webp и -s (для маленьких досок), стили
import os,re,shutil,sys
from PIL import Image
S='/home/claude/site'
def fresh(d):shutil.rmtree(f'{S}/img/{d}',ignore_errors=True);os.makedirs(f'{S}/img/{d}')
fresh('tx')
for f in sorted(os.listdir('out/tx')):
    shutil.copy(f'out/tx/{f}',f'{S}/img/tx/{f}');im=Image.open(f'out/tx/{f}')
    # маленькие доски до 200 точек шириной: хватает 600 точек даже на экране с тройной плотностью
    if f!='xq.webp':im.resize((600,600),Image.LANCZOS).save(f'{S}/img/tx/{f[:-5]}-s.webp',quality=82,method=6)
if sys.argv[1:]==['tx']:sys.exit()                    # только фактуры, фигуры и стили не трогаем
fresh('pc')
N='classic medieval greece egypt china india arena alchemy forge orbit rose sky candy'.split()
for n in N+['xq']:shutil.copytree(f'out/{n}',f'{S}/img/pc/{n}')
P=[c+p for c in 'wb' for p in 'kqrbnp']
o='/* Фигуры: картинки с объёмом, их делает build/tex. Классический набор и его цветные варианты сделаны по рисункам Celtic (Maurizio Monge, MIT). Наборы задают переменные, доска их читает. */\n'
for n in N:
    o+=(':root,\n' if n=='classic' else '')+f"[data-set='{n}'] {{\n"+''.join(f"  --{k}: url('/img/pc/{n}/{k}.webp');\n" for k in P)+'}\n'
o+=''.join(f'.pc.{k} {{\n  background-image: var(--{k});\n}}\n' for k in P)
open(f'{S}/css/pieces.css','w',encoding='utf8').write(o)
for n in N[1:]:
    if os.path.exists(f'{S}/css/set-{n}.css'):os.remove(f'{S}/css/set-{n}.css')
t=open('svg/xiangqi.css',encoding='utf8').read()
t=re.sub(r'(\.han )?(\.xq \.pc\.([wb][a-z]))((?:,[^{]*)?)\{background-image:url\("data:image/svg\+xml,.*?"\)',lambda m:f"{m[1] or ''}{m[2]}{m[4]}{{background-image:url('/img/pc/xq/{'h' if m[1] else ''}{m[3]}.webp')",t)
t=t.replace("linear-gradient(100deg,#E9CF98,#DDBB7C 45%,#E6C88E)}","url('/img/tx/xq.webp') 0 0/100% 100%,#E6C88E}").replace('.board.xq::before{display:none}\n','').replace('.board.xq{','.board.xq{background-blend-mode:normal;')
t=t.replace('background-size:92% 92%','background-size:96% 96%')
open(f'{S}/css/xiangqi.css','w',encoding='utf8').write(t);print(len(t))

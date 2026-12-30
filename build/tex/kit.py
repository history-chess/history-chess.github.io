# Общие детали для рисованных наборов: те же пропорции, что у первых восьми. Холст 100×100, подставка внизу, лицо в середине.
# Цвета: $m основной, $s тень, $a $b акценты, $g золото, $c тёмная ткань, $k кожа, $h волосы, $w белое, $o контур.
HORSE='M30 82C29 68 41 61 45 51C38 53 33 58 28 63C22 64 16 58 17 51C21 41 26 33 34 25C36 20 40 15 45 9C48 13 50 16 51 19C67 23 78 42 77 82Z'
def P(d,f='none',w=None,st=None,x=''):return f'<path d="{d}" fill="{f}"'+(f' stroke-width="{w}"' if w is not None else '')+(f' stroke="{st}"' if st else '')+x+'/>'
def N(d,f):return P(d,f,st='none')                                  # заливка без контура
def C(x,y,r,f,w=None,st=None):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"'+(f' stroke-width="{w}"' if w is not None else '')+(f' stroke="{st}"' if st else '')+'/>'
def O(x,y,rx,ry,f,w=None,st=None,x2=''):return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"'+(f' stroke-width="{w}"' if w is not None else '')+(f' stroke="{st}"' if st else '')+x2+'/>'
def R(x,y,w,h,f,sw=None,rx=0,st=None):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}"'+(f' stroke-width="{sw}"' if sw is not None else '')+(f' stroke="{st}"' if st else '')+'/>'
def L(d,c,w,o=3.4):return P(d,w=w+o)+P(d,w=w,st=c)                  # цветная лента с контуром
def T(d,w=2.2,c=None):return P(d,w=w,st=c)                          # тонкая линия
def base(w=54,y=82,f='$m'):
    x=50-w/2;return f'<path d="M{x+5} {y}h{w-10}l5 9h-{w}z" fill="{f}"/><path d="M{x} {y+9}h{w}" stroke-width="4"/>'
def torso(f='$m',w=25):return P(f'M{50-w} 82c1-12 {w*.44:.0f}-17 {w}-17s{w*.96:.0f} 5 {w} 17z',f)
def neck(f='$k'):return P('M43 56h14v13c-4 4-10 4-14 0z',f)
def head(rx=13,ry=16,cy=45,f='$k'):return O(50,cy,rx,ry,f)
def eyes(y=44,d=6,w=4):return T(f'M{50-d} {y}v2M{50+d} {y}v2',w)
def smile(y=54,w=4):return T(f'M{50-w} {y}q{w} 3 {2*w} 0',2.4)
def stache(y=52,f='$h',w=12):return P(f'M{50-w} {y}c{w*.4:.1f} 5 {w*.75:.1f} 0 {w} -1 {w*.25:.1f} 1 {w*.6:.1f} 6 {w} 1-1 6-{w*.6:.1f} 7-{w} 3-{w*.4:.1f} 4-{w*.9:.1f} 3-{w}-3z',f,2.2)
def horse(f='$m',s='$s',mane='',over='',bridle='$a',stud='$g',eye=True):
    return base(54)+mane+P(HORSE,f)+N('M58 28c14 8 19 28 19 54H66c1-24-1-40-8-54z',s)+P(HORSE)+(P('M22 43l14 11M34 25l12 18-9 10M46 43c8 0 14 6 19 16',w=3.6,st=bridle)+C(46,43,3.4,stud,2) if bridle else '')+over+(T('M33 34l7-2',4.6)+C(23,53,2,'$o') if eye else '')
def cloth(f,edge='$g'):                                             # попона на шее и груди
    d='M30 82c0-9 5-15 10-21 11 4 25 2 35-5 2 8 2 17 2 26z';return P(d,f)+P('M40 61c11 4 25 2 35-5',w=3.4,st=edge)+P('M40 61c11 4 25 2 35-5M30 82c0-9 5-15 10-21',w=0.01)

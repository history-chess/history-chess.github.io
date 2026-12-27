# Фигуры восьми эпох. Свои рисунки по историческим образцам: точёные строятся по профилю, резные нарисованы от руки.
import os,math
OUT='/home/claude/site/img/men/';os.makedirs(OUT,exist_ok=True)
K=.17;C=60;B=190
MAT={'glaze':('#17504f','#57b3a8','#bdeee2','#2f8a83','#0f3a3b'),'ivory':('#9a7a4c','#ecd9ae','#fff8e6','#d9bd88','#7f6138'),'walrus':('#8f7c62','#e6d8bf','#fffaf0','#cdbb9c','#746350'),'pear':('#5a3115','#b5733c','#eab47c','#8f5427','#3f210d'),'bone':('#a39272','#f1e6cd','#fffdf6','#dccaa4','#877553'),'box':('#8a5a1d','#dfaa52','#fbdf9d','#c18a38','#6b4313'),'red':('#5a120e','#b5372c','#f08a74','#8c231b','#3d0a08'),'ebony':('#0f0c0b','#4a413c','#b5a89c','#2b2522','#060505')}
INK={'glaze':'#0b2e30','ivory':'#4b3516','walrus':'#43372a','pear':'#2b1406','bone':'#4a3d26','box':'#3f2607','red':'#2b0605','ebony':'#000'}
class S:
    def __init__(s,m): s.m=m;s.o=[];s.y=B;a=MAT[m];s.ink=INK[m]
    def g(s,defs=''):
        a=MAT[s.m];st=lambda L:''.join(f'<stop offset="{o}" stop-color="{c}"/>' for o,c in L)
        return f'<linearGradient id="g">{st([(0,a[0]),(.2,a[1]),(.36,a[2]),(.62,a[3]),(.93,a[4]),(1,a[0])])}</linearGradient><linearGradient id="t" x1="0" y1="0" x2="1" y2="1">{st([(0,a[2]),(1,a[3])])}</linearGradient><linearGradient id="v" x1="0" y1="0" x2=".9" y2="1">{st([(0,a[2]),(.4,a[1]),(1,a[0])])}</linearGradient><linearGradient id="k" x1="0" y1="0" x2="1" y2="0">{st([(0,a[4]),(1,a[0])])}</linearGradient>'
    def raw(s,x): s.o.append(x);return s
    def p(s,d,f='g',w=1.1,op=1): return s.raw(f'<path d="{d}" fill="{"url(#"+f+")" if len(f)==1 else f}" stroke="{s.ink}" stroke-width="{w}" stroke-linejoin="round"'+(f' opacity="{op}"' if op<1 else '')+'/>')
    def l(s,d,w=1.1,c=None,op=1): return s.raw(f'<path d="{d}" fill="none" stroke="{c or s.ink}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"'+(f' opacity="{op}"' if op<1 else '')+'/>')
    def c(s,x,y,r,f='g',w=1): return s.raw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{"url(#"+f+")" if len(f)==1 else f}" stroke="{s.ink}" stroke-width="{w}"/>')
    def e(s,x,y,a,b,f='g',w=1): return s.raw(f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{"url(#"+f+")" if len(f)==1 else f}" stroke="{s.ink}" stroke-width="{w}"/>')
    # слой тела вращения: высота, радиус снизу, радиус сверху, радиус в середине (None — прямая)
    def seg(s,h,a,b,m=None):
        y0=s.y;y1=y0-h;n='%.1f'
        f=lambda *q:' '.join(n%z for z in q)
        if m is None: L=f'L{f(C-b,y1)}';R=f'L{f(C+a,y0)}'
        else:
            q=2*m-(a+b)/2;ym=(y0+y1)/2;L=f'Q{f(C-q,ym,C-b,y1)}';R=f'Q{f(C+q,ym,C+a,y0)}'
        s.raw(f'<path d="M{f(C-a,y0)}{L}A{f(b,b*K)} 0 0 1 {f(C+b,y1)}{R}A{f(a,a*K)} 0 0 1 {f(C-a,y0)}Z" fill="url(#g)" stroke="{s.ink}" stroke-width=".8" stroke-linejoin="round"/>')
        if b>3: s.raw(f'<ellipse cx="{C}" cy="{n%y1}" rx="{n%b}" ry="{n%(b*K)}" fill="url(#t)" stroke="{s.ink}" stroke-width=".5"/>')
        s.y=y1;return s
    def disc(s,h,r): return s.seg(h,r*.93,r*.93,r)
    def ball(s,r): s.c(C,s.y-r*.9,r);s.y-=r*1.85;return s
    def save(s,n,box='0 0 120 200'): open(OUT+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"><defs>{s.g()}</defs>'+''.join(s.o)+'</svg>')
def edge(y):
    P=((37,8),(49,13),(57,27),(58,45)) if y<45 else ((58,45),(59,58),(56,70),(56,80))
    return min((abs(sum(c*p[1] for c,p in zip(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),P))-y),sum(c*p[0] for c,p in zip(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3),P))) for t in[i/60 for i in range(61)])[1]
def horse(s,x,y,w,kind=0,flip=False):
    """Конская голова: низ шеи в точке y, ширина шеи w"""
    k=w/42;T=f'translate({x-35*k:.1f} {y-80*k:.1f}) scale({k:.3f})'
    s.raw(f'<g transform="{T}">')
    s.p('M15 80C12 67 21 58 29 49C24 51 19 55 14 58C8 60 2 56 3 49C5 42 11 35 15 27C18 19 23 13 29 9L31 0L37 8C49 13 57 27 58 45C59 58 56 70 56 80A21 4 0 0 1 15 80Z','v',1.4)
    if kind==0:
        s.l('M37 8C46 22 49 50 44 79',1.3)
        for t in range(8): y0=15+t*7.6;s.l(f'M{41.5+min(t,4)*1.2:.1f} {y0:.1f}Q{(41.5+edge(y0+5))/2+2:.1f} {y0+.5:.1f} {edge(y0+5)-1.4:.1f} {y0+5:.1f}',1.1)
    else:
        for t in range(7): y0=16+t*8.5;s.l(f'M{41+min(t,3)*.8:.1f} {y0:.1f}L{edge(y0+4)-1.6:.1f} {y0+4:.1f}',1.6)
        s.l('M36 12C42 30 44 56 40 79',1.4)
    s.l('M30 49C36 45 38 38 35 31',1.3);s.l('M5 53Q11 53 16 48',1.3);s.raw(f'<circle cx="23.5" cy="22.5" r="2.3" fill="{s.ink}"/>');s.l('M19 20Q23 16.5 28 19',1.2);s.raw(f'<ellipse cx="7.5" cy="46.5" rx="1.5" ry="1.1" fill="{s.ink}"/>');s.l('M29 9L32 15',1.1)
    s.raw('</g>')
def crenel(s,y,r,h,n=4,flare=0):
    """Зубцы по краю круглой башни"""
    w=2*r/(2*n-1);d=f'M{C-r} {y}'
    for i in range(n): x=C-r+2*i*w;d+=f'L{x-flare if i==0 else x:.1f} {y-h}H{x+w+(flare if i==n-1 else 0):.1f}L{x+w:.1f} {y-h*.25:.1f}'+(f'H{x+2*w:.1f}' if i<n-1 else '')
    d+=f'L{C+r} {y}A{r} {r*K:.1f} 0 0 1 {C-r} {y}Z';s.p(d,'g',.9)
# ───── Шатрандж: знаки вместо портретов ─────
def shat():
    def ring(s,x,y,r=3.2): s.raw(f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="#0b2e30" stroke-width="1.1" opacity=".75"/><circle cx="{x}" cy="{y}" r="1" fill="#0b2e30" opacity=".75"/>')
    def throne(n,w,h,top):
        s=S('glaze');x0,x1=C-w,C+w;y=B-h
        s.p(f'M{x0} {B-4}C{x0+2} {B-h*.6:.0f} {x0} {y+6} {x0+3} {y}C{x0+4} {top+12} {C-w*.5:.0f} {top} {C} {top}C{C+w*.5:.0f} {top} {x1-4} {top+12} {x1-3} {y}C{x1} {y+6} {x1-2} {B-h*.6:.0f} {x1} {B-4}A{w} {w*.2:.0f} 0 0 1 {x0} {B-4}Z')
        s.p(f'M{x0+3} {y}C{x0+10} {y-(y-top)*.62:.0f} {C-w*.42:.0f} {top+11} {C} {top+11}C{C+w*.42:.0f} {top+11} {x1-10} {y-(y-top)*.62:.0f} {x1-3} {y}C{x1-12} {y+13} {x0+12} {y+13} {x0+3} {y}Z','k',1)
        s.p(f'M{x0+3} {y}C{x0+12} {y-9} {x1-12} {y-9} {x1-3} {y}C{x1-12} {y+13} {x0+12} {y+13} {x0+3} {y}Z','t',1)
        s.l(f'M{x0+1} {B-17}Q{C} {B-5} {x1-1} {B-17}',1.6)
        for i in range(5): t=i/4;ring(s,C+(t-.5)*w*1.45,B-h*.5+7-(2*t-1)**2*6)
        s.save(n)
    throne('sh-k',40,72,72);throne('sh-q',33,56,94)
    def dome(s,w,h): s.p(f'M{C-w} {B-4}C{C-w-1} {B-h*.55:.0f} {C-w*.85:.0f} {B-h} {C} {B-h}C{C+w*.85:.0f} {B-h} {C+w+1} {B-h*.55:.0f} {C+w} {B-4}A{w} {w*.2:.0f} 0 0 1 {C-w} {B-4}Z');s.l(f'M{C-w} {B-17}Q{C} {B-5} {C+w} {B-17}',1.6)
    s=S('glaze');dome(s,32,88)
    for d in(-1,1): s.p(f'M{C+d*15-9} 124C{C+d*17-10} 112 {C+d*19-9} 102 {C+d*21-7} 97C{C+d*22-3} 92 {C+d*22+5} 93 {C+d*21+8} 99C{C+d*20+9} 108 {C+d*18+9} 116 {C+d*16+9} 126C{C+d*16+4} 131 {C+d*15-5} 130 {C+d*15-9} 124Z','v',1.1)
    ring(s,38,146);ring(s,60,150);ring(s,82,146);s.save('sh-b')
    s=S('glaze');dome(s,31,84);s.p('M62 110C48 106 36 100 26 104C20 107 21 116 28 118C40 120 46 128 52 134C62 134 68 122 62 110Z','v',1.2);s.l('M30 111Q42 111 52 118',1.1);ring(s,48,154);ring(s,72,150);s.save('sh-n')
    s=S('glaze');s.p('M24 184L22 92L30 84L60 118L90 84L98 92L96 184A36 7 0 0 1 24 184Z');s.p('M22 92L30 84L60 118L58 130Z','t',.9);s.p('M98 92L90 84L60 118L58 130Z','k',.9);s.l('M24 172Q60 184 96 172',1.6)
    for x,y in((38,140),(60,150),(82,140)): ring(s,x,y)
    s.save('sh-r')
    s=S('glaze');s.p('M38 186C36 160 38 132 60 128C82 132 84 160 82 186A22 5 0 0 1 38 186Z');s.c(60,124,6.5,'v');s.l('M39 175Q60 185 81 175',1.5)
    for x in(48,60,72): s.l(f'M60 131Q{x+(x-60)*.5:.0f} 146 {x+(x-60)*.3:.0f} 170',.9,op=.6)
    s.save('sh-p')
# ───── Лица и мелочи для резных ─────
def face(s,x,y,r=15,beard=0,look=0):
    s.p(f'M{x-r} {y-r*.6:.1f}C{x-r} {y+r*.7:.1f} {x-r*.55:.1f} {y+r*1.3:.1f} {x} {y+r*1.35:.1f}C{x+r*.55:.1f} {y+r*1.3:.1f} {x+r} {y+r*.7:.1f} {x+r} {y-r*.6:.1f}C{x+r*.6:.1f} {y-r*1.3:.1f} {x-r*.6:.1f} {y-r*1.3:.1f} {x-r} {y-r*.6:.1f}Z','v',1.1)
    if beard:
        s.p(f'M{x-r} {y+r*.05:.1f}C{x-r*1.02:.1f} {y+r*1.2:.1f} {x-r*.5:.1f} {y+r*beard:.1f} {x} {y+r*(beard+.1):.1f}C{x+r*.5:.1f} {y+r*beard:.1f} {x+r*1.02:.1f} {y+r*1.2:.1f} {x+r} {y+r*.05:.1f}C{x+r*.7:.1f} {y+r*.55:.1f} {x+r*.35:.1f} {y+r*.5:.1f} {x} {y+r*.52:.1f}C{x-r*.35:.1f} {y+r*.5:.1f} {x-r*.7:.1f} {y+r*.55:.1f} {x-r} {y+r*.05:.1f}Z','v',1)
        for i in range(-3,4): s.l(f'M{x+i*r*.24:.1f} {y+r*(.72+abs(i)*-.05):.1f}Q{x+i*r*.27:.1f} {y+r*(beard*.75):.1f} {x+i*r*.15:.1f} {y+r*(beard-.12-abs(i)*.06):.1f}',.8,op=.75)
    for d in(-1,1):
        s.e(x+d*r*.42,y-r*.08,r*.24,r*.17,'#fffdf4',.9);s.raw(f'<circle cx="{x+d*r*.42+look:.1f}" cy="{y-r*.06:.1f}" r="{r*.1:.1f}" fill="{s.ink}"/>');s.l(f'M{x+d*r*.12:.1f} {y-r*.36:.1f}Q{x+d*r*.45:.1f} {y-r*.52:.1f} {x+d*r*.75:.1f} {y-r*.3:.1f}',1.2)
    s.l(f'M{x-r*.1:.1f} {y-r*.25:.1f}L{x-r*.17:.1f} {y+r*.3:.1f}Q{x} {y+r*.42:.1f} {x+r*.17:.1f} {y+r*.3:.1f}',1);s.l(f'M{x-r*.26:.1f} {y+r*.72:.1f}Q{x} {y+r*.64:.1f} {x+r*.26:.1f} {y+r*.72:.1f}',1.2)
def helm(s,x,y,r=15,h=26):
    s.p(f'M{x-r-1} {y}Q{x-r*.8:.1f} {y-h*.55:.1f} {x} {y-h}Q{x+r*.8:.1f} {y-h*.55:.1f} {x+r+1} {y}Q{x} {y+4} {x-r-1} {y}Z','v',1.2);s.l(f'M{x-r} {y-4}Q{x} {y} {x+r} {y-4}',1);s.p(f'M{x-1.7} {y}L{x-1.9} {y+r*.62:.1f}H{x+1.9}L{x+1.7} {y}Z','v',.8)
def kite(s,x,y,w,h,pat=0):
    s.p(f'M{x-w} {y+w*.5:.0f}C{x-w} {y-w*.35:.0f} {x+w} {y-w*.35:.0f} {x+w} {y+w*.5:.0f}C{x+w} {y+h*.55:.0f} {x+w*.35:.0f} {y+h*.85:.0f} {x} {y+h}C{x-w*.35:.0f} {y+h*.85:.0f} {x-w} {y+h*.55:.0f} {x-w} {y+w*.5:.0f}Z','v',1.3);q=.78
    s.l(f'M{x-w*q:.1f} {y+w*.55:.1f}C{x-w*q:.1f} {y} {x+w*q:.1f} {y} {x+w*q:.1f} {y+w*.55:.1f}C{x+w*q:.1f} {y+h*.5:.1f} {x+w*.3:.1f} {y+h*.78:.1f} {x} {y+h*.9:.1f}C{x-w*.3:.1f} {y+h*.78:.1f} {x-w*q:.1f} {y+h*.5:.1f} {x-w*q:.1f} {y+w*.55:.1f}Z',.9)
    if pat==1: s.l(f'M{x} {y+w*.35:.1f}V{y+h*.8:.1f}M{x-w*.6:.1f} {y+h*.36:.1f}H{x+w*.6:.1f}',2.2,op=.7)
    if pat==2:
        for i in range(-3,6): s.l(f'M{x-w*.7:.1f} {y+h*(.2+i*.1):.1f}L{x+w*.5:.1f} {y+h*(.42+i*.1):.1f}M{x+w*.7:.1f} {y+h*(.2+i*.1):.1f}L{x-w*.5:.1f} {y+h*(.42+i*.1):.1f}',.7,op=.55) if 0<=i<4 else None
def folds(s,L,op=.7):
    for d in L: s.l(d,1,op=op)
# ───── Остров Льюис: моржовый клык ─────
def lewis():
    def seat(s):
        s.p('M22 188L24 100Q24 84 34 82H86Q96 84 96 100L98 188A38 6 0 0 1 22 188Z','k',1.2);s.l('M27 186L29 104M93 186L91 104',1)
        for y in range(110,182,14): s.l(f'M23.5 {y}L29 {y+7}M96.5 {y}L91 {y+7}',.9,'#fff3dc',.5)
    def robe(s): s.p('M32 188C28 160 34 140 34 124C34 104 42 94 50 90H70C78 94 86 104 86 124C86 140 92 160 88 188A28 5 0 0 1 32 188Z','v',1.3)
    s=S('walrus');seat(s);robe(s)
    for d in(-1,1): s.p(f'M{60+d*12} 60C{60+d*24} 66 {60+d*22} 84 {60+d*25} 98C{60+d*20} 104 {60+d*15} 98 {60+d*13} 90Z','v',1);s.l(f'M{60+d*16} 70Q{60+d*19} 84 {60+d*20} 98',.8)
    folds(s,['M44 140Q40 164 42 186','M52 142Q49 166 50 188','M60 144V189','M68 142Q71 166 70 188','M76 140Q80 164 78 186','M50 98Q60 106 70 98'])
    face(s,60,66,15.5,1.95);s.p('M42 56L41 33L48 40L53 29L60 38L67 29L72 40L79 33L78 56Q60 62 42 56Z','v',1.3);s.l('M42.5 50Q60 56 77.5 50',1)
    for x,y in((48,51),(60,53),(72,51)): s.raw(f'<circle cx="{x}" cy="{y-5}" r="1.5" fill="{s.ink}"/>')
    s.p('M18 127L92 122L93 132L18 137Z','v',1.2);s.p('M88 116L94 116L95 138L89 138Z','v',1.1);s.p('M95 123L108 122L108 131L95 131Z','v',1.1);s.c(110,126.5,4.2,'v')
    for x in(38,84): s.p(f'M{x-8} 124Q{x} 116 {x+8} 124V135Q{x} 141 {x-8} 135Z','v',1.1);s.l(f'M{x-3} 122V136M{x+3} 122V136',.8)
    s.l('M36 108Q30 116 32 124M84 108Q90 114 88 120',1.1);s.save('le-k')
    s=S('walrus');seat(s);robe(s);s.p('M40 62C34 80 36 96 40 104C52 112 68 112 80 104C84 96 86 80 80 62Q60 40 40 62Z','v',1.2)
    folds(s,['M46 146Q42 166 44 187','M55 150Q53 168 54 189','M65 150Q67 168 66 189','M74 146Q78 166 76 187','M41 84Q43 96 47 104','M79 84Q77 96 73 104'])
    face(s,60,72,14,0);s.p('M44 60L45 46Q49 42 52 47Q56 41 60 46Q64 41 68 47Q71 42 75 46L76 60Q60 66 44 60Z','v',1.3);s.l('M44.5 55Q60 61 75.5 55',1)
    s.p('M34 142C32 130 40 118 50 114L78 128C82 134 80 142 74 142Z','v',1.2);s.p('M66 130C60 122 58 112 60 100C56 94 60 84 68 80C73 78 78 80 77 85C77 92 74 98 72 102C74 112 76 122 78 130Z','v',1.2);s.l('M66 82L69 91M71 80.5L73 89',.9);s.l('M34 142H74',1);s.p('M70 128Q80 126 84 132Q82 140 74 140Z','v',1);s.save('le-q')
    s=S('walrus');seat(s);robe(s);s.p('M34 128C36 108 44 98 60 98C76 98 84 108 86 128L76 160H44Z','v',1.2);folds(s,['M60 100V158','M50 104Q46 130 50 158','M70 104Q74 130 70 158','M46 168V188','M60 166V189','M74 168V188'])
    face(s,60,70,14.5,0);s.p('M43 60C44 46 52 36 60 27C68 36 76 46 77 60Q60 67 43 60Z','v',1.3);s.l('M43.5 55Q60 62 76.5 55M60 28V58',1.3)
    s.l('M85 184L82 86',5.2);s.l('M85 184L82 86',3,'#efe3cc');s.l('M82 86C80 68 100 64 102 78C102 88 90 90 89 82C89 78 94 76 96 79',5.2);s.l('M82 86C80 68 100 64 102 78C102 88 90 90 89 82C89 78 94 76 96 79',3,'#efe3cc')
    s.p('M75 118Q86 112 92 118V130Q84 136 75 130Z','v',1.1);s.l('M80 116V132M86 115V131',.8);s.p('M38 136V116Q41 112 44 116V126L47 114Q51 111 52 116L51 136Q45 142 38 136Z','v',1.1);s.save('le-b')
    s=S('walrus');s.p('M20 186C22 176 24 160 24 146C16 146 8 142 8 134C8 124 16 112 24 106C28 98 38 96 46 100C62 108 80 104 94 112C104 118 106 136 104 156C104 170 106 180 106 186A44 5 0 0 1 20 186Z','v',1.3)
    s.p('M42 186C42 172 46 160 58 158C70 160 74 172 74 186Z','k',1);s.l('M12 136Q18 138 23 134',1.1);s.raw(f'<circle cx="23" cy="118" r="2.2" fill="{s.ink}"/><circle cx="12" cy="129" r="1.2" fill="{s.ink}"/>')
    for i in range(7): s.l(f'M{30+i*2.6} {101-i*.3}Q{26+i*3} {112+i*3} {30+i*3.2} {122+i*3}',1)
    s.l('M24 146Q34 142 38 130',1.1);s.l('M40 140Q60 150 96 134',1.4);s.p('M52 104C48 84 50 70 56 66H76C84 72 86 88 86 106L82 128H56Z','v',1.2);folds(s,['M76 74Q80 90 78 124','M82 84Q84 100 82 118'])
    s.p('M74 126L84 128L86 164L98 168V174H78Z','v',1.2);face(s,66,54,11.5,1.6);helm(s,66,46,12,26);kite(s,56,80,15,72,1);s.l('M94 30L90 150',4.6);s.l('M94 30L90 150',2.6,'#efe3cc');s.p('M94 14L99 30L89 30Z','v',1.1);s.save('le-n')
    s=S('walrus');s.p('M32 188L36 120C32 104 40 92 50 90H72C82 92 88 104 84 120L90 188A29 5 0 0 1 32 188Z','v',1.3);folds(s,['M42 160L40 187','M52 168L51 189','M72 166L73 189','M81 156L84 187']);face(s,60,70,14.5,0,1);helm(s,60,59,15,32);kite(s,53,82,19,92,1)
    for i in range(5): s.p(f'M{53+i*3.1:.1f} 80.5h2.6v4h-2.6z','#fffdf4',.6)
    s.p('M84 126L80 48L84 40L88 48L89 126Z','v',1.1);s.l('M84 48L86 124',.8);s.p('M76 124H98V130H76Z','v',1);s.p('M78 130Q88 126 94 132V142Q86 148 78 142Z','v',1.1);s.l('M83 129V145M88 129V145',.8);s.p('M83 144H90V152H83Z','v',1);s.save('le-r')
    s=S('walrus');s.p('M38 186V130C38 114 50 104 60 98C70 104 82 114 82 130V186A22 5 0 0 1 38 186Z','v',1.3);s.l('M43 180V132C43 119 52 111 60 106C68 111 77 119 77 132V180Z',1);s.l('M60 118C48 124 48 136 60 142C72 148 72 160 60 168C48 160 48 148 60 142C72 136 72 124 60 118Z',2.2);s.l('M50 174Q60 166 70 174',1.6);s.c(60,130,2.4,'v');s.c(60,155,2.4,'v');s.save('le-p')
# ───── «Шахматы Карла Великого»: слоновая кость, Салерно ─────
def charl():
    def hall(s,arch):
        s.p('M12 188V40H108V188A50 6 0 0 1 12 188Z','v',1.3);s.p('M20 180V66H100V180Z' if not arch else 'M20 180V88C20 48 100 48 100 88V180Z','k',1.2)
        for i in range(8): s.p(f'M{12+i*12.57:.1f} 40V28H{20+i*12.57:.1f}V40Z','v',1)
        s.l('M12 50H108',1)
        for i in range(12): s.raw(f'<circle cx="{17+i*7.8:.1f}" cy="45" r="1.3" fill="{s.ink}"/>')
        for x in(14,98): s.p(f'M{x} 172V78H{x+8}V172Z','g',1);s.p(f'M{x-2} 78V70H{x+10}V78Z','v',1);s.p(f'M{x-2} 180V172H{x+10}V180Z','v',1)
        s.l('M13 183H107',1)
    def curt(s):
        for d in(-1,1): s.p(f'M{60+d*36} 72Q{60+d*12} 76 {60+d*8} 70Q{60+d*14} 104 {60+d*34} 118Q{60+d*30} 140 {60+d*36} 160Z','v',1.1);s.l(f'M{60+d*30} 76Q{60+d*22} 100 {60+d*33} 116M{60+d*20} 76Q{60+d*20} 98 {60+d*33} 114',.9);s.l(f'M{60+d*30} 119H{60+d*36}',2.4)
    s=S('ivory');hall(s,0);curt(s);s.p('M38 176C38 150 42 126 48 118H72C78 126 82 150 82 176Z','v',1.2);folds(s,['M48 140Q46 160 48 175','M56 144V176','M64 144V176','M72 140Q74 160 72 175','M46 134Q60 146 74 134']);face(s,60,100,10.5,1.7);s.p('M48.5 94L48 82H54V86H57.5V80H62.5V86H66V82H72L71.5 94Q60 98 48.5 94Z','v',1.1)
    s.l('M78 172L74 108',3.6);s.l('M78 172L74 108',1.8,'#f4e6c4');s.c(74,106,3.6,'v');s.p('M70 134Q78 130 82 136L80 144Q74 146 70 142Z','v',1);s.p('M40 138Q46 132 52 138V146Q46 150 40 146Z','v',1);s.save('ch-k')
    s=S('ivory');hall(s,1);s.p('M40 178C40 152 44 128 50 120H70C76 128 80 152 80 178Z','v',1.2);folds(s,['M50 142Q48 162 50 177','M57 146V178','M64 146V178','M71 142Q73 162 71 177']);s.p('M46 104C44 118 46 128 50 134H70C74 128 76 118 74 104C74 84 46 84 46 104Z','v',1.1);face(s,60,104,9.8,0);s.p('M49 98L50 88Q55 91 60 86Q65 91 70 88L71 98Q60 101 49 98Z','v',1);s.c(60,146,7,'v');s.l('M53 146H67M60 139Q63 146 60 153',.9);s.p('M44 142Q50 138 54 143L53 150Q47 152 44 149Z','v',1);s.p('M76 142Q70 138 66 143L67 150Q73 152 76 149Z','v',1)
    for d in(-1,1):
        x=60+d*30;s.p(f'M{x-7} 176C{x-7} 156 {x-5} 140 {x-4} 134H{x+4}C{x+5} 140 {x+7} 156 {x+7} 176Z','v',1);s.l(f'M{x} 142V175',.8);s.c(x,126,6,'v');s.l(f'M{x-2.4} 126V127M{x+2.4} 126V127M{x-1.6} 129.5H{x+1.6}',1.2);s.l(f'M{x-6} 124Q{x} 115 {x+6} 124',2)
    s.save('ch-q')
    s=S('ivory');s.p('M18 186C20 174 20 160 20 150C18 136 24 118 38 112C50 106 84 104 96 114C108 124 108 144 106 160C105 172 106 180 106 186H84V166C76 172 58 172 50 166V186Z','v',1.3)
    s.p('M42 110C26 102 8 112 8 130C8 150 14 166 12 180C12 186 20 187 21 181C23 166 22 156 26 148C36 146 46 136 48 124C48 116 46 112 42 110Z','v',1.3);s.p('M34 118C46 110 56 120 54 134C52 146 42 150 36 144C30 136 28 124 34 118Z','v',1.1);s.raw(f'<circle cx="21" cy="124" r="2.2" fill="{s.ink}"/>');s.p('M17 142C22 146 26 152 34 154C30 158 20 156 15 150Z','#fffdf4',1)
    for y in(150,158,166,174): s.l(f'M13.5 {y}h7',.8)
    s.p('M52 112Q74 104 98 114V134Q74 142 52 132Z','v',1.1);s.l('M53 126Q74 134 98 126',1);
    for i in range(6): s.l(f'M{56+i*7.6:.1f} {134+math.sin(i/5*math.pi)*3:.0f}v5',1.2)
    s.p('M42 108C42 92 46 84 52 82H60C66 86 66 98 64 110Z','v',1.1);face(s,55,72,8.5,0);s.p('M46 67Q55 56 64 67Q55 71 46 67Z','v',1.1);s.p('M72 110C72 90 76 78 82 76H90C98 82 98 98 94 112Z','v',1.1);face(s,86,64,9,1.5);helm(s,86,58,9.5,20);s.c(84,96,11,'v');s.c(84,96,3.4,'v');s.l('M84 87V92M84 100V105M75 96H80M88 96H93',1);s.save('ch-b')
    s=S('ivory');s.p('M16 186H104V178H16Z','v',1.2);s.p('M26 178L28 150C20 148 14 150 10 146C6 140 12 130 18 122C22 112 30 104 38 106L42 98L46 108C54 116 62 120 78 118C94 116 102 126 102 140L100 178H90L88 154C76 160 58 160 48 154L44 178Z','v',1.3);s.raw(f'<circle cx="25" cy="122" r="2" fill="{s.ink}"/><circle cx="13" cy="141" r="1.2" fill="{s.ink}"/>');s.l('M12 146Q18 146 22 141',1.1)
    for i in range(6): s.l(f'M{42+i*3} {104+i*3}Q{36+i*2.4} {110+i*4} {40+i*3} {120+i*4}',1)
    s.l('M22 132Q34 132 44 140Q70 152 100 138',1.6);s.l('M102 126Q112 134 108 160',4);s.l('M102 126Q112 134 108 160',2,'#e6cf9c')
    s.p('M50 122C48 100 52 84 58 80H76C84 86 86 104 82 124Z','v',1.2);folds(s,['M58 92Q56 108 58 121','M76 88Q80 104 76 122']);s.p('M66 122H78L80 156H92V162H70Z','v',1.1);face(s,67,68,10.5,1.45);helm(s,67,61,11,24);s.c(56,106,15,'v',1.3);s.c(56,106,11,'v',.8);s.c(56,106,3.6,'v');s.l('M56 96V101M56 111V116M46 106H51M61 106H66',1.1);s.l('M90 52L84 126',3.8);s.l('M90 52L84 126',2,'#f4e6c4');s.p('M91 36L95 52L86 52Z','v',1);s.save('ch-n')
    s=S('ivory');s.p('M10 186H110V178H10Z','v',1.2)
    for dx in(6,0): s.p(f'M{18+dx} 178L{20+dx} 150C{12+dx} 150 {6+dx} 152 {4+dx} 146C{2+dx} 140 {8+dx} 132 {12+dx} 124C{16+dx} 114 {24+dx} 108 {30+dx} 110L{33+dx} 102L{37+dx} 111C{44+dx} 122 {52+dx} 124 {62+dx} 126L{64+dx} 178H{56+dx}L{54+dx} 154Q{42+dx} 158 {34+dx} 154L{30+dx} 178Z','v',1.2)
    s.raw(f'<circle cx="18" cy="124" r="1.9" fill="{s.ink}"/>');s.l('M6 147Q12 147 16 142',1);s.l('M16 134Q30 134 38 142H74',1.5)
    for i in range(5): s.l(f'M{33+i*2.6} {107+i*3}Q{29+i*2} {112+i*4} {32+i*2.6} {120+i*4}',.9)
    s.p('M66 122C80 126 98 122 108 116L104 166H72Z','v',1.3);s.l('M69 130Q88 134 106 126M71 158H104',1);s.p('M74 124C72 106 76 92 82 88H92C100 94 100 110 98 122Z','v',1.2);face(s,87,76,10,1.4);helm(s,87,69,10.5,22);s.l('M76 112Q62 118 52 128',3.4);s.l('M76 112Q62 118 52 128',1.7,'#f4e6c4');s.c(88,166,19,'v',1.5);s.c(88,166,14.5,'k',1);s.l('M88 152V180M74 166H102M78 156L98 176M98 156L78 176',2.4,'#f4e6c4');s.c(88,166,4,'v');s.save('ch-r')
    s=S('ivory');s.p('M38 188V180H82V188Z','v',1.2);s.p('M44 180L46 124H76L78 180Z','v',1.2);s.l('M61 150V180',1);face(s,60,104,12,0);helm(s,60,96,12.5,28);kite(s,58,114,20,66,2);s.p('M82 146L84 92L87 86L90 92L89 146Z','v',1);s.p('M78 144H94V149H78Z','v',1);s.p('M81 149H90V158H81Z','v',1);s.save('ch-p')
# ───── Простые фигуры около 1500 года: по гравюрам 1483 и 1520 годов ─────
def wood():
    def foot(s,r=27,n=3):
        s.disc(8,r).seg(4,r*.8,r*.8);s.disc(6,r*.82)
        if n>2: s.disc(6,r*.64)
        return s
    s=S('pear');foot(s,30).seg(14,12,10,9);s.disc(6,20).seg(16,11,22,14);s.disc(6,36);crenel(s,s.y,33,12,6,2);s.y-=2;s.seg(22,16,8,9);s.disc(5,15).seg(10,6,5);s.disc(4,9).seg(18,6.5,1.2,6.5);s.save('wo-k')
    s=S('pear');foot(s,29).seg(12,12,10,9);s.disc(6,19).seg(14,11,20,13);s.disc(6,33);crenel(s,s.y,30,9,7,2);s.y-=1;s.seg(16,14,7,8);s.disc(4,11);s.seg(12,9,3,11);s.save('wo-q')
    s=S('pear');foot(s,26).seg(12,11,8,8);s.disc(6,17).seg(10,8,10);y=s.y
    s.p(f'M60 {y+4}C36 {y+2} 26 {y-22} 32 {y-52}C36 {y-34} 46 {y-22} 60 {y-22}C74 {y-22} 84 {y-34} 88 {y-52}C94 {y-22} 84 {y+2} 60 {y+4}Z','v',1.3);s.l(f'M33 {y-38}C36 {y-14} 48 {y-6} 60 {y-6}C72 {y-6} 84 {y-14} 87 {y-38}',1);s.save('wo-b')
    s=S('pear');foot(s,26).seg(12,11,8,8);s.disc(6,17).seg(10,8,9);y=s.y
    s.p(f'M58 {y+4}C40 {y+4} 28 {y-6} 24 {y-20}C40 {y-12} 58 {y-16} 68 {y-30}C74 {y-38} 76 {y-48} 74 {y-58}C88 {y-50} 92 {y-32} 86 {y-18}C80 {y-4} 70 {y+4} 58 {y+4}Z','v',1.3);s.l(f'M34 {y-10}C54 {y-4} 78 {y-16} 80 {y-44}',1);s.save('wo-n')
    s=S('pear');foot(s,27).seg(12,11,8,8);s.disc(6,18).seg(10,8,10);y=s.y
    for d in(-1,1): s.p(f'M{60+d*2} {y+2}C{60+d*20} {y-2} {60+d*24} {y-22} {60+d*22} {y-34}C{60+d*20} {y-46} {60+d*38} {y-50} {60+d*42} {y-36}C{60+d*34} {y-40} {60+d*32} {y-34} {60+d*34} {y-28}C{60+d*36} {y-10} {60+d*20} {y+6} {60+d*2} {y+4}Z','v',1.3)
    s.p(f'M50 {y+2}C52 {y-22} 48 {y-40} 60 {y-62}C72 {y-40} 68 {y-22} 70 {y+2}Z','v',1.3);s.l(f'M60 {y-52}V{y-4}',1);s.disc(5,15);s.save('wo-r')
    s=S('pear');s.disc(7,21).seg(4,17,17);s.disc(5,16).seg(16,14,6,8);s.disc(5,12).seg(4,6,6);s.seg(24,7,1,13);s.save('wo-p')
# ───── Селенус: точёные «цветы» ─────
def petals(s,y,r,h,n=5):
    s.e(C,y-h*.72,r*1.02,r*.2,'k',.9)
    for i in range(n):
        t=(i-(n-1)/2)/((n-1)/2);x=C+t*r*.8;w=r*.42*(1-.35*abs(t));s.p(f'M{x-w:.1f} {y-1}C{x-w*1.25+t*3:.1f} {y-h*.6:.1f} {x-w*.7+t*5:.1f} {y-h*.95:.1f} {x+t*6:.1f} {y-h:.1f}C{x+w*.7+t*5:.1f} {y-h*.95:.1f} {x+w*1.25+t*3:.1f} {y-h*.6:.1f} {x+w:.1f} {y-1}Z','v',.9)
    s.e(C,y,r*.92,r*.17,'g',.8)
def selenus():
    def foot(s,r): s.disc(4,r).seg(9,r*.95,r*.3,r*.55);s.disc(3,r*.36);s.seg(16,4.5,4,r*.36);s.disc(3,r*.4);return s
    s=S('bone');foot(s,28);s.seg(7,5,18,8);y=s.y;s.disc(3,20);petals(s,s.y,21,17,5);s.y-=10;s.seg(16,5,4,6);s.seg(6,4,15,6);s.disc(3,16);petals(s,s.y,16,14,5);s.y-=8;s.seg(14,4,3,5);s.seg(5,3,10,4);s.disc(2.6,11);petals(s,s.y,10.5,11,5);s.y-=7;s.seg(7,3,2.2);s.disc(3,5.5);s.seg(16,3.5,.6,4.4);s.save('se-k')
    s=S('bone');foot(s,26);s.seg(7,5,17,8);s.disc(3,19);petals(s,s.y,19,16,5);s.y-=9;s.seg(15,5,4,6);s.seg(5,4,12,5);s.disc(3,13);petals(s,s.y,13,12,5);s.y-=7;s.seg(8,3.5,2.6);s.disc(3,6);s.seg(14,3.6,.6,4.4);s.save('se-q')
    s=S('bone');foot(s,24);s.seg(7,5,15,7);s.disc(3,16);petals(s,s.y,16,14,5);s.y-=8;s.seg(12,4.5,3.4,5);s.disc(3,7);s.seg(15,4.5,.6,6);s.save('se-b')
    s=S('bone');foot(s,24);s.disc(4,11);horse(s,62,s.y+2,30,0);s.save('se-n')
    s=S('bone');foot(s,25);s.seg(5,6,16,8);s.disc(3,18);s.seg(26,15,15);s.l(f'M50 {s.y+8}h7M64 {s.y+14}h6M52 {s.y+20}h6',.9,op=.6);s.disc(3,18);crenel(s,s.y,16,8,4,1);s.y-=2;s.seg(13,8,3,4);s.disc(3,6);s.seg(14,3.4,.6,4);s.save('se-r')
    s=S('bone');s.disc(3.5,19).seg(7,18,6,10);s.disc(2.6,8);s.seg(14,4,3.6,8.5);s.seg(4,3.6,10,5);s.disc(2.6,11);s.seg(7,3.6,2.6);s.disc(2.6,5);s.seg(12,3,.6,4.4);s.save('se-p')
# ───── Режанс: урна, тарелочки, шарик ─────
def regence():
    def urn(s,r,h=30): s.disc(5,r*.8).seg(9,r*.76,r*.76);s.disc(3,r*.8);s.seg(6,r*.7,r*.34,r*.36);s.seg(h,r*.34,r*.98,r*.94);s.disc(4,r);s.seg(3,r*.5,r*.42);return s
    def plate(s,r,h=9): s.seg(h,3.6,3.6);s.disc(4,r);s.seg(4,r*.5,4);return s
    s=S('box');urn(s,25);plate(s,21,4);plate(s,18,7);plate(s,15,7);s.seg(7,4,3.6);s.seg(8,4,12,6);s.disc(2.6,13);crenel(s,s.y,12,7,5,1.5);s.y-=4;s.seg(4,8,3);s.c(60,s.y-3,3.2);s.save('re-k')
    s=S('box');urn(s,24,28);plate(s,20,4);plate(s,16,7);s.seg(8,4,3.6);s.disc(3,9);s.seg(6,4,5);s.ball(8);s.c(60,s.y-1,2.4);s.save('re-q')
    s=S('box');urn(s,21,24);plate(s,17,4);s.seg(7,4,3.6);s.disc(3,12)
    for i in range(9): s.l(f'M{49.5+i*2.6:.1f} {s.y+1:.1f}v3.4',.8)
    s.seg(5,4,4);s.ball(7);s.save('re-b')
    s=S('box');s.disc(5,19).seg(8,18,18);s.disc(3,19).seg(6,16,6,8);s.c(60,s.y-9,12);s.y-=20;s.disc(3,10);horse(s,62,s.y+2,31,0);s.save('re-n')
    s=S('box');s.disc(5,20).seg(8,19,19);s.disc(3,20).seg(4,16,15);s.seg(46,16,12.5);y=s.y
    for i,(x,q) in enumerate(((52,8),(63,14),(50,24),(64,32),(54,40))): s.l(f'M{x} {y+q}h6v4',.9,op=.6)
    s.disc(3.4,17);crenel(s,s.y,15,9,4,1.4);s.y-=1;s.seg(12,9,.8,4);s.save('re-r')
    s=S('box');s.disc(4.5,16).seg(9,15,15);s.disc(3,16).seg(8,6,3.6);s.disc(3,10);s.seg(8,3.6,3.2);s.ball(6.4);s.save('re-p')
# ───── Барликорн: крашеная кость ─────
def barley():
    def foot(s,r): s.disc(5,r).seg(4,r*.86,r*.5);s.disc(3,r*.5);s.seg(18,5,5,11);s.disc(3,10);return s
    def leaf(s,y,r,h,up=1):
        n=7
        for i in range(n):
            t=(i-3)/3;x=C+t*r*.93;w=r*.17*(1.05-.45*abs(t));s.l(f'M{x-w:.1f} {y}Q{x:.1f} {y-up*h*1.9:.1f} {x+w:.1f} {y}',1.2,'#ffc4b0',.8)
    def barrel(s,r,h): s.disc(3,r*.92);y=s.y;s.seg(h,r*.9,r*.9,r*1.02);leaf(s,y-2,r*.9,9);[s.l(f'M{C-r*.98:.1f} {y-h*q:.1f}A{r} {r*K:.1f} 0 0 0 {C+r*.98:.1f} {y-h*q:.1f}',1.8,'#ffc4b0',.65) for q in(.5,.62,.74,.86)];s.disc(3,r*.96);return s
    s=S('red');foot(s,27);s.seg(4,5,16);barrel(s,20,36);s.seg(4,12,6);s.seg(10,5,5,9);s.disc(3,10);s.seg(13,5,13,6);s.disc(2.6,14);crenel(s,s.y,13,6,6,1);s.y-=2;s.seg(9,7,3,3);s.seg(9,3,5.5,2.6);s.seg(7,5.5,.6,6);s.save('ba-k')
    s=S('red');foot(s,26);s.seg(4,5,16);barrel(s,19,32);s.seg(4,12,6);s.seg(8,5,5,8);s.disc(3,9);y=s.y;s.ball(12);[s.l(f'M{C-11.4+abs(q)*1.1:.1f} {y-11+q*3.2:.1f}A12 3 0 0 0 {C+11.4-abs(q)*1.1:.1f} {y-11+q*3.2:.1f}',1.3,'#ffc4b0',.7) for q in(-2,-1,0,1,2)];s.disc(2.5,5);s.c(60,s.y-3,3.2);s.save('ba-q')
    s=S('red');foot(s,22);s.seg(4,5,9);s.disc(3,10);y=s.y;s.seg(30,6,2,14);s.p(f'M60 {y-31}L53 {y-10}L60 {y-14}L67 {y-10}Z','k',1);s.save('ba-b')
    s=S('red');foot(s,22);s.disc(4,12);horse(s,62,s.y+2,30,1);s.save('ba-n')
    s=S('red');s.disc(6,26).seg(4,24,22);y=s.y;s.seg(48,22,18);
    for i,(x,q) in enumerate(((44,8),(60,12),(72,20),(50,24),(66,32),(46,38),(60,42))): s.l(f'M{x} {y-q}h9M{x+4} {y-q}v5',1,'#ffc4b0',.55)
    s.p(f'M54 {y-2}v-12q6 -9 12 0v13z','k',1);s.disc(4,21);crenel(s,s.y,19,9,4,1.5);s.y-=1;s.seg(9,12,11);s.disc(3,13);crenel(s,s.y,11,6,4,1);y=s.y;s.l(f'M60 {y-4}V{y-52}',2.6);s.p(f'M61 {y-52}C72 {y-58} 80 {y-46} 94 {y-52}V{y-34}C82 {y-28} 72 {y-40} 61 {y-34}Z','v',1.1);s.c(60,y-54,2.4);s.save('ba-r')
    s=S('red');s.disc(4,17).seg(3,15,9);s.disc(3,9);s.seg(12,4,4,8.5);s.disc(3,8);y=s.y;s.ball(9.5);[s.l(f'M{C-9+abs(q):.1f} {y-8.6+q*3.4:.1f}A9.5 2.6 0 0 0 {C+9-abs(q):.1f} {y-8.6+q*3.4:.1f}',1.2,'#ffc4b0',.7) for q in(-1,0,1)];s.save('ba-p')
# ───── Стаунтон, 1849 ─────
def staunton():
    def foot(s,r,k=.62): s.disc(7,r).seg(3,r*.9,r*.86);s.seg(13,r*.9,r*k,r*.84);s.disc(3,r*k*1.06);return s
    s=S('ebony');foot(s,30);s.seg(58,17,9,10.5);s.disc(4,17).seg(3,11,11);s.disc(3.4,14).seg(4,9,9);s.disc(3,12);s.seg(20,9,17,11);s.disc(3,17.4);s.seg(7,16,5,13);s.disc(2.4,5.6);y=s.y;s.p(f'M58 {y+1}L57 {y-6}L50 {y-4}V{y-13}L57 {y-11}L55.5 {y-18}H64.5L63 {y-11}L70 {y-13}V{y-4}L63 {y-6}L62 {y+1}Z','v',1);s.save('st-k')
    s=S('ebony');foot(s,28);s.seg(52,16,8.5,10);s.disc(4,16).seg(3,10,10);s.disc(3.4,13).seg(4,8.5,8.5);s.disc(3,11);s.seg(18,8,17,9.5);y=s.y;d=f'M43 {y}'
    for i in range(5): x=43+i*6.8;d+=f'L{x+.4:.1f} {y-9}Q{x+3.4:.1f} {y-2} {x+6.4:.1f} {y-9}'
    s.p(d+f'L77 {y}A17 3 0 0 1 43 {y}Z','g',1);s.y-=4;s.seg(7,12,3,10);s.c(60,s.y-3,4);s.save('st-q')
    s=S('ebony');foot(s,25);s.seg(40,14,7.5,8.5);s.disc(4,14.5).seg(3,9,9);s.disc(3,11).seg(3,7,7);y=s.y;s.seg(30,8,3,15.5);s.l(f'M66 {y-25}L59 {y-11}',3.4,'#000');s.l(f'M67 {y-24}L60 {y-10}',.8,'#b5a89c');s.c(60,s.y-3,3.6);s.save('st-b')
    s=S('ebony');foot(s,26,.78);s.disc(3,19);horse(s,62,s.y+3,41,0);s.save('st-n')
    s=S('ebony');foot(s,27,.68);s.seg(38,18,13.5,14);s.disc(3.6,17);s.seg(7,14,16.5);s.disc(3,18);crenel(s,s.y,17.4,9,4,0);s.save('st-r')
    s=S('ebony');foot(s,21);s.seg(20,12,6.5,7.5);s.disc(3.6,12.5).seg(2,6,6);s.ball(10.5);s.save('st-p')
for f in(shat,charl,lewis,wood,selenus,regence,barley,staunton): f()
SETS=['sh','ch','le','wo','se','re','ba','st']
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    h='<body style="margin:0;background:#F4EFE7">'+''.join('<div style="display:flex">'+''.join(f'<div style="width:170px;height:270px">{open(OUT+k+"-"+p+".svg").read().replace("url(#","url(#"+k+p).replace("id=\"","id=\""+k+p)}</div>' for p in 'kqbnrp')+'</div>' for k in SETS)
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1020,'height':1130});
        g.set_content(h);
        g.screenshot(path='a.png',clip={'x':0,'y':0,'width':1020,'height':1100},full_page=True);g.screenshot(path='b.png',clip={'x':0,'y':1100,'width':1020,'height':1100},full_page=True)
    print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT)))

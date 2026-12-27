import math
# 1. Купол с кессонами
def dome():
    o=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs>',
    '<radialGradient id="l" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3cf"/><stop offset=".14" stop-color="#f3dda2"/><stop offset=".17" stop-color="#c79f55"/><stop offset=".5" stop-color="#7a5a2a"/><stop offset="1" stop-color="#2b2013"/></radialGradient>',
    '<radialGradient id="o" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffaf0"/><stop offset=".75" stop-color="#ffeec0"/><stop offset="1" stop-color="#efcf86"/></radialGradient>',
    '<radialGradient id="h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9b4" stop-opacity=".75"/><stop offset=".5" stop-color="#ffd98a" stop-opacity=".18"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>',
    '<linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#ffdf9b" stop-opacity=".16"/></linearGradient>']
    N=28;a=2*math.pi/N
    R=[(68,96),(102,138),(145,187),(195,243),(252,308),(318,380)]
    def trap(r0,r1,w,off=0):
        p=[(r0,-w/2+off),(r1,-w/2+off),(r1,w/2+off),(r0,w/2+off)]
        P=[(r*math.sin(t),-r*math.cos(t)) for r,t in p]
        return 'M%.1f %.1fL%.1f %.1fA%d %d 0 0 1 %.1f %.1fL%.1f %.1fA%d %d 0 0 0 %.1f %.1fZ'%(*P[0],*P[1],r1,r1,*P[2],*P[3],r0,r0,*P[0])
    for i,(r0,r1) in enumerate(R):
        d=r1-r0
        o.append(f'<g id="c{i}"><path d="{trap(r0,r1,a*.80)}" fill="#1a120a" fill-opacity=".62"/><path d="{trap(r0+d*.17,r1-d*.06,a*.60)}" fill="#c89f58" fill-opacity=".34"/><path d="{trap(r0+d*.33,r1-d*.14,a*.42)}" fill="#0f0a05" fill-opacity=".7"/><path d="{trap(r1-d*.05,r1,a*.80)}" fill="#f4d798" fill-opacity=".55"/></g>')
    o.append('</defs><rect width="500" height="500" fill="#241a0f"/><g transform="translate(250 250)"><circle r="380" fill="url(#l)"/>')
    for i in range(len(R)):
        o.append('<g>'+''.join(f'<use href="#c{i}" transform="rotate({k*360/N:.2f})"/>' for k in range(N))+'</g>')
    for r in (60,64,99,141.5,191,247.5,313): o.append(f'<circle r="{r}" fill="none" stroke="#f1d491" stroke-opacity="{.75 if r<70 else .3}" stroke-width="{2 if r<70 else 1}"/>')
    o.append('<circle r="56" fill="url(#o)"/><circle r="210" fill="url(#h)"/></g><rect width="500" height="500" fill="url(#s)"/></svg>')
    return ''.join(o)
# 2. Храм: фронтон и шесть колонн с каннелюрами
def temple():
    o=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 330"><defs>',
    '<linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#6d4f23"/><stop offset=".3" stop-color="#e6cd96"/><stop offset=".55" stop-color="#c49e59"/><stop offset="1" stop-color="#4f3817"/></linearGradient>',
    '<linearGradient id="t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ecd5a0"/><stop offset="1" stop-color="#a27d40"/></linearGradient>',
    '<linearGradient id="d" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8a6833"/><stop offset="1" stop-color="#553d1b"/></linearGradient>',
    '<radialGradient id="b" cx=".5" cy=".55" r=".45"><stop offset="0" stop-color="#b98c45" stop-opacity=".5"/><stop offset="1" stop-color="#b98c45" stop-opacity="0"/></radialGradient>',
    '<g id="c"><path d="M-18 0h36l-4 9h-28z" fill="url(#t)"/><rect x="-21" y="-7" width="42" height="7" fill="url(#t)"/><path d="M-13.5 11h27l3.5 139h-34z" fill="url(#g)"/>'+''.join(f'<path d="M{-13.5+27*f:.1f} 13L{-17+34*f:.1f} 149" stroke="#3a290f" stroke-opacity=".5" stroke-width="1.6"/>' for f in (.12,.25,.39,.54,.69,.83,.93))+'</g>',
    '</defs><rect width="520" height="330" fill="url(#b)"/>']
    o.append('<path d="M260 26L482 106H38Z" fill="url(#t)"/><path d="M260 45L436 104H84Z" fill="#3b2a13"/>')
    # щит с венком в тимпане
    o.append('<circle cx="260" cy="80" r="17" fill="none" stroke="#e6cd96" stroke-width="3"/><circle cx="260" cy="80" r="8" fill="#c49e59"/>')
    for s in(-1,1): o.append(''.join(f'<path d="M{260+s*(28+k*22)} {96}q{s*9} {-(20-k*3.4):.1f} {s*18} 0z" fill="#c49e59" fill-opacity=".85"/>' for k in range(5)))
    o.append('<rect x="44" y="106" width="432" height="7" fill="#f0dcaa"/><rect x="52" y="113" width="416" height="17" fill="url(#d)"/>')
    for k in range(18): o.append(f'<path d="M{60+k*23.2:.1f} 115v13M{65+k*23.2:.1f} 115v13M{70+k*23.2:.1f} 115v13" stroke="#e6cd96" stroke-width="1.6" stroke-opacity=".9"/>')
    o.append('<rect x="50" y="130" width="420" height="9" fill="url(#t)"/><rect x="66" y="146" width="388" height="152" fill="#120c06" fill-opacity=".75"/>')
    for k in range(6): o.append(f'<use href="#c" x="{85+k*70}" y="146"/>')
    for i,(x,w) in enumerate(((46,428),(34,452),(22,476))): o.append(f'<rect x="{x}" y="{297+i*9}" width="{w}" height="9" fill="{["#d9bd82","#b8935180"[:7],"#8d6b36"][i]}"/><path d="M{x} {297+i*9}h{w}" stroke="#f3e2b6" stroke-opacity=".7"/>')
    o.append('</svg>');return ''.join(o)
# 3. Лавровый венок
def laurel():
    o=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b6830"/><stop offset=".5" stop-color="#d9bb7c"/><stop offset=".5" stop-color="#f0dba6"/><stop offset="1" stop-color="#b48d49"/></linearGradient>',
    '<radialGradient id="b" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b98c45" stop-opacity=".45"/><stop offset="1" stop-color="#b98c45" stop-opacity="0"/></radialGradient>',
    '<path id="f" d="M0 0C-11 -12 -11 -34 0 -52C11 -34 11 -12 0 0Z" fill="url(#a)" stroke="#33240d" stroke-width="1"/></defs><circle cx="160" cy="160" r="160" fill="url(#b)"/><g transform="translate(160 164)">']
    r=106;b=[]
    for s in(-1,1):
        g=[]
        pts=[(r*math.sin(math.radians(t)),-r*math.cos(math.radians(t))) for t in range(176,21,-5)]
        g.append('<path d="M'+'L'.join('%.1f %.1f'%p for p in pts)+'" fill="none" stroke="#a27d40" stroke-width="3.4" stroke-linecap="round"/>')
        for k,t in enumerate(range(168,26,-15)):
            x,y=r*math.sin(math.radians(t)),-r*math.cos(math.radians(t));k1=1-.034*k
            for da in(34,-34): g.append(f'<use href="#f" transform="translate({x:.1f} {y:.1f}) rotate({t-90-da+ -0:.1f}) rotate(0) scale({k1:.2f})"/>')
            if k%2: g.append(f'<circle cx="{(r-13)*math.sin(math.radians(t-6)):.1f}" cy="{-(r-13)*math.cos(math.radians(t-6)):.1f}" r="5" fill="#e6cd96" stroke="#33240d"/>')
        x,y=pts[-1];g.append(f'<use href="#f" transform="translate({x:.1f} {y:.1f}) rotate({22-90-2}) scale(.72)"/>')
        o.append(f'<g transform="scale({s} 1)">'+''.join(g)+'</g>')
    o.append('<path d="M-14 100Q0 112 14 100L30 138L14 132L6 146L0 114L-6 146L-14 132L-30 138Z" fill="#a27d40" stroke="#33240d"/></g></svg>')
    return ''.join(o)
import sys
for n,f in(('ne-dome',dome),('ne-temple',temple),('ne-laurel',laurel)):
    s=f();open(f'{n}.svg','w').write(s);print(n,len(s))

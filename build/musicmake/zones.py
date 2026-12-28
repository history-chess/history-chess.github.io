import struct,sys
d=open('/usr/share/sounds/sf3/MuseScore_General_Full.sf3','rb').read()
def ch(n,s):
    i=d.rfind(n);k=struct.unpack('<I',d[i+4:i+8])[0];b=d[i+8:i+8+k];return [b[j:j+s] for j in range(0,len(b)-s+1,s)]
ph=[(r[:20].split(b'\0')[0].decode('latin1'),)+struct.unpack('<HHH',r[20:26]) for r in ch(b'phdr',38)]
pb=[struct.unpack('<HH',r) for r in ch(b'pbag',4)];pg=[struct.unpack('<HH',r) for r in ch(b'pgen',4)]
ih=[(r[:20].split(b'\0')[0].decode('latin1'),struct.unpack('<H',r[20:22])[0]) for r in ch(b'inst',22)]
ib=[struct.unpack('<HH',r) for r in ch(b'ibag',4)];ig=[struct.unpack('<HH',r) for r in ch(b'igen',4)]
sh=[r[:20].split(b'\0')[0].decode('latin1') for r in ch(b'shdr',46)]
for w in sys.argv[1:]:
    b,p=map(int,w.split(':'))
    for i,h in enumerate(ph[:-1]):
        if h[1]==p and h[2]==b:
            print('##',h[0]);O={}
            for z in range(h[3],ph[i+1][3]):
                G=dict(pg[pb[z][0]:pb[z+1][0]]);
                if 41 not in G:continue
                I=G[41]
                for y in range(ih[I][1],ih[I+1][1]):
                    g=dict(ig[ib[y][0]:ib[y+1][0]])
                    if 53 in g:
                        kr=g.get(43,0x7f00);O.setdefault((kr&255,kr>>8),set()).add(sh[g[53]])
            for k in sorted(O):print(k,sorted(O[k])[:4],end=' ')
            print()

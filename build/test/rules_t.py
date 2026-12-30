# Сверяет ходы и исходы партий с программой Fairy-Stockfish (pip install pyffish). Вход — вывод rules_t.js
import sys,json,collections,re
import pyffish as sf
sf.load_variant_config('''
[oldeurope:shatranj]
doubleStep = true
doubleStepRegionWhite = *2
doubleStepRegionBlack = *7
startFen = rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1
[chat:shatranj]
''')
V={'india':'chat','shatranj':'shatranj','europe':'oldeurope','china':'xiangqi'}
def at(b,q):return re.sub(r'\d',lambda m:'.'*int(m[0]),b.split('/')[8-int(q[1])])['abcdefgh'.index(q[0])]
n=collections.Counter();bad=0
for l in sys.stdin:
    d=json.loads(l);v=V[d['v']];b,t=d['fen'].split(' ');fen=f'{b} {t} - - 0 1';n[d['v']]+=1
    a=sorted(d['mv']);z=sorted(m.replace('q','') if v!='xiangqi' else m for m in sf.legal_moves(v,fen,[]))
    pieces=[ch for ch in b if ch.isalpha()]
    w=[c for c in pieces if c.isupper()];k=[c for c in pieces if c.islower()]
    # двойной шаг пешки в 1283 году разрешён только до первого взятия
    if d['v']=='europe' and len(pieces)<32:z=[m for m in z if not(abs(int(m[1])-int(m[3]))==2 and at(b,m[:2]) in 'Pp')]
    bare=v!='xiangqi' and (len(w)==1 or len(k)==1)
    if a!=z and not(bare and not z):
        bad+=1
        if bad<12:print(d['v'],fen,'только у нас',sorted(set(a)-set(z)),'только у них',sorted(set(z)-set(a)))
    if sf.gives_check(v,fen,[])!=d['chk']:
        bad+=1
        if bad<12:print('шах',d['v'],fen,d['chk'])
    n[d['v']+' '+(d['ver'] or {'k':'-'})['k']]+=1
    if d['ver'] and d['ver']['k'] in('mate','stale') and v in('shatranj','xiangqi') and not bare:
        r=sf.game_result(v,fen,[]);w0=d['ver']['w']*(1 if t=='w' else -1)
        if (r>0)-(r<0)!=(w0>0)-(w0<0):bad+=1;print('исход',d['v'],fen,d['ver'],r)
print(dict(n));print('расхождений',bad)

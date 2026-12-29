# Свои шрифты сайта, урезанные до нужных знаков. Полные файлы лежат в /home/claude/fonts/gf (из github.com/google/fonts, лицензия OFL),
# китайский берётся из npm-пакета @fontsource/noto-serif-sc. Порядок китайских знаков (zh-order.json) — по частоте на страницах, см. test/zhorder.py.
import os,re,glob,json,tempfile
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
from fontTools.varLib import instancer
G='/home/claude/fonts/gf/';N='/home/claude/fonts/node_modules/';W='/home/claude/site/';O=W+'fonts/';TMP=tempfile.mkdtemp()
rd=lambda p:open(p,encoding='utf8').read()
for f in glob.glob(O+'*.woff2'):os.remove(f)
rng=lambda U:','.join(f'U+{a:X}'+(f'-{b:X}' if b>a else '') for a,b in runs(sorted(U)))
def runs(U):
    r=[]
    for u in U:
        if r and u==r[-1][1]+1:r[-1][1]=u
        else:r.append([u,u])
    return r
css='/* EB Garamond, Cormorant Garamond, Tiro Devanagari Hindi, Noto Serif SC, UnifrakturCook — SIL Open Font License 1.1, fonts/OFL.txt */\n'
face=lambda f,w,s,src,ur:f"@font-face{{font-family:'{f}';font-weight:{w};font-style:{s};font-display:swap;src:url(../fonts/{src}) format('woff2');unicode-range:{ur}}}\n"
FE=['kern','liga','ccmp','mark','lnum','tnum']
def make(src,U,out,ax=None,fe=FE,name=None):
    t=TTFont(G+src)
    if ax:t=instancer.instantiateVariableFont(t,ax);t.save(TMP+'/a.ttf');t=TTFont(TMP+'/a.ttf')
    have=set(t.getBestCmap())&U;o=subset.Options();o.layout_features=fe;o.hinting=False;o.name_IDs=[0,1,2,3,4,5,6,13,14];s=subset.Subsetter(o);s.populate(unicodes=U);s.subset(t)
    if name:
        for r in t['name'].names:
            if r.nameID in(1,3,4,6):r.string=name.replace(' ','') if r.nameID==6 else name
    t.flavor='woff2';t.save(O+out);print(out,os.path.getsize(O+out),'знаков',len(have));return have
EB,EI='EBGaramond[wght].ttf','EBGaramond-Italic[wght].ttf';CG,CI='CormorantGaramond[wght].ttf','CormorantGaramond-Italic[wght].ttf';TH='TiroDevanagariHindi-Regular.ttf'
CYR={ord(c) for c in 'абвгдеёжзийклмнопрстуфхцчшщъыьэюяАБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯіїєґІЇЄҐ№\u0301'}
PUN={ord(c) for c in '«»–—…„“”‘’−→←↑↓\u2009\u202f\u2060\u200b€™'}
RU=CYR|PUN|set(range(0x20,0x7f))|{0xa0,0xb0,0xb7,0xd7,0xbd,0xa7}
LA=PUN|set(range(0x20,0x7f))|set(range(0xa0,0x100))|{0x131,0x152,0x153}
# 1. русским страницам один файл с кириллицей, латиницей и знаками, остальным латиница с надстрочными буквами
for k,src,ax,w,st in(('ebg',EB,{'wght':(400,400,700)},'400 700','normal'),('ebgi',EI,{'wght':400},'400','italic'),('cg',CG,{'wght':(600,600,700)},'600 700','normal'),('cgi',CI,{'wght':600},'600','italic')):
    fam='EB Garamond' if k[0]=='e' else 'Cormorant Garamond'
    a=make(src,RU,k+'-ru.woff2',ax);b=make(src,LA,k+'-la.woff2',ax)
    css+=face(fam,w,st,k+'-la.woff2',rng(b))+face(fam,w,st,k+'-ru.woff2',rng(a&CYR))+face(fam+' Ru',w,st,k+'-ru.woff2',rng(a))
# 2. редкие буквы: чешские, польские, литовские, греческие
al={ord(c) for f in glob.glob(W+'lang/*.js')+glob.glob(W+'../app/src/*.js')+[W+'data/hands.js'] for c in rd(f)}
for k,lo,hi in(('ext',0x100,0x24f),('greek',0x370,0x3ff)):
    U={u for u in al if lo<=u<=hi}-LA;css+=face('EB Garamond','400 700','normal',f'ebg-{k}.woff2',rng(make(EB,U,f'ebg-{k}.woff2',{'wght':(400,400,700)})))
# 3. хинди
DV=set(range(0x900,0x980))|{0x200c,0x200d,0x20b9,0x25cc};css+=face('Tiro Devanagari Hindi','400','normal','tiro-hi.woff2',rng(make(TH,DV,'tiro-hi.woff2',fe=['*'])))
# 4. китайский: по 200 и 100 знаков, самые частые вместе; браузер берёт только те части, что видны на странице
def sc(U,w,out):
    parts=[];left=set(U)
    for f in sorted(glob.glob(N+f'@fontsource/noto-serif-sc/files/noto-serif-sc-[0-9]*-{w}-normal.woff2')+glob.glob(N+f'@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-{w}-normal.woff2')):
        t=TTFont(SRC.setdefault(f,f));have=left&set(CM.setdefault(f,set(t.getBestCmap())))
        if not have:continue
        o=subset.Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;o.drop_tables+=['GSUB','GPOS','GDEF','BASE','vhea','vmtx','VORG'];s=subset.Subsetter(o);s.populate(unicodes=have);s.subset(t);t.flavor=None;n=f'{TMP}/p{len(parts)}.ttf';t.save(n);parts.append(n);left-=have
    if not parts:return set()
    m=Merger().merge(parts) if len(parts)>1 else TTFont(parts[0]);m.flavor='woff2';m.save(O+out);return set(U)-left
SRC,CM={},{}
# у кого в телефоне или компьютере уже есть такой же шрифт, тот ничего не загружает
LOC={'400':"local('STSongti-SC-Regular'),local('NotoSerifCJKsc-Regular'),local('Noto Serif CJK SC'),local('NotoSerifSC-Regular'),",'700':"local('STSongti-SC-Bold'),local('NotoSerifCJKsc-Bold'),local('Noto Serif CJK SC Bold'),local('NotoSerifSC-Bold'),"}
used={c for f in glob.glob(W+'lang/*zh.js')+[W+'js/'+x+'.js' for x in('home','banners','help')]+glob.glob(W+'../app/src/*.js')+[W+'index.html'] for c in rd(f) if ord(c)>0x2e7f}
ORD=json.load(open('/home/claude/build/zh-order.json'));zh='';miss=set()
for w in('400','700'):
    o=[c for c in ORD[w] if c in used];o+=sorted(used-set(o));cuts=[o[:200]]+[o[i:i+100] for i in range(200,len(o),100)];n=0
    for i,c in enumerate(cuts):
        U={ord(x) for x in c};h=sc(U,w,f'sc{w[0]}-{i}.woff2');miss|=U-h;zh+=face('Noto Serif SC',w,'normal',f'sc{w[0]}-{i}.woff2',rng(h)).replace('src:','src:'+LOC[w]);n+=os.path.getsize(O+f'sc{w[0]}-{i}.woff2')
    print('китайский',w,'знаков',len(o),'частей',len(cuts),'всего',n,'первая',os.path.getsize(O+f'sc{w[0]}-0.woff2'))
print('нет знаков:',''.join(map(chr,miss)))
open(W+'css/zh.css','w').write(zh)
# 5. названия языков в меню и названия фигур на чужих языках: крошечные файлы вместо целых шрифтов
hands=rd(W+'data/hands.js');MENU='РусскийEnglishDeutschItaliano'
css+=face('Lang Names','400','normal','ln-eu.woff2',rng(make(EB,{ord(c) for c in MENU},'ln-eu.woff2',{'wght':400})))
hi={ord(c) for c in 'हिन्दी'};css+=face('Lang Names','400','normal','ln-hi.woff2',rng(make(TH,hi,'ln-hi.woff2',fe=['*'])))
cj={ord(c) for c in '中文'};sc(cj,'400','ln-zh.woff2');css+=face('Lang Names','400','normal','ln-zh.woff2',rng(cj))
hi={ord(c) for c in hands if 0x900<=ord(c)<0x980};css+=face('World Names','400','normal','wn-hi.woff2',rng(make(TH,hi,'wn-hi.woff2',fe=['*'])))
cj={ord(c) for c in hands if ord(c)>0x2e7f};sc(cj,'400','wn-zh.woff2');css+=face('World Names','400','normal','wn-zh.woff2',rng(cj))
eu={ord(c) for c in hands if c.isalpha() and ord(c)<0x530}|{0x20,0x2d,0x301};css+=face('World Names','400 700','normal','wn-eu.woff2',rng(make(EB,eu,'wn-eu.woff2',{'wght':(400,400,700)})))
# 6. надпись History Chess; урезанный шрифт под другим именем, как требует лицензия
make('UnifrakturCook-Bold.ttf',{ord(c) for c in 'History Chess 404 New Europe News'},'brand.woff2',fe=['kern'],name='HC Brand');css+=face('HC Brand','700','normal','brand.woff2',rng({ord(c) for c in 'History Chess404New Europe News'}))
open(W+'css/fonts.css','w').write(css)
lic=''.join(open(N+p+'/LICENSE').read().split('This Font Software')[0] for p in ('@fontsource/eb-garamond','@fontsource/cormorant-garamond','@fontsource/unifrakturcook','@fontsource/tiro-devanagari-hindi','@fontsource/noto-serif-sc'))
open(O+'OFL.txt','w').write(lic+'\n'+'This Font Software'+open(N+'@fontsource/eb-garamond/LICENSE').read().split('This Font Software',1)[1])

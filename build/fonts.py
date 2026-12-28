# Свои копии шрифтов вместо Google Fonts: только нужные начертания; китайский урезан до знаков, которые есть на сайте.
import os,re,glob,shutil,io
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.merge import Merger
N='/home/claude/fonts/node_modules/';O='/home/claude/site/fonts/'
R={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215','latin-ext':'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F','greek':'U+0370-0377,U+037A-037F,U+0384-03FF','cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}
css='/* EB Garamond, Cormorant Garamond, UnifrakturCook, Tiro Devanagari Hindi, Noto Serif SC — SIL Open Font License 1.1, fonts/OFL.txt */\n'
def face(f,w,s,src,ur):
    global css; css+=f"@font-face{{font-family:\"{f}\";font-weight:{w};font-style:{s};font-display:swap;src:url(../fonts/{src}) format('woff2');unicode-range:{ur}}}\n"
for pk,fam,w,s,out in (
 ('@fontsource-variable/eb-garamond/files/eb-garamond-{}-wght-normal.woff2','EB Garamond','400 800','normal','ebg-{}.woff2'),
 ('@fontsource/eb-garamond/files/eb-garamond-{}-400-italic.woff2','EB Garamond','400','italic','ebg-i-{}.woff2'),
 ('@fontsource/cormorant-garamond/files/cormorant-garamond-{}-600-normal.woff2','Cormorant Garamond','600','normal','cg6-{}.woff2'),
 ('@fontsource/cormorant-garamond/files/cormorant-garamond-{}-700-normal.woff2','Cormorant Garamond','700','normal','cg7-{}.woff2'),
 ('@fontsource/cormorant-garamond/files/cormorant-garamond-{}-600-italic.woff2','Cormorant Garamond','600','italic','cg6i-{}.woff2'),
 ('@fontsource/unifrakturcook/files/unifrakturcook-{}-700-normal.woff2','UnifrakturCook','700','normal','uni-{}.woff2')):
    for sub in ('cyrillic','latin'):
        p=N+pk.format(sub)
        if os.path.exists(p): shutil.copy(p,O+out.format(sub)); face(fam,w,s,out.format(sub),R[sub])
# чешские, польские, литовские и греческие слова в разделе «Одна фигура, разные имена»
for sub in ('latin-ext','greek'):
    t=TTFont(N+f'@fontsource-variable/eb-garamond/files/eb-garamond-{sub}-wght-normal.woff2');o=subset.Options();o.flavor='woff2';u=subset.Subsetter(o);u.populate(unicodes=[ord(c) for c in set(open('/home/claude/site/data/hands.js',encoding='utf8').read()+''.join(open(f,encoding='utf8').read() for f in glob.glob('/home/claude/site/lang/*.js'))) if ord(c)>255]);u.subset(t);t.flavor='woff2';t.save(O+f'ebg-{sub}.woff2');face('EB Garamond','400 800','normal',f'ebg-{sub}.woff2',R[sub])
shutil.copy(N+'@fontsource/tiro-devanagari-hindi/files/tiro-devanagari-hindi-devanagari-400-normal.woff2',O+'tiro-hi.woff2')
face('Tiro Devanagari Hindi','400','normal','tiro-hi.woff2','U+0900-097F,U+0964-0965,U+200C-200D,U+20B9,U+25CC')
rz=lambda *F:set(c for f in F for c in open(f,encoding='utf8').read() if ord(c)>0x2E7F)
L='/home/claude/site/lang/';used=rz(L+'zh.js','/home/claude/site/js/home.js','/home/claude/site/js/banners.js','/home/claude/site/index.html')
# знаки, которые есть только в репликах и ответах помощника, лежат отдельно и грузятся вместе с ними
more=rz(L+'lines-zh.js',L+'help-zh.js',L+'hist-zh.js')-used
print('китайских знаков',len(used),'и',len(more))
def cut(used,w,out,ur):
    parts=[]
    for f in sorted(glob.glob(N+f'@fontsource/noto-serif-sc/files/noto-serif-sc-[0-9]*-{w}-normal.woff2')+glob.glob(N+f'@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-{w}-normal.woff2')):
        t=TTFont(f);have=used&set(map(chr,t.getBestCmap()));have-=set().union(*[p[1] for p in parts]) if parts else set()
        if not have: continue
        o=subset.Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;o.drop_tables+=['GSUB','GPOS','GDEF','BASE','vhea','vmtx','VORG'];s=subset.Subsetter(o);s.populate(unicodes=[ord(c) for c in have]);s.subset(t);t.flavor=None
        n=f'/tmp/nsc-{w}-{len(parts)}.ttf';t.save(n);parts.append((n,have))
    got=set().union(*[p[1] for p in parts]);print(out,'частей',len(parts),'нет знаков',''.join(used-got))
    m=Merger().merge([p[0] for p in parts]) if len(parts)>1 else TTFont(parts[0][0]);m.flavor='woff2';m.save(O+out)
    face('Noto Serif SC',w,'normal',out,ur)
for w in ('400','700'):
    cut(used,w,f'nsc-{w}.woff2','U+2E80-9FFF,U+F900-FAFF,U+FE30-FE4F,U+FF00-FFEF')
    # более поздняя запись с точным списком знаков перекрывает общую
    if more:cut(more,w,f'nsc2-{w}.woff2',','.join(f'U+{ord(c):X}' for c in sorted(more)))
# названия языков в меню: только нужные знаки
import glob as _g
for src,txt,out,ur in ((N+'@fontsource/tiro-devanagari-hindi/files/tiro-devanagari-hindi-devanagari-400-normal.woff2','हिन्दी','ln-hi.woff2','U+0900-097F'),(O+'nsc-400.woff2','中文','ln-zh.woff2','U+4E2D,U+6587')):
    t=TTFont(src);o=subset.Options();o.flavor='woff2';o.layout_features=['*'];u=subset.Subsetter(o);u.populate(text=txt);u.subset(t);t.flavor='woff2';t.save(O+out);face('Lang Names','400','normal',out,ur)
open('/home/claude/site/css/fonts.css','w').write(css)
lic=''.join(open(N+p+'/LICENSE').read().split('This Font Software')[0] for p in ('@fontsource/eb-garamond','@fontsource/cormorant-garamond','@fontsource/unifrakturcook','@fontsource/tiro-devanagari-hindi','@fontsource/noto-serif-sc'))
open(O+'OFL.txt','w').write(lic+'\n'+'This Font Software'+open(N+'@fontsource/eb-garamond/LICENSE').read().split('This Font Software',1)[1])

# Вклеивает тексты блоков «История руками» (build/new6/*.js)
import re,sys
for l in sys.argv[1:] or ('ru','en','de','it','hi','zh'):
    p=f'/home/claude/site/lang/{l}.js';s=open(p,encoding='utf8').read();n=open(f'/home/claude/build/new6/{l}.js',encoding='utf8').read().strip()
    s=re.sub(r"\n//@hands[\s\S]*?//@/hands",'',s).rstrip();assert s.endswith('}'),l
    s=s[:-1].rstrip()+f"\n//@hands\n{{const X={{\n{n}\n}};const L=window.LANG.{l};Object.assign(L.hi.s,X.s);L.hi.nav=X.nav;Object.assign(L.hi.src,X.src);L.hx=X.x}}\n//@/hands\n}}\n"
    open(p,'w',encoding='utf8').write(s)

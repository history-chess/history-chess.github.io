import re
d=open('/home/claude/site/data/campaigns.js').read()
mo={i:int(a)+2*(int(n)-1)+1 for i,a,n in re.findall(r"\{id:'(g-[a-z]+)',cp:1.*?mo:\[(\d+),(\d+)\]",d)}
for l in ['ru','en','de','it','hi','zh']:
    f=f'/home/claude/site/lang/{l}.js';s=open(f).read();n=open(f'/home/claude/build/new8/{l}.js').read().rstrip()
    s=re.sub(r"\n//@camp[\s\S]*?//@/camp",'',s).rstrip();assert s.endswith('}'),l
    s=s[:-1].rstrip()+f"\n//@camp\n{{const X={{\n{n}\n}},L=window.LANG.{l},K={mo};L.cp=X.cp;for(const k in X.gm){{const g=X.gm[k];L.gm[k]=[g[0],g[1],g[2],{{[K[k]]:g[3]}}]}}Object.assign(L.ex,X.ex);L.exg.hist=X.exg;Object.assign(L.du.p,X.du);L.du.l=X.duT[0];L.h5[1]=X.duT[1];L.seo.p.duels[1]=X.duT[2]}}\n//@/camp\n}}\n"
    open(f,'w').write(s)

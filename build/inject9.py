# Тексты движения, правил, музыки и новых партий: new9/{язык}.js -> конец lang/{язык}.js
import re
d=open('/home/claude/site/data/campaigns.js').read()
mo={i:int(a)+2*(int(n)-1)+1 for i,a,n in re.findall(r"\{id:'(g-[a-z0-9]+)',cp:1.*?mo:\[(\d+),(\d+)\]",d)}
for l in ['ru','en','de','it','hi','zh']:
    f=f'/home/claude/site/lang/{l}.js';s=open(f).read();n=open(f'/home/claude/build/new9/{l}.js').read().rstrip()
    s=re.sub(r"\n//@flow[\s\S]*?//@/flow",'',s).rstrip();assert s.endswith('}'),l
    K={k:v for k,v in mo.items() if f"'{k}':[" in n}
    s=s[:-1].rstrip()+f"\n//@flow\n{{const X={{\n{n}\n}},L=window.LANG.{l},K={K};for(const k in X.gm){{const g=X.gm[k];L.gm[k]=[g[0],g[1],g[2],{{[K[k]]:g[3]}}]}}for(const k in X.gn)for(const p in X.gn[k])L.gm[k][3][+p+1]=X.gn[k][p];L.cp.n.golden=X.g.map((x,i)=>x??L.cp.n.golden[i]);L.fl=X.fl;L.mu=X.mu;L.rl=X.rl}}\n//@/flow\n}}\n"
    open(f,'w').write(s);print(l,len(K),len(mo))

const fs=require('fs'),vm=require('vm');const l=process.argv[2];const w={LANG:{}};const c={window:w};vm.createContext(c);
for(const f of fs.readdirSync('/home/claude/site/lang'))if(f.includes(l))vm.runInContext(fs.readFileSync('/home/claude/site/lang/'+f,'utf8'),c);
const T=w.LANG[l];for(const k in T.du.p){const p=T.du.p[k];const a=x=>Array.isArray(x)?x[0]:x;console.log(k,'|',p.n,'|',a(p.hi),'|',a(p.lose),'|',a(p.good))}

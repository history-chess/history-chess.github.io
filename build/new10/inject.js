// Собирает словари из base/: короткие сведения о соперниках остаются в основном файле языка, реплики уходят в lang/lines-*.js, который грузится вместе с партией
const fs=require('fs'),vm=require('vm'),P='/home/claude/site/lang/',H=__dirname,UI=require('./ui.js'),MU=require('./mu.js'),PL=require('./play.json'),PF=require('./pf.js'),UP=require('./up.js'),CB=require('./cab.js'),ON=require('./on.js'),EP=require('./ep.js');const HP=fs.existsSync(H+'/help.js')?require('./help.js'):{};
const q=s=>"'"+s.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n')+"'";
const js=v=>typeof v==='string'?q(v):typeof v==='function'?v.toString():typeof v==='number'?''+v:Array.isArray(v)?'['+v.map(js).join(',')+']':'{'+Object.entries(v).map(([k,x])=>(/^[a-zA-Z_$][\w$]*$/.test(k)?k:q(k))+':'+js(x)).join(',')+'}';
// конец блока, который открывается скобкой в позиции i
const close=(s,i)=>{let d=0,st=null;for(let j=i;j<s.length;j++){const c=s[j];if(st){if(c==='\\')j++;else if(c===st)st=null;continue}if(c==="'"||c==='"'||c==='`'){st=c;continue}if('{[('.includes(c))d++;else if('}])'.includes(c)&&!--d)return j}throw Error('скобка')};
const once=(s,a,b)=>{const n=s.split(a).length-1;if(n!==1)throw Error(n+' раз: '+String(a).slice(0,80));return s.replace(a,()=>b)};
const ls=x=>x==null?[]:Array.isArray(x)?x:[x];
for(const l of ['ru','en','de','it','hi','zh']){
  let s=fs.readFileSync(`${H}/base/${l}.js`,'utf8');const w={LANG:{}};vm.runInNewContext(s,{window:w});const T=w.LANG[l];let V;eval(fs.readFileSync(`${H}/${l}.js`,'utf8'));const u=UI[l],O={},M={};
  // старые личности: прежние строки и новые
  const pair=x=>x.length===2&&/\p{L}/u.test(x[1])&&ls(x).every(y=>typeof y==='string');
  for(const id in T.du.p){const p=T.du.p[id],x=V.X[id];M[id]=Object.fromEntries(['n','y','r','b','l','s','hi'].map(k=>[k,p[k]]));
    const [hi,take,lost,chk,ich,blun,good,qq,win,lose,re,slow,up,down,say]=x,W=Array.isArray(p.win)?[p.win]:[p.win];
    O[id]={hi:[p.hi,hi],take:[...ls(p.take),take],lost:[...ls(p.lost),lost],chk:[...ls(p.chk),chk],ich:[...ls(p.ich),ich],blun:[...ls(p.blun),blun],good:[...ls(p.good),good],q:[...p.q,...qq],win:[...W,win],lose:[...ls(p.lose),lose],draw:ls(p.draw),re,slow,up,down,say}}
  for(const id in V.p){const [n,y,r,b,lv,st,hi,take,lost,chk,ich,blun,good,qq,win,lose,draw,re,slow,up,down,say]=V.p[id];M[id]={n,y,r,b,l:lv,s:st,hi:hi[0]};O[id]={hi,take,lost,chk,ich,blun,good,q:qq,win,lose,draw:[draw],re,slow,up,down,say}}
  fs.writeFileSync(`${P}lines-${l}.js`,`// Реплики соперников. Загружаются, когда начинается партия.\nwindow.LINES=window.LINES||{};LINES.${l}={\n${Object.entries(O).map(([k,v])=>k+':'+js(v)).join(',\n')}\n};\n`);
  // блок p внутри du
  let i=s.indexOf('caesar:{');i=s.lastIndexOf('{',i-1);const e=close(s,i);s=s.slice(0,i)+'{\n'+Object.entries(M).map(([k,v])=>k+':'+js(v)).join(',\n')+'}'+s.slice(e+1);
  const N={};vm.runInNewContext(s,{window:N.w={LANG:{}}});const A=N.w.LANG[l];
  const V2={...V.ph,qt:u.qt,qtf:u.qtf};const seo=V2.seo;delete V2.seo;
  // остальное дописываем после словаря: порядок ключей не важен
  s+=`\n{const T=window.LANG.${l};T.ph=${js(V2)};T.cp.n.phil=${js(V.cp)};T.cp.l=${js(u.cpl)};T.cp.seo[1]=${js(u.seo1(A.cp.seo[1]))};T.h5[1]=${js(u.h5)};T.seo.p.phil=${js(seo)};T.seo.f.ph=${u.f};${u.fl?`T.fl.play=${js(u.fl)};`:''}${HP[l]?`T.hp=${js({...HP[l],say:MU[l].say})};`:''}Object.assign(T.mu,${js(MU[l].mu)});T.seo.p.music=${js(MU[l].seo)};T.seo.play=${js(PL[l])};${PF.block(l,js)}${CB.block(l,js)}Object.assign(T.t,${js(UP[l].t)});T.nv=${js(UP[l].nv)};${ON.block(l,js)}}\n`;
  {let H;eval(fs.readFileSync(`${__dirname}/help/${l}.js`,'utf8'));PF.help(l,H);CB.help(l,H);ON.help(l,H);fs.writeFileSync(`${P}help-${l}.js`,`// Ответы помощника. Загружаются, когда его открывают.\nwindow.HELP=window.HELP||{};HELP.${l}=${js(H)};\n`)}
  if(u.seo1(A.cp.seo[1])===A.cp.seo[1])console.log(l,'описание кампаний не изменилось');
  {const e=EP[l],y={...e.y,romantic:'1834–1860',vienna:'1859–1914'};s+=`\n{const T=window.LANG.${l},n=T.cp.n,y=${js(y)};for(const k in y)n[k][1]=y[k];n.renaissance[2]+=${js((l==='zh'?'':' ')+e.ren)};Object.assign(T.cp.p,${js(e.p)});T.cp.b=${js(e.b)};T.lesUi.gl=${js(e.gl)};Object.assign(T.skin,${js(e.sk)});T.skEra=${js(e.era)};T.mu.btn=${js(e.mbtn)}}\n`}
  s=s.replace(/\b0 A\.D\./g,'0\u00a0A.D.');fs.writeFileSync(`${P}${l}.js`,s);const Z={LANG:{}};vm.runInNewContext(s,{window:Z});const f=x=>(fs.statSync(x).size/1e3).toFixed(0);
  console.log(l,'основной',f(`${H}/base/${l}.js`),'→',f(`${P}${l}.js`),'КБ, реплики',f(`${P}lines-${l}.js`),'КБ, строк',Object.values(O).reduce((n,o)=>n+Object.values(o).reduce((m,x)=>m+(Array.isArray(x)?x.length:1),0),0))}

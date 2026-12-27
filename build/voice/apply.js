// node apply.js ru file.js [voice.js]  – заменяет значения по путям, текст остальных строк не трогает
const {index}=require('./idx'),fs=require('fs'),acorn=require('acorn');
const [,,vf,file]=process.argv;let src=fs.readFileSync(file,'utf8');const lng=vf.match(/([a-z]{2})\.js$/)[1],os=fs.readFileSync('old/'+lng+'.js','utf8'),om=index(os).map;const v=fs.readFileSync(vf,'utf8').replace(/OLD\["([^"]+)"\]/g,(_,p)=>{const n=om.get(p);if(!n)throw Error('нет '+p);return os.slice(n.start,n.end)});
const root=acorn.parse(v,{ecmaVersion:2022}).body[0].expression.right,L=[];
const key=k=>k.type==='Identifier'?k.name:String(k.value);
(function rec(p,n){for(const q of n.properties){const k=(p?p+'.':'')+key(q.key);if(q.value.type==='ObjectExpression')rec(k,q.value);else L.push([k,v.slice(q.value.start,q.value.end)])}})('',root);
const wrap=process.argv[4]||'';const s0=wrap?`window.LANG.xx={${src}\n}`:src,off=wrap?s0.indexOf(src):0;
const {map}=index(s0),E=[],miss=[];
for(const [k,t] of L){const n=map.get(k);if(n){E.push([n.start-off,n.end-off,t]);continue}
  const i=k.lastIndexOf('.'),par=k.slice(0,i),sib=[...map.keys()].find(x=>x.startsWith(par+'.')&&!x.slice(par.length+1).includes('.'));
  if(['mvd.j','mvd.chkj','mvd.chkj2','mvd.matej','mvd.fix'].includes(k)&&sib){const m=map.get(sib),st=s0.lastIndexOf(sib.slice(par.length+1),m.start);E.push([st-off,st-off,k.slice(i+1)+':'+t+',\n'])}else miss.push(k)}
if(miss.length){console.log('НЕТ',miss.join(' '));if(!process.env.SKIP)process.exit(1)}
E.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);for(let i=1;i<E.length;i++)if(E[i][1]>E[i-1][0])throw Error('пересечение '+JSON.stringify([E[i],E[i-1]]));
let same=0;for(const [a,b,t] of E){if(src.slice(a,b)===t)same++;src=src.slice(0,a)+t+src.slice(b)}
fs.writeFileSync(file,src);console.log(file.split('/').pop(),'заменено',E.length-same,'без изменений',same);

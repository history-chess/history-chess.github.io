// Находит в файле языка место каждого значения по пути (du.p.caesar.b) – последнее определение побеждает
const acorn=require('acorn'),fs=require('fs');
function index(src){const ast=acorn.parse(src,{ecmaVersion:2022,sourceType:'script'}),map=new Map();
  const key=k=>k.type==='Identifier'?k.name:String(k.value);
  const put=(path,node)=>{for(const k of [...map.keys()])if(k===path||k.startsWith(path+'.'))map.delete(k);map.set(path,node);dig(path,node)};
  const unwrap=n=>{while(n&&n.type==='CallExpression'&&n.callee.type==='ArrowFunctionExpression'){const b=n.callee.body;if(b.type==='BlockStatement'){const r=b.body.find(x=>x.type==='ReturnStatement');n=r&&r.argument}else n=b}return n};
  function dig(path,node){node=unwrap(node);if(!node)return;
    if(node.type==='ObjectExpression'){for(const p of node.properties){if(p.type==='SpreadElement'){map.set(path+'.…',p);continue}put((path?path+'.':'')+key(p.key),p.value)}}
    else if(node.type==='ArrayExpression')node.elements.forEach((e,i)=>e&&(map.set(path+'.'+i,e),dig(path+'.'+i,e)))}
  const tgt=n=>{if(n.type==='MemberExpression'){const o=tgt(n.object);if(o===null)return null;const k=n.computed?(n.property.type==='Literal'?String(n.property.value):null):n.property.name;if(k===null)return null;if(o==='@win'&&k==='LANG')return '@lang';if(o==='@lang')return '';return o?o+'.'+k:(o===''?k:null)}
    if(n.type==='AssignmentExpression')return tgt(n.left);if(n.type==='LogicalExpression')return tgt(n.left);
    if(n.type==='Identifier')return n.name==='window'?'@win':alias[n.name]!==undefined?alias[n.name]:null;return null};
  const alias={},objs={};const un=[];const val=n=>{if(n&&n.type==='Identifier'&&objs[n.name])return objs[n.name];if(n&&n.type==='MemberExpression'){const o=unwrap(val(n.object));if(o&&o.type==='ObjectExpression'){const k=n.computed?String(n.property.value):n.property.name,p=o.properties.find(q=>q.key&&key(q.key)===k);if(p)return p.value}}return n};
  const obj=(p,n)=>{n=unwrap(val(n));if(!n||n.type!=='ObjectExpression')return un.push([p,n&&n.type]);for(const q of n.properties){if(q.type==='SpreadElement'){un.push([p,'spread']);continue}put((p?p+'.':'')+key(q.key),q.value)}};
  const walk=n=>{if(!n)return;if(Array.isArray(n))return n.forEach(walk);
    switch(n.type){
      case'Program':case'BlockStatement':return walk(n.body);
      case'ExpressionStatement':return ex(n.expression);
      case'VariableDeclaration':return n.declarations.forEach(d=>{if(d.init&&d.id.type==='Identifier'){if(d.init.type==='ObjectExpression'){objs[d.id.name]=d.init;return}const t=tgt(d.init);if(t!==null&&!t.startsWith('@'))alias[d.id.name]=t}});
      default:un.push(['?',n.type,src.slice(n.start,n.start+80)])}};
  const ex=e=>{if(e.type==='SequenceExpression')return e.expressions.forEach(ex);
    if(e.type==='AssignmentExpression'){const t=tgt(e.left);if(t===null)return un.push(['asg',src.slice(e.start,e.start+80)]);if(t==='')return obj('',e.right);return put(t,val(e.right))}
    if(e.type==='CallExpression'&&src.slice(e.callee.start,e.callee.end)==='Object.assign'){let t=tgt(e.arguments[0]);if(t===null){un.push(['oa',src.slice(e.start,e.start+80)]);return}return e.arguments.slice(1).forEach(a=>obj(t,a))}
    un.push(['ex',e.type,src.slice(e.start,e.start+90)])};
  walk(ast.body);return{map,un}}
module.exports={index};
if(require.main===module)for(const l of ['ru','en','de','it','hi','zh']){const s=fs.readFileSync('/home/claude/site/lang/'+l+'.js','utf8'),{map,un}=index(s);console.log(l,map.size,un.length,JSON.stringify(un).slice(0,900));for(const p of ['mvd.pin','co.hang','why.g.kick','du.p.caesar.l','du.p.harsha.l','why.p.italian','odd.k.take.d','cp.x','gm.g-bertrand'])process.stdout.write(p+':'+(map.has(p)?s.slice(map.get(p).start,map.get(p).start+24):'НЕТ')+' | ');console.log()}

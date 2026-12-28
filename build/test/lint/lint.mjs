// Скрипты сайта общаются через общие имена, поэтому линтер читает их одним куском, а место ошибки показывает по исходному файлу
import fs from 'fs';import {execFileSync} from 'child_process';
const S='/home/claude/site/',html=fs.readFileSync(S+'index.html','utf8');const F=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/')&&!f.startsWith('lang/')&&!f.startsWith('data/'));if(!F.includes('js/variants.js'))F.splice(4,0,'js/variants.js');
let n=1,map=[],o='';for(const f of F){const t=fs.readFileSync(S+f,'utf8').replace(/\n?$/,'\n');const k=t.split('\n').length-1;map.push([n,n+k-1,f]);n+=k;o+=t}
fs.writeFileSync('all.js',o);let r;try{r=execFileSync('node_modules/.bin/eslint',['-f','json','all.js'],{maxBuffer:1e8})}catch(e){r=e.stdout}
const L=JSON.parse(r)[0].messages;const by={};for(const m of L){by[m.ruleId]=(by[m.ruleId]||0)+1;if(process.argv[2]&&!new RegExp(process.argv[2]).test(m.ruleId))continue;const q=map.find(x=>x[0]<=m.line&&m.line<=x[1]);console.log(q[2]+':'+(m.line-q[0]+1),m.ruleId,m.message.slice(0,110))}
console.log(by,F.length)

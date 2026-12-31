// Проверяет файлы, которых нет в index.html: они грузятся сами по себе. node lazy.mjs (после lint.mjs, он собирает all.js)
import {ESLint} from 'eslint';import fs from 'fs';
const G=(await import('./eslint.config.mjs')).default[0];
const S='/home/claude/site',A='/home/claude/app/src';const F=process.argv.length>2?process.argv.slice(2):[S+'/js/film.js',S+'/sw.js','/home/claude/build/cloud/worker.js',...fs.readdirSync(A).filter(x=>x.endsWith('.js')).map(x=>A+'/'+x)];
const more={};
const src=fs.readFileSync('all.js','utf8');for(const m of src.matchAll(/^(?:const|let|class|function|async function) (\w+)/gm))more[m[1]]='readonly';for(const m of src.matchAll(/^  (\w+) = /gm))more[m[1]]='readonly';
for(const k of ['$','$$','APP_VERSION','WebSocketPair','DurableObject','Response','Request','caches','clients','skipWaiting','self','process','Buffer','URL','crypto','TextEncoder','TextDecoder','Capacitor','__dirname','console','setTimeout','clearTimeout','fetch','WebSocket','require','module'])more[k]='readonly';
const e=new ESLint({overrideConfigFile:true,overrideConfig:[{...G,files:['**/*.js','**/*.mjs'],languageOptions:{...G.languageOptions,sourceType:'module',globals:{...G.languageOptions.globals,...more}},rules:{...G.rules,'no-redeclare':'off'}}],cwd:'/'});
for(const r of await e.lintFiles(F))for(const m of r.messages)console.log(r.filePath.split('/').slice(-2).join('/')+':'+m.line,m.ruleId,m.message.slice(0,120));
console.log('файлов',F.length)

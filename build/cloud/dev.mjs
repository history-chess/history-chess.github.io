// Локальная копия сервиса для проверок: порт 8787. Нужен пакет miniflare (node dev.mjs путь-к-node_modules)
import {createRequire} from 'module';import fs from 'fs';
const {Miniflare}=createRequire(process.argv[2]+'/x.js')('miniflare'),D=new URL('.',import.meta.url).pathname;
const mf=new Miniflare({port:8787,host:'127.0.0.1',modules:true,scriptPath:D+'worker.js',compatibilityDate:'2026-08-01',d1Databases:{DB:'dev'},ratelimits:{RL:{namespace_id:'7101',simple:{limit:120,period:60}},NEW:{namespace_id:'7102',simple:{limit:20,period:60}}}});
const db=await mf.getD1Database('DB');await db.exec(fs.readFileSync(D+'schema.sql','utf8').trim());await mf.ready;console.log('готово');

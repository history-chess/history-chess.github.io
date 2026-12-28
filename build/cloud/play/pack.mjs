// Собирает сервис партий: rules.js — старинные правила из js/variants.js сайта, dist.js — всё одним сжатым файлом для выкладки.
// Запуск: node pack.mjs папка-с-esbuild [папка-сайта]
import fs from 'fs';
import {createHash} from 'crypto';
import {createRequire} from 'module';
const D = new URL('.', import.meta.url).pathname, S = process.argv[3] || D + '../../../site';
let v = fs.readFileSync(S + '/js/variants.js', 'utf8');
v = v.slice(0, v.indexOf('// Соперник: перебор')); // соперник-компьютер серверу не нужен
if (!/function verdict/.test(v)) throw Error('variants.js изменился');
fs.writeFileSync(D + 'rules.js', '// Собрано командой node pack.mjs, руками не править\n' + v + '\nexport {VPos, verdict};\n');
const {buildSync} = createRequire(process.argv[2] + '/x.js')('esbuild');
buildSync({entryPoints: [D + 'worker.js'], bundle: true, minify: true, charset: 'utf8', format: 'esm', target: 'es2022', external: ['cloudflare:workers'], outfile: D + 'dist.js', legalComments: 'none'});
const t = fs.readFileSync(D + 'dist.js', 'utf8');
console.log('dist.js', t.length, createHash('sha256').update(t).digest('hex'));

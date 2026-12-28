// Локальная копия сервиса партий для проверок: порт 8788. Нужен пакет miniflare (node dev.mjs путь-к-node_modules)
import {createRequire} from 'module';
const {Miniflare} = createRequire(process.argv[2] + '/x.js')('miniflare'), D = new URL('.', import.meta.url).pathname;
// fast: те же правила, но короткие сроки, чтобы проверить часы и ожидание
let src = (await import('fs')).readFileSync(D + 'worker.js', 'utf8');
const fast = process.argv[3] === 'fast', sub = (a, b) => { if (!src.includes(a)) throw Error(a); src = src.replaceAll(a, b); };
if (fast) { sub("'3+2': [180, 2]", "'3+2': [1.2, 0.2]"); sub('45e3', '1500'); sub('12e4', '2500'); sub('6e4', '1200'); sub('75e3', '1500'); }
// dist: тот самый файл, который уходит на сервер
const dist = process.argv[3] === 'dist';
const mf = new Miniflare({port: fast ? 8789 : dist ? 8790 : 8788, host: '127.0.0.1', modules: dist ? [{type: 'ESModule', path: D + 'dist.js', contents: (await import('fs')).readFileSync(D + 'dist.js', 'utf8')}] : [{type: 'ESModule', path: D + 'worker.js', contents: src}, {type: 'ESModule', path: D + 'std.js', contents: (await import('fs')).readFileSync(D + 'std.js', 'utf8')}, {type: 'ESModule', path: D + 'rules.js', contents: (await import('fs')).readFileSync(D + 'rules.js', 'utf8')}], modulesRoot: D, compatibilityDate: '2026-08-01',
  durableObjects: {ROOM: {className: 'Room', useSQLite: true}, LOBBY: {className: 'Lobby', useSQLite: true}},
  ratelimits: {RL: {namespace_id: '7103', simple: {limit: 5000, period: 60}}, NEW: {namespace_id: '7104', simple: {limit: 1000, period: 60}}}});
await mf.ready; console.log('готово');

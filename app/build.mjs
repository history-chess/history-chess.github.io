// Собирает из исходников сайта (../site) папку www для приложения: один скрипт, одни стили, без музыки и без файлов для поисковиков.
import {build, transform} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)),
  SITE = path.join(HERE, '../site'),
  OUT = path.join(HERE, 'www'),
  VER = process.env.APP_VERSION || JSON.parse(fs.readFileSync(path.join(HERE, 'package.json'), 'utf8')).version,
  read = f => fs.readFileSync(path.join(SITE, f), 'utf8'),
  small = async (code, loader) =>
    (await transform(code, {loader, minifyWhitespace: true, minifySyntax: true, charset: 'utf8'})).code;

fs.rmSync(OUT, {recursive: true, force: true});
// music звучит с сайта (MainActivity.java пропускает /music/ в сеть), stockfish-asm.js нужен только старым браузерам
const SKIP = /^(music|index\.html|sw\.js|stats\.js|site\.webmanifest|google\w+\.html|engine\/stockfish-asm\.js)/;
for (const d of ['css', 'data', 'engine', 'fonts', 'img', 'js', 'lang', 'lib', 'snd'])
  fs.cpSync(path.join(SITE, d), path.join(OUT, d), {
    recursive: true,
    filter: s => !SKIP.test(path.relative(SITE, s).replace(/\\/g, '/'))
  });

let page = read('index.html').replace(/<meta name="claude:search".*?>\n?/s, '');
const css = [...page.matchAll(/<link rel="stylesheet" href="([^"]+)">\n?/g)].map(m => m[1]),
  js = [...page.matchAll(/<script src="([^"]+)"><\/script>\n?/g)].map(m => m[1]);
if (css.length < 10 || js.length < 30) throw Error('index.html changed: ' + css.length + ' styles, ' + js.length + ' scripts');

const parts = [];
for (const f of js) if (f !== 'stats.js') parts.push((await small(read(f), 'js')).trim().replace(/;?$/, ';'));
const native = await build({
  entryPoints: [path.join(HERE, 'src/native.js')],
  bundle: true,
  format: 'iife',
  minify: true,
  charset: 'utf8',
  target: 'chrome100',
  write: false,
  define: {APP_VERSION: JSON.stringify(VER)}
});
parts.push(native.outputFiles[0].text);
fs.writeFileSync(path.join(OUT, 'js/bundle.js'), parts.join('\n'));
fs.writeFileSync(
  path.join(OUT, 'css/bundle.css'),
  await small(css.map(read).join('\n') + fs.readFileSync(path.join(HERE, 'src/native.css'), 'utf8'), 'css')
);
// то, что вошло в общие файлы, отдельно не нужно; film.js и variants.js сайт загружает сам
for (const f of [...css, ...js])
  if (!['js/variants.js'].includes(f) && fs.existsSync(path.join(OUT, f))) fs.rmSync(path.join(OUT, f));

page = page
  .replace(/<link rel="stylesheet"[^>]*>\n?/g, '')
  .replace(/<script src=[^>]*><\/script>\n?/g, '')
  .replace('initial-scale=1"', 'initial-scale=1,minimum-scale=1"')
  .replace(
    '</head>',
    '<link rel="icon" href="data:,">\n<link rel="stylesheet" href="css/bundle.css">\n<script>window.APP="android";window.SITE="https://history-chess.github.io"</script>\n</head>'
  )
  .replace('</body>', '<script src="js/bundle.js"></script>\n</body>');
if (!page.includes('js/bundle.js') || !page.includes('minimum-scale=1')) throw Error('page template');
fs.writeFileSync(path.join(OUT, 'index.html'), page);

let n = 0,
  size = 0;
for (const f of fs.readdirSync(OUT, {recursive: true})) {
  const s = fs.statSync(path.join(OUT, f));
  if (s.isFile()) (n++, (size += s.size));
}
console.log(`www: ${n} files, ${(size / 1e6).toFixed(1)} MB, version ${VER}`);

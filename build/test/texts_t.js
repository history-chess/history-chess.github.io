// Тексты на шести языках: двойные пробелы, лишние пробелы, повторы слов, смешение алфавитов, незаполненные места. node texts_t.js
const fs = require('fs'), vm = require('vm'), D = __dirname + '/../../site/lang/', W = {};
W.window = W; vm.createContext(W);
for (const f of fs.readdirSync(D)) vm.runInContext(fs.readFileSync(D + f, 'utf8'), W);
const R = {}, add = (k, p, s) => (R[k] = R[k] || []).push(p + ': ' + s.slice(0, 110));
function look(t, p, l) {
  const s = t.replace(/<[^>]+>/g, '').replace(/data:\S+/g, '');
  if (/ {2,}/.test(s.trim())) add('двойной пробел', p, s);
  if (/[^\d\s½.…] [,.;:!?](\s|$)/.test(s)) add('пробел перед знаком', p, s);
  if (l !== 'de') { const m = s.match(/(^|[\s«(])([\p{L}]{2,}) \2(?=[\s,.!?;:»)]|$)/iu); m && add('повтор слова', p, m[0] + ' | ' + s); }
  if (/(^|[^.])\.\.([^.]|$)|,,|;;|,\.|\?\.|!\./.test(s)) add('двойной знак', p, s);
  if (/undefined|\bNaN\b|\[object|\bnull\b/.test(s)) add('мусор', p, s);
  if (l !== 'ru' && /[а-яё]/i.test(s) && !/Русский/.test(s)) add('кириллица не в ru', p, s);
  if (l === 'ru') { const m = s.replace(/[КЛСФП]?[a-hx]+[1-8]?/g, '').match(/[a-z]*([а-яё][a-z]|[a-z][а-яё])[а-яёa-z]*/i); m && add('смешанный алфавит', p, m[0] + ' | ' + s); }
  if (l === 'zh' && /[\u4e00-\u9fff][,;!?]/.test(s)) add('западный знак в zh', p, s);
  if (l !== 'zh' && /[，。；！？、]/.test(s)) add('китайский знак не в zh', p, s);
  if (l !== 'hi' && l !== 'zh' && /[a-zа-яё]\.[A-ZА-ЯЁ][a-zа-яё]/.test(s)) add('нет пробела после точки', p, s);
  if (l === 'hi' && /।[^\s।»”")\]’'<]/.test(s)) add('нет пробела после данды', p, s);
}
let n = 0;
(function walk(v, p, l) {
  if (typeof v === 'string') { n++; look(v, p, l); return; }
  if (v && typeof v === 'object') for (const k in v) walk(v[k], p + '.' + k, l || (/^(ru|en|de|it|hi|zh)$/.test(k) ? k : l));
})(Object.fromEntries(Object.keys(W).filter(k => /^[A-Z]+$/.test(k)).map(k => [k, W[k]])), '', '');
console.log('строк', n, Object.keys(W).filter(k => /^[A-Z]+$/.test(k)).join(' '));
for (const k in R) console.log('##', k, R[k].length, '\n  ', R[k].slice(0, +process.argv[2] || 12).join('\n   '));

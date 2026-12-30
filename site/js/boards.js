// Наборы по группам и по три доски к каждому. l — светлые поля, d — тёмные, t — фактура, h — подсветка последнего хода; null — доска сайта из css.
const SET_GROUPS = [
  ['classic', 'sky', 'rose', 'candy'],
  [
    'egypt',
    'greece',
    'arena',
    'china',
    'india',
    'baghdad',
    'medieval',
    'castile',
    'renaissance',
    'rococo',
    'empire',
    'romantic',
    'vienna',
    'golden',
    'coldwar',
    'digital'
  ],
  ['orbit', 'alchemy', 'forge']
];
// фактуры лежат в img/tx: серое поле, которое накладывается на цвет клеток (hard-light); -s — для маленьких досок
// IMGV — номер версии рисунков, его ставит сборка сайта (build.py): с ним браузер не переспрашивает о них сервер
const IMGV = '';
const TEX = (t, s) => `url('/img/tx/${t}${s ? '-s' : ''}.webp${IMGV}')`;
const TEAL = 'rgba(52,128,142,.42)',
  GOLD = 'rgba(222,176,52,.5)';
const BOARDS = {
  classic: [null, {l: '#EEE8D8', d: '#7F9A76', t: 'satin'}, {l: '#E6C79A', d: '#9C6439', t: 'wood'}],
  sky: [
    {l: '#F1F6FA', d: '#93B9D8', t: 'satin', h: GOLD},
    {l: '#ECEFF3', d: '#8496AE', t: 'marble', h: GOLD},
    {l: '#F5EEDF', d: '#A8C2D2', t: 'satin', h: GOLD}
  ],
  rose: [
    {l: '#FBF0F3', d: '#D9A0B4', t: 'satin', h: GOLD},
    {l: '#F7EDE6', d: '#C79298', t: 'marble', h: GOLD},
    {l: '#F2EAF0', d: '#B58FB0', t: 'satin', h: GOLD}
  ],
  candy: [
    {l: '#FBF3F7', d: '#BBA8DA', t: 'satin', h: GOLD},
    {l: '#EFF6FB', d: '#E7ABC2', t: 'satin', h: GOLD},
    {l: '#F8F3E8', d: '#A9C0D8', t: 'satin', h: GOLD}
  ],
  egypt: [
    {l: '#F3E4BC', d: '#CBA05A', t: 'papyrus', h: TEAL},
    {l: '#EDDDB8', d: '#7DA3A6', t: 'sand', h: GOLD},
    {l: '#F0E0C0', d: '#BC835F', t: 'sand', h: TEAL}
  ],
  greece: [
    {l: '#F6F3EC', d: '#8DA8C0', t: 'marble', h: GOLD},
    {l: '#F0D3B1', d: '#BA6E45', t: 'clay', h: TEAL},
    {l: '#F1EDDF', d: '#A6A27C', t: 'marble', h: GOLD}
  ],
  arena: [
    {l: '#F2E9DA', d: '#B87C6E', t: 'mosaic', h: GOLD},
    {l: '#EFE3CC', d: '#B0936F', t: 'sand', h: TEAL},
    {l: '#EDE8DF', d: '#96918C', t: 'marble', h: GOLD}
  ],
  india: [
    {l: '#F8E8CB', d: '#D9985F', t: 'jali', h: TEAL},
    {l: '#F4EBDD', d: '#CB8896', t: 'jali', h: GOLD},
    {l: '#EFEAD4', d: '#76A698', t: 'jali', h: GOLD}
  ],
  china: [
    {l: '#F6E9D1', d: '#C4735C', t: 'lattice', h: GOLD},
    {l: '#EAF0DF', d: '#84AC93', t: 'jade', h: GOLD},
    {l: '#F1E6CF', d: '#AD9263', t: 'silk', h: TEAL}
  ],
  medieval: [
    {l: '#EAE5D8', d: '#9A8F81', t: 'stone', h: GOLD},
    {l: '#E8D3AA', d: '#94714A', t: 'wood', h: GOLD},
    {l: '#EEEADF', d: '#869CB4', t: 'stone', h: GOLD}
  ],
  baghdad: [
    {l: '#EFE6D2', d: '#6FACA9', t: 'girih', h: GOLD},
    {l: '#EDE8DA', d: '#849DC4', t: 'girih', h: GOLD},
    {l: '#F2E6CC', d: '#CBA56E', t: 'girih', h: TEAL}
  ],
  castile: [
    {l: '#F1E6CF', d: '#C98A6E', t: 'azulejo', h: GOLD},
    {l: '#EEE8D8', d: '#8AA6C4', t: 'azulejo', h: GOLD},
    {l: '#F1E8CE', d: '#BCAA68', t: 'azulejo', h: TEAL}
  ],
  renaissance: [
    {l: '#EFDCB4', d: '#B98558', t: 'intarsia', h: TEAL},
    {l: '#EFE5CB', d: '#93A578', t: 'intarsia', h: GOLD},
    {l: '#F0E0C6', d: '#BC7A6C', t: 'intarsia', h: GOLD}
  ],
  rococo: [
    {l: '#F3EEE2', d: '#A2BACB', t: 'rocaille', h: GOLD},
    {l: '#F6ECE4', d: '#D09DA0', t: 'rocaille', h: GOLD},
    {l: '#F0EDDD', d: '#A3B796', t: 'rocaille', h: GOLD}
  ],
  empire: [
    {l: '#EFE0BC', d: '#BF9C6C', t: 'parquet', h: TEAL},
    {l: '#EEE9DC', d: '#90A6BF', t: 'parquet', h: GOLD},
    {l: '#EEE7D2', d: '#93AA8F', t: 'parquet', h: GOLD}
  ],
  romantic: [
    {l: '#EFE4D2', d: '#B48F96', t: 'damask', h: GOLD},
    {l: '#EEE7D3', d: '#92A790', t: 'damask', h: GOLD},
    {l: '#ECE8DE', d: '#8FA1BC', t: 'damask', h: GOLD}
  ],
  vienna: [
    {l: '#F3EDDD', d: '#A6B399', t: 'secession', h: GOLD},
    {l: '#F1E6D2', d: '#B59373', t: 'secession', h: TEAL},
    {l: '#F0EEE8', d: '#A6A5A1', t: 'secession', h: GOLD}
  ],
  golden: [
    {l: '#EFE3C6', d: '#84AFA6', t: 'deco', h: GOLD},
    {l: '#F0E4C8', d: '#C4A566', t: 'deco', h: TEAL},
    {l: '#EDE4DA', d: '#AE92A2', t: 'deco', h: GOLD}
  ],
  coldwar: [
    {l: '#EDE7D8', d: '#97B6C4', t: 'atomic', h: GOLD},
    {l: '#F0E6CE', d: '#D3A06A', t: 'atomic', h: TEAL},
    {l: '#EEE9D6', d: '#A3B48E', t: 'atomic', h: GOLD}
  ],
  digital: [
    {l: '#DDE7DA', d: '#82AF96', t: 'circuit', h: GOLD},
    {l: '#DFE4EC', d: '#8A9BBA', t: 'circuit', h: GOLD},
    {l: '#EAE4DA', d: '#AEA191', t: 'circuit', h: TEAL}
  ],
  orbit: [
    {l: '#DCE1EC', d: '#7E8DAA', t: 'stars', h: GOLD},
    {l: '#EADFD6', d: '#AF8069', t: 'stars', h: GOLD},
    {l: '#DEE8E8', d: '#6D989D', t: 'stars', h: GOLD}
  ],
  alchemy: [
    {l: '#F2E9D2', d: '#A391BB', t: 'paper', h: GOLD},
    {l: '#F0E5C6', d: '#97A36C', t: 'paper', h: GOLD},
    {l: '#F1E4D2', d: '#BC8E60', t: 'paper', h: TEAL}
  ],
  forge: [
    {l: '#DEDAD2', d: '#8C8785', t: 'stone', h: GOLD},
    {l: '#E7D6C3', d: '#AD7355', t: 'stone', h: GOLD},
    {l: '#DFE3E6', d: '#7B909F', t: 'stone', h: GOLD}
  ]
};

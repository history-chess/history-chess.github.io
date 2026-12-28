// Наборы по группам и по три доски к каждому. l — светлые поля, d — тёмные, t — фактура, h — подсветка последнего хода.
const SET_GROUPS = [
  ['classic', 'sky', 'rose', 'candy'],
  ['egypt', 'greece', 'arena', 'india', 'china', 'medieval'],
  ['orbit', 'alchemy', 'forge']
];
const svgTile = (w, h, b) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${b}</svg>`).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}")`;
const vein = (d, o, w = 1, c = '#3a2410') =>
  `<path d='${d}' fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='${w}'/>`;
const TEX = {
  wood: 'repeating-linear-gradient(91deg,rgba(70,35,5,.075) 0 1px,transparent 1px 7px,rgba(70,35,5,.05) 7px 9px,transparent 9px 17px)',
  marble:
    svgTile(
      320,
      320,
      vein(
        'M-10 60C60 40 90 110 160 90S260 20 330 70M-10 210c50-30 110 30 170 0s100-60 170-20M70-10c-20 80 40 120 10 190s-40 90-20 150M230-10c20 60-30 110 0 170s30 100 0 170',
        0.13,
        1.6,
        '#4a4a55'
      ) + vein('M20 130c60-10 100 40 150 20M200 260c40-20 80 0 130-20', 0.09, 1, '#4a4a55')
    ) + ' 0 0/80% 80%',
  papyrus:
    'repeating-linear-gradient(0deg,rgba(110,75,20,.09) 0 1px,transparent 1px 5px),repeating-linear-gradient(90deg,rgba(110,75,20,.07) 0 1px,transparent 1px 9px)',
  sand: svgTile(
    60,
    60,
    [
      [6, 9],
      [21, 4],
      [38, 14],
      [52, 7],
      [12, 27],
      [29, 33],
      [47, 26],
      [57, 41],
      [8, 47],
      [24, 54],
      [40, 49]
    ]
      .map(([x, y], i) => `<circle cx='${x}' cy='${y}' r='${i % 3 ? 0.8 : 1.3}' fill='#5a3a12' fill-opacity='.17'/>`)
      .join('')
  ),
  clay: 'repeating-linear-gradient(0deg,rgba(70,20,0,.06) 0 1px,transparent 1px 6px),radial-gradient(circle at 30% 20%,rgba(255,235,205,.16),transparent 55%)',
  mosaic:
    'linear-gradient(rgba(70,40,20,.16) 1px,transparent 1px) 0 0/2.5% 2.5%,linear-gradient(90deg,rgba(70,40,20,.16) 1px,transparent 1px) 0 0/2.5% 2.5%',
  jali:
    svgTile(
      60,
      60,
      vein('M30 3L38 22 57 30 38 38 30 57 22 38 3 30 22 22zM0 0l22 22M60 0L38 22M0 60l22-22M60 60L38 38', 0.17, 1.2) +
        `<circle cx='30' cy='30' r='5' fill='none' stroke='#3a2410' stroke-opacity='.17'/>`
    ) + ' 0 0/12.5% 12.5%',
  lattice:
    svgTile(
      60,
      60,
      vein(
        'M10 10h40v40H10zM20 20h20v20H20zM30 0v20M30 40v20M0 30h20M40 30h20M10 0v10M50 0v10M10 50v10M50 50v10M0 10h10M50 10h10M0 50h10M50 50h10',
        0.15,
        1.3
      )
    ) + ' 0 0/12.5% 12.5%',
  silk:
    svgTile(
      60,
      30,
      vein(
        'M0 30a30 30 0 0 1 60 0M10 30a20 20 0 0 1 40 0M20 30a10 10 0 0 1 20 0M-30 15a30 30 0 0 1 60 0M30 15a30 30 0 0 1 60 0',
        0.13,
        1.1
      )
    ) + ' 0 0/12.5% 6.25%',
  jade: 'radial-gradient(circle at 22% 30%,rgba(255,255,255,.2),transparent 32%),radial-gradient(circle at 74% 66%,rgba(255,255,255,.16),transparent 36%),radial-gradient(circle at 60% 14%,rgba(20,70,50,.12),transparent 30%)',
  stone: svgTile(
    120,
    120,
    vein('M12 18l8 3M60 8l5 6M97 30l-7 4M30 70l9-2M75 60l3 8M104 92l-8 2M18 104l6 5M58 100l8-3', 0.2, 1.3, '#20242c') +
      [
        [40, 36],
        [84, 16],
        [110, 60],
        [8, 60],
        [66, 84],
        [46, 112]
      ]
        .map(([x, y]) => `<circle cx='${x}' cy='${y}' r='1.200' fill='#20242c' fill-opacity='.18'/>`)
        .join('')
  ),
  stars:
    svgTile(
      200,
      200,
      [
        [18, 30, 1.4],
        [60, 12, 0.9],
        [96, 48, 1.8],
        [150, 22, 1],
        [182, 70, 1.3],
        [34, 96, 1],
        [78, 120, 1.3],
        [128, 104, 0.9],
        [168, 140, 1.9],
        [20, 162, 1.5],
        [104, 178, 1],
        [60, 186, 0.9],
        [190, 188, 1.2]
      ]
        .map(([x, y, r]) => `<circle cx='${x}' cy='${y}' r='${r}' fill='#fff' fill-opacity='.75'/>`)
        .join('') + vein('M96 42v12M90 48h12M168 133v14M161 140h14', 0.6, 0.8, '#ffffff')
    ) + ' 0 0/50% 50%',
  paper:
    svgTile(
      400,
      400,
      `<g fill='none' stroke='#3a2410' stroke-opacity='.13' stroke-width='2'><circle cx='200' cy='200' r='186'/><circle cx='200' cy='200' r='150'/><path d='M200 50L330 275H70z'/><path d='M94 94h212v212H94z'/><circle cx='200' cy='200' r='75'/></g>`
    ) + ' 0 0/100% 100%'
};
const TEAL = 'rgba(52,128,142,.42)',
  GOLD = 'rgba(222,176,52,.5)';
const BOARDS = {
  classic: [null, {l: '#EEE8D8', d: '#7F9A76'}, {l: '#E6C79A', d: '#9C6439', t: 'wood'}],
  sky: [
    {l: '#F1F6FA', d: '#93B9D8', h: GOLD},
    {l: '#ECEFF3', d: '#8496AE', t: 'marble', h: GOLD},
    {l: '#F5EEDF', d: '#A8C2D2', h: GOLD}
  ],
  rose: [
    {l: '#FBF0F3', d: '#D9A0B4', h: GOLD},
    {l: '#F7EDE6', d: '#C79298', t: 'marble', h: GOLD},
    {l: '#F2EAF0', d: '#B58FB0', h: GOLD}
  ],
  candy: [
    {l: '#FBF3F7', d: '#BBA8DA', h: GOLD},
    {l: '#EFF6FB', d: '#E7ABC2', h: GOLD},
    {l: '#F8F3E8', d: '#A9C0D8', h: GOLD}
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

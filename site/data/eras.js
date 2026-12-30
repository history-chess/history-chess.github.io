// Уроки с нуля, эпохи, исторические партии. Тексты лежат в lang/*.js (les, era, gm).
// Шаг урока: k — задание, f — позиция, s — поля со звёздами, v — правила (по умолчанию chess), ok — годные ходы.
// star — собрать звёзды, take — взять все чёрные фигуры; остальное — один ход: check, mate, esc, block, capt, castleK, castleQ, castle, ep, promo, best.
window.LESSONS=[
{id:'l-rook',steps:[{k:'star',f:'8/8/8/8/8/8/8/R7 w',s:'a6 f6'},{k:'star',f:'8/8/8/8/3R4/8/8/8 w',s:'d8 h8 h2'},{k:'take',f:'8/1p4p1/8/8/8/8/1p4R1/8 w'}]},
{id:'l-bishop',steps:[{k:'star',f:'8/8/8/8/8/8/8/2B5 w',s:'g5 d8'},{k:'star',f:'8/8/8/8/8/8/8/2B2B2 w',s:'a3 b5 e8'},{k:'take',f:'4p3/8/2p5/7p/8/8/6B1/8 w'}]},
{id:'l-queen',steps:[{k:'star',f:'8/8/8/8/8/8/8/3Q4 w',s:'d7 a4 h4'},{k:'star',f:'8/8/8/8/4Q3/8/8/8 w',s:'b7 b2 g7'},{k:'take',f:'4p3/8/8/1p6/8/4Q3/1p5p/8 w'}]},
{id:'l-knight',steps:[{k:'star',f:'8/8/8/8/8/8/8/1N6 w',s:'c3 d5'},{k:'star',f:'8/8/8/8/8/8/PPPPPPPP/6N1 w',s:'f3 g5 h7'},{k:'take',f:'8/8/3p4/5p2/3N4/1p6/8/8 w'}]},
{id:'l-king',steps:[{k:'star',f:'8/8/8/8/8/8/8/4K3 w',s:'f2 f3 e4'},{k:'star',f:'3r4/8/8/8/8/8/8/2K5 w',s:'c3'},{k:'take',f:'8/8/8/3p4/4K3/5p2/8/8 w'}]},
{id:'l-pawn',steps:[{k:'star',f:'8/8/8/8/8/8/4P3/8 w',s:'e4 e5'},{k:'take',f:'8/8/8/4p3/3p4/4p3/3P4/8 w'},{k:'promo',f:'8/3P2k1/8/8/8/8/1K6/8 w - - 0 1'}]},
{id:'l-check',steps:[{k:'check',f:'4k3/pp3ppp/8/8/8/8/PP3PPP/3R2K1 w - - 0 1'},{k:'esc',f:'4r1k1/5ppp/8/8/8/8/3P1P1P/4K3 w - - 0 1'},{k:'block',f:'4r1k1/5ppp/8/8/8/8/3P1PPP/3QKB1R w - - 0 1'},{k:'capt',f:'6k1/5ppp/8/8/1b6/2P5/5PPP/4K3 w - - 0 1'}]},
{id:'l-mate',steps:[{k:'mate',f:'6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1'},{k:'mate',f:'7k/R7/8/8/8/8/8/1R4K1 w - - 0 1'},{k:'mate',f:'k7/8/1K6/8/8/8/8/6Q1 w - - 0 1'},{k:'mate',f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4'}]},
{id:'l-castle',steps:[{k:'castleK',f:'rnbqk2r/pppp1ppp/5n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4'},{k:'castleQ',f:'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 8'},{k:'castle',f:'r3k3/ppp2pp1/8/2b5/8/2N5/PPP3PP/R3K2R w KQq - 0 1'}]},
{id:'l-ep',steps:[{k:'ep',f:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',last:'d7 d5'},{k:'ep',f:'4k3/8/8/pP3p2/8/8/8/4K3 w - a6 0 1',last:'a7 a5'}]},
{id:'l-value',steps:[{k:'best',f:'6k1/5ppp/8/1q3n2/8/3B4/5PPP/6K1 w - - 0 1',ok:'d3b5'},{k:'best',f:'3r2k1/2p2ppp/3p4/8/8/6p1/5PPP/3R2K1 w - - 0 1',ok:'h2g3 f2g3'},{k:'best',f:'2r3k1/5ppp/1n6/8/3N4/2P1n3/5PPP/4R1K1 w - - 0 1',ok:'e1e3 f2e3'}]},
{id:'l-start',steps:[{k:'cen',f:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',ok:'e2e4 d2d4'},{k:'dev',f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',ok:'g1f3 b1c3 f1c4 f1b5'},{k:'castleK',f:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 5'}]}
];
// Эпохи: набор фигур, правила для игры, урок, старинные задачи и битвы (pz), партии (gm), дебюты с этими корнями.
// dr у партии: играется фигурами эпохи. Партии нового времени идут обычными фигурами: слон-бегун в облике индийского слона сбивает с толку
window.ERAS=[
{id:'india',set:'india',les:'l-india',play:'old-india',pz:['cl-ind1','cl-ind3','cl-ind2','old-narmada'],gm:['g-mohesh','g-anand'],op:['op-kid','op-nimzo','op-grunfeld']},
{id:'china',set:'china',les:'l-china',play:'old-china',pz:['cl-chi1','cl-chi2','cl-chi3'],gm:['g-liu','g-ding'],op:[]},
{id:'europe',set:'medieval',les:'l-europe',play:'old-europe',pz:['cl-eur1','cl-eur2','cl-alf64'],gm:['g-amor','g-greco','g-immortal','g-opera'],op:['op-italian','op-ruy']}
];
window.ERA_LESSONS=[
{id:'l-india',era:'india',steps:[{k:'star',v:'india',f:'8/8/8/8/8/8/8/3Q4 w',s:'e2 d3 e4'},{k:'star',v:'india',f:'8/8/8/8/8/8/8/2B5 w',s:'e3 g5 e7'},{k:'star',v:'india',f:'8/8/8/8/8/3PPP2/4B3/8 w',s:'c4 a6'},{k:'take',v:'india',f:'8/8/8/1p6/8/3p4/2p5/3Q1B2 w'},{k:'bare',v:'india',f:'3k4/8/8/8/2n5/8/2R5/4K3 w'}]},
{id:'l-china',era:'china',steps:[{k:'star',v:'china',f:'9/9/9/9/9/9/4P4/9/9/9 w',s:'e6 d6 d7'},{k:'star',v:'china',f:'9/9/9/9/9/9/9/9/1P7/1N7 w',s:'d2 e4'},{k:'take',v:'china',f:'9/r1N1n4/9/9/9/4P4/9/4C4/9/9 w'},{k:'star',v:'china',f:'9/9/9/9/9/9/9/9/9/2B6 w',s:'e3 g5'},{k:'star',v:'china',f:'9/9/9/9/9/9/9/9/4A4/4K4 w',s:'d3 f1'},{k:'mate',v:'china',f:'3k5/9/9/9/9/9/9/9/8R/4K4 w'}]},
{id:'l-europe',era:'europe',steps:[{k:'star',v:'europe',f:'8/8/8/8/8/8/8/3Q4 w',s:'c2 a4'},{k:'star',f:'8/8/8/8/8/8/8/3Q4 w',s:'a4 e8'},{k:'star',v:'europe',f:'8/8/8/8/8/8/8/5B2 w',s:'d3 b5'},{k:'star',f:'8/8/8/8/8/8/8/5B2 w',s:'h3 c8'},{k:'mate',f:'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2'}]}
];
// at — с какого полухода угадывать
window.GAMES=[
{id:'g-mohesh',era:'india',side:'b',at:17,res:'0–1',m:'e4 d6 d4 g6 c4 Bg7 Nc3 Nf6 f4 O-O Nf3 Bg4 Bd3 e5 fxe5 dxe5 d5 Nxe4 Nxe4 f5 Neg5 e4 Ne6 exf3 Nxd8 fxg2 Rg1 Bxd1 Ne6 Bg4 Nxf8 Kxf8 Rxg2 Nd7'},
{id:'g-anand',era:'india',side:'b',at:27,res:'0–1',m:'d4 d5 c4 c6 Nf3 Nf6 Nc3 e6 e3 Nbd7 Bd3 dxc4 Bxc4 b5 Bd3 Bd6 O-O O-O Qc2 Bb7 a3 Rc8 Ng5 c5 Nxh7 Ng4 f4 cxd4 exd4 Bc5 Be2 Nde5 Bxg4 Bxd4+ Kh1 Nxg4 Nxf8 f5 Ng6 Qf6 h3 Qxg6 Qe2 Qh5 Qd3 Be3'},
{id:'g-liu',era:'china',side:'w',at:16,res:'1–0',m:'e4 d6 d4 Nf6 Nc3 g6 Be2 Bg7 g4 h6 h3 c5 d5 O-O h4 e6 g5 hxg5 hxg5 Ne8 Qd3 exd5 Nxd5 Nc6 Qg3 Be6 Qh4 f5 Qh7+ Kf7 Qxg6+ Kxg6 Bh5+ Kh7 Bf7+ Bh6 g6+ Kg7 Bxh6+'},
{id:'g-ding',era:'china',side:'b',at:27,res:'0–1',m:'d4 Nf6 c4 e6 Nc3 Bb4 Nf3 O-O Bg5 c5 e3 cxd4 Qxd4 Nc6 Qd3 h6 Bh4 d5 Rd1 g5 Bg3 Ne4 Nd2 Nc5 Qc2 d4 Nf3 e5 Nxe5 dxc3 Rxd8 cxb2+ Ke2 Rxd8 Qxb2 Na4 Qc2 Nc3+ Kf3 Rd4 h3 h5 Bh2 g4+ Kg3 Rd2 Qb3 Ne4+ Kh4 Be7+ Kxh5 Kg7 Bf4 Bf5 Bh6+ Kh7 Qxb7 Rxf2 Bg5 Rh8 Nxf7 Bg6+ Kxg4 Ne5+'},
{id:'g-amor',dr:1,era:'europe',side:'w',at:14,res:'1–0',m:'e4 d5 exd5 Qxd5 Nc3 Qd8 Bc4 Nf6 Nf3 Bg4 h3 Bxf3 Qxf3 e6 Qxb7 Nbd7 Nb5 Rc8 Nxa7 Nb6 Nxc8 Nxc8 d4 Nd6 Bb5+ Nxb5 Qxb5+ Nd7 d5 exd5 Be3 Bd6 Rd1 Qf6 Rxd5 Qg6 Bf4 Bxf4 Qxd7+ Kf8 Qd8#'},
{id:'g-greco',dr:1,era:'europe',side:'w',at:20,res:'1–0',m:'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Nxc3 bxc3 Bxc3 Qb3 Bxa1 Bxf7+ Kf8 Bg5 Ne7 Ne5 Bxd4 Bg6 d5 Qf3+ Bf5 Bxf5 Bxe5 Be6+ Bf6 Bxf6 gxf6 Qxf6+ Ke8 Qf7#'},
{id:'g-immortal',era:'europe',side:'w',at:20,res:'1–0',m:'e4 e5 f4 exf4 Bc4 Qh4+ Kf1 b5 Bxb5 Nf6 Nf3 Qh6 d3 Nh5 Nh4 Qg5 Nf5 c6 g4 Nf6 Rg1 cxb5 h4 Qg6 h5 Qg5 Qf3 Ng8 Bxf4 Qf6 Nc3 Bc5 Nd5 Qxb2 Bd6 Bxg1 e5 Qxa1+ Ke2 Na6 Nxg7+ Kd8 Qf6+ Nxf6 Be7#'},
{id:'g-opera',era:'europe',side:'w',at:16,res:'1–0',m:'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'}
];

// Исторические кампании: партии, старинные задачи, соперники и дороги между эпохами. Тексты лежат в lang/*.js (cp, gm, du, exs).
// Партии: side — кто герой, at — с какого полухода угадывать, mo — решающий момент: [полуход, сколько ходов найти]
GAMES.push(
{id:'g-lopez',cp:1,side:'w',at:10,mo:[10,7],res:'1–0',m:'e4 e5 f4 d6 Bc4 c6 Nf3 Bg4 fxe5 dxe5 Bxf7+ Kxf7 Nxe5+ Ke8 Qxg4 Nf6 Qe6+ Qe7 Qc8+ Qd8 Qxd8+ Kxd8 Nf7+'},
{id:'g-polerio',cp:1,side:'w',at:10,mo:[10,3],res:'1–0',m:'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3 Ne7 d4 c6 Bg5 h6 Bxe7 Bxe7 O-O-O Rf8 Qe4 Rxf2 dxe5 Bg5+ Kb1 Rd2 h4 Rxd1+ Rxd1 Bxh4 Nxd5 cxd5 Rxd5 Qg5 Rd6+ Ke7 Rg6 Qd2 Rxg7+ Kf8 Rg8+ Ke7 Qh7#'},
{id:'g-gift',cp:1,side:'w',at:12,mo:[12,6],res:'1–0',m:'e4 e6 d4 Nf6 Bd3 Nc6 Nf3 Be7 h4 O-O e5 Nd5 Bxh7+ Kxh7 Ng5+ Bxg5 hxg5+ Kg8 Qh5 f5 g6 Re8 Qh8#'},
{id:'g-smother',cp:1,side:'b',at:21,mo:[21,3],res:'0–1',m:'e4 e5 Nf3 Nc6 Bc4 Bc5 O-O Nf6 Re1 O-O c3 Qe7 d4 exd4 e5 Ng4 cxd4 Nxd4 Nxd4 Qh4 Nf3 Qxf2+ Kh1 Qg1+ Nxg1 Nf2#'},
{id:'g-legal',cp:1,side:'w',at:8,mo:[8,3],res:'1–0',m:'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#'},
{id:'g-smith',cp:1,side:'b',at:27,mo:[53,7],res:'0–1',m:'e4 e5 Bc4 Nf6 d3 c6 Bg5 h6 Bxf6 Qxf6 Nc3 b5 Bb3 a5 a3 Bc5 Nf3 d6 Qd2 Be6 Bxe6 fxe6 O-O g5 h3 Nd7 Nh2 h5 g3 Ke7 Kg2 d5 f3 Nf8 Ne2 Ng6 c3 Rag8 d4 Bb6 dxe5 Qxe5 Nd4 Kd7 Rae1 h4 Qf2 Bc7 Ne2 hxg3 Qxg3 Qxg3+ Nxg3 Nf4+ Kh1 Rxh3 Rg1 Rxh2+ Kxh2 Rh8+ Nh5 Rxh5+ Kg3 Nh3+ Kg4 Rh4#'},
{id:'g-remusat',cp:1,side:'w',at:16,mo:[16,6],res:'1–0',m:'Nc3 e5 Nf3 d6 e4 f5 h3 fxe4 Nxe4 Nc6 Nfg5 d5 Qh5+ g6 Qf3 Nh6 Nf6+ Ke7 Nxd5+ Kd6 Ne4+ Kxd5 Bc4+ Kxc4 Qb3+ Kd4 Qd3#'},
{id:'g-turk',cp:1,side:'b',at:21,mo:[21,3],res:'0–1',m:'e4 e5 Qf3 Nc6 Bc4 Nf6 Ne2 Bc5 a3 d6 O-O Bg4 Qd3 Nh5 h3 Bxe2 Qxe2 Nf4 Qe1 Nd4 Bb3 Nxh3+ Kh2 Qh4 g3 Nf3+ Kg2 Nxe1+ Rxe1 Qg4 d3 Bxf2 Rh1 Qxg3+ Kf1 Bd4 Ke2 Qg2+ Kd1 Qxh1+ Kd2 Qg2+ Ke1 Ng1 Nc3 Bxc3+ bxc3 Qe2#'},
{id:'g-bertrand',cp:1,side:'w',at:26,mo:[26,5],res:'1–0',m:'Nf3 Nc6 e4 e5 d4 Nxd4 Nxd4 exd4 Bc4 Bc5 c3 Qe7 O-O Qe5 f4 dxc3+ Kh1 cxb2 Bxf7+ Kd8 fxe5 bxa1=Q Bxg8 Be7 Qb3 a5 Rf8+ Bxf8 Bg5+ Be7 Bxe7+ Kxe7 Qf7+ Kd8 Qf8#'},
{id:'g-bourd',cp:1,side:'b',at:31,mo:[63,6],res:'0–1',m:'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 e5 Nxc6 bxc6 Bc4 Nf6 Bg5 Be7 Qe2 d5 Bxf6 Bxf6 Bb3 O-O O-O a5 exd5 cxd5 Rd1 d4 c4 Qb6 Bc2 Bb7 Nd2 Rae8 Ne4 Bd8 c5 Qc6 f3 Be7 Rac1 f5 Qc4+ Kh8 Ba4 Qh6 Bxe8 fxe4 c6 exf3 Rc2 Qe3+ Kh1 Bc8 Bd7 f2 Rf1 d3 Rc3 Bxd7 cxd7 e4 Qc8 Bd8 Qc4 Qe1 Rc1 d2 Qc5 Rg8 Rd1 e3 Qc3 Qxd1 Rxd1 e2'},
{id:'g-evergreen',cp:1,side:'w',at:38,mo:[38,5],res:'1–0',m:'e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O d3 Qb3 Qf6 e5 Qg6 Re1 Nge7 Ba3 b5 Qxb5 Rb8 Qa4 Bb6 Nbd2 Bb7 Ne4 Qf5 Bxd3 Qh5 Nf6+ gxf6 exf6 Rg8 Rad1 Qxf3 Rxe7+ Nxe7 Qxd7+ Kxd7 Bf5+ Ke8 Bd7+ Kf8 Bxe7#'},
{id:'g-paulsen',cp:1,side:'b',at:33,mo:[33,4],res:'0–1',m:'e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bc5 O-O O-O Nxe5 Re8 Nxc6 dxc6 Bc4 b5 Be2 Nxe4 Nxe4 Rxe4 Bf3 Re6 c3 Qd3 b4 Bb6 a4 bxa4 Qxa4 Bd7 Ra2 Rae8 Qa6 Qxf3 gxf3 Rg6+ Kh1 Bh3 Rd1 Bg2+ Kg1 Bxf3+ Kf1 Bg2+ Kg1 Bh3+ Kh1 Bxf2 Qf1 Bxf1 Rxf1 Re2 Ra1 Rh6 d4 Be3'},
{id:'g-hamppe',cp:1,side:'b',at:37,mo:[37,5],res:'0–1',m:'e4 e5 Nc3 Nf6 f4 d5 exd5 Nxd5 fxe5 Nxc3 bxc3 Qh4+ Ke2 Bg4+ Nf3 Nc6 d4 O-O-O Bd2 Bxf3+ gxf3 Nxe5 dxe5 Bc5 Qe1 Qc4+ Kd1 Qxc3 Rb1 Qxf3+ Qe2 Rxd2+ Kxd2 Rd8+ Kc1 Ba3+ Rb2 Qc3 Bh3+ Kb8 Qb5 Qd2+ Kb1 Qd1+ Rxd1 Rxd1#'},
{id:'g-meitner',cp:1,side:'b',at:31,mo:[31,3],res:'½–½',m:'e4 e5 Nc3 Bc5 Na4 Bxf2+ Kxf2 Qh4+ Ke3 Qf4+ Kd3 d5 Kc3 Qxe4 Kb3 Na6 a3 Qxa4+ Kxa4 Nc5+ Kb4 a5+ Kxc5 Ne7 Bb5+ Kd8 Bc6 b6+ Kb5 Nxc6 Kxc6 Bb7+ Kb5 Ba6+ Kc6 Bb7+'},
{id:'g-schlechter',cp:1,side:'w',at:54,mo:[110,3],res:'1–0',m:'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O d6 d4 Bd7 Nc3 Be7 Bg5 O-O dxe5 Nxe5 Bxd7 Nfxd7 Bxe7 Nxf3+ Qxf3 Qxe7 Nd5 Qd8 Rad1 Re8 Rfe1 Nb6 Qc3 Nxd5 Rxd5 Re6 Rd3 Qe7 Rg3 Rg6 Ree3 Re8 h3 Kf8 Rxg6 hxg6 Qb4 c6 Qa3 a6 Qb3 Rd8 c4 Rd7 Qd1 Qe5 Qg4 Ke8 Qe2 Kd8 Qd2 Kc7 a3 Re7 b4 b5 cxb5 axb5 g3 g5 Kg2 Re8 Qd1 f6 Qb3 Qe6 Qd1 Rh8 g4 Qc4 a4 Qxb4 axb5 Qxb5 Rb3 Qa6 Qd4 Re8 Rb1 Re5 Qb4 Qb5 Qe1 Qd3 Rb4 c5 Ra4 c4 Qa1 Qxe4+ Kh2 Rb5 Qa2 Qe5+ Kg1 Qe1+ Kh2 d5 Ra8 Qb4 Kg2 Qc5 Qa6 Rb8 Ra7+ Kd8 Rxg7 Qb6 Qa3 Kc8'},
{id:'g-reti',cp:1,side:'w',at:16,mo:[16,3],res:'1–0',m:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Qd3 e5 dxe5 Qa5+ Bd2 Qxe5 O-O-O Nxe4 Qd8+ Kxd8 Bg5+ Kc7 Bd8#'},
{id:'g-zukertort',cp:1,side:'w',at:26,mo:[54,6],res:'1–0',m:'c4 e6 e3 Nf6 Nf3 b6 Be2 Bb7 O-O d5 d4 Bd6 Nc3 O-O b3 Nbd7 Bb2 Qe7 Nb5 Ne4 Nxd6 cxd6 Nd2 Ndf6 f3 Nxd2 Qxd2 dxc4 Bxc4 d5 Bd3 Rfc8 Rae1 Rc7 e4 Rac8 e5 Ne8 f4 g6 Re3 f5 exf6 Nxf6 f5 Ne4 Bxe4 dxe4 fxg6 Rc2 gxh7+ Kh8 d5+ e5 Qb4 R8c5 Rf8+ Kxh7 Qxe4+ Kg7 Bxe5+ Kxf8 Bg7+ Kg8 Qxe7'},
{id:'g-edlasker',cp:1,side:'w',at:20,mo:[20,8],res:'1–0',m:'d4 e6 Nf3 f5 Nc3 Nf6 Bg5 Be7 Bxf6 Bxf6 e4 fxe4 Nxe4 b6 Ne5 O-O Bd3 Bb7 Qh5 Qe7 Qxh7+ Kxh7 Nxf6+ Kh6 Neg4+ Kg5 h4+ Kf4 g3+ Kf3 Be2+ Kg2 Rh2+ Kg1 Kd2#'},
{id:'g-marshall',cp:1,side:'b',at:21,mo:[41,3],res:'0–1',m:'e4 e6 d4 d5 Nc3 c5 Nf3 Nc6 exd5 exd5 Be2 Nf6 O-O Be7 Bg5 O-O dxc5 Be6 Nd4 Bxc5 Nxe6 fxe6 Bg4 Qd6 Bh3 Rae8 Qd2 Bb4 Bxf6 Rxf6 Rad1 Qc5 Qe2 Bxc3 bxc3 Qxc3 Rxd5 Nd4 Qh5 Ref8 Re5 Rh6 Qg5 Rxh3 Rc5 Qg3'},
{id:'g-rotlewi',cp:1,side:'b',at:21,mo:[43,4],res:'0–1',m:'d4 d5 Nf3 e6 e3 c5 c4 Nc6 Nc3 Nf6 dxc5 Bxc5 a3 a6 b4 Bd6 Bb2 O-O Qd2 Qe7 Bd3 dxc4 Bxc4 b5 Bd3 Rd8 Qe2 Bb7 O-O Ne5 Nxe5 Bxe5 f4 Bc7 e4 Rac8 e5 Bb6+ Kh1 Ng4 Be4 Qh4 g3 Rxc3 gxh4 Rd2 Qxd2 Bxe4+ Qg2 Rh3'},
{id:'g-nezh',cp:1,side:'b',at:23,mo:[47,5],res:'0–1',m:'d4 Nf6 c4 d6 Nc3 e5 e4 exd4 Qxd4 Nc6 Qd2 g6 b3 Bg7 Bb2 O-O Bd3 Ng4 Nge2 Qh4 Ng3 Nge5 O-O f5 f3 Bh6 Qd1 f4 Nge2 g5 Nd5 g4 g3 fxg3 hxg3 Qh3 f4 Be6 Bc2 Rf7 Kf2 Qh2+ Ke3 Bxd5 cxd5 Nb4 Rh1 Rxf4 Rxh2 Rf3+ Kd4 Bg7 a4 c5+ dxc6 bxc6 Bd3 Nexd3+ Kc4 d5+ exd5 cxd5+ Kb5 Rb8+ Ka5 Nc6+'},
{id:'g-reyk',cp:1,side:'w',at:36,mo:[74,4],res:'1–0',m:'c4 e6 Nf3 d5 d4 Nf6 Nc3 Be7 Bg5 O-O e3 h6 Bh4 b6 cxd5 Nxd5 Bxe7 Qxe7 Nxd5 exd5 Rc1 Be6 Qa4 c5 Qa3 Rc8 Bb5 a6 dxc5 bxc5 O-O Ra7 Be2 Nd7 Nd4 Qf8 Nxe6 fxe6 e4 d4 f4 Qe7 e5 Rb8 Bc4 Kh8 Qh3 Nf8 b3 a5 f5 exf5 Rxf5 Nh7 Rcf1 Qd8 Qg3 Re7 h4 Rbb7 e6 Rbc7 Qe5 Qe8 a4 Qd8 R1f2 Qe8 R2f3 Qd8 Bd3 Qe8 Qe4 Nf6 Rxf6 gxf6 Rxf6 Kg8 Bc4 Kh8 Qf4'},
{id:'g-octopus',cp:1,side:'b',at:33,mo:[67,5],res:'0–1',m:'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nb5 d6 c4 Nf6 N1c3 a6 Na3 d5 cxd5 exd5 exd5 Nb4 Be2 Bc5 O-O O-O Bf3 Bf5 Bg5 Re8 Qd2 b5 Rad1 Nd3 Nab1 h6 Bh4 b4 Na4 Bd6 Bg3 Rc8 b3 g5 Bxd6 Qxd6 g3 Nd7 Bg2 Qf6 a3 a5 axb4 axb4 Qa2 Bg6 d6 g4 Qd2 Kg7 f3 Qxd6 fxg4 Qd4+ Kh1 Nf6 Rf4 Ne4 Qxd3 Nf2+ Rxf2 Bxd3 Rfd2 Qe3 Rxd3 Rc1 Nb2 Qf2 Nd2 Rxd1+ Nxd1 Re1+'},
{id:'g-deepblue',cp:1,side:'w',at:32,mo:[64,5],res:'1–0',m:'e4 c5 c3 d5 exd5 Qxd5 d4 Nf6 Nf3 Bg4 Be2 e6 h3 Bh5 O-O Nc6 Be3 cxd4 cxd4 Bb4 a3 Ba5 Nc3 Qd6 Nb5 Qe7 Ne5 Bxe2 Qxe2 O-O Rac1 Rac8 Bg5 Bb6 Bxf6 gxf6 Nc4 Rfd8 Nxb6 axb6 Rfd1 f5 Qe3 Qf6 d5 Rxd5 Rxd5 exd5 b3 Kh8 Qxb6 Rg8 Qc5 d4 Nd6 f4 Nxb7 Ne5 Qd5 f3 g3 Nd3 Rc7 Re8 Nd6 Re1+ Kh2 Nxf2 Nxf7+ Kg7 Ng5+ Kh6 Rxh7+'},
{id:'g-topalov',cp:1,side:'w',at:22,mo:[46,5],res:'1–0',m:'e4 d6 d4 Nf6 Nc3 g6 Be3 Bg7 Qd2 c6 f3 b5 Nge2 Nbd7 Bh6 Bxh6 Qxh6 Bb7 a3 e5 O-O-O Qe7 Kb1 a6 Nc1 O-O-O Nb3 exd4 Rxd4 c5 Rd1 Nb6 g3 Kb8 Na5 Ba8 Bh3 d5 Qf4+ Ka7 Rhe1 d4 Nd5 Nbxd5 exd5 Qd6 Rxd4 cxd4 Re7+ Kb6 Qxd4+ Kxa5 b4+ Ka4 Qc3 Qxd5 Ra7 Bb7 Rxb7 Qc4 Qxf6 Kxa3 Qxa6+ Kxb4 c3+ Kxc3 Qa1+ Kd2 Qb2+ Kd1 Bf1 Rd2 Rd7 Rxd7 Bxc4 bxc4 Qxh8 Rd3 Qa8 c3 Qa4+ Ke1 f4 f5 Kc1 Rd2 Qa7'},
{id:'g-alphazero',cp:1,side:'w',at:46,mo:[92,4],res:'1–0',m:'Nf3 Nf6 c4 b6 d4 e6 g3 Ba6 Qc2 c5 d5 exd5 cxd5 Bb7 Bg2 Nxd5 O-O Nc6 Rd1 Be7 Qf5 Nf6 e4 g6 Qf4 O-O e5 Nh5 Qg4 Re8 Nc3 Qb8 Nd5 Bf8 Bf4 Qc8 h3 Ne7 Ne3 Bc6 Rd6 Ng7 Rf6 Qb7 Bh6 Nd5 Nxd5 Bxd5 Rd1 Ne6 Bxf8 Rxf8 Qh4 Bc6 Qh6 Rae8 Rd6 Bxf3 Bxf3 Qa6 h4 Qa5 Rd1 c4 Rd5 Qe1+ Kg2 c3 bxc3 Qxc3 h5 Re7 Bd1 Qe1 Bb3 Rd8 Rf3 Qe4 Qd2 Qg4 Bd1 Qe4 h6 Nc7 Rd6 Ne6 Bb3 Qxe5 Rd5 Qh8 Qb4 Nc5 Rxc5 bxc5 Qh4 Rde8 Rf6 Rf8 Qf4 a5 g4 d5 Bxd5 Rd7 Bc4 a4 g5 a3 Qf3 Rc7 Qxa3 Qxf6 gxf6 Rfc8 Qd3 Rf8 Qd6 Rfc8 a4'},
/*+*/
{id:'g-sultan',cp:1,side:'w',at:96,mo:[118,4],res:'1–0',m:'Nf3 Nf6 d4 b6 c4 Bb7 Nc3 e6 a3 d5 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Ne4 Bf4 Nd7 Qc2 f5 Nb5 Bd6 Nxd6 cxd6 h4 Rc8 Qb3 Qe7 Nd2 Ndf6 Nxe4 fxe4 Be2 Rc6 g4 Rfc8 g5 Ne8 Bg4 Rc1+ Kd2 R8c2+ Qxc2 Rxc2+ Kxc2 Qc7+ Kd2 Qc4 Be2 Qb3 Rab1 Kf7 Rhc1 Ke7 Rc3 Qa4 b4 Qd7 Rbc1 a6 Rg1 Qa4 Rgc1 Qd7 h5 Kd8 R1c2 Qh3 Kc1 Qh4 Kb2 Qh3 Rc1 Qh4 R3c2 Qh3 a4 Qh4 Ka3 Qh3 Bg3 Qf5 Bh4 g6 h6 Qd7 b5 a5 Bg3 Qf5 Bf4 Qh3 Kb2 Qg2 Kb1 Qh3 Ka1 Qg2 Kb2 Qh3 Rg1 Bc8 Rc6 Qh4 Rgc1 Bg4 Bf1 Qh5 Re1 Qh1 Rec1 Qh5 Kc3 Qh4 Bg3 Qxg5 Kd2 Qh5 Rxb6 Ke7 Rb7+ Ke6 b6 Nf6 Bb5 Qh3 Rb8'},
{id:'g-damiano',cp:1,side:'w',at:4,mo:[4,9],res:'1–0',m:'e4 e5 Nf3 f6 Nxe5 fxe5 Qh5+ Ke7 Qxe5+ Kf7 Bc4+ Kg6 Qf5+ Kh6 d4+ g5 h4 Kg7 Qf7+ Kh6 hxg5#'},
{id:'g-fool',cp:1,side:'w',at:6,mo:[6,5],res:'1–0',m:'e4 b6 d4 Bb7 Bd3 f5 exf5 Bxg2 Qh5+ g6 fxg6 Nf6 gxh7+ Nxh5 Bg6#'},
{id:'g-bowdler',cp:1,side:'w',at:12,mo:[30,8],res:'1–0',m:'e4 e5 Bc4 Bc5 d3 c6 Qe2 d6 f4 exf4 Bxf4 Qb6 Qf3 Qxb2 Bxf7+ Kd7 Ne2 Qxa1 Kd2 Bb4+ Nbc3 Bxc3+ Nxc3 Qxh1 Qg4+ Kc7 Qxg7 Nd7 Qg3 b6 Nb5+ cxb5 Bxd6+ Kb7 Bd5+ Ka6 d4 b4 Bxb4 Kb5 c4+ Kxb4 Qb3+ Ka5 Qb5#'},
{id:'g-cochrane',cp:1,side:'b',at:17,mo:[37,3],res:'0–1',m:'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 O-O d6 c3 Bg4 Qb3 Bxf3 Bxf7+ Kf8 gxf3 Ne5 Bh5 Qh4 cxd4 Bxd4 Bg4 Nxg4 fxg4 Qxg4+ Qg3 Qxe4 Nc3 Bxc3 bxc3 Nf6 Bg5 h6 Rae1 Qf5 Bxf6 gxf6 Qe3 Qg5+ Qg3 Rg8'},
{id:'g-kolisch',cp:1,side:'b',at:15,mo:[29,2],res:'0–1',m:'e4 e5 Nf3 Nc6 d4 exd4 Bc4 Bc5 O-O d6 c3 Bg4 Qb3 Bxf3 Bxf7+ Kf8 Bxg8 Rxg8 gxf3 g5 Qd1 Qd7 b4 Bb6 Bb2 d3 Qxd3 Ne5 Qe2 Qh3 Nd2 g4'},
{id:'g-bird',cp:1,side:'b',at:15,mo:[35,7],res:'0–1',m:'e4 e5 Nf3 d6 d4 f5 Nc3 fxe4 Nxe4 d5 Ng3 e4 Ne5 Nf6 Bg5 Bd6 Nh5 O-O Qd2 Qe8 g4 Nxg4 Nxg4 Qxh5 Ne5 Nc6 Be2 Qh3 Nxc6 bxc6 Be3 Rb8 O-O-O Rxf2 Bxf2 Qa3 c3 Qxa2 b4 Qa1+ Kc2 Qa4+ Kb2 Bxb4 cxb4 Rxb4+ Qxb4 Qxb4+ Kc2 e3 Bxe3 Bf5+ Rd3 Qc4+ Kd2 Qa2+ Kd1 Qb1+'},
{id:'g-mongredien',cp:1,side:'w',at:14,mo:[30,7],res:'1–0',m:'e4 d5 exd5 Qxd5 Nc3 Qd8 d4 e6 Nf3 Nf6 Bd3 Be7 O-O O-O Be3 b6 Ne5 Bb7 f4 Nbd7 Qe2 Nd5 Nxd5 exd5 Rf3 f5 Rh3 g6 g4 fxg4 Rxh7 Nxe5 fxe5 Kxh7 Qxg4 Rg8 Qh5+ Kg7 Qh6+ Kf7 Qh7+ Ke6 Qh3+ Kf7 Rf1+ Ke8 Qe6 Rg7 Bg5 Qd7 Bxg6+ Rxg6 Qxg6+ Kd8 Rf8+ Qe8 Qxe8#'},
{id:'g-spiel',cp:1,side:'w',at:14,mo:[22,4],res:'1–0',m:'e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Bg4 Qe2 Nc5 d4 Bxf3 Qxf3 Qh4+ g3 Qxd4 Be3 Qxe5 O-O-O c6 Nxd5 cxd5 Rxd5 Qe6 Bc4 Qe4 Bxc5'},
{id:'g-tarrasch',cp:1,side:'b',at:21,mo:[35,5],res:'0–1',m:'d4 d5 Nf3 c5 c4 e6 e3 Nf6 Bd3 Nc6 O-O Bd6 b3 O-O Bb2 b6 Nbd2 Bb7 Rc1 Qe7 cxd5 exd5 Nh4 g6 Nhf3 Rad8 dxc5 bxc5 Bb5 Ne4 Bxc6 Bxc6 Qc2 Nxd2 Nxd2 d4 exd4 Bxh2+ Kxh2 Qh4+ Kg1 Bxg2 f3 Rfe8 Ne4 Qh1+ Kf2 Bxf1 d5 f5 Qc3 Qg2+ Ke3 Rxe4+ fxe4 f4+ Kxf4 Rf8+ Ke5 Qh2+ Ke6 Re8+ Kd7 Bb5#'},
{id:'g-bogo',cp:1,side:'b',at:43,mo:[57,5],res:'0–1',m:'d4 f5 c4 Nf6 g3 e6 Bg2 Bb4+ Bd2 Bxd2+ Nxd2 Nc6 Ngf3 O-O O-O d6 Qb3 Kh8 Qc3 e5 e3 a5 b3 Qe8 a3 Qh5 h4 Ng4 Ng5 Bd7 f3 Nf6 f4 e4 Rfd1 h6 Nh3 d5 Nf1 Ne7 a4 Nc6 Rd2 Nb4 Bh1 Qe8 Rg2 dxc4 bxc4 Bxa4 Nf2 Bd7 Nd2 b5 Nd1 Nd3 Rxa5 b4 Rxa8 bxc3 Rxe8 c2 Rxf8+ Kh7 Nf2 c1=Q+ Nf1 Ne1 Rh2 Qxc4 Rb8 Bb5 Rxb5 Qxb5 g4 Nf3+ Bxf3 exf3 gxf5 Qe2 d5 Kg8 h5 Kh7 e4 Nxe4 Nxe4 Qxe4 d6 cxd6 f6 gxf6 Rd2 Qe2 Rxe2 fxe2 Kf2 exf1=Q+ Kxf1 Kg7 Kf2 Kf7 Ke3 Ke6 Ke4 d5+'},
{id:'g-reti24',cp:1,side:'w',at:28,mo:[46,2],res:'1–0',m:'Nf3 d5 c4 e6 g3 Nf6 Bg2 Bd6 O-O O-O b3 Re8 Bb2 Nbd7 d4 c6 Nbd2 Ne4 Nxe4 dxe4 Ne5 f5 f3 exf3 Bxf3 Qc7 Nxd7 Bxd7 e4 e5 c5 Bf8 Qc2 exd4 exf5 Rad8 Bh5 Re5 Bxd4 Rxf5 Rxf5 Bxf5 Qxf5 Rxd4 Rf1 Rd8 Bf7+ Kh8 Be8'},
{id:'g-torre',cp:1,side:'w',at:20,mo:[34,6],res:'1–0',m:'e4 e5 Nf3 d6 d4 exd4 Qxd4 Nc6 Bb5 Bd7 Bxc6 Bxc6 Nc3 Nf6 O-O Be7 Nd5 Bxd5 exd5 O-O Bg5 c6 c4 cxd5 cxd5 Re8 Rfe1 a5 Re2 Rc8 Rae1 Qd7 Bxf6 Bxf6 Qg4 Qb5 Qc4 Qd7 Qc7 Qb5 a4 Qxa4 Re4 Qb5 Qxb7'},
{id:'g-geller',cp:1,side:'b',at:23,mo:[43,5],res:'0–1',m:'d4 Nf6 c4 e6 Nc3 Bb4 e3 c5 a3 Bxc3+ bxc3 b6 Bd3 Bb7 f3 Nc6 Ne2 O-O O-O Na5 e4 Ne8 Ng3 cxd4 cxd4 Rc8 f4 Nxc4 f5 f6 Rf4 b5 Rh4 Qb6 e5 Nxe5 fxe6 Nxd3 Qxd3 Qxe6 Qxh7+ Kf7 Bh6 Rh8 Qxh8 Rc2 Rc1 Rxg2+ Kf1 Qb3 Ke1 Qf3'},
{id:'g-bond',cp:1,side:'w',at:14,mo:[30,8],res:'1–0',m:'e4 e5 f4 exf4 Nf3 d5 exd5 Bd6 Nc3 Ne7 d4 O-O Bd3 Nd7 O-O h6 Ne4 Nxd5 c4 Ne3 Bxe3 fxe3 c5 Be7 Bc2 Re8 Qd3 e2 Nd6 Nf8 Nxf7 exf1=Q+ Rxf1 Bf5 Qxf5 Qd7 Qf4 Bf6 N3e5 Qe7 Bb3 Bxe5 Nxe5+ Kh7 Qe4+'},
{id:'g-byrne',cp:1,side:'b',at:19,mo:[29,7],res:'0–1',m:'d4 Nf6 c4 g6 g3 c6 Bg2 d5 cxd5 cxd5 Nc3 Bg7 e3 O-O Nge2 Nc6 O-O b6 b3 Ba6 Ba3 Re8 Qd2 e5 dxe5 Nxe5 Rfd1 Nd3 Qc2 Nxf2 Kxf2 Ng4+ Kg1 Nxe3 Qd2 Nxg2 Kxg2 d4 Nxd4 Bb7+ Kf1 Qd7'},
{id:'g-larsen',cp:1,side:'b',at:9,mo:[23,6],res:'0–1',m:'b3 e5 Bb2 Nc6 c4 Nf6 Nf3 e4 Nd4 Bc5 Nxc6 dxc6 e3 Bf5 Qc2 Qe7 Be2 O-O-O f4 Ng4 g3 h5 h3 h4 hxg4 hxg3 Rg1 Rh1 Rxh1 g2 Rf1 Qh4+ Kd1 gxf1=Q+'},
{id:'g-korchnoi',cp:1,side:'w',at:18,mo:[38,8],res:'1–0',m:'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 Nc6 Qd2 O-O Bc4 Bd7 h4 Rc8 Bb3 Ne5 O-O-O Nc4 Bxc4 Rxc4 h5 Nxh5 g4 Nf6 Nde2 Qa5 Bh6 Bxh6 Qxh6 Rfc8 Rd3 R4c5 g5 Rxg5 Rd5 Rxd5 Nxd5 Re8 Nef4 Bc6 e5 Bxd5 exf6 exf6 Qxh7+ Kf8 Qh8+'},
{id:'g-db97',cp:1,side:'w',at:8,mo:[14,4],res:'1–0',m:'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Ng5 Ngf6 Bd3 e6 N1f3 h6 Nxe6 Qe7 O-O fxe6 Bg6+ Kd8 Bf4 b5 a4 Bb7 Re1 Nd5 Bg3 Kc8 axb5 cxb5 Qd3 Bc6 Bf5 exf5 Rxe7 Bxe7 c4'},
{id:'g-fritz',cp:1,side:'w',at:46,mo:[64,3],res:'1–0',m:'d4 d5 c4 dxc4 e4 b5 a4 c6 Nc3 b4 Na2 Nf6 e5 Nd5 Bxc4 e6 Nf3 a5 Bg5 Qb6 Nc1 Ba6 Qe2 h6 Be3 Bxc4 Qxc4 Nd7 Nb3 Be7 Rc1 O-O O-O Rfc8 Qe2 c5 Nfd2 Qc6 Qh5 Qxa4 Nxc5 Nxc5 dxc5 Nxe3 fxe3 Bxc5 Qxf7+ Kh8 Qf3 Rf8 Qe4 Qd7 Nb3 Bb6 Rfd1 Qf7 Rf1 Qa7 Rxf8+ Rxf8 Nd4 a4 Nxe6 Bxe3+ Kh1 Bxc1 Nxf8 Qe3 Qh7#'}
/*-*/
);
// Решающие моменты партий, которые уже были на сайте
Object.entries({'g-mohesh':[17,5],'g-anand':[33,7],'g-liu':[28,6],'g-ding':[31,6],'g-amor':[34,4],'g-greco':[28,6],'g-immortal':[36,5],'g-opera':[24,5],'mg-steinitz':[42,4],'mg-lasker':[26,5],'mg-capablanca':[62,4],'mg-alekhine':[59,5],'mg-nimzowitsch':[39,5],'mg-tal':[41,3],'mg-fischer':[33,5],'mg-chigorin':[56,3],'mg-menchik':[36,6],'mg-botvinnik':[58,5],'mg-petrosian':[56,2],'mg-smyslov':[49,4],'mg-euwe':[60,2]}).forEach(([k,v])=>{const g=GAMES.find(g=>g.id===k);if(g)g.mo=v});
// Старинные задачи: v — правила, s — решение (ходы обеих сторон), also — другой ход, который тоже ставит мат за то же число ходов
window.OLDP={
'cl-ind1':{v:'india',f:'2rk1b2/p1pqp3/6p1/4R3/3n2P1/2pP4/5r2/2K5 b',s:'f2f1 e5e1 f1e1'},
'cl-ind2':{v:'india',f:'2k1q2r/1Npppppp/3bb3/1p2n3/6r1/4P1P1/PPPPKP1P/R1BQ1B1n b',s:'e6c4 e2e1 e5f3'},
'cl-ind3':{v:'india',f:'rk6/5R2/ppPpN3/4np2/1b4r1/2NBB1P1/1PQ2P2/2R1K3 w',s:'f7f8 b8a7 c3b5 a6b5 c1a1'},
'cl-ind4':{v:'india',f:'1r1k4/R2Np1p1/1p1bb3/2p5/4P1P1/3P2P1/2P5/3Q1K1R w',s:'h1h8 e6g8 h8g8 d6f8 g8f8'},
'cl-shat1':{v:'shatranj',f:'r2qkb2/2p1pppr/p1p1b2p/3pK3/3P1P1P/B1P1P1PR/Pn1N4/R2Q4 b',s:'b2d3 e5f5 g7g6'},
'cl-h55':{v:'shatranj',f:'6K1/3r3r/5kn1/5p2/5P2/6N1/8/4R1R1 w',s:'g3h5 h7h5 g1g6 f6g6 e1e6'},
'cl-dilaram':{v:'shatranj',f:'1r4k1/8/5PP1/8/K1n3NR/7B/1r6/7R w',s:'h4h8 g8h8 h3f5 b2h2 h1h2 h8g8 h2h8 g8h8 g6g7 h8g8 g4h6'},
'cl-armies':{v:'shatranj',f:'rnb1kbnr/p2ppppp/1pp5/4NN2/2Q5/2K1B3/8/8 w',s:'f5g7 e8d8 e5f7 d8c7 g7e8 c7b7 f7d8 b7a6 e8c7 a6a5 d8b7 a5a4 c4b3 a4a3 e3c1',also:{10:'c4b5',12:'e3c1'}},
'cl-wheel':{v:'shatranj',f:'2b1q3/3p3k/6pQ/p3nN2/np4PR/6PB/rr6/2R3K1 w',s:'h6g7 h7g8 h4h8 g8f7 h8f8 f7e6 f8f6 e6d5 f6d6 d5e4 d6d4 e4f3 d4f4 f3e2 f4f2 e2d3 h3f1 d3e4 f2f4 e4d5 f4d4 d5e6 d4d6 e6f7 d6f6 f7g8 f6f8 g8h7 f8h8'},
'cl-chi1':{v:'china',f:'4kab2/4a4/2C5r/3n4p/9/4p1C1P/P8/4B4/4K4/3A1Acr1 b',s:'h1h2 g5g2 h2g2'},
'cl-chi2':{v:'china',f:'2baka3/4c4/9/p2n5/3n2b2/4r4/2p1p4/3A5/3p5/3AK1B2 b',s:'e5g5 d1e2 g5g1'},
'cl-chi3':{v:'china',f:'4Nab2/4a3n/3k5/p3R3p/2p6/9/r7P/9/4A4/4KA3 w',s:'e7d7 d8e8 e10c9 e8f8 d7f7'},
'cl-eur1':{v:'europe',f:'r2qk3/2pB2pr/2nb4/ppP1p1N1/2b5/4P3/PP1PNP2/R1BQK3 b',s:'h7h1 e2g1 h1g1'},
'cl-alf64':{v:'europe',f:'2r1r3/8/2n5/3p4/3P4/NR1K4/R7/2k5 b',s:'c6b4 b3b4 c8c3 d3c3 e8e3'},
'cl-eur2':{v:'europe',f:'r1bqk3/p3p1r1/Pp1b4/1BpNnppp/4n3/1P2P1P1/2P1NPRP/R1BQK3 b',s:'e5f3 e1f1 e4d2'},
// из рукописи Альфонсо X: позиции сняты с миниатюр. alt — второй ход, который тоже ставит мат
'cl-ms43':{v:'europe',f:'2r1r3/8/b1n5/8/3P4/2PK4/6RR/2k5 b',s:'c6b4 c3b4 c8c3 d3c3 e8e3'},
'cl-ms40':{v:'europe',f:'1r1r4/8/1n6/2p5/2P5/1NK5/R6R/1k6 b',s:'b6a4 a2a4 b8b3 c3b3 d8d3'},
'cl-ms41':{v:'europe',f:'4k3/1R6/R7/4N3/5ppp/5rq1/6K1/8 b',s:'h4h3 g2g1 h3h2 g1g2 f3f2 g2h1 f2f1 h1g2 f1g1'},
'cl-ms38':{v:'europe',f:'6k1/8/5PP1/8/6NR/2n4B/1rrp3R/K3q3 w',s:'h4h8 g8h8 h3f5 h8g8 h2h8 g8h8 g6g7 h8g8 g4h6'},
'cl-ms32':{v:'europe',f:'r1b1kb2/7R/2Rq1P2/3n1BN1/4p3/p1p1np2/7r/4K3 w',s:'c6c8 a8c8 h7e7 d5e7 f6f7 e8d8 g5e6'},
'cl-ms55':{v:'europe',f:'6Qr/7P/8/1p6/1p6/1pk1P3/3n4/K1B5 b',s:'b3b2 a1a2 b4b3 a2a3 d2c4',alt:{4:'d2b1'}},
'cl-ms18':{v:'europe',f:'kn1QN1r1/p1p5/1p5b/p2N1B2/1P5n/pp4q1/5pr1/2BR3K w',s:'d5c7 a8b7 e8d6 b7c6 b4b5 c6c5 c1e3 c5b4 c7d5 b4a4 d1d4'},
'cl-ms22':{v:'europe',f:'1bnq4/2k2pp1/2p1p3/N3q3/1RP1prr1/1Q1PB3/4K2n/5B2 w',s:'b4b7 c7d6 c4c5 d6d5 b3c4 d5d4 a5c6 d4c3 b7b3 c3c2 c6b4'}
};
// Битвы: партия по старинным правилам от своей расстановки. me — за кого играет посетитель
window.BATTLES={'old-narmada':{v:'india',f:'r2kq3/pp3ppp/2nbbn2/3pp3/8/2NPPN2/PP3PPP/R1BQKB1R w',me:1}};
// Листы рукописи: задача, лист, номер в издании Мюссер, где на миниатюре доска (доли ширины и высоты), высота картинки при ширине 1100
window.LEAVES=[['cl-alf64','42v',63,[.3232,.3668,.6973,.876],814],['cl-ms43','43r',64,[.3267,.4032,.6552,.914],706],['cl-ms40','40r',58,[.3101,.3468,.6579,.8709],710],['cl-ms38','38r',54,[.3107,.4224,.6673,.8961],799],['cl-ms55','55r',88,[.3151,.375,.6536,.8622],758],['cl-ms32','32r',43,[.3375,.4411,.6405,.8409],813],['cl-ms41','41v',61,[.3445,.4171,.6782,.9039],760],['cl-ms18','18r',19,[.3938,.4288,.6969,.8821],727],['cl-ms22','22r',0,[.3474,.3683,.6451,.8584],644]];
// Позиции из настоящих партий, которые играют против движка сами
EXERCISES.push(
{id:'r-bourd',lv:[1600,2500],fen:'2b2r1k/3Bb1pp/2P5/p3p3/2Qp4/4q3/PPR2pPP/5R1K b - - 1 28',goal:'win',k:'hist'},
{id:'r-lasker',lv:[1600,2500],fen:'R7/2k3p1/5p2/1r1p2p1/1qp3P1/7P/Q4PK1/8 b - - 3 54',goal:'draw',hold:14,k:'hist'},
{id:'r-capa',lv:[1600,2500],fen:'r4rk1/2p2ppp/p7/1p6/3P2Pq/1BP2Q2/PP2RnPb/RNB3K1 w - - 1 18',goal:'win',bot:2000,k:'hist'},
{id:'r-reyk',lv:[1600,2500],fen:'1r4k1/r2nq1p1/p3p2p/2p1P3/3p1P2/Q7/PP2B1PP/2R2RK1 w - - 1 23',goal:'win',bot:2000,k:'hist'},
{id:'r-octopus',lv:[1600,2500],fen:'2r1r1k1/5p2/p2q1n1p/3P1bp1/Np6/1P1n1BP1/P2Q1P1P/1N1R1RK1 b - - 0 23',goal:'win',bot:2000,k:'hist'},
{id:'r-kasparov',lv:[1600,2500],fen:'1r6/5kp1/RqQb1p1p/1p1PpP2/1Pp1B3/2P4P/6P1/5K2 b - - 14 45',goal:'draw',hold:14,k:'hist'}
);
// Дороги: need — после какой кампании открывается (любой из списка), пустой список — открыта сразу. rows — ступени; две записи в ступени значат развилку.
// В кампании стоят только партии, задачи и соперники её времени (проверка: test/era_t.py)
// set — фигуры и доска эпохи (js/boards.js), sets — исключения по ступеням; у философов наборы свои, они названы в js/duels.js
window.CAMPS=[
{id:'india',set:'india',need:[],rows:[['l-india'],['cl-ind1'],['cl-ind3'],['cl-ind2'],['old-narmada','cl-ind4'],['d-harsha']]},
{id:'baghdad',set:'baghdad',need:['india'],rows:[['cl-shat1'],['cl-h55'],['cl-dilaram','d-khosrow'],['cl-armies'],['d-adli'],['cl-wheel','d-timur'],['d-suli']]},
{id:'china',set:'china',need:['india'],rows:[['l-china'],['cl-chi1'],['d-suntzu'],['cl-chi2'],['cl-chi3'],['d-wen']]},
{id:'spain',set:'castile',need:['baghdad','china'],rows:[['l-europe'],['cl-eur1'],['cl-alf64','cl-ms43'],['cl-ms40'],['cl-eur2'],['cl-ms38','cl-ms55'],['cl-ms32','cl-ms41'],['cl-ms18','cl-ms22'],['d-alfonso']]},
{id:'renaissance',set:'renaissance',need:[],rows:[['g-amor'],['g-damiano'],['d-teresa','d-lucena'],['g-lopez'],['d-lopez','d-akbar'],['g-polerio','g-fool'],['g-gift'],['g-greco','g-smother'],['d-greco']]},
{id:'enlight',set:'empire',sets:{'g-legal':'rococo','g-bowdler':'rococo','g-smith':'rococo'},need:['renaissance','spain'],rows:[['g-legal'],['d-franklin','d-rousseau'],['g-bowdler'],['g-smith'],['d-philidor','g-remusat'],['g-turk'],['d-turk','g-bertrand'],['d-napoleon']]},
{id:'romantic',set:'romantic',need:['enlight'],rows:[['g-bourd'],['d-staunton','r-bourd'],['g-cochrane','g-mohesh'],['g-immortal'],['g-evergreen'],['g-kolisch','g-paulsen'],['d-anderssen'],['g-opera'],['g-bird'],['d-morphy']]},
{id:'vienna',set:'vienna',need:['romantic'],rows:[['g-hamppe'],['g-mongredien'],['g-meitner'],['g-schlechter','r-lasker'],['g-reti'],['g-spiel'],['d-steinitz']]},
{id:'golden',set:'golden',need:['romantic'],rows:[['g-zukertort'],['mg-steinitz','mg-chigorin'],['mg-lasker','d-tolstoy'],['g-rotlewi'],['g-edlasker','g-marshall'],['g-tarrasch'],['mg-capablanca','r-capa'],['g-torre'],['g-bogo'],['mg-alekhine','mg-nimzowitsch'],['g-reti24','g-sultan'],['d-capablanca','d-lasker'],['mg-menchik','mg-euwe'],['mg-botvinnik'],['d-alekhine']]},
{id:'coldwar',set:'coldwar',need:['golden','vienna'],rows:[['g-geller'],['mg-smyslov','d-botvinnik'],['mg-fischer'],['g-nezh'],['mg-tal','r-reyk'],['g-bond'],['g-byrne'],['mg-petrosian','g-larsen'],['g-reyk'],['g-korchnoi','g-liu'],['g-octopus','r-octopus'],['d-tal','d-fischer']]},
{id:'machines',set:'digital',need:['coldwar'],rows:[['g-deepblue'],['r-kasparov'],['g-db97'],['g-topalov'],['g-fritz'],['g-anand','g-ding'],['g-alphazero'],['r-phil']]},
{id:'phil',need:[],rows:[['d-heraclitus'],['d-confucius'],['d-plato','d-aristotle'],['d-seneca'],['d-khayyam'],['d-machiavelli'],['d-leibniz'],['d-voltaire','d-rousseau'],['d-kant'],['d-hegel','d-schopenhauer'],['d-nietzsche']]}
];

// Структура курса. Тексты лежат в lang/*.js.
// Темы: код в CSV → группа
window.THEMES={a:'mate',b:'mate',c:'mate',d:'mate',v:'mate',w:'mate',O:'mate',j:'hit',e:'hit',f:'hit',g:'hit',h:'hit',i:'hit',k:'hit',l:'tech',m:'tech',n:'tech',o:'tech',p:'tech',q:'tech',r:'tech',s:'tech',t:'tech',u:'tech',z:'king',x:'king',y:'king',D:'end',E:'end',F:'end',G:'end',H:'end',I:'end',A:'end',B:'end',C:'end',N:'end',J:'phase',K:'phase',L:'phase'};
// Упражнения против движка. goal: mate — поставить мат, win — провести пешку или остаться с решающим перевесом, draw — удержать ничью (hold ходов).
// bot — сила соперника (без поля играет в полную силу).
window.EXERCISES=[
{id:'v-coord',kind:'coord',lv:[300,700],k:'vision'},
{id:'v-hang',kind:'hang',lv:[300,1000],k:'vision'},
{id:'v-knight',kind:'knight',lv:[400,1000],k:'vision'},
{id:'v-checks',kind:'checks',lv:[500,1300],k:'vision'},
{id:'v-blind',kind:'blind',lv:[1500,2500],k:'vision'},
{id:'m-2r',lv:[300,600],fen:'8/8/8/4k3/8/8/8/R3K2R w - - 0 1',goal:'mate',max:15,k:'mate'},
{id:'m-q',lv:[300,700],fen:'8/8/8/4k3/8/8/8/3QK3 w - - 0 1',goal:'mate',max:20,k:'mate'},
{id:'m-r',lv:[600,1100],fen:'8/8/8/4k3/8/8/8/4K2R w - - 0 1',goal:'mate',max:30,k:'mate'},
{id:'m-bb',lv:[1200,1700],fen:'8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1',goal:'mate',max:35,k:'mate'},
{id:'m-bn',lv:[1800,2400],fen:'8/8/8/4k3/8/8/8/4KBN1 w - - 0 1',goal:'mate',max:50,k:'mate'},
{id:'p-square',lv:[400,800],fen:'k7/8/8/7p/2K5/8/8/8 w - - 0 1',goal:'draw',hold:12,k:'pawn'},
{id:'p-kp',lv:[600,1000],fen:'8/4k3/8/8/4K3/8/4P3/8 w - - 0 1',goal:'win',max:30,k:'pawn'},
{id:'p-rook',lv:[600,1000],fen:'8/8/8/3k4/P7/1K6/8/8 b - - 0 1',goal:'draw',hold:14,k:'pawn'},
{id:'p-key',lv:[800,1400],fen:'8/8/8/3k4/8/8/3PK3/8 w - - 0 1',goal:'win',max:35,k:'pawn'},
{id:'p-opp',lv:[800,1400],fen:'8/3k4/8/3KP3/8/8/8/8 b - - 0 1',goal:'draw',hold:16,k:'pawn'},
{id:'p-out',lv:[900,1400],fen:'8/5pk1/6p1/8/P4K2/6P1/5P2/8 w - - 0 1',goal:'win',max:40,k:'pawn'},
{id:'p-break',lv:[1000,1500],fen:'7k/ppp5/8/PPP5/8/8/8/7K w - - 0 1',goal:'win',max:30,k:'pawn'},
{id:'p-reti',lv:[1400,2000],fen:'7K/8/k1P5/7p/8/8/8/8 w - - 0 1',goal:'draw',hold:12,k:'pawn'},
{id:'p-tri',lv:[1600,2200],fen:'2k5/8/p1P5/P2K4/8/8/8/8 w - - 0 1',goal:'win',max:40,k:'pawn'},
{id:'q-p7',lv:[1200,1700],fen:'3Q4/8/1K6/8/8/8/3pk3/8 w - - 0 1',goal:'win',max:40,k:'queen'},
{id:'q-c7',lv:[1500,2000],fen:'8/8/8/4K3/1Q6/8/1kp5/8 b - - 0 1',goal:'draw',hold:14,k:'queen'},
{id:'q-r',lv:[2100,2500],fen:'8/2k5/3r4/8/4K3/4Q3/8/8 w - - 0 1',goal:'win',max:60,k:'queen'},
{id:'r-cut',lv:[1200,1700],fen:'5R1K/8/3k4/2p5/8/8/8/8 w - - 0 1',goal:'win',max:35,k:'rook'},
{id:'r-phil',lv:[1200,1800],fen:'4k3/R7/8/3KP3/8/8/8/7r b - - 0 1',goal:'draw',hold:20,k:'rook'},
{id:'r-luc',lv:[1300,1900],fen:'1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1',goal:'win',max:25,k:'rook'},
{id:'r-behind',lv:[1400,1900],fen:'r7/5pk1/6p1/P6p/7P/6P1/5PK1/R7 w - - 0 1',goal:'win',max:60,k:'rook'},
{id:'r-short',lv:[1700,2300],fen:'4k3/7R/4K3/4P3/8/8/8/4r3 b - - 0 1',goal:'draw',hold:20,k:'rook'},
{id:'r-43',lv:[1900,2500],fen:'8/r4pk1/6p1/7p/7P/4P1P1/5PK1/1R6 b - - 0 1',goal:'draw',hold:30,k:'rook'},
{id:'r-vanc',lv:[1900,2500],fen:'R7/6k1/P4r2/1K6/8/8/8/8 b - - 0 1',goal:'draw',hold:20,k:'rook'},
{id:'b-wrong',lv:[900,1500],fen:'3k4/8/8/P7/2K5/4B3/8/8 b - - 0 1',goal:'draw',hold:16,k:'minor'},
{id:'b-opp',lv:[1500,2100],fen:'8/4k3/3b4/3P4/2B1P3/4K3/8/8 b - - 0 1',goal:'draw',hold:25,k:'minor'},
{id:'rb-hold',lv:[1700,2300],fen:'6k1/8/5K2/8/8/8/4b3/1R6 b - - 0 1',goal:'draw',hold:25,k:'minor'},
{id:'rrb-hold',lv:[2200,2500],fen:'3k4/8/8/3K4/3B4/8/r7/7R b - - 0 1',goal:'draw',hold:40,k:'minor'},
{id:'rrb-win',lv:[2300,2500],fen:'3k4/4r3/3K4/3B4/8/8/8/5R2 w - - 0 1',goal:'win',max:50,k:'minor'},
{id:'h-q',lv:[300,600],fen:'rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',goal:'mate',bot:500,k:'real'},
{id:'h-r',lv:[500,900],fen:'1nbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQk - 0 1',goal:'mate',bot:750,k:'real'},
{id:'h-n',lv:[700,1200],fen:'r1bqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',goal:'mate',bot:1000,k:'real'},
{id:'real-r',lv:[600,1000],fen:'4k3/ppp2ppp/8/8/8/8/PPP2PPP/R3K3 w - - 0 1',goal:'win',max:50,k:'real'},
{id:'real-b',lv:[800,1300],fen:'4k3/ppp2ppp/8/8/8/8/PPP2PPP/2B1K3 w - - 0 1',goal:'win',max:60,k:'real'},
{id:'real-ex',lv:[1300,1900],fen:'5k2/p4pp1/1pp2b1p/8/8/2P3P1/PP3P1P/4R1K1 w - - 0 1',goal:'win',max:60,k:'real'},
{id:'real-n',lv:[1700,2300],fen:'6k1/pp3ppp/4n3/8/8/3N4/PPP2PPP/6K1 w - - 0 1',goal:'win',max:70,k:'real'}
];
// Ступени курса: r — границы рейтинга, th — темы задач, ex — упражнения, op — дебюты, bot — спарринг
window.STAGES=[
{r:[300,600],th:'ajv',ex:['v-hang','v-coord','m-q','m-2r','h-q'],op:['op-scholar'],bot:400},
{r:[600,900],th:'befz',ex:['v-knight','v-checks','m-r','p-square','h-r'],op:['op-italian'],bot:700},
{r:[900,1200],th:'ghkn',ex:['p-kp','p-rook','p-key','real-b','b-wrong'],op:['op-london','op-twoknights'],bot:1000},
{r:[1200,1500],th:'slmc',ex:['p-out','p-break','m-bb','r-phil','r-luc'],op:['op-scotch','op-caro'],bot:1300},
{r:[1500,1800],th:'optx',ex:['v-blind','q-p7','r-cut','r-behind','real-ex'],op:['op-qg','op-slav'],bot:1600},
{r:[1800,2100],th:'EDuC',ex:['p-reti','p-tri','r-short','b-opp','m-bn'],op:['op-ruy','op-french'],bot:1900},
{r:[2100,2300],th:'ytqd',ex:['rb-hold','real-n','q-c7','r-vanc'],op:['op-najdorf','op-nimzo'],bot:2200},
{r:[2300,2500],th:'dIHr',ex:['r-43','q-r','rrb-hold','rrb-win'],op:['op-catalan','op-grunfeld'],bot:2500}
];

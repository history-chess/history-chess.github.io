// Вызов другу после дуэли и вызов недели, шесть языков
const X = {
  ru: {
    btn: 'Бросить вызов другу',
    won: 'Партия выиграна', lost: 'Партия проиграна', drew: 'Ничья', wk: 'Вызов недели',
    mv: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'ход' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? 'хода' : 'ходов'}`,
    clean: 'без подсказок',
    q: {w: 'Сможете быстрее?', l: 'Отомстите за меня?', d: 'Сможете победить?', c: 'Кто победит быстрее?'},
    got: {w: (n, m) => `${n || 'Друг'} бросает вам вызов: победа за ${m}. Сможете быстрее?`, l: n => `${n || 'Друг'} просит подмоги: этот соперник оказался сильнее. Отомстите?`, d: n => `${n || 'Друг'} бросает вам вызов: здесь вышла ничья. Сможете победить?`, c: n => `${n || 'Друг'} зовёт вас на вызов недели. Кто победит быстрее?`},
    say: {w: (p, m) => `${p}: победа за ${m}. Сможете быстрее?`, l: p => `${p}: партия проиграна. Отомстите?`, d: p => `${p}: ничья. Сможете победить?`, c: p => `Вызов недели: ${p}. Кто победит быстрее?`},
    res: {up: (a, b) => `Вызов выполнен: у вас ${a}, у друга ${b}.`, eq: a => `Вровень с другом: ${a}.`, dn: (a, b) => `Победа есть, но друг пока быстрее: ${b} против ${a}.`, ok: 'Вызов выполнен. Самое время ответить тем же.'},
    l: 'Один соперник на всех до воскресенья. Победите и позовите друга: кто справится быстрее?',
    left: d => (d > 1 ? `Осталось: ${d} ${d < 5 ? 'дня' : 'дней'}` : 'Сегодня последний день'),
    rec: m => `Ваш лучший результат: ${m}`, go: 'Принять вызов', more: 'Сыграть быстрее', call: 'Позвать друга', did: 'Пройден'
  },
  en: {
    btn: 'Challenge a friend',
    won: 'Game won', lost: 'Game lost', drew: 'Draw', wk: 'Challenge of the week',
    mv: n => `${n} ${n === 1 ? 'move' : 'moves'}`,
    clean: 'no hints',
    q: {w: 'Can you do it faster?', l: 'Will you avenge me?', d: 'Can you win it?', c: 'Who wins faster?'},
    got: {w: (n, m) => `${n || 'A friend'} dares you: won in ${m}. Can you do it faster?`, l: n => `${n || 'A friend'} needs backup: this opponent was too strong. Will you take revenge?`, d: n => `${n || 'A friend'} dares you: this one ended in a draw. Can you win it?`, c: n => `${n || 'A friend'} invites you to the challenge of the week. Who wins faster?`},
    say: {w: (p, m) => `${p}: beaten in ${m}. Can you do it faster?`, l: p => `${p} beat me. Will you take revenge?`, d: p => `${p}: a draw. Can you win it?`, c: p => `Challenge of the week: ${p}. Who wins faster?`},
    res: {up: (a, b) => `Challenge met: ${a} for you, ${b} for your friend.`, eq: a => `Level with your friend: ${a}.`, dn: (a, b) => `You won, but your friend is still faster: ${b} against ${a}.`, ok: 'Challenge met. Time to send one back.'},
    l: 'One opponent for everyone until Sunday. Win, then call a friend: who gets there faster?',
    left: d => (d > 1 ? `${d} days left` : 'Last day today'),
    rec: m => `Your best: ${m}`, go: 'Take the challenge', more: 'Try to beat it', call: 'Invite a friend', did: 'Done'
  },
  de: {
    btn: 'Freund herausfordern',
    won: 'Partie gewonnen', lost: 'Partie verloren', drew: 'Remis', wk: 'Duell der Woche',
    mv: n => `${n} ${n === 1 ? 'Zug' : 'Züge'}`,
    clean: 'ohne Tipps',
    q: {w: 'Schaffen Sie es schneller?', l: 'Rächen Sie mich?', d: 'Können Sie gewinnen?', c: 'Wer gewinnt schneller?'},
    got: {w: (n, m) => `${n || 'Ein Freund'} fordert Sie heraus: Sieg in ${m.replace('Züge', 'Zügen')}. Schaffen Sie es schneller?`, l: n => `${n || 'Ein Freund'} braucht Verstärkung: Dieser Gegner war zu stark. Nehmen Sie Revanche?`, d: n => `${n || 'Ein Freund'} fordert Sie heraus: Hier wurde es ein Remis. Können Sie gewinnen?`, c: n => `${n || 'Ein Freund'} lädt Sie zum Duell der Woche ein. Wer gewinnt schneller?`},
    say: {w: (p, m) => `${p}: besiegt in ${m.replace('Züge', 'Zügen')}. Schaffen Sie es schneller?`, l: p => `${p} hat mich geschlagen. Nehmen Sie Revanche?`, d: p => `${p}: Remis. Können Sie gewinnen?`, c: p => `Duell der Woche: ${p}. Wer gewinnt schneller?`},
    res: {up: (a, b) => `Geschafft: Sie ${a}, Ihr Freund ${b}.`, eq: a => `Gleichauf mit Ihrem Freund: ${a}.`, dn: (a, b) => `Gewonnen, aber Ihr Freund ist noch schneller: ${b} gegen ${a}.`, ok: 'Geschafft. Zeit für eine Gegenforderung.'},
    l: 'Ein Gegner für alle bis Sonntag. Gewinnen Sie und fordern Sie einen Freund heraus: Wer ist schneller?',
    left: d => (d > 1 ? `Noch ${d} Tage` : 'Heute ist der letzte Tag'),
    rec: m => `Ihre Bestleistung: ${m}`, go: 'Herausforderung annehmen', more: 'Schneller gewinnen', call: 'Freund einladen', did: 'Geschafft'
  },
  it: {
    btn: 'Sfida un amico',
    won: 'Partita vinta', lost: 'Partita persa', drew: 'Patta', wk: 'Sfida della settimana',
    mv: n => `${n} ${n === 1 ? 'mossa' : 'mosse'}`,
    clean: 'senza aiuti',
    q: {w: 'Sai fare più in fretta?', l: 'Mi vendichi?', d: 'Riesci a vincere?', c: 'Chi vince prima?'},
    got: {w: (n, m) => `${n || 'Un amico'} ti sfida: vittoria in ${m}. Sai fare più in fretta?`, l: n => `${n || 'Un amico'} chiede rinforzi: questo avversario era troppo forte. Lo vendichi?`, d: n => `${n || 'Un amico'} ti sfida: qui è finita patta. Riesci a vincere?`, c: n => `${n || 'Un amico'} ti invita alla sfida della settimana. Chi vince prima?`},
    say: {w: (p, m) => `${p}: vittoria in ${m}. Sai fare più in fretta?`, l: p => `${p} mi ha battuto. Mi vendichi?`, d: p => `${p}: patta. Riesci a vincere?`, c: p => `Sfida della settimana: ${p}. Chi vince prima?`},
    res: {up: (a, b) => `Sfida vinta: tu ${a}, il tuo amico ${b}.`, eq: a => `Alla pari con il tuo amico: ${a}.`, dn: (a, b) => `Hai vinto, ma il tuo amico è ancora più veloce: ${b} contro ${a}.`, ok: 'Sfida vinta. È ora di ricambiare.'},
    l: 'Un solo avversario per tutti fino a domenica. Vinci e chiama un amico: chi fa prima?',
    left: d => (d > 1 ? `Mancano ${d} giorni` : 'Oggi è l’ultimo giorno'),
    rec: m => `Il tuo record: ${m}`, go: 'Accetta la sfida', more: 'Prova a fare prima', call: 'Invita un amico', did: 'Fatto'
  },
  hi: {
    btn: 'दोस्त को चुनौती दें',
    won: 'बाज़ी जीती', lost: 'बाज़ी हारी', drew: 'ड्रॉ', wk: 'हफ़्ते की चुनौती',
    mv: n => `${n} ${n === 1 ? 'चाल' : 'चालें'}`,
    clean: 'बिना संकेत',
    q: {w: 'क्या आप इससे तेज़ हैं?', l: 'मेरा बदला लेंगे?', d: 'क्या आप जीत सकते हैं?', c: 'कौन पहले जीतेगा?'},
    got: {w: (n, m) => `${n || 'आपके दोस्त'} की चुनौती: जीत, कुल ${m}। क्या आप इससे तेज़ हैं?`, l: n => `${n || 'आपके दोस्त'} को मदद चाहिए: यह प्रतिद्वंद्वी भारी पड़ा। बदला लेंगे?`, d: n => `${n || 'आपके दोस्त'} की चुनौती: यहाँ बाज़ी ड्रॉ रही। क्या आप जीत सकते हैं?`, c: n => `${n || 'आपके दोस्त'} की ओर से हफ़्ते की चुनौती का न्योता। कौन पहले जीतेगा?`},
    say: {w: (p, m) => `${p}: जीत, कुल ${m}। क्या आप इससे तेज़ हैं?`, l: p => `${p}: मेरी हार हुई। बदला लेंगे?`, d: p => `${p}: ड्रॉ। क्या आप जीत सकते हैं?`, c: p => `हफ़्ते की चुनौती: ${p}। कौन पहले जीतेगा?`},
    res: {up: (a, b) => `चुनौती पूरी: आपकी ${a}, दोस्त की ${b}।`, eq: a => `दोस्त के बराबर: ${a}।`, dn: (a, b) => `आप जीते, पर दोस्त अब भी तेज़ है: ${b}, आपकी ${a}।`, ok: 'चुनौती पूरी। अब आपकी बारी है चुनौती देने की।'},
    l: 'रविवार तक सबके लिए एक ही प्रतिद्वंद्वी। जीतिए और दोस्त को बुलाइए: कौन पहले जीतेगा?',
    left: d => (d > 1 ? `${d} दिन बाक़ी` : 'आज आख़िरी दिन है'),
    rec: m => `आपका सबसे अच्छा नतीजा: ${m}`, go: 'चुनौती स्वीकारें', more: 'और तेज़ जीतें', call: 'दोस्त को बुलाएँ', did: 'पूरी'
  },
  zh: {
    btn: '向朋友发起挑战',
    won: '这盘赢了', lost: '这盘输了', drew: '和棋', wk: '本周挑战',
    mv: n => `${n}步`,
    clean: '没用提示',
    q: {w: '你能更快吗？', l: '替我报仇吗？', d: '你能赢下来吗？', c: '谁赢得更快？'},
    got: {w: (n, m) => `${n || '朋友'}向你发起挑战：${m}取胜。你能更快吗？`, l: n => `${n || '朋友'}请你增援：这位对手太强了。你来报仇吗？`, d: n => `${n || '朋友'}向你发起挑战：这盘下成了和棋。你能赢下来吗？`, c: n => `${n || '朋友'}邀请你参加本周挑战。谁赢得更快？`},
    say: {w: (p, m) => `${p}：${m}取胜。你能更快吗？`, l: p => `${p}：我输了。你来报仇吗？`, d: p => `${p}：和棋。你能赢下来吗？`, c: p => `本周挑战：${p}。谁赢得更快？`},
    res: {up: (a, b) => `挑战成功：你${a}，朋友${b}。`, eq: a => `和朋友打平：${a}。`, dn: (a, b) => `你赢了，不过朋友更快：${b}对${a}。`, ok: '挑战成功。该你回敬一个了。'},
    l: '到周日为止，所有人面对同一位对手。赢了就叫上朋友：看谁更快？',
    left: d => (d > 1 ? `还剩${d}天` : '今天是最后一天'),
    rec: m => `你的最好成绩：${m}`, go: '接受挑战', more: '争取更快', call: '邀请朋友', did: '已完成'
  }
};
const shape = v => (v && typeof v === 'object' ? '{' + Object.keys(v).map(k => k + shape(v[k])) + '}' : typeof v);
for (const l in X) if (shape(X[l]) !== shape(X.ru)) throw Error(l + ': строки вызова не совпадают с русскими');
exports.block = (l, js) => `T.dr=${js(X[l])};`;

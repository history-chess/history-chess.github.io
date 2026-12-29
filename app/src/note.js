// Уведомления на шести языках. {n} — имя соперника или число дней, {c} — название кампании.
// g — партии без часов: ваш ход, соперник пришёл, ход за вами больше суток, победа, поражение, ничья
export const NOTE = {
  ru: {
    ask: [
      'Напоминать о шахматах?',
      'Скажу, когда соперник ответит в партии без часов, и раз в день позову на задачу. С десяти вечера до восьми утра молчу.',
      'Напоминайте',
      'Не надо'
    ],
    set: {
      t: 'Уведомления',
      on: 'Присылать уведомления',
      turn: 'Ваш ход в онлайн-партии',
      day: 'Задача дня',
      back: 'Позвать, если вас давно не было',
      at: 'Во сколько',
      off: 'Уведомления запрещены в настройках телефона.',
      open: 'Открыть настройки',
      note: 'С десяти вечера до восьми утра тишина. Если уведомления не приходят, разрешите приложению автозапуск в настройках телефона: на Xiaomi, Redmi, Meizu и Huawei он часто выключен.'
    },
    ch: ['Онлайн-партии', 'Задача дня', 'Приглашения'],
    g: {
      turn: ['Ваш ход', '{n} ждёт ответа.'],
      come: ['Соперник за доской', '{n} принимает ваш вызов.'],
      wait: ['Партия стоит', '{n} ждёт вашего хода со вчерашнего дня.'],
      won: ['Партия выиграна!', '{n} складывает фигуры. Загляните в разбор.'],
      lost: ['Партия окончена', '{n} побеждает. Разбор покажет, где всё решилось.'],
      draw: ['Ничья', '{n} и вы расходитесь миром.']
    },
    day: [
      ['Задача дня', 'Мат близко, а соперник ещё не знает. Найдёте?'],
      ['Задача дня', 'Сова уже решила. Теперь вы.'],
      ['Свежая задача', 'Мат стоит на доске. Осталось его увидеть.'],
      ['Перерыв на шахматы', 'Кофе остывает дольше, чем решается эта задача.'],
      ['Задача дня', 'Король думает, что спрятался. Переубедите его.'],
      ['Две минуты тишины', 'Одна позиция, одна верная дорога к мату.'],
      ['Задача дня', 'Совет от совы: посмотрите все шахи. Даже глупые.']
    ],
    run: ['Дней подряд: {n}', 'Одна задача, и цепочка цела.'],
    camp: ['{c}', 'Следующая глава ждёт. Вы остановились на самом интересном.'],
    back: [
      ['Наполеон скучает', 'Фигуры расставлены, император делает вид, что никого не ждёт.'],
      ['Доска запылилась', 'Сова протёрла её крылом. Сыграем?'],
      ['Цезарь собрался в поход', 'Без вас ему не с кем воевать. Загляните на одну партию.'],
      ['Сова на связи', 'Новых нарядов полно, а показать некому.']
    ]
  },
  en: {
    ask: [
      'Shall I remind you about chess?',
      'I’ll tell you when your opponent answers in a game without clocks, and call you to the puzzle once a day. From ten at night to eight in the morning I keep quiet.',
      'Yes, remind me',
      'No, thanks'
    ],
    set: {
      t: 'Notifications',
      on: 'Send notifications',
      turn: 'Your move in an online game',
      day: 'Puzzle of the day',
      back: 'Call me if I’ve been away',
      at: 'At what time',
      off: 'Notifications are blocked in your phone’s settings.',
      open: 'Open settings',
      note: 'Silence from ten at night to eight in the morning. If nothing arrives, allow the app to start in the background: Xiaomi, Redmi, Meizu and Huawei phones often switch this off.'
    },
    ch: ['Online games', 'Puzzle of the day', 'Invitations'],
    g: {
      turn: ['Your move', '{n} is waiting for your reply.'],
      come: ['Your opponent is at the board', '{n} accepts your challenge.'],
      wait: ['The game is standing still', '{n} has been waiting for your move since yesterday.'],
      won: ['You won the game!', '{n} is packing up the pieces. Have a look at the analysis.'],
      lost: ['The game is over', '{n} wins. The analysis shows where it was decided.'],
      draw: ['A draw', 'You and {n} part in peace.']
    },
    day: [
      ['Puzzle of the day', 'Mate is close and your opponent doesn’t know it yet. Can you find it?'],
      ['Puzzle of the day', 'The owl has solved it. Your turn.'],
      ['A fresh puzzle', 'The mate is on the board. You only have to see it.'],
      ['A chess break', 'Coffee takes longer to cool than this puzzle takes to solve.'],
      ['Puzzle of the day', 'The king thinks he’s hidden. Prove him wrong.'],
      ['Two quiet minutes', 'One position, one right road to mate.'],
      ['Puzzle of the day', 'Advice from the owl: look at every check. Even the silly ones.']
    ],
    run: ['Days in a row: {n}', 'One puzzle keeps the streak alive.'],
    camp: ['{c}', 'The next chapter is waiting. You stopped at the best part.'],
    back: [
      ['Napoleon is bored', 'The pieces are set up and the emperor pretends he isn’t waiting for anyone.'],
      ['Dust on the board', 'The owl wiped it with her wing. Shall we play?'],
      ['Caesar is marching', 'Without you he has nobody to fight. Drop in for one game.'],
      ['The owl calling', 'So many new outfits and nobody to show them to.']
    ]
  },
  de: {
    ask: [
      'Soll ich Sie ans Schach erinnern?',
      'Ich melde mich, wenn Ihr Gegner in einer Partie ohne Uhr geantwortet hat, und rufe einmal am Tag zur Aufgabe. Von zehn Uhr abends bis acht Uhr früh schweige ich.',
      'Ja, bitte',
      'Nein, danke'
    ],
    set: {
      t: 'Benachrichtigungen',
      on: 'Benachrichtigungen senden',
      turn: 'Ihr Zug in einer Online-Partie',
      day: 'Aufgabe des Tages',
      back: 'Melden, wenn ich lange weg war',
      at: 'Um wie viel Uhr',
      off: 'Benachrichtigungen sind in den Telefoneinstellungen gesperrt.',
      open: 'Einstellungen öffnen',
      note: 'Von zehn Uhr abends bis acht Uhr früh ist Ruhe. Kommt nichts an, erlauben Sie der App den Autostart: Auf Xiaomi, Redmi, Meizu und Huawei ist er oft abgeschaltet.'
    },
    ch: ['Online-Partien', 'Aufgabe des Tages', 'Einladungen'],
    g: {
      turn: ['Sie sind am Zug', '{n} wartet auf Ihre Antwort.'],
      come: ['Ihr Gegner sitzt am Brett', '{n} nimmt Ihre Herausforderung an.'],
      wait: ['Die Partie steht still', '{n} wartet seit gestern auf Ihren Zug.'],
      won: ['Partie gewonnen!', '{n} räumt die Figuren weg. Sehen Sie sich die Analyse an.'],
      lost: ['Die Partie ist zu Ende', '{n} gewinnt. Die Analyse zeigt, wo es sich entschied.'],
      draw: ['Remis', '{n} und Sie trennen sich in Frieden.']
    },
    day: [
      ['Aufgabe des Tages', 'Das Matt ist nah, und der Gegner weiß es noch nicht. Finden Sie es?'],
      ['Aufgabe des Tages', 'Die Eule hat sie schon gelöst. Jetzt Sie.'],
      ['Frische Aufgabe', 'Das Matt steht auf dem Brett. Man muss es nur sehen.'],
      ['Schachpause', 'Der Kaffee braucht länger zum Abkühlen als Sie für diese Aufgabe.'],
      ['Aufgabe des Tages', 'Der König glaubt, er sei versteckt. Zeigen Sie es ihm.'],
      ['Zwei stille Minuten', 'Eine Stellung, ein richtiger Weg zum Matt.'],
      ['Aufgabe des Tages', 'Rat der Eule: Sehen Sie sich jedes Schach an. Auch die dummen.']
    ],
    run: ['Tage in Folge: {n}', 'Eine Aufgabe, und die Serie hält.'],
    camp: ['{c}', 'Das nächste Kapitel wartet. Sie haben an der besten Stelle aufgehört.'],
    back: [
      ['Napoleon langweilt sich', 'Die Figuren stehen, und der Kaiser tut, als warte er auf niemanden.'],
      ['Staub auf dem Brett', 'Die Eule hat ihn mit dem Flügel abgewischt. Spielen wir?'],
      ['Cäsar rüstet zum Feldzug', 'Ohne Sie hat er keinen Gegner. Kommen Sie auf eine Partie vorbei.'],
      ['Hier spricht die Eule', 'So viele neue Kostüme, und niemand sieht sie.']
    ]
  },
  it: {
    ask: [
      'Vuoi che ti ricordi degli scacchi?',
      'Ti avviso quando l’avversario risponde in una partita senza orologio e una volta al giorno ti chiamo per il problema. Dalle dieci di sera alle otto di mattina sto zitta.',
      'Sì, avvisami',
      'No, grazie'
    ],
    set: {
      t: 'Notifiche',
      on: 'Invia notifiche',
      turn: 'Tocca a te in una partita online',
      day: 'Problema del giorno',
      back: 'Chiamami se manco da un po’',
      at: 'A che ora',
      off: 'Le notifiche sono bloccate nelle impostazioni del telefono.',
      open: 'Apri le impostazioni',
      note: 'Silenzio dalle dieci di sera alle otto di mattina. Se non arriva niente, permetti all’app l’avvio automatico: su Xiaomi, Redmi, Meizu e Huawei è spesso disattivato.'
    },
    ch: ['Partite online', 'Problema del giorno', 'Inviti'],
    g: {
      turn: ['Tocca a te', '{n} aspetta la tua risposta.'],
      come: ['L’avversario è alla scacchiera', '{n} accetta la tua sfida.'],
      wait: ['La partita è ferma', '{n} aspetta la tua mossa da ieri.'],
      won: ['Partita vinta!', '{n} rimette via i pezzi. Dai un’occhiata all’analisi.'],
      lost: ['La partita è finita', 'Vince {n}. L’analisi mostra dove si è deciso tutto.'],
      draw: ['Patta', 'Tu e {n} vi lasciate in pace.']
    },
    day: [
      ['Problema del giorno', 'Il matto è vicino e l’avversario non lo sa ancora. Lo trovi?'],
      ['Problema del giorno', 'La civetta l’ha già risolto. Ora tocca a te.'],
      ['Un problema fresco', 'Il matto è sulla scacchiera. Basta vederlo.'],
      ['Pausa scacchi', 'Il caffè ci mette di più a raffreddarsi che tu a risolverlo.'],
      ['Problema del giorno', 'Il re crede di essersi nascosto. Fagli cambiare idea.'],
      ['Due minuti di silenzio', 'Una posizione, una sola strada verso il matto.'],
      ['Problema del giorno', 'Consiglio della civetta: guarda tutti gli scacchi. Anche quelli sciocchi.']
    ],
    run: ['Giorni di fila: {n}', 'Un problema e la serie è salva.'],
    camp: ['{c}', 'Il prossimo capitolo ti aspetta. Ti sei fermato sul più bello.'],
    back: [
      ['Napoleone si annoia', 'I pezzi sono schierati e l’imperatore fa finta di non aspettare nessuno.'],
      ['Polvere sulla scacchiera', 'La civetta l’ha tolta con l’ala. Giochiamo?'],
      ['Cesare parte in campagna', 'Senza di te non ha nessuno da combattere. Passa per una partita.'],
      ['Qui la civetta', 'Tanti abiti nuovi e nessuno a cui mostrarli.']
    ]
  },
  hi: {
    ask: [
      'शतरंज की याद दिलाऊँ?',
      'बिना घड़ी की बाज़ी में प्रतिद्वंद्वी के जवाब देते ही बताऊँगा और दिन में एक बार पहेली के लिए बुलाऊँगा। रात दस से सुबह आठ बजे तक चुप रहूँगा।',
      'हाँ, याद दिलाइए',
      'नहीं, रहने दीजिए'
    ],
    set: {
      t: 'सूचनाएँ',
      on: 'सूचनाएँ भेजिए',
      turn: 'ऑनलाइन बाज़ी में आपकी चाल',
      day: 'आज की पहेली',
      back: 'बहुत दिन न आऊँ तो बुलाइए',
      at: 'कितने बजे',
      off: 'फ़ोन की सेटिंग में सूचनाएँ बंद हैं।',
      open: 'सेटिंग खोलिए',
      note: 'रात दस से सुबह आठ बजे तक शांति। सूचनाएँ न आएँ तो फ़ोन की सेटिंग में ऐप को ऑटोस्टार्ट की अनुमति दीजिए: Xiaomi, Redmi, Meizu और Huawei पर यह अक्सर बंद रहता है।'
    },
    ch: ['ऑनलाइन बाज़ियाँ', 'आज की पहेली', 'बुलावे'],
    g: {
      turn: ['आपकी चाल', '{n} को आपके जवाब का इंतज़ार है।'],
      come: ['प्रतिद्वंद्वी बिसात पर है', '{n} ने आपकी चुनौती स्वीकार की।'],
      wait: ['बाज़ी रुकी हुई है', '{n} को कल से आपकी चाल का इंतज़ार है।'],
      won: ['बाज़ी आपकी!', '{n} मोहरे समेट रहे हैं। विश्लेषण देखिए।'],
      lost: ['बाज़ी ख़त्म', 'जीत {n} की। विश्लेषण बताएगा कि फ़ैसला कहाँ हुआ।'],
      draw: ['बराबरी', '{n} और आप, दोनों बराबर रहे।']
    },
    day: [
      ['आज की पहेली', 'मात पास है और प्रतिद्वंद्वी को पता नहीं। ढूँढ लेंगे?'],
      ['आज की पहेली', 'उल्लू हल कर चुका है। अब आपकी बारी।'],
      ['ताज़ा पहेली', 'मात बिसात पर रखी है। बस दिखनी चाहिए।'],
      ['शतरंज का विराम', 'चाय ठंडी होने से पहले यह पहेली हल हो जाएगी।'],
      ['आज की पहेली', 'राजा समझता है कि वह छिप गया। उसे ग़लत साबित कीजिए।'],
      ['दो शांत मिनट', 'एक स्थिति, मात का एक ही सही रास्ता।'],
      ['आज की पहेली', 'उल्लू की सलाह: हर शह देखिए। बेवक़ूफ़ी वाली भी।']
    ],
    run: ['लगातार दिन: {n}', 'एक पहेली, और सिलसिला बना रहेगा।'],
    camp: ['{c}', 'अगला अध्याय इंतज़ार में है। आप सबसे मज़ेदार जगह रुके थे।'],
    back: [
      ['नेपोलियन ऊब रहे हैं', 'मोहरे सज चुके हैं और सम्राट दिखा रहे हैं कि उन्हें किसी का इंतज़ार नहीं।'],
      ['बिसात पर धूल', 'उल्लू ने पंख से पोंछ दी। खेलें?'],
      ['सीज़र कूच पर हैं', 'आपके बिना लड़ने को कोई नहीं। एक बाज़ी के लिए आइए।'],
      ['उल्लू बोल रहा हूँ', 'इतनी नई पोशाकें, और दिखाऊँ किसे?']
    ]
  },
  zh: {
    ask: [
      '要我提醒你下棋吗？',
      '不限时的对局里对手一走棋，我就告诉你；每天再叫你来解一道题。晚上十点到早上八点我不出声。',
      '好，提醒我',
      '不用了'
    ],
    set: {
      t: '通知',
      on: '发送通知',
      turn: '在线对局轮到你',
      day: '每日一题',
      back: '好久没来就叫我',
      at: '什么时间',
      off: '手机设置里关闭了通知。',
      open: '打开设置',
      note: '晚上十点到早上八点不打扰。如果收不到通知，请在手机设置里允许应用自启动：小米、红米、魅族和华为手机常常默认关闭。'
    },
    ch: ['在线对局', '每日一题', '邀请'],
    g: {
      turn: ['轮到你了', '{n}在等你应着。'],
      come: ['对手已就座', '{n}接受了你的挑战。'],
      wait: ['棋局停住了', '{n}从昨天起就在等你走棋。'],
      won: ['这盘赢了！', '{n}在收棋子了。来看看分析吧。'],
      lost: ['棋局结束', '{n}获胜。分析会告诉你胜负在哪一步。'],
      draw: ['和棋', '你和{n}握手言和。']
    },
    day: [
      ['每日一题', '将杀近在眼前，对手还不知道。你能找到吗？'],
      ['每日一题', '猫头鹰已经解出来了，轮到你。'],
      ['新的一题', '杀着就在棋盘上，只差看见它。'],
      ['下棋小憩', '茶还没凉，这道题就解完了。'],
      ['每日一题', '王以为自己藏好了。让它改改主意。'],
      ['安静两分钟', '一个局面，一条通向将杀的路。'],
      ['每日一题', '猫头鹰的建议：每个将军都看一眼，傻的也看。']
    ],
    run: ['连续 {n} 天', '解一道题，连续记录就不会断。'],
    camp: ['{c}', '下一章在等你。你正好停在最精彩的地方。'],
    back: [
      ['拿破仑无聊了', '棋子都摆好了，皇帝装作没在等谁。'],
      ['棋盘落灰了', '猫头鹰用翅膀擦干净了。来一盘？'],
      ['恺撒要出征', '没有你，他找不到对手。来下一盘吧。'],
      ['猫头鹰来电', '新行头一大堆，就是没人看。']
    ]
  }
};

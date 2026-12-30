// Партии с живым соперником и имена аватарок на шести языках
const BEASTS = ['owl', 'lion', 'tiger', 'cat', 'wolf', 'fox', 'bear', 'panda', 'elephant', 'eagle', 'raven', 'hare', 'dog', 'deer', 'hedgehog', 'dragon'],
  MEN = ['pawn', 'knight', 'bishop', 'rook', 'queen', 'king'];
const names = (b, w, k) => Object.fromEntries([...BEASTS.map((x, i) => [x, b[i]]), ...MEN.map((x, i) => ['w-' + x, w[i]]), ...MEN.map((x, i) => ['b-' + x, k[i]])]);
const L = {
ru: {av: names(['Сова', 'Лев', 'Тигр', 'Кошка', 'Волк', 'Лис', 'Медведь', 'Панда', 'Слон', 'Орёл', 'Ворон', 'Заяц', 'Пёс', 'Олень', 'Ёж', 'Дракон'],
    ['Белая пешка', 'Белый конь', 'Белый слон', 'Белая ладья', 'Белый ферзь', 'Белый король'], ['Чёрная пешка', 'Чёрный конь', 'Чёрный слон', 'Чёрная ладья', 'Чёрный ферзь', 'Чёрный король']),
  avg: ['Звери', 'Фигуры', 'Люди'],
  on: {tab: 'Онлайн', t: 'Партия с живым соперником', l: 'Найдите соперника или позовите друга по ссылке. Играть можно и по старинным правилам: чатуранга, шатрандж, шахматы 1283 года, сянци.',
    nav: ['Живой соперник', 'Случайный или друг по ссылке'], nm: 'Ваше имя', nmh: 'Имя и портрет увидит соперник.', guest: 'Гость',
    fd: 'Найти соперника', fdl: 'Обычные шахматы, часы включены.', any: 'Любое время', go: 'Искать соперника', wt: n => `Сейчас ищут партию: ${n}`, wt0: 'Очередь пуста. Начните поиск, и следующий, кто придёт, попадёт к вам.',
    se: 'Ищем соперника', stop: 'Отменить поиск', long: 'Пока никого. Можно подождать здесь или позвать друга.',
    fr: 'Позвать друга', frl: 'Создайте партию и отправьте ссылку. Друг откроет её и сядет за доску, регистрация не нужна.', ru: 'Правила', tm: 'Часы', no: 'Без часов', mk: 'Создать партию',
    rd: {c: 'Те правила, к которым все привыкли.', europe: 'Европа, 1283 год. Ферзь ходит на одно поле, слон прыгает через клетку.', shatranj: 'Багдад, IX век. Ферзь слабый, пешка ходит на одно поле, пат проигрывает.', india: 'Индия, VII век. Боевые слоны, колесницы и советник вместо ферзя.', china: 'Китай. Пушки, река и дворец, который генерал не покидает.'},
    lk: 'Отправьте другу эту ссылку', shr: 'Отправить', cpy: 'Скопировать', cpd: 'Ссылка скопирована.', qr: 'Или пусть наведёт камеру телефона', wf: 'Ждём друга. Партия начнётся сама, как только он сядет за доску. Ссылка живёт сутки.',
    inv: n => `${n} зовёт вас сыграть`, sit: 'Сесть за доску', rnd: 'Цвет выпадет случайно.', msg: 'Сыграем в шахматы?', mine: 'Ваши партии', w8: 'Ждём друга', ot: 'Ходит соперник.',
    first: 'Часы пойдут, когда оба сделают по ходу.', off: 'Соперник отключился, часы идут.', offn: 'Соперника сейчас нет. Партия никуда не денется, вернуться можно по той же ссылке.', left: n => `Если он не вернётся за ${n} с, победу можно забрать.`, cl: 'Забрать победу',
    rec: 'Связь пропала, подключаемся снова…', dr: 'Предложить ничью', drs: 'Вы предложили ничью.', drq: 'Соперник предлагает ничью.', yes: 'Согласиться', nah: 'Отказаться', ab: 'Отменить партию',
    k: {time: 'Время вышло.', res: ['Соперник сдался.', 'Вы сдались.'], agr: 'Договорились.', left: 'Соперник не вернулся.', leftme: 'Вас не было больше минуты.', ins: 'Мат поставить нечем.', void: 'Партия не состоялась.'}, wW: ['Победили белые.', 'Победили чёрные.'], wX: ['Победили красные.', 'Победили чёрные.'],
    re: 'Реванш', rew: 'Ждём ответа на реванш…', req: 'Соперник зовёт на реванш.', gone: 'Соперник ушёл.', nx: 'Новый соперник', all: 'К партиям', rv: 'Разобрать партию', rvw: (n, m) => `Смотрю ход ${n} из ${m}…`, sp: 'Вы смотрите чужую партию.',
    none: 'Такой партии нет: она давно закончилась или ссылка неполная.', full: 'За этой доской уже слишком много зрителей.', dead: 'Сервис партий сейчас не отвечает. Попробуйте через минуту, всё остальное на сайте работает.', slow: 'Слишком много попыток подряд. Подождите минуту.',
    say: 'Сказать', ph: ['Удачи!', 'Отличный ход!', 'Ого!', 'Ой, промах!', 'Думаю, минутку', 'Спасибо за партию!', 'Ещё одну?', 'До встречи!'], mute: 'Не показывать фразы и имя', un: 'Показывать фразы и имя', snd: 'Звук ходов',
    note: 'Чата нет, есть готовые фразы: каждый видит их на своём языке. Пока идёт партия, подсказки выключены, и сова молчит. Рейтинга пока нет. Сервис хранит ходы, имя и портрет и стирает их через несколько дней, партию без часов через две недели после последнего хода.',
    back: 'Партия идёт. Вернуться', ttl: 'Ваш ход', st: 'Онлайн', won: n => `побед: ${n}`, owl: 'Вы играете с живым человеком, поэтому я молчу. Доиграете, и разберём вместе.', you: 'Вы',
    home: ['Сыграйте с живым соперником', 'Друг по ссылке или случайный соперник, современные правила или шахматы 1283 года.'], seo: ['Шахматы онлайн с другом по ссылке, без регистрации', 'Позовите друга по ссылке или найдите случайного соперника. Часы или без часов, современные шахматы, шахматы 1283 года, шатрандж, чатуранга и сянци. Бесплатно и без регистрации.']}},
en: {av: names(['Owl', 'Lion', 'Tiger', 'Cat', 'Wolf', 'Fox', 'Bear', 'Panda', 'Elephant', 'Eagle', 'Raven', 'Hare', 'Dog', 'Deer', 'Hedgehog', 'Dragon'],
    ['White pawn', 'White knight', 'White bishop', 'White rook', 'White queen', 'White king'], ['Black pawn', 'Black knight', 'Black bishop', 'Black rook', 'Black queen', 'Black king']),
  avg: ['Animals', 'Pieces', 'People'],
  on: {tab: 'Online', t: 'Play a real person', l: 'Find an opponent or invite a friend with a link. The old rules work here too: chaturanga, shatranj, chess of 1283 and xiangqi.',
    nav: ['Play a person', 'A random opponent or a friend'], nm: 'Your name', nmh: 'Your opponent will see the name and the portrait.', guest: 'Guest',
    fd: 'Find an opponent', fdl: 'Standard chess with a clock.', any: 'Any time', go: 'Find an opponent', wt: n => `Looking for a game now: ${n}`, wt0: 'The queue is empty. Start a search and the next person to come will be yours.',
    se: 'Looking for an opponent', stop: 'Stop looking', long: 'Nobody yet. You can wait here or invite a friend.',
    fr: 'Invite a friend', frl: 'Create a game and send the link. Your friend opens it and sits down at the board, no sign-up needed.', ru: 'Rules', tm: 'Clock', no: 'No clock', mk: 'Create the game',
    rd: {c: 'The rules everybody knows.', europe: 'Europe, 1283. The queen moves one square, the bishop jumps over one.', shatranj: 'Baghdad, 9th century. A weak queen, single pawn steps, and stalemate loses.', india: 'India, 7th century. War elephants, chariots and a counsellor instead of the queen.', china: 'China. Cannons, a river and a palace the general never leaves.'},
    lk: 'Send this link to your friend', shr: 'Send', cpy: 'Copy', cpd: 'Link copied.', qr: 'Or let them point a phone camera here', wf: 'Waiting for your friend. The game starts by itself as soon as they sit down. The link lives for a day.',
    inv: n => `${n} invites you to play`, sit: 'Sit down at the board', rnd: 'Colours are drawn at random.', msg: 'A game of chess?', mine: 'Your games', w8: 'Waiting for a friend', ot: 'Your opponent is to move.',
    first: 'The clock starts once each side has moved.', off: 'Your opponent has disconnected, the clock is running.', offn: 'Your opponent is away. The game will wait, and the same link brings you back.', left: n => `If they are not back in ${n} s, you can claim the win.`, cl: 'Claim the win',
    rec: 'Connection lost, reconnecting…', dr: 'Offer a draw', drs: 'You offered a draw.', drq: 'Your opponent offers a draw.', yes: 'Accept', nah: 'Decline', ab: 'Cancel the game',
    k: {time: 'Time is up.', res: ['Your opponent resigned.', 'You resigned.'], agr: 'Agreed.', left: 'Your opponent did not come back.', leftme: 'You were away for over a minute.', ins: 'Nothing left to give mate with.', void: 'The game never got going.'}, wW: ['White won.', 'Black won.'], wX: ['Red won.', 'Black won.'],
    re: 'Rematch', rew: 'Waiting for an answer to the rematch…', req: 'Your opponent wants a rematch.', gone: 'Your opponent has left.', nx: 'New opponent', all: 'Back to games', rv: 'Review the game', rvw: (n, m) => `Looking at move ${n} of ${m}…`, sp: 'You are watching this game.',
    none: 'There is no such game: it ended long ago or the link is incomplete.', full: 'This board already has too many spectators.', dead: 'The game service is not answering right now. Try again in a minute, the rest of the site works.', slow: 'Too many tries in a row. Wait a minute.',
    say: 'Say', ph: ['Good luck!', 'Great move!', 'Wow!', 'Oops, a slip!', 'Thinking, one minute', 'Thanks for the game!', 'One more?', 'See you!'], mute: 'Hide phrases and name', un: 'Show phrases and name', snd: 'Move sound',
    note: 'There is no chat, only set phrases, and each side sees them in their own language. Hints are off during the game and the owl keeps quiet. There is no rating yet. The service keeps the moves, the name and the portrait and erases them after a few days, a game without a clock two weeks after the last move.',
    back: 'Your game is on. Go back', ttl: 'Your move', st: 'Online', won: n => `won: ${n}`, owl: 'You are playing a real person, so I keep quiet. Finish the game and we will go through it together.', you: 'You',
    home: ['Play a real person', 'A friend by link or a random opponent, modern rules or chess of 1283.'], seo: ['Play chess online with a friend by link, no sign-up', 'Invite a friend with a link or find a random opponent. With or without a clock: modern chess, chess of 1283, shatranj, chaturanga and xiangqi. Free, no registration.']}},
de: {av: names(['Eule', 'Löwe', 'Tiger', 'Katze', 'Wolf', 'Fuchs', 'Bär', 'Panda', 'Elefant', 'Adler', 'Rabe', 'Hase', 'Hund', 'Hirsch', 'Igel', 'Drache'],
    ['Weißer Bauer', 'Weißer Springer', 'Weißer Läufer', 'Weißer Turm', 'Weiße Dame', 'Weißer König'], ['Schwarzer Bauer', 'Schwarzer Springer', 'Schwarzer Läufer', 'Schwarzer Turm', 'Schwarze Dame', 'Schwarzer König']),
  avg: ['Tiere', 'Figuren', 'Menschen'],
  on: {tab: 'Online', t: 'Partie gegen einen Menschen', l: 'Finden Sie einen Gegner oder laden Sie Freunde per Link ein. Auch die alten Regeln sind dabei: Chaturanga, Schatrandsch, Schach von 1283 und Xiangqi.',
    nav: ['Echter Gegner', 'Zufällig oder per Link'], nm: 'Ihr Name', nmh: 'Name und Porträt sieht Ihr Gegner.', guest: 'Gast',
    fd: 'Gegner finden', fdl: 'Normales Schach mit Uhr.', any: 'Beliebige Zeit', go: 'Gegner suchen', wt: n => `Gerade auf der Suche: ${n}`, wt0: 'Die Schlange ist leer. Starten Sie die Suche, und wer als Nächstes kommt, spielt gegen Sie.',
    se: 'Wir suchen einen Gegner', stop: 'Suche beenden', long: 'Noch niemand da. Sie können hier warten oder jemanden einladen.',
    fr: 'Freunde einladen', frl: 'Legen Sie eine Partie an und schicken Sie den Link. Wer ihn öffnet, setzt sich ans Brett, ohne Anmeldung.', ru: 'Regeln', tm: 'Uhr', no: 'Ohne Uhr', mk: 'Partie anlegen',
    rd: {c: 'Die Regeln, die jeder kennt.', europe: 'Europa, 1283. Die Dame zieht ein Feld weit, der Läufer springt über eines.', shatranj: 'Bagdad, 9. Jahrhundert. Schwache Dame, Bauern nur ein Feld, Patt verliert.', india: 'Indien, 7. Jahrhundert. Kriegselefanten, Streitwagen und ein Berater statt der Dame.', china: 'China. Kanonen, ein Fluss und ein Palast, den der General nie verlässt.'},
    lk: 'Schicken Sie diesen Link', shr: 'Senden', cpy: 'Kopieren', cpd: 'Link kopiert.', qr: 'Oder mit der Handykamera scannen lassen', wf: 'Wir warten. Die Partie beginnt von selbst, sobald Ihr Gegner am Brett sitzt. Der Link gilt einen Tag.',
    inv: n => `${n} lädt Sie zu einer Partie ein`, sit: 'Ans Brett setzen', rnd: 'Die Farben werden ausgelost.', msg: 'Eine Partie Schach?', mine: 'Ihre Partien', w8: 'Warten auf den Gast', ot: 'Ihr Gegner ist am Zug.',
    first: 'Die Uhr läuft, sobald beide einmal gezogen haben.', off: 'Ihr Gegner ist offline, die Uhr läuft.', offn: 'Ihr Gegner ist gerade nicht da. Die Partie wartet, derselbe Link führt zurück.', left: n => `Ist er in ${n} s nicht zurück, können Sie den Sieg beanspruchen.`, cl: 'Sieg beanspruchen',
    rec: 'Verbindung verloren, neuer Versuch…', dr: 'Remis anbieten', drs: 'Sie haben Remis angeboten.', drq: 'Ihr Gegner bietet Remis an.', yes: 'Annehmen', nah: 'Ablehnen', ab: 'Partie abbrechen',
    k: {time: 'Zeit abgelaufen.', res: ['Ihr Gegner hat aufgegeben.', 'Sie haben aufgegeben.'], agr: 'Einvernehmlich.', left: 'Ihr Gegner kam nicht zurück.', leftme: 'Sie waren über eine Minute weg.', ins: 'Niemand kann mehr mattsetzen.', void: 'Die Partie kam nicht zustande.'}, wW: ['Weiß hat gewonnen.', 'Schwarz hat gewonnen.'], wX: ['Rot hat gewonnen.', 'Schwarz hat gewonnen.'],
    re: 'Revanche', rew: 'Wir warten auf die Antwort…', req: 'Ihr Gegner will eine Revanche.', gone: 'Ihr Gegner ist gegangen.', nx: 'Neuer Gegner', all: 'Zu den Partien', rv: 'Partie auswerten', rvw: (n, m) => `Zug ${n} von ${m}…`, sp: 'Sie schauen bei dieser Partie zu.',
    none: 'Diese Partie gibt es nicht: Sie ist längst zu Ende, oder der Link ist unvollständig.', full: 'An diesem Brett schauen schon zu viele zu.', dead: 'Der Partiedienst antwortet gerade nicht. Versuchen Sie es in einer Minute, der Rest der Seite läuft.', slow: 'Zu viele Versuche hintereinander. Warten Sie eine Minute.',
    say: 'Sagen', ph: ['Viel Glück!', 'Starker Zug!', 'Oha!', 'Ups, daneben!', 'Ich überlege kurz', 'Danke für die Partie!', 'Noch eine?', 'Bis bald!'], mute: 'Sprüche und Namen ausblenden', un: 'Sprüche und Namen zeigen', snd: 'Zugton',
    note: 'Es gibt keinen Chat, nur fertige Sprüche, und jeder liest sie in seiner Sprache. Während der Partie sind Tipps aus, auch die Eule schweigt. Eine Wertung gibt es noch nicht. Der Dienst speichert Züge, Name und Porträt und löscht sie nach einigen Tagen, eine Partie ohne Uhr zwei Wochen nach dem letzten Zug.',
    back: 'Ihre Partie läuft. Zurück', ttl: 'Sie sind am Zug', st: 'Online', won: n => `Siege: ${n}`, owl: 'Sie spielen gegen einen Menschen, da schweige ich. Danach sehen wir uns die Partie gemeinsam an.', you: 'Sie',
    home: ['Spielen Sie gegen einen Menschen', 'Freunde per Link oder ein zufälliger Gegner, moderne Regeln oder Schach von 1283.'], seo: ['Schach online mit Freunden per Link, ohne Anmeldung', 'Freunde per Link einladen oder einen zufälligen Gegner finden. Mit oder ohne Uhr: modernes Schach, Schach von 1283, Schatrandsch, Chaturanga und Xiangqi. Kostenlos.']}},
it: {av: names(['Civetta', 'Leone', 'Tigre', 'Gatto', 'Lupo', 'Volpe', 'Orso', 'Panda', 'Elefante', 'Aquila', 'Corvo', 'Lepre', 'Cane', 'Cervo', 'Riccio', 'Drago'],
    ['Pedone bianco', 'Cavallo bianco', 'Alfiere bianco', 'Torre bianca', 'Donna bianca', 'Re bianco'], ['Pedone nero', 'Cavallo nero', 'Alfiere nero', 'Torre nera', 'Donna nera', 'Re nero']),
  avg: ['Animali', 'Pezzi', 'Persone'],
  on: {tab: 'Online', t: 'Partita con una persona vera', l: 'Trova un avversario o invita un amico con un link. Si gioca anche con le regole antiche: chaturanga, shatranj, scacchi del 1283 e xiangqi.',
    nav: ['Avversario vero', 'A caso o un amico con un link'], nm: 'Il tuo nome', nmh: 'Il nome e il ritratto li vede l’avversario.', guest: 'Ospite',
    fd: 'Trova un avversario', fdl: 'Scacchi normali con l’orologio.', any: 'Qualsiasi tempo', go: 'Cerca un avversario', wt: n => `Stanno cercando una partita: ${n}`, wt0: 'La coda è vuota. Inizia tu, e il prossimo che arriva giocherà con te.',
    se: 'Cerchiamo un avversario', stop: 'Annulla la ricerca', long: 'Ancora nessuno. Puoi aspettare qui o invitare un amico.',
    fr: 'Invita un amico', frl: 'Crea la partita e manda il link. L’amico lo apre e si siede alla scacchiera, senza registrarsi.', ru: 'Regole', tm: 'Orologio', no: 'Senza orologio', mk: 'Crea la partita',
    rd: {c: 'Le regole che tutti conoscono.', europe: 'Europa, 1283. La donna muove di una casa, l’alfiere ne salta una.', shatranj: 'Baghdad, IX secolo. Donna debole, pedoni di un passo, e chi è in stallo perde.', india: 'India, VII secolo. Elefanti da guerra, carri e un consigliere al posto della donna.', china: 'Cina. Cannoni, un fiume e un palazzo da cui il generale non esce mai.'},
    lk: 'Manda questo link all’amico', shr: 'Invia', cpy: 'Copia', cpd: 'Link copiato.', qr: 'Oppure fallo inquadrare con il telefono', wf: 'Aspettiamo l’amico. La partita comincia da sola appena si siede. Il link vale un giorno.',
    inv: n => `${n} ti invita a giocare`, sit: 'Siediti alla scacchiera', rnd: 'Il colore è a sorte.', msg: 'Una partita a scacchi?', mine: 'Le tue partite', w8: 'In attesa dell’amico', ot: 'Muove l’avversario.',
    first: 'L’orologio parte quando entrambi hanno mosso.', off: 'L’avversario si è scollegato, l’orologio corre.', offn: 'L’avversario non c’è. La partita aspetta, si torna con lo stesso link.', left: n => `Se non torna entro ${n} s, puoi prenderti la vittoria.`, cl: 'Prendi la vittoria',
    rec: 'Connessione persa, riprovo…', dr: 'Proponi patta', drs: 'Hai proposto la patta.', drq: 'L’avversario propone la patta.', yes: 'Accetta', nah: 'Rifiuta', ab: 'Annulla la partita',
    k: {time: 'Tempo scaduto.', res: ['L’avversario ha abbandonato.', 'Hai abbandonato.'], agr: 'D’accordo tutti e due.', left: 'L’avversario non è tornato.', leftme: 'Assenza di oltre un minuto.', ins: 'Non c’è più materiale per il matto.', void: 'La partita non è cominciata.'}, wW: ['Ha vinto il Bianco.', 'Ha vinto il Nero.'], wX: ['Ha vinto il Rosso.', 'Ha vinto il Nero.'],
    re: 'Rivincita', rew: 'Aspettiamo la risposta…', req: 'L’avversario vuole la rivincita.', gone: 'L’avversario se n’è andato.', nx: 'Nuovo avversario', all: 'Alle partite', rv: 'Analizza la partita', rvw: (n, m) => `Guardo la mossa ${n} di ${m}…`, sp: 'Stai guardando questa partita.',
    none: 'Questa partita non c’è: è finita da tempo o il link è incompleto.', full: 'A questa scacchiera ci sono già troppi spettatori.', dead: 'Il servizio delle partite ora non risponde. Riprova tra un minuto, il resto del sito funziona.', slow: 'Troppi tentativi di fila. Aspetta un minuto.',
    say: 'Di’ qualcosa', ph: ['Buona fortuna!', 'Bella mossa!', 'Accidenti!', 'Ops, che svista!', 'Ci penso un attimo', 'Grazie della partita!', 'Un’altra?', 'A presto!'], mute: 'Nascondi frasi e nome', un: 'Mostra frasi e nome', snd: 'Suono delle mosse',
    note: 'Non c’è chat, solo frasi pronte, e ognuno le legge nella sua lingua. Durante la partita i suggerimenti sono spenti e la civetta tace. Il punteggio per ora non c’è. Il servizio conserva mosse, nome e ritratto e li cancella dopo qualche giorno, una partita senza orologio due settimane dopo l’ultima mossa.',
    back: 'La partita è in corso. Torna', ttl: 'Tocca a te', st: 'Online', won: n => `vinte: ${n}`, owl: 'Giochi con una persona vera, quindi sto zitta. Finita la partita la guardiamo insieme.', you: 'Tu',
    home: ['Gioca con una persona vera', 'Un amico con un link o un avversario a caso, regole moderne o scacchi del 1283.'], seo: ['Scacchi online con un amico tramite link, senza registrazione', 'Invita un amico con un link o trova un avversario a caso. Con o senza orologio: scacchi moderni, scacchi del 1283, shatranj, chaturanga e xiangqi. Gratis.']}},
hi: {av: names(['उल्लू', 'शेर', 'बाघ', 'बिल्ली', 'भेड़िया', 'लोमड़ी', 'भालू', 'पांडा', 'हाथी', 'बाज़', 'कौआ', 'ख़रगोश', 'कुत्ता', 'हिरण', 'साही', 'ड्रैगन'],
    ['सफ़ेद प्यादा', 'सफ़ेद घोड़ा', 'सफ़ेद ऊँट', 'सफ़ेद हाथी', 'सफ़ेद वज़ीर', 'सफ़ेद राजा'], ['काला प्यादा', 'काला घोड़ा', 'काला ऊँट', 'काला हाथी', 'काला वज़ीर', 'काला राजा']),
  avg: ['जानवर', 'मोहरे', 'लोग'],
  on: {tab: 'ऑनलाइन', t: 'असली इंसान से बाज़ी', l: 'प्रतिद्वंद्वी खोजिए या लिंक भेजकर दोस्त को बुलाइए। पुराने नियम भी चलते हैं: चतुरंग, शतरंज, 1283 की यूरोपीय शतरंज और शियांगछी।',
    nav: ['असली प्रतिद्वंद्वी', 'कोई भी या लिंक से दोस्त'], nm: 'आपका नाम', nmh: 'नाम और तस्वीर प्रतिद्वंद्वी को दिखेगी।', guest: 'मेहमान',
    fd: 'प्रतिद्वंद्वी खोजिए', fdl: 'आज की शतरंज, घड़ी के साथ।', any: 'कोई भी समय', go: 'खोज शुरू कीजिए', wt: n => `अभी बाज़ी खोज रहे हैं: ${n}`, wt0: 'अभी कोई नहीं है। खोज शुरू कीजिए, जो अगला आएगा वही आपसे खेलेगा।',
    se: 'प्रतिद्वंद्वी खोज रहे हैं', stop: 'खोज रोकिए', long: 'अभी कोई नहीं मिला। यहीं रुक सकते हैं या दोस्त को बुला सकते हैं।',
    fr: 'दोस्त को बुलाइए', frl: 'बाज़ी बनाइए और लिंक भेजिए। दोस्त लिंक खोलकर बोर्ड पर बैठ जाएगा, पंजीकरण नहीं चाहिए।', ru: 'नियम', tm: 'घड़ी', no: 'बिना घड़ी', mk: 'बाज़ी बनाइए',
    rd: {c: 'वही नियम जो सब जानते हैं।', europe: 'यूरोप, 1283। वज़ीर एक घर चलता है, ऊँट एक घर लाँघता है।', shatranj: 'बग़दाद, नौवीं सदी। वज़ीर कमज़ोर, प्यादा एक ही घर, और चाल न बचे तो हार।', india: 'भारत, सातवीं सदी। हाथी, रथ और वज़ीर की जगह मंत्री।', china: 'चीन। तोपें, नदी और महल, जिससे सेनापति बाहर नहीं आता।'},
    lk: 'यह लिंक दोस्त को भेजिए', shr: 'भेजिए', cpy: 'कॉपी कीजिए', cpd: 'लिंक कॉपी हो गया।', qr: 'या दोस्त फ़ोन का कैमरा यहाँ दिखाए', wf: 'दोस्त का इंतज़ार है। उसके बैठते ही बाज़ी अपने आप शुरू होगी। लिंक एक दिन चलता है।',
    inv: n => `${n} आपको खेलने बुला रहे हैं`, sit: 'बोर्ड पर बैठिए', rnd: 'रंग लॉटरी से तय होगा।', msg: 'शतरंज खेलें?', mine: 'आपकी बाज़ियाँ', w8: 'दोस्त का इंतज़ार', ot: 'प्रतिद्वंद्वी की चाल है।',
    first: 'दोनों की एक-एक चाल के बाद घड़ी चलेगी।', off: 'प्रतिद्वंद्वी का संपर्क टूट गया, घड़ी चल रही है।', offn: 'प्रतिद्वंद्वी अभी नहीं है। बाज़ी रुकी रहेगी, इसी लिंक से लौट सकते हैं।', left: n => `${n} सेकंड में न लौटे तो जीत आपकी हो सकती है।`, cl: 'जीत लीजिए',
    rec: 'संपर्क टूटा, फिर जोड़ रहे हैं…', dr: 'बराबरी का प्रस्ताव', drs: 'आपने बराबरी का प्रस्ताव रखा।', drq: 'प्रतिद्वंद्वी बराबरी चाहता है।', yes: 'मंज़ूर है', nah: 'नहीं', ab: 'बाज़ी रद्द कीजिए',
    k: {time: 'समय ख़त्म।', res: ['प्रतिद्वंद्वी ने हार मान ली।', 'आपने हार मान ली।'], agr: 'दोनों राज़ी हुए।', left: 'प्रतिद्वंद्वी नहीं लौटा।', leftme: 'आप एक मिनट से ज़्यादा दूर रहे।', ins: 'मात देने लायक़ मोहरे नहीं बचे।', void: 'बाज़ी शुरू नहीं हुई।'}, wW: ['सफ़ेद जीता।', 'काला जीता।'], wX: ['लाल जीता।', 'काला जीता।'],
    re: 'फिर से खेलिए', rew: 'जवाब का इंतज़ार है…', req: 'प्रतिद्वंद्वी फिर खेलना चाहता है।', gone: 'प्रतिद्वंद्वी चला गया।', nx: 'नया प्रतिद्वंद्वी', all: 'बाज़ियों पर लौटिए', rv: 'बाज़ी का विश्लेषण', rvw: (n, m) => `चाल ${n} / ${m} देख रहे हैं…`, sp: 'आप यह बाज़ी देख रहे हैं।',
    none: 'ऐसी बाज़ी नहीं है: वह कब की ख़त्म हो गई या लिंक अधूरा है।', full: 'इस बोर्ड पर पहले ही बहुत दर्शक हैं।', dead: 'बाज़ी की सेवा अभी जवाब नहीं दे रही। एक मिनट बाद कोशिश कीजिए, बाक़ी साइट चल रही है।', slow: 'लगातार बहुत कोशिशें हुईं। एक मिनट रुकिए।',
    say: 'कहिए', ph: ['शुभकामनाएँ!', 'बढ़िया चाल!', 'वाह!', 'अरे, चूक हो गई!', 'ज़रा सोचने दीजिए', 'बाज़ी के लिए शुक्रिया!', 'एक और?', 'फिर मिलेंगे!'], mute: 'वाक्य और नाम छिपाइए', un: 'वाक्य और नाम दिखाइए', snd: 'चाल की आवाज़',
    note: 'यहाँ चैट नहीं है, तैयार वाक्य हैं, और हर कोई उन्हें अपनी भाषा में पढ़ता है। बाज़ी के दौरान संकेत बंद रहते हैं और उल्लू चुप रहता है। रेटिंग अभी नहीं है। सेवा चालें, नाम और तस्वीर रखती है और कुछ दिनों बाद मिटा देती है, बिना घड़ी की बाज़ी आख़िरी चाल के दो हफ़्ते बाद।',
    back: 'बाज़ी चल रही है। लौटिए', ttl: 'आपकी चाल', st: 'ऑनलाइन', won: n => `जीत: ${n}`, owl: 'आप असली इंसान से खेल रहे हैं, इसलिए मैं चुप हूँ। बाज़ी ख़त्म हो, फिर साथ देखेंगे।', you: 'आप',
    home: ['असली इंसान से खेलिए', 'लिंक से दोस्त या कोई भी प्रतिद्वंद्वी, आज के नियम या 1283 की शतरंज।'], seo: ['दोस्त के साथ ऑनलाइन शतरंज, सिर्फ़ लिंक से, बिना पंजीकरण', 'लिंक भेजकर दोस्त को बुलाइए या कोई प्रतिद्वंद्वी खोजिए। घड़ी के साथ या बिना: आज की शतरंज, 1283 की शतरंज, शतरंज के अरबी नियम, चतुरंग और शियांगछी। मुफ़्त।']}},
zh: {av: names(['猫头鹰', '狮子', '老虎', '猫', '狼', '狐狸', '熊', '熊猫', '大象', '鹰', '乌鸦', '野兔', '狗', '鹿', '刺猬', '龙'],
    ['白兵', '白马', '白象', '白车', '白后', '白王'], ['黑兵', '黑马', '黑象', '黑车', '黑后', '黑王']),
  avg: ['动物', '棋子', '人物'],
  on: {tab: '在线', t: '和真人下棋', l: '找一位对手，或者把链接发给朋友。古代规则也能下：恰图兰卡、沙特兰兹、1283年的欧洲象棋，还有中国象棋。',
    nav: ['真人对手', '随机对手或朋友'], nm: '你的名字', nmh: '对手会看到你的名字和头像。', guest: '客人',
    fd: '寻找对手', fdl: '国际象棋，带棋钟。', any: '时间不限', go: '开始寻找', wt: n => `现在有 ${n} 人在找对手`, wt0: '现在没有人排队。你先开始，下一个来的人就是你的对手。',
    se: '正在寻找对手', stop: '停止寻找', long: '还没有人。可以在这里等，也可以邀请朋友。',
    fr: '邀请朋友', frl: '创建一盘棋，把链接发出去。朋友打开链接就能坐下来，不用注册。', ru: '规则', tm: '棋钟', no: '不计时', mk: '创建棋局',
    rd: {c: '大家都熟悉的规则。', europe: '欧洲，1283年。后只走一格，象隔一格跳。', shatranj: '巴格达，九世纪。后很弱，兵只走一格，无子可动就算输。', india: '印度，七世纪。战象、战车，后的位置上是谋臣。', china: '中国象棋。炮、河界，还有将帅不能离开的九宫。'},
    lk: '把这个链接发给朋友', shr: '发送', cpy: '复制', cpd: '链接已复制。', qr: '也可以让朋友用手机扫码', wf: '正在等朋友。他一坐下，棋局就自动开始。链接一天内有效。',
    inv: n => `${n} 邀请你下棋`, sit: '坐下来下棋', rnd: '颜色随机决定。', msg: '来下盘棋？', mine: '你的棋局', w8: '等待朋友', ot: '轮到对手走。',
    first: '双方各走一步后，棋钟开始计时。', off: '对手断线了，棋钟还在走。', offn: '对手现在不在。棋局会保留，用同一个链接就能回来。', left: n => `如果他 ${n} 秒内不回来，你可以直接获胜。`, cl: '取得胜利',
    rec: '连接断开，正在重连…', dr: '提议和棋', drs: '你提议和棋。', drq: '对手提议和棋。', yes: '同意', nah: '拒绝', ab: '取消棋局',
    k: {time: '时间到。', res: ['对手认输。', '你认输了。'], agr: '双方同意。', left: '对手没有回来。', leftme: '你离开超过一分钟。', ins: '双方都无法将死对方。', void: '棋局没有开始。'}, wW: ['白方获胜。', '黑方获胜。'], wX: ['红方获胜。', '黑方获胜。'],
    re: '再来一盘', rew: '等待对手答复…', req: '对手想再来一盘。', gone: '对手离开了。', nx: '换个对手', all: '返回棋局列表', rv: '复盘', rvw: (n, m) => `正在看第 ${n} 步，共 ${m} 步…`, sp: '你正在观战。',
    none: '没有这盘棋：它早已结束，或者链接不完整。', full: '这盘棋的观众已经太多了。', dead: '对局服务暂时没有响应。请过一分钟再试，网站其他部分照常使用。', slow: '尝试太频繁，请等一分钟。',
    say: '说一句', ph: ['祝你好运！', '好棋！', '哇！', '哎呀，走错了！', '让我想一想', '谢谢，下得很开心！', '再来一盘？', '再见！'], mute: '隐藏短语和名字', un: '显示短语和名字', snd: '走子声音',
    note: '这里没有聊天，只有现成的短语，双方都会看到自己语言的版本。对局时提示会关闭，猫头鹰也不说话。目前没有等级分。服务只保存着法、名字和头像，几天后删除；不计时的棋局在最后一步两周后删除。',
    back: '棋局进行中，返回', ttl: '轮到你了', st: '在线', won: n => `胜 ${n} 盘`, owl: '你在和真人下棋，所以我不说话。下完以后我们一起看。', you: '你',
    home: ['和真人下棋', '把链接发给朋友，或者随机找对手；现代规则，或者1283年的欧洲象棋。'], seo: ['用链接和朋友在线下棋，不用注册', '把链接发给朋友，或者随机寻找对手。计时或不计时：国际象棋、1283年的欧洲象棋、沙特兰兹、恰图兰卡和中国象棋。免费，不用注册。']}}
};
// одинаковое устройство во всех языках
const shape = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? shape(v, p + k + '.') : [p + k + ':' + typeof v])).sort().join('\n');
for (const l in L) if (shape(L[l]) !== shape(L.ru)) throw Error(l + ': строки партий не совпадают с русскими');
exports.L = L;
exports.block = (l, js) => {
  const {av, avg, on} = L[l], {seo, nav, ...o} = on;
  return `T.av=${js(av)};T.avg=${js(avg)};T.on=${js(o)};T.nv.online=${js(nav)};T.seo.p.online=${js(seo)};`;
};
// Ответ совы на «можно ли сыграть с другом» и три награды
const TWO = {
  ru: 'Можно! Откройте «Дуэли», вкладку «Онлайн»: создайте партию и отправьте ссылку другу или нажмите «Искать соперника». Играть можно и по старинным правилам, регистрация не нужна.',
  en: 'You can! Open “Duels” and the “Online” tab: create a game and send the link to a friend, or press “Find an opponent”. The old rules work too, and there is no sign-up.',
  de: 'Ja! Öffnen Sie „Duelle“ und dort „Online“: Partie anlegen und den Link verschicken oder „Gegner suchen“ drücken. Auch die alten Regeln sind dabei, eine Anmeldung braucht es nicht.',
  it: 'Certo! Apri «Duelli», scheda «Online»: crea una partita e manda il link a un amico, oppure premi «Cerca un avversario». Si gioca anche con le regole antiche, senza registrarsi.',
  hi: 'जी हाँ! «मुक़ाबले» में «ऑनलाइन» खोलिए: बाज़ी बनाकर दोस्त को लिंक भेजिए या «खोज शुरू कीजिए» दबाइए। पुराने नियम भी चलते हैं, पंजीकरण नहीं चाहिए।',
  zh: '可以！打开“对决”里的“在线”：创建棋局并把链接发给朋友，或者点“开始寻找”。古代规则也能下，不用注册。'
};
const AW = {
  ru: [['Рукопожатие', 'Сыграйте партию с живым соперником'], ['Гроза клуба', 'Победите живых соперников пять раз'], ['Старая школа', 'Сыграйте с живым соперником по старинным правилам']],
  en: [['Handshake', 'Play a game against a real person'], ['Terror of the club', 'Beat real opponents five times'], ['Old school', 'Play a real person by the old rules']],
  de: [['Handschlag', 'Spielen Sie eine Partie gegen einen Menschen'], ['Schrecken des Klubs', 'Schlagen Sie fünfmal echte Gegner'], ['Alte Schule', 'Spielen Sie gegen einen Menschen nach alten Regeln']],
  it: [['Stretta di mano', 'Gioca una partita con una persona vera'], ['Terrore del circolo', 'Batti cinque volte avversari veri'], ['Vecchia scuola', 'Gioca con una persona vera secondo le regole antiche']],
  hi: [['हाथ मिलाइए', 'असली इंसान से एक बाज़ी खेलिए'], ['क्लब का शेर', 'असली प्रतिद्वंद्वियों को पाँच बार हराइए'], ['पुराना अंदाज़', 'असली इंसान से पुराने नियमों पर खेलिए']],
  zh: [['握手', '和真人下一盘棋'], ['棋社高手', '战胜真人对手五次'], ['老派棋手', '按古代规则和真人下一盘棋']]
};
// просмотр ходов и разбор партии
const SD = require('./sd.js'),
  OW = require('./ow.js'),
  DR = require('./dare.js');
for (const l in SD) if (shape(SD[l]) !== shape(SD.ru)) throw Error(l + ': строки разбора не совпадают с русскими');
const inner = exports.block;
exports.block = (l, js) => inner(l, js) + `Object.assign(T.pf.a,${js({on1: AW[l][0], on5: AW[l][1], onh: AW[l][2]})});T.sd=${js(SD[l])};` + OW.block(l, js) + DR.block(l, js);
// «Как разобрать партию» и «как посмотреть прошлые ходы»
const AN = {
  ru: ['разбор парт|разобрать|разбери|анализ|проанализ|листать|прошл ход|посмотреть ходы|просмотр ход|предыдущ ход', 'Под доской есть стрелки: ими можно листать ходы, и к каждому найдётся пояснение. После партии нажмите «{an}», и я покажу график, точность и ошибки обеих сторон. Сыгранные онлайн-партии ждут в «Дуэлях», на вкладке «Онлайн».'],
  en: ['analys|analyz|review|previous move|past move|look back|step through|go through', 'There are arrows under the board: step through the moves and read what each one is for. After a game press “{an}” and I’ll show a graph, the accuracy and the mistakes of both sides. Your online games are kept in “Duels”, on the “Online” tab.'],
  de: ['analys|auswert|frühere züge|letzte züge|vorige züge|blättern|durchgehen', 'Unter dem Brett sind Pfeile: Damit blättern Sie durch die Züge, und jeder wird erklärt. Nach der Partie drücken Sie „{an}“, dann zeige ich den Verlauf, die Genauigkeit und die Fehler beider Seiten. Ihre Online-Partien liegen unter „Duelle“ im Reiter „Online“.'],
  it: ['analis|analizz|rivedere|mosse precedent|mossa precedente|mosse passate|sfogli', 'Sotto la scacchiera ci sono le frecce: sfoglia le mosse e leggi a che cosa serve ognuna. Dopo la partita premi «{an}» e ti mostro il grafico, la precisione e gli errori di entrambi. Le partite online restano in «Duelli», scheda «Online».'],
  hi: ['विश्लेषण|पिछली चाल|पुरानी चाल|चालें देख', 'बोर्ड के नीचे तीर हैं: उनसे चालें देखिए, हर चाल समझाई गई है। बाज़ी के बाद «{an}» दबाइए, मैं ग्राफ़, सटीकता और दोनों पक्षों की ग़लतियाँ दिखाऊँगी। ऑनलाइन बाज़ियाँ «मुक़ाबले» के «ऑनलाइन» टैब में रहती हैं।'],
  zh: ['分析|复盘|上一步|之前的着法|回看', '棋盘下面有箭头，可以一步步看着法，每一步都有讲解。下完以后点“{an}”，我会给出走势图、准确度和双方的错误。下过的在线棋局保存在“对决”的“在线”里。']
};
exports.help = (l, H) => {
  H.q.two[1] = TWO[l];
  H.q.an = AN[l];
  return H;
};

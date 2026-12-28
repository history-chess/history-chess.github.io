import sys,re
from playwright.sync_api import sync_playwright
Q={'ru':['привет','с чего начать?','как ходит конь?','чо такое пат','кто такой Платон','расскажи про Наполеона','испанская партия','защита Каро-Канн','вилка','мат в два хода','кто придумал шахматы','кто выигрывает?','какой ход лучший?','как выключить музыку','как сменить фигуры','как открыть следующую ступень','цитата Ницше','шопенгауер','сколько зерен на доске','где поиграть в китайские шахматы','кто был чемпионом в 1960','Таль','бессмертная партия','рокеровка','погода в Вене','сколько будет два плюс два','ты дурак','что такое эло','индийские шахматы правила','спасибо','мат Легаля','расскажи что-нибудь интересное','как играть против Ницше','Капабланка','ещё','где тренировать эндшпиль','какие тут правила'],
'en':['hi','where do I start?','how does the knight move','what is stalemate','who was Plato','tell me about Napoleon','Ruy Lopez opening','Caro-Kann','fork','mate in 2','who invented chess','who is winning?','what is the best move?','how do i turn off the music','change pieces','how do I unlock the next stage?','nietzsche quote','schopenhaur','Immortal game','castling','weather in Vienna','what is elo','thanks','Capablanca','how do I play Nietzsche?','tell me something interesting'],
'de':['hallo','Womit fange ich an?','Wie zieht der Springer?','Was ist ein Patt?','Wer war Platon','Napoleon','Spanische Partie','Gabel','Wer hat Schach erfunden?','Was ist der beste Zug?','Wie schalte ich die Musik aus?','Wie wechsle ich die Figuren?','Wie öffne ich die nächste Stufe?','Kant Zitat','Rochade','Wetter in Wien','Wie spiele ich gegen Nietzsche?','Welche Regeln gelten hier?','unsterbliche Partie'],
'it':['ciao','Da dove comincio?','Come muove il cavallo?','Che cos’è lo stallo?','chi era Platone','Napoleone','partita spagnola','forchetta','Chi ha inventato gli scacchi?','Qual è la mossa migliore?','Come spengo la musica?','Come cambio i pezzi?','Come apro la tappa successiva?','Machiavelli','arrocco','che tempo fa a Vienna','Come gioco con Nietzsche?','Quali regole valgono qui?','partita immortale'],
'hi':['नमस्ते','कहाँ से शुरू करूँ?','घोड़ा कैसे चलता है?','पात क्या है?','प्लेटो कौन थे','नेपोलियन','शतरंज किसने बनाई?','सबसे अच्छी चाल कौन-सी है?','संगीत कैसे बंद करूँ?','मोहरे कैसे बदलूँ?','अगला चरण कैसे खुलेगा?','नीत्शे के साथ कैसे खेलूँ?','किलेबंदी क्या है?','वियना का मौसम','यहाँ कौन-से नियम हैं?','काँटा','कौन जीत रहा है?'],
'zh':['你好','从哪里开始？','马怎么走？','什么是逼和？','柏拉图是谁','拿破仑','国际象棋是谁发明的？','最好的一步是什么？','怎么关掉音乐？','怎么换棋子？','怎么解锁下一关？','怎么和尼采下棋？','什么是王车易位？','维也纳天气','这里用什么规则？','捉双','谁在赢？','意大利开局','不朽对局']}
L=[x for x in sys.argv[1:] if x in Q] or ['ru']
with sync_playwright() as p:
    b=p.chromium.launch()
    for l in L:
        c=b.new_context(viewport={'width':390,'height':844},locale=l,device_scale_factor=2);g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)));g.on('console',lambda m:m.type in('error','warning') and E.append(m.text[:300]))
        g.goto('http://127.0.0.1:8123/#');g.evaluate(f"localStorage.setItem('caissa-1',JSON.stringify({{...JSON.parse(localStorage['caissa-1']||'{{}}'),lang:'{l}',rl:{{india:1,shatranj:1,europe:1,china:1}}}}))");g.goto('http://127.0.0.1:8123/#d-plato');g.reload();g.wait_for_timeout(1500);g.evaluate('Owl.show()');g.wait_for_timeout(600)
        print('=====',l)
        for q in Q[l]:
            t=g.evaluate("async q=>{const t=performance.now();const h=await Owl.answer(q);const d=document.createElement('div');d.innerHTML=h;return [d.innerText.replace(/\\s+/g,' '),[...d.querySelectorAll('a')].map(a=>a.getAttribute('href')).join(' '),Math.round(performance.now()-t)]}",q);print(f'• {q}\n    {t[0][:230]}  [{t[1][:120]}] {t[2]}мс')
        for q in Q[l][2:5]:
            g.fill('#ow-i',q);g.press('#ow-i','Enter');g.wait_for_timeout(700)
        g.screenshot(path=f'/tmp/owl-{l}.png');print(l,'ошибки:',E[:4]);c.close()
    b.close()

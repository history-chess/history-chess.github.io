// «История руками»: наборы фигур, точки на старинных картинах, имена фигур по языкам и места на карте.
window.HANDS={
  // набор: годы, по которым засчитывается ответ в игре «Угадайте век»
  sets:[['sh',950,1200],['ch',1050,1100],['le',1150,1200],['wo',1480,1520],['se',1616,1700],['re',1740,1800],['ba',1800,1850],['st',1849,1900]],
  // картина: файл, ширина, высота, точки в процентах
  art:[['caxton.webp',900,794,[[58,29],[54,58],[27.5,57],[72.5,62.5]]],
    ['mennel.webp',1200,1062,[[26.5,27],[27,77],[58,25.5],[62.5,77],[79.6,11],[74,71]]],
    ['anguissola.webp',1200,712,[[5,78],[65,45],[30,69],[58,14]]],
    ['eakins.webp',1174,757,[[31,50],[8,38],[62,84]]],
    ['faven.webp',1174,757,[[24.5,79],[50,58],[39.5,43],[45,8]]]],
  // языки на карте (та же проекция, что у карты распространения)
  at:{"en":[218,118],"cy":[199,110],"ga":[186,94],"is":[218,6],"pt":[128,171],"es":[147,183],"ca":[180,191],"eu":[168,169],"fr":[203,160],"nl":[237,133],"de":[250,152],"it":[230,209],"da":[265,118],"nb":[281,87],"sv":[300,101],"fi":[342,103],"et":[336,120],"lv":[329,139],"lt":[313,154],"pl":[291,162],"cs":[265,168],"sk":[287,181],"hu":[276,202],"sl":[245,195],"hr":[251,214],"ro":[297,215],"bg":[290,238],"el":[264,257],"uk":[333,202],"ru":[381,163],"tr":[327,279],"ka":[377,262],"hy":[389,284],"ar":[348,354],"he":[316,334],"fa":[428,345],"hi":[583,383],"mn":[665,190],"zh":[720,264]},
  // значение: [язык, слово]; порядок групп внутри фигуры — по числу языков
  words:{
    b:{elephant:[['ru','слон'],['uk','слон'],['es','alfil'],['ca','alfil'],['eu','alfila'],['tr','fil'],['ar','فيل'],['fa','فیل'],['hy','փիղ'],['zh','象']],
      runner:[['de','Läufer'],['nl','loper'],['da','løber'],['nb','løper'],['sv','löpare'],['fi','lähetti'],['pl','goniec'],['hu','futó'],['he','רץ']],
      bishop:[['en','bishop'],['pt','bispo'],['ga','easpag'],['cy','esgob'],['is','biskup']],
      hunter:[['cs','střelec'],['sk','strelec'],['sl','lovec'],['hr','lovac']],
      jester:[['fr','fou'],['ro','nebun']],officer:[['bg','офицер'],['el','αξιωματικός']],camel:[['hi','ऊँट'],['mn','тэмээ']],banner:[['it','alfiere']],spear:[['et','oda']],chief:[['lt','rikis']],turtle:[['ka','კუ']]},
    q:{lady:[['fr','dame'],['de','Dame'],['es','dama'],['ca','dama'],['eu','dama'],['pt','dama'],['it','donna'],['nl','dame'],['sv','dam'],['fi','daami'],['cs','dáma'],['sk','dáma'],['sl','dama'],['ro','damă'],['bg','дама'],['lv','dāma']],
      queen:[['en','queen'],['da','dronning'],['nb','dronning'],['is','drottning'],['ga','banríon'],['cy','brenhines'],['hr','kraljica'],['el','βασίλισσα'],['he','מלכה'],['lt','valdovė'],['hy','թագուհի'],['zh','后']],
      vizier:[['ru','ферзь'],['uk','ферзь'],['tr','vezir'],['ar','وزير'],['fa','وزیر'],['hi','वज़ीर'],['mn','бэрс']],
      chief:[['pl','hetman'],['hu','vezér']],flag:[['et','lipp']]},
    r:{tower:[['fr','tour'],['de','Turm'],['es','torre'],['ca','torre'],['eu','gaztelua'],['pt','torre'],['it','torre'],['nl','toren'],['da','tårn'],['nb','tårn'],['sv','torn'],['fi','torni'],['pl','wieża'],['cs','věž'],['sk','veža'],['sl','trdnjava'],['hu','bástya'],['ro','turn'],['el','πύργος'],['he','צריח'],['tr','kale'],['lv','tornis'],['lt','bokštas'],['uk','тура'],['cy','castell'],['ga','caiseal']],
      chariot:[['zh','車'],['ka','ეტლი'],['mn','тэрэг'],['et','vanker']],rukh:[['en','rook'],['is','hrókur'],['fa','رخ'],['ar','رخ']],boat:[['ru','ладья'],['hy','նավակ']],cannon:[['bg','топ'],['hr','top']],elephant:[['hi','हाथी']]},
    n:{horse:[['ru','конь'],['uk','кінь'],['bg','кон'],['es','caballo'],['ca','cavall'],['pt','cavalo'],['it','cavallo'],['nl','paard'],['sv','springare'],['fi','ratsu'],['et','ratsu'],['lv','zirgs'],['lt','žirgas'],['ro','cal'],['el','ίππος'],['tr','at'],['ar','حصان'],['fa','اسب'],['hy','ձի'],['hi','घोड़ा'],['mn','морь'],['zh','馬']],
      rider:[['en','knight'],['fr','cavalier'],['cs','jezdec'],['sk','jazdec'],['ga','ridire'],['cy','marchog'],['is','riddari'],['eu','zalduna'],['he','פרש'],['ka','მხედარი']],
      jumper:[['de','Springer'],['da','springer'],['nb','springer'],['pl','skoczek'],['sl','skakač'],['hr','skakač']],hussar:[['hu','huszár']]}}
};

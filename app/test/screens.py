# Вёрстка приложения на экранах разных телефонов: python3 test/screens.py [имя…]. Нужна собранная папка www (npm run www).
# Размеры — окно страницы в точках CSS: экран модели без строки состояния и полосы жестов или трёх кнопок.
import sys,os,json,http.server,threading,functools
from playwright.sync_api import sync_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
D=[ # имя, ширина, высота, какие телефоны
('крошка',320,496,'старые 4–4,7 дюйма, крупный масштаб экрана'),
('fold-снаружи',344,790,'Galaxy Z Fold 5 снаружи'),
('360-низкий',360,568,'16:9, 5–5,5 дюйма'),
('360-кнопки',360,700,'Galaxy S24, S25, Meizu 21 с тремя кнопками'),
('360',360,724,'Galaxy S24, S25, S26, Meizu 21, Redmi A'),
('flip',360,784,'Galaxy Z Flip 7'),
('393',393,801,'Redmi Note 13 и 14 Pro 4G, Pixel 7'),
('400',400,818,'Xiaomi 14 и 15'),
('412',412,842,'Xiaomi 14 и 15 Pro, Meizu 21 Pro, Pixel 9 и 10, Galaxy S25 Ultra'),
('448',448,920,'Pixel 10 Pro XL'),
('fold-внутри',750,768,'Galaxy Z Fold 7 внутри'),
('pixel-fold',852,819,'Pixel 10 Pro Fold внутри'),
('планшет',800,1216,'Galaxy Tab, Xiaomi Pad стоя'),
('планшет-лёжа',1280,736,'планшет лёжа'),
('360-лёжа',756,312,'Galaxy S25 лёжа'),
('412-лёжа',866,364,'Xiaomi 15 Pro лёжа'),
('мини-лёжа',592,272,'маленький лёжа'),
('пол-экрана',412,400,'две программы на экране'),
]
P=['','campaigns','c-spain','masters','d-caesar','online','trainer','tasks','special','exercises','l-rook','openings','ob-italian','endgame','kpk','history','hi-champ','alfonso','music','profile']
CHECK=open(os.path.join(HERE,'check.js'),encoding='utf8').read().split('\n',1)[1]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
if __name__=='__main__':
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=HERE+'/../www'));threading.Thread(target=srv.serve_forever,daemon=True).start();B=f'http://127.0.0.1:{srv.server_port}/index.html'
    A=[a for a in sys.argv[1:] if not a.startswith('-')];LG=next((a[2:].split(',') for a in sys.argv if a.startswith('-l')),['ru','de']);PG=next((a[2:].split(',') for a in sys.argv if a.startswith('-p')),P);FS=next((a[2:] for a in sys.argv if a.startswith('-f')),'');bad=0;SH=next((a[2:] for a in sys.argv if a.startswith('-s')),'')
    with sync_playwright() as p:
        b=p.chromium.launch()
        for n,w,h,who in D:
            if A and n not in A:continue
            print(f'== {n} {w}×{h} {who}')
            for l in LG:
                c=b.new_context(viewport={'width':w,'height':h},screen={'width':w,'height':h if n!='пол-экрана' else 915},locale='ru-RU',has_touch=True,is_mobile=True,reduced_motion='reduce');g=c.new_page();E=[];g.on('pageerror',lambda e:E.append(str(e)[:200]))
                g.route('**/*workers.dev/**',lambda r:r.abort());g.goto(B);g.wait_for_timeout(300);g.evaluate("([l,f])=>{S.lang=l;S.set.mus=false;S.seen_rules=1;save();if(f)localStorage['fs']=f}",[l,FS]);g.reload();g.wait_for_timeout(500)
                if FS:g.add_style_tag(content=f'html{{font-size:{FS}%!important}}')
                for k in PG:
                    g.evaluate("k=>{location.hash=k}",k);g.wait_for_timeout(650);g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())");g.wait_for_timeout(120)
                    R,v=g.evaluate(CHECK)
                    if v and l==LG[0]:print('   ',k,json.dumps(v,ensure_ascii=False))
                    if R:bad+=len(R);print('  НЕТ',l,k or 'главная','; '.join(R[:6])+(f' … ещё {len(R)-6}' if len(R)>6 else ''))
                    if SH:g.screenshot(path=f'{SH}/{n}-{l}-{k or "home"}.png')
                if E:bad+=1;print('  ОШИБКА',E[:3])
                c.close()
        b.close()
    print('замечаний',bad);sys.exit(bool(bad))

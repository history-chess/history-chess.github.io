# Музыка на виртуальном айфоне: нажимаем по-настоящему (через safaridriver) и смотрим, что играет. Отвечает на вопросы:
# меняется ли громкость у проигрывателя, слушаются ли разбуженные проигрыватели без нажатия, не останавливает ли перебор струн музыку
import base64,json,sys,time,urllib.request,urllib.error
U='http://127.0.0.1:4445';ID=sys.argv[1];out=[]
def rq(m,p,b=None,t=120):
    r=urllib.request.Request(U+p,method=m,data=None if b is None else json.dumps(b).encode(),headers={'Content-Type':'application/json'})
    try:return json.load(urllib.request.urlopen(r,timeout=t)).get('value')
    except urllib.error.HTTPError as e:raise SystemExit(f'{p}: {e.read().decode()[:600]}')
def say(*a):print(*a,flush=True);out.append(' '.join(map(str,a)))
def session():
    for n in range(5):                       # холодный Safari просыпается дольше, чем ждёт драйвер
        try:return rq('POST','/session',{'capabilities':{'alwaysMatch':{'browserName':'Safari','platformName':'iOS','safari:useSimulator':True,'safari:deviceUDID':ID}}},400)['sessionId']
        except SystemExit as e:print('попытка',n+1,str(e)[:160],flush=True);time.sleep(12)
    raise SystemExit('драйвер не подключился')
S='/session/'+session()
def js(x,*a):return rq('POST',S+'/execute/sync',{'script':x,'args':list(a)})
def shot(n):open(f'out/{n}.png','wb').write(base64.b64decode(rq('GET',S+'/screenshot')))
def tap(css):
    # сначала обычное нажатие драйвера, если страница его не увидела — касание пальцем по координатам
    js("window.TP=0;addEventListener('click',()=>TP++,{capture:true,once:true});document.querySelector(arguments[0]).scrollIntoView({block:'center'})",css);time.sleep(1)
    e=list(rq('POST',S+'/element',{'using':'css selector','value':css}).values())[0];rq('POST',f'{S}/element/{e}/click',{});time.sleep(.5)
    if js("return TP"):return say('нажатие драйвера дошло')
    r=js("const r=document.querySelector(arguments[0]).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]",css)
    rq('POST',S+'/actions',{'actions':[{'type':'pointer','id':'f','parameters':{'pointerType':'touch'},'actions':[{'type':'pointerMove','duration':0,'x':int(r[0]),'y':int(r[1])},{'type':'pointerDown','button':0},{'type':'pause','duration':80},{'type':'pointerUp','button':0}]}]});time.sleep(.5)
    say('касание пальцем',r,'дошло:',js("return TP"))
def st():return json.dumps(js("return {ua:navigator.userAgent.match(/OS [\\d_]+/)[0],fixed:Sound.fixed,id:Music.id,on:Music.playing,el:Music.el&&{t:+Music.el.currentTime.toFixed(2),paused:Music.el.paused,vol:Music.el.volume,muted:Music.el.muted,blob:Music.el.src.slice(0,4),err:Music.el.error&&Music.el.error.message},deck:(Music.deck||[]).map(a=>a.paused?0:1),bell:Music.bell&&[Music.bell.paused,Music.bell.duration],errs:window.ER||[]}"),ensure_ascii=False)
rq('POST',S+'/url',{'url':'http://127.0.0.1:8123/#music'});time.sleep(6)
js("window.ER=[];addEventListener('error',e=>ER.push(e.message));addEventListener('unhandledrejection',e=>ER.push('promise '+e.reason))")
say('до нажатия',st());shot('t0');tap('.mp-b');shot('t1');time.sleep(3);say('после нажатия',st());time.sleep(4);say('ещё 4 с',st())
js("Music.playing?Music.play('canon'):0");time.sleep(3);say('смена без нажатия',st())
js("Music.loud(80)");time.sleep(2);say('громкость 80',st())
js("Music.loud(0)");time.sleep(1);say('громкость 0',st());js("Music.loud(30)");time.sleep(1)
js("Music.chime(3)");time.sleep(.6);say('перебор струн',st());time.sleep(2.5);say('после перебора',st())
js("Music.el&&(Music.el.currentTime=Music.el.duration-2)");time.sleep(6);say('конец мелодии, вступает следующая',st())
js("location.hash='trainer'");time.sleep(3);say('другая страница',st())
js("Music.turn(false)");time.sleep(1);say('выключили',st());js("Music.turn(true)");time.sleep(2);say('включили',st())
open('out/sound.txt','w').write('\n'.join(out)+'\n');rq('DELETE',S)

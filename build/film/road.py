from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',e));g.goto('http://localhost:8123/');g.wait_for_timeout(900)
    print(g.evaluate("""async()=>{const bad=[],W=ms=>new Promise(r=>setTimeout(r,ms));const mark=k=>{if(k.startsWith('d-'))S.du.w[k.slice(2)]=1;else if(OLDP[k]||GAMES.some(x=>x.id===k))S.cp.d[k]=2;else S.ex[k]=1};
      const op=()=>CAMPS.filter(c=>Camp.open(c)).map(c=>c.id).join();const log=[op()];
      for(const c of CAMPS){if(!Camp.open(c)){bad.push('закрыта '+c.id);continue}location.hash='c-'+c.id;await W(120);
        for(let i=0;i<c.rows.length;i++){if(!Camp.row(c,i))bad.push(c.id+' ступень '+i+' не открылась');if(i+1<c.rows.length&&Camp.row(c,i+1)&&!Camp.done(c.rows[i]))bad.push(c.id+' ступень '+(i+1)+' открыта рано');if(!c.rows[i].some(k=>Camp.past(k))&&!c.rows[i].includes(Camp.goal(c)))bad.push(c.id+' цель '+i+' '+Camp.goal(c));const k=c.rows[i][0];mark(k);if(!/href="#/.test(Camp.next(k)))bad.push('нет дальше '+k)}
        if(!Camp.over(c))bad.push('не закончена '+c.id);log.push(c.id+' → '+op())}
      return [bad,log]}"""))
    # старый посетитель: спел пройти Испанию до новых правил
    g.evaluate("localStorage['caissa-1']=JSON.stringify({lang:'ru',cp:{d:{'cl-eur2':3},at:'spain'},du:{w:{alfonso:1},n:{alfonso:1},g:{},md:0}})");g.reload();g.wait_for_timeout(700);print(g.evaluate("CAMPS.map(c=>c.id+':'+(Camp.open(c)?1:0)+(Camp.over(c)?1:0)).join(' ')"))
    b.close()

// Что не так с вёрсткой открытой страницы: [замечания, размеры доски и место под ней]
()=>{
 const W=innerWidth,R=[],vis=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.visibility!=='hidden'&&s.display!=='none'&&r.width>0&&r.height>0&&+s.opacity>0.05},nm=e=>(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).trim().split(/\s+/).slice(0,2).join('.'):'')+' «'+(e.textContent||'').trim().slice(0,24)+'»');
 if(document.documentElement.scrollWidth>W)R.push('вбок '+(document.documentElement.scrollWidth-W));
 const inScroll=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'||o==='hidden'||o==='clip')return true}return false};
 for(const e of document.querySelectorAll('body *')){if(e.closest('svg,.board,.sd-g,.fm-s,canvas')||!vis(e))continue;const r=e.getBoundingClientRect();
  if((r.right>W+1.5||r.left<-1.5)&&!inScroll(e)&&getComputedStyle(e).position!=='fixed'&&!e.matches('.skip,.sr'))R.push('за краем '+nm(e)+' '+Math.round(r.left)+'..'+Math.round(r.right));
  if(e.matches('button,a.btn,.chip,.subs a,.tabbar a,.tabbar button,.seg span')&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='visible')R.push('обрезано '+nm(e)+' '+e.scrollWidth+'>'+e.clientWidth);
  if(e.matches('button:not(:disabled),a.btn,.subs a,.chip')&&!e.closest('.moves,.mp,.hc-b,.hmap,.wd')&&!e.matches('.mp,.wd-d')&&e.textContent.trim()&&(r.height<34||r.width<30))R.push('мелко '+nm(e)+' '+Math.round(r.width)+'×'+Math.round(r.height));
 }
 // подписи нижней панели не налезают друг на друга
 const T=[...document.querySelectorAll('.low .tabbar .nav>a,.low .tabbar .nv-b')];for(const e of T){const g=document.createRange();g.selectNodeContents(e);const w=g.getBoundingClientRect().width;if(w>e.clientWidth+1)R.push('подпись шире кнопки '+nm(e)+' '+Math.round(w)+'>'+e.clientWidth)}
 for(const e of document.querySelectorAll('.subs a')){const g=document.createRange();g.selectNodeContents(e);const w=g.getBoundingClientRect().width;if(w>e.clientWidth+1)R.push('вкладка шире места '+nm(e)+' '+Math.round(w)+'>'+e.clientWidth)}
 const b=document.querySelector('.play .board:not(.mini)');let v=null;if(b){const r=b.getBoundingClientRect(),y=scrollY,tb=document.querySelector('.tabbar'),h=innerHeight-(tb&&getComputedStyle(tb).display!=='none'&&tb.getBoundingClientRect().top>innerHeight/2?tb.offsetHeight:0),s=document.querySelector('.stp'),m=document.querySelector('.play .msg');
  v={доска:Math.round(r.width),низ:Math.round(h-r.bottom),кнопки:s?Math.round(h-s.getBoundingClientRect().bottom):null,текст:m?Math.round(h-m.getBoundingClientRect().top):null}}
 return [[...new Set(R)],v]}

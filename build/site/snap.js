// Снимок страницы: содержимое без досок, рекламы и служебных состояний
window.SNAP=1;Lazy.on=()=>{};
window.snap=async k=>{S.rl={india:1,shatranj:1,europe:1,china:1};const a=Ref.add;let q;Ref.add=function(x){return q=a.call(this,x)};
  if(k==='history'||k.startsWith('hi-'))await Story.load();if(k==='')history.replaceState(null,'',urlOf(''));else history.replaceState(null,'',urlOf(k));route();Ref.add=a;await q;if(k.startsWith('d-')&&!duOf(k.slice(2)).m){await Lines.load();await new Promise(r=>setTimeout(r,30))}
  for(let i=0;i<60&&view.innerText.includes(T.thinking);i++)await new Promise(r=>setTimeout(r,50));await new Promise(r=>setTimeout(r,k===''||k.startsWith('hi')||k==='history'||k==='trainer'?500:90));
  linkify(document.body);const [t,d]=Seo.of(k),c=n=>n.cloneNode(true),V=c(view);
  V.querySelectorAll('.ref-d').forEach(e=>e.dataset.keep=1);
  V.querySelectorAll('.board,.xb').forEach(b=>{if(!b.closest('.ref-d')){b.replaceChildren();b.removeAttribute('style')}});
  V.querySelectorAll('[data-ad]').forEach(e=>e.replaceChildren());V.querySelectorAll('script,style,.tip').forEach(e=>e.remove());V.querySelectorAll('.ref details').forEach(e=>e.removeAttribute('open'));
  // встроенные рисунки фигур на досках страницы повторяются тысячами: оставляем текст
  V.querySelectorAll('svg').forEach(s=>{if(s.outerHTML.length>1500)s.replaceChildren()});
  const F=c($('.foot')),H=c($('.site-head'));const oh=H.querySelector('#owl-h');if(oh)oh.replaceChildren();
  const s=(SLUG[k]||'').split('/'),cr=[];for(let i=1;i<s.length;i++){const x=KEYOF[s.slice(0,i).join('/')];if(x)cr.push([x,titleOf(x)])}
  const own=k.startsWith('l-')?null:0;
  return{t,d,n:titleOf(k),crumb:cr,cls:view.className,view:V.innerHTML,head:H.outerHTML,foot:F.outerHTML}};

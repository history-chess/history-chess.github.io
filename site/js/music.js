// Музыка эпох: на страницах кампаний, поединков и эпох играет своё, на остальных — классика.
// Браузеры не дают звуку начаться самому, поэтому музыка вступает после первого нажатия на странице.
const Music={
  set:'salon',id:'',el:null,ctx:null,hist:[],
  want:()=>S.set.mus==null?MUSIC.auto&&!(navigator.connection&&navigator.connection.saveData)&&!navigator.webdriver:S.set.mus,
  vol:()=>(S.set.vol==null?MUSIC.volume:S.set.vol)/100,
  // какой набор звучит на странице
  of(k){if(k==='d-confucius')return 'china';if(k==='d-khayyam')return 'baghdad';const c=k.startsWith('c-')&&campOf(k.slice(2))||(k&&k!=='campaigns'&&Camp.home(k));if(c)return MUSIC.S[c.id]?c.id:'salon';if(/^(l|era|old)-(india|china|europe)$/.test(k))return{india:'india',china:'china',europe:'spain'}[k.split('-')[1]];
    if(isDuel(k)&&k.startsWith('d-')){const d=duOf(k.slice(2));return d.m?'golden':d.ph?'salon':d.r==='china'?'china':d.r==='shatranj'?'baghdad':d.r==='india'?'india':'spain'}if(k.startsWith('mg-'))return 'golden';return 'salon'},
  page(k){const p=$('#mus-p');if(!p.hidden){p.hidden=true;$('#mus-btn').setAttribute('aria-expanded',false)}const s=this.of(k);if(s===this.set)return;this.set=s;if(this.playing)this.play(this.pick())},
  pick(){const L=MUSIC.S[this.set],f=L.filter(x=>!this.hist.includes(x));const x=(f.length?f:L.filter(x=>x!==this.id)).concat(L)[0];return x},
  // звук идёт через регулятор громкости: на айфоне громкость самой записи менять нельзя
  boot(){if(this.ctx||this.ctx===false)return;try{const C=window.AudioContext||window.webkitAudioContext;this.ctx=new C;this.out=this.ctx.createGain();this.out.gain.value=this.vol();this.out.connect(this.ctx.destination)}catch{this.ctx=false}},
  play(id){this.boot();if(this.ctx&&this.ctx.state==='suspended')this.ctx.resume();const old=this.el;if(old)this.fade(old,0,1.6,()=>{old.pause();old.removeAttribute('src');old.load()});
    const a=new Audio();a.preload='auto';a.src=ROOT+'music/'+id+'.mp3';this.el=a;this.id=id;this.hist=[...this.hist,id].slice(-Math.max(1,MUSIC.S[this.set].length-1));
    if(this.ctx)try{a.g=this.ctx.createGain();a.g.gain.value=0;this.ctx.createMediaElementSource(a).connect(a.g);a.g.connect(this.out)}catch{a.g=null}if(!a.g)a.volume=0;
    a.onended=()=>{if(this.el===a&&this.playing)this.play(this.pick())};a.onerror=()=>{if(this.el===a){this.el=null;if((this.bad=(this.bad||0)+1)<3)this.play(this.pick());else this.stop()}};
    this.playing=true;const p=a.play();if(p)p.then(()=>{this.bad=0;this.fade(a,1,2.6);this.show();if('mediaSession' in navigator)try{const t=MUSIC.T[id];navigator.mediaSession.metadata=new MediaMetadata({title:t[0],artist:t[2]||(t[1]===1?'Kevin MacLeod':'Musopen'),album:'History Chess'});navigator.mediaSession.setActionHandler('pause',()=>this.turn(false));navigator.mediaSession.setActionHandler('nexttrack',()=>this.play(this.pick()))}catch{}},e=>{if(this.el===a&&e.name==='NotAllowedError'){this.playing=false;this.el=null;this.arm();this.show()}})},
  fade(a,to,s,end){if(a.g){const t=this.ctx.currentTime,g=a.g.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(to,t+s)}else{const f=a.volume,t0=Date.now(),v=to*this.vol();clearInterval(a.tm);a.tm=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/s/1e3);try{a.volume=clamp(f+(v-f)*k,0,1)}catch{}if(k>=1)clearInterval(a.tm)},60)}if(end)setTimeout(end,s*1e3+80)},
  stop(){this.playing=false;const a=this.el;this.el=null;if(a)this.fade(a,0,.5,()=>{a.pause();a.removeAttribute('src');a.load()});this.show()},
  turn(on){S.set.mus=on;save();$$('.mu-t').forEach(e=>e.remove());if(on){if(!this.playing)this.play(this.pick())}else this.stop();this.show()},
  // ждём первого нажатия
  arm(){if(this.armed)return;this.armed=true;const f=e=>{if(e.target&&e.target.closest&&e.target.closest('#mus'))return;removeEventListener('click',f,true);removeEventListener('keydown',f,true);this.armed=false;if(!this.want()||this.playing)return;const first=S.set.mus==null&&!S.set.musT;this.play(this.pick());if(first)this.toast()};addEventListener('click',f,true);addEventListener('keydown',f,true)},
  toast(){S.set.musT=1;save();const d=document.createElement('div');d.className='mu-t';d.setAttribute('role','status');d.innerHTML=`<span>${T.mu.on}</span><button type="button">${T.mu.off}</button>`;document.body.append(d);$('button',d).onclick=()=>this.turn(false);setTimeout(()=>d.remove(),9000)},
  // короткий перебор струн за верное решение
  chime(n){if(!this.playing||!this.ctx||this.ctx.state!=='running')return;const t=this.ctx.currentTime+.05,N=n>2?[261.6,392,523.3,659.3,784,1046.5]:n>1?[392,523.3,659.3,784]:[523.3,784];N.forEach((f,i)=>{const o=this.ctx.createOscillator(),h=this.ctx.createOscillator(),g=this.ctx.createGain(),s=t+i*.085;o.type='triangle';o.frequency.value=f;h.type='sine';h.frequency.value=f*2;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.2,s+.012);g.gain.exponentialRampToValueAtTime(.0008,s+1.5);o.connect(g);h.connect(g);g.connect(this.out);o.start(s);h.start(s);o.stop(s+1.6);h.stop(s+1.6)})},

  by:t=>`${t[2]?t[2]+': ':''}“${t[0]}” ${t[1]===1?'Kevin MacLeod (incompetech.com), CC BY 4.0':'Musopen, CC0'}`,
  show(){const b=$('#mus-btn');if(!b||!T)return;$('#mus').classList.toggle('on',!!this.playing);b.setAttribute('aria-label',T.mu.btn);b.title=T.mu.btn;const p=$('#mus-p');if(p.hidden)return;
    $('#mu-on').checked=!!this.playing;$('#mu-now').innerHTML=this.playing&&this.id?`<b>${T.mu.now}</b> ${this.by(MUSIC.T[this.id])}`:'';$('#mu-next').hidden=!this.playing},
  panel(){const M=T.mu;$('#mus-p').innerHTML=`<label class="mu-r"><span>${M.play}</span><input type="checkbox" role="switch" id="mu-on"></label><label class="mu-v"><span>${M.vol}</span><input type="range" id="mu-v" min="0" max="100" step="5" value="${Math.round(this.vol()*100)}"></label><p id="mu-now" class="mu-n" aria-live="polite"></p><p>${btn('mu-next',M.other,'btn-line')}</p><label class="mu-r"><span>${M.auto}</span><input type="checkbox" role="switch" id="mu-a"${S.set.next===false?'':' checked'}></label>
      <details><summary>${M.all}</summary><p>${M.note}</p><ul>${Object.values(MUSIC.T).map(t=>`<li>${this.by(t)}</li>`).join('')}</ul><p>${M.cut} <a href="https://incompetech.com/" target="_blank" rel="noopener">incompetech.com</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener license">CC BY 4.0</a>, <a href="https://musopen.org/" target="_blank" rel="noopener">musopen.org</a></p></details>`;
    $('#mu-on').onchange=e=>this.turn(e.target.checked);$('#mu-v').oninput=e=>{S.set.vol=+e.target.value;save();if(this.ctx)this.out.gain.value=this.vol();else if(this.el)this.el.volume=this.vol()};$('#mu-next').onclick=()=>this.play(this.pick());$('#mu-a').onchange=e=>{S.set.next=e.target.checked;save();Flow.stop()};this.show()},
  init(){const box=$('#mus'),b=$('#mus-btn'),p=$('#mus-p'),open=on=>{p.hidden=!on;b.setAttribute('aria-expanded',on);if(on)this.panel()};b.onclick=()=>open(p.hidden);
    addEventListener('pointerdown',e=>{if(!p.hidden&&!box.contains(e.target))open(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){e.stopPropagation();open(false);b.focus()}},true);
    document.addEventListener('visibilitychange',()=>{const a=this.el;if(!a)return;if(document.hidden)a.pause();else if(this.playing)a.play().catch(()=>{})});if(this.want())this.arm()}
};

(function(){
'use strict';
var W=window,D=document,R=D.documentElement,SOLO=R.getAttribute('data-solo'),ONE=SOLO!==null?R.getAttribute('data-page'):'home';
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
var pages={},now='',ready={},run={},spot={};
[].forEach.call(D.querySelectorAll('.page'),function(p){pages[p.dataset.p]=p});
var top=D.querySelector('.top'),menu=D.getElementById('menu'),mb=D.querySelector('.mb');
W.PCG={page:function(id,f){run[id]=f;if(now===id&&!ready[id]){ready[id]=1;f(pages[id])}},calm:calm,phone:phone};
var OLD={tools:'what',bids:'what',markup:'what',pick:'what',deck3d:'what',numbers:'what',growth:'what',grow:'what',seats:'what',help:'what',fit:'who',talk:'contact',stats:'market',about:'jade',bio:'jade',why:'jade',decks:'work',projects:'work',photos:'work',travel:'fun',films:'fun',call:'contact',form:'contact',manufacturers:'trade',suppliers:'trade',speaking:'how',events:'how'};
function keep(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}}
function clean(id){if(!id||id==='main'||id==='menu')return ONE;if(pages[id]||D.getElementById(id))return id;id=OLD[id];return id&&(pages[id]||D.getElementById(id))?id:ONE}
function pageOf(id){if(pages[id])return id;var e=D.getElementById(id),p=e&&e.closest('.page');return p?p.dataset.p:ONE}
function script(id){var p=pages[id],s=p.dataset.js;if(!s)return;p.removeAttribute('data-js');s.split(' ').forEach(function(u){var e=D.createElement('script');e.src=u;e.async=false;D.body.appendChild(e)})}
function where(){try{return decodeURIComponent(location.hash.slice(1))}catch(e){return''}}
function mark(){if(!now||turning)return;var y=Math.round(W.scrollY);spot[now]=y;keep('pcg-y-'+now,y);if(SOLO===null)try{history.replaceState({y:y},'')}catch(e){}}
var pop=null,byBack=false,tapped=false,turning=false,tm=0;
function show(){
 var raw=where(),id=clean(raw),pg=pageOf(id),first=!now,moved=pg!==now,el=pages[pg],t=id!==pg?D.getElementById(id):null,y=pop;
 if(first){y=history.state&&typeof history.state.y==='number'?history.state.y:keep('pcg-at')===raw?+keep('pcg-y-'+pg)||0:null}
 else if(y===null&&byBack)y=spot[pg]!==undefined?spot[pg]:+keep('pcg-y-'+pg)||0;
 pop=null;byBack=false;if(menu&&!menu.hidden)setMenu(false);
 if(moved){
  if(now)pages[now].classList.remove('here');
  now=pg;el.classList.add('here');R.dataset.page=pg;D.title=el.dataset.title||D.title;
  [].forEach.call(D.querySelectorAll('.bar a,.menu a'),function(a){if(a.getAttribute('href')==='#'+pg)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  script(pg);if(run[pg]&&!ready[pg]){ready[pg]=1;run[pg](el)}
  W.dispatchEvent(new CustomEvent('pcg:page',{detail:pg}));
 }
 if(SOLO===null||t){if(y!==null)W.scrollTo({top:y,behavior:'instant'});else if(t)t.scrollIntoView({behavior:'instant',block:'start'});else if(!first||SOLO===null)W.scrollTo({top:0,behavior:'instant'})}
 if(moved&&!first&&tapped){var h=el.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.style.outline='none';h.focus({preventScroll:true})}}
 keep('pcg-at',raw);tapped=false;over();
}
var hero=0;function over(){if(!top||!now)return;var o=pages[now].querySelector('.open');var h=o&&o.querySelector('h1');top.classList.toggle('over',!!h&&h.getBoundingClientRect().top>top.offsetHeight+34&&(!menu||menu.hidden))}
W.addEventListener('scroll',function(){over();clearTimeout(tm);tm=setTimeout(mark,180)},{passive:true});W.addEventListener('pagehide',mark);
function setMenu(o){if(!menu)return;menu.hidden=!o;mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close the menu':'Menu');R.classList.toggle('locked',o);if(o)menu.scrollTop=0;over()}
function isHome(){return now==='home'||!pages.home}
D.addEventListener('click',function(e){
 if(!e.target.closest)return;if(e.target.closest('.mb')){setMenu(menu.hidden);return}
 var a=e.target.closest(SOLO!==null?'a[href^="#"],a.bk':'a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
 var h=a.getAttribute('href').slice(1);
 if(SOLO!==null){if(menu&&!menu.hidden)setMenu(false);if(a.matches('.bk')){if(D.referrer&&history.length>1&&D.referrer.split('#')[0]===new URL(SOLO||'./',location.href).href){e.preventDefault();history.back()}return}
  if(h&&!D.getElementById(h)){e.preventDefault();location.href=h==='home'?(SOLO||'./'):pageHref(h)}return}
 clearTimeout(tm);mark();
 if(a.matches('.bk')){if(came){e.preventDefault();history.back();return}byBack=true}else tapped=true;
 if('#'+h===location.hash||(h==='home'&&!location.hash)){e.preventDefault();show();return}
 if(pageOf(clean(h))!=='home'&&!isHome()){e.preventDefault();stay=true;location.replace('#'+h)}
});
function pageHref(h){return h}
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&menu&&!menu.hidden){setMenu(false);mb.focus()}
 if(e.key==='Tab'&&menu&&!menu.hidden){var L=[].slice.call(menu.querySelectorAll('a')).concat(mb),i=L.indexOf(D.activeElement);e.preventDefault();L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus()}});
W.addEventListener('resize',function(){if(menu&&!menu.hidden&&getComputedStyle(mb).display==='none')setMenu(false)});
var came=false,stay=false,lying=false;
W.addEventListener('popstate',function(e){if(lying){lying=false;unfilm();pop=null;return}pop=e.state&&typeof e.state.y==='number'?e.state.y:null});
W.addEventListener('hashchange',function(){
 var pg=pageOf(clean(where())),from=now;if(from&&pg!==from){if(!stay)came=from==='home'&&tapped}stay=false;
 if(!D.startViewTransition||calm||SOLO!==null||!now||pg===now||!tapped||D.visibilityState==='hidden')return show();
 turning=true;try{var v=D.startViewTransition(function(){show();turning=false});v.ready&&v.ready.catch(function(){});v.finished&&v.finished.catch(function(){})}catch(e){turning=false;show()}});
if(SOLO===null)try{history.scrollRestoration='manual'}catch(e){}
R.classList.add('js');show();
[].forEach.call(D.querySelectorAll('.deck'),function(el){
 var stage=el.querySelector('.stage'),cam=el.querySelector('.cam'),cv=cam.querySelector('canvas'),cx=cv.getContext('2d'),S=[].slice.call(el.querySelectorAll('.st[data-a]')),tags=[].slice.call(cam.querySelectorAll('.tag'));if(!cx)return;
 function nums(s){return (s||'').split(/[^\d.-]+/).filter(Boolean).map(Number)}
 var small=phone.matches,set=small?'t':'w',have=nums(el.dataset[set]),N=Math.max.apply(0,have)+1,F=nums(el.dataset.size),C=nums(el.dataset[small?'cutT':'cutW']),im=[],near=false,begun=false,raf=0,cur=null,want=0,last='',H=W.innerHeight,WW=W.innerWidth;
 C=C.length>3?C.map(function(v){return v/100}):[0,0,1,1];var FR=F[0]*C[2]/(F[1]*C[3]);[['--r',FR],['--cw',1/C[2]],['--ch',1/C[3]]].forEach(function(s){el.style.setProperty(s[0],s[1].toFixed(4))});
 var z0=nums(el.dataset.zoom),Z=z0[0]||1,ZX=(z0[1]||0)/100,ZY=(z0[2]||0)/100,ZA=z0[3]||0,ZB=z0[4]||1;
 var path=tags.map(function(t){var p=nums(t.dataset.p),o=[];for(var i=0;i+2<p.length;i+=3)o.push(p.slice(i,i+3));return o});
 function zoom(f){var u=f<=ZA?0:f>=ZB?1:(f-ZA)/(ZB-ZA);u=u*u*(3-2*u);return Z-(Z-1)*u}
 function size(){if(!cam.clientWidth)return;var d=Math.min(W.devicePixelRatio||1,small?3:2),w=Math.min(small?1200:1800,Math.round(cam.clientWidth*d));if(w===cv.width)return;cv.width=w;cv.height=Math.round(w/FR);last='';kick()}
 function begin(){if(begun)return;begun=true;var sd=navigator.connection&&navigator.connection.saveData,q=[],s={};[8,4,2,1].forEach(function(k){for(var i=0;i<have.length;i+=k)if(!s[i]){s[i]=1;q.push(have[i])}});if(sd)q=q.slice(0,Math.ceil(q.length/2));
  var busy=0;(function pump(){while(busy<6&&q.length)(function(i){busy++;var g=new Image();g.decoding='async';g.onload=function(){var ok=function(){im[i]=g;busy--;last='';kick();pump()};g.decode?g.decode().then(ok,ok):ok()};g.onerror=function(){busy--;pump()};g.src='seq/'+set+'-'+('0'+i).slice(-2)+'.webp'})(q.shift())})()}
 function goal(){var L=H*(small?.97:.6),n=S.length,r=S.map(function(s){return s.getBoundingClientRect().top});if(r[0]>=L)return 0;
  for(var i=n-1;i>=0;i--)if(r[i]<L){var a=+S[i].dataset.a,b=+S[i].dataset.b;if(calm)return Math.floor(b);var d=i<n-1?r[i+1]-r[i]:(S[i].offsetHeight+L-(small?stage.offsetHeight:H))*(small?.68:.58),p=(L-r[i])/d;return a+(b-a)*Math.min(1,p)}return 0}
 function got(i,d){for(;i>=0&&i<N;i+=d)if(im[i])return i;return-1}
 function view(z){var u=Z>1?(1-1/z)/(1-1/Z):0;return [C[0]+C[2]*ZX*u,C[1]+C[3]*ZY*u,C[2]/z,C[3]/z,u]}
 function blit(g,v){var w=g.naturalWidth,h=g.naturalHeight;cx.drawImage(g,v[0]*w,v[1]*h,v[2]*w,v[3]*h,0,0,cv.width,cv.height)}
 function draw(f){var a=got(Math.floor(f),-1),b=got(Math.ceil(f),1);if(a<0)a=b;if(b<0)b=a;if(a<0)return;var z=zoom(f),w=b>a?(f-a)/(b-a):0;w=w<.15?0:w>.85?1:(w-.15)/.7;var k=a+'|'+b+'|'+w.toFixed(2)+'|'+z.toFixed(4);if(k===last)return;last=k;
  var v=view(z);cx.globalAlpha=1;blit(im[a],v);if(w>0&&b!==a){cx.globalAlpha=w;blit(im[b],v);cx.globalAlpha=1}
  [['--z',1/v[2]],['--zh',1/v[3]],['--zx',100*v[0]/v[2]],['--zy',100*v[1]/v[3]],['--u',v[4]]].forEach(function(s){cam.style.setProperty(s[0],s[1].toFixed(4))});cam.classList.add('on')}
 function walk(t,p,f){if(!p.length)return;for(var i=0;i<p.length-1&&p[i+1][0]<f;)i++;var a=p[i],b=p[i+1]||a,w=b[0]>a[0]?Math.max(0,Math.min(1,(f-a[0])/(b[0]-a[0]))):0;t.style.setProperty('--a',(a[1]+(b[1]-a[1])*w).toFixed(2));t.style.setProperty('--b',(a[2]+(b[2]-a[2])*w).toFixed(2))}
 function loop(){raf=0;var d=want-cur;cur+=Math.abs(d)<.02||calm?d:d*.24;draw(cur);
  tags.forEach(function(t,i){var on=cur>=+t.dataset.a&&cur<=+t.dataset.b&&cam.classList.contains('on');if(on)walk(t,path[i],cur);t.classList.toggle('on',on)});if(cur!==want)kick()}
 function kick(){if(!raf&&near)raf=requestAnimationFrame(loop)}
 function on(){want=goal();if(cur===null)cur=want;kick()}
 new IntersectionObserver(function(e){near=e[e.length-1].isIntersecting;if(near){begin();on()}},{root:D,rootMargin:'160% 0px'}).observe(el);
 W.addEventListener('scroll',function(){if(near)on()},{passive:true});W.addEventListener('resize',function(){if(W.innerWidth!==WW||!small){small=phone.matches;WW=W.innerWidth;H=W.innerHeight}size();on()});W.addEventListener('pcg:page',function(){setTimeout(function(){size();on()},30)});size();
 PCG.deck={at:function(){return cur},want:function(){return want},ready:function(){return im.filter(Boolean).length+'/'+have.length}};
});
[].forEach.call(D.querySelectorAll('video.late'),function(v){if(calm||(navigator.connection&&navigator.connection.saveData))return;var box=v.closest('.ph');
 v.muted=true;v.addEventListener('playing',function(){v.classList.add('on')});
 new IntersectionObserver(function(e){if(e[e.length-1].isIntersecting&&!v.src){v.src=v.dataset.src;v.preload='auto';v.load()}},{root:D,rootMargin:'200% 0px'}).observe(box);
 new IntersectionObserver(function(e){if(!v.src)return;if(e[e.length-1].isIntersecting){var p=v.play();p&&p.catch(function(){})}else v.pause()},{threshold:.05}).observe(box)});
[].forEach.call(D.querySelectorAll('.map'),function(m){if(calm||!('IntersectionObserver'in W))return;m.classList.add('wait');
 var io=new IntersectionObserver(function(e){if(!e[e.length-1].isIntersecting)return;io.disconnect();m.classList.remove('wait');m.classList.add('run')},{threshold:.45});io.observe(m)});
var fb,fv,fg,fp,ff,fq=0,fl=[],fi=0;
function lift(){unfilm();if(lying){lying=false;try{history.back()}catch(e){}}}
function film(o){
 ff=o;fl=[].slice.call(pages[now].querySelectorAll('[data-film]'));fi=fl.indexOf(o);
 if(!fb){fb=D.createElement('div');fb.className='filmbox';fb.setAttribute('role','dialog');fb.setAttribute('aria-modal','true');fb.hidden=true;
  fb.innerHTML='<video playsinline></video><div class="fbar"><button type="button" data-f="play"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ft" cx="32" cy="32" r="28"/><circle class="fg" pathLength="1" cx="32" cy="32" r="28" transform="rotate(-90 32 32)"/><path class="pl" d="M26.5 20.5L45 32L26.5 43.5Z"/><path class="pa" d="M26 22V42M38 22V42"/></svg></button><p></p><a class="fend" href="tel:+13035509558">Call 303-550-9558</a><button type="button" data-f="next">Next film</button><button type="button" data-f="close">Close</button></div>';
  D.body.appendChild(fb);fv=fb.firstChild;fg=fb.querySelector('.fg');fp=fb.querySelector('[data-f="play"]');
  ['play','playing','pause','ended'].forEach(function(e){fv.addEventListener(e,state)});fv.addEventListener('click',flip)}
 clearTimeout(tm);mark();fb.hidden=false;R.classList.add('locked');reel(fi);fp.focus({preventScroll:true});if(!lying)try{history.pushState({over:1},'');lying=true}catch(e){}
}
function reel(i){var x=fl[fi=i%fl.length].dataset,b=(SOLO||'')+'films/'+x.film,n=x.title||'Film';fb.setAttribute('aria-label',n);fb.querySelector('p').textContent=n;fg.style.strokeDashoffset=1;fv.poster=b+'.webp';fv.src=b+'.mp4';flip()}
function flip(){if(fv.paused||fv.ended){var a=fv.play();if(a&&a.catch)a.catch(state)}else fv.pause()}
function state(){if(!fv)return;var on=!fv.paused&&!fv.ended;fb.classList.toggle('on',on);fb.classList.toggle('end',fv.ended);fp.setAttribute('aria-label',on?'Pause':fv.ended?'Play again':'Play');cancelAnimationFrame(fq);if(on)fq=requestAnimationFrame(turn);else ring()}
function ring(){var d=fv.duration;fg.style.strokeDashoffset=d?Math.max(0,1-fv.currentTime/d):1}
function turn(){ring();if(!fb.hidden)fq=requestAnimationFrame(turn)}
function unfilm(){if(!fb||fb.hidden)return;fv.pause();fb.hidden=true;fb.classList.remove('on');cancelAnimationFrame(fq);fv.removeAttribute('src');fv.load();R.classList.remove('locked');if(ff)ff.focus({preventScroll:true})}
D.addEventListener('click',function(e){if(!e.target.closest)return;var o=e.target.closest('[data-film]'),x=e.target.closest('.filmbox [data-f]');if(o){e.preventDefault();film(o)}else if(x){var w=x.dataset.f;w==='close'?lift():w==='next'?reel(fi+1):flip()}});
D.addEventListener('keydown',function(e){if(!fb||fb.hidden)return;if(e.key==='Escape')lift();else if(e.key===' '&&e.target!==fp&&!e.target.matches('[data-f]')){e.preventDefault();flip()}else if(e.key==='Tab'){var L=[].filter.call(fb.querySelectorAll('button,.fend'),function(x){return x.offsetParent}),i=L.indexOf(D.activeElement);e.preventDefault();L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus()}});
W.addEventListener('hashchange',unfilm);
})();
(function(){
'use strict';
var W=window,D=document,F=D.getElementById('ask');if(!F)return;
var $=function(i){return D.getElementById(i)},POST=F.getAttribute('data-post'),X=F.dataset,send=$('f-send'),txt=$('f-text'),note=$('f-note'),want=$('f-want'),box=F.closest('section'),t0=Date.now(),busy=false;
var OK=/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/,enc=encodeURIComponent;
function kind(){var r=F.querySelector('[name=who]:checked');return r?r.dataset.k:'company'}
function all(){
 var a={},r=F.querySelector('[name=who]:checked'),s=F.querySelector('[name=sales]:checked');
 ['name','company','email','phone','want'].forEach(function(k){a[k]=$('f-'+k).value.trim()});
 a.who=r?r.value:'';a.sales=s&&kind()==='company'?s.value:'';return a}
function words(a,n){return[a.name&&'Name: '+a.name,a.company&&'Company: '+a.company,a.who,a.sales&&'Yearly sales: '+a.sales,a.email&&'Email: '+a.email,a.phone&&'Phone: '+a.phone].filter(Boolean).join(n)+(a.want?n+n+a.want.replace(/\r?\n/g,n):'')}
function title(a){var b=a.company||a.name,c=[a.who,a.sales].filter(Boolean).join(', ');return b&&c?b+': '+c:b||c||X.subject}
function write(){
 var a=all(),k=kind();F.classList.toggle('other',k!=='company');$('q-want').textContent=X[k];want.parentNode.setAttribute('data-v',want.value);
 send.href='mailto:'+X.mail+'?subject='+enc(title(a))+'&body='+enc(words(a,'\r\n'));txt.href='sms:'+X.sms+'?&body='+enc(words(a,'\n'));return a}
function mark(k,t){var e=$('f-'+k),b=e.closest('.fi');b.classList.toggle('bad',!!t);if(t)e.setAttribute('aria-invalid','true');else e.removeAttribute('aria-invalid');var m=$('e-'+k);if(m.textContent!==t)m.textContent=t}
function good(k){var v=$('f-'+k).value.trim();return k==='email'?OK.test(v):!!v}
function check(list){var first=null;list.forEach(function(k){var g=good(k);mark(k,g?'':(k==='email'&&$('f-email').value.trim()&&X.bademail)||X['no'+k]);if(!g&&!first)first=k});if(first)go(first);return!first}
function go(k){var e=$('f-'+k);e.focus({preventScroll:true});e.closest('.fi').scrollIntoView({block:'center',behavior:PCG.calm?'instant':'smooth'})}
F.addEventListener('input',function(e){write();var k=e.target.name;if(e.target.hasAttribute('aria-invalid')&&good(k))mark(k,'')});
F.addEventListener('change',write);
F.addEventListener('submit',function(e){e.preventDefault()});
F.addEventListener('keydown',function(e){if(e.key!=='Enter'||e.isComposing||!e.target.matches('.fi input'))return;e.preventDefault();var L=[].slice.call(F.querySelectorAll('.fi input,.fi textarea')),n=L[L.indexOf(e.target)+1];if(n)n.focus()});
send.addEventListener('click',function(e){var a=write();if(busy||!check(['name','email'])){e.preventDefault();return}if(POST){e.preventDefault();post(a)}else mailed()});
txt.addEventListener('click',function(e){write();if(!check(['name']))e.preventDefault()});
if(POST){send.setAttribute('role','button');send.addEventListener('keydown',function(e){if(e.key===' '){e.preventDefault();send.click()}})}
function mailed(){
 if(!matchMedia('(hover:hover) and (pointer:fine)').matches){note.textContent=X.after;return}
 var end=function(){clearTimeout(wait);W.removeEventListener('blur',left);D.removeEventListener('visibilitychange',left)},left=function(){end();note.textContent=X.after},wait=setTimeout(function(){end();fail()},3000);
 note.textContent='';W.addEventListener('blur',left);D.addEventListener('visibilitychange',left)}
function post(a){
 busy=true;var say=send.textContent,c=W.AbortController?new AbortController():null,stop=setTimeout(function(){if(c)c.abort()},20000);
 send.textContent=X.sending;send.setAttribute('aria-disabled','true');F.classList.add('busy');note.textContent='';
 a.leave_empty=$('f-leave').value;a.t=Math.round((Date.now()-t0)/1000);
 fetch(POST,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(a),signal:c?c.signal:undefined}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(r.ok&&j.ok)return done();if(j.need&&$('e-'+j.need)){mark(j.need,X['no'+j.need]);go(j.need);return}throw 0})}).catch(fail).then(function(){clearTimeout(stop);busy=false;send.textContent=say;send.removeAttribute('aria-disabled');F.classList.remove('busy')})}
function done(){var g=$('got');box.classList.add('sent');g.hidden=false;box.scrollIntoView({block:'start',behavior:'instant'});g.focus({preventScroll:true})}
function fail(){note.textContent='';note.appendChild(D.createTextNode(X.failed));note.appendChild(D.createElement('br'));[[send,X.mail],[txt,txt.textContent]].forEach(function(x){var l=D.createElement('a');l.href=x[0].href;l.textContent=x[1];note.appendChild(l)});note.scrollIntoView({block:'nearest',behavior:PCG.calm?'instant':'smooth'});note.focus({preventScroll:true})}
D.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[data-who]'),r=l&&$('who-'+l.dataset.who);if(r&&!r.checked){r.checked=true;write()}});
write();
try{var bar=D.querySelector('.top');new IntersectionObserver(function(e){bar.classList.toggle('form',e[e.length-1].isIntersecting)},{root:D,rootMargin:'-25% 0px -45% 0px'}).observe(box)}catch(e){}
})();

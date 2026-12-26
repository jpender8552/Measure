(function(){
'use strict';
var W=window,D=document,R=D.documentElement,main=D.getElementById('main'),BRAND='Pender Consulting Group',SOLO=R.getAttribute('data-solo');   // SOLO: on his own domain every page is a real page; the value is the way back to the first folder
var pages={},order=[],places={},now='',tapped=false,ready={},run={};
[].forEach.call(D.querySelectorAll('.page'),function(p){pages[p.dataset.p]=p;order.push(p.dataset.p)});
var top=D.querySelector('.top'),menu=D.getElementById('menu'),mb=D.querySelector('.mbtn');
W.PCG={page:function(id,f){run[id]=f;if(now===id&&!ready[id]){ready[id]=1;f(pages[id])}},calm:matchMedia('(prefers-reduced-motion:reduce)').matches,
 seen:function(el,f,m){if(!('IntersectionObserver'in W)){f(el);return}var o=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){o.disconnect();f(el)}})},{threshold:m||.25});o.observe(el)}};
function pageOf(id){if(!id||id==='main'||id==='menu')return order[0];if(pages[id])return id;var e=D.getElementById(id),p=e&&e.closest('.page');return p?p.dataset.p:null}
function script(id){var p=pages[id],s=p.dataset.js;if(!s)return;p.removeAttribute('data-js');s.split(' ').forEach(function(u){var e=D.createElement('script');e.src=u;e.async=false;D.body.appendChild(e)})}
function wake(p){if(p)[].forEach.call(p.querySelectorAll('img[data-now]'),function(g){g.removeAttribute('data-now');g.loading='eager'})}
function warm(e){if(SOLO!==null)return;var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href').length>1)wake(pages[pageOf(a.getAttribute('href').slice(1))])}
D.addEventListener('pointerover',warm,{passive:true});D.addEventListener('pointerdown',warm,{passive:true});D.addEventListener('focusin',warm);
function show(){
 var id=decodeURIComponent(location.hash.slice(1)),pg=pageOf(id);if(!pg){if(now)return;pg=order[0]}
 var moved=pg!==now,first=!now,el=pages[pg];
 if(moved){
  if(menu&&!menu.hidden)setMenu(false);
  if(now){places[now]=W.scrollY;pages[now].classList.remove('here')}
  now=pg;el.classList.add('here');wake(el);R.dataset.page=pg;R.classList.toggle('nocall',el.hasAttribute('data-nc'));R.classList.toggle('nocallw',el.dataset.nc==='wide');
  D.title=el.dataset.title||BRAND;
  var tk=D.querySelector('.talk');if(tk&&SOLO===null){if(pg==='talk')tk.setAttribute('aria-current','page');else tk.removeAttribute('aria-current')}
  head();
  [].forEach.call(D.querySelectorAll('.bar a,.mg'),function(n){n.classList.toggle('on',n.dataset.g===el.dataset.g)});
  if(SOLO===null)[].forEach.call(D.querySelectorAll('.bar a,.menu a,.foot a'),function(a){if(a.getAttribute('href')==='#'+pg)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  [].forEach.call(el.querySelectorAll('img.zoom:not([tabindex])'),function(g){g.tabIndex=0;g.setAttribute('role','button')});
  script(pg);if(run[pg]&&!ready[pg]){ready[pg]=1;run[pg](el)}
  W.dispatchEvent(new Event('resize'));W.dispatchEvent(new CustomEvent('pcg:page',{detail:pg}));
 }
 var t=id&&id!==pg&&pages[id]===undefined?D.getElementById(id):null;
 if(t&&(tapped||first))t.scrollIntoView({behavior:'instant',block:'start'});
 else if(SOLO!==null)first=true;
 else if(moved)W.scrollTo({top:tapped||first?0:places[pg]||0,behavior:'instant'});
 else if(tapped)W.scrollTo({top:0,behavior:'instant'});
 if(moved&&!first&&tapped){var h=el.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.style.outline='none';h.focus({preventScroll:true})}}
 tapped=false;
}
var last=0;function head(){if(!top||!now)return;var y=W.scrollY;top.classList.toggle('over',y<(+pages[now].dataset.till||40)&&pages[now].hasAttribute('data-over')&&(!menu||menu.hidden));last=y}
W.addEventListener('scroll',head,{passive:true});
function setMenu(o){if(!menu)return;menu.hidden=!o;mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close the menu':'Menu');if(top)top.classList.toggle('over',!o&&!!pages[now]&&W.scrollY<(+pages[now].dataset.till||40)&&pages[now].hasAttribute('data-over'));R.classList.toggle('locked',o);
 if(o)menu.scrollTop=0}
D.addEventListener('click',function(e){
 var c=e.target.closest;if(!c)return;
 if(e.target.closest('.mbtn')){setMenu(menu.hidden);return}
 var a=e.target.closest('a[href^="#"]');
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;
 if(SOLO!==null){var h=a.getAttribute('href').slice(1);if(h&&!D.getElementById(h)&&/^[a-z0-9-]+$/.test(h)){e.preventDefault();location.href=h==='home'?(SOLO||'./'):SOLO+h+'/'}if(menu&&!menu.hidden)setMenu(false);return}
 if(menu&&!menu.hidden)setMenu(false);
 tapped=!a.matches('.crumb,.bk');if(a.getAttribute('href')===location.hash){e.preventDefault();show()}
});
D.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(menu&&!menu.hidden){setMenu(false);mb.focus()}});
W.addEventListener('resize',function(){if(menu&&!menu.hidden&&getComputedStyle(mb).display==='none')setMenu(false)});
function turnpage(){var id=decodeURIComponent(location.hash.slice(1)),pg=pageOf(id);
 if(!D.startViewTransition||W.PCG.calm||SOLO!==null||!now||!pg||pg===now||D.visibilityState==='hidden')return show();
 try{var v=D.startViewTransition(show);v.ready&&v.ready.catch(function(){});v.finished&&v.finished.catch(function(){})}catch(e){show()}}
W.addEventListener('hashchange',turnpage);
var box,strip,back;
var over=false;
function lay(){if(!over)try{history.pushState({over:1},'');over=true}catch(e){}}
function lift(){unview();unfilm();if(over){over=false;try{history.back()}catch(e){}}}
W.addEventListener('popstate',function(){over=false;unview();unfilm()});
function round(e,L){L=[].filter.call(L,function(x){return x.offsetParent&&!x.disabled});var i=L.indexOf(D.activeElement);e.preventDefault();L[(i+(e.shiftKey?-1:1)+L.length)%L.length].focus()}
function pics(){return[].filter.call(pages[now].querySelectorAll('img.zoom'),function(g){return g.offsetWidth>0})}
function view(i){
 var L=pics();back=L[i];
 if(!box){box=D.createElement('div');box.className='viewer';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Pictures');box.hidden=true;
  box.innerHTML='<div class="vs" tabindex="0"></div><div class="vb"><p></p><button type="button" data-v="-1">Back</button><button type="button" data-v="1">Next</button><button type="button" data-v="0">Close</button></div>';D.body.appendChild(box);strip=box.firstChild;
  var tm;strip.addEventListener('scroll',function(){clearTimeout(tm);tm=setTimeout(cap,90)})}
 strip.innerHTML='';L.forEach(function(m){var f=D.createElement('figure'),g=D.createElement('img');g.alt=m.alt;g.dataset.cap=m.dataset.cap||m.alt;g.decoding='async';g.dataset.src=m.dataset.big||m.currentSrc||m.src;f.appendChild(g);strip.appendChild(f)});
 box.hidden=false;R.classList.add('locked');strip.scrollTo({left:strip.clientWidth*i,behavior:'instant'});cap();box.querySelector('[data-v="0"]').focus();lay();
}
function cap(){var i=Math.round(strip.scrollLeft/strip.clientWidth),k=strip.children;[i,i+1,i-1].forEach(function(n){var g=k[n]&&k[n].firstChild;if(g&&!g.getAttribute('src'))g.src=g.dataset.src});if(k[i])box.querySelector('p').textContent=k[i].firstChild.dataset.cap;box.querySelector('[data-v="-1"]').disabled=i<1;box.querySelector('[data-v="1"]').disabled=i>k.length-2}
function unview(){if(!box||box.hidden)return;box.hidden=true;R.classList.remove('locked');if(back){back.focus&&back.focus({preventScroll:true})}}
function step(d){strip.scrollTo({left:strip.scrollLeft+d*strip.clientWidth,behavior:PCG.calm?'instant':'smooth'})}
D.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('img.zoom');if(g){view(pics().indexOf(g));return}
 var v=e.target.closest&&e.target.closest('.viewer [data-v]');if(v){v.dataset.v==='0'?lift():step(+v.dataset.v)}});
D.addEventListener('keydown',function(e){if(box&&!box.hidden){if(e.key==='Escape')lift();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);if(e.key==='Tab')round(e,box.querySelectorAll('button'));return}if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('img.zoom')){e.preventDefault();e.target.click()}});
W.addEventListener('hashchange',unview);
var fb,fv,fg,fr,fp,ff,fq=0,fl=[],fi=0;
function film(o){
 ff=o;fl=[].slice.call(pages[now].querySelectorAll('[data-film]'));fi=fl.indexOf(o);
 if(!fb){fb=D.createElement('div');fb.className='filmbox';fb.setAttribute('role','dialog');fb.setAttribute('aria-modal','true');fb.hidden=true;
  fb.innerHTML='<video playsinline></video><div class="fbar"><button type="button" data-f="play"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="ft" cx="32" cy="32" r="28"/><circle class="fg" pathLength="1" cx="32" cy="32" r="28" transform="rotate(-90 32 32)"/><path class="pl" d="M26.5 20.5L45 32L26.5 43.5Z"/><path class="pa" d="M26 22V42M38 22V42"/></svg></button><p></p><a class="fend" href="tel:+13035509558">Call 303-550-9558</a><button type="button" data-f="next">Next film</button><button type="button" data-f="close">Close</button></div>';
  D.body.appendChild(fb);fv=fb.firstChild;fg=fb.querySelector('.fg');fp=fb.querySelector('[data-f="play"]');
  ['play','playing','pause','ended'].forEach(function(e){fv.addEventListener(e,state)});fv.addEventListener('click',flip)}
 fb.querySelector('[data-f="next"]').hidden=fl.length<2;fb.hidden=false;R.classList.add('locked');reel(fi);fp.focus({preventScroll:true});lay();
}
function reel(i){var x=fl[fi=i%fl.length].dataset,b=(SOLO||'')+'films/'+x.film,n=x.title||'Film';fb.setAttribute('aria-label',n);fb.querySelector('p').textContent=n;fg.style.strokeDashoffset=1;fv.poster=b+'.webp';fv.src=b+'.mp4';flip()}
function flip(){if(fv.paused||fv.ended){var a=fv.play();if(a&&a.catch)a.catch(state)}else fv.pause()}
function state(){if(!fv)return;var on=!fv.paused&&!fv.ended;fb.classList.toggle('on',on);fb.classList.toggle('end',fv.ended);fp.setAttribute('aria-label',on?'Pause':fv.ended?'Play again':'Play');cancelAnimationFrame(fq);if(on)fq=requestAnimationFrame(turn);else ring()}
function ring(){var d=fv.duration;fg.style.strokeDashoffset=d?Math.max(0,1-fv.currentTime/d):1}
function turn(){ring();if(!fb.hidden)fq=requestAnimationFrame(turn)}
function unfilm(){if(!fb||fb.hidden)return;fv.pause();fb.hidden=true;fb.classList.remove('on');cancelAnimationFrame(fq);fv.removeAttribute('src');fv.load();R.classList.remove('locked');if(ff)ff.focus({preventScroll:true})}
D.addEventListener('click',function(e){var c=e.target.closest;if(!c)return;var o=e.target.closest('[data-film]'),x=e.target.closest('.filmbox [data-f]');if(o){e.preventDefault();film(o)}else if(x){var w=x.dataset.f;w==='close'?lift():w==='next'?reel(fi+1):flip()}});
D.addEventListener('keydown',function(e){if(!fb||fb.hidden)return;if(e.key==='Escape')lift();else if(e.key===' '&&e.target!==fp&&!e.target.matches('[data-f]')){e.preventDefault();flip()}else if(e.key==='Tab')round(e,fb.querySelectorAll('button,.fend'))});
W.addEventListener('hashchange',unfilm);
var rg,rv;
D.addEventListener('pointerdown',function(e){var t=e.target;rg=t.matches&&t.matches('input[type=range]')?t:null;if(rg)rv=rg.value},true);
D.addEventListener('pointercancel',function(){if(rg&&rg.value!==rv){rg.value=rv;rg.dispatchEvent(new Event('input',{bubbles:true}))}rg=null},true);
if(SOLO===null)try{history.scrollRestoration='manual'}catch(e){}
R.classList.add('js');show();
})();

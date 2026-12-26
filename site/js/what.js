PCG.page('what',function(el){
'use strict';
var $=function(s){return el.querySelector(s)},A=function(s){return [].slice.call(el.querySelectorAll(s))};
var W=['','one','two','three','four','five','six','seven','eight','nine','ten'],g=$('.w-g'),st=$('.w-st'),tr=$('.w-tr'),ring=$('.w-ring'),H=A('.w-h'),M=$('[data-w=m]'),G=$('[data-w=d]'),Q=$('.w-q'),n=3,base=3;
var MORE={4:'33% more sales.',5:'67% more sales.'};
function said(){return n===3?'You bid ten jobs. You sign three.':MORE[n]?'You bid ten. You sign '+W[n]+'. '+MORE[n]:'You sign '+W[n]+' of ten? Your price is too\u00a0low.'}
function money(k){return '$'+String(Math.round(10*base*k/3)/10)+' million'}
function set(k){k=Math.max(3,Math.min(10,k));if(k===n)return;n=k;g.classList.add('w-did');paint()}
function paint(){
 H.forEach(function(h,i){h.classList.toggle('on',i<n);h.classList.toggle('w-nx',i===n)});
 M.textContent=money(n);G.textContent=n;Q.textContent=said();g.style.setProperty('--e',n===7?'1.2cqi':'0cqi');
 ring.setAttribute('aria-valuenow',n);ring.setAttribute('aria-valuetext','You sign '+W[n]+'. '+money(n)+' a year')}
function own(){var v=+PCG.sales;if(!v)try{v=+sessionStorage.getItem('pcg-sales')}catch(e){}v=v>0?Math.max(1,Math.min(20,v)):3;if(v===base)return;base=v;n=3;paint();rest()}
function go(){tr.classList.add('w-go');g.classList.add('w-mv')}
function rest(){tr.classList.remove('w-go');g.classList.remove('w-mv');g.style.setProperty('--p',(n-.5)/10)}
function at(x){var r=tr.getBoundingClientRect(),p=(x-r.left)/r.width;
 set(Math.round(p*10+.5));
 if(p<.25)p=.25-(1-Math.exp(-(.25-p)*5))*.05;g.style.setProperty('--p',Math.min(.95,p).toFixed(4))}
var drag=null;
tr.addEventListener('pointerdown',function(e){if(e.button)return;drag={id:e.pointerId,x:e.clientX,on:e.pointerType==='mouse'||e.target.closest('.w-ring')};if(drag.on){go();at(e.clientX)}try{tr.setPointerCapture(e.pointerId)}catch(x){}});
tr.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;if(!drag.on&&Math.abs(e.clientX-drag.x)>5){drag.on=1;go()}if(drag.on)at(e.clientX)});
tr.addEventListener('pointerup',function(e){if(!drag)return;at(e.clientX);drag=null;rest()});
tr.addEventListener('pointercancel',function(){drag=null;rest()});
ring.addEventListener('keydown',function(e){var d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:2,PageDown:-2}[e.key],k=e.key==='Home'?3:e.key==='End'?10:d?n+d:0;if(!k)return;e.preventDefault();set(k);rest()});
function house(x,y){for(var i=0;i<H.length;i++){var r=H[i].getBoundingClientRect();if(x>=r.left&&x<r.right&&y>=r.top-4&&y<r.bottom+4)return i+1}return 0}
var s=null;own();window.addEventListener('pcg:page',function(e){if(e.detail==='what')own()});
function pick(e){var k=house(e.clientX,e.clientY);if(k){set(k);rest()}}
st.addEventListener('pointerdown',function(e){if(!e.button)s={x:e.clientX,on:0}});
st.addEventListener('pointermove',function(e){if(!s)return;if(!s.on&&Math.abs(e.clientX-s.x)>8){s.on=1;try{st.setPointerCapture(e.pointerId)}catch(x){}}if(s.on)pick(e)});
st.addEventListener('pointerup',function(e){if(s)pick(e);s=null});st.addEventListener('pointercancel',function(){s=null});
var B=$('.w-b'),I=A('.w-p i'),pos=null,cur=I.map(function(){return 0}),run=0;
if(!PCG.calm){
 if(B.getBoundingClientRect().top>innerHeight*.8){B.classList.add('whole');PCG.seen(B,function(){B.classList.remove('whole')},.5)}
 var step=function(){var busy=false,amp=Math.min(B.clientHeight*(innerWidth<901?.13:.075),parseFloat(getComputedStyle(B).marginTop)-4);
  for(var i=0;i<100;i++){var t=pos===null?0:-amp*Math.exp(-Math.pow((i+.5-pos)/5.2,2)),d=t-cur[i];if(Math.abs(d)>.12){cur[i]+=d*(pos===null?.16:.42);busy=true;I[i].style.setProperty('--y',cur[i].toFixed(1))}else if(cur[i]!==t){cur[i]=t;I[i].style.setProperty('--y',t.toFixed(1))}}
  run=busy?requestAnimationFrame(step):0;if(!busy&&pos===null)B.classList.remove('w-on')};
 var touch=function(x){var r=B.getBoundingClientRect();pos=(x-r.left)/r.width*100;B.classList.add('w-on');if(!run)run=requestAnimationFrame(step)};
 var off=function(){pos=null;if(!run)run=requestAnimationFrame(step)};
 B.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')touch(e.clientX)});B.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')off()});
 ['touchstart','touchmove'].forEach(function(t){B.addEventListener(t,function(e){touch(e.touches[0].clientX)},{passive:true})});
 ['touchend','touchcancel'].forEach(function(t){B.addEventListener(t,off,{passive:true})});
}
var S=$('.w-is'),nar=function(){return innerWidth<901},O=$('.w-o2'),IN=A('.w-i input'),LB=A('.w-i label'),was=null;
function knob(now){var i=IN.findIndex(function(x){return x.checked});O.style.visibility=i<0?'hidden':'';if(i<0)return;var r=LB[i].getBoundingClientRect(),q=O.offsetParent;if(!q)return;if(now)O.style.transition='none';O.style.transform='translateY('+(r.top+r.height/2-q.getBoundingClientRect().top).toFixed(1)+'px)';if(now){O.offsetTop;O.style.transition=''}}
function first(){if(!nar()&&!IN.some(function(x){return x.checked}))IN[0].checked=true;knob(true)}
if(nar())IN[0].checked=false;S.classList.add('live');first();window.addEventListener('resize',first);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){knob(true)});
LB.forEach(function(l,i){
 IN[i].addEventListener('keydown',function(e){if(e.key===' '&&nar()&&IN[i].checked){e.preventDefault();IN[i].checked=false;knob()}});
 l.addEventListener('pointerdown',function(){was={l:l,y:l.getBoundingClientRect().top}});
 l.addEventListener('click',function(e){if(nar()&&IN[i].checked){e.preventDefault();IN[i].checked=false;was=null;knob()}});
 l.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&!nar()&&!IN[i].checked){IN[i].checked=true;knob()}});
});
IN.forEach(function(x){x.addEventListener('change',function(){knob();if(!was||innerWidth>900){was=null;return}var d=was.l.getBoundingClientRect().top-was.y;if(Math.abs(d)>1)window.scrollBy({top:d,behavior:'instant'});was=null;
 var o=x.parentNode.querySelector('.w-s').getBoundingClientRect(),u=Math.min(o.bottom-innerHeight,o.top-130);if(u>1)window.scrollBy({top:u,behavior:PCG.calm?'instant':'smooth'})})});
});

PCG.page('bids',function(p){
 var $=function(s){return p.querySelector(s)},all=function(s){return [].slice.call(p.querySelectorAll(s))};
 var open=$('.b-open'),box=$('.b-img'),pic=box.querySelector('img'),rings=all('.b-r'),reels=all('.b-w'),label=$('.b-lb'),say=$('.b-tx'),after=$('.b-after'),live=$('.b-live');
 var first=[label.textContent,say.innerHTML],on=[],touched=false,door=0,move=!PCG.calm&&!!rings[0].animate;
 function isOn(b){return on.indexOf(b)>-1}
 function left(){return (40-on.reduce(function(t,x){return t+ +x.dataset.c},0)).toFixed(1)}
 function draw(b){
  var m=left(),n=b&&b.dataset.n,out=b&&isOn(b),h=document.createElement('b'),s;
  m.replace('.','').split('').forEach(function(d,i){reels[i].style.setProperty('--v',d)});
  label.textContent=on.length?'It came in at':first[0];
  clearTimeout(door);after.hidden=true;say.hidden=false;
  if(!on.length){say.innerHTML=first[1];live.textContent='40% margin';return}
  if(!b){live.textContent='It came in at '+m+'%';if(on.length===5){say.hidden=true;after.hidden=false}else{h.textContent=5-on.length+' to go.';say.textContent=' Tap the rest.';say.insertBefore(h,say.firstChild)}return}
  h.textContent=n+(out?', '+b.pts+' points.':'.');s=out?b.dataset.s:'Back in the bid.';
  say.textContent=' '+s;say.insertBefore(h,say.firstChild);
  live.textContent=h.textContent+' '+s+' It came in at '+m+'%';
  if(on.length===5)door=setTimeout(function(){say.hidden=true;after.hidden=false},3200);
 }
 function piece(b){
  var o=open.getBoundingClientRect(),r=b.getBoundingClientRect(),g=box.getBoundingClientRect(),c=Math.max(5,Math.min(9,innerWidth*.0036));
  var d=document.createElement('i'),k=document.createElement('i'),w=r.width-2*c;d.className='b-fall';
  d.style.cssText='left:'+(r.left-o.left+c)+'px;top:'+(r.top-o.top+c)+'px;width:'+w+'px;height:'+w+'px';
  k.style.cssText='background-size:'+g.width+'px '+g.height+'px;background-position:'+(g.left-r.left-c)+'px '+(g.top-r.top-c)+'px';
  k.style.backgroundImage='url("'+(pic.currentSrc||pic.src)+'")';d.appendChild(k);open.appendChild(d);
  return {d:d,k:k,w:w,down:o.bottom-r.bottom+c,right:o.right-r.left}
 }
 function fall(b){
  b.classList.add('out');if(!move)return;
  var q=piece(b),T=1150,y=function(v,s){return 'translateY('+v+'px)'+(s?' scale('+s+')':'')},D=q.down,up=Math.min(D*.16,90),dn='cubic-bezier(.33,0,.67,.33)',go='cubic-bezier(.33,.67,.67,1)';
  q.d.animate([{transform:y(0,1),easing:'ease-out'},{transform:y(-10,1.07),offset:.11,easing:dn},{transform:y(D,1),offset:.47,easing:go},{transform:y(D-up,1),offset:.6,easing:dn},{transform:y(D,1),offset:.73},{transform:y(D,1)}],{duration:T,fill:'both'});
  var x={duration:T,fill:'both',easing:'cubic-bezier(.5,.02,.75,.6)'},t=q.right/(Math.PI*q.w)*360;
  q.k.animate([{transform:'none'},{transform:'rotate('+t+'deg)'}],x);
  var a=q.d.animate([{translate:'0 0'},{translate:q.right+'px 0'}],x);a.onfinish=a.oncancel=function(){q.d.remove()};
 }
 function rise(b){
  if(!move){b.classList.remove('out');return}
  var q=piece(b);q.k.animate([{transform:'rotate(-110deg)'},{transform:'none'}],{duration:460,easing:'cubic-bezier(.2,.7,.3,1)'});
  var a=q.d.animate([{transform:'translateY('+(q.down+q.w+20)+'px)',easing:'cubic-bezier(.2,.75,.35,1)'},{transform:'translateY(-9px) scale(1.06)',offset:.8,easing:'ease-in'},{transform:'none'}],{duration:460});
  a.onfinish=a.oncancel=function(){q.d.remove();if(!isOn(b))b.classList.remove('out')};
 }
 function save(){PCG.out=on.map(key).join('');try{sessionStorage.setItem('pcg-out',PCG.out)}catch(e){}}
 function key(b){return /b-([a-z])\b/.exec(b.className.replace('b-r',''))[1]}
 function kept(){var s=PCG.out;if(s==null)try{s=sessionStorage.getItem('pcg-out')}catch(e){}return s||''}
 function from(all){
  var s=all?'lspbt':kept();if(on.map(key).sort().join('')===s.split('').sort().join(''))return;
  on=[];rings.forEach(function(b){var o=s.indexOf(key(b))>-1;if(o)on.push(b);b.classList.toggle('out',o);b.setAttribute('aria-pressed',o)});
  touched=touched||!!on.length;draw();if(all)save();
 }
 function tap(b){
  var k=on.indexOf(b),was=left();if(k>-1)on.splice(k,1);else on.push(b);b.pts=(was-left()).toFixed(1);
  b.setAttribute('aria-pressed',k<0);if(k<0)fall(b);else rise(b);
  save();setTimeout(function(){draw(b)},k<0&&move?120:0);
 }
 rings.forEach(function(b){b.addEventListener('click',function(){touched=true;tap(b)})});
 $('.b-back').addEventListener('click',function(){
  var l=on.slice().reverse();rings[0].focus({preventScroll:true});on=[];save();draw();
  l.forEach(function(b,i){b.setAttribute('aria-pressed',false);setTimeout(function(){if(!isOn(b))rise(b)},move?i*90:0)})});
 $('.b-door').addEventListener('click',function(){$('.b-year').scrollIntoView({behavior:PCG.calm?'auto':'smooth',block:'start'})});
 function hint(){
  var b=$('.b-r.b-l');if(touched||scrollY>innerHeight*.3||!pic.complete)return;
  var q=piece(b),end=function(){q.d.remove();if(!isOn(b))b.classList.remove('out')};b.classList.add('out');
  var a=q.d.animate([{transform:'none',easing:'cubic-bezier(.3,.7,.3,1)'},{transform:'translate(5px,-9px) rotate(5deg)',offset:.3},{transform:'translate(5px,-9px) rotate(5deg)',offset:.52,easing:'cubic-bezier(.5,0,.8,.4)'},{transform:'none',offset:.8,easing:'ease-out'},{transform:'translate(1px,-2px)',offset:.89,easing:'ease-in'},{transform:'none'}],{duration:900});
  a.onfinish=a.oncancel=end;stop=function(){touched=true;a.cancel()};
 }
 var stop=function(){touched=true};
 ['pointerdown','keydown'].forEach(function(e){p.addEventListener(e,function(){if(!touched)stop()},{passive:true})});
 if(move)setTimeout(hint,1200);
 var bt=all('.b-size button'),big=$('.b-big'),wh=[].slice.call(big.querySelectorAll('.b-w')),yl=$('.b-yl'),am=all('.b-row li').map(function(l){return [l.querySelector('.b-amt'),+$('.b-r.'+l.className).dataset.c]}),STD=bt.map(function(b){return +b.dataset.v}),at=3,run=0;
 function money(n){return '$'+(Math.round(n/100)*100).toLocaleString('en-US')}
 function year(v,quiet){
  var a=at,t0=performance.now(),k=String(Math.round(v*32.7));at=v;
  bt.forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.v===v)});
  big.classList.toggle('six',k.length>2);k=('00'+k).slice(-3);wh.forEach(function(w,i){w.style.setProperty('--v',k[i])});
  yl.textContent='About $'+(+k)+',000 a year';
  cancelAnimationFrame(run);
  (function go(t){var q=quiet||PCG.calm?1:Math.min(1,Math.max(0,(t-t0)/520)),s=a+(v-a)*(1-Math.pow(1-q,3));am.forEach(function(x){x[0].textContent=money(s*x[1]*1e4)});if(q<1)run=requestAnimationFrame(go)})(t0);
 }
 function size(){
  var n=+PCG.sales;if(!n)try{n=+sessionStorage.getItem('pcg-sales')}catch(e){}if(!(n>0)||n===size.n)return;size.n=n;
  var i=STD.reduce(function(m,v,k){return Math.abs(v-n)<Math.abs(STD[m]-n)?k:m},0);
  bt.forEach(function(b,k){var v=k===i?n:STD[k];b.dataset.v=v;b.textContent='$'+v+'M';b.setAttribute('aria-label','$'+v+' million')});year(n,1);
 }
 bt.forEach(function(b){b.addEventListener('click',function(){var v=+b.dataset.v;year(v);PCG.sales=size.n=v;try{sessionStorage.setItem('pcg-sales',v)}catch(e){}})});
 function come(){from(location.hash==='#bids-year');size()}
 come();addEventListener('pcg:page',function(e){if(e.detail==='bids')come()});addEventListener('hashchange',function(){if(location.hash==='#bids-year')from(true)});
});

PCG.page('market',function(el){
 var S=[].slice.call(el.querySelectorAll('.st')),cn=el.querySelector('.cn'),bn=el.querySelector('.bd1');
 function cur(){return S.filter(function(s){return s.getBoundingClientRect().width>0})[0]||S[0]}
 function left(){return cur().querySelectorAll('.on:not(.bt)').length}
 var run=0,first=left();
 function say(){var k=left();cn.textContent=k?k+' to go':'All 73 built';bn.textContent=run||(k&&k<first)?'Build them all':k?'Build a deck':'Start over'}
 function build(h){if(!h||!h.classList.contains('on')||h.classList.contains('bt'))return;h.classList.add('bt');say()}
 function at(x,y){var e=document.elementFromPoint(x,y);return e&&e.closest?e.closest('.ho'):null}
 function line(x0,y0,x,y){var k=Math.max(1,Math.ceil(Math.hypot(x-x0,y-y0)/10)),i;for(i=1;i<=k;i++)build(at(x0+(x-x0)*i/k,y0+(y-y0)*i/k))}
 S.forEach(function(s){var px=0,py=0,sx=0,sy=0,st=0,down=false,go=false;
  s.addEventListener('pointerdown',function(e){if(e.button)return;down=true;go=e.pointerType==='mouse';sx=px=e.clientX;sy=py=e.clientY;st=e.timeStamp;if(go)build(at(px,py))});
  s.addEventListener('pointermove',function(e){var x=e.clientX,y=e.clientY;
   if(!down)return;
   if(!go){var dx=Math.abs(x-sx),dy=Math.abs(y-sy);if(dy>8&&dy>=dx){down=false;return}if(dx<6||dx<=dy)return;go=true;try{s.setPointerCapture(e.pointerId)}catch(_){}}
   line(px,py,x,y);px=x;py=y});
  s.addEventListener('pointerup',function(e){if(down&&!go&&e.timeStamp-st<600&&Math.hypot(e.clientX-sx,e.clientY-sy)<10)build(at(e.clientX,e.clientY));down=go=false;if(e.pointerType!=='mouse')px=py=0});
  ['pointercancel','pointerleave'].forEach(function(n){s.addEventListener(n,function(){down=go=false;px=py=0})});
 });
 function stop(){clearInterval(run);run=0;cn.setAttribute('aria-live','polite');say()}
 bn.addEventListener('click',function(){var s=cur(),l=[].slice.call(s.querySelectorAll('.on:not(.bt)')),v;
  if(run)return;
  if(!l.length){[].forEach.call(s.querySelectorAll('.bt'),function(h){h.classList.remove('bt')});first=left();say();return}
  if(l.length<first){if(PCG.calm){l.forEach(build);return}
   var n=l.length,i=0,t0=performance.now();cn.setAttribute('aria-live','off');
   run=setInterval(function(){var to=Math.min(n,Math.ceil((performance.now()-t0)/2000*n));while(i<to)build(l[i++]);if(i>=n)stop()},16);return}
  v=l.filter(function(h){var r=h.getBoundingClientRect();return r.top>70&&r.bottom<innerHeight});if(!v.length)v=l;
  var w=Math.max.apply(0,v.map(function(h){return Math.round(h.getBoundingClientRect().width)}));v=v.filter(function(h){return Math.round(h.getBoundingClientRect().width)===w});
  build(v[Math.floor(v.length/2)])});
 if(!PCG.calm)S.forEach(function(s){var b=s.getBoundingClientRect();if(!b.width||b.top<innerHeight)return;var R=[].slice.call(s.querySelectorAll('.rw'));R.forEach(function(r){r.classList.add('wait')});
  PCG.seen(s,function(){R.forEach(function(r,i){setTimeout(function(){r.classList.remove('wait')},60+i*(560/R.length))})},.1)});
 window.addEventListener('resize',function(){if(el.classList.contains('here')&&cur())say()});
 var q=el.querySelector('.qs'),tb=q.querySelector('.tb');
 function flip(){var w=q.classList.toggle('was');tb.setAttribute('aria-pressed',w);tb.setAttribute('aria-label',w?'40 percent last year. Turn the quotes back to now':'62 percent. Turn the quotes over to last year')}
 tb.addEventListener('click',flip);q.querySelector('.yr').addEventListener('click',flip);
});

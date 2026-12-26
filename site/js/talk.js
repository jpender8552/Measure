PCG.page('talk',function(el){
 'use strict';
 var $=function(s){return el.querySelector(s)},all=function(s){return [].slice.call(el.querySelectorAll(s))},tp=$('.tk-tape'),cs=$('.tk-case'),num=$('.tk-v'),box=$('.tk-w'),say=$('.tk-w span'),copy=$('[data-tk=copy]'),bs=all('.tk-deck button'),COPY=copy.textContent,MAX=20,up10=0,v=3,at=3,raf=0,key='',fresh='',plain='',len=0;
 function round(x){return Math.min(MAX,Math.max(1,Math.round(x*2)/2))}
 function pair(f){return[f(function(s){return s}),f(function(s){return'<b>'+s.replace(/\$([\d.]+) /,'$$$1\u00a0')+'</b>'})]}
 function money(x){return pair(function(k){return x>=MAX?k('$20 million or more'):(up10?'more than ':'about ')+k('$'+x+' million')})}
 function wants(){return pair(function(k){var f=[],g=[];bs.forEach(function(b){if(b.getAttribute('aria-pressed')!=='true')return;var w=b.dataset.w;w.indexOf('fix:our ')===0?f.push(k(w.slice(8))):g.push(k(w))});
  if(f.length)g.unshift('fix our '+(f.length<2?f[0]:f.slice(0,-1).join(', ')+' and '+f[f.length-1]));
  return g.length<2?g.join(''):g.length===2&&f.length<2?g.join(' and '):g.slice(0,-1).join(', ')+', and '+g[g.length-1]})}
 function words(n,w){return'Hi Jade. We do '+n+' a year. '+(w?'We want to '+w+'. ':'')+'Can we talk?'}
 function show(n,w){say.innerHTML=(fresh?words(n,w.replace('<b>'+fresh+'</b>','<b class="nw">'+fresh+'</b>')):words(n,w)).replace(' a year',' a\u00a0year').replace('Can we talk','Can\u00a0we\u00a0talk')}
 function fit(n,w){var k=[v>=MAX,w,innerWidth,innerHeight].join('|');if(k===key)return;key=k;
  show(v<MAX?money(12.5)[1]:n,w);box.style.fontSize='';
  var hi=parseFloat(getComputedStyle(box).fontSize),lo=16,h=box.clientHeight+1;
  if(say.offsetHeight>h){while(hi-lo>.5){var m=(hi+lo)/2;box.style.fontSize=m+'px';say.offsetHeight>h?hi=m:lo=m}box.style.fontSize=lo+'px'}}
 function write(){var n=money(v),w=wants(),t;fit(n[1],w[1]);show(n[1],w[1]);fresh='';
  num.textContent='$'+v+'\u00a0million'+(v>=MAX||up10?'+':'');tp.setAttribute('aria-valuenow',v);tp.setAttribute('aria-valuetext',n[0].replace(/^(about|more than) /,''));
  plain=words(n[0],w[0]);t=encodeURIComponent(plain);if(copy.textContent!==COPY)copy.textContent=COPY;
  var s=tp.classList.contains('used')||w[0]?t:encodeURIComponent('Hi Jade. Can we talk?');
  all('[data-tk=sms]').forEach(function(a){a.href='sms:+13035509558?&body='+(a.closest('.tk-by')?s:t)});
  $('[data-tk=mail]').href='mailto:jade@penderconsultinggroup.com?subject='+encodeURIComponent('Can we talk?')+'&body='+t}
 function put(x){at=x;tp.style.setProperty('--v',x);if(!len)len=cs.getBoundingClientRect().width/u();tp.classList.toggle('near',x+len>MAX-.4);tp.classList.toggle('ten',x>9.9)}
 function stop(){cancelAnimationFrame(raf);raf=0}
 function play(ms,f){stop();var t0=0;raf=requestAnimationFrame(function g(t){t0=t0||t;var k=Math.min(1,(t-t0)/ms);f(k);raf=k<1?requestAnimationFrame(g):0})}
 function used(){stop();if(tp.classList.contains('used'))return;tp.classList.add('used');write()}
 function set(x){var n=round(x);if(n!==v||up10){up10=0;v=n;write()}}
 function run(x){used();set(x);var a=at,b=v;if(PCG.calm||a===b)return put(b);play(160+Math.min(420,Math.abs(b-a)*60),function(k){put(a+(b-a)*(1-Math.pow(1-k,3)))})}
 var h=null;
 function u(){return(tp.clientWidth-parseFloat(getComputedStyle($('.tk-hd')).paddingLeft)-cs.getBoundingClientRect().width-6)/MAX}
 tp.addEventListener('pointerdown',function(e){if(e.button||h)return;var r=cs.getBoundingClientRect();h={id:e.pointerId,x:e.clientX,a:at,u:u(),on:e.clientX>r.left-10&&e.clientX<r.right+10,c:(r.left+r.right)/2,go:false}});
 tp.addEventListener('pointermove',function(e){if(!h||e.pointerId!==h.id)return;var d=e.clientX-h.x;if(!h.go){if(Math.abs(d)<4)return;h.go=true;used();h.a=at;tp.classList.add('drag');try{tp.setPointerCapture(h.id)}catch(_){}}
  var x=Math.min(MAX,Math.max(1,h.a+d/h.u));put(x);set(x)});
 function up(e){if(!h||e.pointerId!==h.id)return;var g=h;h=null;tp.classList.remove('drag');if(g.go)run(at);else if(e.type==='pointerup'&&!g.on)run(at+(e.clientX-g.c)/g.u)}
 tp.addEventListener('pointerup',up);tp.addEventListener('pointercancel',up);
 tp.addEventListener('keydown',function(e){var d={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5,PageUp:2,PageDown:-2}[e.key],n=e.key==='Home'?1:e.key==='End'?MAX:d?v+d:0;if(!n)return;e.preventDefault();run(n)});
 bs.forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));fresh=on?b.dataset.w.replace('fix:our ',''):'';write()})});
 copy.addEventListener('click',function(){
  function done(){copy.textContent='Copied. Text it to 303\u2011550\u20119558'}
  function old(){var t=document.createElement('textarea'),ok=false;t.value=plain;t.style.cssText='position:fixed;left:0;top:0;opacity:0';el.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(e){}t.remove();copy.focus({preventScroll:true});
   if(ok)done();else{var s=getSelection(),r=document.createRange();r.selectNodeContents(say);s.removeAllRanges();s.addRange(r)}}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(plain).then(done,old);else old()});
 var iw=innerWidth;addEventListener('resize',function(){if(innerWidth===iw||!el.offsetWidth)return;iw=innerWidth;len=0;write();put(at)});
 var said=0;function told(){var n=PCG.sales;try{n=n||+sessionStorage.getItem('pcg-sales')}catch(e){}if(!n||n===said)return;said=n;used();v=round(n);up10=v===10;write();put(v)}
 addEventListener('pcg:page',function(e){if(e.detail==='talk')told()});
 write();told();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){key='';write()});
 if(!PCG.calm)PCG.seen(tp,function(){setTimeout(function(){if(h||tp.classList.contains('used'))return;var g=innerWidth>900?1.2:2.2;play(1300,function(k){put(3+g*Math.pow(Math.sin(Math.PI*k),2))})},500)},.9);
});

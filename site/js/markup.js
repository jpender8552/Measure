PCG.page('markup',function(p){
 var D=document,$=function(i){return p.querySelector('#markup-'+i)},tool=p.querySelector('.k-tool'),stage=$('stage'),deck=p.querySelector('.k-deck'),you=p.querySelector('.k-you'),num=p.querySelector('.k-num b'),ring=p.querySelector('.k-grab'),rim=p.querySelector('.k-rim'),put=$('put'),ask=p.querySelector('.k-p>label'),grow=$('grow'),job=p.querySelector('.k-job b'),pc=p.querySelector('.k-pc'),up=$('up'),cost=$('cost'),price=$('price'),left=$('left'),short=$('short'),btn=$('real'),live=$('live'),chalk=$('chalk'),rule=$('rule');
 var SIN=Math.sin(42*Math.PI/180),COS=Math.cos(42*Math.PI/180),REAL=300/7,W=0,T=0,at=0,mid=0,v=0,raf=0,run=0,hit=false,shown=false,mk=30,mine=30,typing=false;
 var money=function(n){return '$'+Math.round(n).toLocaleString('en-US')},digits=function(){return +cost.value.replace(/\D/g,'').slice(0,7)||0};
 function kept(){var k=PCG.markup;if(k==null)try{k=sessionStorage.getItem('pcg-markup')}catch(_){}k=+k;return k>=10&&k<=100?Math.round(k):30}
 function keep(){PCG.markup=Math.round(mine);try{sessionStorage.setItem('pcg-markup',PCG.markup)}catch(_){}}
 function one(x){return x.toFixed(1).replace('.0','')}
 function stop(k){return k===43?REAL:k}
 function box(s){put.value=s;grow.dataset.v=s||'0'}
 function show(){
  var m=mk/100,g=m/(1+m),real=mk===REAL,c=digits(),sold=Math.round(c*(1+m)),kp=sold-c,gap=Math.round(sold*.3)-kp,n=real?'30':one(g*100),t=n+'%',ms=real?'42.9%':Math.round(mk)+'%';
  tool.style.setProperty('--g',g);tool.style.setProperty('--lv',-(8+m*74).toFixed(1)+'deg');rule.style.setProperty('--m',m);
  num.textContent=pc.textContent=t;job.textContent=(real?'70':one(100-g*100))+'%';if(!typing)box(ms.slice(0,-1));$('pm').textContent=ms;$('pg').textContent=t;price.textContent=c?money(sold):'\u00a0';left.textContent=c?money(kp):'\u00a0';
  short.innerHTML=real?'It takes <b>42.9%</b> on top <span class="nb">to make a real 30</span>':g<.3?(c?'That\u2019s <b>'+money(gap)+'</b> short':'That\u2019s short')+' <span class="nb">of 30 percent</span>':(c?'That\u2019s <b>'+money(-gap)+'</b> past':'That\u2019s past')+' <span class="nb">30 percent</span>';
  btn.textContent=shown?'Back to mine':'Show me a real 30';btn.classList.toggle('no',real&&!shown);
  up.setAttribute('aria-valuetext',ms+' markup, '+t+' margin');
  $('ca').textContent=c?money(c):'';$('ck').textContent=c?money(kp):'';$('cz').textContent=c?money(sold):'';
  tool.style.setProperty('--k',Math.max(8,cost.value.length));tool.style.setProperty('--q',Math.max(7,money(kp).length));
  tool.classList.toggle('k-real',real);tool.classList.toggle('k-over',g>.3);tool.classList.toggle('k-thin',g<.15);tool.classList.toggle('k-made',g>=.2999);at=g*W;type();if(real&&!hit)v+=W*.6;hit=real;
  if(PCG.calm){mid=at;draw()}else if(!raf)raf=requestAnimationFrame(tick);
 }
 function type(){if(!W)return;var g=mk/(100+mk),f=parseFloat(getComputedStyle(num).fontSize),up=ring.offsetHeight/2-rim.offsetHeight/2+(T<200?8:16),lift=up/.7,room=T*(g>.3?.8:.97)-lift,tall=num.previousElementSibling.offsetHeight?1.13:.76;
  f=Math.min(num.offsetWidth?f*g*W*.78/num.offsetWidth:g*W*.33,T*.6,room/tall);tool.style.setProperty('--f',f.toFixed(1)+'px');tool.style.setProperty('--up',up.toFixed(1)+'px');tool.style.setProperty('--lift',lift.toFixed(1)+'px');tool.style.setProperty('--sy',Math.min(2,.6*T/(.71*f),room/(tall*f)).toFixed(3))}
 function draw(){var s=at.toFixed(1),q=mid.toFixed(1);chalk.setAttribute('d','M'+s+' '+T+'Q'+q+' '+T/2+' '+s+' 0');you.style.clipPath='path("M'+s+' '+T+'Q'+q+' '+T/2+' '+s+' 0H0V'+T+'Z")'}
 function tick(){for(var i=0;i<2;i++){v+=((at-mid)*1500-v*13)/120;mid+=v/120}
  if(Math.abs(at-mid)<.3&&Math.abs(v)<6){mid=at;v=0;raf=0;draw();return}draw();raf=requestAnimationFrame(tick)}
 function size(){W=deck.offsetWidth;T=deck.offsetHeight;if(!W)return;at=mk/(100+mk)*W;mid=at;v=0;type();draw()}
 function own(k){reach(false);cancelAnimationFrame(run);run=0;shown=false;up.value=k;mk=mine=stop(k);keep();show()}
 function slide(to,then){var a=mk,s=0;cancelAnimationFrame(run);if(PCG.calm){run=0;mk=to;up.value=Math.round(to);show();then();return}
  run=requestAnimationFrame(function f(n){s=s||n;var k=Math.min(1,(n-s)/700),e=k<.5?4*k*k*k:1-Math.pow(2-2*k,3)/2;if(k<1){mk=a+(to-a)*e;run=requestAnimationFrame(f)}else{mk=to;run=0}up.value=Math.round(mk);show();if(k===1)then()})}
 btn.addEventListener('click',function(){shown=!shown;slide(shown?REAL:mine,tell)});
 function share(e,k){var r=stage.getBoundingClientRect();return .5+((e.clientX-r.left)/r.width-.5)/k}
 function depth(e){var r=p.querySelector('.k-rim').getBoundingClientRect(),Y=r.top-e.clientY,P=T*1.9;Y=Math.max(0,Math.min(T*.5496,Y));var t=Y*P/(COS*P-Y*SIN);return P/(P+t*SIN)}
 function set(g){var m=Math.abs(g-.3)*W<8?43:Math.max(10,Math.min(100,Math.round(100*g/(1-Math.min(g,.9)))));if(stop(m)!==mk||shown)own(m)}
 function tell(){live.textContent=up.getAttribute('aria-valuetext')+'. '+short.textContent}
 var on=null;
 stage.addEventListener('pointerdown',function(e){if(e.button)return;typing=false;var k=depth(e),x=share(e,k),d=x-mk/(100+mk);
  on={id:e.pointerId,x:e.clientX,k:k,off:Math.abs(d)*W<44?d:0,go:e.pointerType==='mouse'};try{stage.setPointerCapture(e.pointerId)}catch(_){}
  stage.classList.add('by');if(on.go){e.preventDefault();up.focus({preventScroll:true});stage.classList.add('on');set(x-on.off)}});
 stage.addEventListener('pointermove',function(e){if(!on||e.pointerId!==on.id)return;if(!on.go&&Math.abs(e.clientX-on.x)<4)return;on.go=true;stage.classList.add('on');set(share(e,on.k)-on.off)});
 stage.addEventListener('pointerup',function(e){if(!on||e.pointerId!==on.id)return;set(share(e,on.k)-on.off);end();if(D.activeElement===cost||D.activeElement===put)D.activeElement.blur();if(!PCG.calm){v-=W*.25;if(!raf)raf=requestAnimationFrame(tick)}tell()});
 stage.addEventListener('pointercancel',end);
 function end(){on=null;stage.classList.remove('on')}
 up.addEventListener('keydown',function(){stage.classList.remove('by')});up.addEventListener('blur',function(){stage.classList.remove('by')});up.addEventListener('input',function(){own(+up.value)});up.addEventListener('change',tell);
 [cost,put].forEach(function(x){x.addEventListener('focus',function(){var was=x.value;setTimeout(function(){if(x.value===was)try{x.setSelectionRange(0,was.length)}catch(_){}},0)});
  x.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();x.blur()}})});
 function reach(on){ask.textContent=on?'10 to 100%':'You put on'}
 function typed(k){cancelAnimationFrame(run);run=0;shown=false;mk=mine=k;up.value=k;keep();show()}
 put.addEventListener('input',function(){typing=true;box(put.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,3));var k=+put.value;reach(k>100);if(k>100)box('100');if(k>=10)typed(Math.min(100,k))});
 put.addEventListener('blur',function(){if(!typing)return;typing=false;if(put.value&&+put.value<10)reach(true);typed(put.value?Math.max(10,Math.min(100,+put.value)):mine);tell()});
 cost.addEventListener('input',function(){
  var s=cost.value,k=s.slice(0,cost.selectionStart).replace(/\D/g,'').length,w=s.replace(/\D/g,'').replace(/^0+/,'').slice(0,7);
  cost.value=w?money(+w):'';k=Math.min(k,w.length);
  var i=0,q=0;while(i<cost.value.length&&q<k){if(/\d/.test(cost.value[i]))q++;i++}
  if(D.activeElement===cost)try{i=Math.max(i,cost.value?1:0);cost.setSelectionRange(i,i)}catch(_){}
  show()});
 cost.addEventListener('change',tell);
 W=deck.offsetWidth;T=deck.offsetHeight;up.value=kept();mk=mine=stop(+up.value);show();size();
 addEventListener('pcg:page',function(e){if(e.detail==='markup'&&!shown&&stop(kept())!==mine){up.value=kept();mk=mine=stop(+up.value);show();size()}});
 if(window.ResizeObserver)new ResizeObserver(size).observe(deck);
 if(!PCG.calm){v=-W*.35;raf=raf||requestAnimationFrame(tick);
  var two=p.querySelector('.k-two');if('IntersectionObserver'in window&&two.getBoundingClientRect().top>innerHeight){two.classList.add('k-cut');PCG.seen(two.querySelector('.k-z'),function(){two.classList.remove('k-cut')},.3)}}
});

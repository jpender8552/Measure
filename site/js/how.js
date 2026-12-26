PCG.page('how',function(el){
 var st=el.querySelector('.h-st'),bd=st.querySelector('.bd'),led=st.querySelector('.led svg'),B=[].slice.call(st.querySelectorAll('button')),S=B.map(function(b){return +b.dataset.n}),calm=PCG.calm;
 var d=90,cur=2,raf=0,busy=false,p=null,gone=0;
 var M=['January','February','March','April','May','June','July','August','September','October','November','December'];
 B.forEach(function(b){var n=+b.dataset.n,x=new Date();if(n===365)x.setFullYear(x.getFullYear()+1);else x.setDate(x.getDate()+n);
  [].forEach.call(b.querySelectorAll('small'),function(s){s.innerHTML='<span class="d">today to </span><span class="m">ends </span>'+M[x.getMonth()]+'\u00a0'+x.getDate()+(n===365?', '+x.getFullYear():'')})});
 function full(){return led.getBoundingClientRect().width}
 function near(v){return v<45?4:v<75?3:v<135?2:v<272?1:0}
 function pick(i){st.classList.remove('run');if(i===cur)return;B[cur].classList.remove('on');B[cur].setAttribute('aria-pressed','false');cur=i;B[i].classList.add('on');B[i].setAttribute('aria-pressed','true');st.style.setProperty('--i',i)}
 var cv=st.querySelector('canvas'),cx=cv.getContext('2d'),D=[],dr=0,lx=null,q=Math.min(2,window.devicePixelRatio||1);
 function dust(){var r=bd.offsetWidth/2,x=d/365*full(),v=lx===null?0:x-lx;lx=x;if(calm||Math.abs(v)<.6)return;
  var n=Math.min(7,1+Math.abs(v)*.4);for(var i=0;i<n&&D.length<160;i++)D.push({x:x+(Math.random()-.5)*8,y:r*2,vx:-v*(.08+Math.random()*.16)+(Math.random()-.5)*2.4,vy:-1-Math.random()*3.2,s:1+Math.random()*2.2,l:1,c:Math.random()<.5?'#fff':'#8FB4E6'});
  if(!dr){var W=Math.round(cv.offsetWidth*q),H=Math.round(cv.offsetHeight*q);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}dr=requestAnimationFrame(fly)}}
 function fly(){cx.setTransform(q,0,0,q,0,0);cx.clearRect(0,0,cv.width,cv.height);D=D.filter(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=.34;p.l-=.028;if(p.l<=0)return false;cx.globalAlpha=Math.min(1,p.l*1.6);cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.s*1.6,p.s);return true});dr=D.length?requestAnimationFrame(fly):0}
 function set(v,alone){d=Math.max(12,Math.min(365,v));st.style.setProperty('--bl',d.toFixed(2));if(!alone)st.style.setProperty('--at',d.toFixed(2));
  if(!calm)st.style.setProperty('--a',(d/365*full()/(bd.offsetWidth/2||30)*114.6).toFixed(1));dust()}
 function run(v,ms,alone){cancelAnimationFrame(raf);if(calm){set(v);return}var a=d,t0=0;ms=ms||Math.min(560,240+Math.abs(v-d)*1.3);
  raf=requestAnimationFrame(function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/ms);set(a+(v-a)*(1-Math.pow(1-k,3)),alone);st.classList.toggle('run',!!alone&&k<1);if(k<1)raf=requestAnimationFrame(f)})}
 function day(e){return(e.clientX-st.getBoundingClientRect().left)/full()*365}
 st.addEventListener('pointerdown',function(e){if(e.button||p)return;p={x:e.clientX,y:e.clientY,id:e.pointerId,off:bd.contains(e.target)?day(e)-d:0,on:false}});
 st.addEventListener('pointermove',function(e){if(!p||p.id!==e.pointerId)return;
  if(!p.on){var x=Math.abs(e.clientX-p.x);if(x<5||x<Math.abs(e.clientY-p.y))return;p.on=busy=true;cancelAnimationFrame(raf);try{st.setPointerCapture(e.pointerId)}catch(z){}st.classList.add('drag')}
  set(day(e)-p.off);pick(near(d))});
 function up(e){if(!p||p.id!==e.pointerId||(e.type==='lostpointercapture'&&e.target!==st))return;var o=p.on;p=null;if(o){st.classList.remove('drag');gone=Date.now();run(S[cur])}}
 ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){st.addEventListener(n,up)});
 st.addEventListener('dragstart',function(e){e.preventDefault()});
 function go(i){busy=true;pick(i);run(S[i])}
 st.addEventListener('click',function(e){if(Date.now()-gone<80)return;var b=e.target.closest('button');if(b)go(B.indexOf(b))});
 st.addEventListener('keydown',function(e){var k={ArrowRight:-1,ArrowUp:-1,ArrowLeft:1,ArrowDown:1}[e.key],i=e.key==='Home'?4:e.key==='End'?0:k?Math.max(0,Math.min(4,cur+k)):-1;if(i<0)return;e.preventDefault();go(i);B[i].focus({preventScroll:true})});
 if(!calm)PCG.seen(st,function(){if(busy||p)return;d=365;set(365,true);run(90,900,true)},.3);
});

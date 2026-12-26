PCG.page('jade',function(el){
var N=72,calm=PCG.calm,L=[],raf=0,last=0,$=function(q,p){return[].slice.call((p||el).querySelectorAll(q))};
var KIND={tight:{f:6.2,q:4.6,max:70},slope:{f:6.2,q:4.6,max:80},slack:{f:5.4,q:4.2,max:56},voice:{f:6,q:3,max:40}};
function cut(b){var t=b.textContent,f=parseFloat(getComputedStyle(b).fontSize),n=b.firstChild,x=[],r=document.createRange(),i;
 for(i=0;i<t.length;i++){r.setStart(n,i);r.setEnd(n,i+1);x.push(r.getBoundingClientRect())}
 b.textContent='';
 return t.split('').map(function(c){var s=document.createElement('i');s.textContent=c===' '?'\u00a0':c;b.appendChild(s);return s}).map(function(s,i,A){
  if(i){var d=(x[i].left-x[i-1].left)-A[i-1].getBoundingClientRect().width;if(Math.abs(d)>.2)s.style.marginLeft=(d/f).toFixed(4)+'em'}return s})}
function Str(d){var s=this;s.d=d;s.k=d.dataset.y;s.K=KIND[s.k];s.svg=d.querySelector('.y-s');s.p=d.querySelector('.y-p');s.u=new Float32Array(N+1);s.v=new Float32Array(N+1);s.g=-1;s.w=0;s.t=0;s.amp=0;s.loose=s.k==='slack'&&!calm?1:0;
 s.reel=d.querySelector('.y-reel');s.cr=d.querySelector('.cr');
 s.sets=$('.y-big',d).map(function(b){return{b:b,i:$('.fit,.y-n',b).filter(function(q){return q.offsetWidth}).reduce(function(a,q){var c=cut(q);q.classList.add('live');return a.concat(c)},[])}});s.svg.classList.add('live');s.size();s.draw()}
Str.prototype={
 size:function(){var s=this,r;if(s.reel)s.reel.style.transform='none';r=s.svg.getBoundingClientRect();s.W=r.width;s.L=s.reel?s.reel.getBoundingClientRect().left-r.left+2:r.width;
  var ox=s.svg.getBoundingClientRect().left-s.d.getBoundingClientRect().left;
  s.sets.forEach(function(q){q.i.forEach(function(e){var x=0,n=e;while(n&&n!==s.d){x+=n.offsetLeft;n=n.offsetParent}e._c=x-ox+e.offsetWidth/2;})});
  s.top=r.top-s.d.getBoundingClientRect().top;
  if(s.k==='voice'){s.base=Math.max(10,Math.min(20,innerWidth*.0125));if(!s.amp||!s.w)s.amp=s.base}
  s.sag=s.k==='slack'?r.width*(r.width<900?.115:.052):0},
 rest:function(x){var s=this,q=x/s.L;if(s.k==='slope')return-x*.25;if(s.k==='slack')return q>1?0:s.sag*s.loose*4*q*(1-q);
  if(s.k==='voice')return s.amp*Math.min(1,x/50)*(.2+Math.pow(Math.sin(x*.0121-s.t*1.7+.6),2)*(.35+.65*Math.pow(Math.sin(x*.0047-s.t*.8+1.9),2)))*Math.sin(x*(s.W<600?.2:.155)-s.t*15);return 0},
 at:function(x){var q=x/this.L*N;if(q<=0||q>=N)return 0;var i=q|0;return this.u[i]+(this.u[i+1]-this.u[i])*(q-i)},
 y:function(x){return this.rest(x)+this.at(x)},
 hold:function(x,dy){var s=this,g=Math.max(.06,Math.min(.94,x/s.L)),m=s.k!=='tight'?s.K.max:dy<0?14:s.d.classList.contains('y-flat')?10:s.K.max,i,q;dy=m*Math.tanh(dy/m);s.g=g;s.dy=dy;for(i=0;i<=N;i++){q=i/N;s.u[i]=dy*(q<g?q/g:(1-q)/(1-g));s.v[i]=0}wake(s)},
 pluck:function(x,a){var s=this,c=x/s.L*N,i,d;if(s.g>=0)return;for(i=1;i<N;i++){d=(i-c)/5;s.v[i]+=a*Math.exp(-d*d)*60}wake(s)},
 free:function(){var s=this;if(s.g<0)return;s.g=-1;wake(s)},
 step:function(dt){var s=this,c=2*s.K.f*N,n=Math.max(1,Math.ceil(dt*c/.5)),h=dt/n,i,j,u=s.u,v=s.v,cc=c*c,e=0;
  s.t+=dt;
  if(s.g<0)for(j=0;j<n;j++){var pv=0;for(i=1;i<N;i++){var a=cc*(u[i-1]-2*u[i]+u[i+1]);var o=v[i];v[i]+=h*(a-s.K.q*v[i]+130*(pv-2*v[i]+v[i+1]));pv=o}for(i=1;i<N;i++)u[i]+=h*v[i]}
  for(i=1;i<N;i++)e=Math.max(e,Math.abs(u[i]),Math.abs(v[i])*.02);
  if(s.k==='slack'&&s.want!=null&&s.loose>s.want){s.loose=Math.max(s.want,s.loose-dt*Math.max(.7,(s.loose-s.want)*7));e=9;if(!s.loose&&!s.done){s.done=1;s.pluck(s.L*.6,-5)}}
  if(s.k==='voice'){var m=s.base*(s.play?1.35:1);s.amp+=(m-s.amp)*Math.min(1,dt*(s.play?9:4));return s.play||s.amp>s.base*1.02}
  if(e<.12&&s.g<0){u.fill(0);v.fill(0);return false}return true},
 draw:function(){var s=this;if(!s.L)return;var n=s.k==='voice'?Math.round(s.L/4):N,p='',i,x;for(i=0;i<=n;i++){x=s.L*i/n;p+=(i?'L':'M')+x.toFixed(1)+' '+(1+s.y(x)).toFixed(2)}s.p.setAttribute('d',p);
  s.sets.forEach(function(q){if(!q.b.offsetParent)return;q.i.forEach(function(e){var a=s.y(e._c-6),b=s.y(e._c+6);e.style.transform='translateY('+((a+b)/2).toFixed(2)+'px) skewY('+(Math.atan((b-a)/12)*57.3).toFixed(2)+'deg)'})});
  if(s.reel){s.reel.style.transform='rotate('+(Math.atan((s.y(s.L)-s.y(s.L-14))/14)*22).toFixed(2)+'deg)';
   s.cr.style.transform='rotate('+((1-s.loose)*900).toFixed(1)+'deg)'}}
};
function wake(s){if(calm){if(s.g<0){s.u.fill(0);s.v.fill(0)}s.draw();return}s.w=1;if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(t){var dt=Math.min(.034,Math.max(.001,(t-last)/1000)),on=0;last=t;L.forEach(function(s){if(!s.w)return;s.w=s.step(dt)?1:0;s.draw();on|=s.w});raf=on?requestAnimationFrame(tick):0}
document.fonts.ready.then(function(){
 L=$('.y-line').map(function(d){return new Str(d)});L.forEach(hand);
 tally(el.querySelector('.y-tally'),el.querySelector('.y-n1 .fit'));
 var slack=L.filter(function(s){return s.k==='slack'})[0];
 el.dataset.live=1;el.strings=L;
 var w=innerWidth;addEventListener('resize',function(){if(innerWidth===w||!el.offsetWidth)return;w=innerWidth;L.forEach(function(s){s.size();s.draw()})});
 if(calm)return;
 L.forEach(function(s){if((s.k==='tight'||s.k==='slope'))PCG.seen(s.d,function(){s.pluck(s.L*.7,-3)},.9)});
 function wind(){var r=slack.d.getBoundingClientRect(),h=innerHeight,q=(h*1.08-r.bottom)/(h*.24);if(!r.width)return;q=1-Math.max(0,Math.min(1,q));if(slack.want==null||q<slack.want){slack.want=q;if(q<slack.loose)wake(slack)}if(slack.want<=0)removeEventListener('scroll',wind)}
 addEventListener('scroll',wind,{passive:true});wind();
});
function hand(s){var id=null,y0;
 function pos(e){var r=s.svg.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 if(s.k==='voice'){var a=el.querySelector('.y-pod'),go=function(){if(!calm){s.play=1;wake(s)}},no=function(){s.play=0};a.addEventListener('pointerenter',go);a.addEventListener('pointerdown',go);a.addEventListener('focus',go);a.addEventListener('pointerleave',no);a.addEventListener('pointercancel',no);a.addEventListener('blur',no);if(!calm)PCG.seen(a,function(){go();setTimeout(no,1600)},.7);return}
 s.d.addEventListener('click',function(e){if(e.pointerType==='touch'&&!calm)s.pluck(pos(e)[0],-13)});
 s.d.addEventListener('pointerdown',function(e){if(e.pointerType==='touch'||e.button||id!==null||e.target.closest('.y-tag'))return;id=e.pointerId;y0=e.clientY;s.px=pos(e)[0];
  if(e.pointerType==='mouse')e.preventDefault();try{s.d.setPointerCapture(id)}catch(_){ }
  s.hold(s.px,10)});
 s.d.addEventListener('pointermove',function(e){if(e.pointerId===id){var dy=e.clientY-y0;s.hold(s.px,dy+(dy<0?-6:8));return}
  if(e.pointerType!=='mouse'||id!==null)return;var p=pos(e),y=p[1]-s.y(p[0]);if(s.ly!=null&&(s.ly<0)!==(y<0)&&Math.abs(y-s.ly)<160)s.pluck(p[0],Math.max(-9,Math.min(9,(y-s.ly)*.5)));s.ly=y});
 s.d.addEventListener('pointerleave',function(){s.ly=null});
 function up(e){if(e.pointerId!==id)return;id=null;s.free()}
 s.d.addEventListener('pointerup',up);s.d.addEventListener('pointercancel',up)}
function tally(d,num){
 var box=d.querySelector('.y-mk'),rail=d.querySelector('.y-rail'),knob=rail.lastChild,pre=el.querySelector('.y-pre'),K=28,ink={},c=document.createElement('canvas'),g=c.getContext('2d'),M=[],W=0,H=0,R=1,lw=1,col='#8FB4E6',v=calm?1000:0,to=null,sp={x:0,y:0,a:0},id=null,x0=0,drag=0,run=0,t0=0,quiet=1,seed=11;
 function rnd(a){seed=(seed*16807)%2147483647;return(seed/2147483647-.5)*2*a}
 function fmt(n){return n>999?'1,000':String(n)}
 function say(){var n=Math.round(v);if(!quiet||n===1000){var s=fmt(n);if(num.textContent!==s){num.textContent=s;num.style.marginLeft=n>999?'':edge(s[0]);pre.style.visibility=n>999?'':'hidden'}}
  d.setAttribute('aria-valuenow',n);knob.style.transform=n>999?'':'translateX('+((v/1000-1)*(W-K)).toFixed(1)+'px)';rail.style.setProperty('--c',(v/10).toFixed(2)+'%')}
 function edge(q){if(ink[q]==null){g.save();g.font='400 200px Jost';ink[q]=(g.measureText(q).actualBoundingBoxLeft/200).toFixed(4)+'em';g.restore()}return ink[q]}
 function size(){var w=box.clientWidth,h=box.clientHeight;if(!w||(w===W&&h===H))return;W=w;H=h;K=knob.offsetWidth;R=Math.min(3,devicePixelRatio||1);c.width=(W+20)*R;c.height=(H+20)*R;
  var nar=innerWidth<=560,C=nar?20:40,Q=nar?10:5,px=W/(C-.2),py=H/Q,h1=py*.74,i,j,k,x,y;lw=px*.078+.05;seed=11;M=[];
  for(i=0;i<C;i++)for(j=0;j<Q;j++){x=i*px;y=j*py+py*.12;
   for(k=0;k<4;k++){var a=x+px*(.1+k*.19)+rnd(px*.025),b=y+rnd(py*.04),e=rnd(px*.045);M.push([a,b,a+e,b+h1+rnd(py*.05)])}
   M.push([x-px*.0,y+h1*.76+rnd(py*.05),x+px*.79,y+h1*.22+rnd(py*.05)])}
  draw()}
 function line(m,f){g.moveTo(m[0],m[1]);g.lineTo(m[0]+(m[2]-m[0])*f,m[1]+(m[3]-m[1])*f)}
 function pass(a,b,style,w,test){g.beginPath();for(var i=a;i<b;i++)if(!test||test(M[i]))line(M[i],1);g.strokeStyle=style;g.lineWidth=w;g.stroke()}
 function draw(){var n=Math.min(1000,Math.floor(v)),live=v<1000?Math.max(0,n-50):n;g.setTransform(R,0,0,R,10*R,10*R);g.clearRect(-10,-10,W+20,H+20);g.lineCap='round';
  if(n<1000)pass(n,1000,'rgba(143,180,230,.2)',lw);
  pass(0,live,col,lw);
  if(n<1000){pass(live,n,'#fff',lw*1.12);g.beginPath();line(M[n],v-n);g.stroke()}
  if(sp.a>.02){var r=Math.max(34,W*.045),r2=r*r;g.globalAlpha=Math.min(1,sp.a);pass(0,n,'#fff',lw*1.3,function(m){var x=(m[0]+m[2])/2-sp.x,y=(m[1]+m[3])/2-sp.y;return x*x+y*y<r2});g.globalAlpha=1}
  say()}
 function tick(t){var dt=Math.max(0,Math.min(.034,(t-t0)/1000)),on=0;t0=t;if(to!==null){v=Math.min(to,v+dt*1150);if(v<to)on=1;else to=null}
  if(sp.a>0&&!sp.on){sp.a-=dt*2.6;on=1}draw();run=on?requestAnimationFrame(tick):0}
 function go(){if(!run){t0=performance.now();run=requestAnimationFrame(tick)}}
 function fill(){if(calm){v=1000;draw();return}to=1000;go()}
 function at(e){var r=d.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
 box.appendChild(c);size();if(!W)return;d.classList.add('live');
 new ResizeObserver(size).observe(d);
 if(!calm)PCG.seen(d,function(){if(!drag)fill()},.3);
 d.addEventListener('pointerdown',function(e){if(e.button||id!==null)return;id=e.pointerId;x0=e.clientX;drag=0;var p=at(e);sp.x=p[0];sp.y=p[1];sp.a=1.3;sp.on=0;go();if(e.pointerType==='mouse')e.preventDefault();try{d.setPointerCapture(id)}catch(_){}});
 d.addEventListener('pointermove',function(e){var p=at(e);
  if(id===null){if(e.pointerType==='mouse'){sp.x=p[0];sp.y=p[1];sp.a=1;sp.on=1;go()}return}
  if(e.pointerId!==id)return;if(!drag&&Math.abs(e.clientX-x0)<6)return;drag=1;d.classList.add('on');quiet=0;sp.a=0;to=null;v=Math.max(0,Math.min(1000,(p[0]-K/2)/(W-K)*1000));draw()});
 d.addEventListener('pointerleave',function(){sp.on=0;if(sp.a>0)go()});
 function up(e){if(e.pointerId!==id)return;id=null;sp.on=0;d.classList.remove('on');if(e.type==='pointercancel'&&!drag)return go();quiet=0;if(!drag&&!calm)v=0;drag=0;fill()}
 d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
 d.addEventListener('keydown',function(e){var k={ArrowRight:50,ArrowUp:50,ArrowLeft:-50,ArrowDown:-50,Home:-1000,End:1000}[e.key];if(!k)return;e.preventDefault();quiet=0;to=null;v=Math.max(0,Math.min(1000,Math.round(v)+k));draw()});
 d.addEventListener('blur',function(){if(v<1000&&to===null&&id===null&&!quiet)fill()})}
});

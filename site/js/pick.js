PCG.page('pick',function(p){
  var A=function(q){return [].slice.call(p.querySelectorAll(q))},sky=p.querySelector('.k-sky'),row=p.querySelector('.k-row'),S=A('.k-s'),W=A('.k-w'),R=A('.k-row input'),
      btn=p.querySelector('.k-out'),say=p.querySelector('.k-say'),first=say.textContent,n=0,run=[];
  var grab=document.createElement('div');grab.className='k-grab';sky.appendChild(grab);
  function isOut(){return S[n].classList.contains('out')}
  function geo(s){var c=getComputedStyle(s),b=sky.getBoundingClientRect(),v=function(k){return parseFloat(c.getPropertyValue(k))},g=s.querySelector('svg'),u=g.clientWidth/100||g.getBoundingClientRect().width/100;
    return{u:u,l:parseFloat(getComputedStyle(g).left),y:v('--y'),o:v('--o'),ph:v('--ph'),left:b.left}}
  function place(){var g=geo(S[n]);grab.style.left=(g.l+(g.y+(isOut()?g.o:0))*g.u-54)+'px';grab.style.bottom=0;grab.style.setProperty('--gh',Math.max(64,g.u*g.ph+12))}
  function stop(){run.forEach(function(a){a.cancel()});run=[]}
  function tell(){var o=isOut();btn.textContent=o?'Put it back':'Pull it';say.textContent=o?S[n].dataset.say:first}
  function out(on){stop();S[n].classList.toggle('out',on);tell();place()}
  function pick(k,quiet){
    if(k===n)return;
    var b=S[k],lab=R[k].parentNode,sell=b.dataset.k==='sell';
    stop();S[n].classList.remove('on','out');W[n].classList.remove('on');n=k;
    b.classList.add('on');b.classList.toggle('out',sell&&(PCG.calm||!!quiet));W[k].classList.add('on');R[k].checked=true;
    sky.className='k-sky '+b.dataset.sky+(sky.classList.contains('used')?' used':'');
    if(row.scrollWidth>row.clientWidth)row.scrollTo({left:lab.offsetLeft-(row.clientWidth-lab.offsetWidth)/2,behavior:PCG.calm?'auto':'smooth'});
    place();tell();
    if(PCG.calm||quiet||!b.animate)return;
    var g=geo(b),m=lab.querySelector('svg').getBoundingClientRect(),z=Math.max(m.height/335/g.u,.12),x=m.left-g.left-g.l;
    run.push(b.querySelector('svg').animate([{transform:'translateX('+x+'px) scale('+z+')'},{transform:'translateX(0) scale('+(z+.22*(1-z))+')',offset:.34,easing:'cubic-bezier(.2,.75,.25,1)'},{transform:'none'}],{duration:560,easing:'ease-in'}));
    [].forEach.call(b.querySelectorAll('.k-you,.k-r,.k-t,.k-c,.k-l'),function(e){run.push(e.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:640}))});
    [].forEach.call(b.querySelectorAll('.k-h'),function(e){run.push(e.animate([{opacity:0},{opacity:0,offset:.45},{opacity:1}],{duration:560}))});
    if(sell)run[0].onfinish=function(){if(n===k)out(true)};
  }
  function keep(){PCG.pick=n;try{sessionStorage.setItem('pcg-pick',n)}catch(e){}}
  function kept(){var k=PCG.pick;if(k==null)try{k=sessionStorage.getItem('pcg-pick')}catch(e){}k=k==null||k===''?-1:+k;return k>=0&&k<6?Math.floor(k):-1}
  function from(){var k=kept();if(k>-1&&k!==n)pick(k,true)}
  R.forEach(function(r,i){r.addEventListener('change',function(){pick(i);keep()})});
  function used(){sky.classList.add('used')}
  btn.addEventListener('click',function(){used();out(!isOut())});
  var d=null;
  function shift(s,x){['.k-y','.k-you','.k-r'].forEach(function(q,i){s.querySelector(q).style.transform=x==null?'':'translateX('+(i?x:x/d.u)+'px)'})}
  function move(e){if(!d)return;var s=S[n],dx=e.clientX-d.x;d.far=Math.max(d.far,Math.abs(dx));if(d.far<5)return;
    d.at=Math.max(Math.min((d.was?d.o:0)+dx,d.was?0:26),d.o);s.classList.add('k-hand');shift(s,d.at);
    var o=Math.abs(d.at)>d.u*14||d.at>20;if(o!==s.classList.contains('out')){s.classList.toggle('out',o);tell()}}
  function end(e){if(!d)return;var s=S[n],q=d;s.classList.remove('k-hand');void s.offsetWidth;shift(s,null);d=null;
    if(q.far<5){if(e.type==='pointerup')out(!q.was)}
    else if(e.type==='pointercancel')out(q.was);
    else if(q.at!=null)out(q.was?q.at<q.o*.6:q.at<q.u*-14||q.at>20)}
  grab.addEventListener('pointerdown',function(e){used();stop();var g=geo(S[n]);d={x:e.clientX,u:g.u,o:g.o*g.u,was:isOut(),far:0};try{grab.setPointerCapture(e.pointerId)}catch(x){}});
  grab.addEventListener('pointermove',move);grab.addEventListener('pointerup',end);grab.addEventListener('pointercancel',end);
  var w=null;sky.style.touchAction='pan-y';
  sky.addEventListener('pointerdown',function(e){w=e.target===grab||e.pointerType==='mouse'?null:[e.clientX,e.clientY]});
  sky.addEventListener('pointerup',function(e){if(!w)return;var x=e.clientX-w[0],y=e.clientY-w[1];w=null;if(Math.abs(x)>44&&Math.abs(x)>Math.abs(y)*1.5){pick((n+(x<0?1:5))%6);keep()}});
  from();addEventListener('pcg:page',function(e){if(e.detail==='pick')from()});
  if(window.ResizeObserver)new ResizeObserver(function(){stop();place()}).observe(sky);place();
});

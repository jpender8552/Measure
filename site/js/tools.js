PCG.page('tools',function(el){
  var $=function(s){return el.querySelector(s)},all=function(s){return [].slice.call(el.querySelectorAll(s))};
  function get(k){var v=PCG[k];if(v==null)try{v=sessionStorage.getItem('pcg-'+k)}catch(e){}return v}
  function put(k,v){PCG[k]=v;try{sessionStorage.setItem('pcg-'+k,v)}catch(e){}}
  function one(x){return x.toFixed(1).replace('.0','')}
  var bd=$('#tl-bd'),r=$('#tl-r'),up=$('#tl-up'),dn=$('#tl-dn'),held=0,x0,y0,v0;
  function set(m){m=+m===43?300/7:+m;var p=m/(100+m)*100;bd.style.setProperty('--p',p.toFixed(2));up.textContent=one(m)+'%';dn.textContent=one(p)+'%'}
  function say(){put('markup',+r.value);r.setAttribute('aria-valuetext',up.textContent.slice(0,-1)+' percent markup is a '+dn.textContent.slice(0,-1)+' percent margin')}
  function pull(e){var b=bd.getBoundingClientRect(),p=Math.min(.5,Math.max(1/11,(e.clientX-b.left)/b.width));r.value=Math.round(p/(1-p)*100);set(+r.value)}
  r.addEventListener('input',function(){set(+r.value);say()});
  bd.addEventListener('pointerdown',function(e){if(e.button)return;v0=+r.value;x0=e.clientX;y0=e.clientY;held=e.pointerType==='mouse'?2:1;bd.classList.add('go2');if(held===2){e.preventDefault();pull(e)}bd.setPointerCapture(e.pointerId)});
  bd.addEventListener('pointermove',function(e){if(!held)return;var dx=Math.abs(e.clientX-x0),dy=Math.abs(e.clientY-y0);if(held===1&&dx>4&&dx>dy)held=2;if(held===2)pull(e)});
  function drop(){held=0;bd.classList.remove('go2')}
  bd.addEventListener('pointerup',function(e){if(held)pull(e);drop();say()});
  bd.addEventListener('pointercancel',function(){r.value=v0;set(v0);drop()});
  var it=all('.tl-it'),ab='tslpb';
  function count(){var n=it.filter(function(x){return x.getAttribute('aria-pressed')!=='true'}).length;$('#tl-in').textContent=n;$('#tl-em').textContent=n?'Tap to put them in':'All in the bid';$('.tl-two').classList.toggle('tl-all',!n);return n}
  it.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
    put('out',it.map(function(x,i){return x.getAttribute('aria-pressed')==='true'?ab[i]:''}).join(''));$('#tl-say').textContent=count()+' left out'+($('.tl-all')?'. All in the bid':'')})});
  $('.tl-two .tl-go').addEventListener('click',function(e){put('out',ab);
    var s=document.documentElement.getAttribute('data-solo');if(s!==null&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();e.stopPropagation();location.href=s+'bids/#bids-year'}});
  var lot=all('.tl-lot'),now=0;
  function light(i){lot[now].classList.remove('on');lot[now].firstElementChild.removeAttribute('aria-current');now=i;lot[i].classList.add('on');lot[i].firstElementChild.setAttribute('aria-current','true')}
  lot.forEach(function(l,i){l.firstElementChild.addEventListener('click',function(){put('pick',i);if(i===now)$('.tl-three .tl-go').click();else light(i)})});
  function sync(){var m=+get('markup'),o=get('out'),k=get('pick');if(m>=10&&m<=100){r.value=Math.round(m);set(r.value);say()}
    if(o!=null){it.forEach(function(b,i){b.setAttribute('aria-pressed',String(o).indexOf(ab[i])>-1)});count()}
    if(k!=null&&k!==''&&lot[+k]&&+k!==now)light(+k)}
  sync();addEventListener('pcg:page',function(e){if(e.detail==='tools')sync()});
});

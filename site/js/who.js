PCG.page('who',function(el){
'use strict';
var Q=function(c){return el.querySelector(c)},st=Q('.q-stage'),cv=Q('.q-cv'),pic=Q('.q-pic'),g=cv.getContext('2d'),tape=Q('.q-tape'),blade=Q('.q-blade'),cas=Q('.q-case'),hint=Q('.q-hint'),row=Q('.q-row'),
 num=Q('.q-v'),doing=[Q('.q-d1'),Q('.q-d2')],sms=Q('.q-sms'),mail=Q('.q-mail'),ps=el.querySelectorAll('.q-p'),bt=el.querySelectorAll('.q-stops button');
if(!g)return;
var LO=1,HI=12,STOP=[2,4,7.5,12],MARK=[0,3,5,10],s=2,want=2,z=0,pal=0,gd='',U=100,Z0=0,W=0,H=0,dp=1,wide=true,tilt=0,tiltW=0,clip=null,DEG=Math.PI/180;
var cl=function(v,a,b){return v<a?a:v>b?b:v},ph=function(p,a,b){return cl((p-a)/(b-a),0,1)},mix=function(a,b,t){return a+(b-a)*t},ease=function(t){return t*t*(3-2*t)},out=function(t){return 1-Math.pow(1-t,3)};
function hx(h){return[1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})}
var P={hill:['#7EA6DD','#4B73A8','#365A87','#1E3857'],edge:['#6D97D1','#41689B','#2E4F7A','#172D49'],cut:['#6791CB','#345784','#234268','#122641'],shade:['#6892CD','#3D6396','#2B4B75','#152A45'],
 wallF:['#2B4A73','#1C3556','#1C3556','#2B4A73'],wallL:['#3A5F8F','#264468','#152E4D','#1F3B60'],roof:['#1C3556','#122033','#0F1C30','#3A5F8F'],eave:['#4C73A6','#3A5F8F','#2B4A73','#4C73A6'],glass:['#DCE8F8','#CFDFF4','#D9E6F7','#FFFFFF'],shine:['#FFFFFF','#E9F1FB','#EEF4FC','#FFFFFF'],
 water:['#C4D8F3','#8FB4E6','#4A73A9','#33557F'],rail:['#1C3556','#122033','#0C1626','#9DBDE8'],riser:['#B4C0D0','#B4C0D0','#A9B8CD','#5F83B4'],
 dark:['#1C3556','#1C3556','#1C3556','#1C3556'],darkL:['#2B4A73','#2B4A73','#2B4A73','#2B4A73'],cov:['#1C3556','#152741','#122033','#33557F'],seam:['#3A5F8F','#33507A','#2B4A73','#5F88BF']},C={};
Object.keys(P).forEach(function(n){P[n]=P[n].map(hx)});
function colours(){var i=cl(Math.floor(pal),0,2),t=pal-i;Object.keys(P).forEach(function(n){var a=P[n][i],b=P[n][i+1];C[n]='rgb('+[0,1,2].map(function(m){return Math.round(mix(a[m],b[m],t))}).join()+')'});
 var w=ph(s,7.6,8.6);C.plate='rgb('+[0,1,2].map(function(m){return Math.round(mix(mix(P.hill[i][m],P.hill[i+1][m],t),mix(P.water[i][m],P.water[i+1][m],t),w))}).join()+')';if(C.plate!==gd){gd=C.plate;st.style.setProperty('--gd',gd)}}
var POST='#D9DCE1',POSTL='#AEB5BF',FACE='#D3D9E2',SIDE='#C9D0DA',WHITE='#fff';
var ca,sa,ce,se,k,ox,oy;
function X(x,y){return ox+(x*ca+y*sa)*k}function Y(x,y,h){return oy-(h*ce-(y*ca-x*sa)*se)*k}
function path(p){g.beginPath();for(var i=0;i<p.length;i+=3){var a=X(p[i],p[i+1]),b=Y(p[i],p[i+1],p[i+2]);i?g.lineTo(a,b):g.moveTo(a,b)}}
function poly(p,f){path(p);g.closePath();if(f){g.fillStyle=f;g.fill()}}
function line(p,c,w){path(p);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function box(x0,x1,y0,y1,z0,z1,T,F,L){if(x1<=x0||y1<=y0||z1<=z0)return;
 if(L)poly([x0,y0,z0,x0,y1,z0,x0,y1,z1,x0,y0,z1],L);if(F)poly([x0,y1,z0,x1,y1,z0,x1,y1,z1,x0,y1,z1],F);if(T)poly([x0,y0,z1,x1,y0,z1,x1,y1,z1,x0,y1,z1],T)}
function ff(x0,x1,y,z0,z1,c){poly([x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z1],c)}
function fl(x,y0,y1,z0,z1,c){poly([x,y0,z0,x,y1,z0,x,y1,z1,x,y0,z1],c)}
var HX0=-4,HX1=66,BACK=-18,STEP=14/12,N=18,SL=.4,LAKE=-N*STEP-.5,YM=97,ZP=LAKE;
function front(i,x){if(i<0)return BACK;if(i<2)return i?20:12.2;var y=20+(i-1)*STEP/SL,w=Math.min(1,(i-1)/3);return y+Math.sin(x*.085+i*.31)*2.1*w+Math.sin(x*.21-i*.5)*.9*w+(i>9?(x-20)*(x-20)*.0022*(i-9)*.25:0)}
function grade(x,y){for(var i=0;i<N;i++)if(y<front(i,x))return Math.max(-i*STEP,ZP);return ZP}
var R=7/12,T=11/12;
var A={x0:4,x1:25,y0:0,y1:12,h:1.75,a:.2,b:1.9,rail:'flr',gap:[10.3,19.7]},B={x0:3,x1:36,y0:12+4*T,y1:30.5,h:1.75-5*R,a:2,b:3.3,rail:'fl',gap:[14.3,20.7]},D={x0:28,x1:50,y0:0,y1:13,h:10,a:4.05,b:5.2,rail:'flr'},
 E={x0:6,x1:47,y0:30.5+12*T,y1:57,h:1.75-18*R,a:5,b:6.5,rail:'flr',gap:[22.3,28.7]},F={x0:36.1,x1:57,y0:13.6,y1:29,h:0,a:7.6,b:8.8,rail:'fr'},G={x0:8,x1:42,y0:57+18*T,y1:57+18*T+15,h:1.75-37*R,a:9.2,b:10.4};
var S0={x0:10,x1:20,y:12,h:A.h,n:5,a:1.2,b:1.95},S1={x0:14,x1:21,y:B.y1,h:B.h,n:13,a:4.8,b:5.6},S2={x0:22,x1:29,y:E.y1,h:E.h,n:19,a:8.3,b:9.3};
var decks=[A,B,D,E,F,G];
function hash(n){n=Math.sin(n*127.1)*43758.5;return n-Math.floor(n)}
var TONE=['#FFFFFF','#F8F9FB','#F1F3F6','#FBFCFD'];
function deck(d){var p=ph(s,d.a,d.b);if(p<=0)return;
 var bd=5.5/12,gp=.1875/12,th=1/12,jh=9.25/12,top=d.h,jt=top-th,jb=jt-jh,bmh=11.25/12,x,y,i,n;
 var pp=ph(p,0,.2),by=d.y1-1.8,np=Math.max(2,Math.round((d.x1-d.x0-3)/8)),rows=(d.y1-d.y0>13.5&&d!==D)?[d.y0+2.2,by]:[by];
 rows.forEach(function(ry){for(i=np;i>=0;i--){x=mix(d.x0+1.5,d.x1-1.5,i/np);var gz=grade(x,ry),t=ph(pp,(np-i)/(np+2),(np-i+2)/(np+2)),tz=mix(gz,jb-bmh,out(t));if(t>0&&tz>gz){box(x-.55,x+.55,ry-.55,ry+.55,gz-.1,gz+.25,POSTL,C.eave,C.cut);box(x-.25,x+.25,ry-.25,ry+.25,gz+.2,tz,POST,POST,POSTL)}}
  var t2=ph(p,.16,.26);if(t2>0)box(d.x1-(d.x1-d.x0)*t2,d.x1,ry-.13,ry+.13,jb-bmh,jb,POST,POST,POSTL)});
 var pj=ph(p,.22,.5),pb=ph(p,.4,.86),L=d.x1-d.x0,J=Math.round(L/(16/12)),nb=Math.floor((d.y1-d.y0)/(bd+gp)),laid=pb*nb;
 if(pb<1)for(i=J;i>=0;i--){n=(J-i)/J;var tj=ph(pj*1.15,n,n+.15);if(tj<=0)continue;x=d.x0+L*i/J;y=mix(d.y1,d.y0,out(tj));box(x-.0625,x+.0625,y,d.y1,jb,jt,'#EEF1F5',POST,POSTL)}
 var pr=ph(p,.36,.46);if(pr>0){box(d.x0-.06,d.x0+.06,d.y0,mix(d.y0,d.y1,pr),jb,jt,'#EEF1F5',null,POSTL);box(d.x0,mix(d.x0,d.x1,pr),d.y1-.06,d.y1+.06,jb,jt,'#EEF1F5',FACE,null)}
 if(laid>0){var full=Math.floor(laid),fine=k*bd*dp>2.2;
  if(!fine)poly([d.x0-.08,d.y0,top,d.x1+.08,d.y0,top,d.x1+.08,d.y0+full*(bd+gp),top,d.x0-.08,d.y0+full*(bd+gp),top],'#F7F9FB');
  else{poly([d.x0-.08,d.y0,top-.02,d.x1+.08,d.y0,top-.02,d.x1+.08,d.y0+full*(bd+gp),top-.02,d.x0-.08,d.y0+full*(bd+gp),top-.02],'#8C97A8');
   for(i=0;i<full;i++){y=d.y0+i*(bd+gp);poly([d.x0-.08,y,top,d.x1+.08,y,top,d.x1+.08,y+bd,top,d.x0-.08,y+bd,top],TONE[Math.floor(hash(i+d.a*9)*4)])}}
  y=d.y0+full*(bd+gp);poly([d.x0-.08,d.y0,top-th,d.x0-.08,y,top-th,d.x0-.08,y,top,d.x0-.08,d.y0,top],SIDE);
  if(full<nb){var tb=laid-full,sl=(1-out(tb))*Math.min(4,d.y1-y);box(d.x0-.08,d.x1+.08,y+sl,y+sl+bd,top-th+(1-tb)*.5,top+(1-tb)*.5,WHITE,FACE,SIDE)}
  else box(d.x0-.08,d.x1+.08,d.y1-.05,d.y1+.08,jb,top,WHITE,FACE,'#B9C1CD')}}
function rail(d,near){var p=ph(ph(s,d.a,d.b),.78,1);if(!d.rail||p<=0)return;var h=d.h,rh=3*out(ph(p,0,.5)),pc=ph(p,.4,1),runs=[];
 if(!near){if(d.rail.indexOf('r')>=0)runs.push([d.x1-.2,d.y0+.2,d.x1-.2,d.y1-.2]);if(d===B&&s<7.9){var q=1-ph(s,7.6,7.9);fence(d.x1-.2,d.y0+.2,h,d.x1-.2,d.y1-.2,h,rh*q,s>7.6?0:pc)}}
 else{if(d.rail.indexOf('l')>=0)runs.push([d.x0+.2,d.y0+.2,d.x0+.2,d.y1-.2]);
  var cut=d.gap&&s>(d===A?S0:d===B?S1:S2).a;   // the front rail opens where the stair goes down
  if(cut)runs.push([d.x1-.2,d.y1-.2,d.gap[1]+.2,d.y1-.2],[d.gap[0]-.2,d.y1-.2,d.x0+.2,d.y1-.2]);else runs.push([d.x1-.2,d.y1-.2,d.x0+.2,d.y1-.2])}
 runs.forEach(function(r){fence(r[0],r[1],h,r[2],r[3],h,rh,pc)})}
function dot(x,y,h,r){g.fillStyle=WHITE;g.beginPath();g.arc(X(x,y),Y(x,y,h),r,0,7);g.fill()}
function fence(x0,y0,h0,x1,y1,h1,rh,pc){if(rh<=.05)return;var len=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(len/6)),i,t,w=Math.max(.35,k/90),nc=k*dp>14?9:k*dp>9?6:4;
 if(pc>0){g.globalAlpha=.85;for(i=1;i<=nc;i++){t=rh*i/(nc+.7);line([x0,y0,h0+t,mix(x0,x1,pc),mix(y0,y1,pc),mix(h0,h1,pc)+t],C.rail,w)}g.globalAlpha=1}
 for(i=0;i<=n;i++){t=i/n;var x=mix(x0,x1,t),y=mix(y0,y1,t),h=mix(h0,h1,t);line([x,y,h,x,y,h+rh+.12],C.rail,Math.max(1.1,k*.24))}
 if(pc>0)line([x0,y0,h0+rh,mix(x0,x1,pc),mix(y0,y1,pc),mix(h0,h1,pc)+rh],C.rail,Math.max(1.2,k*.2));
 var nt=ph(pal,2.2,3);if(nt>0&&pc>0)for(i=0;i<=n;i++){t=i/n;dot(mix(x0,x1,t),mix(y0,y1,t),mix(h0,h1,t)+rh+.22,nt*Math.max(1.3,k*.2))}}
function stair(q){var p=ph(s,q.a,q.b);if(p<=0)return;var m=q.n-1,i,y,h,ts=ph(p,0,.4),nt=ph(pal,2.2,3),hb=q.h-q.n*R,ye=q.y+m*T,far=[],near=[];
 var yy=mix(q.y,ye,ts),hh=mix(q.h,q.h-m*R,ts);
 [q.x1-.1,(q.x0+q.x1)/2,q.x0+.02].forEach(function(x){poly(ts<1?[x,q.y,q.h-.1,x,yy,hh-.1,x,yy,hh-1.05,x,q.y,q.h-1.3]:[x,q.y,q.h-.1,x,ye,hb+R-.1,x,ye,hb,x,ye-.85/R*T*.9,hb,x,q.y,q.h-1.35],POSTL)});
 var rs=ph(p,.7,1);if(rs>0)fence(q.x1-.1,q.y-.2,q.h,q.x1-.1,ye,hb+R,3*out(ph(rs,0,.5)),ph(rs,.3,1));
 for(i=0;i<Math.floor(p*m);i++){h=q.h-(i+1)*R;y=q.y+i*T;poly([q.x0,y,h,q.x1,y,h,q.x1,y,h+R-.08,q.x0,y,h+R-.08],C.riser);box(q.x0-.08,q.x1+.08,y,y+T+.06,h-.1,h,TONE[i%4],'#DDE2E9',SIDE);
  if(nt>0){g.globalAlpha=nt;line([q.x0+.2,y+T+.07,h-.18,q.x1-.2,y+T+.07,h-.18],'#fff',Math.max(.6,k*.07));g.globalAlpha=1}}
 if(p>=1)poly([q.x0,ye,hb,q.x1,ye,hb,q.x1,ye,hb+R-.08,q.x0,ye,hb+R-.08],C.riser);
 if(rs>0)fence(q.x0+.1,q.y-.2,q.h,q.x0+.1,ye,hb+R,3*out(ph(rs,0,.5)),ph(rs,.3,1))}
function sort(a){a.filter(Boolean).sort(function(m,n){return m[0]-n[0]}).forEach(function(m){m[1]()})}
function on(x,y,f){return[y-x,f]}
function pst(x,y,h,t,p,w){w=w||.3;return p>0&&on(x,y,function(){box(x-w,x+w,y-w,y+w,h,h+t*out(ph(p,0,.35)),WHITE,WHITE,SIDE)})}
function solid(o,p){var q=ph(p,.35,.55),r=ph(p,.5,1),i,n=Math.round((o.x1-o.x0)/1.6);if(q<=0)return;
 var yb=o.y0+o.o,yf=o.y1-o.o,bz=function(y){return mix(o.hb,o.hf,(y-o.y0)/(o.y1-o.y0))-.55};
 [yb,yf].forEach(function(y,j){if(j||!o.wall)box(mix(o.x1,o.x0,q)+.4,o.x1-.4,y-.2,y+.2,bz(y)-.95,bz(y),WHITE,'#EDF0F4',SIDE)});
 if(r<=0)return;var xl=mix(o.x1,o.x0,r);
 poly([xl,o.y0,o.hb,o.x1,o.y0,o.hb,o.x1,o.y1,o.hf,xl,o.y1,o.hf],C.cov);
 for(i=1;i<n;i++){var x=mix(o.x0,o.x1,i/n);if(x>xl)line([x,o.y0,o.hb,x,o.y1,o.hf],C.seam,Math.max(.6,k*.055))}
 poly([xl,o.y1,o.hf-.62,o.x1,o.y1,o.hf-.62,o.x1,o.y1,o.hf,xl,o.y1,o.hf],WHITE);poly([xl,o.y0,o.hb-.62,xl,o.y1,o.hf-.62,xl,o.y1,o.hf,xl,o.y0,o.hb],SIDE)}
var LV={x0:31,x1:46.2,y0:42.4,y1:56.2};
function louver(p){if(p<=0)return;var o=LV,h=E.h+8.6,t=.85,q=ph(p,.3,.5),w=.34,i,n=14,r=ph(p,.45,.95),an=(s<7?8:mix(8,58,ease(ph(s,7,7.5)))+(s>7.5?16*Math.sin((s-7.5)*2.6):0))*DEG,c=Math.cos(an)*.5,v=Math.sin(an)*.5,mid=h+t*.62;
 if(q<=0)return;var xa=mix(o.x1,o.x0,q),ya=mix(o.y0,o.y1,q);
 box(xa,o.x1,o.y0,o.y0+w,h,h+t,WHITE,'#C3CBD6',SIDE);box(o.x1-w,o.x1,o.y0,ya,h,h+t,WHITE,'#E6EAF0','#B4BDCA');
 for(i=n-1;i>=0;i--){if((n-1-i)/n>r||r<=0)continue;var x=mix(o.x0+w,o.x1-w,(i+.5)/n);poly([x-c,o.y0+w,mid+v,x+c,o.y0+w,mid-v,x+c,o.y1-w,mid-v,x-c,o.y1-w,mid+v],i%2?'#F4F6F9':'#E9EDF3');line([x-c,o.y0+w,mid+v,x-c,o.y1-w,mid+v],WHITE,Math.max(.5,k*.06))}
 box(o.x0,o.x0+w,o.y0,ya,h,h+t,WHITE,'#E6EAF0','#D3D9E2');box(xa,o.x1,o.y1-w,o.y1,h,h+t,WHITE,'#EEF1F5',SIDE)}
function kitchenBack(p){if(p<=0)return;var h=E.h,b=2.9*out(ph(p,0,.5)),x0=32.6,x1=45.2,y0=43.2,y1=45.4,i;box(x0,x1,y0,y1,h,h+b,null,C.dark,C.darkL);if(p<.5)return;
 [[32.9,34.7],[34.9,36.7],[41,42.8]].forEach(function(d){ff(d[0],d[1],y1+.01,h+.35,h+2.6,'#3A5F8F');line([d[1]-.25,y1+.02,h+1.9,d[1]-.25,y1+.02,h+2.4],WHITE,Math.max(.6,k*.07))});
 ff(37,40.7,y1+.01,h+.35,h+1.75,'#AEB5BF');line([38.85,y1+.02,h+.35,38.85,y1+.02,h+1.75],'#5F6C7F',Math.max(.5,k*.05));
 var c=ph(p,.5,.75);if(c>0)box(x1+.15-(x1-x0+.3)*c,x1+.15,y0-.1,y1+.2,h+2.9,h+3.15,WHITE,'#DDE2E9',SIDE);
 var q=out(ph(p,.7,1));if(q>0){box(37,40.7,y1-.3,y1+.28,h+2.05,h+2.9,'#E6EAF0','#C9D0DA','#AEB5BF');for(i=0;i<4;i++)line([37.6+i*.85,y1+.3,h+2.48,37.9+i*.85,y1+.3,h+2.48],'#1C3556',Math.max(.9,k*.16));
  box(37.1,40.6,y0+.35,y1-.15,h+3.15,h+3.15+1.35*q,'#E6EAF0','#BFC7D2','#9AA4B3');line([37.5,y1-.05,h+3.6,40.2,y1-.05,h+3.6],'#1C3556',Math.max(1,k*.13))}}
function kitchenSide(p){if(p<=.25)return;var h=E.h,b=2.9*out(ph(p,.25,.6)),x0=43,x1=45.2,y0=45.4,y1=52;box(x0,x1,y0,y1,h,h+b,null,C.dark,C.darkL);if(p<.6)return;
 for(var i=0;i<3;i++)fl(x0-.01,45.9+i*2,47.6+i*2,h+.35,h+2.6,'#5F88BF');box(x0-.15,x1+.15,y0+.2,y0+.2+(y1-y0+.05)*ph(p,.6,.85),h+2.9,h+3.15,WHITE,'#DDE2E9',SIDE)}
function flame(x,y,h,u,c,q,a){var X0=X(x,y),Y0=Y(x,y,h),w=.52*u*k,t=1.9*u*k*q;g.beginPath();g.moveTo(X0,Y0);g.bezierCurveTo(X0-w*1.5,Y0-t*.1,X0-w*.95,Y0-t*.5,X0+a*w,Y0-t);g.bezierCurveTo(X0+w*.55,Y0-t*.6,X0+w*1.6,Y0-t*.3,X0,Y0);g.fillStyle=c;g.fill()}
function pit(x,y,h,p,m){if(p<=0)return;var b=1.35*out(ph(p,0,.45)),r=m||1.9,q=ph(p,.5,1);box(x-r,x+r,y-r,y+r,h,h+b,WHITE,C.dark,C.darkL);if(b>1){var i=.42*r;poly([x-r+i,y-r+i,h+b,x+r-i,y-r+i,h+b,x+r-i,y+r-i,h+b,x-r+i,y+r-i,h+b],'#122033')}
 if(q>0)[[.5,-.45,.95],[-.6,-.3,1],[.1,.05,1.45],[-.45,.5,.85],[.6,.4,.9]].forEach(function(f,n){var v=1+.16*Math.sin(ft*5+n*2.1),a=.45*Math.sin(ft*3.7+n*1.7);flame(x+f[0]*r*.55,y+f[1]*r*.55,h+b,f[2]*1.25,'#8FB4E6',q*v,a);flame(x+f[0]*r*.55,y+f[1]*r*.55,h+b,f[2]*.75,'#fff',q*v,a)})}
function bench(x0,x1,y,h,p){if(p<=0)return;var u=out(p);box(x0,x1,y-.35,y,h,h+3*u,C.eave,C.darkL,C.dark);box(x0,x1,y,y+1.7,h+.35,h+1.45*u,'#3A5F8F',C.dark,C.darkL)}
function table(x0,x1,y0,y1,h,p){if(p<=0)return;var u=out(p),my=(y0+y1)/2;var bn=function(a,b){[x1-.7,x0+.3].forEach(function(x){box(x,x+.4,a+.1,b-.1,h,h+1.2*u,null,C.dark,C.darkL)});box(x0,x1,a,b,h+1.2*u,h+1.45*u,'#8FB4E6',C.dark,C.darkL)};bn(y0-1.5,y0-.5);[x1-1.1,x0+.6].forEach(function(x){box(x,x+.5,my-.8,my+.8,h,h+2.2*u,null,C.dark,C.darkL)});box(x0-.4,x1+.4,y0,y1,h+2.2*u,h+2.5*u,'#8FB4E6',C.dark,C.darkL);bn(y1+.5,y1+1.5)}
function ring(cx,cy,h,r,a,b){var p=[],i,m=36;for(i=0;i<=m;i++){var t=mix(a,b,i/m);p.push(cx+Math.cos(t)*r,cy+Math.sin(t)*r,h)}return p}
function tub(cx,cy,h0,p){if(p<=0)return;var r=3.6,h=h0+2.6*out(p),a=Math.atan2(ca,-sa),q=ring(cx,cy,h0,r,a-Math.PI/2,a+Math.PI/2),u=ring(cx,cy,h,r,a+Math.PI/2,a-Math.PI/2);poly(q.concat(u),'#2B4A73');poly(ring(cx,cy,h,r,0,6.2832),WHITE);poly(ring(cx,cy,h,r-.5,0,6.2832),'#8FB4E6')}
function man(x,y,h,pose,dir,shirt,p){if(p<=0)return;var u=k*.98,x0=X(x,y),y0=Y(x,y,h),v=out(p),A0=function(a){return x0+a*u*dir},B0=function(b){return y0-b*u*v},ln=function(p,w,c){g.beginPath();p.forEach(function(q,i){i?g.lineTo(A0(q[0]),B0(q[1])):g.moveTo(A0(q[0]),B0(q[1]))});g.strokeStyle=c;g.lineWidth=w*u;g.stroke()},PANT='#122033',SKIN='#D9B99B',CAP='#122033';
 g.lineCap='round';g.lineJoin='round';var kn=pose==='kneel',d=kn?-1.35:0,e=kn?.45:0,wk=pose==='carry';
 if(kn){ln([[-.15,1.75],[.62,1.5],[.6,.15],[.85,.12]],.42,PANT);ln([[-.2,1.7],[-.3,.22],[-1.15,.2]],.42,PANT)}
 else if(wk){ln([[-.02,2.9],[-.28,1.55],[-.72,.32],[-.5,.14]],.42,PANT);ln([[.04,2.9],[.42,1.6],[.5,.14],[.76,.13]],.44,PANT)}
 else{ln([[-.1,2.9],[-.26,1.5],[-.3,.14],[-.08,.12]],.42,PANT);ln([[.1,2.9],[.28,1.5],[.34,.14],[.58,.12]],.42,PANT)}
 g.beginPath();g.moveTo(A0(-.33),B0(2.75+d));g.lineTo(A0(-.44+e*.8),B0(4.6+d));g.quadraticCurveTo(A0(-.3+e),B0(4.95+d),A0(e),B0(4.95+d));g.quadraticCurveTo(A0(.36+e),B0(4.95+d),A0(.44+e),B0(4.6+d));g.lineTo(A0(.33),B0(2.75+d));g.closePath();g.fillStyle=shirt;g.fill();ln([[-.24,2.86+d],[.24,2.86+d]],.26,'#5F6C7F');
 ln([[e*1.05,4.95+d],[e*1.12,5.2+d]],.24,SKIN);g.beginPath();g.arc(A0(e*1.2+.02),B0(5.42+d),.36*u,0,7);g.fillStyle=SKIN;g.fill();g.beginPath();g.arc(A0(e*1.2),B0(5.5+d),.38*u,Math.PI,0);g.fillStyle=CAP;g.fill();ln([[e*1.2-.28,5.52+d],[e*1.2+.62,5.5+d]],.13,CAP);
 if(wk){box(x-5.4,x+6.6,y+.42,y+.56,h+4.7*v,h+5.22*v,'#fff','#fff','#C9D0DA');line([x-5.4,y+.56,h+4.7*v,x+6.6,y+.56,h+4.7*v,x+6.6,y+.56,h+5.22*v,x-5.4,y+.56,h+5.22*v,x-5.4,y+.56,h+4.68*v],'#122033',Math.max(.6,k*.055));ln([[.12,4.42],[.62,3.86],[.72,4.45]],.3,shirt);ln([[.72,4.42],[.73,4.72]],.27,SKIN)}
 else if(kn){ln([[.6,3.1],[1,2.2],[1.3,1.25]],.28,shirt);ln([[1.28,1.3],[1.36,1.02]],.26,SKIN);ln([[1.15,.92],[1.58,.92]],.3,'#5F6C7F');ln([[1.52,.85],[1.52,.1]],.14,'#5F6C7F')}
 else if(pose==='point'){ln([[.3,4.5],[1,4.55],[1.5,4.95]],.28,shirt);ln([[1.5,4.95],[1.66,5.08]],.25,SKIN);ln([[-.36,4.45],[-.52,3.5],[-.36,2.8]],.28,shirt)}
 else{ln([[.36,4.45],[.52,3.6],[.62,2.95]],.28,shirt);ln([[-.36,4.45],[-.52,3.6],[-.5,2.95]],.28,shirt);ln([[.62,2.9],[.63,2.75]],.24,SKIN);ln([[-.5,2.9],[-.5,2.75]],.24,SKIN)}
 g.lineCap='butt';g.lineJoin='round'}
var BL='#3A5F8F',LT='#8FB4E6',SV='#AEB5BF';
function who(x,y,d,pose,dir,shirt,a){return s>a&&on(x,y,function(){man(typeof x==='number'?x:x,y,d.h,pose,dir,shirt,ph(s,a,a+.18))})}
function shade(z0){decks.forEach(function(d){var p=ph(ph(s,d.a,d.b),.4,.86);if(p<=0)return;var q=d.h-z0;if(q<=0)return;var a=q*.2,b=q*.1,y1=mix(d.y0,d.y1,p);poly([d.x0+a,d.y0+b,z0,d.x1+a,d.y0+b,z0,d.x1+a,y1+b,z0,d.x0+a,y1+b,z0],C.shade)})}
function hill(){var i,x,p,q,n,r;
 if(wide){poly([HX0,YM,ZP-1.4,HX1,YM,ZP-1.4,HX1,YM,ZP,HX0,YM,ZP],C.edge);poly([HX0,BACK,ZP,HX0,YM,ZP,HX0,YM,ZP-1.4,HX0,BACK,ZP-1.4],C.cut)}
 poly(wide?[HX0,BACK,ZP,HX1,BACK,ZP,HX1,YM,ZP,HX0,YM,ZP]:[-300,BACK-14,ZP,HX1,BACK-14,ZP,HX1+285,600,ZP,-1300,600,ZP],C.plate);if(s<8.6){g.save();g.clip();shade(ZP);g.restore()}
 for(i=N-1;i>=0;i--){var h=-i*STEP,lo=Math.max(ZP,h-STEP-(i===N-1?.5:0));if(h<=ZP+.01)continue;p=[HX1,BACK,h,HX0,BACK,h];q=[];for(x=HX0;x<HX1+1.2;x+=x<-12?4:1.25){var u=Math.min(x,HX1),fy=Math.min(YM,front(i,u)),c=(i<2?9:7)-u;if(!wide&&c>0)fy=Math.max(BACK,fy-2.1*c*c/(c+5));p.push(u,fy,h);q.push(u,fy)}
  r=[];for(n=0;n<q.length;n+=2)r.push(q[n],q[n+1],h);for(n=q.length-2;n>=0;n-=2)r.push(q[n],q[n+1],lo);
  poly(r,C.edge);poly([HX0,BACK,lo-.05,HX0,q[1],lo-.05,HX0,q[1],h,HX0,BACK,h],C.cut);poly(p,C.hill);g.save();g.clip();shade(h);g.restore()}}
function pane(x0,x1,z0,z1,y,n,door){if(z1<=z0)return;for(var i=0;i<n;i++){var a=mix(x0,x1,i/n)+.12,b=mix(x0,x1,(i+1)/n)-.12;ff(a,b,y,z0,z1,C.glass);
  if(pal<2.6){var w=(b-a)*.32,m=a+(b-a)*.3;poly([m,y,z0,m+w,y,z0,b,y,z0+(z1-z0)*.62,b,y,Math.min(z1,z0+(z1-z0)*.62+w*2.2)],C.shine)}
  if(door&&i===door)line([a+.32,y,z0+3,a+.32,y,z0+4.1],'#1C3556',Math.max(1,k*.13))}}
function house(){var i,u=ph(s,3,3.7),top=20*ease(u);
 if(u>0){box(26,54,-15,0,0,top,C.wallF,C.wallF,C.wallL);for(i=1;i<27;i++)if(i*.74<top)line([26,-15,i*.74,26,0,i*.74,54,0,i*.74],C.roof,Math.max(.25,k*.035));
  if(top>8){pane(29,39,.3,7.6,.02,2,1);pane(43,51,2.8,7.6,.02,2)}
  if(u>=.92){pane(29,47,10.2,17.6,.02,4,2);[[-13,-8.5],[-6.5,-2]].forEach(function(w){fl(26,w[0],w[1],13,17.6,C.glass)})}
  if(u>=1)box(24.4,55.6,-16.6,2.4,20,20.9,C.roof,C.eave,C.wallL)}
 box(0,26,-13,0,0,10.4,null,C.wallF,C.wallL);
 for(i=1;i<14;i++)line([0,-13,i*.74,0,0,i*.74,26,0,i*.74],C.roof,Math.max(.25,k*.035));
 ff(6.7,21.3,.01,1.6,9.1,C.roof);pane(7,21,1.75,8.8,.02,4,2);
 fl(-.01,-10.8,-2.2,3.1,8.7,C.wallF);[[-10.5,-6.65],[-6.35,-2.5]].forEach(function(w){fl(-.02,w[0],w[1],3.4,8.4,C.glass);if(pal<2.6){var y=w[0]+.9;poly([-.02,y,3.4,-.02,y+1.1,3.4,-.02,w[1],6.6,-.02,w[1],8],C.shine)}});
 box(-1.6,u>0?26:27.6,-14.6,2.6,10.4,11.2,C.roof,C.eave,C.wallL)}
function draw(){if(!W)return;g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';colours();look();
 var cp=ph(s,3.2,3.95),lp=ph(s,6.3,7.05),kp=ph(s,6.75,7.4),fp=ph(s,6.9,7.45),po=ph(s,10,10.9),dk=ph(s,10.8,11.8);
 hill();house();
 deck(D);rail(D,0);sort([who(41,8,D,'stand',-1,LT,5.3),who(46,9.5,D,'point',-1,BL,10.4)]);rail(D,1);
 deck(A);rail(A,0);
 sort([on(0,-1,function(){}),pst(4.8,11.2,A.h,6.75,po,.27),pst(9.3,11.2,A.h,6.75,po,.27),pst(20.7,11.2,A.h,6.75,po,.27),pst(24.3,11.2,A.h,6.75,po,.27),
  s<10&&on(13,7.4,function(){man(mix(9.5,14.6,ph(s,1,2)),cl(12*ph(ph(s,A.a,A.b),.4,.86)-1.4,1.2,7.6),A.h,'carry',1,BL,1)}),who(12.6,11,A,'stand',1,LT,10.6),who(17.2,11,A,'stand',-1,BL,10.8)]);
 rail(A,1);
 if(po>0)solid({x0:3.4,x1:25.8,y0:.1,y1:12.3,hb:10.2,hf:9.35,o:1.1,wall:1},po);
 if(s<3.1)box(8.6,21.4,15.3,19.4,-STEP,-STEP+.16,'#D9DCE1','#AEB5BF','#8C97A8');
 stair(S0);
 deck(F);rail(F,0);sort([on(52,15,function(){bench(49,56,14.5,F.h,ph(s,10.2,10.7))}),on(52.6,18.4,function(){pit(52.6,18.4,F.h,ph(s,10.4,11),1.8)}),on(52.8,24.2,function(){tub(52.8,24.2,F.h,ph(s,8.6,9.1))}),who(43.8,26,F,'stand',1,LT,9.2)]);rail(F,1);
 deck(B);rail(B,0);sort([pst(22.9,16.6,B.h,9,cp),pst(34.9,16.6,B.h,9,cp),pst(34.9,29.5,B.h,8.1,cp),pst(22.9,29.5,B.h,8.1,cp),on(29,23,function(){table(25.5,32,21.7,24.6,B.h,ph(s,3.55,3.95))}),
  who(8.6,26.6,B,'kneel',-1,LT,3.1),who(17.5,20.5,B,s>8?'stand':'point',1,BL,3.5),who(30.5,27.6,B,'stand',-1,LT,8.4),who(6.6,19.4,B,'carry',1,SV,6)]);
 rail(B,1);if(cp>0)solid({x0:21.4,x1:36.4,y0:15,y1:31.1,hb:B.h+10.4,hf:B.h+9.1,o:1.6},cp);
 stair(S1);
 deck(E);rail(E,0);sort([pst(31.4,42.8,E.h,8.6,lp),pst(45.8,42.8,E.h,8.6,lp),pst(45.8,55.8,E.h,8.6,lp),pst(31.4,55.8,E.h,8.6,lp),on(41,44,function(){kitchenBack(kp)}),on(43.4,49,function(){kitchenSide(kp)}),
  on(10,41.6,function(){bench(7.2,13,42.1,E.h,ph(fp,0,.4))}),on(10,48.6,function(){pit(10,48.8,E.h,fp,2.3)}),who(34.7,47.2,E,'stand',1,LT,7.05),who(24.5,46.5,E,'carry',1,BL,6.4),who(15.5,51,E,'stand',-1,SV,7.1),who(27.5,52.5,E,'point',1,LT,7.2),who(20,53.6,E,'stand',1,BL,9.6),who(18,46,E,'stand',1,BL,10.9)]);
 rail(E,1);louver(lp);stair(S2);
 if(dk>0){g.globalAlpha=dk;poly([G.x0-1.5,G.y0,LAKE+.02,G.x0,G.y0,LAKE+.02,G.x0,G.y1,LAKE+.02,G.x1,G.y1,LAKE+.02,G.x1,G.y1+1.7,LAKE+.02,G.x0-1.5,G.y1+1.7,LAKE+.02],'#8FB4E6');g.globalAlpha=1}
 deck(G);sort([who(14,80,G,'carry',1,BL,10.3),who(27,82,G,'point',1,LT,10.7),who(31,80,G,'stand',-1,SV,10.9),who(37,77,G,'stand',1,LT,11.2)]);
 if(dk>0)[[42,0],[33.5,1],[25,1],[16.5,1],[8.2,1],[8.2,.5],[8.2,0]].forEach(function(c,i){var x=Math.min(41.8,c[0]),y=i?mix(G.y0+.4,G.y1-.3,c[1]):G.y1-.3,q=out(ph(dk,i/9,i/9+.3));if(q>0){box(x-.16,x+.16,y-.16,y+.16,G.h,G.h+1.3*q,WHITE,C.dark,C.darkL);dot(x,y,G.h+1.3*q+.2,Math.max(1.5,k*.24)*q)}})}
var VIEW=[{az:41,l:.42,r:.985,t:.04,g:[-4,33,23,-2*STEP],pts:[[-1.6,-14.6,11.2],[27.6,-14.6,11.2],[33,23,-3.8],[-4,23,-3.8]]},
  {az:43,l:.42,r:.99,t:.035,g:[-4,60,37,-6*STEP],pts:[[-1.6,-14.6,11],[24.4,-16.6,20.9],[55.6,-16.6,20.9],[-4,37,-8.4],[54,37,-8.4]]},
  {az:46,l:.4,r:.99,t:.035,g:[-4,62,64,-14*STEP],pts:[[-1.6,-14.6,11],[24.4,-16.6,20.9],[55.6,-16.6,20.9],[-4,64,-17.7],[50,64,-17.7]]},
  {az:49,l:.405,r:.99,t:.03,g:[-4,66,93,LAKE],pts:[[-1.6,-14,8],[24.4,-16.6,20.9],[55.6,-16,20.9],[57,29,2],[44,93,-22.9],[-4,93,-22.9]]}],
 VM=[{az:41,l:.03,r:.98,g:[-88,70,300,-2*STEP],pts:[[-1.6,-14.6,11.2],[27.6,-14.6,11.2],[25.5,12,1.7],[21.4,19.4,-1],[8.6,19.4,-2]]},
  {az:45,l:.02,r:.985,g:[-88,70,300,-6*STEP],pts:[[-1.6,-14.6,10.4],[24.4,-16.6,20.9],[50,-16.6,20.9],[36.5,31,2],[4,30.5,-6]]},
  {az:49,el:23,l:.01,r:.985,g:[-88,80,300,-14*STEP],pts:[[-1.6,-14.6,10.4],[24.4,-16.6,20.9],[50,-16.6,20.9],[47,57,-9],[6,57,-15]]},
  {az:58,el:18,l:.02,r:.975,g:[-140,90,300,LAKE],pts:[[-1.6,-14.6,10.4],[24.4,-16.6,20.9],[50,-16,20.9],[57,29,2],[42,90,-20],[8,90,-20.6]]}];
function setup(v,l){var a=v*DEG,e=(l||25)*DEG;ca=Math.cos(a);sa=Math.sin(a);ce=Math.cos(e);se=Math.sin(e)}
var F4=[],TOP=0,BOT=[],LIM=0,TP=0;
function fit(v,i){setup(v.az,v.el);k=1;ox=oy=0;var a=1e9,b=-1e9,c=1e9,d=-1e9;v.pts.forEach(function(p){var x=X(p[0],p[1]),y=Y(p[0],p[1],p[2]);a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y)});
 var l=W*(!wide?v.l:innerHeight<=500?.52:v.l+(W<1000?.1:W<1200?.045:0)),r=W*v.r,t=wide?H*v.t:TOP,u=wide?bt[0].getBoundingClientRect().top-pic.getBoundingClientRect().top-4:BOT[i]-2,q=Math.min((r-l)/(b-a),(u-t)/(d-c)),free=(u-t)-(d-c)*q;return{az:v.az,el:v.el||25,g:v.g,x:v.pts[0][0]*.5+v.pts[1][0]*.5,y:v.pts[0][1]*.5+v.pts[v.pts.length-1][1]*.5,k:q,cx:(a+b)/2,cy:(c+d)/2,px:(l+r)/2,py:(t+u)/2+(wide?0:-free*.08)}}
function look(){var i=s<STOP[1]?0:s<STOP[2]?1:2,t=ease(cl((s-STOP[i])/(STOP[i+1]-STOP[i])*1.6,0,1)),a=F4[i],b=F4[i+1],m=mix(a.az,b.az,t),e=mix(a.el,b.el,t),u=ease(cl((s-STOP[i])/(STOP[i+1]-STOP[i])*2.4,0,1)),G4=[0,1,2,3].map(function(n){return mix(a.g[n],b.g[n],u)}),px=mix(a.x,b.x,t),py=mix(a.y,b.y,t),o;HX0=G4[0];HX1=G4[1];YM=G4[2];ZP=G4[3];
 setup(m,e);o=px*ca+py*sa;setup(m+tilt,e);o-=px*ca+py*sa;   // it turns around its own middle
 k=Math.exp(mix(Math.log(a.k),Math.log(b.k),t));ox=mix(a.px,b.px,t)+(o-mix(a.cx,b.cx,t))*k;oy=mix(a.py,b.py,t)-mix(a.cy,b.cy,t)*k;
 if(wide){var f=(LIM-TP)/(Y(HX0,YM,ZP-1.4)-TP);if(f<1){k*=f;oy=TP+(oy-TP)*f;ox=W*.7+(ox-W*.7)*f}}
 else if(s>2&&s<4){var L=W*.03,rx=X(36.4,30.9),d=W*.985-L;if(rx-L>d){var q=mix(1,d/(rx-L),ph(s,2,2.3));k*=q;ox=L+(ox-L)*q;oy=TOP+(oy-TOP)*q}}
 if(!wide&&s>2&&s<3.9)keep([27.6,-14.6,11.2],[4,30.5,-6.3],mix(BOT[0],BOT[1],ph(s,2.75,3.1)),ph(s,2,2.2)*(1-ph(s,3.2,3.9)));
 else if(!wide&&s>4.9&&s<7.4)keep([55.6,-16.6,20.9],[7,56,-18.5],BOT[2],ph(s,4.9,5.1)*(1-ph(s,6.8,7.4)))}
function keep(a,b,lim,w){var t=Y(a[0],a[1],a[2]),u=Y(b[0],b[1],b[2]),f;if(u<=lim)return;f=mix(1,Math.min(1,(lim-TOP)/(u-t)),w);k*=f;ox=W/2+(ox-W/2)*f;oy=t+(oy-t)*f;u=t+(u-t)*f;if(u>lim)oy-=Math.min((u-lim)*w,Math.max(0,t-TOP))}
function rule(){var w=tape.clientWidth,ch=cas.getBoundingClientRect().width,rh=tape.clientHeight,bh=parseFloat(getComputedStyle(st).getPropertyValue('--bl'))||rh*.6,i,d='',m='',o='',mk='',x,t;
 if(wide)bh=Math.round(rh*.6);Z0=parseFloat(getComputedStyle(Q('.q-head')).paddingLeft)||20;U=(w-Z0-ch-(wide?6:3))/HI;var y0=rh-bh;
 for(i=1;i<HI*8;i++){x=(Z0+i*U/8).toFixed(2);if(i%8){t=bh*(i%4===0?.52:i%2===0?.36:.22);if(U>40||i%2===0)d+='M'+x+' '+y0+'V'+(y0+t).toFixed(1)}else m+='M'+x+' '+y0+'V'+rh}
 var og=w<960?6:10,fs=Math.round(Math.min(bh*.56,U*.6)),up=wide?bt[0].offsetHeight*.72:0;
 for(i=1;i<=HI;i++)o+='<text x="'+(Z0+i*U-Math.max(2,U*.08)).toFixed(1)+'" y="'+(rh-bh*.13).toFixed(1)+'" text-anchor="end">'+i+'</text>';
 [3,5,10].forEach(function(v){mk+='M'+(Z0+v*U).toFixed(1)+' '+(wide?-up:y0-10).toFixed(1)+'V'+y0});
 var hk=Math.max(4,bh*.11),a=Z0-hk;
 blade.style.setProperty('--bn',fs+'px');
 blade.innerHTML='<svg width="'+w+'" height="'+rh+'"><defs><clipPath id="q-who-c"><rect x="0" y="0" width="0" height="'+rh+'"/></clipPath></defs><path d="'+(wide?mk:'')+'" stroke="currentColor" stroke-width="2"/><g clip-path="url(#q-who-c)"><rect x="'+Z0+'" y="'+y0+'" width="'+w+'" height="'+bh+'" fill="#fff"/><path d="'+d+'" stroke="#122033" stroke-width="'+(U>60?1.5:1)+'"/><path d="'+m+'" stroke="#122033" stroke-width="'+(U>60?2:1.5)+'"/>'+(wide?'':'<path d="'+mk+'" stroke="currentColor" stroke-width="2"/>')+o+'<path d="M'+Z0+' '+(rh-1)+'H'+w+'" stroke="#122033" stroke-width="2"/></g><path d="M'+a+' '+(y0-hk*.6)+'h'+(hk*3.4)+'v'+(hk*.6+bh*.34)+'h'+(-hk*2.4)+'v'+(bh*.66)+'h'+(-hk)+'z" fill="#AEB5BF"/><g fill="#122033"><circle cx="'+(a+hk*1.7)+'" cy="'+(y0+bh*.12)+'" r="'+hk*.3+'"/><circle cx="'+(a+hk*2.7)+'" cy="'+(y0+bh*.12)+'" r="'+hk*.3+'"/></g></svg>';
 clip=blade.querySelector('clipPath rect');
 [].forEach.call(bt,function(b,i){b.style.left=wide?(i?Z0+MARK[i]*U+og:Z0)+'px':'';b.style.width=wide?((i<3?Z0+MARK[i+1]*U-6:w)-Z0-MARK[i]*U-(i?og:0))+'px':''})}
function known(){var n=+PCG.sales;if(!n)try{n=+sessionStorage.getItem('pcg-sales')}catch(e){}return n>0?n:0}
function ask(v){var big=v>=10,a=(big?'more than $10':'about $'+v)+' million',m=encodeURIComponent('Hi Jade. We do '+a+' a year. Can we talk?');
 doing[0].textContent=big?'Doing more than':'Doing about';doing[1].textContent=(big?'$10':'$'+v)+'\u00a0million?';sms.href='sms:+13035509558?&body='+m;mail.href='mailto:jade@penderconsultinggroup.com?subject='+encodeURIComponent('Can we talk?')+'&body='+m}
var told='',asked=0,aim=0,rate=1/260;
function say(){var v=Math.round((aim||want)*2)/2,n=Math.round(want*2)/2,t='$'+(n>=10?'10+':n),x=Z0+want*U;
 if(touched){PCG.sales=v>=10?Math.max(10,known()||0):v;try{sessionStorage.setItem('pcg-sales',PCG.sales)}catch(e){}}   // the tape on Talk to Jade starts at this size
 cas.style.transform='translateX('+x+'px)';if(clip)clip.setAttribute('width',x+1.5);tape.style.setProperty('--u',x+cas.getBoundingClientRect().width+'px');
 if(told!==t){told=t;num.textContent=t}if(asked!==v){asked=v;ask(v)}tape.setAttribute('aria-valuenow',Math.min(10,v));tape.setAttribute('aria-valuetext',v>=10?'$10 million a year and up':'$'+v+' million a year');
 n=v>=10?3:v>=5?2:v>=3?1:0;if(n!==z){z=n;rate=Math.max(1,Math.abs(z-pal))/300;st.dataset.z=z;[].forEach.call(ps,function(p,i){p.classList.toggle('on',i===z)});[].forEach.call(bt,function(b,i){b.setAttribute('aria-pressed',i===z)})}}
var raf=0,go=null,lt=0,ft=0,vis=false,ff0=0;
function tick(t){raf=0;var dt=Math.min(50,Math.max(0,t-lt)||16);lt=t;
 if(go){var q=cl((t-go.t0)/go.ms,0,1);want=go.f(q);if(q>=1){go=null;aim=0}say()}
 s=Math.abs(want-s)<.002?want:mix(s,want,PCG.calm?1:1-Math.exp(-dt/55));tilt=Math.abs(tiltW-tilt)<.01?tiltW:mix(tilt,tiltW,1-Math.exp(-dt/120));
 pal=PCG.calm?z:pal+cl(z-pal,-dt*rate,dt*rate);draw();
 if(go||s!==want||pal!==z||tilt!==tiltW)raf=requestAnimationFrame(tick)}
function burn(){ff0=0;if(!vis||s<7)return;if(!raf&&!document.hidden){ft+=.09;draw()}ff0=setTimeout(burn,90)}
function wake(){if(!PCG.calm&&vis&&!ff0&&want>=7)ff0=setTimeout(burn,90);if(!raf){lt=performance.now();raf=requestAnimationFrame(tick)}}
function pull(v){go=null;aim=0;want=cl(v,LO,HI);say();wake()}
var touched=false,hold=null;
function touch(){touched=true;hint.classList.add('off')}
function run(v){touch();if(PCG.calm){pull(v);return}var a=want;aim=v;say();go={t0:performance.now(),ms:Math.min(900,450+Math.abs(v-a)*45),f:function(q){return mix(a,v,q<.5?2*q*q:1-2*(1-q)*(1-q))}};wake()}
function down(e){if(e.button)return;var r=tape.getBoundingClientRect(),x=e.clientX-r.left-Z0,on=e.currentTarget===tape,cx=want*U;
 hold={id:e.pointerId,x:e.clientX,s:want,moved:false,tape:on,jump:on&&(x<cx-8||x>cx+cas.getBoundingClientRect().width+8)?x/U:null}}
function move(e){if(!hold||e.pointerId!==hold.id)return;var dx=e.clientX-hold.x;if(!hold.moved){if(Math.abs(dx)<4)return;hold.moved=true;go=null;aim=0;touch();hold.s=want;st.classList.add('q-pull');try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}}pull(hold.s+dx/U)}
function up(e){if(!hold||e.pointerId!==hold.id)return;if(!hold.moved&&hold.jump!==null&&e.type==='pointerup')run(cl(hold.jump,LO,HI));hold=null;st.classList.remove('q-pull')}
[tape,pic].forEach(function(n){n.addEventListener('pointerdown',down);n.addEventListener('pointermove',move);n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up)});
[].forEach.call(bt,function(b,i){b.addEventListener('click',function(){run(STOP[i])})});
tape.addEventListener('keydown',function(e){var d={ArrowRight:.5,ArrowUp:.5,ArrowLeft:-.5,ArrowDown:-.5,PageUp:1,PageDown:-1}[e.key];
 if(e.key==='Home')run(LO);else if(e.key==='End')run(HI);else if(d){touch();pull(Math.round(((d<0?Math.min(10,want):want)+d)*2)/2)}else return;e.preventDefault()});
if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!PCG.calm){st.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){tiltW=(.5-e.clientX/innerWidth)*7;wake()}});st.addEventListener('pointerleave',function(){tiltW=0;wake()})}
function size(){var w=pic.clientWidth,h=pic.clientHeight;if(!w||!h)return;wide=innerWidth>900||innerHeight<=500;dp=Math.min(w<700?3:2,window.devicePixelRatio||1);if(w!==W||h!==H||cv.width!==Math.round(w*dp)){W=w;H=h;cv.width=Math.round(w*dp);cv.height=Math.round(h*dp)}
 var t=pic.getBoundingClientRect().top;TOP=row.getBoundingClientRect().bottom-t+8;BOT=[].map.call(ps,function(p){return p.getBoundingClientRect().top-t});
 LIM=bt[0].getBoundingClientRect().top-t-2;TP=H*.035;F4=(wide?VIEW:VM).map(fit);rule();say();draw();hush()}
function hush(){hint.style.display='';hint.style.display=Z0+want*U+cas.getBoundingClientRect().width+hint.scrollWidth>W?'none':''}
function from(){var n=known(),v=n>=10?HI:cl(n,LO,HI);if(!n||Math.min(10,want)===Math.min(10,v))return;go=null;aim=0;want=s=v;pal=0;say();pal=z;if(W){draw();hush()}}
from();size();addEventListener('resize',size);addEventListener('pcg:page',function(e){if(e.detail==='who')from()});if(document.fonts)document.fonts.ready.then(size);if(window.ResizeObserver)new ResizeObserver(size).observe(pic);
if(!PCG.calm)PCG.seen(tape,function(){setTimeout(function(){if(touched||hold||want!==2)return;go={t0:performance.now(),ms:1700,f:function(q){return 2+.72*Math.sin(Math.PI*ease(q))}};wake()},900)},.6);
if('IntersectionObserver'in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting;if(vis&&s>=7)wake()}).observe(pic);
el.q={draw:draw,set:function(v){touched=true;if(v!==2)touch();go=null;aim=0;want=s=v;say();pal=z;draw();if(s>=7)wake()}};
});

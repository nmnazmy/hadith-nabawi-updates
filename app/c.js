/* Golden butterflies over the Hasanat page, the light that breathes in the pictures, and the number that counts up. */
var HV={t:0,raf:0,last:0,b:[],sp:null};
function hvQuiet(){return !calmMove()}
function off(w,h){var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
/* one picture in a frame: k file, c class, l label, x what lies on top of it */
function hvc(k,c,l,x){if(c=='hero')return '<div class="hvb hero" role="img" aria-label="'+l+'"><i class="gl"></i>'+(x||'')+'</div>';return '<div class="hvb h'+k+' '+(c||'')+'"><img src="'+k+'.jpg" alt="'+l+'">'+(x||'')+'</div>'}
/* a real-looking butterfly: one wing and the body are pictures; each wing turns about the body in depth */
function fSp(){if(HV.sp)return HV.sp;var i=new Image();i.onload=function(){HV.ok=true;if(hvQuiet())hvGo()};i.src='fly.png';return HV.sp=i}
function halo(){if(HV.ha)return HV.ha;var o=off(64,64),c=o.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,214,110,.42)');g.addColorStop(.4,'rgba(255,205,95,.13)');g.addColorStop(1,'rgba(255,200,90,0)');c.fillStyle=g;c.fillRect(0,0,64,64);return HV.ha=o}
/* wing angle in radians, 0 flat, up positive: a quick beat, then a short glide with the wings a little raised */
function beat(b,t){var g=b.life!=null?1:Math.max(0,Math.min(1,.62+1.300*Math.sin(t*b.g+b.p*2)));var s=Math.sin(b.w);return {a:.30+(s*.98+.12*Math.sin(b.w*2))*g-.06*g,g:g}}
function fly(c,b,t){var im=fSp();if(!HV.ok)return;var q=beat(b,t),z=b.s/288,A=b.a==null?b.d||1:b.a,bank=b.bk||0,i;c.save();c.translate(b.x,b.y-Math.sin(b.w)*q.g*b.s*.07);
 c.globalAlpha=A*.8;c.drawImage(halo(),-b.s*.75,-b.s*.75,b.s*1.500,b.s*1.500);c.globalAlpha=A;c.rotate(b.r);c.scale(z,z*.96);
 for(i=-1;i<2;i+=2){var a=Math.max(-1.050,Math.min(1.380,q.a+i*bank)),x=Math.cos(a),y=Math.sin(a),f=1/(1-y*.22);c.save();c.transform(i*x*f,-y*.20,0,f,i*7,0);c.drawImage(im,0,0,144,288,0,-144,144,288);
  /* a raised wing catches the light */
  if(y>.35){c.globalAlpha=A*(y-.35)*.5;c.globalCompositeOperation='lighter';c.drawImage(im,0,0,144,288,0,-144,144,288)}c.restore()}
 c.drawImage(im,144,0,120,288,-60,-144,120,288);c.restore()}
function mkB(i,w,h){var d=[1,.72,.9,.6,1,.8,.55,.95,.66][i%9];return {x:Math.random()*w,y:h*(.1+Math.random()*.5),vx:0,vy:0,s:8+d*d*8,d:.55+d*.45,f:26+(1-d)*12+i%3*3,g:.75+i%4*.17,p:i*1.300,w:i,r:(Math.random()-.5),bk:0,home:i}}
/* each one wanders on its own path, turns its head to where it goes and leans into the turn */
function steer(b,w,h,t,dt){var n=b.home,tx=w*(.5+.44*Math.sin(t*(.13+n*.015)+n*2.1)),ty=h*(.29+.23*Math.sin(t*(.19+n*.012)+n*1.3)),q=beat(b,t);b.w+=b.f*(.35+.65*q.g)*dt;
 b.vx+=((tx-b.x)*.55+Math.sin(t*1.900+n)*34+Math.sin(t*5.300+n*3)*16)*dt;b.vy+=((ty-b.y)*.55+Math.cos(t*2.300+n*2)*30-(q.g-.6)*46)*dt;var k=Math.pow(.36,dt);b.vx*=k;b.vy*=k;b.x+=b.vx*dt;b.y+=b.vy*dt;turn(b,dt)}
function turn(b,dt){var T=Math.atan2(b.vx,Math.max(14,-b.vy+26))*.95,e=T-b.r;b.r+=e*Math.min(1,dt*3.500);b.bk+=(Math.max(-.42,Math.min(.42,e*.9))-b.bk)*Math.min(1,dt*5)}
/* a few butterflies leave the box that was ticked and fly up */
function burst(x,y){if(hvQuiet()||!document.getElementById('fx'))return;for(var i=0;i<9;i++){var a=-Math.PI/2+(i-4)*.3+(Math.random()-.5)*.2,v=120+Math.random()*130;HV.b.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:9+Math.random()*7,f:34+Math.random()*8,g:1,p:i,w:i,r:a+Math.PI/2,bk:0,life:2.6,a:1})}hvGo()}
function fitC(x,dpr){var r=x.getBoundingClientRect(),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h)return null;if(x.width!=w||x.height!=h){x.width=w;x.height=h}return r}
function hvDraw(t,dt){var any=false,W=innerWidth,H=innerHeight;
 var f=document.getElementById('fx');if(f){any=true;var q=Math.min(1.500,window.devicePixelRatio||1);fitC(f,q);var c=f.getContext('2d');c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,W,H);if(!HV.b.some(function(b){return b.home!=null}))for(var i=0;i<9;i++)HV.b.push(mkB(i,W,H));
  HV.b=HV.b.filter(function(b){if(b.home!=null){steer(b,W,H,t,dt)}else{b.life-=dt;if(b.life<=0)return false;b.vy-=24*dt;b.vx+=Math.sin(t*9+b.p)*160*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.w+=b.f*dt;turn(b,dt);b.a=Math.min(1,b.life)}fly(c,b,t);return true})}else HV.b=[];
 return any}
function hvGo(){if(HV.raf)return;HV.last=0;HV.raf=requestAnimationFrame(hvStep)}
function hvStep(ts){HV.raf=0;if(document.hidden)return;var dt=HV.last?(ts-HV.last)/1000:.033;if(HV.last&&dt<.014){HV.raf=requestAnimationFrame(hvStep);return}HV.last=ts;dt=Math.min(.06,dt);HV.t+=dt;fSp();if(!hvDraw(HV.t,dt))return;if(!hvQuiet())HV.raf=requestAnimationFrame(hvStep)}
document.addEventListener('visibilitychange',function(){if(!document.hidden)hvGo()});window.addEventListener('resize',function(){hvGo()});
/* the number counts up to its new value */
var CU={};function cup(id,n){var x=document.getElementById(id),a=CU[id]==null?n:CU[id],t0;CU[id]=n;if(!x)return;if(a==n||hvQuiet()){x.textContent=num(n);return}function f(t){if(!document.body.contains(x)||CU[id]!=n)return;t0=t0||t;var k=Math.min(1,(t-t0)/700);k=1-Math.pow(1-k,3);x.textContent=num(a+(n-a)*k);if(k<1)requestAnimationFrame(f)}x.textContent=num(a);requestAnimationFrame(f)}
/* which picture lies under a page and how: t = tall, seen in full first; s = soft, behind a list; r = dark, for reading */
function scene(top){if(!S.watch&&!S.settings.setup)return ['night','r'];if(top&&top.v=='acc')return ['hall','r'];if(S.watch||isHome())return null;var p,v=top&&top.v;if(top=='reader'){p=R?PRK.indexOf(R.k):-1;return p<0?['haram','r']:[p%2?'nabawi':'haram',R.i>0?'r':'t']}
 if(top=='sura')return ['nabawi','r'];if(v=='pic'||v=='jz')return null;if(v)return v=='has'?['sidra','t']:v=='suras'||v=='juz'||v=='recs'||v=='voice'||v=='listen'||v=='lq'||v=='asma'?['nabawi','s']:v=='month'?['night','s']:v=='duas'||v=='news'?['haram','s']:v=='set'||v=='fb'||v=='rep'?['hall','r']:['hall','s'];
 if(top&&top.mon!=null)return ['night','s'];return top&&top.cat?['haram','s']:null}
var SCN=null;
function isDy(){return !!(S&&S.p&&S.now>=S.p[1]-6&&S.now<S.p[4]-4)}
function scnDim(){var y=window.pageYOffset,m=isDy()?.74:.84;return SCN[1]=='r'?m:SCN[1]=='s'?Math.min(m,(isDy()?.42:.46)+Math.max(0,y)/600):Math.min(m,Math.max(0,(y-30)/300))}
function scnSet(top){var n=scene(top),b=document.body,k;SCN=n;['sidra','haram','nabawi','hall','night'].forEach(function(x){b.classList.toggle('a'+x,!!n&&n[0]==x)});var hm=isHome();b.classList.toggle('dy',!S.watch&&isDy());b.classList.toggle('hvn',!!n||hm);b.classList.toggle('mq',!!n||hm);b.classList.toggle('mqt',!!n&&n[1]=='t'&&!(top&&top.v));return n}
function mqDim(){if(!SCN)return;var d=scnDim();document.querySelector('#c i').style.opacity=d;rpDim(d)}
window.addEventListener('scroll',mqDim,{passive:true});

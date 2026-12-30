/* One living screen. Five places lie inside each other without end, in the order of the menu:
   0 Today, the prayer hall -> through the arch -> 1 Duas, Makkah -> water -> 2 Surahs, Madinah -> clouds -> 3 Months, the night sky -> its lake -> 4 Count, under the water -> through the arch -> 0 ...
   5 Hasanat, the Lote Tree, is above the clouds of Makkah.
   Plain WebGL2. The buildings are never bent: water moves only the floor, wind moves only the clouds. */
var W={gl:null,z:0,cur:0,t:0,via:null,an:null,nx:null,time:0,last:0,raf:0,q:[],lt:[],st:0,wq:[],push:0,on:true,live:false,seen:0,fn:0,me:[0,0,-1],mt:4};
/* y picture number; w from which height the scene is water; p ports: c centre, s how much smaller the next scene is, k shape 0 water 1 arch under water 2 sky 3 the great arch, r how clearly the next scene already shows; m the moon */
var SC=[{n:'hall',y:4,h:1.5,w:1.1029,cl:0,p:{arch:{to:1,c:[.5017,0.8606],s:.4165,k:3,r:1}},d:'arch'},
 {n:'haram',y:0,h:1.5,w:1.02,cl:1,p:{water:{to:2,c:[.5,1.27],s:.15,k:0,r:0},sky:{to:5,c:[.40,.30],s:.125,k:2,r:0}},d:'water',m:[.625,.500,.044]},
 {n:'nabawi',y:2,h:1.5,w:1.045,cl:1,p:{sky:{to:3,c:[.45,.33],s:.14,k:2,r:0}},d:'sky',m:[.70,.235,.062]},
 {n:'night',y:5,h:1.5,w:.975,cl:0,p:{water:{to:4,c:[.5,1.27],s:.15,k:0,r:0}},d:'water',m:[.5,.42,.14]},
 {n:'under',y:1,h:1.5,w:0,cl:0,p:{arch:{to:0,c:[.5,.605],s:.158,k:1,r:1}},d:'arch'},
 {n:'sidra',y:3,h:1.5,w:9,cl:.9,p:{mist:{to:1,c:[.5,1.14],s:.15,k:2,r:0}},d:'mist'}];
/* the place before each place, and the port that leads from there */
var BKS=[[4],[0],[1],[2],[3],[1,'sky']],HTB=['today','duas','suras','month','count','has'];
/* the real moon: the angle between sun and moon tonight, 0 new, half a turn full */
var MP={a:0};function moonA(){var t=S.date.split('-'),d=(Date.UTC(+t[0],t[1]-1,+t[2],0,S.now)-new Date().getTimezoneOffset()*-60000-946728000000)/864e5,q=Math.PI/180,D=(297.8502+12.19074912*d)*q,s=(357.5291+.98560028*d)*q,m=(134.9634+13.06499295*d)*q;
 var e=D/q+6.289*Math.sin(m)-2.1*Math.sin(s)+1.274*Math.sin(2*D-m)+.658*Math.sin(2*D)+.214*Math.sin(2*m)+.11*Math.sin(D);return ((e%360)+360)%360*q}
/* the sky follows the prayer times: minute, colour above, colour below, how much of it, how light the ground is */
/* where the moon stands now: highest when it is due south, lower to the left before and to the right after */
function moonAt(){var h=(S.now+(HX.o||0))/60,t=12+MP.a/Math.PI*12,f=((((h-t+12)%24)+24)%24-12)/12;SC[3].m=[.5+.19*f,.40+.045*f*f,.14]}
function hour(){var p=S.p,n=S.now+(HX.o||0),N=[[.02,.05,.07],[.05,.09,.10],0,0],K=[[p[0]-25].concat(N),[p[0]+12,[.08,.14,.25],[.72,.42,.30],.75,.16],[p[1]+4,[.24,.36,.50],[.95,.67,.42],.92,.45],[p[1]+75,[.27,.48,.68],[.80,.85,.84],1,.86],[p[2],[.20,.43,.66],[.70,.83,.88],1,1],[p[3]+30,[.27,.46,.63],[.93,.84,.66],1,.82],[p[4]-22,[.26,.33,.47],[.97,.66,.36],.95,.5],[p[4]+12,[.13,.15,.30],[.86,.40,.24],.8,.2],[p[5]+10].concat(N)];
 if(n<=K[0][0]||n>=K[8][0])return [N[0],N[1],[0,0]];for(var i=0;n>K[i+1][0];)i++;var a=K[i],b=K[i+1],f=(n-a[0])/(b[0]-a[0]),x=function(u,v){return u+(v-u)*f},c=function(k){return a[k].map(function(u,z){return x(u,b[k][z])})};return [c(1),c(2),[x(a[3],b[3]),x(a[4],b[4])]]}
var HX={};
var WV='#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
var WSM='#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 t;uniform float a;uniform int n;uniform vec4 d[10];void main(){vec2 c=texture(s,u).rg;float m=(texture(s,u+vec2(t.x,0.)).r+texture(s,u-vec2(t.x,0.)).r+texture(s,u+vec2(0.,t.y)).r+texture(s,u-vec2(0.,t.y)).r)*.25;c.g=(c.g+(m-c.r)*1.5)*.9945;c.r=(c.r+c.g)*.9985;vec2 w=vec2(u.x,(1.-u.y)*a);for(int i=0;i<n;i++){vec2 e=(w-d[i].xy)/d[i].z;c.r-=d[i].w*exp(-dot(e,e));}o=vec4(clamp(c,-2.,2.),0.,1.);}';
/* wind: rg how far the cloud was pushed, b how much it was cleared; both slowly come back */
var WW='#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 t;uniform float a;uniform int n;uniform vec4 d[10];void main(){vec4 c=texture(s,u-texture(s,u).rg*vec2(1.,-1./a)*.02)*.8+(texture(s,u+vec2(t.x,0.))+texture(s,u-vec2(t.x,0.))+texture(s,u+vec2(0.,t.y))+texture(s,u-vec2(0.,t.y)))*.05;c.rg*=.991;c.b*=.9945;vec2 w=vec2(u.x,(1.-u.y)*a);for(int i=0;i<n;i++){vec2 e=(w-d[i].xy)/.13;float g=exp(-dot(e,e));c.rg+=d[i].zw*g*1.25;c.b+=g*min(.16,length(d[i].zw)*7.);}o=vec4(clamp(c.rg,-.6,.6),clamp(c.b,0.,1.2),1.);}';
var WF=`#version 300 es
precision highp float;precision highp sampler2DArray;in vec2 u;out vec4 o;
uniform sampler2DArray T;uniform sampler2D s,C,N,K,Mo;uniform vec2 tx,sway;uniform float a,t,tm,by,still,px;
uniform vec4 L[3];   /* layer, image height, water line, cloud amount */
uniform vec4 P[2];   /* portal centre, scale, shape */
uniform float R[2];
uniform vec3 g0,g1;uniform vec2 dy,ph;uniform vec3 M[3]; /* sky colours, how much day, moon phase and place */
vec3 shade(float y){return mix(vec3(.050,.105,.082),vec3(.022,.048,.037),clamp(y,0.,1.));}
/* the tree grows about the shore; the land beyond the picture goes on, the sky stays open */
uniform float gr;uniform vec3 me;bool is(int i,float n){return abs(L[i].x-n)<.5;}float hs1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}vec2 tr(int i,vec2 p){if(!is(i,3.))return p;vec2 A=vec2(.5,.965);p=(p-A)/gr+A;if(p.y<.70)p.x=clamp(p.x,.004,.996);p.y=max(p.y,.004);return p;}
vec3 moon(int i,vec3 c,vec2 p,float sk,float lod,vec2 dy){vec2 d=(p-M[i].xy)/M[i].z;float q=dot(d,d);if(M[i].z>0.&&q<16.){float z=sqrt(max(0.,1.-q)),aa=.03/max(.02,M[i].z*12.);float e=smoothstep(-.07,.10,dot(vec3(d.x*.96+d.y*.28,0.,z),vec3(sin(ph.x),0.,-cos(ph.x))));vec3 mt=textureLod(Mo,d*vec2(.5,.5)+.5,max(0.,lod-2.)).rgb;float in1=(1.-smoothstep(.96-aa,1.,sqrt(q)))*sk;
   c+=vec3(.95,.86,.62)*ph.y*.16*exp(-q*.75)*sk*(1.-.7*dy.x);vec3 nm=max(c*(1.-in1*step(4.5,L[i].x)*(1.-min(1.,dy.x*1.8))),mt*(e*1.12+.055)+c*.35*(1.-e)*(1.-step(4.5,L[i].x))),md=mix(c,vec3(.95,.97,.99)*(mt*.85+.22),e*.80);c=mix(c,mix(nm,md,dy.x),in1);}return c;}
vec3 dl(vec3 c,float k){float l=dot(c,vec3(.3,.59,.11)),gr=smoothstep(.02,.10,c.g-max(c.r,c.b)*.98);vec3 n=pow(max(vec3(l),.0),vec3(.62))*vec3(1.03,1.,.93);n=mix(n,c*1.7+.03,.30);n=mix(n,c*1.75,gr);return mix(c,n,k*smoothstep(.035,.13,l));}
vec3 img(int i,vec2 p0,float lod){vec2 p=tr(i,p0);float y=p.y/L[i].y;vec3 c=textureLod(T,vec3(abs(mod(p.x+1.,2.)-1.),clamp(abs(y),.002,.998),L[i].x),lod).rgb;float w0=1.-step(.5,abs(L[i].x)),w2=1.-step(.5,abs(L[i].x-2.)),b=w0+w2;
 if(b>0.){vec3 m=textureLod(K,vec2(abs(mod(p.x+1.,2.)-1.),clamp(abs(y),.002,.995)*.5),max(0.,lod-.6)).rgb;float sk=y<0.?1.:m.r*w0+m.g*w2;vec3 sc=mix(g0,g1,smoothstep(-.05,.5,p.y));float li=dot(c,vec3(.3,.59,.11));
  vec3 lit=dl(c,.86*dy.y);if(w2>0.){float ss=smoothstep(.05,.16,c.r-c.b)*smoothstep(.54,.62,p.y)*(1.-smoothstep(.745,.757,p.y))*smoothstep(.175,.185,p.x)*(1.-smoothstep(.815,.83,p.x));lit=mix(lit,mix(g0,g1,.85)*(.80+li*.4),ss*dy.y);}lit+=mix(g1,g0,.35)*.42*dy.y*smoothstep(1.0,1.10,p.y)*(1.-smoothstep(1.2,1.45,p.y));
  c=mix(lit,mix(c,sc+c*.25,dy.x),sk);
  c=moon(i,c,p,sk,lod,dy);}
 else if(is(i,4.)){float ar=smoothstep(1.13,1.06,p.y);c=mix(c*mix(.80,1.,dy.x),dl(c,.80)*1.04,dy.y*ar)+g1*.16*dy.y*(1.-ar)*(1.-smoothstep(1.25,1.45,p.y));}
 else if(is(i,5.)){float sk=y<0.?1.:textureLod(K,vec2(abs(mod(p.x+1.,2.)-1.),.5+.5*clamp(y,.004,.998)),0.).g,li=max(c.r,max(c.g,c.b));vec2 g=floor(p*70.);vec3 sf=textureLod(T,vec3(abs(mod(p.x+1.,2.)-1.),clamp(abs(y),.002,.998),5.),lod+3.).rgb;li-=max(sf.r,max(sf.g,sf.b));c*=1.+still*.85*smoothstep(.10,.30,li)*sin(tm*(1.2+3.*hs1(g))+6.28*hs1(g+3.));
  c=mix(c,mix(g0,g1,smoothstep(.05,.92,p.y))+c*.10,dy.x*sk);c=mix(c,c*(1.+1.4*dy.y)+mix(vec3(.02,.045,.04),mix(g1,g0,smoothstep(1.,1.4,p.y))*.50,smoothstep(.95,1.02,p.y))*max(dy.y,dy.x*.35),1.-sk);
  c=moon(i,c,p,sk,lod,dy);float dp=p.y-.975;if(dp>0.){float sx=(p.x-M[i].x)/(.05+.13*dp);c+=(1.-dy.x)*vec3(.95,.86,.62)*ph.y*.50*exp(-sx*sx)*exp(-dp*3.2)*(.45+.55*sin(p.y*190.-tm*2.2+sin(p.x*34.+tm)*2.2));}
  if(me.z>=0.&&me.z<1.){vec2 D=normalize(vec2(.90,.40)),z=p-me.xy-D*me.z*.62;float al=-dot(z,D),ac=dot(z,vec2(-D.y,D.x));c+=vec3(1.,.95,.80)*step(0.,al)*exp(-al*11.)*exp(-ac*ac*110000.)*(1.-me.z)*1.4*sk*(1.-dy.x);}}
 else if(L[i].z<.01){float l=dot(c,vec3(.3,.59,.11));c=mix(mix(vec3(l)*vec3(.30,.62,.72),c,.45)*.62,c*1.22+vec3(.0,.035,.03)*dy.y,max(dy.x*.55,dy.y));}
 else if(is(i,3.)){float sk=y<0.?1.:textureLod(K,vec2(abs(mod(p.x+1.,2.)-1.),clamp(y,.002,.995)*.5),max(0.,lod-.6)).b;vec3 dc=mix(dl(c,.35)*1.12,dl(c,.95)*1.15+g1*.06,smoothstep(.86,1.0,p.y));c=mix(mix(c*.86,dc,dy.y),mix(g0,g1,smoothstep(.0,.62,p.y))+c*.18,dy.x*sk);}
 y=p0.y/L[i].y;c=mix(c,shade(p0.y/a),smoothstep(.80,.995,y));return c*mix(.45,1.,smoothstep(-.12,.12,y))*mix(1.,.25,smoothstep(1.,2.2,abs(p0.x-.5)*2.));}
float skm(int i,vec2 p){if(L[i].x>3.5)return 0.;p=tr(i,p);float y=p.y/L[i].y;if(y<0.)return 1.;vec3 m=textureLod(K,vec2(abs(mod(p.x+1.,2.)-1.),min(y,.995)*.5),0.).rgb;return L[i].x<.5?m.r:L[i].x<1.5?0.:L[i].x<2.5?m.g:m.b;}
vec4 cl1(vec2 p,float w,vec2 at,float dr,float fl){vec2 q=(p-at)/vec2(w,w*.6667);q.x+=tm*dr;q.x=fract(q.x);if(fl>0.)q.x=1.-q.x;if(q.y<0.||q.y>1.)return vec4(0.);vec2 e=vec2(q.x,q.y*.5);return vec4(textureGrad(C,e,vec2(.0025/w,0.),vec2(0.,.0018/w)).rgb,texture(C,e+vec2(0.,.5)).r);}
vec3 over(vec3 c,vec4 k,float al){return c*(1.-k.a*al)+k.rgb*al;}
vec3 clouds(vec3 c,vec2 p,vec3 w,float am,float gone){float f=am*(1.-gone)*(1.-.42*dy.y);if(f<.01)return c;float cut=1.-smoothstep(.12,.85,w.z);
 vec4 b=cl1(p-w.xy*.7,1.25,vec2(.1,-.14),.0045,1.);vec4 g=cl1(p-w.xy*1.15,1.75,vec2(-.2,-.26),-.0065,0.);float fade=1.-smoothstep(.40,.66,p.y);
 float nt=is(0,3.)?0.:1.;b.rgb*=vec3(.50,.54,.52)*(1.+.25*(1.-nt));g.rgb*=vec3(.58,.61,.57)*(1.+.25*(1.-nt));float up=1.+1.05*dy.y*nt;b.rgb*=up;g.rgb*=up;b.rgb=mix(b.rgb,vec3(dot(b.rgb,vec3(.34)))*mix(vec3(1.),g1+.25,.5),.45*dy.x);g.rgb=mix(g.rgb,vec3(dot(g.rgb,vec3(.34)))*mix(vec3(1.),g1+.25,.5),.45*dy.x);b.rgb=mix(b.rgb,vec3(pow(dot(b.rgb,vec3(.4)),.55))*vec3(1.02,1.03,1.05)*b.a,.85*dy.y);g.rgb=mix(g.rgb,vec3(pow(dot(g.rgb,vec3(.4)),.55))*vec3(1.04,1.04,1.05)*g.a,.85*dy.y);c=over(c,b,.62*f*cut*fade);return over(c,g,.80*f*mix(cut,cut*cut,.5)*fade);}
/* moving mist at the foot of the tree, and the light that breathes in its crown */
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs1(i),hs1(i+vec2(1.,0.)),f.x),mix(hs1(i+vec2(0.,1.)),hs1(i+vec2(1.,1.)),f.x),f.y);}
vec3 mist(vec3 c,vec2 p,vec3 w,float f){float r=length((p-vec2(.5,.965))/gr-vec2(0.,-.42));c+=vec3(1.,.78,.36)*exp(-r*r*7.)*(.10+.045*sin(tm*.8))*f*(1.-smoothstep(.8,1.,p.y));float cut=1.-smoothstep(.15,.95,w.z);vec2 z=p-w.xy;
 float s=ns(z*vec2(3.2,6.)+vec2(tm*.05,-tm*.035))*.6+ns(z*vec2(7.,13.)+vec2(-tm*.06,-tm*.06))*.4;float v=smoothstep(.70,1.02,p.y)*smoothstep(.36,.78,s);c=mix(c,mix(vec3(.44,.47,.38),vec3(.95,.80,.50),exp(-pow((p.x-.5)*2.4,2.))*.55),v*.42*f*cut);
 for(int i=0;i<3;i++){float k=float(i);vec4 q=cl1(z-w.xy*k*.4,1.05+k*.22,vec2(-.1+k*.33,.74+k*.17),(mod(k,2.)<.5?.012:-.010)*(1.+k*.35),mod(k,2.));q.rgb*=1.25;c=over(c,q,(.62+.1*k)*f*cut);}return c;}
float mask(vec2 p,vec4 q,float t,float r,float clr){vec2 d=p-q.xy;float R0=q.z*1.24,m;
 if(q.w<.5){float w=sin(atan(d.y,d.x)*5.+tm*1.7)*.014+sin(atan(d.y,d.x)*3.-tm*1.1)*.016;m=1.-smoothstep(R0*(.62+w),R0*(1.+w),length(d));}
 else if(q.w<1.5){float h=(p.y-.462)/.088,w=h<0.?-.01:.0805*pow(min(h,1.),.6);m=(1.-smoothstep(w-.006,w+.004,abs(d.x)))*(1.-smoothstep(.722,.734,p.y))*step(0.,h);}
 else if(q.w>2.5){m=p.x<0.||p.x>1.||p.y<0.||p.y>1.49?0.:texture(K,vec2(p.x,.5+p.y/3.)).r;}
 else{float w=sin(atan(d.y,d.x)*4.+tm*.6)*.06+sin(atan(d.y,d.x)*7.-tm*.4)*.03;m=1.-smoothstep(R0*(.35+w),R0*(1.08+w),length(d));}
 float v=mix(max(r,q.w>1.5?clr:0.),1.,smoothstep(.0,.34,t));return max(m*v,smoothstep(.80,.97,t));}
void main(){vec2 p=vec2(u.x,(1.-u.y)*a);float x1=texture(s,u+vec2(tx.x,0.)).r-texture(s,u-vec2(tx.x,0.)).r,y1=texture(s,u-vec2(0.,tx.y)).r-texture(s,u+vec2(0.,tx.y)).r;vec3 n=normalize(vec3(-x1*15.,-y1*15.,1.));vec3 w=texture(N,u).rgb;w.xy=w.xy;
 vec4 q=P[0];vec2 cn=vec2(.5,a*.5);vec2 F=(q.xy-q.z*cn)/(1.-q.z);float k=pow(q.z,t);vec2 p0=F+k*(p-F);bool gate=q.w>2.5,cloudy=q.w>1.5&&!gate,tree=is(0,3.);float kh=gate?pow(q.z,t*2.15):k;vec2 pg=F+kh*(p-F);
 float dive=(q.w<.5?1.:0.)*smoothstep(.12,.5,t)*(1.-smoothstep(.62,.98,t));
 float wz=L[0].z<.01?.55:smoothstep(L[0].z-.03,L[0].z+.07,pg.y);float fl=wz;
 vec2 bend=n.xy*.045*wz*k+dive*fl*still*.022*k*vec2(sin(p.y*17.+tm*5.),cos(p.x*13.+tm*4.));
 vec2 s0=pg+bend+sway*k;float l0=log2(max(1.,768.*kh/px));vec3 c=img(0,s0,l0);if(tree)c=mist(c,s0,w,1.);
 if(gate&&pg.y>1.1071){vec2 rp=vec2(s0.x,2.2058-s0.y);if(rp.y>0.)c+=img(1,cn+(F+k/kh*(rp-F)-q.xy)/q.z,l0+2.)*texture(K,vec2(clamp(rp.x,0.,1.),.5+rp.y/3.)).r*.34*max(0.,1.-(s0.y-1.1029)/.36);}
 if(L[0].z<.01){float r=sin(s0.x*23.+tm*.5)*sin(s0.x*11.-tm*.33)*.5+.5;c*=1.+.16*r*(1.-smoothstep(.0,.8,s0.y))*still;}
 vec2 pc=F+pow(q.z,t*1.45)*(p-F);
 float m=mask(gate?s0:p0+bend*.5,q,t,R[0],smoothstep(.25,.9,w.z));if(cloudy&&!tree)m*=mix(skm(0,s0),1.,smoothstep(.35,.7,t));
 if(m>.003){vec2 p1=cn+(p0+(L[1].z<.01?bend*.6:vec2(0.))-q.xy)/q.z;if(cloudy)m*=mix(1.-smoothstep(1.02,1.42,p1.y),1.,max(smoothstep(.5,.85,t),is(1,3.)||is(1,5.)?smoothstep(0.,.25,t):0.));vec3 d=img(1,p1,log2(max(1.,768.*k/q.z/px)));if(is(1,3.))d=mist(d,p1,vec3(0.),1.);if(L[1].w>.01)d=clouds(d,p1,vec3(0.),L[1].w*skm(1,p1),0.);
  vec4 q2=P[1];float m2=mask(p1,q2,0.,R[1],0.);if(m2>.003){vec2 p2=cn+(p1-q2.xy)/q2.z;vec3 e=img(2,p2,log2(max(1.,768.*k/q.z/q2.z/px)));if(L[2].w>.01)e=clouds(e,p2,vec3(0.),L[2].w*skm(2,p2),0.);d=mix(d,e,m2*(q2.w>.5&&q2.w<1.5?.86:1.));}
  float rim=gate?0.:m*(1.-m)*4.*(1.-smoothstep(.7,.95,t));if(q.w>.5&&q.w<1.5)d=mix(d*1.08+vec3(.10,.075,.02)+vec3(.62,.50,.24)*smoothstep(1.15,2.1,p1.y),d,smoothstep(.05,.6,t));c=mix(c,d,m);c+=vec3(.95,.80,.46)*rim*(q.w<.5?.16:q.w<1.5?.10:.30)*max(smoothstep(0.,.2,t),cloudy?.9:.25);}
 if(L[0].w>.01)c=clouds(c,pc,w,L[0].w*mix(skm(0,s0),1.,cloudy?smoothstep(.35,.7,t):0.),smoothstep(.80,.98,t));
 float hl=max(wz,L[0].z<.01?.8:0.),e=dot(n.xy,vec2(-.55,-.83));c*=1.-clamp(-e,0.,1.)*.7*hl;c+=vec3(.98,.90,.68)*(smoothstep(.03,.6,e)*.28+pow(clamp(e*1.25,0.,1.),5.)*.7)*hl;
 c=mix(c,c*vec3(.55,.98,.82)+vec3(0.,.03,.02),dive*.6);
 c*=mix(.60,1.,smoothstep(0.,.18,p.y));c=mix(c,shade(1.)*.7,by*smoothstep(a*.46,a*.74,p.y)*.9);
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}`;
function wProg(g,fs,N){function sh(t,x){var s=g.createShader(t);g.shaderSource(s,x);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));return s}var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,WV));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs));g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));var o={p:p};N.split(' ').forEach(function(k){o[k]=g.getUniformLocation(p,k)});return o}
function wBuf(w,h){var g=W.gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);['MIN_FILTER','MAG_FILTER'].forEach(function(k){g.texParameteri(g.TEXTURE_2D,g['TEXTURE_'+k],g.LINEAR)});['WRAP_S','WRAP_T'].forEach(function(k){g.texParameteri(g.TEXTURE_2D,g['TEXTURE_'+k],g.CLAMP_TO_EDGE)});var f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);return{t:t,f:f,w:w,h:h}}
function wInit(cv,done){var g=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false});if(!g||!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return false;W.gl=g;W.cv=cv;
 W.S=wProg(g,WSM,'s t a n d');W.N=wProg(g,WW,'s t a n d');W.F=wProg(g,WF,'T s C N K Mo tx sway a t tm by still px L P R g0 g1 dy ph M gr me');var b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 var A=W.T=g.createTexture(),n=0;g.bindTexture(g.TEXTURE_2D_ARRAY,A);g.texStorage3D(g.TEXTURE_2D_ARRAY,10,g.RGBA8,768,1152,6);function ok(){if(++n<9||W.gl!=g)return;g.bindTexture(g.TEXTURE_2D_ARRAY,A);g.generateMipmap(g.TEXTURE_2D_ARRAY);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D_ARRAY,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);done()}
 SC.forEach(function(x,i){var m=new Image();m.onload=function(){try{var c=document.createElement('canvas');c.width=768;c.height=1152;c.getContext('2d').drawImage(m,0,0,768,1152);g.bindTexture(g.TEXTURE_2D_ARRAY,A);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,x.y,768,1152,1,g.RGBA,g.UNSIGNED_BYTE,c);ok()}catch(e){wFail('picture',e,g)}};m.onerror=function(){wFail('picture',x.n,g)};m.src=x.n+'.jpg'});
 [['C','cloud'],['K','sky'],['Mo','moon']].forEach(function(k){var m=new Image();m.onload=function(){try{W[k[0]]=g.createTexture();g.bindTexture(g.TEXTURE_2D,W[k[0]]);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,m);if(k[0]!='C')g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,k[0]=='C'?g.LINEAR:g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);ok()}catch(e){wFail('picture',e,g)}};m.onerror=function(){wFail('picture',k[1],g)};m.src=k[1]+'.jpg'});return true}
function wSize(){var w=innerWidth,h=innerHeight,d=W.sc||Math.min(1.35,window.devicePixelRatio||1),x=Math.round(w*d),y=Math.round(h*d);if(W.cv.width==x&&W.cv.height==y&&W.A)return;W.cv.width=x;W.cv.height=y;W.A=wBuf(150,Math.round(150*h/w));W.B=wBuf(150,Math.round(150*h/w));W.X=wBuf(72,Math.round(72*h/w));W.Y=wBuf(72,Math.round(72*h/w))}
function wPass(P,a,b,q){var g=W.gl,m=q.splice(0,10),d=new Float32Array(40);m.forEach(function(z,i){d.set(z,i*4)});g.useProgram(P.p);g.viewport(0,0,b.w,b.h);g.bindFramebuffer(g.FRAMEBUFFER,b.f);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,a.t);g.uniform1i(P.s,0);g.uniform2f(P.t,1/b.w,1/b.h);g.uniform1f(P.a,innerHeight/innerWidth);g.uniform1i(P.n,m.length);g.uniform4fv(P.d,d);g.drawArrays(g.TRIANGLES,0,3)}
function wStep(){W.st++;W.lt=W.lt.filter(function(k){if(k[0]>W.st)return true;W.q.push(k[1]);return false});wPass(W.S,W.A,W.B,W.q);var t=W.A;W.A=W.B;W.B=t;if(W.st%2==0){wPass(W.N,W.X,W.Y,W.wq);t=W.X;W.X=W.Y;W.Y=t}}
function port(i,k){var s=SC[i];return s.p[k]||s.p[s.d]}
function wDraw(){var g=W.gl,F=W.F,i=W.cur,p=port(i,W.via),j=p.to,p2=port(j),k=p2.to,v=[];[i,j,k].forEach(function(n){v.push(SC[n].y,SC[n].h,SC[n].w,SC[n].cl)});g.useProgram(F.p);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W.cv.width,W.cv.height);
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,W.A.t);g.uniform1i(F.s,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D_ARRAY,W.T);g.uniform1i(F.T,1);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,W.C);g.uniform1i(F.C,2);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,W.X.t);g.uniform1i(F.N,3);g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,W.K);g.uniform1i(F.K,4);g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,W.Mo);g.uniform1i(F.Mo,5);var h=hour(),mm=[];[i,j,k].forEach(function(n){mm=mm.concat(SC[n].m||[0,0,0])});g.uniform3fv(F.g0,h[0]);g.uniform3fv(F.g1,h[1]);g.uniform2fv(F.dy,h[2]);g.uniform2f(F.ph,MP.a,(1-Math.cos(MP.a))/2);g.uniform3fv(F.M,mm);g.uniform1f(F.gr,W.g||(W.g=growT()));g.uniform3fv(F.me,W.me);
 g.uniform2f(F.tx,1/W.A.w,1/W.A.h);var c=calmMove()?1:0;g.uniform2f(F.sway,c*Math.sin(W.time*.37)*.006,c*Math.cos(W.time*.29)*.004);g.uniform1f(F.a,innerHeight/innerWidth);g.uniform1f(F.t,W.t);g.uniform1f(F.px,W.cv.width);g.uniform1f(F.tm,W.time);g.uniform1f(F.still,c);g.uniform1f(F.by,Math.max(0,1-Math.min(W.t,1-W.t)*7));g.uniform4fv(F.L,v);g.uniform4fv(F.P,[p.c[0],p.c[1],p.s,p.k,p2.c[0],p2.c[1],p2.s,p2.k]);g.uniform1fv(F.R,[p.r,p2.r]);g.drawArrays(g.TRIANGLES,0,3)}
/* t runs from 0 to 1 inside the present scene; at 1 the next scene has filled the screen and takes its place */
function wSet(t){if(W.flat){W.t=Math.max(-.99,Math.min(.99,t));return}var c0=W.cur;while(t>=1){W.cur=port(W.cur,W.via).to;W.via=null;t-=1}while(t<0){var b=BKS[W.cur];W.via=b[1]||null;W.cur=b[0];t+=1}W.t=t;if(c0!=W.cur)wPic();onScene(t>.5?port(W.cur,W.via).to:W.cur,1-Math.min(t,1-t)*9)}
/* a journey is a list of steps: c scene, v port, b 1 when it is walked backwards; u is how far along it we are */
function wPlay(h,u,ms){wWake();W.push=0;W.an={h:h,a:u,u:u,t:0,d:calmMove()?ms:1};wAt(u)}
function wAt(u){var h=W.an.h,n=h.length,i=Math.min(Math.floor(u),n-1),f=Math.min(.9999,u-i),s=h[i],e0=h[0],e1=h[n-1];if(W.cur!=s.c){W.cur=s.c;wPic()}W.via=s.v||null;W.t=s.b?Math.min(.9999,1-f):f;W.an.u=u;
 onScene(u<n/2?(e0.b?port(e0.c,e0.v).to:e0.c):wEnd(e1),1-Math.min(u,n-u)*8)}
function wEnd(s){return s.b?s.c:port(s.c,s.v).to}
function wDone(){var k=W.an?wEnd(W.an.h[W.an.h.length-1]):W.cur;W.an=null;W.via=null;W.t=0;W.cur=k;wPic();onScene(k,1);if(W.nx!=null){var x=W.nx;W.nx=null;if(x!=k)wTo(x)}}
function wJmp(k){W.push=0;W.cur=k;W.t=0;W.an=null;W.via=null;wPic();onScene(k,1)}
function wGo(k,ms){if(W.an||W.t>.02||k&&!SC[W.cur].p[k]||W.live===false)return;if(W.flat){wJmp(port(W.cur,k).to);return}wPlay([{c:W.cur,v:k}],0,ms||2300)}
function wBack(){if(W.an)return;var b=BKS[W.cur];if(W.flat){wJmp(b[0]);return}wPlay([{c:b[0],v:b[1],b:1}],0,2000)}
function wHalf(){if(W.flat){var u=W.t;W.t=0;if(u>.2)wGo();else if(u<-.2)wBack();return}if(W.t<=0||W.an)return;var up=W.t>.4;wPlay([{c:W.cur,v:W.via,b:up?0:1}],up?W.t:1-W.t,(up?1-W.t:W.t)*1700+200)}
/* to any place of the menu, through every place on the way, by the shorter side */
function wPath(a,b){var h=[],n;if(a==b)return h;if(a==5){h.push({c:1,v:'sky',b:1});a=1}var tr=b==5;if(tr)b=1;n=(b-a+5)%5;if(n<=2)for(;a!=b;a=(a+1)%5)h.push({c:a});else for(;a!=b;a=(a+4)%5)h.push({c:(a+4)%5,b:1});if(tr)h.push({c:1,v:'sky'});return h}
function wTo(k){if(W.an){W.nx=k;return}if(k==W.cur&&!W.t)return;if(W.flat){wJmp(k);return}W.t=0;W.via=null;var h=wPath(W.cur,k);wPlay(h,0,h.length==1?1500:900+h.length*560)}
function wFrame(ts){W.raf=0;if(document.hidden||!W.on||!W.live||W.flat)return;W.raf=requestAnimationFrame(wFrame);
 /* nobody touches it: fewer pictures a second, but it never stands still */
 var q=W.an?0:performance.now()-W.seen,gap=W.low?(q>6000?95:42):q>60000?80:q>6000?30:0;if(gap&&W.last&&ts-W.last<gap)return;var raw=W.last?(ts-W.last)/1000:.016;W.last=ts;
 try{wTick(Math.min(.1,raw))}catch(e){wFail('draw',e,W.gl);return}
 if(!gap&&!window.RPT&&raw<.25&&performance.now()-W.t0>4000)wPace(raw)}
/* too slow? draw fewer dots first. A phone that only shows 30 pictures a second is not slow, so there the sharp picture stays. */
function wPace(raw){W.fs=(W.fs||0)+raw;if(++W.fn<60)return;var av=W.fs/W.fn,now=W.sc||Math.min(1.35,window.devicePixelRatio||1);W.fs=0;W.fn=0;if(av<=.028||W.cap){W.bad=av>.09?(W.bad||0)+1:0;if(W.bad>3){W.bad=0;wFail('slow',Math.round(1/av)+' a second',W.gl)}return}
 if(++W.sb<2)return;W.sb=0;if(W.la&&av>W.la*.9&&av<.055){W.sc=W.ls;W.cap=true;return}if(now<=.45){W.cap=true;return}W.la=av;W.ls=now;W.sc=now>1?1:now>.8?.75:now>.6?.6:.45}
/* wake up: called by a touch and when the home page appears */
function wWake(){W.seen=performance.now();if(W.flat&&W.want){wBoot();return}if(!W.raf&&W.live&&W.ok&&W.on&&!W.flat){W.last=0;W.fn=0;W.fs=0;W.t0=Math.max(W.t0||0,performance.now()-2500);W.raf=requestAnimationFrame(wFrame)}}
/* something went wrong with the drawing: show the still picture, write it down, and try again soon */
function wFail(k,m,g){if(g&&g!=W.gl)return;W.ok=false;if(window.logBug)logBug('animation: '+k,m);wFlat();W.gl=null;W.tr=W.tr||{};var n=W.tr[k]=(W.tr[k]||0)+1;if(k=='webgl'||k!='lost'&&n>4)return;clearTimeout(W.rt);W.rt=setTimeout(function(){W.want=true;if(W.live&&W.on&&!document.hidden)wBoot()},k=='lost'?700:k=='slow'?45000:4000*n)}
function wBoot(){var x=document.getElementById('wd'),o,c,g;if(!x)return;W.want=false;clearTimeout(W.rt);o=x.querySelector('canvas:not(.mnp)');c=document.createElement('canvas');c.setAttribute('aria-hidden','true');g=W.gl;W.gl=W.A=W.B=W.X=W.Y=W.T=W.C=W.K=W.Mo=null;W.ok=false;W.sb=0;W.la=0;x.classList.remove('go');if(o)x.replaceChild(c,o);else x.insertBefore(c,x.firstChild);
 try{var z=g&&g.getExtension('WEBGL_lose_context');if(z)z.loseContext()}catch(e){}
 c.addEventListener('webglcontextlost',function(e){e.preventDefault();if(W.cv==c&&W.gl)wFail('lost','',W.gl)});
 try{if(!wInit(c,function(){W.ok=true;try{if(W.flat){W.flat=false;document.body.classList.remove('wfl');W.an=null;W.t=0;W.via=null}wTick(.016);x.classList.add('go');W.t0=performance.now();wWake()}catch(e){wFail('start',e,W.gl)}}))wFail('webgl','not available')}catch(e){wFail('start',e)}}
/* no WebGL2, or for the moment while it starts again: still pictures, the same touches */
function wFlat(){if(W.flat)return;W.flat=true;document.body.classList.add('wfl');wDone()}
function wPic(){var x=document.getElementById('wd');if(!x)return;x.className='s'+W.cur+(W.ok?' go':'');if(W.cur==3){moonPic(x);var d=x.querySelector('.dsk'),h=hour(),z=function(c){return 'rgb('+c.map(function(v){return Math.round(v*255)})+')'},m=SC[3].m,b=x.querySelector('.mnp');if(!d){d=document.createElement('i');d.className='dsk';x.insertBefore(d,b)}d.style.background='linear-gradient('+z(h[0])+','+z(h[1])+' 97vw,rgba(20,40,40,.2) 98vw)';d.style.opacity=h[2][0]*.92;b.style.left=(m[0]-.15)*100+'vw';b.style.top=(m[1]-.15)*100+'vw';b.style.opacity=1-h[2][0]*.3}}
/* the moon of the still picture, with the phase of today */
function moonPic(x){var c=x.querySelector('.mnp'),n=320,g,m;if(!c){c=document.createElement('canvas');c.width=c.height=n;c.className='mnp';x.appendChild(c)}if(c.ph===MP.a)return;g=c.getContext('2d');if(!g)return;m=new Image();m.onload=function(){var r=n*.47,s=Math.sin(MP.a)>=0?1:-1,k=Math.cos(MP.a)*r,i,y,o=document.createElement('canvas'),q=o.getContext('2d');c.ph=MP.a;o.width=o.height=n;q.save();q.beginPath();q.arc(n/2,n/2,r,0,7);q.clip();q.translate(n/2,n/2);q.rotate(Math.atan2(.28,.96));q.scale(s,1);if('filter' in q)q.filter='blur(7px)';q.beginPath();for(i=0;i<=40;i++){y=-Math.cos(Math.PI*i/40)*r;q.lineTo(Math.sin(Math.PI*i/40)*r+(i%40?14:0),y)}for(i=40;i>=0;i--){y=-Math.cos(Math.PI*i/40)*r;q.lineTo(Math.sin(Math.PI*i/40)*k,y)}q.fillStyle='#fff';q.fill();q.restore();q.globalCompositeOperation='source-in';q.drawImage(m,n/2-r,n/2-r,2*r,2*r);g.clearRect(0,0,n,n);g.drawImage(o,0,0)};m.src='moon.jpg'}
function wShow(on){W.live=on;var x=document.getElementById('wd');if(!on){if(W.raf)cancelAnimationFrame(W.raf);W.raf=0;if(x)x.style.display='none';if(W.an)W.cur=wEnd(W.an.h[W.an.h.length-1]);W.t=0;W.an=null;W.nx=null;W.via=null;return}
 if(!x){x=document.createElement('div');x.id='wd';document.body.insertBefore(x,document.getElementById('v'));wBind(x);wPic();wBoot()}
 x.style.display='block';wWake()}
document.addEventListener('visibilitychange',function(){if(!document.hidden&&W.live)wWake()});
function wTick(dt){W.time+=dt;var gT=growT();W.g=W.g?W.g+(gT-W.g)*Math.min(1,dt*1.1):gT;wSize();W.acc=Math.min(.05,(W.acc||0)+dt);while(W.acc>=.00833){wStep();W.acc-=.00833}W.push*=Math.pow(.6,dt);
 if(W.an){var A=W.an,n=A.h.length;A.t+=dt*1000;var x=Math.min(1,A.t/A.d);x=n>2?x*x*(3-2*x):x*x*x*(x*(x*6-15)+10);if(A.t>=A.d)wDone();else wAt(A.a+(n-A.a)*x)}
 if(SC[W.cur].n=='night'||W.an){if(W.me[2]>=0){W.me[2]+=dt/.9;if(W.me[2]>1)W.me[2]=-1}else if((W.mt-=dt)<0){W.mt=6+Math.random()*7;meteor(Math.random()*.5,.10+Math.random()*.22)}}
 if(W.cur==4&&!W.an&&!BD.raf)bdDraw(0);wDraw()}
function meteor(x,y){if(calmMove()&&W.me[2]<0)W.me=[x,y,0]}
function wDrop(x,y,r,s){var o=[x/innerWidth,y/innerWidth,r/innerWidth,s];if(W.q.length<60)W.q.push(o);if(s>.3)[[15,-.75],[30,.62],[46,-.42],[62,.26]].forEach(function(k){W.lt.push([W.st+k[0],[o[0],o[1],o[2],s*k[1]]])})}
/* fingers: on the water rings, on the clouds wind, two fingers zoom without end */
(function(){var F={},pin=0;function zone(y){var s=SC[W.cur];y=y/innerWidth;return s.n=='sidra'?(y>.8?'mist':'sky'):s.n=='under'?'count':s.n=='hall'&&y<1.1029?'arch':s.n=='night'&&y<.95?'star':y>s.w-.03?'water':s.cl&&y<.62?'sky':'mid'}
 window.wDown=function(id,x,y){wWake();F[id]={x:x,y:y,x0:x,y0:y,z:zone(y),t:performance.now(),far:0};var k=Object.keys(F);pin=k.length==2?dist():0;if(F[id].z=='water')wDrop(x,y,11,.5);else if(F[id].z=='count')wDrop(x,y,9,.32)};
 function dist(){var k=Object.keys(F),a=F[k[0]],b=F[k[1]];return Math.sqrt(Math.pow(a.x-b.x,2)+Math.pow(a.y-b.y,2))}
 window.wMove=function(id,x,y){var o=F[id];if(!o)return;W.seen=performance.now();var dx=x-o.x,dy=y-o.y,l=Math.sqrt(dx*dx+dy*dy);if(l<3)return;o.far+=l;o.x=x;o.y=y;var k=Object.keys(F);
  if(k.length==2){var d=dist();if(pin&&!W.an){wSet(W.t+Math.log(d/pin)/1.5)}pin=d;return}
  if((o.z=='sky'||o.z=='mist')&&W.t<.02){var n=Math.min(5,Math.ceil(l/16));for(var i=1;i<=n;i++)W.wq.push([(x-dx*(1-i/n))/innerWidth,(y-dy*(1-i/n))/innerWidth,dx/n/innerWidth*.5,dy/n/innerWidth*.5]);W.push+=l/innerWidth;if(W.push>.8&&SC[W.cur].p[o.z])wGo(o.z)}
  else if(o.z=='count'){bdDrag(o,dy);if(l>=6)wDrop(x,y,7,.10)}else if(o.z=='star'){if(o.far>60&&!o.me){o.me=1;meteor(x/innerWidth,y/innerWidth)}}else if(o.z=='arch'){}
  else if(o.z!='mid'&&l>=6){n=Math.min(6,Math.ceil(l/12));for(i=1;i<=n;i++)wDrop(x-dx*(1-i/n),y-dy*(1-i/n),8,Math.min(.2,.07+l*.004))}};
 window.wUp=function(id){var o=F[id];if(!o)return;delete F[id];pin=0;BD.dr=0;if(o.z=='count')bdGo();if(Object.keys(F).length==0&&W.t!=0&&!W.an)wHalf();if(o.far<10&&performance.now()-o.t<450&&Math.abs(W.t)<.02&&!W.an){var y=o.y/innerWidth,x=o.x/innerWidth,mn=SC[W.cur].m;if(mn&&Math.abs(x-mn[0])<Math.max(.085,mn[2])&&Math.abs(y-mn[1])<Math.max(.085,mn[2])){if(W.cur==3)ACT.mon(S.h[1]-1);else ACT.tab('month');return}if(o.z=='water')setTimeout(function(){wGo('water')},380);else if(o.z=='count')ACT.tap();else if(o.z=='arch'){if(Math.abs(x-.5)<.25&&y>.2)wGo('arch')}else if(o.z=='star')meteor(x,y);else if(o.z=='sky'||o.z=='mist')for(var a=0;a<8;a++)W.wq.push([x+Math.cos(a*.785)*.05,y+Math.sin(a*.785)*.05,Math.cos(a*.785)*.05,Math.sin(a*.785)*.05])}};
 var op={passive:false};window.wBind=function(el){function each(f){return function(e){e.preventDefault();for(var i=0;i<e.changedTouches.length;i++)f(e.changedTouches[i].identifier,e.changedTouches[i].clientX,e.changedTouches[i].clientY)}}
  el.addEventListener('touchstart',each(wDown),op);el.addEventListener('touchmove',each(wMove),op);el.addEventListener('touchend',each(wUp),op);el.addEventListener('touchcancel',each(wUp),op);
  var m=false;el.addEventListener('mousedown',function(e){m=true;wDown('m',e.clientX,e.clientY)});window.addEventListener('mousemove',function(e){if(m)wMove('m',e.clientX,e.clientY)});window.addEventListener('mouseup',function(){if(m)wUp('m');m=false});
  var wt;el.addEventListener('wheel',function(e){e.preventDefault();if(W.an)return;wSet(W.t-e.deltaY*.0012);clearTimeout(wt);wt=setTimeout(wHalf,350)},op)}})();

/* how big the tree is: a young giant at first, wider than the screen after hundreds of thousands of hasanat */
function growT(){hs();return .60+.78*Math.min(1,Math.log(1+(HS.tot||0)/200)/Math.LN10/4.3)}
/* ---- the home page on top of the scene: one page for each button of the menu, in the same order */
var HN=['Today','Duas','Al-Quran','Months','Dhikr','Hasanat'],HA=null,HK=0;
function isHome(){return !!(S&&!S.watch&&S.settings.setup&&HTB.indexOf(tab)>=0&&!stack.length)}
function ht1(a,k,t,s){return '<button class="hb'+(LG=='ta'?' hta':'')+'" data-a="'+a+'" data-k="'+k+'"><b>'+t+'</b><small>'+s+'</small></button>'}
/* a verse for each place, another one at every visit; whole ayahs only, in the published translations */
var VS=[["2:43","2:45","2:153","2:238","14:40","20:14","23:1","87:14","87:15","108:2"],["1:5","1:6","7:55","14:39","2:152","3:8","14:40","25:74","23:118","26:83"],["2:2","7:204","15:9","17:82","20:2","38:29","47:24","54:17","97:1"],["3:190","10:6","21:33","25:61","25:62","36:39","36:40","55:5","71:16","97:3"],["13:28","33:41","33:42","2:152","73:8","87:1","110:3","7:205"],["4:40","6:160","18:30","21:94","27:89","55:60","99:7","11:114"]],VN=[];
function verseH(k){if(VN[k]==null)VN[k]=Math.floor(Math.random()*VS[k].length);var r=VS[k][VN[k]].split(':'),a=qs(+r[0])[r[1]-1].trim(),m=plain(qmL(+r[0],LG)[r[1]-1]);return '<div class="hq'+(m.length+a.length*.8>175?' lng':'')+'"><p class="ar qk" lang="ar">'+a+'</p><p class="hqm" lang="'+LG+'">'+e(m)+' <button data-a="ayat" data-k="'+r[0]+'" data-d="'+r[1]+'">'+snm(+r[0])+' '+r[0]+':'+r[1]+'</button></p></div>'}
function verseNext(k){VN[k]=VN[k]==null?null:(VN[k]+1+Math.floor(Math.random()*(VS[k].length-1)))%VS[k].length}
function lastRem(){var c=null,l=['fajr','dhuhr','asr','maghrib','isha'];S.rem.forEach(function(r){if(l.indexOf(r.k)>=0&&r.m<=S.now)c=r});return c||S.rem.filter(function(r){return r.k=='isha'})[0]}
function cnt(g){return T('{n} duas',{n:inCat(g).length})}
/* under a dhikr that plants trees: how many so far */
function treeT(){return /^(palm|gharas)$/.test(ckR(CK[ck]))?T('Trees planted in Paradise')+': <b>'+num((hs(),HS.rt.tree||0))+'</b>':''}
function treeU(){var x=document.getElementById('trn');if(x)x.innerHTML=treeT()}
function panel(k){var x,l=[],s='',m,g='',v=verseH(k);
 if(k==0){x=nextP();s=T('{p} in {t}',{p:'<b>'+x[0]+'</b>',t:dur(x[1])});var q=S.rem.filter(function(r){return r.on&&!/^(fast[23]|wake)$/.test(r.k)}),r=lastRem(),d0=hs();l=[['pg','day',T('Today’s plan'),T('{a} of {b}',{a:q.filter(function(z){return isDone(z.k)}).length,b:q.length})],['pg','pray',T('Prayers and sunnah'),T('{a} of {b}',{a:PR5.filter(function(p){return d0.x['s_'+p[0]]}).length,b:5})],['pg','fard',T('Salah'),T('What to say, step by step')],['rem',r?r.k:'isha',T('After the Salah'),r?e(r.t):'']]}
 else if(k==1){s=T('Push the clouds aside for your hasanat');l=[['pg','duas',T('All duas'),T('{n} duas',{n:C.duas.length})],['cat','Special prayers',cn('Special prayers'),cnt('Special prayers')],['cat','Duas of the prophets',cn('Duas of the prophets'),cnt('Duas of the prophets')],['cat','fav',T('Favourites'),cnt('fav')]]}
 else if(k==2){v+=goalC();l=[['pg','juz',T('Recite'),T('Page {n}',{n:jAt()})],['pg','listen',T('Listen'),e(vNow().n[LG]||vNow().n.en)],['pg','suras',T('Surahs'),'114'],['pg','recs',T('Occasion'),recs().slice(0,1).map(function(x){return snm(x.s)}).join('')]]}
 else if(k==3){s=gd();var u=S.up.filter(function(z){return z.k!='monday'&&z.k!='thursday'})[0];g=(u?'<button class="nxe" data-a="pg" data-k="month"><span class="gr">'+(u.k=='newmonth'?T('{m} begins',{m:C.months[u.hm-1][0]}):C.events[u.k][0])+'</span><b>'+(u['in']==1?T('Tomorrow'):T('{n} days',{n:u['in']}))+'</b></button>':'')+'<div class="mg">'+C.months.map(function(z,j){return '<button class="mt'+(j==S.h[1]-1?' now':'')+'" data-a="mon" data-k="'+j+'"'+(j==S.h[1]-1?' aria-current="date"':'')+'><i></i><small>'+(j+1)+'</small><b>'+z[0]+'</b></button>'}).join('')+'</div>'}
 else if(k==4){s='<span id="trn">'+treeT()+'</span>';g='<div class="ckr"><div class="seg">'+[ck].concat(CK.map(function(x,i){return i}).filter(function(i){return i!=ck})).map(function(i){return '<button data-a="ck" data-k="'+i+'"'+(i==ck?' class="c" aria-current="true"':'')+'>'+ckB(CK[i])+'</button>'}).join('')+'</div><button class="add" data-a="addd" aria-label="'+T('Add your own dhikr')+'">+</button></div>'}
 else{var d=hs(),h=0;for(m in d.n)h+=d.n[m];s=T('Sidrat al-Muntaha');l=[['pg','has',T('All my hasanat'),num(HS.tot)],['pg','has',T('Today'),num(h)],['pg','has',T('Qirat of reward'),num(HS.rt.qirat||0)],['pg','has',T('House in Paradise'),num(HS.rt.house||0)],['pg','has',T('Trees planted in Paradise'),num(HS.rt.tree||0)]]}
 return '<div class="hh"><div><h1>'+T(HN[k])+'</h1>'+(s?'<p>'+s+'</p>':'')+'</div></div>'+v+(l.length?'<div class="hg">'+l.map(function(z){return ht1(z[0],z[1],z[2],z[3])}).join('')+'</div>':g)}
/* what belongs to one place only: lanterns, butterflies, beads */
function extra(k){return k==0?'<div id="ln">'+lamps()+'</div>':k==5?'<canvas id="fx" aria-hidden="true"></canvas>':k==4?bdH():''}
function lamps(){var d=hs();return PR5.map(function(p){var y=d.x['s_'+p[0]],go=S.p[p[1]]<=S.now;return '<button class="lm'+(y?' lit':'')+(go?'':' lf')+'" data-a="lan" data-k="'+p[0]+'" role="checkbox" aria-checked="'+!!y+'" aria-label="'+T(p[0])+' '+ts(S.p[p[1]])+'"><img src="lamp.png" alt=""><b>'+(p[0]=='Dhuhr'&&S.dow==5?T('Jumu’ah'):T(p[0]))+'</b><small>'+ts(S.p[p[1]])+'</small></button>'}).join('')}
function strip(){if(moving())return '<div class="hs"><span>'+updT(S.upd)+'</span></div>';if(isNew())return '<div class="hs"><span>'+T(S.upd=='apk'?'A new version is ready':'New duas and fixes are ready')+'</span><button class="btn" data-a="'+(S.upd=='apk'?'inst':'reload')+'">'+T('New update')+'</button></div>';
 if(!S.notif)return '<div class="hs"><span>'+T('Reminders are off.')+'</span><button class="btn" data-a="notif">'+T('Allow reminders')+'</button></div>';return ''}
function home(){A.bar('#0A1410');MP.a=HX.m==null?moonA():HX.m;moonAt();HA=null;if(!W.an&&!W.t)W.cur=HTB.indexOf(tab);HK=HTB.indexOf(tab);
 return bar('<p class="gr ha"><span>'+T('Assalamu alaikum')+'</span><b>'+hd()+'</b><small>'+gdL()+'</small></p>').replace('tbar','tbar hbar')+'<div id="xt">'+extra(HK)+'</div><div id="hp" class="p'+HK+'">'+strip()+panel(HK)+'</div>'}
/* called while the scene moves: the words fade out and come back with the next place. k the place, a how clearly its words show */
function onScene(k,a){if(!isHome())return;var P0=document.getElementById('hp'),x=document.getElementById('xt');if(!P0)return;a=W.flat?1:Math.max(0,Math.min(1,a));
 if(k!=HK){verseNext(k);HK=k;HA=null;tab=HTB[k];P0.className='p'+k;P0.innerHTML=fz(strip()+panel(k));x.innerHTML=extra(k);HV.b=[];if(k==5){HV.last=0;hvGo()}fitH(k);if(k==4)bdInit();segC();nav();ui()}
 if(a!==HA){HA=a;[P0,x].forEach(function(z,i){z.style.opacity=a;z.style.visibility=a<.02?'hidden':'';if(i==0)z.style.transform=a<1?'translateY('+(1-a)*40+'px)':''})}}
/* the words stay under the picture: first smaller tiles, then another verse, and on a very low screen no verse */
var LIM=[.95,.90,.84,.56,.98,.97];
function fitH(k){var p=document.getElementById('hp');if(!p||!p.offsetHeight)return;function ok(){return p.getBoundingClientRect().top+(1-HA)*0>=LIM[k]*innerWidth}var i,n=VS[k].length,q,best=1e9,bi=VN[k];p.style.transform='';p.classList.remove('tight');
 for(i=0;i<n;i++){if(ok())return;p.classList.add('tight');if(ok())return;if(p.offsetHeight<best){best=p.offsetHeight;bi=VN[k]}VN[k]=(VN[k]+1)%n;q=p.querySelector('.hq');q.outerHTML=fz(verseH(k));p.classList.remove('tight')}
 VN[k]=bi;p.querySelector('.hq').outerHTML=fz(verseH(k));p.classList.add('tight');if(p.getBoundingClientRect().top<(LIM[k]-.10)*innerWidth)p.classList.add('nov')}
function segC(){var c=document.querySelector('#hp .seg .c');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.offsetLeft-20}
/* ---- the beads: amber on a thread, they follow the finger and settle like real ones */
var BD={n:0,p:0,v:0,dr:0,raf:0,last:0,bu:[],im:null};
function bdH(){var k=CK[ck],n=S.counts['c_'+k[0]]||0;return '<canvas id="bd" aria-hidden="true"></canvas><button id="cr" data-a="tap" aria-label="'+T('Tap anywhere to count')+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,240,200,.22)" stroke-width="3.500"/><circle id="rg2" cx="50" cy="50" r="46" fill="none" stroke="#F2CD70" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="0 300"/></svg><b id="cn">'+n+'</b><span id="cs">'+cs(n,k[2])+'</span></button>'}
function bdInit(){var x=document.getElementById('bd');if(!x)return;if(!BD.im){BD.im=new Image();BD.im.onload=function(){bdDraw(0)};BD.im.src='bead.png'}BD.n=BD.p=S.counts['c_'+CK[ck][0]]||0;BD.v=0;BD.dr=0;bdRing();bdDraw(0)}
function bdRing(){var g=document.getElementById('rg2'),t=CK[ck][2]||33,n=BD.n,f=n?(CK[ck][2]?Math.min(1,n/t):((n-1)%t+1)/t):0;if(g){g.setAttribute('stroke-dasharray',f*289+' 300');g.setAttribute('stroke-opacity',n?1:0)}}
function bdSet(n){if(!document.getElementById('bd'))return;if(Math.abs(n-BD.n)>5)BD.p=n;if(n>BD.n&&calmMove())for(var i=0;i<3;i++)BD.bu.push({x:.5+(Math.random()-.5)*.12,y:0,r:2+Math.random()*4,v:60+Math.random()*50,l:1.6,p:Math.random()*6});if(BD.bu.length>15)BD.bu.splice(0,BD.bu.length-15);BD.n=n;bdRing();bdGo()}
function bdSp(){return innerWidth*.135}
/* one pull is one count, however long it is; the next one needs the finger lifted */
function bdDrag(o,dy){var s=bdSp();o.dr=(o.dr||0)+dy;if(o.one){BD.dr=.22*(1-Math.exp(-Math.max(0,o.dr)/s));bdGo();return}if(o.dr>s*.75){o.one=1;o.dr=0;ACT.tap();BD.dr=0;bdGo();return}if(o.dr<-s*.4)o.dr=-s*.4;BD.dr=o.dr/s;bdGo()}
function bdGo(){if(BD.raf)return;BD.last=0;BD.raf=requestAnimationFrame(bdF)}
function bdF(ts){BD.raf=0;if(!document.getElementById('bd')||document.hidden)return;var dt=BD.last?Math.min(.033,(ts-BD.last)/1000):.016,g=BD.n+BD.dr;BD.last=ts;
 if(!calmMove()){BD.p=g;BD.v=0}else for(var i=0;i<2;i++){BD.v+=((g-BD.p)*260-BD.v*30)*dt/2;BD.p+=BD.v*dt/2}
 BD.bu=BD.bu.filter(function(b){b.l-=dt;b.y+=b.v*dt;return b.l>0});if(Math.abs(g-BD.p)<.002&&Math.abs(BD.v)<.02){BD.p=g;BD.v=0}bdDraw(dt);if(BD.p!=g||BD.v||BD.bu.length)BD.raf=requestAnimationFrame(bdF)}
function bdDraw(){var x=document.getElementById('bd'),im=BD.im;if(!x||!im||!im.complete||!im.width)return;var q=Math.min(2,window.devicePixelRatio||1);if(!fitC(x,q))return;var c=x.getContext('2d'),w=innerWidth,r=document.getElementById('cr').getBoundingClientRect(),y0=r.bottom+6,y1=document.getElementById('hp').getBoundingClientRect().top+18,sp=bdSp(),yc=y1-44-sp*.62,t=calmMove()?W.time:0,j,L=[];
 function px(y){return w*(.5+.10*Math.sin((y-yc)/w*4.4)*Math.min(1,Math.abs(y-yc)/w*5)+.006*Math.sin(t*.9+y/w*5))}
 function al(y){return Math.max(0,Math.min(1,(y-y0)/34))*Math.max(0,Math.min(1,(y1-y)/40))}
 c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,w,x.height/q);c.lineWidth=2;c.lineCap='round';for(j=y0;j<y1;j+=8){c.globalAlpha=al(j+4)*.85;c.strokeStyle='#E8C677';c.beginPath();c.moveTo(px(j),j);c.lineTo(px(j+9),j+9);c.stroke()}
 for(j=Math.floor(BD.p)-9;j<BD.p+10;j++){var v=j-BD.p,y=yc-v*sp*.92-sp*.52*Math.tanh(v*2.4),a=al(y);if(a<=0)continue;L.push([Math.abs(v),y,a,j])}L.sort(function(a,b){return b[0]-a[0]});
 L.forEach(function(b){var n=1/(1+b[0]*b[0]*3),m=b[3]>0&&b[3]%33==0,s=sp*(.84+.60*n)*(m&&n<.5?1.150:1),X=px(b[1]);c.globalAlpha=b[2]*.5;c.fillStyle='rgba(2,14,10,.55)';c.beginPath();c.ellipse(X+3,b[1]+5,s*.5,s*.5,0,0,7);c.fill();if(n>.3){var g=c.createRadialGradient(X,b[1],s*.3,X,b[1],s*1.150);g.addColorStop(0,'rgba(255,196,84,'+.55*n+')');g.addColorStop(1,'rgba(255,190,80,0)');c.globalAlpha=b[2];c.fillStyle=g;c.fillRect(X-s*1.200,b[1]-s*1.200,s*2.400,s*2.400)}
  c.globalAlpha=b[2];c.save();c.translate(X,b[1]);c.rotate(Math.PI/2+b[3]*.7*0+Math.atan((px(b[1]+6)-px(b[1]-6))/-12));c.drawImage(im,-s/2,-s/2,s,s);c.restore();if(b[3]<=0||n<.3){c.globalAlpha=b[2]*(b[3]<=0?.35:.16);c.fillStyle='#0E1F18';c.beginPath();c.arc(X,b[1],s*.485,0,7);c.fill()}});
 BD.bu.forEach(function(b){var X=w*b.x+Math.sin(b.l*5+b.p)*6,Y=yc-b.y;c.globalAlpha=Math.min(1,b.l)*.8;c.strokeStyle='rgba(230,255,240,.8)';c.lineWidth=1;c.beginPath();c.arc(X,Y,b.r,0,7);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(X-b.r*.35,Y-b.r*.35,b.r*.22,0,7);c.fill()});c.globalAlpha=1}
PG.day=function(){return today(1)};
PG.duas=function(){return duas()};PG.suras=function(){return suras()};PG.month=function(){return month()};
/* the five prayers of today: fard, sunnah, and the house in Paradise */
PG.pray=function(){var d=hs();return head(T('Prayers and sunnah'))+'<div class="w pw" style="padding-top:.6rem">'+prT(d)+twT(d)+'</div>'};
/* what to say in the fard prayer, in the order of the prayer; the special prayers are on the Duas page */
var FARD=[['Starting the prayer',['open','wajjahtu']],['Standing',[]],['In ruku',['ruku','subbuh','subhanaka']],['Rising from ruku',['rise','mila']],['In sujud',['sujud','sujud2']],['Between the two sujud',['sit']],['Sitting',['tashahhud']],['Before the salam',['four','dhalamtu','debtsin','jannah','ammar']],['After the salam',['istighfar','salam','lamani','mukhlis','t33a','t33b','t33c','hundredth','ainni','oldage','rabbiqini']]];
function fardIds(){return FARD.reduce(function(a,x){return a.concat(x[1].filter(function(i){return D[i]}))},[])}
PG.fard=function(){return head(T('In the fard prayer'))+'<div class="w" style="padding-top:.6rem"><p class="mu" style="margin-bottom:.3rem">'+T('In the order of the prayer. Where there are several, one is enough.')+'</p>'+FARD.map(function(x,i){return '<h2 class="sec stp"><i>'+(i+1)+'</i>'+T(x[0])+'</h2><div class="card lc">'+(i==1?'<div class="li" style="display:block"><button style="width:100%" data-a="sura" data-k="1"><span class="row"><span class="x gr">'+snm(1)+'</span><span class="am" lang="ar" style="font-size:1.25rem">'+arNm(1)+'</span></span><span class="mu sm">'+T('In every rak’ah')+'</span></button>'+srcs(C.has.fatiha)+'</div>':x[1].map(function(z){return D[z]?duaRow(D[z]):''}).join(''))+'</div>'}).join('')+'</div>'};
/* ---- shown once after the update: how to touch the new home page */
var GS=null;
function gList(){var w=innerWidth;return [['#n',null,'One order everywhere','The five places follow this menu, from left to right. Tap any button to travel there.'],['#ln',null,'Your five lanterns','Tap a lantern after you pray. It lights up and adds your hasanat.'],[null,[w*.5,w*.74,w*.23],'Go through the arch','Tap it to reach Masjid al-Haram and the duas. There, push the clouds aside to find your tree.'],[null,[w*.5,w*.75,w*.42],'Go deeper','Zoom in with two fingers. One place opens inside the next, without end.']]}
function guide(){if(WL||!isHome()||GS!=null||S.settings.gd3)return;GS=0;gDraw()}
function gDraw(){var l=gList(),g=l[GS],o=document.getElementById('gd'),r;if(!g){gEnd();return}if(!o){o=document.createElement('div');o.id='gd';o.setAttribute('role','dialog');document.body.appendChild(o)}
 if(g[0]){r=document.querySelector(g[0]).getBoundingClientRect();r=[r.left+4,r.top-2,r.width-8,r.height+4,22]}else{var z=g[1];r=[z[0]-z[2],z[1]-z[2],z[2]*2,z[2]*2,999]}var low=r[1]+r[3]/2<innerHeight*.45;
 o.innerHTML='<i style="left:'+r[0]+'px;top:'+r[1]+'px;width:'+r[2]+'px;height:'+r[3]+'px;border-radius:'+r[4]+'px"></i><div class="gc" style="'+(low?'top:'+Math.min(innerHeight-230,r[1]+r[3]+18)+'px':'bottom:'+Math.min(innerHeight-230,innerHeight-r[1]+18)+'px')+'"><p class="sm mu">'+T('{a} of {b}',{a:GS+1,b:l.length})+'</p><h2>'+T(g[2])+'</h2><p>'+T(g[3])+'</p><div class="gb">'+(GS<l.length-1?'<button class="btn o" data-a="gx">'+T('Skip')+'</button>':'')+'<button class="btn" data-a="gn">'+T(GS<l.length-1?'Next':'Start')+'</button></div></div>'}
function gEnd(){GS=null;var o=document.getElementById('gd');if(o)o.parentNode.removeChild(o);S.settings.gd3=1;A.save(JSON.stringify(S.settings))}
function setRippleEnabled(b){W.on=RP.on=!!b;if(b){rpWake(.3);if(W.live)wWake()}else{rpStop();if(W.raf)cancelAnimationFrame(W.raf);W.raf=0}}
/* battery saver: the same page with fewer dots and fewer pictures a second */
function setLowPowerMode(b){b=!!b;if(b==!!W.low)return;W.low=b;W.cap=false;W.la=0;W.sc=b?.6:0;RP.scale=b?.75:0;RP.w=0;if(W.live)wWake()}
(function(){var o={lan:function(k,_,el){var p=PR5.filter(function(x){return x[0]==k})[0];if(S.p[p[1]]>S.now){toastR(T(k)+' · '+ts(S.p[p[1]]));return}ACT.pray(k,_,el);var x=document.querySelector('.lm[data-k="'+k+'"]');if(x&&x.classList.contains('lit'))x.classList.add('new')},gn:function(){GS++;gDraw()},gx:gEnd,ga:function(){S.settings.gd3=0;stack=[];tab='today';W.cur=0;W.t=0;W.an=null;W.nx=null;wPic();render()}};for(var k in o)ACT[k]=o[k]})();

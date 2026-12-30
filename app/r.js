/* Water behind the Dua, Surah, Hasanat and prayer pages. Plain WebGL2, no library.
   One small buffer holds height and speed of the water and is stepped back and forth between two textures.
   One pass then draws the picture, bent by the slope of the water, with light on the waves.
   If anything is missing (WebGL2, float buffers, power, motion allowed) the still picture in the style sheet stays. */
var RP={gl:null,cv:null,on:true,low:false,bad:false,art:'',dim:0,dimT:0,raf:0,last:0,till:0,q:[],lt:[],st:0,tx:{},f:{},acc:0,slow:0,n:0,scale:0};
var RPV='#version 300 es\nin vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
/* m: how much the picture itself may move. The two mosques never bend: there the water is only on the floor in front.
   u: 0,0 is the bottom left. d: x, y (from the top, in screen widths), size, strength */
var RPS='#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s;uniform vec2 t;uniform float a;uniform int n;uniform vec4 d[10];\n'+
'void main(){vec2 c=texture(s,u).rg;float m=(texture(s,u+vec2(t.x,0.)).r+texture(s,u-vec2(t.x,0.)).r+texture(s,u+vec2(0.,t.y)).r+texture(s,u-vec2(0.,t.y)).r)*.25;\n'+
'c.g=(c.g+(m-c.r)*1.500)*.9945;c.r=(c.r+c.g)*.9985;vec2 w=vec2(u.x,(1.-u.y)*a);for(int i=0;i<n;i++){vec2 e=(w-d[i].xy)/d[i].z;c.r-=d[i].w*exp(-dot(e,e));}\n'+
'o=vec4(clamp(c,-2.,2.),0.,1.);}';
var RPD='#version 300 es\nprecision highp float;in vec2 u;out vec4 o;uniform sampler2D s,g;uniform vec2 t;uniform float a,b,k,l,m,gr;\n'+
'uniform float dy;vec3 shade(float y){if(dy>.5)return mix(vec3(.23,.46,.36),vec3(.075,.20,.150),y);vec3 A=vec3(.110,.216,.170),B=vec3(.066,.137,.108),C=vec3(.031,.062,.049);return y<.45?mix(A,B,y/.45):mix(B,C,(y-.45)/.55);}\n'+
'void main(){float x1=texture(s,u+vec2(t.x,0.)).r-texture(s,u-vec2(t.x,0.)).r,y1=texture(s,u-vec2(0.,t.y)).r-texture(s,u+vec2(0.,t.y)).r;\n'+
'vec3 n=normalize(vec3(-x1*15.,-y1*15.,1.));vec2 w=vec2(u.x,(1.-u.y)*a);float z=mix(m,1.,smoothstep(.66,.74,w.y/b));vec2 r=w+n.xy*.045*z;\n'+
'if(gr>0.){vec2 A=vec2(.5,.965);r=(r-A)/gr+A;if(r.y<.70)r.x=clamp(r.x,.004,.996);r.x=1.-abs(1.-abs(r.x));r.y=max(r.y,.004);}float iy=r.y/b,fy=w.y/b;vec3 c=shade(clamp(r.y/a,0.,1.));float f=(1.-smoothstep(.70,.98,fy))*l;if(f>0.)c=mix(c,texture(g,vec2(clamp(r.x,.002,.998),clamp(iy,.002,.998))).rgb,f);\n'+
'c*=mix(.62,1.,smoothstep(0.,.2,w.y));c=mix(c,shade(clamp(w.y/a,0.,1.))*.62,k);\n'+
'float q=dot(n.xy,vec2(-.55,-.83))*mix(max(m,smoothstep(.55,.84,k)*.8),1.,smoothstep(.66,.74,w.y/b)),e=1.-.45*k;c*=1.-clamp(-q,0.,1.)*.75;c+=vec3(.98,.90,.68)*(smoothstep(.03,.6,q)*.30+pow(clamp(q*1.250,0.,1.),5.)*.75)*e;\n'+
'c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(c,1.);}';
function rpCan(){return RP.on&&!RP.low&&!RP.bad&&calmMove()&&!(window.S&&S.watch)}
function rpProg(g,fs,names){function sh(t,x){var s=g.createShader(t);g.shaderSource(s,x);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));return s}
 var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,RPV));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs));g.bindAttribLocation(p,0,'p');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link');var o={p:p};names.forEach(function(k){o[k]=g.getUniformLocation(p,k)});return o}
function rpInit(){if(RP.gl)return true;try{var x=RP.cv;if(!x){x=RP.cv=document.createElement('canvas');x.id='rp';document.getElementById('c').appendChild(x);
  x.addEventListener('webglcontextlost',function(e){e.preventDefault();rpStop();RP.gl=null;RP.tx={};document.body.classList.remove('wet')});x.addEventListener('webglcontextrestored',function(){rpWake(.5)})}
 var g=x.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});if(!g||!(g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float')))throw new Error('no float');
 RP.S=rpProg(g,RPS,['s','t','a','n','d']);RP.D=rpProg(g,RPD,['s','g','t','a','b','k','l','m','gr','dy']);var b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 RP.gl=g;RP.w=0;return true}catch(e){RP.bad=true;RP.gl=null;return false}}
function rpBuf(g,w,h){var t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k[0],k[1])});
 var f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!=g.FRAMEBUFFER_COMPLETE)throw new Error('buffer');g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT);return {t:t,f:f}}
/* the canvas is at most 1.5 pixels per point; the water itself has one cell for about 2.4 points */
function rpSize(){var g=RP.gl,W=innerWidth,H=innerHeight,d=RP.scale||Math.min(1.500,window.devicePixelRatio||1),w=Math.round(W*d),h=Math.round(H*d);if(!W||!H)return false;if(RP.w==w&&RP.h==h)return true;
 RP.cv.width=RP.w=w;RP.cv.height=RP.h=h;if(RP.A)[RP.A,RP.B].forEach(function(b){g.deleteTexture(b.t);g.deleteFramebuffer(b.f)});RP.sw=Math.max(64,Math.min(220,Math.round(W/2.4)));RP.sh=Math.round(RP.sw*H/W);RP.A=rpBuf(g,RP.sw,RP.sh);RP.B=rpBuf(g,RP.sw,RP.sh);return true}
function rpTex(k0){var k=k0+(isDy()?'_d':''),t=RP.tx[k];if(t)return t;t=RP.tx[k]={ok:false};var i=new Image();i.onload=function(){var g=RP.gl;if(!g)return;try{var x=g.createTexture();g.bindTexture(g.TEXTURE_2D,x);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,i);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  t.x=x;t.r=i.height/i.width;t.ok=true;if(RP.art==k0)rpWake(.4)}catch(e){RP.bad=true;rpStop();document.body.classList.remove('wet')}};i.src=k+'.jpg';return t}
/* a touch is followed by a few weaker beats, which makes rings inside rings */
function rpStep(){RP.st++;RP.lt=RP.lt.filter(function(k){if(k[0]>RP.st)return true;RP.q.push(k[1]);return false});var g=RP.gl,P=RP.S,m=RP.q.splice(0,10),d=new Float32Array(40);m.forEach(function(z,i){d.set(z,i*4)});g.useProgram(P.p);g.viewport(0,0,RP.sw,RP.sh);g.bindFramebuffer(g.FRAMEBUFFER,RP.B.f);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,RP.A.t);
 g.uniform1i(P.s,0);g.uniform2f(P.t,1/RP.sw,1/RP.sh);g.uniform1f(P.a,innerHeight/innerWidth);g.uniform1i(P.n,m.length);g.uniform4fv(P.d,d);g.drawArrays(g.TRIANGLES,0,3);var t=RP.A;RP.A=RP.B;RP.B=t}
function rpDraw(){var g=RP.gl,P=RP.D,t=rpTex(RP.art);if(!t.ok)return false;g.useProgram(P.p);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,RP.w,RP.h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,RP.A.t);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,t.x);
 g.uniform1i(P.s,0);g.uniform1i(P.g,1);g.uniform2f(P.t,1/RP.sw,1/RP.sh);g.uniform1f(P.a,innerHeight/innerWidth);g.uniform1f(P.b,t.r);g.uniform1f(P.k,RP.dim);g.uniform1f(P.dy,isDy()?1:0);g.uniform1f(P.l,1);g.uniform1f(P.gr,RP.art=='sidra'?growT():0);g.uniform1f(P.m,RP.art=='sidra'?.45:0);g.drawArrays(g.TRIANGLES,0,3);document.body.classList.add('wet');return true}
/* draws only while the water moves, then rests until the next touch */
function rpFrame(ts){RP.raf=0;if(!RP.art||document.hidden||!rpCan()||!RP.gl)return;var dt=RP.last?Math.min(.05,(ts-RP.last)/1000):.016;RP.last=ts;
 try{if(!rpSize())return;RP.acc=Math.min(.04,RP.acc+dt);while(RP.acc>=.00833){rpStep();RP.acc-=.00833}RP.dim+=(RP.dimT-RP.dim)*Math.min(1,dt*14);if(Math.abs(RP.dimT-RP.dim)<.004)RP.dim=RP.dimT;rpDraw()}catch(e){RP.bad=true;document.body.classList.remove('wet');return}
 if(!window.RPT){RP.n++;RP.slow+=dt;if(RP.n==50){var av=RP.slow/50;RP.n=0;RP.slow=0;if(av>.03&&(!RP.scale||RP.scale>.75)){RP.scale=RP.scale?.75:1;RP.w=0}else if(av>.09){RP.bad=true;rpStop();document.body.classList.remove('wet');if(window.logBug)logBug('water: slow','');setTimeout(function(){RP.bad=false},40000);return}}}
 if(ts<RP.till||RP.q.length||RP.dim!=RP.dimT)RP.raf=requestAnimationFrame(rpFrame)}
function rpWake(s){if(!RP.art||!rpCan()||document.hidden)return;if(!RP.gl&&!rpInit())return;RP.till=Math.max(RP.till,performance.now()+s*1000);if(!RP.raf){RP.last=0;RP.n=0;RP.slow=0;RP.raf=requestAnimationFrame(rpFrame)}}
function rpStop(){if(RP.raf)cancelAnimationFrame(RP.raf);RP.raf=0}
function rpDrop(x,y,r,s){if(!RP.art||RP.art=='sidra'||!rpCan())return;if(RP.q.length<60){var o=[x/innerWidth,y/innerWidth,r/innerWidth,s];RP.q.push(o);if(s>.3&&RP.lt.length<30)[[15,-.75],[30,.62],[46,-.42],[62,.26]].forEach(function(k){RP.lt.push([RP.st+k[0],[o[0],o[1],o[2],s*k[1]]])})}rpWake(5)}
/* the page tells which picture lies under it and how dark it is; '' switches the water off */
function rpArt(k,dim){var was=RP.art;RP.art=k||'';RP.dimT=dim||0;if(!RP.art){rpStop();document.body.classList.remove('wet');return}if(!rpCan()){document.body.classList.remove('wet');return}if(was!=RP.art){RP.dim=RP.dimT;var t=RP.tx[k+(isDy()?'_d':'')];if(!t||!t.ok)document.body.classList.remove('wet')}
 rpWake(.3);if(!was)rpDrop(innerWidth*.5,innerWidth*1.080,16,.5)}
function rpDim(d){if(RP.dimT==d)return;RP.dimT=d;rpWake(.1)}
/* several fingers at once; the page still scrolls and every button still works */
(function(){var F={};function mv(id,x,y,first){var o=F[id];if(!o||first){F[id]={x:x,y:y};rpDrop(x,y,11,.5);return}var dx=x-o.x,dy=y-o.y,l=Math.sqrt(dx*dx+dy*dy);if(l<7)return;var n=Math.min(6,Math.ceil(l/12));for(var i=1;i<=n;i++)rpDrop(o.x+dx*i/n,o.y+dy*i/n,8,Math.min(.2,.07+l*.004));o.x=x;o.y=y}
 function each(e,f){if(!RP.art)return;for(var i=0;i<e.changedTouches.length;i++)f(e.changedTouches[i])}var op={passive:true,capture:true};
 window.addEventListener('touchstart',function(e){each(e,function(t){mv(t.identifier,t.clientX,t.clientY,true)})},op);window.addEventListener('touchmove',function(e){each(e,function(t){mv(t.identifier,t.clientX,t.clientY)})},op);
 function up(e){each(e,function(t){delete F[t.identifier]})}window.addEventListener('touchend',up,op);window.addEventListener('touchcancel',up,op);
 if(!('ontouchstart' in window)){window.addEventListener('mousedown',function(e){mv('m',e.clientX,e.clientY,true)},op);window.addEventListener('mousemove',function(e){if(RP.art)mv('m',e.clientX,e.clientY)},op)}
 window.addEventListener('resize',function(){rpWake(.3)});document.addEventListener('visibilitychange',function(){if(document.hidden)rpStop();else rpWake(.3)})})();

/* What Android does for the app, done by the browser. Loaded before a.js. */
(function(){
var F={},CC={},DEV='hn_dev';
function get(k,d){try{var v=localStorage.getItem('hn_'+k);return v==null?d:JSON.parse(v)}catch(x){return d}}
function put(k,v){try{localStorage.setItem('hn_'+k,JSON.stringify(v))}catch(x){}}
function call(f){if(window[f])window[f].apply(null,[].slice.call(arguments,1))}
function say(s){call('toast',s)}
var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1,alone=navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches),inst=null,reg=null,upd='';
try{if(parent!=window&&parent.HNW){alone=alone||parent.HNW.alone}}catch(x){}
/* files */
var WT={
'Reminders come while this app is open.':['இந்த செயலி திறந்திருக்கும்போது நினைவூட்டல்கள் வரும்.','මෙම යෙදුම විවෘතව ඇති විට මතක් කිරීම් ලැබේ.'],
'To be alerted when it is closed, add the prayer times to your calendar.':['மூடியிருக்கும்போதும் அறிய, தொழுகை நேரங்களை உங்கள் நாட்காட்டியில் சேர்க்கவும்.','වසා ඇති විටත් දැනුම් ලැබීමට, සලාත් වේලාවන් ඔබේ දින දර්ශනයට එක් කරන්න.'],
'Add 30 days to my calendar':['30 நாட்களை என் நாட்காட்டியில் சேர்','දින 30ක් මගේ දින දර්ශනයට එක් කරන්න'],
'Allow notifications':['அறிவிப்புகளை அனுமதி','දැනුම්දීම්වලට අවසර දෙන්න'],
'Put this app on your home screen first':['முதலில் இந்த செயலியை முகப்புத் திரையில் வைக்கவும்','පළමුව මෙම යෙදුම මුල් තිරයට එක් කරන්න'],
'In Safari, tap Share, then “Add to Home Screen”. Open it from there, so your progress is kept.':['Safari-இல் பகிர் பொத்தானைத் தட்டி, “Add to Home Screen” என்பதைத் தேர்ந்தெடுக்கவும். அங்கிருந்து திறந்தால் உங்கள் முன்னேற்றம் பாதுகாக்கப்படும்.','Safari හි බෙදාගැනීමේ බොත්තම තට්ටු කර “Add to Home Screen” තෝරන්න. එතැනින් විවෘත කළ විට ඔබේ ප්‍රගතිය සුරැකේ.'],
'Install on this device':['இந்தச் சாதனத்தில் நிறுவு','මෙම උපාංගයේ ස්ථාපනය කරන්න'],
'You have the newest version.':['உங்களிடம் புதிய பதிப்பு உள்ளது.','ඔබ සතුව නවතම අනුවාදය ඇත.'],
'The files were saved. Attach them to the message.':['கோப்புகள் சேமிக்கப்பட்டன. அவற்றைச் செய்தியுடன் இணைக்கவும்.','ගොනු සුරකින ලදී. ඒවා පණිවිඩයට අමුණන්න.'],
'Start':['தொடங்கு','ආරම්භ කරන්න'],
'The calendar file is ready. Open it to add the prayer times.':['நாட்காட்டிக் கோப்பு தயார். தொழுகை நேரங்களைச் சேர்க்க அதைத் திறக்கவும்.','දින දර්ශන ගොනුව සූදානම්. සලාත් වේලාවන් එක් කිරීමට එය විවෘත කරන්න.'],
'Notifications are not allowed in this browser.':['இந்த உலாவியில் அறிவிப்புகள் அனுமதிக்கப்படவில்லை.','මෙම බ්‍රවුසරයේ දැනුම්දීම්වලට අවසර නැත.']};
function lang(){return set().lang||'en'}
function content(){var l=lang();if(!F['content.json'])return null;if(!CC[l]){var c=JSON.parse(F['content.json']);if(l!='en'){Core.localize(c,JSON.parse(F['L_'+l+'.json']),l);Object.keys(WT).forEach(function(k){c.ui[k]=WT[k][l=='ta'?0:1]})}CC[l]=c}return CC[l]}
function set(){var d=Core.defaults(),s=get('settings',{}),k;if(!s.lk&&s.method=='karachi')s.method='acju';for(k in s)d[k]=s[k];return d}
function day(d){return Core.epochDay(d.getFullYear(),d.getMonth()+1,d.getDate())}
function tz(d){return -new Date(d.getFullYear(),d.getMonth(),d.getDate(),12).getTimezoneOffset()}
function trim(o){var m=Core.iso(day(new Date())-7),k;for(k in o)if(k<m)delete o[k];return o}
/* one text file per Quran language, split here */
function q(n,l){var b=F['q_'+l];if(b&&typeof b=='string')b=F['q_'+l]=JSON.parse(b);if(b)return JSON.stringify(b[n-1]);var x=new XMLHttpRequest();try{x.open('GET','q_'+l+'.json',false);x.send();if(x.status==200){F['q_'+l]=x.responseText;return q(n,l)}}catch(e){}return '[]'}
function load(n){return fetch(n).then(function(r){if(!r.ok)throw new Error(n);return r.text()}).then(function(t){F[n.indexOf('q_')==0?n.replace('.json',''):n]=t})}
function files(l,ql){var a=['q_'+l+'.json'];if(l!='en')a.push('L_'+l+'.json');if(ql&&ql!=l)a.push('q_'+ql+'.json');return a.filter(function(n){return !F[n]&&!F[n.replace('.json','')]})}
/* ---- player */
var au=null,sm=null,ah=new Audio(),pl={on:false,play:false,load:false,s:1,a:1,n:1,v:'',jz:0,err:'',bas:false,g:0,ready:false,speak:false,noTts:false},V=null,held=false,tk=0;
function voices(){return JSON.parse(F['voices.json']).v}
function voice(id){var l=voices();return l.filter(function(v){return v.id==id})[0]||l[0]}
function isA(){return V&&V.k=='a'}
function p3(n){return ('00'+n).slice(-3)}
function url(s,a){return V.u+p3(s)+p3(a)+'.mp3'}
function snap(){if(!pl.on)return {on:false,last:get('play',{})};var t=0,d=0;if(au&&pl.ready){t=Math.floor(au.currentTime||0);d=isFinite(au.duration)?Math.floor(au.duration):0}return {on:true,play:pl.play,load:pl.load,s:pl.s,a:pl.a,n:pl.n,v:pl.v,k:V.k,j:pl.jz,t:t,d:d,hold:0,err:pl.err,speak:pl.speak,noTts:pl.noTts,ear:false,q:!!pl.Q}}
function tell(){call('playing',snap());media()}
function keepP(t){put('play',{s:pl.s,a:pl.a,t:t==null?(isA()||!au||!pl.ready?0:Math.floor(au.currentTime)):t,v:pl.v,j:pl.jz})}
function el(){if(au)return au;au=new Audio();au.preload='auto';
 au.addEventListener('loadedmetadata',function(){if(!pl.on||!au.src)return;pl.ready=true;var at=pl.at||0;if(!at&&pl.jz)at=place(au.duration);pl.at=0;if(at>0)try{au.currentTime=at}catch(x){}});
 au.addEventListener('playing',function(){if(pl.load||!pl.play){pl.load=false;pl.play=true;pl.err='';tell()}});
 au.addEventListener('pause',function(){if(pl.on&&pl.play&&!au.ended&&!pl.sw&&!pl.speak){pl.play=false;keepP();tell()}});
 au.addEventListener('ended',ended);au.addEventListener('error',function(){if(!pl.on||!au.getAttribute('src'))return;if(isA()&&pl.tr<2){pl.tr++;var g=pl.g;setTimeout(function(){if(g==pl.g&&pl.on)go(true)},1200*pl.tr);return}fail('No connection. Check the internet, then press play.')});return au}
function place(d){var k=get('st_'+pl.v+'_'+pl.s,-1);if(k>=0)return k;var f=V.at[pl.s-1][1];return Math.max(0,d*f-(f>0?20:0))}
function fail(m){pl.err=m;pl.load=false;pl.play=false;pl.speak=false;tell()}
function run(u,at){el();pl.g++;pl.ready=false;pl.load=true;pl.play=true;pl.err='';pl.at=at||0;pl.sw=true;au.src=u;pl.sw=false;var g=pl.g,r=au.play();if(r&&r['catch'])r['catch'](function(x){if(g!=pl.g||!pl.on)return;if(x&&x.name=='NotAllowedError'){pl.load=false;pl.play=false;tell()}});tell()}
function go(again){if(!again)pl.tr=0;if(isA()){keepP(0);run(pl.bas?url(1,1):url(pl.s,pl.a));if(pl.bas||pl.a<pl.n)ah.src=url(pl.s,pl.bas?pl.a:pl.a+1)}else run(pl.jz?V.j[pl.jz-1]:V.f[pl.s],pl.at)}
function begin(s,a,t,keep){if(!keep){pl.tS=pl.tA=0;pl.Q=null}hush();s=Math.max(1,Math.min(114,s));V=voice(set().voice||'alafasy');pl.v=V.id;pl.s=s;pl.n=JSON.parse(q(s,'ar')).length;pl.a=Math.max(1,Math.min(pl.n,a));pl.bas=pl.a==1&&s!=1&&s!=9;pl.on=true;pl.err='';pl.jz=0;pl.at=0;
 var f=V.f&&V.f[s]!=null;if(!isA()&&!f&&!V.j){pl.g++;stopA();fail('This voice has not recorded this surah.');return}if(!isA()&&!f)pl.jz=V.at[s-1][0];pl.at=t||0;clearInterval(tk);tk=setInterval(function(){if(pl.on&&pl.play&&!isA())keepP()},5000);go()}
function stopA(){if(au){pl.sw=true;au.pause();au.removeAttribute('src');au.load();pl.sw=false}pl.ready=false}
function ended(){if(!pl.on||!pl.play)return;if(!isA()){if(pl.jz>0&&pl.jz<30&&pl.s!=114){pl.jz++;pl.at=.001;go()}else finish();return}if(pl.bas){pl.bas=false;go();return}if(set().say&&speak())return;next()}
function next(){pl.speak=false;if(pl.tS&&pl.s==pl.tS&&pl.a>=pl.tA){if(pl.Q&&pl.qi+1<pl.Q.length)part(pl.qi+1);else finish();return}if(pl.a>=pl.n){if(pl.tS>pl.s)begin(pl.s+1,1,0,1);else finish();return}pl.a++;go()}
/* a playlist of ayahs: each part is surah:first-last */
function part(k){pl.qi=k;var x=pl.Q[k].split(/[:-]/);pl.tS=+x[0];pl.tA=+x[2];begin(+x[0],+x[1],0,1)}
function finish(){var s=pl.s;end();call('played',s)}
function end(){if(pl.on&&(isA()||pl.ready))keepP();pl.on=pl.play=pl.load=false;pl.g++;hush();stopA();clearInterval(tk);tell()}
function pause(){if(!pl.on)return;hush();pl.play=false;pl.load=false;if(au){pl.sw=true;au.pause();pl.sw=false}keepP();tell()}
function resume(){if(!pl.on)return;if(voice(set().voice||'alafasy').id!=pl.v){begin(pl.s,pl.a,0,1);return}if(au&&pl.ready&&!pl.err){if(au.ended){pl.play=true;ended();return}pl.play=true;var r=au.play();if(r&&r['catch'])r['catch'](function(){});tell()}else{pl.at=isA()?0:(get('play',{}).t||0);go()}}
function skip(d){if(!pl.on)return;hush();if(!isA()){if(au&&pl.ready)au.currentTime=Math.max(0,Math.min(au.duration-1,au.currentTime+30*d));tell();return}if(pl.Q){if(d>0&&pl.a>=pl.tA){if(pl.qi+1<pl.Q.length)part(pl.qi+1);return}if(d<0&&pl.a<=+pl.Q[pl.qi].split(/[:-]/)[1]){part(Math.max(0,pl.qi-1));return}}pl.bas=false;pl.a=Math.max(1,Math.min(pl.n,pl.a+d));go()}
/* the published meaning, read by the voice of the device */
function hush(){if(pl.speak){pl.speak=false;try{speechSynthesis.cancel()}catch(x){}}}
/* a man's voice for the meaning; if the device has none that is known, the voice is made deeper */
function man(v){var n=v.name.toLowerCase();return !/female/.test(n)&&(/-x-(iom|iol|tpd|rjs|gbb|gbd|aub|aud|end|ene|tad)-/.test(n)||/\b(male|daniel|aaron|arthur|gordon|rishi|fred|alex|david|mark|guy|ryan|george|valluvar|kumar|surya|anbu|sameera|reed|rocko|eddy|nathan|evan|tom|james|eric|christopher|roger|steffan|andrew|brian|prabhat|thomas|oliver)\b/.test(n))}
function speak(){var s=set(),l=s.ql||s.lang||'en',y=window.speechSynthesis;if(!y)return pl.noTts=true,false;var vs=y.getVoices().filter(function(v){return v.lang.toLowerCase().indexOf(l)==0});if(!vs.length){pl.noTts=true;return false}
 var m=JSON.parse(q(pl.s,l))[pl.a-1],t=(typeof m=='string'?m:m[0]).replace(/\[\d+\]/g,'').replace(/[\[\]()“”"]/g,' ').replace(/\s+/g,' ').trim(),g=pl.g;if(!t)return false;pl.noTts=false;pl.speak=true;var mv=vs.filter(man).sort(function(a,b){return (b.lang=='en-US')-(a.lang=='en-US')})[0];var p=[];while(t.length>180){var k=t.lastIndexOf('. ',180);if(k<60)k=t.lastIndexOf(' ',180);if(k<1)k=179;p.push(t.slice(0,k+1));t=t.slice(k+1)}p.push(t);
 p.forEach(function(x,i){var u=new SpeechSynthesisUtterance(x);u.voice=mv||vs[0];u.lang=u.voice.lang;u.pitch=mv?1:.6;if(i==p.length-1)u.onend=u.onerror=function(){if(pl.speak&&pl.play&&g==pl.g)next()};y.speak(u)});tell();return true}
function media(){var m=navigator.mediaSession;if(!m||!window.MediaMetadata)return;try{if(!pl.on){m.playbackState='none';m.metadata=null;return}var c=content(),t=c.names?c.names[pl.s-1]:JSON.parse(F['suras.json'])[pl.s-1][0];m.metadata=new MediaMetadata({title:t+(isA()?' · '+Core.tr(c,'Ayah {n}').replace('{n}',pl.a):''),artist:V.n[lang()]||V.n.en,album:'Hadith Nabawi',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});m.playbackState=pl.play?'playing':'paused';
 [['play',resume],['pause',pause],['nexttrack',function(){skip(1)}],['previoustrack',function(){skip(-1)}],['stop',end]].forEach(function(x){try{m.setActionHandler(x[0],x[1])}catch(e){}})}catch(e){}}
function smp(u){if(sm){sm.onended=sm.onerror=sm.onplaying=null;sm.pause();sm=null;call('sampled','')}if(!u){if(held){held=false;resume()}return}if(pl.on&&pl.play){held=true;pause()}sm=new Audio(u);call('sampled','load');sm.onplaying=function(){call('sampled','on')};sm.onended=function(){smp('')};sm.onerror=function(){sm=null;call('sampled','err')};var r=sm.play();if(r&&r['catch'])r['catch'](function(){})}
/* ---- reminders while the page is open */
var shown={};
function due(){var s=set();if(!s.setup||!content())return;var d=new Date(),n=d.getHours()*60+d.getMinutes(),k=Core.iso(day(d));Core.schedule(day(d),tz(d),s,content()).forEach(function(r){if(r.on&&r.m==n&&!shown[k+r.k]){shown[k+r.k]=1;remind(r)}})}
function remind(r){if(window.Notification&&Notification.permission=='granted'){var o={body:r.b,icon:'icon-192.png',badge:'icon-192.png',tag:'hn-'+r.k,data:{k:r.k}};if(reg&&reg.showNotification)reg.showNotification(r.t,o);else try{var x=new Notification(r.t,o);x.onclick=function(){window.focus();call('openRem',r.k)}}catch(e){}}else if(!document.hidden)say(r.t+'. '+r.b)}
setInterval(due,15000);
/* the five prayers for 30 days as a calendar file with an alert at each time */
function ics(){var s=set(),c=content(),d0=new Date(),o=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hadith Nabawi//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Hadith Nabawi'],z=function(d){return d.toISOString().replace(/[-:]|\.\d+/g,'')},st=z(d0),i;
 function esc(t){return t.replace(/([\\;,])/g,'\\$1')}
 function fold(l){var r='',n=0,j,ch,b;for(j=0;j<l.length;j++){ch=l[j];if(/[\uD800-\uDBFF]/.test(ch))ch+=l[++j];b=unescape(encodeURIComponent(ch)).length;if(n+b>72){r+='\r\n ';n=1}r+=ch;n+=b}return r}
 for(i=0;i<30;i++){var d=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+i);Core.schedule(day(d),tz(d),s,c).forEach(function(r){if(!/^(fajr|dhuhr|asr|maghrib|isha)$/.test(r.k)||!r.on)return;var a=new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,r.m);if(a<d0)return;o.push('BEGIN:VEVENT','UID:'+r.k+'-'+Core.iso(day(d))+'@hadith-nabawi','DTSTAMP:'+st,'DTSTART:'+z(a),'DTEND:'+z(new Date(+a+6e5)),fold('SUMMARY:'+esc(r.t)),fold('DESCRIPTION:'+esc(r.b)),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY',fold('DESCRIPTION:'+esc(r.t)),'TRIGGER:PT0M','END:VALARM','END:VEVENT')})}
 o.push('END:VCALENDAR');return o.join('\r\n')+'\r\n'}
function save(b,name){var f=null;try{f=new File([b],name,{type:b.type})}catch(x){}if(f&&(ios||/image/.test(b.type))&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f]})['catch'](function(){});return}var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},6e4)}
/* ---- feedback: a voice note, and the person's own mail app */
var mr=null;
function rec(on){if(!on){if(mr&&mr.state!='inactive')mr.stop();return}if(!window.MediaRecorder||!navigator.mediaDevices){call('recState',3);return}navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){var t=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg'].filter(function(x){return MediaRecorder.isTypeSupported(x)})[0],c=[];mr=new MediaRecorder(st,t?{mimeType:t,audioBitsPerSecond:40000}:{});mr.ondataavailable=function(e){if(e.data.size)c.push(e.data)};mr.onstop=function(){st.getTracks().forEach(function(x){x.stop()});var b=new Blob(c,{type:mr.mimeType||t}),r=new FileReader();mr=null;r.onload=function(){call('recState',2,r.result.split(',')[1],b.type)};r.readAsDataURL(b)};mr.start();call('recState',1)},function(){call('recState',0)})}
function b64(d,m){var b=atob(d),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m})}
function mail(j){var o=JSON.parse(j),url='mailto:'+o.to+'?subject='+encodeURIComponent(o.s)+'&body='+encodeURIComponent(o.b.slice(0,1800)),fs=[],go=function(){(window.top||window).location.href=url;call('mailed')};try{fs=o.f.map(function(x){return new File([b64(x.d,x.m)],x.n,{type:x.m})})}catch(e){}
 if(!fs.length){go();return}if(navigator.canShare&&navigator.canShare({files:fs})){try{if(o.to&&navigator.clipboard)navigator.clipboard.writeText(o.to)['catch'](function(){})}catch(e){}navigator.share({files:fs,title:o.s,text:(o.to?'To: '+o.to+'\n':'')+o.s+'\n\n'+o.b}).then(function(){call('mailed')},function(e){if(e&&e.name!='AbortError')by()});return}by();
 function by(){fs.forEach(function(f,i){setTimeout(function(){var u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},6e4)},i*350)});setTimeout(function(){go();say('The files were saved. Attach them to the message.')},fs.length*350+300)}}
/* ---- screen, keep awake */
var wk=null;function awake(on){if(!navigator.wakeLock)return;if(on&&!wk)navigator.wakeLock.request('screen').then(function(l){wk=l;l.addEventListener('release',function(){wk=null})})['catch'](function(){});else if(!on&&wk)wk.release()}
/* ---- what the settings and the first page show here */
window.WEB={ios:ios,alone:alone,canInst:function(){return !!inst},
 hint:function(){return ios&&!alone?'<div class="card"><p><b>'+T('Put this app on your home screen first')+'</b></p><p class="mu sm" style="margin-top:.3rem">'+T('In Safari, tap Share, then “Add to Home Screen”. Open it from there, so your progress is kept.')+'</p></div>':inst?'<button class="btn o" style="width:100%" data-a="winst">'+T('Install on this device')+'</button>':''},
 rem:function(){var n=window.Notification,h=this.hint();return (h?'<div style="margin-bottom:.8rem">'+h+'</div>':'')+'<div class="card"><p>'+T('Reminders come while this app is open.')+' '+T('To be alerted when it is closed, add the prayer times to your calendar.')+'</p><button class="btn" style="width:100%;margin-top:.8rem" data-a="wcal">'+T('Add 30 days to my calendar')+'</button>'+(n&&n.permission!='granted'?'<button class="btn o" style="width:100%;margin-top:.7rem" data-a="notif">'+T('Allow notifications')+'</button>':'')+'</div>'},
 acts:{wcal:function(){save(new Blob([ics()],{type:'text/calendar'}),'HadithNabawi-prayer-times.ics');if(!ios)say('The calendar file is ready. Open it to add the prayer times.')},winst:function(){if(!inst)return;var i=inst;inst=null;i.prompt();if(i.userChoice)i.userChoice.then(function(){call('refresh')})}},ics:ics};
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();inst=e;if(window.S&&S.settings)call('refresh')});
document.addEventListener('visibilitychange',function(){if(document.hidden){call('setRippleEnabled',false)}else{call('refresh');call('setRippleEnabled',true);due()}});
/* ---- the bridge */
var A=window.A={content:function(){return JSON.stringify(content())},
 state:function(){var d=new Date(),s=set(),r;try{r=Core.state(day(d),d.getHours()*60+d.getMinutes(),tz(d),s,content())}catch(e){return JSON.stringify({error:''+e})}var o={web:true,pl:snap(),mic:false,dnd:false,ver:window.HNV||'',upd:upd,done:get('done',{})[r.date]||[],counts:get('counts',{})[r.date]||{},watch:false,marks:get('marks',{}),prog:get('prog',{})[r.date]||{},paired:false,notes:window.HNN||'',buddy:null,leads:false,raise:false,raiseNight:false,sens:1,sensorOff:0,notif:true,batt:true},k;for(k in o)r[k]=o[k];return JSON.stringify(r)},
 save:function(j){var s=JSON.parse(j);s.mod=Date.now();put('settings',s);due()},
 done:function(d,k,on){var o=get('done',{}),a=(o[d]||[]).filter(function(x){return x!=k});if(on)a.push(k);o[d]=a;put('done',trim(o))},
 prog:function(d,k,j){var o=get('prog',{});o[d]=o[d]||{};o[d][k]=j?JSON.parse(j):{x:1};o[d][k].t=Date.now();put('prog',trim(o))},
 mark:function(s,a,p){var o=get('marks',{});o[s]={a:a,p:p,t:Date.now()};put('marks',o)},
 count:function(d,k,n){var o=get('counts',{});o[d]=o[d]||{};o[d][k]=n;put('counts',trim(o))},
 setUi:function(j){put('ui',j)},ui:function(){return get('ui','')},
 sura:function(n){return q(n,'ar')},mean:function(n,l){return q(n,l)},pub:function(l){return F['h_'+l+'.json']||'{}'},suras:function(){return F['suras.json']},hadith:function(){return F['hadith.json']},voices:function(){return F['voices.json']},
 dev:function(){},keep:awake,buzz:function(n){if(navigator.vibrate)try{navigator.vibrate(n)}catch(x){}},opened:function(){var m=/[?&]open=(\w+)/.exec(location.search);if(m)history.replaceState(null,'',location.pathname+location.hash);return m?m[1]:''},
 bar:function(c){var m=document.querySelector('meta[name=theme-color]');if(m)m.content=c;try{if(parent!=window&&parent.HNW)return}catch(x){}},
 play:function(s,a,t){begin(s,a,t)},playQ:function(q){pl.Q=q.split(';');part(0)},playTo:function(s,a,es,ea){pl.Q=null;pl.tS=es;pl.tA=ea;begin(s,a,0,1)},pl:function(c){if(c=='toggle'){pl.play?pause():resume()}else if(c=='next')skip(1);else if(c=='prev')skip(-1);else if(c=='stop')end();else if(c=='here'){if(au&&pl.ready&&pl.jz)put('st_'+pl.v+'_'+pl.s,Math.max(0,au.currentTime-1.5))}},plState:function(){return JSON.stringify(snap())},sample:smp,
 swap:function(){var was=pl.play||held;held=false;if(sm)smp('');if(pl.on&&voice(set().voice||'alafasy').id!=pl.v){if(was)begin(pl.s,pl.a,0,1);else{pl.g++;stopA();tell()}}},unplay:function(){try{localStorage.removeItem('hn_play')}catch(x){}},
 keyGet:function(k){try{return sessionStorage.getItem('hnk_'+k)||localStorage.getItem('hnk_'+k)||''}catch(x){return ''}},keyPut:function(k,v,keep){try{sessionStorage.removeItem('hnk_'+k);localStorage.removeItem('hnk_'+k);if(v)(keep?localStorage:sessionStorage).setItem('hnk_'+k,v)}catch(x){}},
 net:function(i,m,p,b,t){var h={apikey:SBK};if(b)h['Content-Type']='application/json';if(t)h.Authorization='Bearer '+t;fetch(SBU+p,{method:m,headers:h,body:b||undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){return r.text().then(function(x){netBack(i,r.status,x)})})['catch'](function(){netBack(i,0,'')})},
 weekGet:function(){return JSON.stringify({counts:get('counts',{}),done:get('done',{}),prog:get('prog',{})})},weekPut:function(j){var o=JSON.parse(j);['counts','done','prog'].forEach(function(k){put(k,trim(o[k]||{}))});due()},
 hasGet:function(){return JSON.stringify(get('has',{}))},hasPut:function(j){put('has',JSON.parse(j))},
 share:function(u){var b=atob(u.split(',')[1]),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);save(new Blob([a],{type:'image/jpeg'}),'HadithNabawi.jpg')},
 check:function(){if(!reg){upd='';call('refresh');return}upd='Checking…';call('refresh');reg.update().then(function(){if(!reg.installing&&!reg.waiting){upd='You have the newest version.';call('refresh')}},function(){upd='No connection. Try again later.';call('refresh')})},look:function(){if(reg)reg.update()['catch'](function(){})},
 reload:function(){if(reg&&reg.waiting){reg.waiting.postMessage('now');return}location.reload()},install:function(){A.reload()},
 allowNotif:function(){if(!window.Notification||!Notification.requestPermission)return;if(Notification.permission=='denied'){say('Notifications are not allowed in this browser.');return}var r=Notification.requestPermission();if(r&&r.then)r.then(function(){call('refresh')})},
 gps:function(){if(!navigator.geolocation){say('Could not read the location. Choose a city.');return}say('Finding your location…');navigator.geolocation.getCurrentPosition(function(p){call('located',p.coords.latitude,p.coords.longitude)},function(e){say(e.code==1?'Location was not allowed. Choose a city instead.':'No location found. Try outdoors, or choose a city.')},{timeout:45000,maximumAge:864e5})},
 test:function(){},noteGet:function(k){return JSON.stringify(get('n_'+k,[]))},notePut:function(k,v){try{put('n_'+k,JSON.parse(v||'[]'))}catch(x){}},info:function(){var u=navigator.userAgent,m=/iPhone|iPad|Android [\d.]+|Windows NT [\d.]+|Mac OS X [\d_.]+|Linux/.exec(u),b=/(Edg|OPR|SamsungBrowser|Firefox|CriOS|Chrome|Version)\/[\d.]+/.exec(u),o=/OS (\d+[_\d]*)/.exec(u);return JSON.stringify({model:ios?(/iPad/.test(u)||!/iPhone/.test(u)?'iPad':'iPhone'):m?m[0]:'',os:o&&ios?'iOS '+o[1].replace(/_/g,'.'):m?m[0]:'',web:(b?b[0].replace('Version','Safari'):'')+(alone?' app':''),crash:''})},rec:rec,mail:mail,battery:function(){},mic:function(){},dnd:function(){},btDevices:function(){},btSend:function(){},btWait:function(){},btForget:function(){}};
/* another language needs its files first */
var sv=A.save;A.save=function(j){var s=JSON.parse(j);var f=files(s.lang||'en',s.ql);if(!f.length||f.join().indexOf('L_')<0&&s.lang=='en'){if(f.length)f.forEach(load);sv(j);return}f.forEach(function(n){var x=new XMLHttpRequest();try{x.open('GET',n,false);x.send();if(x.status==200)F[n.indexOf('q_')==0?n.replace('.json',''):n]=x.responseText}catch(e){}});if(s.lang!='en'&&!F['L_'+s.lang+'.json']){s.lang=set().lang;say('No connection. Try again later.')}sv(JSON.stringify(s))};
/* ---- start */
function script(n){return new Promise(function(ok,no){var s=document.createElement('script');s.src=n;s.onload=ok;s.onerror=function(){no(new Error(n))};document.body.appendChild(s)})}
var s0=set(),need=['acju.json','content.json','suras.json','hadith.json','voices.json','h_en.json','h_ta.json','h_si.json','q_ar.json'].concat(files(s0.lang||'en',s0.ql));
Promise.all(need.map(load)).then(function(){Core.acju(F['acju.json']);return ['e.js','a.js','r.js','c.js','h.js','q.js','f.js','b.js','k.js'].reduce(function(p,n){return p.then(function(){return script(n)})},Promise.resolve())}).then(function(){var k;for(k in WEB.acts)ACT[k]=WEB.acts[k];var b=document.getElementById('boot');if(b)b.parentNode.removeChild(b);window.HNOK=1;load('q_tj.json')['catch'](function(){});load('q_im.json')['catch'](function(){});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()['catch'](function(){})})['catch'](function(e){var b=document.getElementById('boot');if(b)b.querySelector('p').textContent='No connection. Check the internet, then open the app again.';if(window.console)console.warn(e)});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')==0){var had=!!navigator.serviceWorker.controller,re=false;navigator.serviceWorker.register('sw.js').then(function(r){reg=r;function fresh(){upd='new';call('refresh')}if(r.waiting&&had)fresh();r.addEventListener('updatefound',function(){var w=r.installing;if(w)w.addEventListener('statechange',function(){if(w.state=='installed'&&navigator.serviceWorker.controller)fresh()})})})['catch'](function(){});
 navigator.serviceWorker.addEventListener('controllerchange',function(){if(had&&!re){re=true;(function(w){try{if(parent!=window&&parent.HNW)w=parent}catch(x){}w.location.reload()})(window)}had=true});
 navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.open)call('openRem',e.data.open)})}
})();

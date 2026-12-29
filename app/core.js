/* The same rules as the Android app: Hijri dates, prayer times, reminders. Checked against it by webcheck.py */
var Core=(function(){
var PN=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'],T=Math.trunc,H0=1446*12,H=[19911,19940,19970,20000,20030,20059,20089,20119,20148,20177,20207,20236,20265,20295,20324,20354,20384,20414,20443,20473,20502,20532,20561,20591,20620,20649,20679,20708,20738,20768,20797,20827,20857,20886,20916,20945,20975,21004,21033,21063,21092,21122,21151,21181,21211,21240,21270,21300,21329,21359,21388,21418,21447,21476,21506,21535,21565,21594,21624,21654,21683,21713,21743,21773,21802,21831,21861,21890,21919,21949,21979,22008,22038,22068,22097,22127,22157,22186,22215,22245,22274,22303,22333,22362,22392,22422,22451,22481,22511,22540,22570,22599,22629,22658,22687,22717,22746,22776,22805,22835,22865,22894,22924,22954,22983,23013,23042,23072,23101,23130,23160,23189,23219,23249,23278,23308,23337,23367,23397,23426,23456,23485,23514,23544,23573,23603,23632,23662,23691,23721,23751,23781,23810,23840,23869,23898,23928,23957,23986,24016,24045,24075,24105,24135,24165,24194,24224,24253,24282,24312,24341,24370,24400,24429,24459,24489,24519,24548,24578,24608,24637,24666,24696,24725,24754,24784,24813,24843,24873,24902,24932,24962,24991,25021,25050,25080,25109,25138,25168,25197,25227,25256,25286,25316,25345,25375,25404,25434,25463,25493,25523,25552,25581,25611,25640,25670,25699,25729,25759,25788,25818,25847,25877,25907,25936,25965,25995,26024,26054,26083,26113,26142,26172,26202,26232,26261,26291,26320,26350,26379,26408,26438,26467,26496,26526,26556,26586,26615,26645,26675,26704,26734,26763,26792,26822,26851,26880,26910,26940,26969,26999,27029,27059,27088,27118,27147,27176,27205,27235,27264,27294,27324,27353,27383,27413,27442,27472,27502,27531,27560,27590,27619,27649,27678,27708,27737,27767,27796,27826,27856,27885,27915,27944,27974,28003,28033,28062,28091,28121,28150,28180,28210,28239,28269,28299,28328,28358,28387,28417,28446,28475,28505,28534,28564,28594,28623,28653,28683,28712,28742,28771,28801,28830,28859,28889,28918,28948,28977,29007,29037,29066,29096,29126,29155,29185,29214,29243,29273,29302,29332,29361,29391,29421,29450,29480,29509,29539,29568,29598,29628,29657,29686,29716,29745,29775,29804,29834,29863,29893,29923,29952,29982,30012,30041,30070,30100,30129,30159,30188,30217,30247,30277,30306,30336,30366,30396,30425,30454,30484,30513,30542,30572,30601,30631,30660,30690,30720,30750,30779,30809,30838,30868,30897,30926,30956,30985,31014,31044,31074,31104,31134,31163,31193,31222,31252,31281,31310,31340,31369,31399,31428,31458,31488,31517,31547,31577,31606,31636,31665,31694,31724,31753,31783,31812,31842,31871,31901,31931,31960,31990,32019,32049,32078,32108,32137,32167,32196,32226,32255,32285,32314];
function epochDay(y,m,d){return Math.round(Date.UTC(y,m-1,d)/864e5)}
function iso(z){return new Date(z*864e5).toISOString().slice(0,10)}
function hijri(ed,off){ed+=off;if(ed<H[0]||ed>=H[H.length-1]){var n=ed+2440588-1948440+10632,c=T((n-1)/10631);n=n-10631*c+354;var j=T((10985-n)/5316)*T((50*n)/17719)+T(n/5670)*T((43*n)/15238);n=n-T((30-j)/15)*T((17719*j)/50)-T(j/16)*T((15238*j)/43)+29;var m=T((24*n)/709);return [30*c+j-30,m,n-T((709*m)/24),30]}
 var a=0,b=H.length-1;while(b-a>1){var q=(a+b)>>1;if(H[q]<=ed)a=q;else b=q}var k=H0+a;return [T(k/12),k%12+1,ed-H[a]+1,H[a+1]-H[a]]}
var R=Math.PI/180;function sin(d){return Math.sin(d*R)}function cos(d){return Math.cos(d*R)}function fix(a,b){a=a-b*Math.floor(a/b);return a<0?a+b:a}
function sun(jd){var D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.020*sin(2*g),360),e=23.439-.00000036*D,ra=fix(Math.atan2(cos(e)*sin(L),cos(L))/R/15,24),eq=q/15-ra;if(eq>12)eq-=24;if(eq<-12)eq+=24;return [Math.asin(sin(e)*sin(L))/R,eq]}
function ang(jd,t,a,lat,before){var s=sun(jd+t/24),noon=12-s[1],c=(-sin(a)-sin(s[0])*sin(lat))/(cos(s[0])*cos(lat));if(c>1||c<-1)return NaN;var h=Math.acos(c)/R/15;return before?noon-h:noon+h}
function num(v,d){v=v==null||v===''?NaN:+v;return isNaN(v)?d:v}
/* Sri Lanka: the printed timetable of the All Ceylon Jamiyyathul Ulama, 13 zones. The zone is that of the nearest town. */
var LK=null,MD=[0,31,60,91,121,152,182,213,244,274,305,335];
function acju(j){LK=typeof j=='string'?JSON.parse(j):j}
function zone(lat,lon){if(!LK||!(lat>5.8&&lat<9.95&&lon>79.4&&lon<82))return -1;var z=-1,b=1e9;LK.t.forEach(function(t){var d=(t[0]-lat)*(t[0]-lat)+(t[1]-lon)*(t[1]-lon);if(d<b){b=d;z=t[2]}});return z}
function table(ed,z,tzH,s){var i=iso(ed),n=MD[+i.slice(5,7)-1]+ +i.slice(8,10)-1,r=[],k,q,c;for(k=0;k<6;k++){q=k==3&&T(num(s.asr,1))==2?6:k;c=LK.d[z][q].charCodeAt(n);r[k]=LK.b[q]+c-(c>92?36:35)+Math.round((tzH-5.5)*60)+T(num((s.adj||{})[PN[k]],0))}return r}
function prayers(ed,lat,lon,tzH,s){if(s.method=='acju'){var z=zone(lat,lon);if(z>=0)return table(ed,z,tzH,s)}return calc(ed,lat,lon,tzH,s)}
function calc(ed,lat,lon,tzH,s){var jd=ed+2440587.5-lon/360,fa=num(s.fajrAngle,18),ia=num(s.ishaAngle,18),im=T(num(s.ishaMin,0)),af=T(num(s.asr,1)),t=[5,6,12,15,18,18],k,i,r=[];
 for(k=0;k<3;k++){var u=[];u[0]=ang(jd,t[0],fa,lat,true);u[1]=ang(jd,t[1],.833,lat,true);u[2]=12-sun(jd+t[2]/24)[1];var dec=sun(jd+t[3]/24)[0],alt=-Math.atan(1/(af+Math.tan(Math.abs(lat-dec)*R)))/R;
  u[3]=ang(jd,t[3],alt,lat,false);u[4]=ang(jd,t[4],.833,lat,false);u[5]=ang(jd,t[5],ia,lat,false);if(isNaN(u[1]))u[1]=6;if(isNaN(u[4]))u[4]=18;if(isNaN(u[3]))u[3]=15;
  var night=24-(u[4]-u[1]),fl=u[1]-night*fa/60,il=u[4]+night*ia/60;if(isNaN(u[0])||u[0]<fl)u[0]=fl;if(isNaN(u[5])||u[5]>il)u[5]=il;t=u}
 if(im>0)t[5]=t[4]+im/60;for(i=0;i<6;i++){var m=(t[i]+tzH-lon/15)*60;if(i==2)m+=1;r[i]=Math.round(m)+T(num((s.adj||{})[PN[i]],0))}return r}
function dow(ed){return ((ed+4)%7+7)%7}
function events(ed,off){var h=hijri(ed,off),m=h[1],d=h[2],w=dow(ed),r=[],no=false;if(m==10&&d==1){r.push('eidfitr');no=true}if(m==12&&d==10){r.push('eidadha');no=true}if(m==12&&d>10&&d<14){r.push('tashriq');no=true}if(m==9){r.push('ramadan');if(d>20)r.push('last10');no=true}
 if(m==1&&d==9)r.push('tasua');if(m==1&&d==10)r.push('ashura');if(m==12&&d==9)r.push('arafah');if(m==12&&d<10)r.push('ten');if(!no){if(d>=13&&d<=15)r.push('white');if(w==1)r.push('monday');if(w==4)r.push('thursday')}if(w==5)r.push('friday');if(d==1&&!no)r.push('newmonth');return r}
function fast(k){return /^(monday|thursday|white|tasua|ashura|arafah)$/.test(k)}
function defaults(){return {city:'Colombo',lat:6.9271,lon:79.8612,method:'acju',lk:1,fajrAngle:18,ishaAngle:18,ishaMin:0,asr:1,hijri:0,adj:{},times:{},off:{tahajjud:true},popup:true,mod:0,setup:false,lang:'en'}}
function rem(k,min,t,b,fixed,s,d){if(fixed&&s.times&&s.times[k]!=null)min=T(+s.times[k]);return {k:k,m:min,t:t,b:b,fixed:fixed,on:!(s.off&&s.off[k]===true),d:d||[]}}
function tr(c,s){return c.ui&&c.ui[s]!=null?c.ui[s]:s}
function trs(c,s){if(!c.ui)return s;var P=['If you are not fasting today: ','Tomorrow: '],i;for(i=0;i<2;i++)if(s.indexOf(P[i])==0)return tr(c,P[i])+tr(c,s.slice(P[i].length));if(s.indexOf('The month of ')==0)return tr(c,'The month of {m}').replace('{m}',s.slice(13));return tr(c,s)}
function schedule(ed,tz,s,c){var off=T(num(s.hijri,0)),p=prayers(ed,+s.lat,+s.lon,tz/60,s),ev=events(ed,off),tm=events(ed+1,off),ram=ev.indexOf('ramadan')>=0,ft=ev.some(fast),w=dow(ed),l=[],E=c.events,i,q;
 function a(){l.push(rem.apply(null,arguments));return l[l.length-1]}
 a('tahajjud',p[0]-60,'Night prayer','The last third of the night: a time when dua is answered.',false,s,['sayyid']);
 if(ram)a('suhoor',p[0]-50,'Suhoor','Eat something, even a little. Prophet Muhammad ﷺ said that there is blessing in it.',false,s,['eat','eatend']);
 a('wake',300,'Assalamu alaikum','Praise Allah, use the siwak, wash your hands, then do wudu.',true,s,['wake','toiletin','toiletout','wudustart','wuduend','clothes']);
 var pd=['adhan','istighfar','salam','ainni','t33a','t33b','t33c','hundredth'];
 a('fajr',p[0],'Fajr',"Answer the adhan. Keep the two rak'ahs before Fajr.",false,s,pd.slice());
 a('morning',p[0]+40,'Morning adhkar','A few minutes of remembrance before the day begins.',false,s,['morning','quls','harm','sayyid','bihamdih']);
 if(!ram)a('breakfast',450,'Breakfast',(ft?'If you are not fasting today: ':'')+'Bismillah, right hand, and eat from what is near you.',true,s,['eat','eatforgot','eatend']);
 a('leave',480,'Leaving home','Say this at the door and give salam to people you meet.',true,s,['leave','travel']);
 a('duha',Math.max(p[1]+60,540),'Duha prayer',"Two rak'ahs cover the charity owed by every joint.",false,s,['salawat']);
 var su=c.sunnah,x=su[ed%su.length];a('sunnah',630,'Sunnah of the day',x[0]+(x[1].length?'. '+x[1]:''),true,s);
 for(i=0;i<ev.length;i++){var k=ev[i];if(!fast(k)&&!/^(friday|ramadan|ten|last10)$/.test(k)){var t=E[k][0],b=E[k][1];if(k=='newmonth')t='The month of '+c.months[hijri(ed,off)[1]-1][0];a('special',k.indexOf('eid')==0?p[1]+10:525,t,b,false,s,[k=='newmonth'?'moon':'salawat']);break}}
 if(w==5){a('friday',600,'Friday',"Bathe, go early to Jumu'ah, and send more salawat on Prophet Muhammad ﷺ.",true,s,['salawat']);a('fridayhour',p[4]-50,'Last hour of Friday','Seek the hour when dua is answered. Ask Allah for what you need.',false,s,['salawat','distress'])}
 a('dhuhr',p[2],w==5?"Jumu'ah":'Dhuhr','Answer the adhan, then pray on time.',false,s,pd.slice());
 if(!ram)a('lunch',790,'Lunch',(ft?'If you are not fasting today: ':'')+'Leave a third for food, a third for drink, a third for breath.',true,s,['eat','eatforgot','eatend']);
 a('asr',p[3],'Asr','Answer the adhan, then pray on time.',false,s,pd.slice());
 a('evening',T((p[3]+p[4])/2),'Evening adhkar','Remember Allah before the sun sets.',false,s,['evening','quls','harm','sayyid','bihamdih']);
 var f=ram||ft;a('maghrib',p[4],'Maghrib',f?'If you are fasting, break your fast now.':'Answer the adhan, then pray on time.',false,s,(f?['iftar']:[]).concat(pd));
 for(i=0;i<tm.length;i++)if(fast(tm[i])){for(q=1;q<4;q++){var o=a('fast'+(q==1?'':q),p[3]+T((p[5]-p[3])*q/4),'Tomorrow: '+E[tm[i]][0].toLowerCase().replace(/monday/g,'Monday').replace(/thursday/g,'Thursday').replace(/muharram/g,'Muharram').replace(/ashura/g,'Ashura').replace(/day of arafah/g,'Day of Arafah'),E[tm[i]][1],false,s);o.on=!(s.off&&s.off.fast===true)}break}
 a('home',1050,'Coming home','Enter with Bismillah, give salam, and help your family.',true,s,['enter']);
 a('isha',p[5],'Isha','Answer the adhan. Make Witr the last prayer of your night.',false,s,ev.indexOf('last10')>=0?pd.concat(['qadr']):pd.slice());
 if(!ram)a('dinner',1210,'Dinner','Eat together, begin with Bismillah and thank Allah.',true,s,['eat','eatforgot','eatend']);
 a('sleep',1320,'Time to sleep',"Do wudu, lie on your right side, and end the day with Allah's name.",true,s,['kursi','sleepquls','baqend','s33a','s33b','s34','kafirun','sleepcheek','sleep']);
 a('mulk',1290,'Surah al-Mulk','Prophet Muhammad ﷺ said that this surah interceded for a man until he was forgiven.',true,s).su=67;
 if(w==5)a('kahf',510,'Surah al-Kahf',"Friday's surah. You can pause and continue it through the day.",true,s).su=18;
 l.forEach(function(o,n){o.z=n});l.sort(function(a,b){return a.m-b.m||a.z-b.z});l.forEach(function(o){delete o.z;o.t=trs(c,o.t);o.b=trs(c,o.b)});return l}
function localize(c,L,lang){c.ui=L.ui;c.lang=lang;c.duas.forEach(function(x){var v=L.d[x.id];x.e=x.t+' '+x.when+' '+x.tr;x.tr=L.tr[x.id];x.t=v[0];x.when=v[1];if(v.length>2){x.m=v[2];x.ms=v[3]}if(L.notes[x.id]!=null)x.note=L.notes[x.id]});
 c.cats.forEach(function(x){var v=L.cat[x[0]];x[1]=x[1]+' '+v[1];x[2]=v[0]});c.months.forEach(function(m,i){m[0]=L.mo[i];m[1]='';m[2]=L.acts[i]});c.names=L.names;c.sunnah.forEach(function(x,i){x[0]=L.sun[i][0];x[1]=L.sun[i][1]});Object.keys(L.ev).forEach(function(q){c.events[q][0]=L.ev[q][0];c.events[q][1]=L.ev[q][1]});c.suras.forEach(function(x){x.why='';x.when=tr(c,x.when)});return c}
function state(ed,now,tz,s,c){var off=T(num(s.hijri,0)),p=prayers(ed,+s.lat,+s.lon,tz/60,s),up=[],seen={},i;
 for(i=1;i<=370&&up.length<14;i++)events(ed+i,off).forEach(function(k){if(k=='friday')return;if(/^(ramadan|ten|last10|tashriq|white)$/.test(k)&&events(ed+i-1,off).indexOf(k)>=0)return;if(seen[k])return;seen[k]=1;var q=hijri(ed+i,off);up.push({k:k,'in':i,date:iso(ed+i),hm:q[1],hd:q[2]})});
 return {zone:s.method=='acju'&&zone(+s.lat,+s.lon)>=0?tr(c,LK.n[zone(+s.lat,+s.lon)]):'',date:iso(ed),dow:dow(ed),now:now,h:hijri(ed,off),settings:s,p:p,p2:prayers(ed+1,+s.lat,+s.lon,tz/60,s)[0],tom:events(ed+1,off).filter(fast),ev:events(ed,off),rem:schedule(ed,tz,s,c),sun:ed%c.sunnah.length,up:up}}
return {acju:acju,zone:zone,epochDay:epochDay,iso:iso,prayers:prayers,schedule:schedule,localize:localize,state:state,defaults:defaults,tr:tr}})();
if(typeof module!='undefined')module.exports=Core;

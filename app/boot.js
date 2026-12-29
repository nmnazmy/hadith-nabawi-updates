/* Phones run the app directly. Tablets and computers get the same page, centred and scaled to the screen. */
(function(){var fr=false;try{fr=parent!=window&&!!parent.HNW}catch(x){}
var big=Math.min(screen.width,screen.height)>=600&&!fr;
if(!big){['core.js','ver.js','web.js'].forEach(function(n){var s=document.createElement('script');s.src=n;s.async=false;document.body.appendChild(s)});return}
window.HNW={alone:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches};document.body.className='wide';while(document.body.firstChild)document.body.removeChild(document.body.firstChild);
var f=document.createElement('iframe');f.id='hnf';f.title='Hadith Nabawi';f.allow='autoplay; geolocation; microphone; clipboard-write; screen-wake-lock; web-share; accelerometer; gyroscope';f.src='index.html'+location.search+'#in';
function fit(){var w=innerWidth,h=innerHeight,m=w<520?0:Math.min(28,h*.03),z=Math.max(.7,Math.min(1.7,(h-2*m)/880)),fw=Math.min(430,w/z),fh=(h-2*m)/z;f.style.width=fw+'px';f.style.height=fh+'px';f.style.borderRadius=m?'22px':'0';f.style.transform='scale('+z+') translate(-50%,-50%)'}
fit();addEventListener('resize',fit);document.body.appendChild(f);f.onload=function(){f.contentWindow.focus()};
/* the browser offers the install button to the outer page */
addEventListener('beforeinstallprompt',function(e){e.preventDefault();var k=setInterval(function(){var w=f.contentWindow;if(!w||!w.HNOK)return;clearInterval(k);var v=new w.Event('beforeinstallprompt');v.prompt=function(){return e.prompt()};v.userChoice=e.userChoice;w.dispatchEvent(v)},400)})})();

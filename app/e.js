/* Notes about problems, kept only on this device. Loaded first, so that it also sees problems at the start. Nothing is sent unless the person sends it. */
var BUGS=null;
function bugs(){if(!BUGS){try{BUGS=JSON.parse(A.noteGet('bugs')||'[]')}catch(x){BUGS=[]}if(!Array.isArray(BUGS))BUGS=[]}return BUGS}
function logBug(k,m){try{m=String(m&&m.message||m||'').slice(0,300);var l=bugs(),i,b,d=new Date(),t=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16).replace('T',' ');for(i=0;i<l.length;i++)if(l[i].k==k&&l[i].m==m){b=l.splice(i,1)[0];break}b=b||{k:k,m:m,n:0,a:t};b.n++;b.t=t;b.w=typeof stack!='undefined'&&stack.length?JSON.stringify(stack[stack.length-1]).slice(0,40):typeof tab!='undefined'?tab:'';l.unshift(b);if(l.length>40)l.length=40;A.notePut('bugs',JSON.stringify(l))}catch(x){}}
window.addEventListener('error',function(e){if(e.message)logBug('error',e.message+' ('+String(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno+')')});
window.addEventListener('unhandledrejection',function(e){logBug('error',e.reason)});

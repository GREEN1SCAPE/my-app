'use strict';window.G1={hold:0,data:'7H5Z2uWytvZi3kEF59MC'};{
const $=i=>document.getElementById(i),E=new TextEncoder(),D=new TextDecoder(),S=localStorage,API='https://services.leadconnectorhq.com',LOC='a2l59LcOOf3jGVVBgh8o',USER='6b1b181890ef9332be3be3af';
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const b64=u=>btoa(String.fromCharCode(...u)),un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
let KEY='',seen=Date.now(),busy=0,acc={},timer=0;
/* ---- talking to the personal GHL ---- */
const call=async(m,u,b)=>{const r=await fetch(API+u,{method:m,headers:{Authorization:'Bearer '+KEY,Version:'2021-07-28',Accept:'application/json',...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});if(!r.ok){const e=Error('GHL '+r.status);e.status=r.status;throw e}return r.status===204?{}:r.json().catch(()=>({}))};
const SM='/social-media-posting/'+LOC,CH=[['youtube','YouTube',1],['instagram','Instagram',1],['threads','Threads',1],['linkedin','LinkedIn',1],['facebook','Facebook',0]],NAME=Object.fromEntries(CH);
const accounts=async()=>{const a=(await call('GET',SM+'/accounts')).results.accounts;acc={};for(const x of a)if(NAME[x.platform]&&!x.isExpired&&!x.deleted)acc[x.platform]=x.id||x._id};
/* ---- lock, same as G1 Bid ---- */
const pinKey=async(pin,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:400000,hash:'SHA-256'},await crypto.subtle.importKey('raw',E.encode(pin),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const wrap=async(raw,pin)=>{const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await pinKey(pin,salt),raw));S.setItem('me_lock',JSON.stringify({s:b64(salt),i:b64(iv),c:b64(c)}))};
const unwrap=async pin=>{const o=JSON.parse(S.getItem('me_lock'));return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(o.i)},await pinKey(pin,un(o.s)),un(o.c)))};
const mode=w=>{const p=$('p');p.className=w?'w':'';p.type=w===2?'text':'password';p.inputMode=w?'text':'numeric';p.maxLength=w?400:8;w?p.removeAttribute('pattern'):p.setAttribute('pattern','[0-9]*');p.setAttribute('aria-label',w===2?'Setup link':w?'Password':'Code')};
const ask=(t,b)=>{$('t').textContent=t;$('b').textContent=b;$('f').hidden=false;$('p').value='';$('p').focus()};
const tries=()=>JSON.parse(S.getItem('me_tries')||'{"n":0,"at":0}'),miss=x=>S.setItem('me_tries',JSON.stringify({n:x.n+1,at:Date.now()}));
const wait=x=>{const w=x.n>=5?x.at+Math.min(36e5,3e4*2**(x.n-5))-Date.now():0;if(w>0)$('e').textContent='Too many tries. Wait '+Math.ceil(w/1000)+' seconds.';return w>0};
const enter=raw=>{KEY=D.decode(raw);seen=Date.now();$('lock').hidden=true;$('app').hidden=false;$('p').value='';$('e').textContent='';start()};
const lockNow=()=>{KEY='';window.G1.stop?.();clearInterval(timer);for(const i of['need','up','past','q'])$(i).replaceChildren();$('app').hidden=true;$('lock').hidden=false;codeForm()};
const codeForm=()=>{mode(0);ask('Enter your code.','Open');$('f').onsubmit=async e=>{e.preventDefault();const x=tries();if(wait(x))return;$('e').textContent='';let raw;try{raw=await unwrap($('p').value)}catch(_){miss(x);$('e').textContent='Wrong code.';$('p').value='';return}S.removeItem('me_tries');enter(raw)}};
const setup=k=>{mode(1);$('n').hidden=true;ask('Type your setup password.','Next');$('f').onsubmit=async e=>{e.preventDefault();const x=tries();if(wait(x))return;$('e').textContent='Checking…';let raw;
  try{const u=un(k.slice(2)),K=await crypto.subtle.deriveKey({name:'PBKDF2',salt:u.slice(0,16),iterations:1000000,hash:'SHA-256'},await crypto.subtle.importKey('raw',E.encode($('p').value.trim().toLowerCase().replace(/\s+/g,' ')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['decrypt']);raw=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(16,28)},K,u.slice(28)))}catch(_){miss(x);$('e').textContent='Wrong password.';$('p').value='';return}
  KEY=D.decode(raw);try{await accounts()}catch(x){KEY='';$('e').textContent=x.status?'That setup link is old.':'No signal. Try again.';return}KEY='';
  $('e').textContent='';mode(0);let first='';ask('Pick a code only you know. 4 to 8 numbers.','Next');
  $('f').onsubmit=async e=>{e.preventDefault();const v=$('p').value;$('e').textContent='';if(!/^\d{4,8}$/.test(v)){$('e').textContent='Use 4 to 8 numbers.';return}if(!first){first=v;ask('Type it one more time.','Save my code');return}if(v!==first){first='';ask('Those didn’t match. Pick your code again.','Next');return}await wrap(raw,v);S.setItem('me_from',k);S.removeItem('me_tries');enter(raw)}}};
const boot=()=>{
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1),home=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  if(!ios){const l=document.createElement('link');l.rel='manifest';l.href='manifest.webmanifest';document.head.append(l)}
  const h=location.hash.slice(1);
  if(h.startsWith('w.')&&!(S.getItem('me_lock')&&S.getItem('me_from')===h)){
    if(ios&&!home){$('t').textContent='Tap the Share button, then Add to Home Screen. Then open G1 Personal from your home screen.';$('n').textContent='Copy my setup link';$('n').hidden=false;$('n').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('e').textContent='Copied.'}catch(_){$('e').textContent='Hold your finger on the web address and tap Copy.'}};return}
    if(!ios)history.replaceState(null,'',location.pathname);setup(h);return}
  if(!S.getItem('me_lock')){$('t').textContent='This app is private.';$('n').hidden=false;$('n').onclick=()=>{$('n').hidden=true;mode(2);ask('Paste your setup link.','Next');$('f').onsubmit=e=>{e.preventDefault();const m=$('p').value.match(/#(w\.[\w-]{90,160})/);if(!m){$('e').textContent='That’s not a setup link.';return}$('e').textContent='';setup(m[1])}};return}
  codeForm()};
/* 5 minutes without a touch locks it. Sending counts as in use. */
for(const v of['pointerdown','keydown','scroll','input'])addEventListener(v,()=>{if(KEY&&Date.now()-seen<3e5)seen=Date.now()},{passive:true,capture:true});
const idle=()=>{if(!KEY)return;if(busy||window.G1.hold){seen=Date.now();return}if(Date.now()-seen>=3e5)lockNow()};setInterval(idle,5000);document.addEventListener('visibilitychange',()=>{idle();if(!document.hidden&&KEY){refresh();drain()}});
$('lk').onclick=()=>{if(busy)say('Still sending. It’ll lock when it’s done.');else lockNow()};
/* ---- waiting line on the phone: nothing is lost if the signal drops ---- */
let db_;const db=()=>db_||=new Promise((y,n)=>{const r=indexedDB.open('me',1);r.onupgradeneeded=()=>r.result.createObjectStore('q',{keyPath:'id'});r.onsuccess=()=>y(r.result);r.onerror=()=>{db_=null;n(r.error)}});
const tx=async(m,f)=>{const s=(await db()).transaction('q',m);const r=f(s.objectStore('q'));return new Promise((y,n)=>{s.oncomplete=()=>y(r.result);s.onerror=s.onabort=()=>n(s.error)})};
const say=(t,c)=>{$('msg').textContent=t;$('msg').className=c||''};
let files=[],on=JSON.parse(S.getItem('me_ch')||'null')||Object.fromEntries(CH.map(c=>[c[0],!!c[2]]));
const drawCh=()=>$('chs').replaceChildren(...CH.map(([k,n])=>{const b=el('button','',n);b.type='button';b.setAttribute('aria-pressed',!!on[k]);b.onclick=()=>{on[k]=!on[k];S.setItem('me_ch',JSON.stringify(on));drawCh()};return b}));
const drawPics=()=>$('pics').replaceChildren(...files.map((f,i)=>{const d=el('div'),v=el(f.type.startsWith('video')?'video':'img'),u=URL.createObjectURL(f);v.src=u+(f.type.startsWith('video')?'#t=0.5':'');v.muted=true;v.playsInline=true;v.onload=v.onloadeddata=()=>{if(v.tagName==='IMG')URL.revokeObjectURL(u)};const x=el('button','','✕');x.type='button';x.setAttribute('aria-label','Take this one out');x.onclick=()=>{files.splice(i,1);drawPics()};d.append(v,x);return d}));
$('file').onchange=e=>{for(const f of e.target.files){if(!/^(image|video)\//.test(f.type)){say('That one isn’t a picture or a video.','bad');continue}if(f.size>(f.type.startsWith('video')?5e8:25e6)){say('That one’s too big. Videos can be up to 500 MB, pictures up to 25 MB.','bad');continue}files.push(f)}e.target.value='';if(files.length&&/^Add a/.test($('msg').textContent))say('');drawPics()};
/* A video goes by itself. Up to 10 pictures go together. */
const jobs=(fs,w,ch)=>{const v=fs.filter(f=>f.type.startsWith('video')),p=fs.filter(f=>!f.type.startsWith('video')),o=v.map(f=>[f]);for(let i=0;i<p.length;i+=10)o.push(p.slice(i,i+10));if(!o.length)o.push([]);return o.map((f,i)=>({id:Date.now()+'-'+i,files:f,urls:[],words:w,ch}))};
$('send').onclick=async()=>{const w=$('words').value.trim(),ch=CH.map(c=>c[0]).filter(k=>on[k]);if(!files.length&&!w){say('Add a video or a picture, or write something.','bad');return}if(!ch.length){say('Pick at least one place for it to go.','bad');return}
  if(!files.length&&!ch.some(c=>c!=='youtube'&&c!=='instagram')){say('YouTube and Instagram need a picture or a video.','bad');return}
  $('send').disabled=true;try{for(const j of jobs(files,w,ch))await tx('readwrite',s=>s.put(j));files=[];$('words').value='';drawPics();drain()}catch(_){say('Your phone is out of room. Nothing was lost. Try one at a time.','bad')}$('send').disabled=false};
const up=(f,cb)=>new Promise((y,n)=>{const x=new XMLHttpRequest(),d=new FormData(),ext=(f.name.match(/\.\w{2,5}$/)||[f.type.startsWith('video')?'.mp4':'.jpg'])[0].toLowerCase(),name='app-'+Date.now()+ext;d.append('file',f,name);d.append('name',name);x.open('POST',API+'/medias/upload-file');x.setRequestHeader('Authorization','Bearer '+KEY);x.setRequestHeader('Version','2021-07-28');x.upload.onprogress=e=>cb(e.loaded/e.total);x.onload=()=>{let u;try{u=JSON.parse(x.responseText).url}catch(_){}if(x.status<300&&u)y({url:u,type:f.type});else{const e=Error('up');e.status=x.status;n(e)}};x.onerror=()=>n(Error('net'));x.send(d)});
const MARK=/^\[\[(app|ok|hold)\|([a-z,]*)(?:\|([^\]]*))?\]\]\n?/;
const make=async j=>{if(!Object.keys(acc).length)await accounts();
  if(!j.urls.length){/* only words: nothing to look over, so it goes out by itself in a few minutes */
    const ids=j.ch.filter(c=>c!=='youtube'&&c!=='instagram'&&acc[c]).map(c=>acc[c]);if(!ids.length)throw Error('none');
    return call('POST',SM+'/posts',{accountIds:ids,summary:j.words,media:[],status:'scheduled',scheduleDate:new Date(Date.now()+3e5).toISOString(),type:'post',userId:USER})}
  const a=acc.threads||Object.values(acc)[0];if(!a)throw Error('none');
  return call('POST',SM+'/posts',{accountIds:[a],summary:`[[app|${j.ch.join(',')}]]\n${j.words}`,media:j.urls,status:'draft',type:'post',userId:USER})};
const drain=async()=>{if(busy||!KEY)return;let l;try{l=await tx('readonly',s=>s.getAll())}catch(_){return}if(!l.length)return;busy=1;let lk;try{lk=await navigator.wakeLock?.request('screen')}catch(_){}
  const r=el('div','row'),b=el('b'),p=el('progress');p.max=1;r.append(b,p,el('small','','Keep the app open until it’s done.'));$('q').replaceChildren(r);let bad='',sent=0,words=0;
  for(const j of l){try{for(let i=j.urls.length;i<j.files.length;i++){b.textContent=`Sending ${sent+1} of ${l.length}`;p.value=0;j.urls.push(await up(j.files[i],v=>p.value=v));await tx('readwrite',s=>s.put(j))}
      b.textContent='Almost done…';await make(j);await tx('readwrite',s=>s.delete(j.id));sent++;if(!j.files.length)words=1}
    catch(x){bad=x.status===401?'GHL won’t let this phone in anymore. It needs a new setup link.':x.message==='none'?'None of those accounts are connected right now. It’s saved here.':'Didn’t go through. It’s saved here and will try again.';break}}
  try{await lk?.release()}catch(_){}busy=0;seen=Date.now();$('q').replaceChildren();
  if(bad){say(bad,'bad');const t=el('button','link','Try again now');t.onclick=()=>{say('');drain()};$('q').append(t)}else say(words&&sent===1?'Done. It goes out in about 5 minutes.':'Got it. You’re done.','ok');
  refresh();if(!bad&&KEY)setTimeout(drain,300)};
addEventListener('online',()=>drain());
/* ---- lists ---- */
const when=d=>new Date(d).toLocaleString('en-US',{timeZone:'America/Los_Angeles',weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const list=async(type,from,to)=>(await call('POST',SM+'/posts/list',{type,skip:'0',limit:'60',fromDate:from.toISOString(),toDate:to.toISOString(),includeUsers:'false'})).results.posts||[];
const strip=s=>(s||'').replace(MARK,'').trim()||'No words added';
const group=(ps,dt)=>{const m=new Map;for(const p of ps){const k=p.parentPostId||(p.media?.[0]?.url||p.summary)+'|'+dt(p),g=m.get(k)||m.set(k,{at:dt(p),text:p.youtubePostDetails?.title||strip(p.summary),ch:[],err:0}).get(k);if(NAME[p.platform]&&!g.ch.includes(p.platform))g.ch.push(p.platform);if(p.status==='failed')g.err=1}return[...m.values()]};
const row=(c,h,t,s)=>{const r=el('div','row '+c);r.append(el('b','',h),el('p','',t));if(s)r.append(el('small','',s));return r};
const chs=g=>g.ch.map(c=>CH.find(x=>x[0]===c)[1]).join(', ');
const change=async(p,m)=>{const x=p.summary.match(MARK),id=p._id||p.id;if(m==='no')return call('DELETE',SM+'/posts/'+id);return call('PUT',SM+'/posts/'+id,{accountIds:[p.accountId||acc.threads],summary:p.summary.replace(MARK,`[[ok|${x[2]}]]\n`),media:(p.media||[]).map(({url,type})=>({url,type})),status:'draft',type:'post',userId:USER})};
let turn=0;const refresh=async()=>{const me=++turn,now=Date.now(),D_=864e5;try{
    const[dr,sc,pu,fa]=await Promise.all([list('draft',new Date(now-14*D_),new Date(now+30*D_)),list('scheduled',new Date(now-D_),new Date(now+10*D_)),list('published',new Date(now-7*D_),new Date(now+D_)),list('failed',new Date(now-7*D_),new Date(now+D_))]);if(me!==turn||!KEY)return;
    const mine=dr.filter(p=>MARK.test(p.summary||'')),hold=mine.filter(p=>p.summary.startsWith('[[hold')),rest=mine.filter(p=>!p.summary.startsWith('[[hold'));
    $('need').replaceChildren(...(hold.length?[el('h2','','Needs you')]:[]),...hold.map(p=>{const r=row('hold',p.summary.match(MARK)[3]||'Take a look at this one',strip(p.summary)),d=el('div','two');for(const[t,m]of[['Post it anyway','ok'],['Don’t post it','no']]){const b=el('button','',t);b.onclick=async()=>{for(const z of d.children)z.disabled=true;try{await change(p,m);refresh()}catch(_){say('That didn’t save. Try again.','bad');for(const z of d.children)z.disabled=false}};d.append(b)}r.append(d);return r}));
    const g=group(sc,p=>p.scheduleDate).sort((a,b)=>a.at<b.at?-1:1);$('up').replaceChildren(...rest.map(p=>row('','Getting looked over',strip(p.summary),'Goes out by itself after that')),...g.slice(0,12).map(x=>row('',when(x.at),x.text,chs(x))),...(g.length>12?[el('p','empty','And '+(g.length-12)+' more.')]:[]));if(!rest.length&&!g.length)$('up').append(el('p','empty','Nothing lined up yet.'));
    const o=[...group(fa,p=>p.scheduleDate||p.publishedAt||p.createdAt),...group(pu,p=>p.publishedAt||p.scheduleDate)].sort((a,b)=>a.at<b.at?1:-1).slice(0,10);$('past').replaceChildren(...o.map(x=>row(x.err?'bad':'done',(x.err?'Didn’t post: ':'')+when(x.at),x.text,chs(x))));if(!o.length)$('past').append(el('p','empty','Nothing in the last 7 days.'))
  }catch(x){if(me===turn&&KEY)$('up').replaceChildren(el('p','empty',x.status===401?'This phone needs a new setup link.':'Couldn’t load this. Check your signal.'))}};
const start=()=>{window.G1.start?.(call,KEY);drawCh();drawPics();say('');accounts().catch(()=>{});refresh();drain();clearInterval(timer);timer=setInterval(()=>{if(!document.hidden)refresh()},9e4)};
addEventListener('load',boot)}

'use strict';{
/* Body, food, sleep, money. Everything is saved one day at a time as notes on one contact in the personal GHL.
   A change is written to the phone first (locked with the app's key), then sent. Nothing is lost if the signal drops. */
const $=i=>document.getElementById(i),LA='America/Los_Angeles',S=localStorage,E=new TextEncoder(),D=new TextDecoder();
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=()=>f(b);return b};
const ymd=d=>new Intl.DateTimeFormat('en-CA',{timeZone:LA}).format(d||new Date()),add=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const tm=i=>new Date(i).toLocaleTimeString('en-US',{timeZone:LA,hour:'numeric',minute:'2-digit'}),hr=d=>+new Intl.DateTimeFormat('en-US',{timeZone:LA,hour:'numeric',hourCycle:'h23'}).format(d),mn=d=>new Date(d).getUTCMinutes();
const dow=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'}),md=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const usd=(n,c)=>'$'+(+n).toLocaleString('en-US',{minimumFractionDigits:c||0,maximumFractionDigits:c||0}),id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5),r1=n=>Math.round(n*10)/10;
/* ---- saving ---- */
const TAG='G1P|';
const pack=o=>{const u=E.encode(JSON.stringify(o));let s='';for(const b of u)s+=String.fromCharCode(b);return TAG+o.date+'|'+btoa(s).replace(/\+/g,'-').replace(/\//g,'_')};
const open_=t=>{const m=String(t||'').match(/G1P\|([\w-]+)\|([\w-]+=*)/);if(!m)return null;try{return JSON.parse(D.decode(Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch(_){return null}};
const LISTS=['meals','extra','weights','naps','eat','talk','won'];
const apply=(doc,o)=>{const d=doc?{...doc}:{date:o.d};if(o.k)d[o.k]=o.v;else if(o.put){const l=(d[o.l]||[]).filter(x=>x.id!==o.put.id);d[o.l]=[...l,o.put].sort((a,b)=>String(a.at)<String(b.at)?-1:1)}else if(o.del){d[o.l]=(d[o.l]||[]).filter(x=>x.id!==o.del);d.gone=[...new Set([...(d.gone||[]),o.del])]}return d};
const merge=(a,b)=>{const d={...b,...a};for(const l of LISTS)if(a[l]||b[l]){const m=new Map([...(b[l]||[]),...(a[l]||[])].map(x=>[x.id,x]));d[l]=[...m.values()].sort((x,y)=>String(x.at)<String(y.at)?-1:1)}if(a.gone||b.gone){d.gone=[...new Set([...(a.gone||[]),...(b.gone||[])])];for(const l of LISTS)if(d[l])d[l]=d[l].filter(x=>!d.gone.includes(x.id))}return d};
let CALL=null,CID='',BASE={},DAYS={},OUT=[],BK=null,sending=0,again=0,epoch=0,loaded=0,state='';
const seal=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},BK,E.encode(JSON.stringify(o))));return new Blob([iv,c])};
const unseal=async b=>{const u=new Uint8Array(await b.arrayBuffer());return JSON.parse(D.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},BK,u.slice(12))))};
let idb;const db=()=>idb||=new Promise((y,n)=>{const r=indexedDB.open('me-days',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>y(r.result);r.onerror=()=>{idb=null;n(r.error)}});
const kv=async(k,v)=>{const t=(await db()).transaction('k',v===undefined?'readonly':'readwrite'),s=t.objectStore('k'),r=v===undefined?s.get(k):s.put(v,k);return new Promise((y,n)=>{t.oncomplete=()=>y(r.result);t.onerror=t.onabort=()=>n(t.error)})};
let chain=Promise.resolve();const keepOut=()=>chain=chain.catch(()=>{}).then(async()=>{if(BK)await kv('out',await seal(OUT))}),keepDays=()=>chain=chain.catch(()=>{}).then(async()=>{if(BK)await kv('days',await seal(BASE))});
const build=()=>{DAYS={...BASE};for(const o of OUT)DAYS[o.d]=apply(DAYS[o.d],o)};
const status=(t,bad)=>{state=t;const s=$('sync');s.textContent=t;s.className=bad?'bad':''};
const save=async o=>{o.q=id();OUT.push(o);build();draw();try{await keepOut()}catch(_){status('This phone is out of room, so that isn’t saved yet. Keep the app open.',1)}send()};
const notes=async()=>(await CALL('GET','/contacts/'+CID+'/notes')).notes||[];
const read=ns=>{const by={};for(const n of ns){const o=open_(n.body||n.bodyText);if(o)(by[o.date]=by[o.date]||[]).push({id:n.id||n._id,o})}for(const k in by)by[k].sort((a,b)=>a.id<b.id?-1:1);return by};
const why=x=>x.status===401||x.status===403?'This phone can’t save right now. It needs a new setup link.':OUT.length?'No signal. Saved on this phone, and it’ll send by itself.':'No signal. Showing what’s on this phone.';
const send=async()=>{if(!CALL||!CID)return;if(sending){again=1;return}if(!OUT.length)return;sending=1;const me=epoch;status('Saving…');
  try{while(OUT.length&&me===epoch){const day=OUT[0].d,ops=OUT.filter(o=>o.d===day),have=(read(await notes()))[day]||[];
      let doc=have.length?have.map(h=>h.o).reduce((a,b)=>merge(a,b)):null;for(const o of ops)doc=apply(doc,o);doc.date=day;
      if(me!==epoch)return;
      if(have.length)await CALL('PUT','/contacts/'+CID+'/notes/'+have[0].id,{body:pack(doc)});else await CALL('POST','/contacts/'+CID+'/notes',{body:pack(doc)});
      for(const h of have.slice(1))await CALL('DELETE','/contacts/'+CID+'/notes/'+h.id).catch(()=>{});
      if(me!==epoch)return;const gone=new Set(ops.map(o=>o.q));OUT=OUT.filter(o=>!gone.has(o.q));BASE[day]=doc;build();await Promise.all([keepOut(),keepDays()]).catch(()=>{})}
    status('Saved')}
  catch(x){status(why(x),1)}finally{sending=0;if(again){again=0;send()}}};
const load=async()=>{if(!CALL||!CID||sending)return;const me=epoch;try{const by=read(await notes());if(me!==epoch||sending)return;BASE={};for(const d in by)BASE[d]=by[d].map(h=>h.o).reduce((a,b)=>merge(a,b));loaded=1;build();draw();keepDays().catch(()=>{});if(OUT.length)send();else status('Saved')}catch(x){if(me===epoch)status(why(x),1)}};
/* ---- body ---- */
const MOVES=[['plank','Plank','1:20 hold','2026-10-01'],['pushups','Slow push-ups','1:20, quality over count','2026-10-01'],['wallsit','Wall sit','1:20, back flat','2026-10-01'],['jumprope','Jump rope','3 rounds: 1 min on, 1 min off','2026-11-23'],['pushsets','Push-ups','3 sets of 10, 45 seconds each','2026-11-24'],['slowpush','2-minute push-up','1 rep: 1 min down, 1 min up','2026-11-27'],['vsit','V-sit','3 sets of 20 seconds','2026-11-28']];
const due=d=>MOVES.filter(m=>m[3]<=d),did=d=>due(d).filter(m=>DAYS[d]?.[m[0]]).length,full=d=>did(d)===due(d).length;
const mark=(k,v)=>save({d:ymd(),k,v});
const stat=(k,v,s,c)=>{const b=el('div','st');b.append(el('small','',k),el('b',c||'',v),el('small','',s||''));return b};
const bar=(n,of,c)=>{const b=el('div','bar'),i=el('i',c||'');i.style.width=Math.min(100,of?n/of*100:0)+'%';b.append(i);return b};
const row=(l,r,...x)=>{const d=el('div','ln'),a=el('div');a.append(el('span','',l));if(r)a.append(el('small','',r));d.append(a,...x);return d};
const sure=(t,f)=>btn('mini',t,b=>{if(b.dataset.s)return f();b.dataset.s=1;b.textContent='Sure?';setTimeout(()=>{if(b.isConnected){delete b.dataset.s;b.textContent=t}},3000)});
const dots=(ds,f)=>{const w=el('div','wk');for(const d of ds){const[c,t]=f(d),x=el('div');x.append(el('i',c,t),el('small','',d===ymd()?'Today':dow(d)));w.append(x)}return w};
const line=(pts)=>{const NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 320 90');s.setAttribute('role','img');s.setAttribute('aria-label','Weight over time');const v=pts.map(p=>p.lb),lo=Math.min(...v)-1,hi=Math.max(...v)+1,t0=+new Date(pts[0].at),t1=+new Date(pts.at(-1).at),X=p=>12+(t1>t0?(new Date(p.at)-t0)/(t1-t0):.5)*296,Y=p=>78-(p.lb-lo)/(hi-lo)*62;
  const l=document.createElementNS(NS,'polyline');l.setAttribute('points',pts.map(p=>X(p)+','+Y(p)).join(' '));l.setAttribute('fill','none');l.setAttribute('stroke','#38d6ff');l.setAttribute('stroke-width','3');l.setAttribute('stroke-linejoin','round');s.append(l);for(const p of pts){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',X(p));c.setAttribute('cy',Y(p));c.setAttribute('r','4');c.setAttribute('fill','#ffb547');s.append(c)}return s};
const weights=()=>Object.values(DAYS).flatMap(d=>d.weights||[]).sort((a,b)=>a.at<b.at?-1:1);
const body=()=>{const t=ymd(),c=DAYS[t]||{},n=did(t),N=due(t).length;let k=full(t)?t:add(t,-1),st=0;while(DAYS[k]&&full(k)){st++;k=add(k,-1)}
  $('b-top').replaceChildren(stat('Today',n+' of '+N,n===N?'All done. Locked in.':N-n+' to go',n===N?'ok':''),stat('Streak',st+(st===1?' day':' days'),'every move done'));
  $('b-moves').replaceChildren(...due(t).map(([k,nm,how])=>{const on=c[k],b=btn('do'+(on?' on':''),on?'✓':'Done',()=>mark(k,on?null:new Date().toISOString()));b.setAttribute('aria-label',(on?'Undo ':'Mark done: ')+nm);const x=[];
    if(k==='pushups'){const i=el('input','num');i.type='number';i.inputMode='numeric';i.placeholder='reps';i.id='reps';i.setAttribute('aria-label','How many slow push-ups');i.value=c.pushupReps||'';i.onchange=()=>mark('pushupReps',i.value?Math.max(0,Math.min(500,Math.round(+i.value))):null);x.push(i)}
    return row(nm,on?'Done at '+tm(on):how,...x,b)}));
  $('b-extra').replaceChildren(...(c.extra||[]).map(w=>row(w.what,tm(w.at),sure('Remove',()=>save({d:t,l:'extra',del:w.id})))));
  $('b-week').replaceChildren(dots([6,5,4,3,2,1,0].map(i=>add(t,-i)),d=>{const g=did(d);return[g===due(d).length?'ok':g?'part':'',g===due(d).length?'✓':g?String(g):'']}));
  const w=weights(),L=w.at(-1),F=w[0];$('w-top').hidden=!L;if(L){const wk=w.filter(x=>new Date(L.at)-new Date(x.at)<=6048e5),g=r1(L.lb-F.lb);$('w-top').replaceChildren(stat('Latest',r1(L.lb)+' lb',md(ymd(new Date(L.at)))+', '+tm(L.at)),stat('Since the start',(g>0?'+':'')+g+' lb','from '+r1(F.lb)+' on '+md(ymd(new Date(F.at))),g<0?'ok':''),stat('7-day average',r1(wk.reduce((a,x)=>a+x.lb,0)/wk.length)+' lb',wk.length+(wk.length===1?' weigh-in':' weigh-ins')))}
  $('w-line').replaceChildren(...(w.length>1?[line(w)]:[]));$('w-list').replaceChildren(...w.slice(-5).reverse().map(x=>row(r1(x.lb)+' lb',md(ymd(new Date(x.at)))+', '+tm(x.at),sure('Remove',()=>save({d:ymd(new Date(x.at)),l:'weights',del:x.id})))))};
$('w-form').onsubmit=e=>{e.preventDefault();const v=+$('w-in').value;if(!(v>=80&&v<=400)){$('w-msg').textContent='Type your weight in pounds, like 158.4.';return}$('w-msg').textContent='';$('w-in').value='';const at=new Date().toISOString();save({d:ymd(),l:'weights',put:{id:id(),at,lb:r1(v)}})};
$('x-form').onsubmit=e=>{e.preventDefault();const v=$('x-in').value.trim().slice(0,120);if(!v)return;$('x-in').value='';save({d:ymd(),l:'extra',put:{id:id(),at:new Date().toISOString(),what:v}})};
/* ---- timers: they talk, beep, and check the move off when you finish it ---- */
const reps=(n,a,s,rest,k)=>Array.from({length:n},(_,i)=>[[a+' '+(i+1)+' of '+n,s,i===n-1?k:0],...(i<n-1?[['Rest',rest]]:[])]).flat();
const T={all:['Plank, push-ups, wall sit, jump rope',[['Plank',80,'plank'],['Rest',80],['Slow push-ups',80,'pushups'],['Rest',80],['Wall sit',80,'wallsit'],['Rest',180],...reps(3,'Jump rope',60,60,'jumprope')]],sets:['Push-ups, 3 sets of 10',reps(3,'Push-ups, set',45,60,'pushsets')],slow:['2-minute push-up',[['Go down slow',60],['Push up slow',60,'slowpush']]],v:['V-sit, 3 sets',reps(3,'V-sit',20,30,'vsit')]};
let R=null,ac;const beep=(f,l=.15)=>{try{ac||=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.35,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+l);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+l)}catch(_){}};
const talk=t=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';speechSynthesis.speak(u)}catch(_){}};
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const stopT=()=>{if(!R)return;clearInterval(R.t);R.lk?.release?.().catch?.(()=>{});R=null;window.G1.hold=0;$('run').hidden=true;try{speechSynthesis.cancel()}catch(_){}};
const step=i=>{const s=R.s[i];if(!s){talk('Done. Good work.');beep(880,.6);const q=R.n;stopT();$('b-msg').textContent=q+': finished.';return}R.i=i;R.end=Date.now()+s[1]*1e3;R.last=-1;R.half=0;beep(i?660:520,.3);talk(s[0]==='Rest'?'Rest. Next, '+R.s[i+1][0]:s[0]);$('r-now').textContent=s[0];$('run').className=s[0]==='Rest'||s[0]==='Get ready'?'rest':'';$('r-next').textContent=R.s[i+1]?'Next: '+R.s[i+1][0]:'Last one'};
const tick=()=>{if(!R||R.p)return;let left=Math.ceil((R.end-Date.now())/1e3);
  if(left<=0){let over=Date.now()-R.end;const s=R.s[R.i];if(s[2])mark(s[2],new Date().toISOString());let i=R.i+1;while(R.s[i]&&over>=R.s[i][1]*1e3){over-=R.s[i][1]*1e3;if(R.s[i][2])mark(R.s[i][2],new Date().toISOString());i++}step(i);if(R&&over>500)R.end-=over;return}
  $('r-time').textContent=mmss(left);const s=R.s[R.i];$('r-bar').style.width=(1-left/s[1])*100+'%';if(left!==R.last){R.last=left;if(left<=3)beep(440);if(!R.half&&s[1]>=60&&left===Math.floor(s[1]/2)&&s[0]!=='Rest'){R.half=1;talk('Halfway')}}};
const go=async k=>{stopT();const[n,s]=T[k];R={n,s:[['Get ready',5],...s],i:0,p:0};window.G1.hold=1;$('run').hidden=false;$('r-name').textContent=n;$('r-pause').textContent='Pause';step(0);tick();R.t=setInterval(tick,200);try{const l=await navigator.wakeLock?.request('screen');if(R)R.lk=l;else l?.release()}catch(_){}};
$('b-timers').append(...Object.entries(T).map(([k,[n,s]])=>{const m=Math.round(s.reduce((a,x)=>a+x[1],0)/60);return row(n,'About '+m+(m===1?' minute':' minutes'),btn('do','Start',()=>go(k)))}));
$('r-stop').onclick=stopT;$('r-skip').onclick=()=>{if(R)step(R.i+1)};$('r-pause').onclick=()=>{if(!R)return;if(R.p){R.end=Date.now()+R.p;R.p=0;$('r-pause').textContent='Pause'}else{R.p=Math.max(1,R.end-Date.now());$('r-pause').textContent='Keep going';try{speechSynthesis.cancel()}catch(_){}}};
/* ---- food ---- */
const set=()=>DAYS.settings||{},past=()=>{const m=new Map;for(const d of Object.values(DAYS))for(const x of d.meals||[]){const k=x.what.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim(),g=m.get(k)||{n:0,x};g.n++;if(x.at>=g.x.at)g.x=x;m.set(k,g)}return[...m.values()].sort((a,b)=>b.n-a.n||(a.x.at<b.x.at?1:-1))};
let ed=null;const F4=[['cal','Calories'],['protein','Protein'],['carbs','Carbs'],['fat','Fat']];
const fill=(x,note)=>{ed=x;$('f-edit').hidden=false;$('f-what').value=x.what;for(const[k]of F4)$('f-'+k).value=x[k]??'';$('f-note').textContent=note||'';$('f-save').textContent=x.old?'Save changes':'Log it'};
const closeF=()=>{ed=null;$('f-edit').hidden=true;$('f-in').value='';sug()};
const sug=()=>{const q=$('f-in').value.toLowerCase().trim(),p=past(),l=(q?p.filter(g=>q.split(/\s+/).every(w=>g.x.what.toLowerCase().includes(w))):p).slice(0,q?4:6);$('f-sug').replaceChildren(...l.map(g=>btn('',(g.x.what.length>44?g.x.what.slice(0,42)+'…':g.x.what)+' · '+Math.round(g.x.cal),()=>fill({...g.x,id:id(),at:null,old:null},'Same numbers as last time.'))))};
const food=()=>{const t=ymd(),m=DAYS[t]?.meals||[],s=set(),sum=k=>Math.round(m.reduce((a,x)=>a+(+x[k]||0),0)),cT=+s.calories||0,pT=+s.protein||0,fT=+s.fat||(cT?Math.round(cT*.25/9):0),gT=+s.carbs||(cT?Math.max(0,Math.round((cT-pT*4-fT*9)/4)):0);
  $('f-top').replaceChildren(...[['cal','Calories',cT,''],['protein','Protein',pT,' g'],['carbs','Carbs',gT,' g'],['fat','Fat',fT,' g']].map(([k,n,of,u])=>{const v=sum(k),b=stat(n,v.toLocaleString('en-US')+u,of?(v<=of?(of-v).toLocaleString('en-US')+u+' left of '+of.toLocaleString('en-US'):(v-of).toLocaleString('en-US')+u+' over '+of.toLocaleString('en-US')):'',k==='cal'&&of&&v>of?'bad':k==='protein'&&of&&v>=of?'ok':'');b.append(bar(v,of,k==='protein'?'g':''));return b}));
  $('f-list').replaceChildren(...m.map(x=>row(x.what,(x.at?tm(x.at)+' · ':'')+Math.round(x.cal)+' cal, '+Math.round(x.protein)+' g protein',btn('mini','Edit',()=>{fill({...x,old:1},'');$('f-edit').scrollIntoView({block:'center'})}),sure('Remove',()=>save({d:t,l:'meals',del:x.id})))),...(m.length?[]:[el('p','empty','Nothing logged yet today.')]));if(!ed)sug()};
$('f-in').oninput=sug;
$('f-form').onsubmit=e=>{e.preventDefault();const v=$('f-in').value.trim().slice(0,200);if(!v)return;const r=window.readFood(v);fill({id:id(),what:v,cal:r.got.length?r.cal:'',protein:r.got.length?r.protein:'',carbs:r.got.length?r.carbs:'',fat:r.got.length?r.fat:''},r.got.length?'Counted: '+r.got.join(', ')+'.'+(r.miss.length?' I don’t know “'+r.miss.join('”, “')+'”, so add those numbers in.':' Fix anything that’s off.'):'I don’t know that one. Put in the numbers from the label.');$('f-in').blur()};
$('f-edit').onsubmit=e=>{e.preventDefault();if(!ed)return;const n=k=>{const v=$('f-'+k).value;return v===''?null:Math.max(0,Math.min(20000,Math.round(+v)))},w=$('f-what').value.trim();if(!w||n('cal')==null){$('f-note').textContent='It needs a name and calories.';return}const at=ed.old&&ed.at?ed.at:new Date().toISOString();save({d:ed.old?ymd(new Date(at)):ymd(),l:'meals',put:{id:ed.id,at,what:w.slice(0,200),cal:n('cal'),protein:n('protein')||0,carbs:n('carbs')||0,fat:n('fat')||0}});closeF()};
$('f-x').onclick=closeF;
/* ---- sleep: a night belongs to the evening you went to bed ---- */
const night=()=>hr(new Date())<15?add(ymd(),-1):ymd(),mins=d=>d?.bed&&d?.wake?(new Date(d.wake)-new Date(d.bed))/6e4:0,hm=m=>Math.floor(m/60)+'h '+String(Math.round(m%60)).padStart(2,'0')+'m',early=d=>{if(!d?.bed)return false;const h=hr(new Date(d.bed));return h>=15&&(h<22||(h===22&&mn(d.bed)<=30))};
const sleep=()=>{const t=ymd(),l=add(t,-1),L=DAYS[l],m=mins(L),ds=[1,2,3,4,5,6,7].map(i=>mins(DAYS[add(t,-i)])).filter(Boolean),N=DAYS[night()]||{};let k=early(DAYS[t])?t:l,st=0;while(early(DAYS[k])){st++;k=add(k,-1)}
  $('s-top').replaceChildren(stat('Last night',m?hm(m):'–',m?tm(L.bed)+' to '+tm(L.wake):'not logged',m>=420?'ok':m?'warn':''),stat('7-night average',ds.length?hm(ds.reduce((a,b)=>a+b,0)/ds.length):'–',ds.length?ds.length+(ds.length===1?' night':' nights')+' logged':'goal is 7 to 8 hours'),stat('In bed by 10:30',st+(st===1?' night':' nights'),'in a row'));
  $('s-act').replaceChildren(row('Going to bed',N.bed?tm(N.bed):'Goal: asleep by 10',btn('do'+(N.bed?' on':''),N.bed?'✓':'Now',()=>save({d:night(),k:'bed',v:N.bed?null:new Date().toISOString()}))),row('Woke up',N.wake?tm(N.wake):'',btn('do'+(N.wake?' on':''),N.wake?'✓':'Now',()=>save({d:night(),k:'wake',v:N.wake?null:new Date().toISOString()}))),row('Power nap',(DAYS[t]?.naps||[]).map(x=>x.min+' min at '+tm(x.at)).join(', ')||'10 to 20 minutes',...[10,15,20].map(n=>btn('mini',n+'',()=>save({d:t,l:'naps',put:{id:id(),at:new Date().toISOString(),min:n}})))));
  const hhmm=i=>i?new Intl.DateTimeFormat('en-GB',{timeZone:LA,hour:'2-digit',minute:'2-digit'}).format(new Date(i)):'';for(const[i,v]of[['s-bed',L?.bed],['s-wake',L?.wake]])if(document.activeElement!==$(i)&&!$(i).dataset.t)$(i).value=hhmm(v);
  $('s-week').replaceChildren(dots([7,6,5,4,3,2,1].map(i=>add(t,-i)),d=>{const x=mins(DAYS[d]);return[x>=420&&early(DAYS[d])?'ok':x?'part':'',x?(x/60).toFixed(1):'']}))};
const iso=(d,v)=>{for(const o of['-08:00','-07:00']){const x=new Date(d+'T'+v+':00'+o);if(hr(x)===+v.slice(0,2)&&ymd(x)===d)return x.toISOString()}return null};
for(const i of['s-bed','s-wake'])$(i).oninput=()=>$(i).dataset.t=1;
$('s-form').onsubmit=e=>{e.preventDefault();const l=add(ymd(),-1),b=$('s-bed').value,w=$('s-wake').value;delete $('s-bed').dataset.t;delete $('s-wake').dataset.t;const B=b?iso(+b.slice(0,2)<12?add(l,1):l,b):null,K=w?iso(add(l,1),w):null;if(B&&K&&K<=B){$('s-msg').textContent='That wake time is before the bed time.';return}$('s-msg').textContent='Saved.';if(B)save({d:l,k:'bed',v:B});if(K)save({d:l,k:'wake',v:K})};
/* ---- money: eating out, his own money only ---- */
const money=()=>{const s=set(),goal=+s.eatGoal||300,lim=+s.eatLimit||400,t=ymd(),mo=t.slice(0,7),c=DAYS.money,C=c&&c.month===mo?c:null,cAt=C?.asOf?ymd(new Date(C.asOf)):'';
  const mine=Object.values(DAYS).filter(d=>/^\d{4}/.test(d.date)&&d.date.startsWith(mo)).flatMap(d=>(d.eat||[]).map(x=>({...x,d:d.date}))).sort((a,b)=>a.at<b.at?1:-1),newer=mine.filter(x=>!C||x.at>C.asOf);
  const sp=(C?+C.eatOut||0:0)+newer.reduce((a,x)=>a+x.amt,0),dim=new Date(Date.UTC(+t.slice(0,4),+t.slice(5,7),0)).getUTCDate(),left=dim-+t.slice(8)+1,g=goal-sp;
  const top=stat('Eating out this month',usd(sp),sp>lim?usd(sp-lim)+' over your '+usd(lim)+' limit':g>=0?usd(g)+' left of your '+usd(goal)+' goal':usd(-g)+' over your '+usd(goal)+' goal',sp>lim?'bad':g<0?'warn':'ok');top.append(bar(sp,lim,'g'));
  const lm=c&&(C?C.lastMonthEatOut:c.month===add(mo+'-01',-1).slice(0,7)?c.eatOut:null);
  $('m-top').replaceChildren(top,stat('To stay on goal',g>0?usd(g/left)+' a day':'$0',left+(left===1?' day':' days')+' left this month'),...(lm!=null?[stat('Last month',usd(lm),lm<=goal?usd(goal-lm)+' under your goal':usd(lm-goal)+' over your goal',lm<=goal?'ok':'warn')]:[]));
  $('m-list').replaceChildren(...newer.map(x=>row(x.what,md(x.d),el('b','amt',usd(x.amt,2)),sure('Remove',()=>save({d:x.d,l:'eat',del:x.id})))),...(C?.recent||[]).slice(0,8).map(x=>row(x.vendor,md(x.date)+' · card',el('b','amt',usd(x.amount,2)))));if(!$('m-list').children.length)$('m-list').append(el('p','empty','No eating out yet this month.'));
  $('m-note').textContent=C?'Card numbers are from '+md(cAt)+'. Add what you’ve spent since then.':'Add it when you eat out.'};
$('m-form').onsubmit=e=>{e.preventDefault();const a=+$('m-amt').value,w=$('m-what').value.trim().slice(0,80)||'Eating out';if(!(a>0&&a<5000)){$('m-msg').textContent='Type how much you spent, like 12.50.';return}$('m-msg').textContent='';$('m-amt').value=$('m-what').value='';save({d:ymd(),l:'eat',put:{id:id(),at:new Date().toISOString(),what:w,amt:Math.round(a*100)/100}})};
/* ---- tabs ---- */
/* ---- what the coaches wrote (they work on the old page; it's carried over a few times a day) ---- */
const coach=()=>{const c=DAYS.coach||{},t=ymd(),f=Object.values(c.food||{}).filter(x=>x?.text&&x.date===t).sort((a,b)=>a.at<b.at?1:-1),h=hr(new Date()),pick=c.food?.[h<10?'morning':h<17?'midday':'night'],n=pick?.date===t?pick:f[0];
  $('f-coach').replaceChildren(...(n?[el('small','','From your Nutrition Coach'),el('p','',n.text)]:[]));$('f-coach').hidden=!n};
/* ---- talk it out live: instructions he copies into ChatGPT or Claude, so it runs on a plan he already has ---- */
const live=(at,name,ask)=>{if(at.contains(document.activeElement)||at.dataset.o)return;const b=el('div','row live'),x=el('textarea');x.readOnly=true;x.rows=5;x.value=ask();x.setAttribute('aria-label','Instructions for your '+name);const m=el('p','note','Copy these, paste them in, send, then tap the voice button.'),
    c=btn('big','Copy the instructions',async()=>{x.value=ask();try{await navigator.clipboard.writeText(x.value);c.textContent='Copied';setTimeout(()=>c.textContent='Copy the instructions',2500)}catch(_){x.focus();x.select();m.textContent='Hold your finger on the words above and tap Copy.'}}),t=el('div','two');
  for(const[n,u]of[['Open ChatGPT','https://chatgpt.com/'],['Open Claude','https://claude.ai/new']]){const a=el('a','',n);a.href=u;a.target='_blank';a.rel='noopener noreferrer';t.append(a)}
  b.append(x,c,t,m);b.hidden=true;const o=btn('do wide','Talk it out live: '+name,()=>{b.hidden=!b.hidden;if(b.hidden)delete at.dataset.o;else{at.dataset.o=1;x.value=ask()}});at.replaceChildren(o,b)};
const VOICE=' Let’s do this by voice: keep every turn to one or two short sentences, ask me one thing at a time, wait for my answer, and be straight with me. Start by asking me how today went.';
const tot=k=>Math.round((DAYS[ymd()]?.meals||[]).reduce((a,x)=>a+(+x[k]||0),0));
const ASK={body:['Fitness coach',()=>{const t=ymd();return'Be my fitness coach. My daily routine is: '+due(t).map(m=>m[1]+' ('+m[2]+')').join('; ')+'. Today I’ve done '+(due(t).filter(m=>DAYS[t]?.[m[0]]).map(m=>m[1]).join(', ')||'nothing yet')+'. Help me finish, fix my form, and stay safe.'+VOICE}],
  food:['Nutrition coach',()=>'Be my nutrition coach. My daily goal is '+(set().calories||1900)+' calories and '+(set().protein||150)+' grams of protein. Today I ate: '+((DAYS[ymd()]?.meals||[]).map(x=>x.what+' ('+Math.round(x.cal)+' cal)').join('; ')||'nothing logged yet')+'. That’s '+tot('cal')+' calories and '+tot('protein')+' grams of protein. I work outside and I’m busy, so keep the food simple.'+VOICE],
  sleep:['Sleep coach',()=>{const L=DAYS[add(ymd(),-1)],m=mins(L);return'Be my sleep coach. My goal is asleep by 10 PM and 7 to 8 hours. Last night: '+(m?hm(m)+', '+tm(L.bed)+' to '+tm(L.wake):'I didn’t log it')+'. Help me wind down and get to bed on time.'+VOICE}],
  money:['Money coach',()=>'Be my personal money coach. My goal is to keep eating out under '+usd(set().eatGoal||300)+' a month. '+[...$('m-top').children].map(b=>[...b.children].filter(x=>!x.classList.contains('bar')).map(x=>x.textContent).join(': ')).join('. ')+'. Help me spend less eating out without making life boring.'+VOICE]};
for(const k in ASK){const d=el('div','talkbox');d.id='l-'+k;$('v-'+k).append(d)}
const TALK=window.makeTalk({live,$,el,btn,row,stat,dots,save,id,ymd,add,sure,tm,days:()=>DAYS});
const GOALS=window.makeGoals({$,el,btn,row,sure,save,id,ymd,add,tm,days:()=>DAYS});
const V={goals:GOALS.draw,body,food:()=>{food();coach()},sleep,money,talk:TALK.draw},NAMES={goals:'Goals',body:'Body',food:'Food',sleep:'Sleep',money:'Money',talk:'Talk',post:'Post'};let tab='goals';
const draw=()=>{if(V[tab]&&CALL){const a=document.activeElement;if(tab==='body'&&a?.id==='reps')return;V[tab]();if(ASK[tab])live($('l-'+tab),...ASK[tab])}};
const show=t=>{if(t!=='talk')TALK.stop();tab=NAMES[t]?t:'goals';S.setItem('me_tab',tab);for(const b of $('nav').children)b.setAttribute('aria-current',b.dataset.t===tab?'page':'false');for(const k in NAMES)$('v-'+k).hidden=k!==tab;$('head').textContent=NAMES[tab];$('sync').hidden=tab==='post';scrollTo(0,0);draw()};
for(const b of $('nav').children)b.onclick=()=>show(b.dataset.t);
let day=ymd(),poll=0;const turnDay=()=>{if(day!==ymd()){day=ymd();draw()}};
window.G1.start=async(call,key)=>{const me=++epoch;CALL=call;CID=window.G1.data;OUT=[];BASE={};DAYS={};loaded=0;status('');show('goals');GOALS.start(key).catch(()=>{});
  try{BK=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',E.encode('days|'+key)),'AES-GCM',false,['encrypt','decrypt']);const[d,o]=await Promise.all([kv('days'),kv('out')]);if(me!==epoch)return;if(d)BASE=await unseal(d).catch(()=>({}));if(o)OUT=[...await unseal(o).catch(()=>[]),...OUT];if(me!==epoch)return;build();draw()}catch(_){}
  load();clearInterval(poll);poll=setInterval(()=>{turnDay();if(!document.hidden)load()},12e4)};
window.G1.stop=()=>{epoch++;GOALS.clear();stopT();TALK.stop();clearInterval(poll);CALL=null;BK=null;BASE={};DAYS={};OUT=[];closeF();for(const i of['b-top','b-moves','b-extra','b-week','w-top','w-line','w-list','f-top','f-list','f-sug','f-coach','s-top','s-act','s-week','m-top','m-list',...Object.keys(ASK).map(k=>'l-'+k),'t-live','t-live2','t-top','t-lang','t-now','t-min','t-dare','t-picks','t-log','t-week'])$(i).replaceChildren(),delete $(i).dataset.o;for(const i of['b-msg','w-msg','s-msg','m-msg','m-note','sync'])$(i).textContent=''};
addEventListener('online',()=>{if(CALL)load()});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CALL){turnDay();load()}})}

'use strict';
/* Goals: am I on track today, plus the money board. board.bin is locked with the app's key, so the public files never show
   a number. It holds the goals, prices and the board. It opens only after the app is unlocked and is wiped when it locks.
   Money he logs is saved like everything else: day.won = [{id, at, what, amt}]. Work days are Monday to Saturday. */
window.makeGoals=({$,el,btn,row,sure,save,id,ymd,add,tm,days})=>{let K=null,F=null,T=null,busy=0,turn=0,M='';const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const usd=(n,c)=>'$'+(+n).toLocaleString('en-US',{minimumFractionDigits:c&&n%1?2:0,maximumFractionDigits:c&&n%1?2:0}),sun=d=>new Date(d+'T12:00:00Z').getUTCDay()===0;
const work=(a,b)=>{let n=0;for(let d=a;d<=b;d=add(d,1))if(!sun(d))n++;return n};
const sum=(a,b)=>{let s=0;const D=days();for(const d in D)if(/^\d{4}-/.test(d)&&d>=a&&d<=b)for(const x of D[d].won||[])s+=+x.amt||0;return s};
/* the year split into months. A goal with its own month amount uses it every month; otherwise each month gets its share of the work days */
const months=g=>{const all=work(g.from,g.to),o=[];for(let a=g.from;a<=g.to;){const k=a.slice(0,7),l=ymd(new Date(+k.slice(0,4),+k.slice(5),0,12)),z=l>g.to?g.to:l,n=work(a,z),amt=g.month||g.amt*n/all;o.push({k,a,z,amt,per:n?amt/n:0,name:MN[+k.slice(5)-1]});a=add(z,1)}return o};
/* everything the screen needs for one goal today. What he missed, or got ahead by, carries into the next month */
const plan=(g,ms,t)=>{const need=(a,z)=>{let s=0;for(const m of ms){const x=a>m.a?a:m.a,y=z<m.z?z:m.z;if(x<=y)s+=m.per*work(x,y)}return s},wd=(new Date(t+'T12:00:00Z').getUTCDay()+6)%7,mon=add(t,-wd),now=sum(t,t),per=need(t,t),short=need(g.from,t)-sum(g.from,t);
  return{per,now,short,before:short-(per-now),week:sum(mon<g.from?g.from:mon,t),weekGoal:need(mon,add(mon,6)),year:sum(g.from,g.to)}};
/* the exact mix for an amount, biggest price p[0] first: the fewest jobs, then the smallest total that still covers it. keep = at least one job at p[0] */
const mix=(s,p,keep)=>{const n=Math.ceil(s/p[0]);let best=null;const go=(i,left,tot,c)=>{if(tot+left*p[0]<s)return;if(i===p.length){if(keep&&!left)return;const t=tot+left*p[0];if(!best||t<best.t)best={t,n,c:[left,...c]};return}for(let k=0;k<=left&&tot+k*p[i]+(left-k)*p[0]>=s;k++)go(i+1,left-k,tot+k*p[i],[...c,k])};go(1,n,0,[]);return best};
const st=(k,v,s,p)=>{const b=el('div','st');b.append(el('small','',k),el('b','',v),el('small','',s));const r=el('div','bar'),i=el('i');i.style.width=Math.min(100,Math.max(0,p*100))+'%';r.append(i);b.append(r);return b};
const ways=s=>{const w=el('div','ways'),P=T.prices;for(const[k,p,keep]of[['Big one',P,1],['No big one',P.slice(1),1],['Small jobs',P.slice(2),0]]){const m=mix(s,p,keep),b=el('div');if(!m)continue;b.append(el('small','',k));m.c.forEach((q,i)=>{if(!q)return;if(b.children.length>1)b.append(el('i','','+'));b.append(el('strong','',q),el('span','','at '+usd(p[i])))});b.append(el('em','','= '+usd(m.t)));w.append(b)}const o=el('div','ways only');for(const a of P.slice(2)){const n=Math.ceil(s/a),b=el('div');b.append(el('small','','Only '+usd(a)+' jobs'),el('strong','',n),el('em','','= '+usd(n*a)));o.append(b)}const f=document.createDocumentFragment();f.append(w,o);return f};
const track=()=>{if(!T)return;const t=ymd(),live=T.goals.filter(g=>g.to>=t),g=live.find(x=>x.id===(days().settings||{}).goal)||live.find(x=>x.id===T.start)||live[0];if(!g)return;const ms=months(g),cur=ms.find(m=>m.k===t.slice(0,7))||ms[0],m=ms.find(x=>x.k===M)||cur,p=plan(g,ms,t),s=Math.ceil(p.short),up=s<=0,got=sum(m.a,m.z);
  const pick=el('div','gs');pick.id='g-pick';for(const x of live){const b=btn('','',()=>save({d:'settings',k:'goal',v:x.id}));b.append(el('small','',x.name),el('b','',usd(x.amt)));b.setAttribute('aria-pressed',x===g);pick.append(b)}
  const mo=el('div','mos');mo.id='g-mos';for(const x of ms){const b=btn('','',()=>{M=x===cur?'':x.k;track()});b.append(el('small','',x.name),el('b','',usd(Math.round(x.amt))),el('span','',x.z<t?'got '+usd(sum(x.a,x.z)):usd(Math.ceil(x.per-1e-6))+' a day'));b.setAttribute('aria-pressed',x===m);mo.append(b)}
  const c=el('div','go');
  if(m.z<t){const d=Math.round(got-m.amt);if(d>=0)c.classList.add('up');c.append(el('small','',m.name+(d>=0?': you beat it by':': you missed it by')),el('b','',usd(Math.abs(d))),el('p','','You brought in '+usd(got)+' of '+usd(Math.round(m.amt))+'.'))}
  else if(m!==cur&&m.a>t){const d=Math.ceil(m.per-1e-6);c.classList.add('later');c.append(el('small','','Every work day in '+m.name),el('b','',usd(d)),el('p','','Any one of these mixes gets you there:'),ways(d))}
  else if(up){c.classList.add('up');c.append(el('small','','You’re on track. You’re ahead by'),el('b','',usd(Math.floor(-p.short))),el('p','','Everything you bring in now is extra.'))}
  else{c.append(el('small','',p.before>1?'You’re behind. Go get':'Go get'),el('b','',usd(s)),el('p','','Any one of these mixes gets you there:'),ways(s),el('p','','Go hit the doors.'));if(p.before>1)c.append(el('p','',usd(Math.ceil(p.before))+' of it is from the days before today.'))}
  const was=$('g-mos')?.scrollLeft;$('g-go').replaceChildren(pick,mo,c);const on=mo.querySelector('[aria-pressed=true]');mo.scrollLeft=was??Math.max(0,on.offsetLeft-mo.offsetLeft-16);$('g-form').hidden=false;
  if(!$('g-quick').children.length)$('g-quick').replaceChildren(...T.quick.map(a=>btn('',usd(a),()=>{$('g-amt').value=a;$('g-what').focus()})));
  $('g-list').replaceChildren(...(days()[t]?.won||[]).map(x=>row(x.what,tm(x.at),el('span','amt',usd(x.amt,1)),sure('Remove',()=>save({d:t,l:'won',del:x.id})))));
  $('g-sts').replaceChildren(st('Today',usd(p.now),sun(t)?'Sunday is a day off':'of '+usd(Math.round(p.per)),sun(t)?1:p.now/p.per),st('This week',usd(p.week),'of '+usd(Math.round(p.weekGoal)),p.week/p.weekGoal),st(m.name,usd(got),'of '+usd(Math.round(m.amt))+', '+(got/m.amt*100).toFixed(1)+'% there',got/m.amt),st(g.name,usd(p.year),'of '+usd(g.amt)+', '+(p.year/g.amt*100).toFixed(1)+'% there',p.year/g.amt))};
$('g-form').onsubmit=e=>{e.preventDefault();const a=+$('g-amt').value;if(!(a>0&&a<1e6)){$('g-err').textContent='Type how much you got paid, like 975.';return}$('g-err').textContent='';const w=$('g-what').value.trim().slice(0,80)||'Job';$('g-amt').value=$('g-what').value='';$('g-amt').blur();$('g-what').blur();save({d:ymd(),l:'won',put:{id:id(),at:new Date().toISOString(),what:w,amt:Math.round(a*100)/100}})};
const clear=()=>{turn++;M='';K=null;F=null;T=null;busy=0;for(const i of['g-board','g-go','g-quick','g-list','g-sts'])$(i).replaceChildren();$('g-form').hidden=true;$('g-amt').value=$('g-what').value='';$('g-msg').textContent=$('g-err').textContent=''};
const start=async key=>{clear();const me=turn,k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('board|'+key)),'AES-GCM',false,['decrypt']);if(me===turn){K=k;draw()}};
const draw=async()=>{track();if(!K||F||busy||$('v-goals').hidden)return;busy=1;const me=turn;$('g-msg').textContent='Opening your board…';
  try{const r=await fetch('board.bin?v=10');if(!r.ok)throw Error('net');const u=new Uint8Array(await r.arrayBuffer()),h=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},K,u.slice(12)));if(me!==turn)return;
    T=JSON.parse(h.match(/<script type="application\/json" id="track">(.*?)<\/script>/s)[1]);track();
    const f=document.createElement('iframe');f.title='Money board';f.scrolling='no';f.onload=()=>{const d=f.contentDocument,w=f.contentWindow;if(!d||!d.body)return;
      const fit=()=>{f.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px'};new w.ResizeObserver(fit).observe(d.body);fit();
      for(const v of['pointerdown','input','keydown'])w.addEventListener(v,()=>dispatchEvent(new Event(v)),{passive:true,capture:true})};
    f.srcdoc=h;F=f;$('g-board').replaceChildren(f);$('g-msg').textContent=''}
  catch(_){if(me===turn)$('g-msg').textContent='Couldn’t open the board. Check your signal, then tap Goals again.'}finally{if(me===turn)busy=0}};
return{start,draw,clear}};

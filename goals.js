'use strict';
/* Goals: am I on track today, plus the money board. board.bin is locked with the app's key, so the public files never show
   a number. It holds the goals, prices and the board. It opens only after the app is unlocked and is wiped when it locks.
   Money he logs is saved like everything else: day.won = [{id, at, what, amt}]. Work days are Monday to Saturday. */
window.makeGoals=({$,el,btn,row,sure,save,id,ymd,add,tm,days})=>{let K=null,F=null,T=null,busy=0,turn=0;
const usd=(n,c)=>'$'+(+n).toLocaleString('en-US',{minimumFractionDigits:c&&n%1?2:0,maximumFractionDigits:c&&n%1?2:0}),sun=d=>new Date(d+'T12:00:00Z').getUTCDay()===0;
const work=(a,b)=>{let n=0;for(let d=a;d<=b;d=add(d,1))if(!sun(d))n++;return n};
const sum=(a,b)=>{let s=0;const D=days();for(const d in D)if(/^\d{4}-/.test(d)&&d>=a&&d<=b)for(const x of D[d].won||[])s+=+x.amt||0;return s};
/* everything the top of the screen needs for one goal */
const plan=(g,t)=>{const per=g.amt/work(g.from,g.to),end=t>g.to?g.to:t,sofar=sum(g.from,end),should=per*work(g.from,end),now=sum(t,t),short=should-sofar,wd=(new Date(t+'T12:00:00Z').getUTCDay()+6)%7,mon=add(t,-wd),a=mon<g.from?g.from:mon,z=add(mon,6)>g.to?g.to:add(mon,6);
  return{per,sofar,now,short,before:short-((sun(t)?0:per)-now),week:sum(a,t),weekGoal:per*work(a,z)}};
const st=(k,v,s,p)=>{const b=el('div','st');b.append(el('small','',k),el('b','',v),el('small','',s));const r=el('div','bar'),i=el('i');i.style.width=Math.min(100,Math.max(0,p*100))+'%';r.append(i);b.append(r);return b};
const track=()=>{if(!T)return;const t=ymd(),live=T.goals.filter(g=>g.to>=t),g=live.find(x=>x.id===(days().settings||{}).goal)||live.find(x=>x.id===T.start)||live[0];if(!g)return;const p=plan(g,t),s=Math.ceil(p.short),up=s<=0;
  const pick=el('div','chs');pick.id='g-pick';for(const x of live){const b=btn('',x.name,()=>save({d:'settings',k:'goal',v:x.id}));b.setAttribute('aria-pressed',x===g);pick.append(b)}
  const c=el('div','go'+(up?' up':''));c.append(el('small','',up?'You’re on track. You’re ahead by':p.before>1?'You’re behind. Go get':'Go get'),el('b','',usd(Math.abs(up?Math.floor(-p.short):s))));
  if(up)c.append(el('p','','Everything you bring in now is extra.'));
  else{const w=el('div','ways');for(const a of T.prices||[T.job,T.mini]){const b=el('div');b.append(el('strong','',Math.ceil(s/a)),el('span','','at '+usd(a)));w.append(b)}c.append(el('p','','Any one of these gets you there:'),w,el('p','','Go hit the doors.'));if(p.before>1)c.append(el('p','',usd(Math.ceil(p.before))+' of it is from the days before today.'))}
  $('g-go').replaceChildren(pick,c);$('g-form').hidden=false;
  if(!$('g-quick').children.length)$('g-quick').replaceChildren(...T.quick.map(a=>btn('',usd(a),()=>{$('g-amt').value=a;$('g-what').focus()})));
  $('g-list').replaceChildren(...(days()[t]?.won||[]).map(x=>row(x.what,tm(x.at),el('span','amt',usd(x.amt,1)),sure('Remove',()=>save({d:t,l:'won',del:x.id})))));
  $('g-sts').replaceChildren(st('Today',usd(p.now),sun(t)?'Sunday is a day off':'of '+usd(Math.round(p.per)),sun(t)?1:p.now/p.per),st('This week',usd(p.week),'of '+usd(Math.round(p.weekGoal)),p.week/p.weekGoal),st(g.name,usd(p.sofar),'of '+usd(g.amt)+', '+(p.sofar/g.amt*100).toFixed(1)+'% there',p.sofar/g.amt))};
$('g-form').onsubmit=e=>{e.preventDefault();const a=+$('g-amt').value;if(!(a>0&&a<1e6)){$('g-err').textContent='Type how much you got paid, like 975.';return}$('g-err').textContent='';const w=$('g-what').value.trim().slice(0,80)||'Job';$('g-amt').value=$('g-what').value='';$('g-amt').blur();$('g-what').blur();save({d:ymd(),l:'won',put:{id:id(),at:new Date().toISOString(),what:w,amt:Math.round(a*100)/100}})};
const clear=()=>{turn++;K=null;F=null;T=null;busy=0;for(const i of['g-board','g-go','g-quick','g-list','g-sts'])$(i).replaceChildren();$('g-form').hidden=true;$('g-amt').value=$('g-what').value='';$('g-msg').textContent=$('g-err').textContent=''};
const start=async key=>{clear();const me=turn,k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('board|'+key)),'AES-GCM',false,['decrypt']);if(me===turn){K=k;draw()}};
const draw=async()=>{track();if(!K||F||busy||$('v-goals').hidden)return;busy=1;const me=turn;$('g-msg').textContent='Opening your board…';
  try{const r=await fetch('board.bin');if(!r.ok)throw Error('net');const u=new Uint8Array(await r.arrayBuffer()),h=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},K,u.slice(12)));if(me!==turn)return;
    T=JSON.parse(h.match(/<script type="application\/json" id="track">(.*?)<\/script>/s)[1]);track();
    const f=document.createElement('iframe');f.title='Money board';f.scrolling='no';f.onload=()=>{const d=f.contentDocument,w=f.contentWindow;if(!d||!d.body)return;
      const fit=()=>{f.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px'};new w.ResizeObserver(fit).observe(d.body);fit();
      for(const v of['pointerdown','input','keydown'])w.addEventListener(v,()=>dispatchEvent(new Event(v)),{passive:true,capture:true})};
    f.srcdoc=h;F=f;$('g-board').replaceChildren(f);$('g-msg').textContent=''}
  catch(_){if(me===turn)$('g-msg').textContent='Couldn’t open the board. Check your signal, then tap Goals again.'}finally{if(me===turn)busy=0}};
return{start,draw,clear}};

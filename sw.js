const C='me-v18',F=['./','app.js','talk.js','lang.js','me.js','food.js','goals.js','board.bin','g1.webp','storm-dark.webp','storm-lit.webp','icon-192.png','manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('me-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C);try{const r=await fetch(e.request,{cache:'no-store',signal:AbortSignal.timeout(5000)});if(r.ok)c.put(u.origin+u.pathname,r.clone());return r}catch(_){return(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?await c.match('./'):Response.error())}})())});

// Always tries the network first, so updates show up; falls back to the saved copy when offline.
const NAME='battlegrounds-4';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,new URL(e.request.url).origin===location.origin&&e.request.mode!=='navigate'?{cache:'no-cache'}:{}).then(r=>{if(r.ok&&/^http/.test(e.request.url)){const c=r.clone();e.waitUntil(caches.open(NAME).then(k=>k.put(e.request,c)))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())))});

// Keeps the lock screen so the game opens with no internet. The game itself is kept by the page.
// The cache shares its name with the title page's on purpose: that worker clears every other cache on this address.
const C='battlegrounds-4',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,location).href),HOME=FILES[0];
const keep=async()=>{const c=await caches.open(C);await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(r.ok)await c.put(f,r)}))};
self.addEventListener('install',e=>e.waitUntil(keep().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;const f=e.request.mode==='navigate'?HOME:u.origin+u.pathname;if(!FILES.includes(f))return;
  e.respondWith((async()=>{const c=await caches.open(C),had=await c.match(f);const net=fetch(f,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(f,r.clone());return r});if(had){e.waitUntil(net.catch(()=>{}));return had}return net})())});

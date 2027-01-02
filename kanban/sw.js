const CACHE='kanban-shell-v30',ASSETS=['/kanban/shared-sync.js?v=8','/kanban/styles.css?v=20','/kanban/raci.js?v=2','/kanban/','/kanban/app.js?v=27','/kanban/manifest.webmanifest','/kanban/icon.svg','/kanban/apple-touch-icon.png','/kanban/icon-192.png','/kanban/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kanban-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==self.location.origin||!u.pathname.startsWith('/kanban/')||e.request.method!=='GET')return;if(u.searchParams.has('code')||u.searchParams.has('error'))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(async()=>await caches.match(e.request)||((e.request.mode==='navigate')?await caches.match('/kanban/'):Response.error())))});








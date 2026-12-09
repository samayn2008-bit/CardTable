// Increment for every application release so installs fetch a complete fresh shell.
const CACHE_NAME = 'the-card-table-v4';
const APP_SHELL = ['./','./index.html','./manifest.json','./css/styles.css','./js/app.js','./js/database.js','./js/utils.js','./js/scoring.js','./js/statistics.js','./js/charts.js','./js/backup.js','./assets/icons/icon.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(APP_SHELL))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('the-card-table-')&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){event.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put('./index.html',copy));return res;}).catch(async()=>{const cache=await caches.open(CACHE_NAME);return cache.match('./index.html');}));return;}
 event.respondWith(caches.open(CACHE_NAME).then(cache=>cache.match(req).then(cached=>cached||fetch(req).then(res=>{if(res.ok){const copy=res.clone();cache.put(req,copy);}return res;}))));
});

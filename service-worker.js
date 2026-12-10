const CACHE="diszkertek-munkaber-v65";
const FILES=["./","index.html","css/style.css","js/supabase-config.js","js/storage.js","js/login.js","js/app.js","js/install.js?v=1","assets/diszkertek-logo.png","assets/forint-icon.png","assets/forint-192.png","assets/forint-512.png","manifest.webmanifest?v=2"];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("diszkertek-munkaber-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{if(event.request.method!=="GET")return;event.respondWith(fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response}).catch(()=>caches.match(event.request))) });

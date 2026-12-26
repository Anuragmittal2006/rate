// network first, so new rates show at once; cache only for offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open('rb2').then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request)))});

const prefix='robin:'+self.registration.scope+':', cacheName=prefix+'11';
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','index.html','app.webmanifest','robin-180.png','robin-192.png','robin-512.png','robin.webp','fonts.js','han.woff2','kai.woff2','han-license.txt','kai-license.txt','main.js','export.js','style.css',...Array.from({length:7},(_,i)=>i+'.jpg')].map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>clients.claim()));
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(cacheName).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
}

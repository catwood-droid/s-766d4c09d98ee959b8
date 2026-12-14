const prefix='setbook-'+self.registration.scope+'-';
const cacheName=prefix+'v8.3';
const files=['./','./index.html','./style.css','./model.js','./standards.js','./vendor.js','./vault.js','./data.js','./anatomy.js','./qr.js','./security.js','./share.js','./guide.js','./moves.js','./engine.js','./ui.js','./templates.js','./equipment.js','./progress.js','./calendar.js','./lab.js','./scan.js','./app.js','./app.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope)){
    event.respondWith(caches.open(cacheName).then(async c=>(await c.match(event.request,{ignoreSearch:true}))||fetch(event.request)));
  }
});

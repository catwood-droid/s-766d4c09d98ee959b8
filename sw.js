const prefix='setbook-'+self.registration.scope+'-';
const cacheName=prefix+'v13.0';
const optional=['./analytics.js','./visit.html'];
const files=['./','./index.html','./style.css','./resistance.js','./machines.js','./model.js','./standards.js','./vendor.js','./vault.js','./data.js','./anatomy.js','./qr.js','./security.js','./share.js','./guide.js','./moves.js','./engine.js','./ui.js','./templates.js','./equipment.js','./progress.js','./calendar.js','./lab.js','./scan.js','./nutrition.js','./food-model.js','./tutorial.js','./barcode.js','./customize.js','./analytics.js','./mechanics.js','./body-data.js','./body-art.js','./body.js','./body-lab.js','./lab-ui.js','./demo.js','./app.js','./app.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>Promise.all([c.addAll(files.filter(x=>!optional.includes(x)).map(path=>new Request(path,{cache:"reload"}))),...optional.map(path=>c.add(new Request(path,{cache:'reload'})).catch(()=>{}))])).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const current=await caches.open(cacheName);
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName){
    const old=await caches.open(k);
    for(const req of await old.keys())if(/\/foods[0-4]?\.bin$/.test(req.url)&&!await current.match(req)){
      const res=await old.match(req);if(res)await current.put(req,res)
    }
    await caches.delete(k)
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope)){
    event.respondWith(caches.open(cacheName).then(async c=>{
     const hit=await c.match(event.request,{ignoreSearch:true});if(hit)return hit;
     const data=/\/foods[0-4]?\.bin$/.test(event.request.url);
     const response=await fetch(event.request,data?{cache:'no-cache'}:{});
     if(data&&response.ok)try{await c.put(event.request,response.clone())}catch{}
     return response
   }));
  }
});



const base='motionlab-'+self.registration.scope+'-',version='fbddb8e2239e6b'
const shell=["THIRD_PARTY_LICENSES.md","app.css","icon-180.png","icon-192.png","icon-512.png","index.html","manifest.webmanifest","src/app.js","src/art.js","src/charts.js","src/engine.js","src/integration.js","src/report.js","src/store.js","src/tracker.js","src/video.js","src/worker.js","vendor/apache.txt"],pose=["vendor/pose.task","vendor/vision_bundle.mjs","vendor/wasm/vision_wasm_internal.js","vendor/wasm/vision_wasm_internal.wasm","vendor/wasm/vision_wasm_nosimd_internal.js","vendor/wasm/vision_wasm_nosimd_internal.wasm"],cache=base+version
const upstream={"vendor/pose.task":{"url":"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task","sha":"59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a","type":"application/octet-stream"},"vendor/vision_bundle.mjs":{"url":"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/vision_bundle.mjs","sha":"3252b10e0fd26c4095e4b6ee545c1c898120b3a3813388ecd4876abe6f1399a9","type":"text/javascript"},"vendor/wasm/vision_wasm_internal.js":{"url":"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_internal.js","sha":"4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb","type":"text/javascript"},"vendor/wasm/vision_wasm_internal.wasm":{"url":"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_internal.wasm","sha":"f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7","type":"application/wasm"},"vendor/wasm/vision_wasm_nosimd_internal.js":{"url":"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_nosimd_internal.js","sha":"927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f","type":"text/javascript"},"vendor/wasm/vision_wasm_nosimd_internal.wasm":{"url":"https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm/vision_wasm_nosimd_internal.wasm","sha":"3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4","type":"application/wasm"}}
async function retrieve(name,request){
 const asset=upstream[name]
 if(!asset)return fetch(request)
 // Only build-time URLs. Never forward a client request or any user data.
 const r=await fetch(asset.url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
 if(!r.ok)throw Error('Pose file unavailable')
 const data=await r.arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('')
 if(digest!==asset.sha)throw Error('Pose file verification failed')
 return new Response(data,{headers:{'Content-Type':asset.type,'Content-Length':String(data.byteLength)}})
}
const url=s=>new URL(s,self.registration.scope).href
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./',...shell].map(s=>new Request(url(s),{cache:'reload'})))))
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(base)&&k!==cache)await caches.delete(k)
 await self.clients.claim()
})())
self.onmessage=e=>e.waitUntil((async()=>{
 if(e.data==='update')return self.skipWaiting()
 const c=await caches.open(cache)
 if(e.data==='cache')for(let i=0;i<pose.length;i++){
  const f=pose[i];if(!await c.match(url(f))){
   const response=await retrieve(f,url(f))
   if(!response.ok)throw Error('Cache download failed')
   await c.put(url(f),response)
  }
  e.ports[0]?.postMessage({progress:(i+1)/pose.length})
 }
 if(e.data==='remove')for(const s of pose)await c.delete(url(s))
 const n=(await Promise.all(pose.map(f=>c.match(url(f))))).filter(Boolean).length
 e.ports[0]?.postMessage({ready:n===pose.length})
})().catch(()=>e.ports[0]?.postMessage({error:'Cache operation failed. Check storage and connection.'})))
self.onfetch=e=>{
 const u=new URL(e.request.url);u.search='';u.hash=''
 if(e.request.method!=='GET'||!['./',...shell,...pose].some(f=>url(f)===u.href))return
 e.respondWith((async()=>{
  const c=await caches.open(cache),hit=await c.match(u.href)
  if(hit)return hit
  const res=await retrieve(pose.find(f=>url(f)===u.href),e.request)
  if(res.ok)await c.put(u.href,res.clone()).catch(()=>{})
  return res
 })())
}

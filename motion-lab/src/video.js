import {tracker} from './tracker.js'
export const presets={Fast:[432,10],Balanced:[608,18],Detail:[800,30]}
export function openMovie(el,file){
 const small=navigator.deviceMemory&&navigator.deviceMemory<=4
 if(!file?.size||file.size>(small?512:1536)*1024**2||!(/\.(mp4|mov|webm|m4v)$/i.test(file.name)||/^video\/(mp4|quicktime|webm)$/.test(file.type)))throw Error('Choose an MP4, MOV or WebM clip under '+(small?'512 MB':'1.5 GB')+'.')
 el.pause();const old=el.src
 el.src=URL.createObjectURL(file);if(old.startsWith('blob:'))URL.revokeObjectURL(old)
 el.load()
}
export function frameAt(video,t,signal){
 return new Promise((resolve,reject)=>{
  let id,timeout,fallback,seeked=false,time
  function done(err){
   clearTimeout(timeout);clearTimeout(fallback)
   video.removeEventListener('seeked',finish);signal?.removeEventListener('abort',abort)
   if(id!=null)video.cancelVideoFrameCallback?.(id)
   if(err)reject(err);else resolve({t:time??video.currentTime,clock:time==null?'seek':'pts'})
  }
  function finish(){
   seeked=true
   if(time!=null||!video.requestVideoFrameCallback)done()
   else fallback=setTimeout(()=>done(),85)
  }
  const abort=()=>done(new DOMException('Cancelled','AbortError'))
  if(signal?.aborted)return abort()
  signal?.addEventListener('abort',abort,{once:true})
  timeout=setTimeout(()=>done(Error('Decoding stalled. Keep this tab visible or try a shorter H.264 clip.')),9000)
  if(video.requestVideoFrameCallback)id=video.requestVideoFrameCallback((_,m)=>{
   if(Math.abs(m.mediaTime-t)<.17)time=m.mediaTime
   if(seeked&&time!=null)done()
  })
  video.addEventListener('seeked',finish,{once:true})
  // Safari can skip seeked when already paused at the requested time.
  if(video.readyState>=2&&!video.seeking&&Math.abs(video.currentTime-t)<.0001){
   video.removeEventListener('seeked',finish)
   finish()
  }else video.currentTime=t
 })
}
export async function loadPose(){
 const start=performance.now()
 const {FilesetResolver,PoseLandmarker}=await import('../vendor/vision_bundle.mjs')
 const wasm=await FilesetResolver.forVisionTasks(new URL('../vendor/wasm',import.meta.url).href)
 const landmarker=await PoseLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:new URL('../vendor/pose.task',import.meta.url).href,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.5})
 return {landmarker,ms:performance.now()-start}
}
export function detectPose(model,image,t,width,height){
 const a=model.detectForVideo(image,Math.round(t*1000)).landmarks[0]
 return a?.map(({x,y,z,visibility,presence})=>({x:x*width,y:y*height,z,visibility:visibility??null,presence:presence??null,q:visibility??presence??0}))||null
}
function pipeline(){
 let worker
 const local=tracker()
 try{worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})}catch{}
 return {stop:()=>worker?.terminate(),run(pixels,width,height,seed,signal){
  if(!worker)return local(pixels,width,height,seed)
  return new Promise((resolve,reject)=>{
   const abort=()=>reject(new DOMException('Cancelled','AbortError'))
   const clear=()=>signal?.removeEventListener('abort',abort)
   signal?.addEventListener('abort',abort,{once:true})
   worker.onmessage=({data})=>{clear();data.error?reject(Error(data.error)):resolve(data.point)}
   worker.onerror=()=>{clear();reject(Error('Tracker worker unavailable. Reopen the app in a current browser.'))}
   worker.postMessage({pixels,width,height,seed},[pixels.buffer])
  })
 }}
}
export async function analyzeVideo(video,options){
 const {from,to,anchors,preset,pose,signal,progress=()=>{}}=options
 if(!video.videoWidth||!Number.isFinite(from+to)||from<0||to>video.duration+.01||to-from<.4||to-from>90)throw Error('Trim to a range between 0.4 and 90 seconds.')
 if(!anchors.length||Math.abs(anchors[0].t-from)>.01)throw Error('Mark the bar at the start of the trimmed section.')
 const [size,hz]=presets[preset],width=video.videoWidth,height=video.videoHeight
 const factor=Math.min(1,size/Math.max(width,height))
 const canvas=document.createElement('canvas'),w=canvas.width=Math.round(width*factor),h=canvas.height=Math.round(height*factor)
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),frames=[],start=performance.now(),pipe=pipeline()
 let model,issue='',decode=0,modelMs=null,correction=0,last=-1,duplicate=0
 video.pause();progress(0,'Preparing local analysis')
 try{
  if(pose)try{
   const r=await loadPose();model=r.landmarker;modelMs=r.ms
  }catch{issue='Pose model could not start. Equipment tracking only. Check model cache, graphics support and network.'}
  const n=Math.ceil((to-from)*hz)
  for(let i=0;i<=n;i++){
   signal?.throwIfAborted()
   const t=Math.min(to-.001,from+i/hz,video.duration-.001),d=performance.now()
   const frame=await frameAt(video,t,signal);decode+=performance.now()-d
   if(frame.t-last<.001){duplicate++;continue}
   last=frame.t;ctx.drawImage(video,0,0,w,h)
   let seed
   while(correction<anchors.length&&anchors[correction].t<=t+.0001){
    const a=anchors[correction++];seed={x:a.x*w/width,y:a.y*h/height,r:a.r*factor}
   }
   const job=pipe.run(ctx.getImageData(0,0,w,h).data,w,h,seed,signal)
   let points=null
   if(model)try{points=detectPose(model,canvas,frame.t,width,height)}catch{issue='Pose inference stopped. Missing landmarks are omitted.';model.close();model=null}
   const point=await job
   const bar=point?{...point,x:point.x*width/w,y:point.y*height/h}:null
   frames.push({...frame,bar,pose:points})
   progress((i+1)/(n+1),'Tracking sample '+(i+1)+' of '+(n+1))
   if(i%5===0)await new Promise(r=>setTimeout(r,0))
  }
  const ms=performance.now()-start
  return {frames,meta:{width,height,from,to,preset,issue,modelMs,ms,decode,duplicate,fps:frames.length*1000/ms,poseFrames:frames.filter(x=>x.pose).length,seekFrames:frames.filter(x=>x.clock==='seek').length}}
 }finally{pipe.stop();model?.close();canvas.width=canvas.height=1}
}

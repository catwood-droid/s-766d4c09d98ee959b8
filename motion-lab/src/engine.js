// Screen points are decoded, orientation-corrected pixels. y is up after projection.
export const G=9.80665, kg=(x,u)=>x*(u==='lb'?.45359237:1)
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const finite=Number.isFinite
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null
const spread=a=>a.length>1?Math.max(...a)-Math.min(...a):null
export const bench={id:'bench-press',view:'side',target:'sleeve or plate',axis:'up',phases:['descent','pause','press'],joints:[11,12,13,14,15,16],equipment:'barbell',angles:['elbow','shoulder','forearm'],metrics:['rom','mean','peak','loss','pause','work','power'],rules:['tracking','scale','velocity','range','sticking'],calibration:'coplanar reference for SI',minPhase:.17,returnFraction:.78,variations:['Flat bench press','Paused bench press','Touch-and-go','Close-grip bench press'],limitations:'One projected side only. No grip, symmetry or joint force estimate.'}
export function angle(a,b,c){
 if(!a||!b||!c)return null
 const d=dist(a,b)*dist(c,b)
 if(!(d>1e-6))return null
 return Math.acos(clamp(((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/d,-1,1))*180/Math.PI
}
export function joints(points,side=0){
 const [s,e,w,h,k,a,f]=[11,13,15,23,25,27,31].map(i=>points?.[i+side])
 const tilt=(a,b)=>a&&b&&dist(a,b)>0?Math.atan2(Math.abs(a.x-b.x),Math.abs(a.y-b.y))*180/Math.PI:null
 return {elbow:angle(s,e,w),shoulder:angle(e,s,h),hip:angle(s,h,k),knee:angle(h,k,a),ankle:angle(k,a,f),torso:tilt(s,h),forearm:tilt(e,w)}
}
export function calibrateVideo(c){
 if(!c)return null
 const {a,b,meters,confirmed}=c
 if(!confirmed||!a||!b||!finite(meters)||meters<=0||meters>20||!finite(dist(a,b))||dist(a,b)<15)throw Error('Confirm a known length and select two points at least 15 pixels apart.')
 // Optional vertical reference: second point above the first.
 const length=dist(a,b),up=c.vertical?{x:(b.x-a.x)/length,y:(b.y-a.y)/length}:{x:0,y:-1}
 return {scale:meters/length,up,quality:length>=120?'Long reference':'Short reference',relativePixelSensitivity:2/length}
}
export function project(p,c){
 const u=c?.up||{x:0,y:-1},s=c?.scale||1
 return {x:(-p.x*u.y+p.y*u.x)*s,y:(p.y*u.y+p.x*u.x)*s}
}
export function kinematics(mass,dy,dt,ay=0,vy=0){
 if(![mass,dy,dt,ay,vy].every(finite)||mass<=0||dt<=0)return null
 const work=mass*G*dy,force=mass*(G+ay)
 return {work,power:work/dt,force,dynamicPower:force*vy,gravityPower:mass*G*vy}
}
export function strength(m,n){
 if(!finite(m)||m<=0||!Number.isInteger(n)||n<1||n>10)return null
 return {epley:n===1?m:m*(1+n/30),brzycki:m*36/(37-n)}
}
export const loss=(v,best)=>best>0&&v>=0&&finite(v)&&finite(best)?100*(1-v/best):null
// A gap is only bridged when both endpoints are supported and close in time.
export function clean(raw,times,minConfidence,maxJump,window=.09){
 const a=raw.map(p=>p&&finite(p.x)&&finite(p.y)&&p.q>=minConfidence?{...p}:null)
 for(let i=1;i<a.length-1;i++){
  let l=a[i-1],p=a[i],r=a[i+1]
  if(l&&r&&p&&!p.manual&&dist(l,p)>maxJump&&dist(p,r)>maxJump&&dist(l,r)<maxJump*.75)a[i]=null
 }
 for(let i=0;i<a.length;i++){
  if(!a[i])continue
  let j=i+1
  while(j<a.length&&!a[j])j++
  if(j<a.length&&j>i+1&&times[j]-times[i]<=.2&&dist(a[i],a[j])<=maxJump*2){
   for(let k=i+1;k<j;k++){
    const u=(times[k]-times[i])/(times[j]-times[i])
    a[k]={x:a[i].x*(1-u)+a[j].x*u,y:a[i].y*(1-u)+a[j].y*u,q:.7*Math.min(a[i].q,a[j].q),interpolated:true}
   }
  }
  i=j-1
 }
 return a.map((p,i)=>{
  if(!p||p.manual||!window)return p
  let x=p.x,y=p.y,sum=1
  for(const sign of [-1,1])for(let j=i+sign;a[j]&&Math.abs(times[j]-times[j-sign])<=.2&&Math.abs(times[i]-times[j])<window;j+=sign){
   const w=(1-Math.abs(times[i]-times[j])/window)*a[j].q
   x+=a[j].x*w;y+=a[j].y*w;sum+=w
  }
  return {...p,x:x/sum,y:y/sum}
 })
}
function derivative(rows,i,key){
 const a=rows[i-1],p=rows[i],b=rows[i+1]
 if(!p||!finite(p[key]))return null
 const l=a&&finite(a[key])&&p.t-a.t<=.2,r=b&&finite(b[key])&&b.t-p.t<=.2
 const dl=l?(p[key]-a[key])/(p.t-a.t):null,dr=r?(b[key]-p[key])/(b.t-p.t):null
 return l&&r?(dl*(b.t-p.t)+dr*(p.t-a.t))/(b.t-a.t):dl??dr
}
export function differentiate(rows){
 for(const [src,dst] of [['x','vx'],['y','vy'],['vx','ax'],['vy','ay']])rows.forEach((p,i)=>{if(p)p[dst]=derivative(rows,i,src)})
 for(const p of rows)if(p&&finite(p.vx)&&finite(p.vy))p.speed=Math.hypot(p.vx,p.vy)
 return rows
}
// Local high -> sustained descent -> low -> ascent -> recovery near the start.
export function detectRepetitions(rows,minimum){
 const out=[]
 let start=-1,low=-1,top=-1,phase=0
 for(let i=0;i<rows.length;i++){
  const p=rows[i]
  if(!p||i&&(!rows[i-1]||p.t-rows[i-1].t>.2)) {start=low=top=-1;phase=0}
  if(!p)continue
  if(start<0){start=low=i;continue}
  if(phase===0){
   if(p.y>=rows[start].y){start=low=i;continue}
   if(p.y<=rows[low].y)low=i
   if(rows[start].y-rows[low].y>=minimum&&rows[low].t-rows[start].t>=bench.minPhase)phase=1
  }
  if(phase===1){
   if(p.y<rows[low].y)low=i
   if(p.y-rows[low].y>minimum*.16){phase=2;top=i}
  }
  if(phase===2){
   if(p.y>rows[top].y)top=i
   if(p.y<rows[low].y){phase=1;low=i;continue}
   if(rows[top].y-p.y>minimum*.18||i===rows.length-1||!rows[i+1]||rows[i+1].t-p.t>.2){
    if(rows[top].t-rows[low].t>=bench.minPhase&&rows[top].y-rows[low].y>=(rows[start].y-rows[low].y)*bench.returnFraction){
     out.push({start,low,end:top,status:'valid',source:'auto'})
     start=top;low=i;phase=0
    }else if(rows[top].y-p.y>minimum*.18){phase=1}
   }
  }
 }
 return out
}
export function sticking(up){
 if(up.length<7||up.some(p=>!p||!finite(p.vy)))return null
 const bottom=up[0].y,range=up.at(-1).y-bottom
 if(!(range>0))return null
 let result=null
 for(let i=2;i<up.length-2;i++){
  const p=up[i],pos=(p.y-bottom)/range
  if(pos<.18||pos>.79||p.vy>up[i-1].vy||p.vy>=up[i+1].vy||p.vy<0||p.q<.65||p.interpolated)continue
  const l=Math.max(...up.slice(0,i).map(x=>x.vy)),r=Math.max(...up.slice(i+1).filter(x=>x.y-bottom<.93*range).map(x=>x.vy))
  const peak=Math.min(l,r)
  if(!(peak>0&&p.vy<.8*peak))continue
  let a=i,b=i
  while(a>0&&up[a-1].vy<.87*peak)a--
  while(b<up.length-1&&up[b+1].vy<.87*peak)b++
  const duration=up[b].t-up[a].t
  if(duration>=.06&&(!result||p.vy<result.speed)&&up.slice(a,b+1).every(x=>x.q>=.6&&!x.interpolated))result={t:p.t,position:pos*100,rise:p.y-bottom,speed:p.vy,duration,q:p.q}
 }
 return result
}
export function measure(rows,rep,mass,calibrated){
 const {start:s,low:l,end:e}=rep
 if(![s,l,e].every(Number.isInteger)||!(s>=0&&s<l&&l<e&&e<rows.length))throw Error('Use three ordered sample times within the clip.')
 const segment=rows.slice(s,e+1)
 if(segment.some((p,i)=>!p||i&&p.t-segment[i-1].t>.2))return {...rep,usable:false,reason:'Tracking gap'}
 if(segment.filter(p=>p.interpolated).length>segment.length*.2)return {...rep,usable:false,reason:'Too many estimated points'}
 const first=rows[s],bottom=rows[l],last=rows[e],rom=last.y-bottom.y
 if(rom<=0||first.y<=bottom.y)return {...rep,usable:false,reason:'Check bottom position'}
 let a=l,b=l
 while(a>s+1&&Math.abs(rows[a-1].y-bottom.y)<=.025*rom)a--
 while(b<e-1&&Math.abs(rows[b+1].y-bottom.y)<=.025*rom)b++
 // Avoid counting a shallow turnaround as a pause.
 let firstStill=l,lastStill=l
 while(firstStill>a&&Math.abs(rows[firstStill-1].y-bottom.y)<=.01*rom)firstStill--
 while(lastStill<b&&Math.abs(rows[lastStill+1].y-bottom.y)<=.01*rom)lastStill++
 if(rows[lastStill].t-rows[firstStill].t<.24)a=b=l
 else {a=firstStill;b=lastStill}
 const up=rows.slice(b,e+1),down=rows.slice(s,a+1),duration=last.t-first.t,concentric=last.t-rows[b].t,eccentric=rows[a].t-first.t
 const q=avg(segment.map(p=>p.q)),usable=rep.status==='valid'&&q>=.6&&Math.min(concentric,eccentric)>=.1
 const dx=last.x-bottom.x,dy=last.y-first.y
 const lift=calibrated&&usable?kinematics(mass,rom,concentric):null
 return {...rep,usable,reason:!usable?(rep.status==='valid'?'Check quality or timing':rep.status):null,q,t:first.t,duration,concentric,eccentric,pause:rows[b].t-rows[a].t,rom,dx,lockout:dy,
 net:dist(first,last),path:segment.slice(1).reduce((v,p,i)=>v+dist(p,segment[i]),0),
 mean:rom/concentric,down:(first.y-bottom.y)/eccentric,peak:Math.max(...up.map(p=>p.vy)),downPeak:Math.max(...down.map(p=>-p.vy)),
 work:lift?.work??null,power:lift?.power??null,stick:usable?sticking(up):null}
}
// Make sustained gaps visible and actionable without filling real occlusions.
export function trackingReview(rows,frames){
 const gaps=[]
 let direct=0,bridged=0,recovered=0
 for(let i=0;i<rows.length;i++){
  const p=rows[i]
  if(p&&!p.interpolated){
   direct++
   if(p.recoveredAfter>0)recovered++
  }else{
   if(p?.interpolated)bridged++
   const prev=gaps.at(-1)
   if(prev?.end===i-1)prev.end=i
   else gaps.push({start:i,end:i})
  }
 }
 for(const g of gaps){
  g.time=frames[g.start].t
  g.duration=frames[g.end].t-g.time
  g.count=g.end-g.start+1
 }
 const complete=direct>=.75*rows.length&&!gaps.some(g=>g.duration>=.4)
 return {direct,bridged,missing:rows.length-direct-bridged,recovered,gaps,complete}
}
export function analyze(data){
 const {frames,meta,settings}=data
 if(frames.length<3||frames.some((p,i)=>!finite(p.t)||p.t<0||i&&p.t<=frames[i-1].t))throw Error('Need three or more distinct ordered timestamps.')
 const times=frames.map(p=>p.t),c=calibrateVideo(settings.calibration),w=meta.width,h=meta.height
 const window=settings.smoothing??.1,threshold=settings.threshold??.55
 const series=clean(frames.map(f=>f.bar),times,threshold,Math.max(w,h)*.09,window)
 const body=Array.from({length:33},(_,i)=>clean(frames.map(f=>f.pose?.[i]),times,threshold,Math.max(w,h)*.1,window))
 const rows=differentiate(series.map((p,i)=>p?{...p,...project(p,c),t:times[i]}:null))
 const poses=frames.map((_,i)=>body.map(a=>a[i]))
 const angles=poses.map(p=>joints(p,settings.side||0))
 const automatic=detectRepetitions(rows,h*(settings.minRange||.085)*(c?.scale||1))
 const definitions=data.edits??automatic
 const reps=definitions.map((r,i)=>({...measure(rows,r,settings.mass,!!c),number:i+1}))
 for(const r of reps)if(finite(r.rom))r.relativeRange=r.rom/(h*(c?.scale||1))
 const tracking=trackingReview(rows,frames)
 const usable=reps.filter(r=>r.usable),best=Math.max(0,...usable.map(x=>x.mean))
 if(tracking.complete&&usable.length>1)for(const r of usable)r.loss=loss(r.mean,best)
 const q=avg(series.map(p=>p?.q||0)),missing=series.filter(p=>!p||p.interpolated).length/frames.length
 const summaries={complete:tracking.complete,count:usable.length,loss:usable.at(-1)?.loss??null,rom:avg(usable.map(r=>r.rom)),speed:avg(usable.map(r=>r.mean)),duration:usable.reduce((a,r)=>a+r.duration,0),spread:spread(usable.map(r=>r.dx)),lockout:spread(usable.map(r=>r.lockout)),work:usable.length&&usable.every(r=>finite(r.work))?usable.reduce((a,r)=>a+r.work,0):null}
 const result={tracking,rows,poses,angles,automatic,reps,summaries,q,missing,calibration:c}
 result.observations=feedback(result)
 return result
}
export function feedback(result){
 const {missing,reps,calibration}=result,obs=[],valid=reps.filter(r=>r.usable),last=valid.at(-1)
 const add=(r,title,why,limit,source)=>obs.push({rep:r?.number??null,t:r?.t??null,q:r?.q??result.q,title,why,limit,source})
 if(missing>.08||!last)add(null,'Review the track',Math.round(missing*100)+'% of target samples missing or bridged. '+valid.length+' usable cycles.','Mark the plate center again near a gap. A spotter or unracking can change the count.','tracking')
 if(!last)return obs
 if(!calibration)add(last,'Pixel measurements only','No confirmed length in the movement plane.','Use a known reference for physical speed and external work.','scale')
 if(valid.length>=2&&result.tracking.complete){
  const first=valid[0],change=100*(last.rom/first.rom-1)
  add(last,'Press speed',last.loss<.05?'The final rep matched the fastest included rep.':last.loss.toFixed(1)+'% slower than the fastest included rep.','Effort, pauses and tracking affect speed. Compare equivalent loads before drawing conclusions.','velocity')
  if(Math.abs(change)>8)add(last,'Range changed',Math.abs(change).toFixed(1)+'% '+(change<0?'less':'more')+' vertical travel than rep '+first.number+'.','Check the bottom and lockout marks, camera motion and assistance.','range')
  if(spread(valid.map(r=>r.pause))>.25)add(last,'Pause timing varied','Bottom dwell varied by '+spread(valid.map(r=>r.pause)).toFixed(2)+' s.','Review bottom frames. A planned pause can explain this.','range')
 }
 for(const r of valid.filter(r=>r.stick))add({...r,t:r.stick.t},'Possible sticking region','Local velocity minimum near '+Math.round(r.stick.position)+'% of the press.','Review the highlighted frames. Speed changes alone cannot identify a weak muscle.','sticking')
 return obs
}

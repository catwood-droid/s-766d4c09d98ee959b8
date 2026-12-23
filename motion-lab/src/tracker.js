// Zero-mean normalized cross-correlation sampled on an 11 × 11 lattice.
export function tracker(){
 let template,last,previous,miss=0,r,lum
 return function trackEquipment(rgba,w,h,seed){
  if(!lum||lum.length!==w*h)lum=new Float32Array(w*h)
  for(let i=0,j=0;i<lum.length;i++,j+=4)lum[i]=rgba[j]*.25+rgba[j+1]*.6+rgba[j+2]*.15
  if(seed){
   last={x:Math.round(seed.x),y:Math.round(seed.y),q:1,manual:true}
   r=Math.round(Math.min(Math.max(6,seed.r),last.x,last.y,w-last.x-1,h-last.y-1))
   if(r<5)throw Error('Choose a target farther from the edge.')
   let k=0,m=0
   template={values:new Float32Array(121),offsets:new Int32Array(121)}
   for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
    const offset=Math.round(j*r/5)*w+Math.round(i*r/5)
    template.offsets[k]=offset
    m+=(template.values[k++]=lum[last.y*w+last.x+offset])
   }
   let energy=0
   for(let i=0;i<121;i++){template.values[i]-=m/121;energy+=template.values[i]**2}
   if(energy<121*16)throw Error('Too little contrast. Include a distinct edge or logo in the target ring.')
   template.scale=Math.sqrt(energy);previous=null;miss=0;return last
  }
  if(!template)return null
  // Preserve the original patch across occlusions. Avoid updating position
  // from rejected points, including those below the normal display threshold.
  const lost=miss>=2,wide=miss>=5
  const dx=previous&&!miss?last.x-previous.x:0,dy=previous&&!miss?last.y-previous.y:0
  const cx=Math.round(last.x+.8*dx),cy=Math.round(last.y+.8*dy)
  const local=Math.max(16,r*1.7,Math.min(w,h)*.06)
  const rx=Math.ceil(Math.min(w*.34,Math.max(local*(1+miss*.55),wide?w*.22:0)))
  const ry=Math.ceil(Math.min(h*.72,Math.max(local*(1+miss),wide?h*.52:0)))
  const step=Math.max(2,Math.round(r/7),Math.ceil(Math.sqrt(4*rx*ry/13000)))
  function score(x,y){
   let sum=0,sq=0,dot=0
   const base=y*w+x
   for(let k=0;k<121;k++){
    const v=lum[base+template.offsets[k]]
    sum+=v;sq+=v*v;dot+=v*template.values[k]
   }
   const variance=sq-sum*sum/121
   return variance<121*9?-1:Math.min(1,dot/(Math.sqrt(variance)*template.scale))
  }
  const weight=lost?.018:.065
  function rank(x,y,q){return q-weight*Math.hypot((cx-x)/rx,(cy-y)/ry)}
  const left=Math.max(r,cx-rx),right=Math.min(w-r-1,cx+rx)
  const top=Math.max(r,cy-ry),bottom=Math.min(h-r-1,cy+ry)
  const peaks=[],cell=Math.max(r*2,step*3),cols=Math.ceil(w/cell)
  function consider(x,y){
   const q=score(x,y)
   if(q<.15)return
   const bin=Math.floor(y/cell)*cols+Math.floor(x/cell)
   const value=rank(x,y,q)
   if(!peaks[bin]||value>peaks[bin].value)peaks[bin]={x,y,q,value}
  }
  for(let y=top;y<=bottom;y+=step)for(let x=left;x<=right;x+=step)consider(x,y)
  consider(last.x,last.y)
  const candidates=peaks.filter(Boolean).sort((a,b)=>b.value-a.value).slice(0,lost?8:3)
  for(const p of candidates){
   const x0=p.x,y0=p.y
   for(let y=Math.max(r,y0-step);y<=Math.min(h-r-1,y0+step);y++){
    for(let x=Math.max(r,x0-step);x<=Math.min(w-r-1,x0+step);x++){
     const q=score(x,y),value=rank(x,y,q)
     if(value>p.value){p.x=x;p.y=y;p.q=q;p.value=value}
    }
   }
  }
  candidates.sort((a,b)=>b.value-a.value)
  const best=candidates[0]
  const ambiguous=lost&&best&&candidates.some(p=>Math.hypot(p.x-best.x,p.y-best.y)>r&&best.q-p.q<.055)
  if(!best||ambiguous||best.q<(wide?.78:lost?.7:miss?.62:.55)){
   miss++;return null
  }
  previous=miss?null:last
  last={x:best.x,y:best.y,q:best.q}
  if(miss)last.recoveredAfter=miss
  miss=0
  return last
 }
}

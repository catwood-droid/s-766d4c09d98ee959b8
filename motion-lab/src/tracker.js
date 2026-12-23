// Zero-mean normalized cross-correlation sampled on an 11 × 11 lattice.
export function tracker(){
 let template,last,previous,miss=0,r
 return function trackEquipment(rgba,w,h,seed){
  const lum=new Float32Array(w*h)
  for(let i=0,j=0;i<lum.length;i++,j+=4)lum[i]=rgba[j]*.25+rgba[j+1]*.6+rgba[j+2]*.15
  if(seed){
   last={x:Math.round(seed.x),y:Math.round(seed.y),q:1,manual:true}
   r=Math.round(Math.min(seed.r,last.x,last.y,w-last.x-1,h-last.y-1))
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
  if(!template||miss>5)return null
  const radius=Math.round(Math.min(w*.28,Math.max(15,r*1.55)*(1+miss*.45))),step=Math.max(2,Math.round(r/7))
  const dx=previous&&!miss?last.x-previous.x:0,dy=previous&&!miss?last.y-previous.y:0
  const cx=Math.round(last.x+dx*.8),cy=Math.round(last.y+dy*.8)
  let best=-Infinity,x0=cx,y0=cy,q=0
  function scan(x,y,range,inc){
   for(let j=Math.max(r,y-range);j<=Math.min(h-r-1,y+range);j+=inc){
    for(let i=Math.max(r,x-range);i<=Math.min(w-r-1,x+range);i+=inc){
     let s=0,ss=0,dot=0
     for(let k=0;k<121;k++){
      const v=lum[j*w+i+template.offsets[k]]
      s+=v;ss+=v*v;dot+=v*template.values[k]
     }
     const v=ss-s*s/121
     if(v<121*9)continue
     const score=dot/(Math.sqrt(v)*template.scale)
     const rank=score-.055*Math.hypot(cx-i,cy-j)/radius
     if(rank>best){best=rank;q=score;x0=i;y0=j}
    }
   }
  }
  scan(cx,cy,radius,step);scan(x0,y0,step+1,1)
  if(q<.46){miss++;return null}
  previous=miss?null:last;miss=0
  return last={x:x0,y:y0,q:Math.min(1,q)}
 }
}

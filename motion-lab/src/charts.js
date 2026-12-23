import {clamp,finite,project,differentiate,joints} from './engine.js'
export const fmt=(x,n=2,s='')=>finite(x)?x.toFixed(n)+s:'—'
const $=id=>document.getElementById(id)
export function chart(data,r,go){
 const u=r.calibration?'m':'px',v=u+'/s'
 const options={vy:'Vertical velocity · '+v,vx:'Horizontal velocity · '+v,speed:'Resultant speed · '+v,y:'Vertical position · '+u,x:'Horizontal position · '+u,ay:'Vertical acceleration · '+u+'/s²',path:'Path · '+u+' vs '+u,q:'Target score',...Object.fromEntries(Object.keys(r.angles[0]).map(k=>[k,k[0].toUpperCase()+k.slice(1)+' · °']))}
 const per={mean:'Mean press · '+v,peak:'Peak press · '+v,rom:'ROM · '+u,duration:'Duration · s',loss:'Velocity loss · %',power:'Gravity power · W'}
 const choices=obj=>Object.entries(obj).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')
 $('charts').innerHTML=`<div class="row wrap"><select id="metric" class="tight" aria-label="Graph"><optgroup label="Samples">${choices(options)}</optgroup><optgroup label="By rep">${choices(per)}</optgroup></select>
 <select id="filter" class="tight" aria-label="Show reps"><option value="">Whole set</option><option value="compare">Overlay reps</option>${r.reps.map(p=>`<option value="${p.number}">Rep ${p.number}</option>`).join('')}</select>
 <label class="tick"><input id="raw" type="checkbox">Raw</label></div>
 <canvas id="graph" role="img" aria-label="Interactive trajectory"></canvas><output id="detail"></output>
 <div class="row wrap"><button id="left" aria-label="Pan left">←</button><button id="minus" aria-label="Zoom out">−</button><button id="plus" aria-label="Zoom in">+</button><button id="right" aria-label="Pan right">→</button><button id="png">Save PNG</button></div>
 <small>Tap a point to inspect. Orange circles mark possible sticking regions on filtered vertical velocity. Rep overlays use elapsed seconds. Path uses equal axis scales.</small>`
 if(!r.tracking.complete||!r.summaries.count)$('metric').value='q'
 const raw=differentiate(data.frames.map(f=>f.bar?{...f.bar,...project(f.bar,r.calibration),t:f.t}:null)),angles=data.frames.map(f=>joints(f.pose,data.settings.side))
 const canvas=$('graph'),ctx=canvas.getContext('2d'),colors=['#bdf950','#71d6ff','#db9aff','#ffbf70','#ff8fbb']
 let zoom=1,center=.5,points=[],cursor=0
 function draw(index=cursor){
  cursor=index
  const w=canvas.clientWidth,h=255
  if(!w)return
  const dpi=Math.min(devicePixelRatio||1,2)
  canvas.width=w*dpi;canvas.height=h*dpi;canvas.style.height=h+'px'
  ctx.scale(dpi,dpi);ctx.fillStyle='#111720';ctx.fillRect(0,0,w,h);ctx.fillStyle='#bbc7d6';ctx.font='12px system-ui'
  const key=$('metric').value,by=key in per,path=key==='path',filter=$('filter').value,compare=filter==='compare'
  $('filter').disabled=$('raw').disabled=by
  const unfiltered=!by&&$('raw').checked,rows=unfiltered?raw:r.rows,a=unfiltered?angles:r.angles
  const set=by||compare?r.reps:filter?[r.reps[+filter-1]]:[{start:0,end:rows.length-1}]
  points=[]
  set.forEach((rep,j)=>{
   for(let i=rep.start;i<=(by?rep.start:rep.end);i++){
    const t=data.frames[i].t,p=rows[i]
    const y=by?(rep.usable?rep[key]:null):path?p?.y:key in a[i]?a[i][key]:p?.[key]
    const x=by?rep.number:path?p?.x:t-(compare?data.frames[rep.start].t:0)
    if(finite(x)&&finite(y))points.push({x,y,i,t,j,n:rep.number,q:p?.q})
   }
  })
  const title=(per[key]||options[key])+(unfiltered?' · raw':'')
  ctx.fillText(title,12,18)
  $('detail').textContent='No reliable samples for this view'
  if(!points.length)return
  let lo=Math.min(...points.map(p=>p.x)),hi=Math.max(...points.map(p=>p.x)),bottom=Math.min(...points.map(p=>p.y)),top=Math.max(...points.map(p=>p.y))
  const W=w-76,H=h-68
  if(by){lo-=.4;hi+=.4;bottom=Math.min(0,bottom)}
  if(path){const s=Math.max((hi-lo)/W,(top-bottom)/H,1e-6),m=(lo+hi)/2,b=(top+bottom)/2;lo=m-s*W/2;hi=m+s*W/2;bottom=b-s*H/2;top=b+s*H/2}
  const span=(hi-lo||1)/zoom
  lo+=span*(zoom*center-.5)
  if(top===bottom){top+=.5;bottom-=.5}
  const X=x=>54+W*(x-lo)/span,Y=y=>34+H*(top-y)/(top-bottom)
  ctx.textAlign='right';ctx.strokeStyle='#313b48'
  for(let i=0;i<=4;i++){
   const y=bottom+(top-bottom)*i/4
   ctx.fillText(fmt(y,Math.abs(y)>=100?0:2),48,Y(y)+4)
   ctx.beginPath();ctx.moveTo(54,Y(y));ctx.lineTo(w-22,Y(y));ctx.stroke()
  }
  ctx.textAlign='center'
  for(let i=0;i<=3&&!by;i++)ctx.fillText(fmt(lo+span*i/3,2,path?'':'s'),54+W*i/3,h-11)
  const sticks=new Set(!unfiltered&&key==='vy'?r.reps.map(rep=>rep.stick?.t):[])
  let last,selected=points.find(p=>p.i===cursor)??points.find(p=>by&&r.reps[p.j].start<=cursor&&r.reps[p.j].end>=cursor)
  $('detail').textContent=selected?`${selected.n?'Rep '+selected.n+' · ':''}${fmt(selected.t,3)} s · ${path?fmt(selected.x,3)+', ':''}${fmt(selected.y,3)} · Target ${fmt(selected.q)}`:'Choose a plotted point'
  ctx.save();ctx.beginPath();ctx.rect(47,22,W+14,H+43);ctx.clip()
  for(const p of points){
   const x=p.cx=X(p.x),y=p.cy=Y(p.y)
   ctx.strokeStyle=ctx.fillStyle=colors[compare&&!by?p.j%colors.length:0];ctx.lineWidth=2
   if(by){const bw=Math.min(34,W/span*.6);ctx.fillRect(x-bw/2,y,bw,Math.max(1,Y(0)-y));if(W/span>20)ctx.fillText(p.n,x,h-11)}
   else if(last&&p.j===last.j&&p.i===last.i+1&&p.t-last.t<=.2){ctx.beginPath();ctx.moveTo(last.cx,last.cy);ctx.lineTo(x,y);ctx.stroke()}
   ctx.beginPath();ctx.arc(x,y,sticks.has(p.t)?6:1.5,0,7);if(sticks.has(p.t))ctx.fillStyle='#ffa03d';ctx.fill()
   last=p
  }
  if(selected){ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(selected.cx,selected.cy,6,0,7);ctx.stroke()}
  ctx.restore()
 }
 canvas.onclick=e=>{
  const d=p=>Math.hypot(p.cx-e.offsetX,p.cy-e.offsetY)
  const p=points.filter(p=>p.cx>46&&p.cx<canvas.clientWidth-12).sort((a,b)=>d(a)-d(b))[0]
  if(p)go(p.t)
 }
 for(const id of ['metric','filter','raw'])$(id).onchange=()=>{center=.5;zoom=1;draw()}
 for(const [id,z,shift] of [['left',1,-.3],['right',1,.3],['plus',2,0],['minus',.5,0]])$(id).onclick=()=>{
  zoom=clamp(zoom*z,1,32);center=clamp(center+shift/zoom,.5/zoom,1-.5/zoom);draw()
 }
 $('png').onclick=()=>{const a=document.createElement('a');a.download='motion-'+$('metric').value+'.png';a.href=canvas.toDataURL();a.click()}
 return draw
}

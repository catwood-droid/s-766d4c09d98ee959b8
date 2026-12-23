import {icon,hero} from './art.js'
import {bench,analyze,kg,clamp,finite,calibrateVideo} from './engine.js'
import {openMovie,analyzeVideo,presets} from './video.js'
import * as db from './store.js'
import {chart,fmt} from './charts.js'
import {report,esc,estimates} from './report.js'

const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const on=(id,fn)=>$(id).onclick=fn,show=(id,v=true)=>$(id).hidden=!v,html=(id,v)=>$(id).innerHTML=v
const val=id=>$(id).valueAsNumber
const v=$('movie'),canvas=$('overlay'),ctx=canvas.getContext('2d'),dialog=$('dialog')
const hosted=!!document.querySelector('meta[name="motion-lab-pages"]')
const prefKey='motion-lab-v1',prefs={unit:'lb',length:'m',preset:navigator.deviceMemory<=4||innerWidth<540?'Fast':'Balanced',threshold:.55,smoothing:.1,minRange:.085,pose:!hosted}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefKey)||'{}'))}catch{}
function persist(){try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}}
let file,data,result,abort,redraw,dirty=false,anchors=[],scale=null,mode='',ref=[],joint,toastTimer,playhead=0,savedClip=false
function say(message){
 $('toast').textContent=message;show('toast');clearTimeout(toastTimer);toastTimer=setTimeout(()=>show('toast',false),5400)
}
function modal(title,body,apply,label='Apply'){
 $('dialogTitle').textContent=title
 html('dialogContent','<div class="stack">'+body+(apply?`<p id="error" class="notice" hidden></p><button class="primary" id="apply">${label}</button>`:'')+'</div>')
 if(apply)on('apply',async()=>{
  $('apply').disabled=true
  try{await apply();dialog.close()}catch(e){show('error');$('error').textContent=e.message;$('apply').disabled=false}
 })
 dialog.showModal()
}
on('close',()=>dialog.close())
html('hero',hero())
for(const i of all('[data-icon]'))i.innerHTML=icon(i.dataset.icon)
html('exercise',bench.variations.map(x=>'<option>'+x+'</option>').join(''))
function options(){
 document.documentElement.classList.toggle('light',!!prefs.light)
 for(const b of all('[data-u]'))b.setAttribute('aria-pressed',b.dataset.u===prefs.unit)
 for(const b of all('[data-q]'))b.setAttribute('aria-pressed',b.dataset.q===prefs.preset)
 $('pose').checked=prefs.pose
}
function units(u){
 if(val('weight')>0)$('weight').value=+fmt(kg(val('weight'),prefs.unit)/kg(1,u),4)
 prefs.unit=u;persist();options();render();history()
}
for(const b of all('[data-u]'))b.onclick=()=>units(b.dataset.u)
for(const b of all('[data-q]'))b.onclick=()=>{prefs.preset=b.dataset.q;persist();options();if(data)say('Run analysis again to change the sampling rate.')}
$('pose').onchange=()=>{prefs.pose=$('pose').checked;persist();if(file)guide()}
options()
on('tips',()=>modal('Film your bench press',`<p>Keep the camera steady, level and perpendicular to the bar’s motion. Place it far enough away to see the whole lift. Keep the near sleeve, shoulder, elbow, wrist and hip visible.</p><p>If filming from the foot of the bench, tap the middle of the moving plates on one side. Avoid the bare bar between your hands and any fixed rack hardware. Use this angle mainly to count and time reps. For side-view joint angles and calibrated bar paths, record from the side.</p><p>Use bright light, normal playback speed and a contrasting sleeve or hub. Include a known length in the target plane. Avoid zoom, moving cameras and cuts.</p><p>Trim from the first stable lockout through the last press. Exclude unracking and reracking. Use only clips you have permission to analyze.</p>`))
function page(name){
 if(abort)return
 v.pause()
 for(const id of ['workspace','history','settings'])show(id,id===name)
 all('[data-page]').forEach(b=>b.setAttribute('aria-current',b.dataset.page===name?'page':'false'))
 if(name==='history')history()
 if(name==='settings')settings()
 if(name==='workspace')sync()
 window.scrollTo(0,0)
}
all('[data-page]').forEach(b=>b.onclick=()=>page(b.dataset.page))
function stepLabel(n){
 all('#steps li').forEach((el,i)=>{
  el.setAttribute('aria-current',i===n?'step':'false')
  el.classList.toggle('done',i<n)
 })
}
function focusVideo(){$('player').scrollIntoView({block:'start'})}
on('setupLink',()=>$('setup').scrollIntoView({block:'start'}))
on('backToVideo',focusVideo)
on('returnReport',()=>$('report').scrollIntoView())
function clear(){
 stepLabel(0);show('backToVideo',false);$('advanced').open=false
 v.pause()
 if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src)
 v.onerror=v.onloadedmetadata=v.ondurationchange=null;v.removeAttribute('src');v.load()
 file=data=result=redraw=scale=null;mode='';anchors=[];ref=[];dirty=savedClip=false
 show('player',false);show('drop');show('report',false);show('desk');show('recent')
 $('analyze').disabled=true;show('scaleLine',false);$('hint').textContent='Choose a video to get started'
}
const discard=()=>!dirty||confirm('Discard unsaved analysis changes?')
function load(fileInput,restoring=false){
 if(!fileInput||abort||(!restoring&&!discard()))return
 try{
  if(!restoring)clear();show('desk')
  openMovie(v,fileInput);file=fileInput
  show('player');show('drop',false);show('recent',false)
  $('fileInfo').textContent='Opening video…'
  v.onloadedmetadata=()=>{
   if(!finite(v.duration)){v.currentTime=1e7;v.ondurationchange=()=>{if(finite(v.duration)){v.ondurationchange=null;ready()}};return}
   ready()
  }
  function ready(){
   if(!v.videoWidth||v.duration<=0||v.duration>86400)return failure()
   if(restoring&&(data.meta.width!==v.videoWidth||data.meta.height!==v.videoHeight||data.meta.to>v.duration+.01))return failure()
   canvas.width=v.videoWidth;canvas.height=v.videoHeight
   $('fileInfo').textContent=`${v.videoWidth} × ${v.videoHeight} · ${fmt(v.duration,2)} s`
   $('from').value=data?.meta.from??0;$('to').value=data?.meta.to??Math.min(v.duration,90)
   $('seek').max=v.duration;v.playbackRate=+$('speed').value
   mode=restoring?'':'target';go(val('from'));guide()
   if(!restoring){if(v.duration>90)$('advanced').open=true;focusVideo()}
  }
  function failure(){
   v.ondurationchange=null;v.onerror=null
   if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src)
   v.removeAttribute('src');file=null;stepLabel(data?2:0);show('backToVideo',false);show('player',false);show('drop',!data);show('desk',!data);render()
   say('Cannot decode or match this clip. Try a short H.264 MP4 in a current browser.')
  }
  v.onerror=failure
 }catch(e){if(restoring)show('desk',false);say(e.message)}
}
for(const id of ['choose','replace'])on(id,()=>$('file').click())
$('file').onchange=e=>{load(e.target.files[0]);e.target.value=''}
$('drop').ondragover=e=>e.preventDefault()
$('drop').ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])}
function guide(){
 const valid=anchors.length&&Math.abs(anchors[0].t-val('from'))<.01
 const pending=data&&JSON.stringify(anchors)!==JSON.stringify(data.anchors)
 const marking=mode==='scale'||mode==='joint'
 stepLabel(data&&!pending&&!marking&&mode!=='target'&&!abort?2:1)
 show('backToVideo',!!file);show('returnReport',!!data)
 $('analyze').disabled=!file||!valid||!!abort||marking
 $('analyze').textContent=data?'Analyze again':'Analyze video'
 $('hint').textContent=!valid?'Tap the bar on the video to begin.':pending?'New mark ready. Analyze again to update your report.':data?'Running again creates a fresh report.':v.duration>90?'First 90 seconds selected. Use Trim to change this.':'Scale is optional. You can add it after analysis.'
 canvas.classList.toggle('aiming',!!mode||!data)
 $('instruction').textContent=abort?'Following the bar… Keep this screen open.':mode==='scale'?ref.length?'Now tap the opposite edge of the same object.':'Tap one edge of a plate or another known length at bar depth.':mode==='joint'?'Tap the correct joint position.':mode==='target'?anchors.length?'Find the bar again. Tap the same center when it’s visible.':'Tap one plate center. Hold and drag for a closer look.':valid?pending?'New mark ready for the next run.':data?'Play to check the path. Pause and tap Mark bar to correct it.':'Check the green ring. Tap again to adjust or analyze now.':'Tap Mark bar to start.'
 $('setupLink').textContent='Load & pose · '+(prefs.pose?'On':'Off')+' ↓'
 $('calibrate').textContent=mode==='scale'?'Cancel scale':scale?'Edit scale':'Set scale'
 show('undo',anchors.length>0);show('fix',!!data);show('scaleLine',!!scale)
 if(scale){html('scaleLine',fmt(scale.meters*1000,1)+' mm reference · <button id="unscale" class="text">Remove</button>');on('unscale',()=>{scale=null;changed();guide()})}
 for(const [id,m] of [['target','target'],['calibrate','scale'],['fix','joint']])$(id).setAttribute('aria-pressed',mode===m)
 paint()
}
function nearest(t){
 const a=data.frames
 let l=0,h=a.length-1
 while(l<h){const i=(l+h)>>1;if(a[i].t<t)l=i+1;else h=i}
 return l&&t-a[l-1].t<a[l].t-t?l-1:l
}
function go(t){
 if(abort||!finite(t))return
 if(file){v.pause();v.currentTime=clamp(t,0,v.duration)}
 playhead=t;sync()
}
function step(n){
 if(!file)return
 const i=data?nearest(v.currentTime):0
 go(data?data.frames[clamp(i+n,0,data.frames.length-1)].t:v.currentTime+n/presets[prefs.preset][1])
}
on('back',()=>step(-1));on('next',()=>step(1))
$('seek').oninput=()=>go(val('seek'))
$('speed').onchange=()=>v.playbackRate=+$('speed').value
on('play',()=>{if(v.paused){if(v.currentTime>=val('to')-.005||v.currentTime<val('from'))go(val('from'));v.play().catch(()=>say('Playback unavailable'))}else v.pause()})
function tick(){if(!v.paused){if(v.currentTime>=val('to')){v.pause();go(val('to'));return}sync();requestAnimationFrame(tick)}}
v.onplay=()=>{html('play','Ⅱ');$('play').ariaLabel='Pause';tick()}
v.onpause=()=>{html('play',icon('play'));$('play').ariaLabel='Play'}
v.onseeked=()=>{if(file&&!abort)sync()}
function trim(){
 if(anchors.length&&Math.abs(anchors[0].t-val('from'))>.01){anchors=[];mode='target'}
 go(val('from'));guide()
}
on('in',()=>{$('from').value=v.currentTime;trim()})
on('out',()=>{$('to').value=v.currentTime;guide()})
$('from').onchange=trim
on('target',()=>{v.pause();if(!anchors.length)go(val('from'));mode='target';guide();focusVideo()})
on('calibrate',()=>{v.pause();ref=[];mode=mode==='scale'?'':'scale';guide();focusVideo()})
on('undo',()=>{
 const i=anchors.findIndex(a=>Math.abs(a.t-v.currentTime)<.025)
 anchors.splice(i>0?i:anchors.length-1,1)
 if(!anchors.length){go(val('from'));mode='target'}
 guide()
})
on('fix',()=>modal('Correct a landmark','<label>Visible joint<select id="joint">'+['Shoulder','Elbow','Wrist','Hip','Knee','Ankle','Toe'].map((x,i)=>`<option value="${[11,13,15,23,25,27,31][i]+data.settings.side}">${data.settings.side?'Right':'Left'} ${x}</option>`).join('')+'</select></label><p>Changes only the nearest analyzed sample. Original landmarks are retained in the export.</p>',()=>{v.pause();joint=+$('joint').value;mode='joint';go(data.frames[nearest(v.currentTime)].t);guide()},'Pick on video'))
function calibration(a,b){
 const inch=prefs.length==='in',returnToReport=!!data
 modal('Confirm scale',`<label>Known length (${inch?'inches':'meters'})<input type="number" id="length" min="0" step="any" inputmode="decimal"></label>
 <button id="plateSize">Use 45 cm plate diameter</button><label class="tick"><input type="checkbox" id="vertical">Vertical reference, bottom to top</label>
 <label class="tick"><input type="checkbox" id="confirm">I know this length and it lies in the target plane.</label><small>For a verified 450 mm plate, enter 0.45 m or 17.717 inches. Never assume a plate diameter. Camera movement, perspective or a tilted view can invalidate physical estimates.</small>`,()=>{
  const c={a,b,meters:val('length')*(inch?.0254:1),vertical:$('vertical').checked,confirmed:$('confirm').checked}
  calibrateVideo(c);scale=c;changed();guide()
  if(returnToReport)$('report').scrollIntoView()
 },'Set scale')
 on('plateSize',()=>{$('length').value=inch?0.45/.0254:.45;$('confirm').checked=false})
}
const radius=()=>val('radius')*.01*Math.min(canvas.width,canvas.height)
function videoPoint(e){
 const w=canvas.width,h=canvas.height,b=canvas.getBoundingClientRect(),s=Math.min(b.width/w,b.height/h)
 const p={x:(e.clientX-b.left-b.width/2)/s+w/2,y:(e.clientY-b.top-b.height/2)/s+h/2}
 return p.x<0||p.y<0||p.x>w||p.y>h?null:p
}
const lens=$('lens'),zoom=lens.getContext('2d')
let activePointer=null
function magnify(e){
 const p=videoPoint(e)
 if(!p||v.readyState<2){show('lens',false);return}
 const box=canvas.getBoundingClientRect(),w=canvas.width,h=canvas.height
 const factor=Math.min(box.width/w,box.height/h)*5
 lens.style.left=e.clientX-box.left<box.width/2?'auto':'10px'
 lens.style.right=e.clientX-box.left<box.width/2?'10px':'auto'
 zoom.fillStyle='#111';zoom.fillRect(0,0,216,216)
 zoom.drawImage(v,108-p.x*factor,108-p.y*factor,w*factor,h*factor)
 zoom.strokeStyle='#bcf561';zoom.lineWidth=3
 zoom.beginPath();zoom.arc(108,108,13,0,7);zoom.stroke()
 zoom.beginPath();zoom.moveTo(78,108);zoom.lineTo(138,108)
 zoom.moveTo(108,78);zoom.lineTo(108,138);zoom.stroke()
 show('lens')
}
canvas.onpointerdown=e=>{
 if(abort||!file||!e.isPrimary||e.button!==0)return
 v.pause();activePointer=e.pointerId
 canvas.setPointerCapture(activePointer)
 if(mode||!data)magnify(e)
}
canvas.onpointermove=e=>{if(activePointer===e.pointerId&&(mode||!data))magnify(e)}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(e.pointerId===activePointer){activePointer=null;show('lens',false)}
}
canvas.onpointerup=e=>{
 if(activePointer!==e.pointerId)return
 activePointer=null;show('lens',false)
 const p=videoPoint(e)
 if(!p||!file||abort)return
 if(mode==='scale'){
  ref.push(p);if(ref.length===2){mode='';calibration(...ref);ref=[]}
 }else if(mode==='joint'){
  const f=data.frames[nearest(v.currentTime)]
  if(!('originalPose' in f))f.originalPose=structuredClone(f.pose)
  f.pose??=Array(33).fill(null);f.pose[joint]={...p,manual:true,q:1};mode='';changed()
 }else if(mode==='target'||!data){
  if(!anchors.length&&v.currentTime>val('from')+.01&&v.currentTime<=val('to')-.4){
   $('from').value=v.currentTime;say('Starting at '+fmt(v.currentTime,2)+' s')
  }
  const t=anchors.length?v.currentTime:val('from')
  if(Math.abs(v.currentTime-t)>.01){go(t);return say('Returned to trim start. Mark here first.')}
  if(t<val('from')||t>=val('to'))return say('Choose a frame inside the trim.')
  anchors=anchors.filter(a=>Math.abs(a.t-t)>.01);anchors.push({...p,t,r:radius()});anchors.sort((a,b)=>a.t-b.t);mode=''
 }else return say('Select Mark target, Set scale or Correct joint first.')
 guide()
}
$('radius').oninput=()=>{const a=anchors.find(a=>Math.abs(a.t-v.currentTime)<.01);if(a)a.r=radius();paint()}
$('trace').onchange=$('skeleton').onchange=()=>paint()
function paint(){
 const w=canvas.width,h=canvas.height,k=Math.max(1,Math.max(w,h)/520)
 ctx.clearRect(0,0,w,h)
 if(!file||abort)return
 const lime='#bcf561',blue='#56dfff',amber='#ffc27d'
 ctx.lineWidth=2*k;ctx.shadowColor='#000';ctx.shadowBlur=3*k
 function line(a,b,c){if(a&&b){ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
 function mark(p,c,r=3*k){if(p){ctx.strokeStyle=c;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.stroke()}}
 function text(p,label){if(p){ctx.fillStyle='white';ctx.font='bold '+14*k+'px sans-serif';ctx.fillText(label,p.x+6*k,p.y-6*k)}}
 if(data&&result){
  const i=nearest(playhead),f=data.frames[i],a=result.poses[i],s=data.settings.side
  if($('trace').checked)for(let j=1;j<data.frames.length;j++){
   const b=data.frames[j],prev=data.frames[j-1]
   if(result.rows[j]&&result.rows[j-1]&&b.t-prev.t<=.2)line(prev.bar,b.bar,j<=i?lime:'#bcf56166')
  }
  if(Math.abs(f.t-playhead)<.15){
   if($('skeleton').checked){
    for(const [u,b] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28],[27,31],[28,32]])line(a[u],a[b],blue)
    a.forEach((p,j)=>{if(j>=11&&p)mark(p,p.manual?amber:blue)})
    if(finite(result.angles[i].elbow))text(a[13+s],fmt(result.angles[i].elbow,0,'°'))
   }
   mark(f.bar,result.rows[i]&&!result.rows[i].interpolated?lime:amber,6*k)
  }
 }
 if(scale){line(scale.a,scale.b,amber);mark(scale.a,amber);mark(scale.b,amber)}
 if(mode==='scale')mark(ref[0],amber)
 for(const a of anchors)if(Math.abs(a.t-v.currentTime)<.025){mark(a,lime,a.r);mark(a,lime)}
}
function sync(){
 if(abort)return
 if(file){playhead=v.currentTime;$('seek').value=playhead;$('clock').textContent=fmt(playhead,3,' s');paint()}
 if(!data||!result)return
 const i=nearest(playhead)
 redraw?.(i)
 html('angles',`<small>Sample ${fmt(data.frames[i].t,3)} s</small>`+Object.entries(result.angles[i]).map(([key,x])=>`<div class="row"><span>${key}</span><b>${fmt(x,1,'°')}</b></div>`).join(''))
}
window.addEventListener('resize',sync)
function mass(){const m=kg(val('weight'),prefs.unit);return m>0&&m<=2000?m:null}
function changed(){
 if(!data)return
 Object.assign(data.settings,{exercise:$('exercise').value,mass:mass(),calibration:scale})
 dirty=true;render()
}
$('weight').onchange=$('exercise').onchange=changed
function busy(active){
 show('analyze',!active);show('busy',active)
 all('#desk button,#desk input,#desk select,header button,#tips').forEach(b=>{if(b.id!=='cancel')b.disabled=active})
 $('report').inert=active;guide()
}
on('cancel',()=>abort?.abort())
on('analyze',async()=>{
 if(!file||abort)return
 if($('weight').value&&!mass())return say('Enter a positive load up to 2000 kg or leave blank.')
 if(data&&dirty&&!confirm('Rerun and replace this unsaved report and its manual edits?'))return
 v.pause();mode='';abort=new AbortController();busy(true);$('progress').value=0;$('message').textContent='Starting…';$('busy').scrollIntoView({block:'nearest'})
 const {preset,pose,threshold,smoothing,minRange}=prefs
 const settings={exercise:$('exercise').value,mass:mass(),calibration:scale,threshold,smoothing,minRange,side:data?.settings.side??0}
 let success=false
 try{
  const from=val('from'),to=val('to')
  const marks=structuredClone(anchors.filter(a=>a.t<to))
  if(pose&&hosted&&!navigator.serviceWorker?.controller){
   throw Error('Pose needs the offline worker. Reload online in Safari or turn off pose to track just the bar.')
  }
  const samples=await analyzeVideo(v,{from,to,anchors:marks,preset,pose,signal:abort.signal,progress:(n,s)=>{$('progress').value=n;$('message').textContent=s}})
  abort.signal.throwIfAborted()
  const d={schema:1,id:crypto.randomUUID(),date:new Date().toISOString(),...samples,anchors:marks,settings}
  db.validate(d);analyze(d);data=d;savedClip=false;dirty=true;success=true
 }catch(e){say(e.name==='AbortError'?'Analysis cancelled':e.message)}
 finally{abort=null;busy(false);go(val('from'))}
 if(success){render();$('report').scrollIntoView({block:'start'})}
})
function download(body,ext){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type:ext==='json'?'application/json':'text/csv'}))
 a.download='motion-'+data.date.slice(0,10)+'.'+ext;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function detection(){
 const s=data?.settings||prefs
 modal('Detection settings',`<label>Minimum travel (% of frame height)<input type="number" id="minimum" step=".5" value="${s.minRange*100}"></label>
 <label>Minimum point score (0.1–1)<input type="number" id="threshold" step=".05" value="${s.threshold}"></label>
 <label>Smoothing radius (0–400 ms)<input type="number" id="smooth" value="${s.smoothing*1000}"></label><small>Applies to this report and future analyses. Reset manual reps to use new detected boundaries.</small>`,()=>{
  const x={minRange:val('minimum')/100,threshold:val('threshold'),smoothing:val('smooth')/1000}
  if(!(x.minRange>=.005&&x.minRange<=.6&&x.threshold>=.1&&x.threshold<=1&&x.smoothing>=0&&x.smoothing<=.4))throw Error('Use 0.5–60% travel and the displayed score and smoothing limits.')
  Object.assign(prefs,x);persist();if(data){Object.assign(data.settings,x);dirty=true;render()}
 })
}
function edit(i){
 const rows=structuredClone(data.edits??result.automatic),r=rows[i],keys=['start','low','end']
 modal(r?'Edit rep '+(i+1):'Add rep',keys.map((k,j)=>`<label>${['Start','Bottom','Finish'][j]} · seconds<input type="number" step=".001" id="${k}" value="${r?data.frames[r[k]].t:''}"></label>`).join('')+`<label>Status<select id="status">${['valid','assisted','failed','exclude'].map(s=>`<option ${r?.status===s?'selected':''}>${s}</option>`).join('')}</select></label><small>Times snap to nearby samples. Excluded, failed and assisted reps stay out of set metrics.</small>${r?'<button id="removeRep" class="danger">Delete rep</button>':''}`,()=>{
  const times=keys.map(val)
  if(times.some(t=>!finite(t)||t<data.meta.from-.25||t>data.meta.to+.25))throw Error('Enter three times within this analysis.')
  const [start,low,end]=times.map(nearest)
  const next=rows.filter((_,j)=>j!==i).concat({start,low,end,status:$('status').value,source:'manual'}).sort((a,b)=>a.start-b.start)
  if(next.some((a,j)=>j&&a.start<next[j-1].end))throw Error('Repetitions cannot overlap.')
  analyze({...data,edits:next});data.edits=next;dirty=true;render()
 })
 if(r)on('removeRep',()=>{rows.splice(i,1);data.edits=rows;dirty=true;dialog.close();render()})
}
function render(){
 if(!data)return
 result=analyze(data)
 stepLabel(2);show('report');html('report',report(data,result,prefs.unit,!!file))
 if(!file){
  $('report').insertAdjacentHTML('afterbegin','<div class="row wrap item">Report only · Attach the original clip to check overlays.<button id="attach">Attach video</button><input hidden type="file" id="original" accept="video/*"><button id="new">New analysis</button></div>')
  on('attach',()=>$('original').click());$('original').onchange=e=>{if(e.target.files[0]){load(e.target.files[0],true);render()}}
  on('new',()=>{if(discard())clear()})
 }
 redraw=chart(data,result,go)
 if($('fixGap'))on('fixGap',()=>{
  const gap=result.tracking.gaps.find(g=>!result.rows[g.start])||result.tracking.gaps[0]
  go(data.frames[gap.start].t);mode='target';guide();focusVideo()
 })
 if($('addScale'))on('addScale',()=>{mode='';$('calibrate').click()})
 if($('restartMark'))on('restartMark',()=>{
  go(data.meta.from);mode='target';guide();focusVideo()
  $('instruction').textContent='Tap a clear plate center to replace the first mark, then analyze again.'
 })
 if($('replay'))on('replay',()=>{go(data.meta.from);focusVideo();$('play').click()})
 $('side').selectedIndex=data.settings.side
 $('side').onchange=()=>{data.settings.side=$('side').selectedIndex;dirty=true;render()}
 all('[data-jump]').forEach(b=>b.onclick=()=>{go(+b.dataset.jump);$(file?'player':'charts').scrollIntoView()})
 all('[data-edit]').forEach(b=>b.onclick=()=>edit(+b.dataset.edit))
 on('filters',detection);on('add',()=>edit(-1))
 if($('automatic'))on('automatic',()=>{delete data.edits;dirty=true;render()})
 on('csv',()=>download(db.csv(result),'csv'));on('export',()=>download(db.exportAnalysis(data,result),'json'))
 on('save',()=>modal('Save on this device',`<p>This browser stores the report locally without app-level encryption. Browser cleanup can erase it. Export JSON for a backup.</p>${file?`<label class="tick"><input id="keep" type="checkbox" ${savedClip?'checked':''}>Keep the original video (${fmt(file.size/1e6,1)} MB)</label><small>Saving unchecked removes any previously stored clip for this record.</small>`:''}`,async()=>{
  const keep=!!$('keep')?.checked
  await db.save(data,keep?file:null);dirty=false;savedClip=keep;history();say('Saved to History')
 },'Save locally'))
 sync()
}
function restore(d,movie){
 if(!discard())return
 clear();data=d;delete d.results
 anchors=structuredClone(data.anchors);scale=d.settings.calibration
 $('exercise').value=d.settings.exercise;$('weight').value=d.settings.mass?+fmt(d.settings.mass/kg(1,prefs.unit),5):''
 playhead=d.frames[0].t;show('desk',!!movie);show('recent',false)
 if(movie){savedClip=true;load(movie,true)}
 page('workspace');render()
}
async function history(){
 let list=[],error=''
 try{list=await db.list()}catch{error='Browser database unavailable. Use JSON to keep your reports.'}
 const date=s=>new Date(s.date).toLocaleDateString()
 const loadText=s=>fmt(s.mass?s.mass/kg(1,prefs.unit):null,1,' '+prefs.unit)
 const open=s=>`<button class="text" data-open="${s.id}">${date(s)} · ${esc(s.exercise)}</button>`
 const empty=`<div class="panel pad empty"><i>${icon('clock')}</i><div><b>${error||'No saved analyses yet'}</b><p>Save a report to compare sets here.</p></div></div>`
 html('recent','<div class="heading"><h2>Recent analyses</h2><button class="text" id="viewAll">View history →</button></div>'+(list.length?'<div class="stack">'+list.slice(0,3).map(s=>`<div class="panel pad row wrap">${open(s)} <span>${loadText(s)} · ${s.count} reps</span></div>`).join('')+'</div>':empty))
 on('viewAll',()=>page('history'))
 html('history',`<div class="heading"><h1>History</h1><button id="import">Import JSON</button><input id="backup" type="file" hidden accept=".json,application/json"></div>
 ${list.length?`<div class="panel pad stack"><h2>Compare saved sets</h2><small>Newest first. Compare the same variation and similar views. Only scaled sets show physical speed and range. Strength estimates assume near-maximal effort.</small>
 <div class="scroll"><table><thead><tr><th>Analysis</th><th>Load</th><th>Reps</th><th>Mean m/s</th><th>ROM m</th><th>Loss</th><th>Estimated max</th><th></th></tr></thead><tbody>${list.map(s=>`<tr><td>${open(s)}</td><td>${loadText(s)}</td><td>${s.count}</td><td>${s.calibrated?fmt(s.speed):'—'}</td><td>${s.calibrated?fmt(s.rom):'—'}</td><td>${s.count>1?fmt(s.loss,1,'%'):'—'}</td><td>${s.complete===false?'Partial set':estimates(s.mass,s.count,prefs.unit)}</td><td><button class="danger" data-delete="${s.id}">Delete</button></td></tr>`).join('')}</tbody></table></div></div>`:empty}`)
 on('import',()=>$('backup').click())
 $('backup').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   if(f.size>32e6)throw Error('Choose a JSON file under 32 MB.')
   const d=db.importAnalysis(await f.text());d.id=crypto.randomUUID();restore(d,null);if(data===d)dirty=true
  }catch(err){say(err.message)}
 }
 all('[data-open]').forEach(b=>b.onclick=async()=>{
  try{const id=b.dataset.open;restore(db.validate(await db.get(id)),await db.clip(id))}catch(e){say(e.message)}
 })
 all('[data-delete]').forEach(b=>b.onclick=async()=>{
  if(confirm('Permanently delete this local report and its stored video?')){
   await db.erase(b.dataset.delete);if(data?.id===b.dataset.delete)clear();history()
  }
 })
}
function settings(){
 html('settings',`<div class="heading"><h1>Settings</h1></div><div class="pair">
 <div class="stack"><div class="panel pad stack"><h2>Preferences</h2>
 <label>Load unit<select id="massUnit"><option>lb</option><option>kg</option></select></label>
 <label>Reference length unit<select id="lengthUnit"><option value="m">Meters</option><option value="in">Inches</option></select></label>
 <label class="tick"><input type="checkbox" id="light">Light theme</label>
 <button id="detect">Detection settings</button><p>Change sampling quality and pose tracking in the workspace. Reports use SI or pixels.</p></div>
 <div class="panel pad stack"><h2>On-device models</h2><p>MediaPipe Pose Lite tracks one person. ${hosted?'Enabling pose or choosing Keep offline downloads verified files from Google and jsDelivr. They receive ordinary file requests only. Your video and measurements stay on this device.':'The browser retrieves the model and runtime from this site on first use.'} Fast samples up to 10 times/s, Balanced 18, Detail 30. No language model is installed.</p>
 <div id="cacheState" role="status">Checking offline support…</div><div class="row wrap"><button id="cache">Keep offline · 26 MB</button><button id="remove">Remove model cache</button></div></div></div>
 <div class="stack"><div class="panel pad stack"><h2>Storage & privacy</h2><p>No account, analytics or video upload. Reports include joint positions, target marks and load. Only store original clips with permission. Local data and JSON exports are unencrypted. Back up important reports before clearing browser data.</p><small id="usage"></small><button class="danger" id="wipe">Erase all reports, clips & preferences</button></div>
 <div class="panel pad stack"><h2>Install & use offline</h2><p>Open the app over HTTPS or localhost. In Safari on iPhone, choose Share → Add to Home Screen. Open the installed app online first. Keep the model offline in this window before disconnecting.</p><p>Browser and installed app storage may be separate. Test with a short clip. Use Fast mode if your phone gets warm or low on memory. Keep this page visible during processing.</p></div></div></div>`)
 $('light').checked=!!prefs.light;$('light').onchange=()=>{prefs.light=$('light').checked;persist();options()}
 $('massUnit').value=prefs.unit;$('massUnit').onchange=()=>units($('massUnit').value)
 $('lengthUnit').value=prefs.length;$('lengthUnit').onchange=()=>{prefs.length=$('lengthUnit').value;persist()}
 on('detect',detection)
 navigator.storage?.estimate?.().then(s=>$('usage').textContent=fmt(s.usage/1e6,1)+' MB used of '+fmt(s.quota/1e6,0)+' MB estimated for this origin.')
 on('wipe',async()=>{
  if(confirm('Permanently erase all Motion Lab reports, clips, preferences and unsaved work here?')){
   try{await db.erase();localStorage.removeItem(prefKey);location.reload()}catch(e){say(e.message)}
  }
 })
 for(const id of ['cache','remove'])on(id,()=>cache(id))
 cache('status')
}
async function cache(action){
 const el=$('cacheState')
 try{
  if(!navigator.serviceWorker||!registration)throw Error('Offline support unavailable. Reload online over HTTPS or localhost.')
  const reg=await navigator.serviceWorker.ready,channel=new MessageChannel()
  channel.port1.onmessage=({data:d})=>{
   el.textContent=d.error??(finite(d.progress)?'Caching '+fmt(d.progress*100,0,'%'):d.ready?'App and pose files cached':'App cached · full model cache absent')
   if(!finite(d.progress))channel.port1.close()
  }
  reg.active.postMessage(action,[channel.port2])
 }catch(e){el.textContent=e.message}
}
let registration
if(navigator.serviceWorker)navigator.serviceWorker.register('./sw.js').then(reg=>{
 registration=reg
 function update(){
  if(!reg.waiting||!navigator.serviceWorker.controller)return
  show('update')
  on('refresh',()=>{if(!abort&&discard()){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('update')}})
 }
 reg.onupdatefound=()=>reg.installing?.addEventListener('statechange',update);update()
}).catch(()=>say('Offline support unavailable'))
history()


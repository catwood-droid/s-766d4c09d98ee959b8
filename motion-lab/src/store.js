import {analyze,bench,finite} from './engine.js'
const positive=(x,max)=>finite(x)&&x>0&&x<=max
function assert(v){if(!v)throw Error('Unsupported or invalid Motion Lab data.')}
export function validate(d){
 assert(d?.schema===1&&Array.isArray(d.frames)&&d.frames.length>=3&&d.frames.length<=3000)
 const {meta:m,settings:s}=d
 assert(m&&s&&(!m.preset||typeof m.preset==='string')&&(!m.issue||typeof m.issue==='string')&&positive(m.width,16384)&&positive(m.height,16384)&&finite(m.from)&&m.from>=0&&positive(m.to,86400)&&m.to-m.from<=91&&m.to>m.from)
 assert(bench.variations.includes(s.exercise)&&[0,1].includes(s.side)&&(s.mass===null||positive(s.mass,2000))&&positive(s.threshold,1)&&positive(s.minRange,.6)&&finite(s.smoothing)&&s.smoothing>=0&&s.smoothing<=.4)
 const point=p=>p&&[p.x,p.y].every(x=>finite(x)&&Math.abs(x)<50000)
 const valid=p=>p===null||point(p)&&finite(p.q)&&p.q>=0&&p.q<=1&&(p.z==null||finite(p.z))
 for(const f of d.frames)assert(f&&finite(f.t)&&f.t>=m.from-.25&&f.t<=m.to+.25&&valid(f.bar)&&(f.pose===null||Array.isArray(f.pose)&&f.pose.length===33&&f.pose.every(valid)))
 assert(!s.calibration||s.calibration.confirmed===true&&point(s.calibration.a)&&point(s.calibration.b))
 assert(d.edits==null||Array.isArray(d.edits)&&d.edits.length<=150&&d.edits.every((r,i)=>r&&['valid','assisted','failed','exclude'].includes(r.status)&&(!i||r.start>=d.edits[i-1].end)))
 assert(typeof d.date==='string'&&Number.isFinite(Date.parse(d.date)))
 assert(typeof d.id==='string'&&/^[a-z0-9-]{4,80}$/i.test(d.id))
 assert(Array.isArray(d.anchors)&&d.anchors.length<=3000&&d.anchors.every(p=>point(p)&&finite(p.t)&&positive(p.r,2000)))
 return d
}
export function exportAnalysis(data,result=analyze(data)){
 return JSON.stringify({...data,results:{...result,poses:undefined},video:undefined})
}
export function importAnalysis(text){
 if(text.length>32e6)throw Error('Maximum import is 32 MB.')
 const d=JSON.parse(text,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsafe input key.');return v})
 validate(d);delete d.results;delete d.video
 analyze(d);return d
}
export function csv(result){
 const keys=['number','start','low','end','t','duration','eccentric','pause','concentric','rom','relativeRange','dx','net','path','mean','down','peak','downPeak','loss','work','power','q']
 return ['status,units,'+keys.join(','),...result.reps.map(r=>[r.usable?'valid':r.status==='valid'?'unreliable':r.status,result.calibration?'m':'px',...keys.map(k=>finite(r[k])?r[k]:'')].join(','))].join('\r\n')
}
const database=new Promise((resolve,reject)=>{
 const op=indexedDB.open('setbook-motion-lab-v1',1)
 op.onupgradeneeded=()=>{for(const name of ['records','clips','summaries'])op.result.createObjectStore(name)}
 op.onsuccess=()=>resolve(op.result);op.onerror=()=>reject(op.error)
})
database.catch(()=>{})
async function access(mode,fn){
 const db=await database
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(['records','clips','summaries'],mode)
  const request=fn(...['records','clips','summaries'].map(s=>tx.objectStore(s)))
  tx.oncomplete=()=>resolve(request?.result);tx.onabort=()=>reject(tx.error||Error('Browser storage unavailable'))
 })
}
export const list=()=>access('readonly',(r,c,s)=>s.getAll()).then(rows=>rows.sort((a,b)=>b.date.localeCompare(a.date)))
export const get=id=>access('readonly',r=>r.get(id))
export const clip=id=>access('readonly',(_,c)=>c.get(id))
export const erase=id=>access('readwrite',(...stores)=>{for(const s of stores)id?s.delete(id):s.clear()})
export async function save(data,video){
 validate(data)
 const result=analyze(data),id=data.id
 const summary={id,date:data.date,exercise:data.settings.exercise,mass:data.settings.mass,calibrated:!!result.calibration,...result.summaries}
 return access('readwrite',(r,c,s)=>{
  r.put({...data,results:{...result,poses:undefined}},id)
  s.put(summary,id)
  if(video)c.put(video,id);else if(video===null)c.delete(id)
 })
}

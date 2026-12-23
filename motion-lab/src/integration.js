import {validate} from './store.js'
import {analyze} from './engine.js'

// Call only after user review. The caller controls associations and persistence.
export function setSummary(record,{exerciseId,setId}){
 if(![exerciseId,setId].every(s=>typeof s==='string'&&s.length>0&&s.length<=128))throw Error('Provide exercise and set IDs.')
 const r=analyze(validate(record)),metric=!!r.calibration
 return {schema:'motion-set/1',exerciseId,setId,exercise:record.settings.exercise,
  analysisId:record.id,created:record.date,massKg:record.settings.mass,experimental:true,
  complete:r.tracking.complete,score:r.q,missingFraction:r.missing,scaleConfirmed:metric,
  reps:r.reps.filter(p=>p.usable).map(p=>({index:p.number,startSeconds:p.t,
   pressSeconds:p.concentric,durationSeconds:p.duration,meanMps:metric?p.mean:null,
   peakMps:metric?p.peak:null,rangeMeters:metric?p.rom:null,score:p.q})),
  observations:r.observations.map(({title,why,limit,rep,t,q})=>({title,why,limit,rep,t,q}))}
}

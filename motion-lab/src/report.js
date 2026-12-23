import {fmt} from './charts.js'
import {strength,kg,finite} from './engine.js'
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const metrics=pairs=>'<div class="metrics">'+pairs.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')+'</div>'
export function estimates(m,n,unit){
 const x=strength(m,n)
 return x?`Epley ${fmt(x.epley/kg(1,unit),1)} · Brzycki ${fmt(x.brzycki/kg(1,unit),1)} ${unit}`:'—'
}
const links={velocity:'https://pubmed.ncbi.nlm.nih.gov/21311352/',range:'https://pubmed.ncbi.nlm.nih.gov/20882947/',sticking:'https://pubmed.ncbi.nlm.nih.gov/20373201/'}
export function report(d,r,unit,hasVideo=true){
 const {meta:m,settings:s,frames:f}=d,{summaries:a,calibration:c}=r
 const u=c?'m':'px',v=u+'/s',pos=x=>fmt(x,c?3:1),vel=x=>fmt(x,c?2:1)
 const t=r.tracking,poseCount=f.filter(x=>x.pose).length
 const gap=t.gaps.find(g=>!r.rows[g.start])||t.gaps[0]
 const warn=!t.complete||r.missing>.08
 const runs=[]
 r.rows.forEach((p,i)=>{
  const kind=!p?'lost':p.interpolated?'estimated':'seen'
  if(runs.at(-1)?.kind===kind)runs.at(-1).size++
  else runs.push({kind,size:1})
 })
 const cards=r.reps.map((p,i)=>`<div class="repCard">
  <button class="repNumber" data-jump="${f[p.start].t}" aria-label="Go to rep ${i+1}">${i+1}</button>
  <div>${p.usable?`<b>${fmt(p.mean,c?2:1,' '+v)}</b><small>${fmt(p.duration,2,' s')} · ${c?fmt(p.rom*100,1,' cm'):fmt(p.rom,0,' px')} range</small>`:`<b>${esc(p.reason)}</b><small>Excluded from totals</small>`}</div>
  <button data-edit="${i}">Edit</button></div>`).join('')
 return `<div class="heading"><h2>Set review</h2><div class="row wrap"><button id="export">JSON</button><button id="csv">CSV</button><button id="save" class="primary">Save analysis</button></div></div>
 <div class="stack">
 <section class="panel pad trackReview ${warn?'needsCheck':''}">
 <div class="row"><h2>${!t.complete?'Partial bar track':warn?'Review bar path':a.count?'Bar path tracked':'Check rep boundaries'}</h2><b>${fmt(t.direct/f.length*100,t.direct===f.length?0:1,'%')} tracked</b></div>
 <div class="coverage" aria-label="Bar tracking across the clip">${runs.map(x=>`<i class="${x.kind}" style="flex:${x.size}"></i>`).join('')}</div>
 <small>${t.direct} of ${f.length} samples tracked · ${t.missing} missing · ${t.bridged} estimated</small>
 ${gap?`<p>${t.recovered?'The tracker found the bar again. ':''}Check the gap at ${fmt(gap.time,2)} s. If the bar is hidden, move forward until you can mark the same spot.</p>`:''}
 ${!a.count&&hasVideo?'<p>Try the center of a plate stack instead of the bar between your hands. Trim out the unrack and rerack.</p>':''}
 ${!t.complete?'<p class="notice">Only complete reps are listed. Set velocity loss and max estimates are paused until the bar path is clearer.</p>':''}
 ${!c?'<p>Distances use pixels. Add a known length to see centimeters and m/s.</p>':''}
 ${m.issue?'<div class="notice">'+esc(m.issue)+'</div>':''}
 <div class="row wrap">${hasVideo?`${gap?`<button class="primary" id="fixGap">Fix at ${fmt(gap.time,2)} s</button>`:''}${!c?'<button id="addScale">Set scale</button>':''}${!a.count?'<button id="restartMark">Mark again</button>':''}<button id="replay">Replay</button>`:gap?'<small>Attach your original video to fix tracking.</small>':''}</div>
 <details><summary>Tracking details</summary><div class="stack">
 <p>Pose found in ${poseCount} of ${f.length} samples. Target score ${fmt(r.q)} measures average match quality. The line shows direct matches in green, estimates in blue and missing samples in orange.</p>
 ${c?`<p>${c.quality} · ${fmt(c.scale*1000,3)} mm/px. A 2 px reference error changes scale by about ${fmt(c.relativePixelSensitivity*100,1)}%. Perspective adds uncertainty.</p>`:''}
 <p>${m.seekFrames?'Approximate timestamps for '+fmt(m.seekFrames,0)+' of '+f.length+' samples. ':''}Use normal-speed video for timing. Check for assisted reps and camera movement.</p>
 <small>${esc(m.preset)} · ${fmt(m.ms/1000)} s elapsed · ${fmt(m.fps,1)} samples/s processed · ${fmt(m.decode/1000)} s seeking · ${fmt(m.modelMs,0,' ms')} model startup · ${fmt(m.duplicate,0)} repeated or out-of-order samples skipped. ${d.anchors.length} target marks. ${d.edits?'Manual rep list.':'Automatic rep list.'}</small>
 <button id="filters">Tune detection</button></div></details></section>
 ${a.count?metrics([['Included reps',a.count],['Mean range',fmt(c?a.rom*100:a.rom,1,c?' cm':' px')],['Mean press',fmt(a.speed,c?2:1,' '+v)],['Velocity loss',fmt(a.loss,1,'%')]]):''}
 <div class="panel pad stack">
 <div class="row wrap"><h2>Repetitions</h2><button id="add">Add rep</button>${d.edits?'<button id="automatic">Reset to detected</button>':''}</div>
 ${cards?`<div class="repCards">${cards}</div>`:'<p>No complete reps detected. Check the bar path or add a rep using the start, bottom and finish times.</p>'}
 <details><summary>Detailed measurements</summary>
 ${!r.reps.length?'<p>No complete cycle detected. Check the target and minimum travel or mark the top, bottom and finish by hand.</p>':`<div class="scroll"><table><thead><tr><th>Rep</th><th>Status</th><th>Range ${u}</th><th>Mean ${v}</th><th>Peak ${v}</th><th>Loss</th><th>Down / pause / up s</th><th>Total s</th><th>Down mean / peak ${v}</th><th>ROM / height</th><th>Drift ${u}</th><th>Path ${u}</th><th>Work J</th><th>Power W</th><th>Score</th><th>Sticking region</th></tr></thead>
 <tbody>${r.reps.map((p,i)=>`<tr><td><button data-jump="${f[p.start].t}">${i+1} · ${fmt(f[p.start].t)} s</button></td><td>${esc(p.reason||'Valid')}</td>
 ${p.usable?`<td>${pos(p.rom)}</td><td>${vel(p.mean)}</td><td>${vel(p.peak)}</td><td>${fmt(p.loss,1,'%')}</td><td>${[p.eccentric,p.pause,p.concentric].map(x=>fmt(x)).join(' / ')}</td><td>${fmt(p.duration)}</td><td>${vel(p.down)} / ${vel(p.downPeak)}</td><td>${fmt(p.relativeRange*100,1,'%')}</td><td>${pos(p.dx)}</td><td>${pos(p.path)}</td><td>${fmt(p.work,1)}</td><td>${fmt(p.power,1)}</td><td>${fmt(p.q)}</td><td>${p.stick?`<button data-jump="${p.stick.t}">${fmt(p.stick.position,0,'%')} · ${fmt(p.stick.duration)} s · ${vel(p.stick.speed)} ${v}</button>`:'—'}</td>`:'<td colspan="14">Omitted from summaries</td>'}</tr>`).join('')}</tbody></table></div>`}
 <small>All distances are projected. Drift is horizontal movement from bottom to finish. Work and power estimate the load’s gain in gravitational energy and its rate during the press.</small></details>
 <details><summary>Set details & strength estimates</summary><p>${fmt(a.duration)} s estimated time under tension from movement in included reps (no direct muscle measurement) · ${fmt(a.work,1,' J')} total external lift work · ${fmt(a.spread,3,' '+u)} drift spread · ${fmt(a.lockout,3,' '+u)} spread in start-to-finish height change.</p>
 <p>${!t.complete?'Complete the bar track before estimating a max.':a.count&&s.mass&&a.count<=10?estimates(s.mass,a.count,unit):'Enter a total load and include 1–10 completed reps for a formula comparison.'}</p><small>Estimates assume a near-maximal set with all unassisted reps counted. Method disagreement is not a confidence interval. A single rep shows only the entered load. Do not attempt a maximum based on these estimates.</small></details>
 </div>
 <div class="panel pad stack" id="charts"></div>
 <div class="pair"><div class="panel pad stack"><div class="row"><h2>Projected angles</h2><select class="tight" id="side" aria-label="Body side"><option>Left</option><option>Right</option></select></div><div id="angles"></div><small>For side views only. 2D angles in degrees. Torso and forearm use tilt from screen vertical. Missing landmarks are omitted. Check the visible side on mirrored footage.</small></div>
 <div class="panel pad stack"><h2>Observations</h2>
 ${r.observations.map(o=>`<div class="item"><b>${esc(o.title)}</b><p>${esc(o.why)} ${esc(o.limit)}</p><small>${o.rep?`<button class="text" data-jump="${o.t}">Rep ${o.rep} · ${fmt(o.t)} s</button>`:'Whole set'} · Score ${fmt(o.q)} · ${links[o.source]?`<a href="${links[o.source]}" target="_blank" rel="noreferrer">Research context</a>`:'Measurement check'}</small></div>`).join('')||'<p>No rule flagged this set. This does not assess safety or technique.</p>'}
 <small>Experimental rules. Consider your build, setup, variation and training goal. No diagnosis or muscle-specific conclusions.</small></div></div></div>`
}

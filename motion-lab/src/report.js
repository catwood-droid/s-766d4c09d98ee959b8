import {fmt} from './charts.js'
import {strength,kg,finite} from './engine.js'
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const metrics=pairs=>'<div class="metrics">'+pairs.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')+'</div>'
export function estimates(m,n,unit){
 const x=strength(m,n)
 return x?`Epley ${fmt(x.epley/kg(1,unit),1)} · Brzycki ${fmt(x.brzycki/kg(1,unit),1)} ${unit}`:'—'
}
const links={velocity:'https://pubmed.ncbi.nlm.nih.gov/21311352/',range:'https://pubmed.ncbi.nlm.nih.gov/20882947/',sticking:'https://pubmed.ncbi.nlm.nih.gov/20373201/'}
export function report(d,r,unit){
 const {meta:m,settings:s,frames:f}=d,{summaries:a,calibration:c}=r
 const u=c?'m':'px',v=u+'/s',pos=x=>fmt(x,c?3:1),vel=x=>fmt(x,c?2:1)
 return `<div class="heading"><h2>Set review</h2><div class="row wrap"><button id="export">JSON</button><button id="csv">CSV</button><button id="save" class="primary">Save analysis</button></div></div>
 <div class="stack">
 ${metrics([['Included reps',a.count],['Mean range',fmt(c?a.rom==null?null:a.rom*100:a.rom,1,c?' cm':' px')],['Mean press',fmt(a.speed,c?2:1,' '+v)],['Last vs best',a.count>1?fmt(a.loss,1,'% loss'):'—'],['Target score',fmt(r.q,2)]])}
 <div class="panel pad stack"><div class="row wrap"><h2>Tracking review</h2><button id="filters">Tune detection</button></div>
 ${m.issue?'<div class="notice">'+esc(m.issue)+'</div>':''}
 <p>${f.length} samples · ${f.filter(x=>x.pose).length} with pose · ${fmt(r.missing*100,1)}% of target samples missing or interpolated. Scores indicate match quality, not probability.</p>
 <p class="notice">${c?c.quality+' · '+fmt(c.scale*1000,3)+' mm/px · a 2 px length error changes scale by roughly '+fmt(c.relativePixelSensitivity*100,1)+'%. Perspective error is additional.':'Uncalibrated · Pixel units only. Set scale on the video for physical estimates.'}
 ${m.seekFrames?fmt(m.seekFrames,0)+' samples use approximate seek times.':''} File time includes any slow-motion edits. Check the path, rep boundaries and assisted reps before interpreting results.</p>
 <details><summary>Processing details</summary>${esc(m.preset)} · ${fmt(m.ms/1000)} s elapsed · ${fmt(m.fps,1)} samples/s processed · ${fmt(m.decode/1000)} s seeking · ${fmt(m.modelMs,0,' ms')} model startup · ${fmt(m.duplicate,0)} duplicate or out-of-order timestamps skipped. ${d.anchors.length} target marks. ${d.edits?'Manual rep list.':'Automatic rep list.'}</details></div>
 <div class="panel pad stack" id="charts"></div>
 <div class="panel pad stack">
 <div class="row wrap"><h2>Repetitions</h2><button id="add">Add rep</button>${d.edits?'<button id="automatic">Reset to detected</button>':''}</div>
 ${!r.reps.length?'<p>No complete cycle detected. Check the target and minimum travel or mark the top, bottom and finish by hand.</p>':`<div class="scroll"><table><thead><tr><th>Rep</th><th>Status</th><th>Range ${u}</th><th>Mean ${v}</th><th>Peak ${v}</th><th>Loss</th><th>Down / pause / up s</th><th>Total s</th><th>Down mean / peak ${v}</th><th>ROM / height</th><th>Drift ${u}</th><th>Path ${u}</th><th>Work J</th><th>Power W</th><th>Score</th><th>Sticking region</th></tr></thead>
 <tbody>${r.reps.map((p,i)=>`<tr><td><button data-jump="${f[p.start].t}">${i+1} · ${fmt(f[p.start].t)} s</button></td><td><button data-edit="${i}">${esc(p.reason||'Valid')} · Edit</button></td>
 ${p.usable?`<td>${pos(p.rom)}</td><td>${vel(p.mean)}</td><td>${vel(p.peak)}</td><td>${fmt(p.loss,1,'%')}</td><td>${[p.eccentric,p.pause,p.concentric].map(x=>fmt(x)).join(' / ')}</td><td>${fmt(p.duration)}</td><td>${vel(p.down)} / ${vel(p.downPeak)}</td><td>${fmt(p.relativeRange*100,1,'%')}</td><td>${pos(p.dx)}</td><td>${pos(p.path)}</td><td>${fmt(p.work,1)}</td><td>${fmt(p.power,1)}</td><td>${fmt(p.q)}</td><td>${p.stick?`<button data-jump="${p.stick.t}">${fmt(p.stick.position,0,'%')} · ${fmt(p.stick.duration)} s · ${vel(p.stick.speed)} ${v}</button>`:'—'}</td>`:'<td colspan="14">Omitted from summaries</td>'}</tr>`).join('')}</tbody></table></div>`}
 <small>All distances are projected. Drift is horizontal movement from bottom to finish. Work and power estimate the load’s gain in gravitational energy and its rate during the press.</small>
 <details><summary>Set details & strength estimates</summary><p>${fmt(a.duration)} s estimated time under tension from movement in included reps (no direct muscle measurement) · ${fmt(a.work,1,' J')} total external lift work · ${fmt(a.spread,3,' '+u)} drift spread · ${fmt(a.lockout,3,' '+u)} spread in start-to-finish height change.</p>
 <p>${a.count&&s.mass&&a.count<=10?estimates(s.mass,a.count,unit):'Enter a total load and include 1–10 completed reps for a formula comparison.'}</p><small>Estimates assume a near-maximal set with all unassisted reps counted. Method disagreement is not a confidence interval. A single rep shows only the entered load. Do not attempt a maximum based on these estimates.</small></details>
 </div>
 <div class="pair"><div class="panel pad stack"><div class="row"><h2>Projected angles</h2><select class="tight" id="side" aria-label="Body side"><option>Left</option><option>Right</option></select></div><div id="angles"></div><small>2D angles in degrees. Torso and forearm use tilt from screen vertical. Missing landmarks are omitted. Check the visible side on mirrored footage.</small></div>
 <div class="panel pad stack"><h2>Observations</h2>
 ${r.observations.map(o=>`<div class="item"><b>${esc(o.title)}</b><p>${esc(o.why)} ${esc(o.limit)}</p><small>${o.rep?`<button class="text" data-jump="${o.t}">Rep ${o.rep} · ${fmt(o.t)} s</button>`:'Whole set'} · Score ${fmt(o.q)} · ${links[o.source]?`<a href="${links[o.source]}" target="_blank" rel="noreferrer">Research context</a>`:'Measurement check'}</small></div>`).join('')||'<p>No rule flagged this set. This does not assess safety or technique.</p>'}
 <small>Experimental rules. Consider your build, setup, variation and training goal. No diagnosis or muscle-specific conclusions.</small></div></div></div>`
}

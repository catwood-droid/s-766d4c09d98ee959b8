'use strict';
const BodyLab=(()=>{
 const D=BodyData,P=BodyProfile,M=Mechanics;
 const compatible=(m,e)=>m.kind==='basic'||m.kind==='hold'?[]:D.needed(m);
 const snap=r=>({
  length:r.c.length,travel:r.travel,arm:r.peak?.arm,torque:r.peak?.tau,work:r.positive,power:r.power,range:r.c.range,force:r.force,
  degrees:r.m.kind==='arc'?Math.abs(r.c.end-r.c.start)*r.c.range/100:null,vertical:r.rows.length?r.rows.at(-1).y-r.rows[0].y:null
 });
 const metrics=[['length','Joint to load','cm',100],['arm','Arm at peak','cm',100],['torque','Peak torque','N·m'],['force','Resistance','N'],['travel','Path length','cm',100],['vertical','Vertical change','cm',100],['degrees','Sweep','°'],['range','Range','%'],['work','Work / rep','J'],['power','Mean power','W']];
 const number=(v,k=1)=>Number.isFinite(v)?D.round(v*k):'—';
 const curve=r=>r.rows.map(x=>+(r.peak?x.tau:x.work).toFixed(5));
 const label=x=>D.fields[x.type].name+(x.side?' · '+x.side:'')+' · '+P.fmt(x.value,D.fields[x.type])+' · '+x.date;
 function compare(a,b,old,now,original=false){
  const first=original?'Original':'Reference',last=original?'Updated':'Personal';
  const chart=old.length>1&&now.length>1&&feature('curve');
  const max=Math.max(1e-8,...old,...now);
  const points=arr=>arr.map((v,i)=>(12+296*i/(arr.length-1))+','+(132-115*v/max)).join(' ');
  const key=Number.isFinite(a.torque)?'torque':'work',diff=a[key]?(b[key]/a[key]-1)*100:null;
  return '<div class="bpCompare"><table><thead><tr><th>Model</th><th>'+first+'</th><th>'+last+'</th></tr></thead><tbody>'+
   metrics.filter(([k])=>Number.isFinite(b[k])&&(k!=='torque'&&k!=='arm'||feature('torque'))&&(k!=='work'||feature('workCalc'))&&(k!=='power'||feature('powerCalc'))).map(([k,n,u,f])=>'<tr><td>'+n+' · '+u+'</td><td>'+number(a[k],f)+'</td><td>'+number(b[k],f)+'</td></tr>').join('')+
   '</tbody></table>'+(chart?'<svg role="img" aria-label="Models over the same fraction of motion" viewBox="0 0 320 154"><path d="M12 10V132H308" stroke="currentColor" opacity=".3" fill="none"/><polyline fill="none" stroke="#8995af" stroke-width="3" stroke-dasharray="5 4" points="'+points(old)+'"/><polyline stroke="#4a63f5" fill="none" stroke-width="2.7" points="'+points(now)+'"/><g font-size="10" fill="currentColor"><text x="10" y="149">0%</text><text x="282" y="149">100%</text></g></svg>'+note((key==='torque'?'External moment (N·m)':'Accumulated work (J)')+' · '+first+' dashed, '+last.toLowerCase()+' solid. Same load and motion fraction.'):'')+
   (diff==null?'':note((key==='torque'?'Peak external torque':'Positive work')+' changes by '+(diff>0?'+':'')+D.round(diff)+'% with this geometry. This does not rank strength or predict muscle growth.'))+'</div>'
 }
 function current(e,date,side,defaults){
  const m=M.model(e);
  return feature('bpUse')&&compatible(m,e).length?D.resolve(P.profile(),m,side,date,defaults,P.allowed):{values:{...defaults},refs:{},inputs:[],changed:[]}
 }
 function editor(e,m,date,side,defaults){
  const options=compatible(m,e),active=feature('bpUse')&&options.length>0;
  const chosen=['Left','Right'].includes(side)?side:P.profile().dominant||'Right';
  let when=date||today(),limb=chosen,auto=current(e,when,limb,defaults),manual=new Set();
  const geometry=['arm','length','travel'];
  function info(){
   if(!active)return '';
   const refs=auto.refs;
   const desc=geometry.filter(k=>defaults[k]!=null).map(k=>{
    const input=$('ml'+k),v=manual.has(k)&&input?+input.value*(k==='arm'?2.54:1):auto.values[k]*100;
    const source=manual.has(k)?'Exercise override':refs[k]||(k==='length'&&defaults.length!==M.defaults(e).length?'Height estimate':'Reference');
    return '<div class="bpKV"><span>'+({length:'Joint to load',arm:'Hip offset',travel:'Travel'})[k]+' · '+D.round(v)+' cm</span><b>'+esc(source)+'</b></div>'
   }).join('');
   return (feature('bpSource')?desc+auto.inputs.map(x=>'<small>'+esc(label(x))+'</small>').join(''):'')+
    (date&&date!==today()?note(when===date?'As of '+date+'. Later readings excluded.':'Historical scenario using current measurements.'):'')+
    (auto.values.chain?note('Illustrative joint angles with reference lengths for missing segments. Editing hip offset or travel switches to manual path geometry.'):'')+
    (m.joint==='Knee'?note('Pad radius assumes 90% of the shank. Enter the actual knee-to-pad distance if known.'):'')
  }
  function html(){
   if(!feature('bp'))return '';
   if(!active){
    const bodyweight=/pull_up|push_up|chin_up/.test(e.id)&&feature('bpUse')&&feature('bpMass')&&P.latest(D.fields.weight,'',when);
    return (bodyweight?note('Bodyweight reference · '+P.fmt(bodyweight.value,D.fields.weight)+' on '+bodyweight.date+'. Support and load sharing are unknown.'):'')+
    note(!feature('bpUse')?'Personalization off · using the reference model.':'This model has no compatible segment geometry.')+act('tab:body','Body Profile','link')
   }
   return '<div class="bpModel"><b>Body Profile</b>'+select('mlSide','Model side',['Left','Right'],limb)+
    (date&&date!==today()?select('mlAsOf','Measurements',[[date,'Through workout date'],[today(),'Current measurements']],when):'')+
    '<div id="bpBasis"></div>'+act('bpImprove','Improve model accuracy','link')+'</div>'
  }
  function refresh(k,set){
   if(!active)return;
   const reset=['Side','AsOf','set'].includes(k);
   if(reset){
    if(k==='set'&&['Left','Right'].includes(set?.side))$('mlSide').value=set.side;
    limb=val('mlSide');when=$('mlAsOf')?val('mlAsOf'):when;auto=current(e,when,limb,defaults);
    for(const id of geometry){
     const input=$('ml'+id);
     if(input&&!manual.has(id)&&auto.values[id]!=null)input.value=+(auto.values[id]*(id==='arm'?1/.0254:100)).toFixed(6)
    }
   }
   if(geometry.includes(k))manual.add(k);
   if(k==='height')manual.add('length');
   if($('bpBasis'))$('bpBasis').innerHTML=info()
  }
  function settings(c,otherSide){
   if(!active)return c;
   const model=otherSide&&otherSide!==limb?current(e,when,otherSide,defaults):auto;
   for(const k of [...geometry,'chain','proximal'])if(!manual.has(k))c[k]=model.values[k];
   if(manual.has('arm')||manual.has('travel'))delete c.chain;
   return c
  }
  function output(result,w,r,u){
   if(!active||!result.rows.length)return '';
   const baseline={...result.c};
   for(const k of geometry)baseline[k]=defaults[k];
   delete baseline.chain;delete baseline.proximal;
   const reference=M.run(e,w,r,u,baseline);
   const original=snap(result),values=curve(result);
   const manualKeys=[...manual];
   commands.bpSaveModel=()=>{
    const p=P.profile(),analysis={version:1,exercise:e.id,date:today(),asOf:when,side:limb,inputs:auto.inputs,settings:result.c,reference:defaults,outputs:original,load:w,reps:r,unit:u,manual:manualKeys,curve:values,assumptions:'Quasi-static external load only. Fixed path angles, anchor and lifting time as shown.'};
    if(P.commit({...p,analyses:[analysis,...p.analyses]})){toast('Snapshot saved in Body Profile');$('bpSaveResult').textContent='Snapshot saved';$('bpSaveResult').disabled=true}
   };
   return box('Model comparison',(feature('bpReference')?compare(snap(reference),original,curve(reference),values):'')+
    note('External resistance only. Limb mass and internal muscle forces are excluded. Saving freezes the geometry, assumptions and results for this set.')+
    '<button type="button" class="soft wide" id="bpSaveResult" data-do="bpSaveModel">Save calculation</button>')
  }
  function improve(){
   const ds=options.map(k=>D.fields[k]).filter(P.allowed);
   modal('Improve model accuracy',note('Optional inputs for '+e.name+'. Record the selected side. Reopen this exercise after saving.')+
   (m.cable?note('Check the pulley ratio and anchor position too.'):m.kind==='hip'?note('The model assumes a reference stance and joint angles. Actual depth and bar path will vary.'):m.family==='press'?note('Shoulder width is a grip reference only. Travel is scaled from straight reach.'):note('A direct grip measure includes the hand. Segment sums assume alignment.'))+
   ds.map(d=>{const x=P.latest(d,d.both?limb:'',when);return sections([['bpGuide:'+d.id,d.name,(x?P.fmt(x.value,d)+' · ':'')+d.use]])}).join('')+act('tab:body','Open Body Profile','soft'))
  }
  if(active)commands.bpImprove=improve;
  return {base:auto.values,html,refresh,settings,output}
 }
 function saved(){
  const list=P.profile().analyses;
  return list.length?'<h3>Saved calculations</h3>'+list.map((a,i)=>sections([['bpSaved:'+i,db[a.exercise]?.name||'Exercise',a.date+' · '+a.side+' · '+a.load+' '+a.unit]])).join(''):''
 }
 function showSaved(i,mode){
  if(!feature('bpUse'))return;
  const p=P.profile(),a=p.analyses[+i];if(!a||!Object.hasOwn(db,a.exercise))return;
  const e=db[a.exercise],old=a.outputs;
  let view=stats(Object.fromEntries(metrics.filter(([k])=>Number.isFinite(old[k])).map(([k,n,u,f])=>[n,number(old[k],f)+' '+u])))+
    note('Model v1 · '+a.date+' · measurements through '+a.asOf+' · '+a.side+' · '+a.load+' '+a.unit+' × '+a.reps)+note(a.assumptions)+a.inputs.map(x=>note(label(x))).join('')+
    '<details class="bpMore"><summary>Original geometry · SI and degrees</summary><pre>'+esc(JSON.stringify(a.settings,null,2))+'</pre></details>';
  if(mode){
   try{
    const model=current(e,today(),a.side,a.reference),c={...a.settings};
    for(const k of ['chain','proximal','arm','travel','length'])if(!a.manual.includes(k))c[k]=model.values[k];
    if(a.manual.includes('arm')||a.manual.includes('travel'))delete c.chain;
    const now=M.run(e,a.load,a.reps,a.unit,c),o=snap(now);
    view=note('Current measurements with original resistance, manual overrides and timing. The saved calculation is unchanged.')+model.inputs.map(x=>note(label(x))).join('')+
    (mode==='compare'?compare(old,o,a.curve,curve(now),true):stats(Object.fromEntries(metrics.filter(([k])=>Number.isFinite(o[k])).map(([k,n,u,f])=>[n,number(o[k],f)+' '+u]))))
   }catch{view=note('This set cannot be recalculated with the available geometry.')}
  }
  modal(e.name,flex(act('bpSaved:'+i,'View original calculation','soft')+act('bpSaved:'+i+':current','Recalculate using current measurements','soft')+(feature('bpReference')?act('bpSaved:'+i+':compare','Compare original and updated','soft'):''))+view+act('bpForget:'+i,'Delete calculation','link'))
 }
 Object.assign(commands,{bpSaved:showSaved,bpForget:i=>{
  const p=P.profile();if(confirm('Delete this saved calculation?')&&P.commit({...p,analyses:p.analyses.filter((_,j)=>j!==+i)})){closeDialog();show(page)}
 }});
 return {editor,current,saved}
})();

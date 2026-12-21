'use strict';
const BodyProfile=(()=>{
 const D=BodyData,A=BodyArt,F=D.fields,profile=()=>state.bodyProfile||D.init();
 const allowed=d=>feature('bp')&&feature(({mass:'bpMass',segment:'bpLengths',loop:'bpTape',base:'bp'})[d.kind]);
 const available=()=>D.list.filter(allowed);
 const scale=(d,p=profile())=>d.kind==='mass'?(p.mass||unit()):(p.length|| (unit()==='kg'?'cm':'in'));
 const fmt=(x,d,diff=false)=>D.display(x,scale(d),diff);
 const latest=(d,side='',date=today())=>D.series(profile(),d.id,side,date).at(-1);
 const recent=()=>D.sorted(profile().entries.filter(x=>allowed(F[x.type]))).reverse();
 const label=x=>(x.side?x.side+' · ':'')+F[x.type].name;
 const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('-');
 const references=[
 ['CDC · NHANES anthropometry','https://wwwn.cdc.gov/nchs/data/nhanes/public/2021/manuals/2021-Anthropometry-Procedures-Manual-508.pdf','Standing height, scale setup and relaxed arm midpoint technique.'],
 ['WHO · STEPS physical measurements','https://www.who.int/docs/default-source/ncds/ncd-surveillance/steps/steps-manual.pdf#page=192','Waist at the rib–crest midpoint and hips at maximum buttock girth.'],
 ['ANSUR II · Measurer’s handbook','https://mreed.umtri.umich.edu/Anthro/Hotzman_2011_ANSURIII_Measurements_a548497.pdf','Breadths, circumferences, seated dimensions, span, grips, hands and feet.'],
 ['KIT · Anthropometric measurements','https://motion-database.humanoids.kit.edu/anthropometric_table/','Segment landmark examples. KIT uses some different end points, including the ulnar wrist.'],
 ['OpenStax · Rotational motion','https://openstax.org/books/physics/pages/6-3-rotational-motion','External torque and lever geometry.']
 ];
 const sources=()=>'<details class="bpMore"><summary>Methods & scientific references</summary>'+note('These home procedures adapt anthropometry methods. Grip centers, thumb-side wrist, expanded chest, navel, ankle projection and model angles are Setbook conventions. External landmarks only approximate joint centers. Keep the same technique for each reading.')+references.map(([n,url,t])=>'<p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+esc(n)+' ↗</a><br>'+esc(t)+'</p>').join('')+'</details>';
 const basics=()=>'<details class="bpMore"><summary>How to measure</summary>'+note('Measure before exercise, at the same time and in the same posture. Use the same landmarks on bare skin or consistently thin clothing. Ask a helper for difficult points.')+note('Wrap a flexible nonstretch tape level around your body or perpendicular to a limb. Leave the skin uncompressed. Use a rigid ruler for a straight distance between bone landmarks. A loop around a limb cannot replace its length.')+note('Take two or three readings. If they differ substantially, check the landmarks and repeat. The average tool keeps the range as an indication of repeatability.')+sources()+'</details>';
 const link=(cmd,title,hint)=>sections([[cmd,title,hint]]);
 function commit(p){
  if(!D.valid(p)){toast('Check the entries and try again.');return false}
  const old=state.bodyProfile;
  state.bodyProfile=p;if(persist())return true;
  if(old)state.bodyProfile=old;else delete state.bodyProfile;
  toast('Could not save. Check storage or other open tabs.');return false
 }
 function frame(id,content){
  const tabs=[['overview','Overview'],['measure','Measurements'],...feature('bpHistory')?[['progress','Progress']]:[],...['bpSides','bpRatios'].some(feature)?[['compare','Compare']]:[]];
  panel('Body Profile','<div class="bp"><div class="bpTabs">'+tabs.map(([k,v])=>'<button type="button" data-do="bpTab:'+k+'" aria-pressed="'+(id===k)+'">'+v+'</button>').join('')+'</div>'+content+'</div>',act('bpRecord','＋ Record','primary'));
 }
 function complete(){
  const a=available().filter(d=>d.kind==='segment'||d.id==='height');
  const has=d=>D.sides(d).some(side=>latest(d,side));
  const n=a.filter(has).length;
  return '<div class="bpMeter"><b>'+n+' of '+a.length+' dimensions</b><progress value="'+n+'" max="'+a.length+'"></progress></div>'+note('One side counts as recorded. This measures coverage only.')+
   '<details class="bpMore"><summary>Which models benefit?</summary>'+a.map(d=>link('bpGuide:'+d.id,(has(d)?'✓ ':'○ ')+d.name,d.use)).join('')+'</details>'
 }
 function overview(){
  const p=profile(),last=recent()[0],count=new Set(p.entries.filter(x=>allowed(F[x.type])).map(x=>x.type)).size;
  frame('overview','<div class="bpHero"><div><small>PRIVATE · ON THIS DEVICE</small><h2>'+(count?count+' measurements tracked':'Start with one measurement')+'</h2><p>'+esc(last?label(last)+' · '+fmt(last.value,F[last.type])+' · '+pretty(last.date):'Choose what matters to you. Skip any field and add more whenever you like.')+'</p>'+act('bpSession','Guided session →')+'</div><div>'+BodyArt.plate(F.breadth,'')+'</div></div>'+
  cols('<div>'+box('Your measurements',link('bpTab:measure','How to Measure','Explore seven views and placement guides')+available().filter(d=>d.group==='Basics').map(d=>item(d)).join('')+link('bpPreferences','Side & display units',p.dominant||'No preferred side'))+
  (feature('bpHistory')?box('Recent readings',recent().slice(0,4).map(x=>entry(x)).join('')||note('Record one reading to start a timeline.')):'')+'</div><div>'+
  (feature('bpLengths')?box('Biomechanical dimensions',complete()):'')+
  box('Setbook Lab',note(feature('bpUse')?'Personalized dimensions are on. Compatible models use your measurements by date.':'Personalization is off. Enable it separately under Customize Setbook → Personalized Lab.')+act('layout','Customize Setbook','soft')+act('tab:lab','Open Lab','link')+(feature('bpUse')?BodyLab.saved():''))+'</div>'))
 }
 function item(d){
  const old=D.sides(d).map(s=>latest(d,s)).filter(Boolean);
  return link('bpGuide:'+d.id,d.name,old.length?old.map(x=>(x.side?x.side+' ':'')+fmt(x.value,d)).join('   ·   '):d.use)
 }
 function preferences(){
  const p=profile();formBox('Body Profile preferences',select('bpDominant','Preferred side',[['','No preference'],'Left','Right'],p.dominant)+note('Used to choose a starting side in Lab. Either side can be selected.')+select('bpUnit','Length display',[['in','Inches'],['ft','Feet and inches'],['cm','Centimeters'],['mm','Millimeters']],scale(F.height))+select('bpMass','Bodyweight display',['lb','kg'],scale(F.weight)),()=>{
   if(commit({...p,dominant:val('bpDominant'),length:val('bpUnit'),mass:val('bpMass')})){closeDialog();overview()}
  })
 }
 function measurements(view='Front'){
  const ds=available(),sections=[...new Set(ds.map(d=>d.group))];
  frame('measure',box('How to Measure',basics()+select('bpView','Illustration',A.views,view)+'<div id="bpMap"></div>')+
   '<h2>Personal information</h2>'+box('',ds.filter(d=>d.group==='Basics').map(item).join('')+link('bpPreferences','Dominant side',profile().dominant||'No preference'))+
   ['loop','segment'].map(k=>!ds.some(d=>d.kind===k)?'':'<h2>'+(k==='loop'?'Body circumferences':'Biomechanical dimensions')+'</h2>'+note(k==='loop'?'Use a tape around the body. Compare readings over time.':'Measure a straight line between landmarks. Remeasure when needed.')+
   '<div class="cols">'+sections.map(g=>box(g,ds.filter(d=>d.kind===k&&d.group===g).map(item).join(''))).join('')+'</div>').join(''));
  const paint=()=>{$('bpMap').innerHTML=A.map(val('bpView'),ds)};
  $('bpView').onchange=paint;$('bpMap').onkeydown=e=>{if(['Enter',' '].includes(e.key)&&e.target.closest('[data-do]')){e.preventDefault();e.target.closest('[data-do]').dispatchEvent(new MouseEvent('click',{bubbles:true}))}};paint()
 }
 function guide(d,side){
  const gear=d.kind==='loop'?'Nonstretch tape':d.id==='weight'?'Scale on a hard floor':d.id==='height'||d.id==='seated'?'Wall, flat book and tape':d.id==='elbow'||d.id==='grip'?'Ruler, light handle and helper':d.id==='foot'?'Paper, pencil and ruler':d.id==='inseam'?'Flat book and ruler':'Rigid ruler or anthropometer and a helper';
  return '<div class="bpGuide"><div>'+A.plate(d,side)+'<p class="bpLandmarks">'+esc(d.start)+' → '+esc(d.end)+'</p></div><div><strong>'+esc(gear)+'</strong><ol>'+d.steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol><p><b>Check</b> · '+esc(d.avoid)+'</p><p><b>Used for</b> · '+esc(d.use)+'</p></div></div>'
 }
 function how(id,side){
  const d=F[id];if(!d||!allowed(d))return;
  side=side||profile().dominant||'Left';
  modal(d.name,(d.both?flex(D.sides(d).map(k=>act('bpGuide:'+id+':'+k,k,k===side?'primary':'soft')).join('')):'')+guide(d,side)+
   flex(act('bpRecord:'+id,'Record '+(d.kind==='loop'?'circumference':'measurement'),'primary')+(feature('bpHistory')?act('bpTab:progress:'+id+':'+(d.both?side:''),'View history','soft'):''))+basics());$('modal').scrollTop=0
 }
 function entry(x){
  return link('bpEdit:'+x.id,label(x)+' · '+fmt(x.value,F[x.type]),pretty(x.date)+' '+x.time+(x.method==='average'?' · Average':'')+(x.notes?' · '+x.notes:''))
 }
 function record(id='',guided=false,editing=null){
  if($('modal').open)closeDialog();
  const p=profile(),ds=available().filter(d=>!id||d.id===id);
  if(!ds.length)return;
  let pos=0;
  const row=(d,side)=>{
   const k=d.id+side,u=scale(d),name=d.name+' '+side;
   return '<div class="bpInput">'+field(k+'Val',side||'Reading',editing?D.display(editing.value,u).replace(/ (cm|mm|in|kg|lb)$/,''):'','text','autocomplete="off" maxlength="32" aria-label="'+esc(name.trim())+'" inputmode="'+(['ft','in'].includes(u)?'text':'decimal')+'"')+
    '<small id="'+k+'Hint"></small><details><summary>Average</summary>'+[1,2,3].map(j=>field(k+'Avg'+j,'Reading '+j,'','text','maxlength="32" autocomplete="off"')).join('')+'<small id="'+k+'Mean"></small><button type="button" data-average="'+k+'" class="soft">Use average</button></details></div>'
  };
  const groups=[...new Set(ds.map(d=>d.group))];
  panel(editing?'Edit measurement':guided?'Guided session':'Record measurements','<form class="bp" id="bpForm">'+box('',note('Use the same landmarks and posture before exercise. Wrap tape gently and keep it level. Measure straight distances with a ruler. Save any subset.')+basics()+cols(field('bpDate','Date',editing?.date||today(),'date','required max="'+today()+'"')+field('bpTime','Time · optional',editing?.time||'','time'))+
   '<div class="cols">'+(ds.some(d=>d.kind!=='mass')?select('bpLength','Length input',['cm','mm','in',['ft','Feet and inches']],scale(F.height)):'')+(ds.some(d=>d.kind==='mass')?select('bpWeight','Mass input',['lb','kg'],scale(F.weight)):'')+'</div>'+note('Inches accept decimals or fractions like 12 3/8. For feet enter 5′ 10″. Changing units converts filled fields.'))+
   (guided?'<div id="bpSteps"></div>':'')+
   groups.map(g=>'<div class="bpGroup">'+(guided?'':'<h2>'+g+'</h2>')+ds.filter(d=>d.group===g).map(d=>'<section class="box bpMeasure" data-entry="'+d.id+'"><h3>'+esc(d.name)+' <small data-bpu="'+d.id+'"></small></h3><details '+(guided||id?'open':'')+'><summary>Placement & steps</summary>'+guide(d,editing?.side||p.dominant||'Left')+'</details><div class="cols">'+(editing?[editing.side]:D.sides(d)).map(s=>row(d,s)).join('')+'</div></section>').join('')+'</div>').join('')+
   (guided?'<div class="bpTabs"><button type="button" id="bpPrev">← Back</button><button type="button" id="bpNext" class="primary">Next →</button></div>':'')+
   box('',field('bpNotes','Notes · optional',editing?.notes||'','text','maxlength="600" placeholder="e.g. Morning, before training"')+(editing?act('bpDelete:'+editing.id,'Delete this reading','link'):'')+'<p role="alert" id="bpError"></p>')+
   '<div class="bpSave">'+act('bpTab:overview','Cancel','soft')+'<button type="submit" class="primary" id="bpSave">'+(editing?'Save correction':'Save readings')+'</button></div></form>',act('bpTab:overview','← Body Profile','link'));
  window.scrollTo(0,0);
  const form=$('bpForm'),rows=ds.flatMap(d=>(editing?[editing.side]:D.sides(d)).map(side=>({d,side,k:d.id+side,u:scale(d),mean:editing?.method==='average'?{value:editing.value,spread:editing.spread}:null})));
  function update(){
   let count=0;
   for(const {k,d,side,u} of rows){
    form.querySelector('[data-bpu="'+d.id+'"]').textContent=u==='ft'?'ft + in':u;
    const old=D.series(p,d.id,side,val('bpDate')).filter(x=>x.id!==editing?.id&&(!val('bpTime')||x.date<val('bpDate')||x.time<=val('bpTime'))).at(-1);
    let t=old?'Previous '+D.display(old.value,u):'First reading';
    try{
     const v=D.parse(val(k+'Val'),u);if(v!=null){count++;if(old)t+=' · '+D.display(v-old.value,u,true)}
     const vals=[1,2,3].map(j=>D.parse(val(k+'Avg'+j),u));
     if(vals.some(x=>x!=null)){const a=D.average(vals);$(k+'Mean').textContent='Mean '+D.display(a.value,u)+(a.spread/a.value>.02?' · Spread exceeds 2%. Check landmarks and repeat.':'')}else $(k+'Mean').textContent=''
    }catch{t='Check format and units.'}
    $(k+'Hint').textContent=t
   }
   if(!editing)$('bpSave').textContent=count?'Save '+count+(count===1?' reading':' readings'):'Save readings'
  }
  function step(){
   if(!guided)return;
   form.querySelectorAll('[data-entry]').forEach(el=>el.hidden=el.dataset.entry!==ds[pos].id);
   $('bpSteps').innerHTML='<b>Step '+(pos+1)+' of '+ds.length+' · '+ds[pos].group+'</b><progress max="'+ds.length+'" value="'+(pos+1)+'"></progress>';
   $('bpPrev').disabled=pos===0;$('bpNext').disabled=pos===ds.length-1
  }
  form.oninput=e=>{
   if(e.target.tagName==='SELECT')return;
   const r=rows.find(x=>x.k+'Val'===e.target.id);if(r){r.mean=null;r.exact=null}
   update()
  };
  form.onchange=e=>{
   const el=e.target;if(el.tagName!=='SELECT')return;
   const targets=rows.filter(r=>(r.d.kind==='mass')===(el.id==='bpWeight')),changes=[];
   try{
    for(const r of targets)for(const suffix of ['Val','Avg1','Avg2','Avg3']){
     const input=$(r.k+suffix);if(!input.value.trim())continue;
     const v=suffix==='Val'&&r.exact?r.exact:D.parse(input.value,r.u);
     changes.push(()=>{input.value=el.value==='ft'?D.display(v,'ft'):String(+(v/D.factors[el.value]).toFixed(6));if(suffix==='Val')r.exact=v})
    }
   }catch(err){el.value=targets[0].u;$('bpError').textContent=err.message;return}
   changes.forEach(f=>f());targets.forEach(r=>r.u=el.value);update()
  };
  if(editing)rows[0].exact=editing.value;
  form.onclick=e=>{
   if(['bpPrev','bpNext'].includes(e.target.id)){pos+=e.target.id==='bpPrev'?-1:1;step();$('bpSteps').scrollIntoView({block:'center'});return}
   const r=rows.find(x=>x.k===e.target.dataset.average);if(!r)return;
   try{
    const vs=[1,2,3].map(j=>D.parse(val(r.k+'Avg'+j),r.u)).filter(v=>v!=null);
    if(vs.length<2)throw Error('Enter at least two readings.');
    const a=D.average(vs);if(a.spread/a.value>.02&&!confirm('Readings vary by more than 2%. Repeat if needed. Use this average anyway?'))return;
    $(r.k+'Val').value=r.u==='ft'?D.display(a.value,r.u):String(+(a.value/D.factors[r.u]).toFixed(5));r.exact=a.value;r.mean=a;$(r.k+'Val').parentElement.parentElement.querySelector('details').open=false;update()
   }catch(err){$(r.k+'Mean').textContent=err.message}
  };
  form.onsubmit=e=>{
   e.preventDefault();let active;
   try{
    const date=val('bpDate'),time=val('bpTime'),notes=val('bpNotes'),batch=uid(),items=[];
    if(!D.dateOK(date)||date>today())throw Error('Use today or an earlier date.');
    for(const r of rows){
     active=r;
     if(!val(r.k+'Val'))continue;
     const value=r.exact??D.parse(val(r.k+'Val'),r.u);
     items.push({id:uid(),batch:editing?.batch||batch,date,time,notes,value,side:r.side,type:r.d.id,method:r.mean?'average':'manual',spread:r.mean?.spread??null,source:'user_measured'})
    }
    if(!items.length)throw Error('Enter at least one reading. Blank fields are skipped.');
    if(editing&&!confirm('Save changes to this reading?'))return;
    const next=D.save(p,items,editing?.id);
    if(commit(next)){toast('Saved on this device');if(feature('bpHistory'))go('progress',items[0].type,items[0].side);else go('overview')}
   }catch(err){
    $('bpError').textContent=err.message;
    if(active&&val(active.k+'Val')){pos=ds.indexOf(active.d);step();$(active.k+'Val').focus();$(active.k+'Hint').textContent=err.message}else $('bpError').scrollIntoView({block:'center'})
   }
  };step();update()
 }

 function chart(lines){
  const points=lines.flatMap(x=>x.rows);if(!points.length)return '';
  const stamps=points.map(x=>Date.parse(x.date)),start=Math.min(...stamps),end=Math.max(...stamps);
  const x=d=>start===end?165:17+296*(Date.parse(d)-start)/(end-start),colors=['#5065fc','#00a68c'];
  return '<div class="bpChart"><svg role="img" aria-label="Trend over time" viewBox="0 0 330 153">'+
    [20,54,88,122].map(y=>'<path d="M17 '+y+'H313" stroke="currentColor" opacity=".13" stroke-dasharray="3 4"/>').join('')+
    lines.map(({rows},i)=>{
     const a=rows.map(r=>r.value),lo=Math.min(...a),hi=Math.max(...a),y=v=>lo===hi?71:119-94*(v-lo)/(hi-lo);
     return '<polyline fill="none" stroke="'+colors[i]+'" stroke-width="2.7" stroke-linejoin="round" points="'+rows.map(v=>x(v.date)+','+y(v.value)).join(' ')+'"/>'+rows.map(v=>'<circle cx="'+x(v.date)+'" cy="'+y(v.value)+'" r="3.8" stroke="white" stroke-width="1" fill="'+colors[i]+'"><title>'+v.date+' · '+D.round(v.value)+'</title></circle>').join('')
    }).join('')+'<g font-size="11" fill="currentColor"><text x="12" y="145">'+new Date(start).toISOString().slice(0,10)+'</text><text x="318" text-anchor="end" y="145">'+new Date(end).toISOString().slice(0,10)+'</text></g></svg>'+
    lines.map(({name,rows},i)=>'<small style="border-left:4px solid '+colors[i]+'">'+esc(name)+' · '+D.round(Math.min(...rows.map(x=>x.value)))+' – '+D.round(Math.max(...rows.map(x=>x.value)))+'</small>').join('')+'</div>'
 }
 function fromDate(days){
  const d=new Date(today()+'T00:00:00Z');
  if(days==='6m'||days==='1y'){
   const day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-(days==='6m'?6:12));d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
  }else d.setUTCDate(d.getUTCDate()-days+1);
  return d.toISOString().slice(0,10)
 }
 const usable=s=>!s.rig&&!s.warm&&Number.isFinite(s.w)&&s.w>0&&s.r>0;
 function training(d,side,a,b,rows){
  const hs=state.history.filter(h=>h.date>=a&&h.date<=b),names=[...new Set(hs.flatMap(h=>h.exercises.filter(ex=>ex.sets.some(usable)).map(e=>e.name)))].sort();
  if(!names.length)return box('Training comparison',note('Add a workout with loaded working sets in this period to compare trends.'));
  const suggestion=/chest|expanded/.test(d.id)?/bench press/i:/calf/.test(d.id)?/calf raise/i:/thigh|upperG|midG/.test(d.id)?/squat/i:/curl/i;
  return box('Training comparison',select('bpLift','Exercise',names,names.find(x=>suggestion.test(x))||names[0])+select('bpMetric','Performance',[['load','Heaviest working load'],['sets','Working sets per week'],['volume','Weekly load × reps'],...feature('bpMass')?[['rel','Working load / bodyweight']]:[]],d.id==='weight'?'rel':'load')+'<div id="bpTraining"></div>')
 }
 function sync(d,side,a,b,rows){
  if(!$('bpLift'))return;
  const lift=val('bpLift'),metric=val('bpMetric'),u=unit(),data=new Map();
  for(const h of state.history.filter(h=>h.date>=a&&h.date<=b)){
   for(const ex of h.exercises.filter(e=>e.name===lift)){
    for(const s of ex.sets.filter(usable)){
     if(side&&s.side&&s.side!==side)continue;
     const w=convert(s.w,h.unit,u),kg=latest(F.weight,'',h.date)?.value;
     if(metric==='rel'&&!kg)continue;
     let day=h.date;
     if(['volume','sets'].includes(metric)){const monday=new Date(day+'T00:00:00Z');monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);day=monday.toISOString().slice(0,10)}
     const v=data.get(day)||0;
     data.set(day,metric==='sets'?v+1:metric==='volume'?v+w*s.r:Math.max(v,metric==='rel'?w*D.factors[u]/kg:w))
    }
   }
  }
  const line=Array.from(data,([date,value])=>({date,value})).sort((a,b)=>a.date.localeCompare(b.date)),label=({load:u,volume:u+' × reps',sets:'sets',rel:'× bodyweight'})[metric];
  $('bpTraining').innerHTML=(rows.length>=2&&line.length>=2?chart([{name:d.name+' ('+scale(d)+')',rows:converted(rows,d)},{name:lift+' ('+label+')',rows:line}])+note('Shared dates, independent vertical scales. Trends do not establish causation. Only logged weeks appear. Relative load uses the latest bodyweight on or before each workout.'):note('Two readings and two training dates or weeks are needed. Relative load also needs earlier bodyweight.'))+
   '<details class="bpMore"><summary>'+line.length+' training points</summary>'+line.map(x=>note(x.date+' · '+D.round(x.value)+' '+label)).join('')+'</details>'
 }
 function converted(rows,d){return rows.map(x=>({...x,value:x.value/D.factors[scale(d)]}))}
 function progress(id,side){
  const first=recent()[0],d=available().find(d=>d.id===(id||first?.type))||available()[0];
  frame('progress',box('',cols(select('bpField','Measurement',available().map(x=>[x.id,x.name]),d.id)+select('bpPeriod','Period',[['7','7 days'],['30','30 days'],['90','90 days'],['6m','6 months'],['1y','1 year'],['all','All time'],['custom','Custom range']],'all'))+
   '<div id="bpDates" hidden>'+cols(field('bpFrom','From',fromDate(30),'date')+field('bpTo','Through',today(),'date'))+'</div>'+
   '<div id="bpLR">'+select('bpSide','Side',['Left','Right'],side||first?.side||profile().dominant||'Left')+'</div><div id="bpRolling">'+check('bpWeek','7-day rolling average',false)+'</div>')+'<div id="bpPlot"></div>');
  function redraw(){
   const d=F[val('bpField')],period=val('bpPeriod'),side=d.both?val('bpSide'):'',custom=period==='custom';
   $('bpDates').hidden=!custom;$('bpLR').hidden=!d.both;$('bpRolling').hidden=d.id!=='weight';
   const from=custom?val('bpFrom'):period==='all'?'0001-01-01':fromDate(period),to=custom?val('bpTo'):today();
   if(!D.dateOK(from)||!D.dateOK(to)||from>to){$('bpPlot').innerHTML=note('Choose a valid date range.');return}
   const all=D.series(profile(),d.id,side,to),entries=all.filter(x=>x.date>=from),avg=d.id==='weight'&&$('bpWeek').checked,rows=avg?D.rolling(all).filter(x=>x.date>=from):entries,s=D.summary(rows),print=v=>fmt(v,d);
   const title=(side?side+' · ':'')+d.name;
   $('bpPlot').innerHTML=!s?box(title,note('No readings in this range.')+act('bpRecord:'+d.id,'Record a reading','soft')):cols(box(title,'<div class="bpNumber">'+print(s.current)+'</div>'+note(avg?'Average of recorded days in the trailing week.':pretty(rows.at(-1).date))+
   chart([{name:title+' · '+(scale(d)==='ft'?'in':scale(d)),rows:converted(rows,d)}])+
   stats({'Starting':print(s.first),'Previous':print(s.previous),'Change':s.n>1?fmt(s.change,d,true):'—','Percent':s.n>1?D.round(s.percent)+'%':'—','Per month':s.monthly==null?'—':fmt(s.monthly,d,true),'Readings':entries.length,'Trend':s.n===1?'More data needed':s.small?'Within repeat spread':s.change>0?'Increased':'Decreased'})+
   note('Small differences can reflect technique, hydration, swelling or body fat. Circumference alone cannot measure muscle gain.'))+
   box('Measurement history',entries.slice().reverse().map(entry).join('')+act('bpRecord:'+d.id,'Record again','soft')))+
   (feature('bpStrength')?training(d,side,from,to,rows):'');
   if($('bpLift')){$('bpLift').onchange=$('bpMetric').onchange=()=>sync(d,side,from,to,rows);sync(d,side,from,to,rows)}
  }
  for(const k of ['bpField','bpSide','bpPeriod','bpFrom','bpTo','bpWeek'])$(k).onchange=redraw;
  redraw()
 }
 function compare(){
  let result='';
  if(feature('bpSides')){
   const bars=(n,l,r,u,dates)=>{
    const v=D.diff(l,r);if(!v)return '';
    return '<div class="bpBars"><strong>'+esc(n)+'</strong>'+['Left','Right'].map((k,i)=>'<div>'+k+'<progress max="'+Math.max(l,r)+'" value="'+[l,r][i]+'"></progress>'+D.display([l,r][i],u)+'</div>').join('')+'<small>'+esc(dates)+' · Difference '+D.display(v.gap,u)+' / '+D.round(v.percent)+'%</small></div>'
   };
   let pairs=available().filter(d=>d.both).map(d=>{let [l,r]=D.sides(d).map(k=>latest(d,k));return l&&r?bars(d.name,l.value,r.value,scale(d),l.date===r.date?l.date:l.date+' / '+r.date):''}).join('');
   result+=box('Left vs. right',note('Latest readings for each side. Percent difference uses the mean of the two sides. Repeat small differences under the same conditions.')+(pairs||note('Record both sides of the same measurement to compare.')));
   if(feature('bpStrength')){
    let lifts=new Map();
    for(const h of state.history)for(const e of h.exercises)for(const s of e.sets.filter(usable))if(['Left','Right'].includes(s.side)){
     const key=JSON.stringify([e.name,h.date,s.r]),x=lifts.get(key)||{date:h.date,name:e.name,r:s.r};
     x[s.side]=Math.max(x[s.side]||0,convert(s.w,h.unit,unit()));lifts.set(key,x)
    }
    result+=box('Unilateral working loads',Array.from(lifts.values()).sort((a,b)=>b.date.localeCompare(a.date)).map(x=>bars(x.name+' · '+x.r+' reps',x.Left,x.Right,unit(),x.date)).join('')||note('Log left and right working sets at the same rep count on one day.'))
   }
  }
  if(feature('bpRatios')){
   const read=(k,s)=>allowed(F[k])?latest(F[k],F[k].both?s:'')?.value:null;
   const ratio=(label,a,b,sub=false)=>[label,a&&b?(sub?fmt(a-b,F.height,true):D.round(a/b)+'×'):'—'];
   result+=box('Symmetry & proportions',stats(Object.fromEntries([
    ratio('Ape index',read('span'),read('height'),true),ratio('Reach / height',read('span'),read('height')),
    ...['Left','Right'].flatMap(s=>[['Upper / forearm','upper','fore'],['Thigh / shank','thigh','shin'],['Torso / thigh','torso','thigh']].map(([n,a,b])=>ratio(s+' · '+n,read(a,s),read(b,s)))),
    ratio('Shoulders / waist',read('shoulders'),read('waist')),ratio('Chest / waist',read('chest'),read('waist'))]))+
    note('Ape index is wingspan minus height. A longer forearm can increase a load’s moment at a fixed angle. Thigh and torso lengths affect squat position, while reach may affect pressing distance. These ratios are descriptions, never ratings.'))
  }
  frame('compare',cols(result))
 }
 function widget(k){
  const last=recent()[0],w=latest(F.weight),d=last&&F[last.type];
  const content=k==='bpWeight'?(w?note(fmt(w.value,F.weight)+' · '+pretty(w.date)):note('No readings yet.')):k==='bpComplete'?complete():k==='bpTrend'&&last?chart([{name:label(last),rows:converted(D.series(profile(),last.type,last.side).slice(-12),d)}]):note(recent().slice(0,3).map(x=>label(x)+' '+fmt(x.value,F[x.type])).join(' · ')||'No readings yet.');
  return box(Customize.widgets[k][0],content+act('tab:body','Body Profile →','link'))
 }
 function go(k,id,side){
  if($('modal').open)closeDialog();
  if(page!=='body')goTab('body');
  if(k==='measure')measurements();else if(k==='progress'&&feature('bpHistory'))progress(id,side);
  else if(k==='compare')compare();else overview();window.scrollTo(0,0)
 }
 Object.assign(commands,{bpTab:go,bpGuide:how,bpPreferences:preferences,bpRecord:id=>{if(page!=='body')goTab('body');record(id)},bpSession:()=>record('',true),
  bpEdit:id=>{const x=profile().entries.find(x=>x.id===id);if(x&&allowed(F[x.type]))record(x.type,false,x)},
  bpDelete:id=>{
   const p=profile(),x=p.entries.find(x=>x.id===id);
   if(x&&confirm('Delete this reading? Saved Lab snapshots keep their original inputs.')){
    if(commit({...p,entries:p.entries.filter(r=>r.id!==id)}))go('progress',x.type,x.side)
   }
  }});
 screens.body=overview;
 return {profile,allowed,commit,complete,widget,fmt,latest}
})();


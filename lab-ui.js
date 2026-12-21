'use strict';
const ExerciseLab=(()=>{
 const M=Mechanics,unitName=m=>m==='time'||m==='hold'?'Seconds':lengthMode(m)?'Meters':'Repetitions';
 const fmtLab=(n,d=2)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString('en-US',{maximumFractionDigits:d}):'—';
 const historyFor=e=>sessions(e.name),families=e=>M.model(e).family;
 const title=e=>e.primary.map(id=>mus[id]?.name).filter(Boolean).join(', ');
 const round=(n,u)=>fmtLab(n)+' '+u;
 const tools=()=>Customize.labIds.some(feature)?act('labTools','Advanced engineering tools','soft'):'';
 const formNum=(id,label,v,min,max,step='any',req=true)=>num('ml'+id,label,v,min,max,step,req);
 const pick=(id,label,opts,v)=>select('ml'+id,label,opts,v);
 const read=id=>number('ml'+id),get=id=>val('ml'+id);
 const pill=(s,kind='')=>'<span class="mlTag '+kind+'">'+esc(s)+'</span>';
 const inputs=(e)=>M.model(e).source;
 const hues=['#264bea','#0c946e','#bc5a11'];
 const button=e=>`<button type="button" class="mlLift" data-do="labPick:${esc(e.id)}"><span><b>${esc(e.name)}</b><small>${esc(e.tools[0]+' · '+(M.model(e).name||title(e)))}</small></span>${mark('forward')}</button>`;
 function recent(){return Array.isArray(state.labRecent)?state.labRecent.map(id=>Object.hasOwn(db,id)?db[id]:null).filter(Boolean):[]}
 function home(){
  if(!feature('mechanics'))return engineeringTools();
  const used=usage(state.history,today()).map(r=>lookup(r.name)).filter(Boolean),seen=recent();
  const sample=['dumbbell_curl','deadlift','cable_lateral_raise'].map(id=>db[id]);
  panel('Setbook Lab',(feature('bp')?box('Body Profile',(feature('bpLengths')?BodyProfile.complete():'')+act('tab:body','Open Body Profile','soft')+note(feature('bpUse')?'Compatible models use your saved dimensions.':'Personalization is off.')):'')+`<div class="mlCover"><div><small>EXERCISE MECHANICS</small><h2>See how a lift works</h2><p>Pick a movement to explore its resistance and path.</p></div><svg viewBox="0 0 170 125" aria-hidden="true"><path d="M22 110V20M22 110H160" stroke="#97adff" stroke-width="2"/><path d="M22 101 Q80 -49 158 94" stroke="#a1edff" stroke-width="5" fill="none"/><path d="M87 29V110" stroke="#fff" stroke-dasharray="4 5"/><circle cx="87" cy="28" r="8" fill="white"/></svg></div>
  <label class="mlSearch">Find an exercise<input type="search" id="mlSearch" class="wide" placeholder="Try curl, legs or barbell" autocomplete="off"></label><div id="mlGroup" class="gActions"></div><div id="mlList"></div>`,tools());
  let filter='',limit=20;
  function list(){
   const q=val('mlSearch');
   const groups=[['Chest',['chest']],['Back',['back']],['Shoulders',['shoulders']],['Arms',['biceps','triceps','forearms']],['Legs',['calves','quads','hamstrings','glutes','hips']],['Core',['core']]];
   $('mlGroup').innerHTML=[...groups.map(x=>x[0]),'All'].map(label=>'<button data-group="'+label+'" aria-pressed="'+(filter===label)+'" class="'+(filter===label?'primary':'')+'">'+label+'</button>').join('');
   if(!q&&!filter){
    $('mlList').innerHTML=cols(box(seen.length?'Recently analyzed':'Try a movement',(seen.length?seen:sample).slice(0,5).map(button).join(''))+box(used.length?'Recently trained':'Exercise library',used.slice(0,5).map(button).join('')+note(library.length+' movements available, including lifts without a strength estimate.')+act('labAll','View all exercises','soft')));return
   }
   const which=groups.find(x=>x[0]===filter)?.[1];
   const rows=library.filter(e=>!which||which.includes(e.group)).map(e=>[e,q?searchScore(e,q):1]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]||a[0].name.localeCompare(b[0].name));
   $('mlList').innerHTML=box(countLabel(rows.length,'result'),rows.slice(0,limit).map(([e])=>button(e)).join('')+(rows.length>limit?act('labMore','Show more','wide'):'')+(!rows.length?note('Try another name or clear the muscle filter.'):''))
  }
  $('mlGroup').onclick=ev=>{const k=ev.target.dataset.group;if(k){filter=filter===k?'':k;limit=20;list()}};
  $('mlSearch').oninput=()=>{limit=20;list()};
  commands.labMore=()=>{limit+=30;list()};commands.labAll=()=>{filter='All';list()};list()
 }
 function begin(e,record,units,origin,recordDate,focus){
  if(!feature('mechanics')||!e)return;
  if($('modal').open)closeDialog();
  if(page!=='lab')goTab('lab');
  const history=historyFor(e),d=record||state.draft.exercises.find(x=>lookup(x.name)===e&&x.sets.some(validSet));
  const focusIndex=focus==null?-1:d?.sets.filter(validSet).filter(x=>!x.warm).indexOf(d.sets[focus]);
  const sets=d?d.sets.filter(validSet).map(s=>({...s,w:convert(s.w,units||unit(),unit())})):history[0]?.sets||[];
  const working=sets.filter(x=>!x.warm),selected=working.length?working:sets;
  let set=selected[focusIndex]||selected.at(-1),m=M.model(e),basis=d?origin||'Current draft':history.length?pretty(history[0].date):'';
  const load=!unladen(e.measure),u=unit(),arc=m.kind==='arc',hip=m.kind==='hip',linear=m.kind==='line',path=arc||linear||hip;
  let height=state.profile?.heightCm||state.nutrition?.heightCm;
  const profile=(d?.device||history[0]?.ex.device),ratio=feature('gym')?(state.gyms?.find(x=>x.name===profile)||gym())?.pulley||1:1;
  const defaults=M.defaults(e,height,ratio),bp=feature('bp')?BodyLab.editor(e,m,recordDate||null,set?.side,defaults):null;
  const base={...(bp?.base||defaults)};
  const advanced=()=>(arc?cols(formNum('length',m.joint+' to load (cm)',base.length*100,1,250)+formNum('start','Start angle (°)',base.start,-360,360)+formNum('end','End angle (°)',base.end,-360,360)):'')+
    (linear||hip?formNum('travel','Load travel (cm)',base.travel*100,.1,300):'')+
    (m.cable?cols(formNum('ax','Anchor x (m)',base.ax,-10,10)+formNum('ay','Anchor y (m)',base.ay,-10,10)):'')+
    (!m.machine?formNum('force','Override force (N)',null,.001,1e6,'any',false):'')+
    formNum('angle','Fixed force angle (°) · optional',null,-360,360,'any',false)+
    formNum('resolution','Integration steps',base.resolution,10,1000,1)+note('Coordinates use meters. Right is 0° and up is 90°. A fixed direction overrides the gravity or cable direction.');
  panel(e.name,`<div class="mlLayout"><form class="box mlForm" id="mlForm">
    <div class="nBetween">${pill(m.name||e.tools[0])}${pill(basis?'Recorded':'Manual','muted')}</div>
    ${basis?note('Loaded from '+basis+' · '+countLabel(selected.length,'set')):''}
    ${selected.length>1?pick('set','Set',selected.map((s,i)=>[String(i),'Set '+(i+1)+' · '+showSet(s,u)]),String(selected.indexOf(set))):''}
    <div class="cols">${load?formNum('w',(e.measure==='assist'?'Assistance':inputs(e))+' ('+u+')',set?.w,e.measure==='assist'?0:.001,100000):''}${formNum('r',unitName(e.measure),set?.r,1,10000,1)}</div>
    ${m.machine&&path?formNum('force','Known endpoint force (N) · optional',null,.001,1e6,'any',false):''}
    <div id="mlRig"></div>${bp?.html()||''}
    <button class="wide primary">Analyze exercise</button><div id="mlError" role="alert"></div>
    ${path?extraTools('Optional accuracy settings',
     (arc?formNum('height','Height (cm) · optional',height||'',120,240,1,false)+note('Uses approximate segment proportions. Override the length in engineering settings.'):'')+
     (hip?formNum('arm','Starting hip offset (in)',+(base.arm/.0254).toFixed(3),0,50):'')+
     (linear&&m.family==='press'&&m.free?formNum('bench','Reference bench angle (°)',base.bench,-45,80):'')+
     (m.cable?pick('anchor','Pulley position',[...Object.keys(M.anchors),...(feature('mathLab')?['Custom']:[])],base.anchor)+formNum('ratio','Pulley ratio · 2 means 2:1',base.ratio,.1,50):'')+
     formNum('range','Range of path (%)',100,1,100)+pick('tempo','Reference tempo',['Fast','Controlled','Slow','Custom'],'Controlled')+formNum('seconds','Lifting seconds per rep',base.seconds,.05,120),false)+
     (feature('mathLab')?extraTools('Advanced engineering settings',advanced(),false):'')+act('labReset','Restore automatic values','link'):''}
    ${tools()}</form><div id="mlResult"></div></div>`,act('tab:lab','← Exercises','soft'));
  const form=$('mlForm'),out=$('mlResult');bp?.refresh('',set);
  $('mlError').textContent='';
  if(!set)out.innerHTML=box('Before you start',note('Enter '+(load?'a load and ':'')+unitName(e.measure).toLowerCase()+'. Your analysis stays separate from your workout log.')+note(title(e)));
  function rigInputs(){
   const p=set?.rig,rail=p&&['sled','smith'].includes(p.kind);
   if(load){$('mlw').readOnly=!!p;$('mlw').parentElement.firstChild.nodeValue=(p?Resistance.labels[p.log]:e.measure==='assist'?'Assistance':inputs(e))+' ('+(p?.log==='force'?Resistance.fu(u):u)+')'}
   if($('mlratio')){$('mlratio').disabled=!!p;$('mlratio').value=p?(p.compensated?1:p.ratio||1):base.ratio}
   if($('mlforce')){$('mlforce').disabled=!!p;$('mlforce').value=''}
   if($('mlRig').previousElementSibling?.tagName==='LABEL'&&$('mlforce'))$('mlforce').closest('label').hidden=!!p;
   $('mlRig').innerHTML=p?'<b>'+esc(Resistance.title(p))+'</b>'+note('Snapshot · '+shortPlates(p))+
    (rail?formNum('rail','Travel ('+(p.u==='lb'?'in':'cm')+')',p.travel,.001,500,'any',false)+'<details><summary>How to measure</summary>'+note('Measure along a stationary rail between marks for the start and end of one repetition. Do not use vertical rise.')+'</details>'+formNum('liftTime','Lifting seconds per rep',p.seconds,.01,600,'any',false):'')+act('mlDetach','Switch to manual scenario','link'):'';
  }
  function shortPlates(p){
   if(!Resistance.hasPlates(p.kind))return shortName(p.setting,p.u);
   return [1,2].map(i=>(i===1?'L ':'R ')+(p.plates.filter(a=>a[i]).map(a=>a[i]+' × '+a[0]).join(' + ')||'0')+' '+p.u).join(' · ')
  }
  const shortName=(v,u)=>v==null?'Unknown':v+' '+u;
  commands.mlDetach=()=>{set=null;if(load)$('mlw').value='';rigInputs();out.innerHTML=''};
  rigInputs();
  function settings(){
   const c={...base};
   for(const k of ['height','arm','start','end','bench','travel','range','length','force','ax','ay','ratio','seconds','resolution','angle'])if($('ml'+k)&&get(k))c[k]=read(k)/(['length','travel'].includes(k)?100:k==='arm'?1/.0254:1);
   if(m.cable)c.anchor=get('anchor');return bp?bp.settings(c):c
  }
  let analyzed=false,comparison=[];
  function calculate(save){
   $('mlError').textContent='';
   if(!form.checkValidity()){out.innerHTML='';if(save)form.reportValidity();return}
   try{
    const w=load?read('w'):0,r=read('r'),c=settings();
    const p=set?.rig?{...set.rig}:null;
    let extra='',specific=false;
    if(p){
     const rail=['sled','smith'].includes(p.kind);
     if(rail){p.travel=read('rail')||null;p.seconds=read('liftTime')||null}
     const model=Resistance.calc(p,r);
     const group=selected.map(x=>x===set?{...x,r,rig:p}:x);
     extra=box('Equipment analysis',Machines.details(p,r,true,group)+(rail?'<details><summary>Force diagram</summary>'+Machines.diagram(p,true)+note('Arrows show travel up the rails and gravity down them. Vertical is weight, perpendicular is the rail reaction. Directions only. Travel × parallel force gives work.')+'</details>':''));
     specific=rail||!model.force||['lever','arms','plate','assist','added'].includes(p.kind)||!path;
     if(!specific)c.force=c.force??model.force
    }
    const result=specific?{rows:[]}:M.run(e,w,r,u,c);
    const recorded=!!(set&&w===set.w&&r===set.r);
    const s={w,r,rig:p,mode:e.measure||undefined,warm:!!(recorded&&set.warm)};
    const allSets=recorded?selected.filter(x=>p?x.rig&&Resistance.station(x.rig)===Resistance.station(p):!x.rig):[s];
    const exerciseWork=result.rows.length?sum(allSets.map(x=>M.run(e,x.w,x.r,u,{...(bp?bp.settings({...c},x.side):c),...(x.rig&&x!==set?{force:Resistance.calc(x.rig).force}:{})}).set)):null;
    out.innerHTML=extra+(specific?'':details(e,result,s,recorded,exerciseWork,history,allSets)+(bp?.output(result,w,r,u)||''));
    if(result.rows.length&&(feature('motion')||feature('curve')))interactive(result,e);
    if(result.rows.length&&feature('comparisonLab'))compare(e,result,w,r,u,comparison);
    if(save){
     state.labRecent=[e.id,...recent().filter(x=>x.id!==e.id).map(x=>x.id)].slice(0,8);
     if(persist()&&!analyzed){Usage.track('lab_analysis_completed');analyzed=true}
     if(innerWidth<820)out.scrollIntoView({block:'start'})
    }
   }catch(err){out.innerHTML='';$('mlError').textContent=err.message}
  }
  commands.labReset=()=>begin(e,record,units,origin,recordDate);
  form.onsubmit=ev=>{ev.preventDefault();calculate(true)};
  form.oninput=ev=>{
   const k=ev.target.id.slice(2);
   if(k==='set'){set=selected[+get('set')];rigInputs();if(load)$('mlw').value=set.w;$('mlr').value=set.r}
   if(k==='height'){base.length=M.defaults(e,read('height')).length;if($('mllength'))$('mllength').value=+(base.length*100).toFixed(2)}
   if(k==='anchor'&&get('anchor')!=='Custom'){
    const a=M.anchors[get('anchor')];base.ax=a[0];base.ay=a[1];if($('mlax')){$('mlax').value=a[0];$('mlay').value=a[1]}
   }
   if(k==='ax'||k==='ay')$('mlanchor').value='Custom';
   if(k==='tempo'&&get('tempo')!=='Custom')$('mlseconds').value={Fast:.75,Controlled:1.5,Slow:3}[get('tempo')];
   if(k==='seconds')$('mltempo').value='Custom';
   bp?.refresh(k,set);
   if(out.querySelector('.mlOutput')||k==='set'||k==='r'||k==='w'||form.checkValidity())calculate(false)
  };
  if(set)calculate(false);scrollTo(0,0)
 }
 const meaning={
  load:'Force applied to the modeled implement. One dumbbell means one dumbbell’s contribution.',
  limb:'Illustrative equal split for a shared implement. A single handle uses the full resistance.',
  tau:'Magnitude of the external moment about the marked joint. It changes as the force line moves relative to the joint.',
  arm:'Shortest distance from the joint to the line of resistance.',
  distance:'Distance the modeled load travels along its reference path.',
  work:'Positive external work against the modeled resistance, ignoring negative phases.',
  power:'Mean positive work per assumed lifting second. No speed sensor is involved.',
  volume:'Recorded external load multiplied by repetition count, using the workout’s logging convention.',
  max:'Average of Epley and Brzycki for eligible working sets up to twelve repetitions.',
  curve:'The trace follows one reference movement. The horizontal axis is progress or the modeled segment angle.'
 };
 function metric(k,label,value,type='Estimated'){
  return `<div><small>${esc(label)}${act('labExplain:'+k,'ⓘ','hint')}</small><b>${esc(value)}</b><small>${type}</small></div>`
 }
 function details(e,result,s,recorded,exerciseWork,history,allSets){
  const {m,c,rows,force,positive,peak,min}=result,first=rows[0],end=rows.at(-1);
  const hasTorque=!!peak&&feature('torque'),work=feature('workCalc');
  const volume=hasReps(e.measure)&&!unladen(e.measure)&&e.measure!=='assist';
  const max=feature('max')&&setMax(s);
  const quantity=round(s.r,unitName(e.measure).toLowerCase());
  const type=c.force?s.rig?'Equipment':'Manual':m.cable?'Estimated':'Calculated';
  const results=[
   force&&metric('load','Resistance',round(force,'N')+' · '+round(force/4.4482216152605,'lbf'),type),
   force&&metric('limb','Per limb',round(force/(m.single?1:2),'N'),'Illustrative'),
   m.cable&&!s.rig&&feature('pulley')&&metric('load','Ideal mechanical advantage',fmtLab(c.ratio)+' : 1','Illustrative'),
   volume&&feature('volume')&&metric('volume','Set volume',round(s.w*s.r,unit()),'Calculated'),
   max&&metric('max','Set estimate · 1RM',round(max,unit())),
   max&&feature('ratios')&&state.profile&&metric('max','Estimate / bodyweight',fmtLab(max*toLb(unit())/state.profile.lb)+'×'),
   rows.length&&metric('distance','Load travel',round(result.travel*100,'cm')),
   first?.angle!=null&&metric('distance','Angular travel',round(Math.abs(end.angle-first.angle),'°')),
   hasTorque&&metric('tau','Peak moment',round(peak.tau,'N·m')+' at '+fmtLab(peak.p,1)+'%'),
   hasTorque&&metric('tau','Start → end',fmtLab(first.tau)+' → '+round(end.tau,'N·m')),
   hasTorque&&metric('tau','Mean moment',round(result.avg,'N·m')),
   hasTorque&&metric('arm','Min → max arm',fmtLab(min.arm*100)+' → '+round(peak.arm*100,'cm')),
   rows.length&&work&&metric('work','Positive work / rep',round(positive,'J')),
   rows.length&&work&&metric('work','Positive work / set',round(result.set,'J')),
   rows.length&&work&&metric('work','Exercise · '+countLabel(allSets.length,'set'),round(exerciseWork/1000,'kJ')),
   rows.length&&feature('powerCalc')&&metric('power','Mean power',round(result.power,'W')+' · '+c.seconds+' s')
  ].filter(Boolean).join('');
  const direction=c.angle!=null?'Fixed direction at '+c.angle+'°':m.cable?'Toward the '+c.anchor.toLowerCase()+' pulley':m.machine?'Known endpoint resistance opposing travel':'Vertically downward';
  const reason=m.machine&&!force?'Machine geometry unavailable. The stack label alone cannot establish resistance. For a supported path, use a known endpoint force. Cams and friction can change it through the lift.':
   m.kind==='hold'?'Static hold. No movement path or internal effort is inferred from duration.':
   !rows.length?'No supported movement path. A repetition, band setting, assistance label or carry distance alone cannot determine external work.':
   direction+'. '+(m.cable?'Ideal constant tension. Check the gym ratio and anchor. ':'')+
   (m.kind==='hip'?'The horizontal hip gap narrows to zero along the reference path. Only the external implement is modeled. ':m.family==='press'&&m.free?'The reference load path is perpendicular to the bench. Your actual bar path may differ. ':'')+
   (m.kind==='arc'?'Angles describe the modeled segment relative to horizontal. Check segment sources and assumptions. ':'')+
   'Quasi-static model. Excludes body segments, acceleration and internal forces. These results cannot establish injury risk or muscle growth.';
  const interpretation=hasTorque?'The largest external moment occurs at '+fmtLab(peak.p,1)+'% of the path, where the force line is farthest from the '+m.joint.toLowerCase()+'. The smallest occurs at '+fmtLab(min.p,1)+'%.':'';
  const summary=`<div class="mlOutput">${pill(recorded?'Recorded set':'Entered set')} ${pill(m.name||'Performance','muted')}<h2>${esc((s.w?fmtLab(s.w)+' '+unit()+' × ':'')+quantity)}</h2><small>${esc(title(e))}</small></div>`;
  const math=rows.length&&feature('mathLab')?extraTools('Show the math',
   note((c.force?'Manual resistance':m.cable?'Stack mass × 9.80665 / ratio':'Mass in kg × 9.80665')+' = '+round(force,'N')+'. One pound is 0.45359237 kg.')+
   (hasTorque?note('Moment arm d = |rₓuᵧ − rᵧuₓ|, with r from joint to load and u the unit force direction. Peak moment = Fd = '+fmtLab(force)+' × '+fmtLab(peak.arm,4)+' = '+round(peak.tau,'N·m')+'. The mean weights each path interval equally.'):'')+
   (work?note((first.angle!=null?'For a fixed pivot integrate −τ dθ in radians.':'Sum −F · Δs along the load path. For vertical gravity this reduces to mgh on a lift.')+' Trapezoids over '+c.resolution+' steps. Sum only positive contributions, then multiply by reps. Each set uses the same path and equipment assumptions.'):'')+
   (feature('powerCalc')?note('Mean positive power = '+fmtLab(positive)+' J / '+c.seconds+' s per rep. This tempo is assumed.'):'')+
   note('Forearm 14.6%, upper arm 18.6%, hand 10.8% and shank 24.6% of stature when height is supplied. Grip at half the hand and knee pad at 90% of the shank are modeling assumptions.')+
   '<a target="_blank" rel="noreferrer" href="https://doras.dcu.ie/19487/1/Shaw_Voon_Wong_20130725140222.pdf#page=305">Segment references · Table 6-1 ↗</a>',false):'';
  return box('',summary+(rows.length&&(feature('motion')||feature('curve'))?'<div id="mlMotion"></div>':'')+(interpretation?note(interpretation):'')+
   (results?'<div class="mlMetrics">'+results+'</div>':'')+note(reason)+math)+
    (rows.length&&feature('comparisonLab')?'<div id="mlCompare"></div>':'')+
    (history.length?box('Recent performance',history.slice(0,5).map(x=>act('detail:'+x.i,pretty(x.date)+' · '+x.sets.map(t=>showSet(t,unit())).join(' / '),'wide')).join('')):'')+
    (feature('models')&&max&&Physics.models(s.w,s.r)?box('',extraTools('Compare 1RM models',modelTable(Physics.models(s.w,s.r)),false)):'')
 }
 function diagram(result,r,flags){
  const {m,c,rows}=result;
  const points=rows.flatMap(x=>[[x.x,x.y],[x.px,x.py]]);
  const arc=m.kind==='arc',hip=m.kind==='hip';
  const upper=m.joint==='Elbow',knee=m.joint==='Knee';
  const proximal=c.proximal&&upper?[-.28*c.proximal,(m.name==='Overhead extension'?-1:1)*.96*c.proximal]:c.proximal&&knee?[-c.proximal,0]:upper?[-.09,m.name==='Overhead extension'?-.3:.3]:knee?[-.38,.04]:m.joint==='Shoulder'?[-.12,-.4]:null;
  if(proximal)points.push(proximal);
  if(c.chain){points.push([0,0]);for(const v of rows){const q=BodyData.pose(c.chain,v.p/100*c.range/100);points.push([q.sx,q.sy],[q.kx,q.ky])}}
  else if(hip)points.push([.07,-.35],[-.25,.62]);
  const xs=points.map(a=>a[0]),ys=points.map(a=>a[1]),xl=Math.min(...xs),xr=Math.max(...xs),yb=Math.min(...ys),yt=Math.max(...ys);
  const scale=Math.min(266/(xr-xl||1),166/(yt-yb||1)),X=x=>180+(x-(xl+xr)/2)*scale,Y=y=>125-(y-(yb+yt)/2)*scale;
  const x=X(r.x),y=Y(r.y),a=X(r.px),b=Y(r.py);
  const line=(x1,y1,x2,y2,col,w,d='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" ${d}/>`;
  const dot=(x,y,v,col)=>`<circle cx="${x}" cy="${y}" r="${v}" fill="${col}"/>`;
  let body='';
  const limb=(x1,y1,x2,y2,highlight=false)=>{
   const L=Math.hypot(x2-x1,y2-y1),deg=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
   return `<g transform="translate(${x1} ${y1}) rotate(${deg})">
    <path d="M0 -10 C${L*.33} -18 ${L*.77} -7 ${L} -6 a6 6 0 0 1 0 12 C${L*.65} 8 ${L*.36} 17 0 10 A10 10 0 0 1 0 -10Z" fill="#a8bde8" stroke="#273858" stroke-width="2"/>
    <path d="M3 -6 Q${L*.45} -19 ${L*.84} -3 Q${L*.32} 5 3 -6" fill="${highlight&&flags.muscle?'#099478':'#dae6ff'}"/>
    <path d="M4 5 L${L*.96} 2" stroke="#607ab8" stroke-width="2" stroke-linecap="round"/></g>`
  };
  if(arc){
   body+=limb(X(proximal[0]),Y(proximal[1]),a,b,upper||knee)+limb(a,b,x,y,!upper&&!knee);
   if(flags.angle)body+=line(a,b,a+40,b,'#52658c',1.5,'stroke-dasharray="3 3"')+`<text x="${a+8}" y="${b-16}" font-size="12" fill="#152457">${fmtLab(r.angle,1)}°</text>`
  }else if(c.chain){
   const q=BodyData.pose(c.chain,r.p/100*c.range/100);
   body+=limb(X(0),Y(0),X(q.kx),Y(q.ky))+limb(X(q.kx),Y(q.ky),a,b,true)+limb(a,b,X(q.sx),Y(q.sy))+dot(X(q.sx),Y(q.sy)-13,9,'#273858');
   if(c.chain.hinge)body+=line(X(q.sx),Y(q.sy),x,y,'#708bd1',7)
  }else if(hip){
   const kx=X(.075),ky=Y(-.04),ankle=Y(-.32);
   const sx=m.family==='hinge'?x:a+(x-a)*.85,sy=m.family==='hinge'?b-44:y;
   body+=limb(X(0),ankle,kx,ky)+limb(kx,ky,a,b,true)+limb(a,b,sx,sy)+dot(sx,sy-16,10,'#273858');
   if(m.family==='hinge')body+=line(sx,sy,x,y,'#708bd1',7)
  }
  if(m.kind==='line'){
   body+=line(X(rows[0].x),Y(rows[0].y),X(rows.at(-1).x),Y(rows.at(-1).y),'#c6d4f2',10)+dot(X(rows[0].x),Y(rows[0].y),5,'#728ac5')
  }
  if(arc||hip)body+=dot(a,b,9,'#132152')+dot(a,b,4,'#fff');
  if(m.cable&&c.angle==null)body+=line(x,y,X(c.ax),Y(c.ay),'#61759c',2);
  if(flags.path)body+='<polyline points="'+rows.map(v=>X(v.x)+','+Y(v.y)).join(' ')+'" fill="none" stroke="#304be9" stroke-dasharray="4 5" stroke-width="2.5"/>';
  if(flags.arm&&r.arm!=null){
   const t=(a-x)*r.dx-(b-y)*r.dy,hx=x+t*r.dx,hy=y-t*r.dy;
   body+=line(hx,hy,x,y,'#be5403',1.5,'stroke-dasharray="3 5"')+line(a,b,hx,hy,'#b35613',3,'stroke-dasharray="4 4"')+dot(hx,hy,3,'#b35613')
  }
  body+=m.cable?dot(x,y,10,'#223984')+dot(x,y,5,'#fff'):m.db?`<g transform="translate(${x} ${y}) rotate(-16)" fill="#1a2c70" stroke="#344fd7" stroke-width="2"><path d="M-14 0H14" stroke-width="6"/><rect x="-17" y="-13" width="9" height="26" rx="3"/><rect x="8" y="-13" width="9" height="26" rx="3"/></g>`:dot(x,y,13,'#223984')+dot(x,y,9,'#526bfb')+dot(x,y,3,'#fff');
  if(flags.force)body+=line(x,y,x+r.dx*34,y-r.dy*34,'#c33e41',3,'marker-end="url(#mlArrow)"');
  return `<svg viewBox="0 0 360 250" role="img" aria-label="${esc(m.name)} reference position ${fmtLab(r.p)} percent"><defs><marker id="mlArrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#c33e41"/></marker></defs>${body}</svg>`
 }
 function plot(lines,labels,index=0,normalized=false){
  const ceiling=Math.max(.000001,...lines.flat());
  return `<svg class="mlChart" viewBox="0 0 360 145" role="img" aria-label="${esc(labels)}">
  <path d="M10 25H350 M10 75H350 M10 125H350" stroke="currentColor" opacity=".16" stroke-dasharray="4 3"/>
  ${lines.map((vs,i)=>'<polyline stroke="'+hues[i]+'" stroke-width="3" fill="none" points="'+vs.map((v,j)=>(10+340*j/(vs.length-1))+','+(125-98*v/ceiling)).join(' ')+'"/>').join('')}
  ${normalized?'':`<g id="mlPoint"><path d="M0 18V125" stroke="currentColor" opacity=".6"/><circle r="5" fill="#274afd"/></g>`}
  <text x="10" y="15" font-size="12" fill="currentColor">${normalized?'100%':fmtLab(ceiling,3)}</text></svg>`
 }
 function interactive(result,e){
  const {rows,m,peak}=result,torque=peak&&feature('torque'),n=rows.length-1;
  const metrics=[...(torque?[['tau','Torque · N·m'],...(m.kind==='arc'?[['angular','Torque by angle · N·m']]:[]),['arm','Moment arm · cm']]:[]),['travel','Travel · cm'],['force','Resistance · N'],...(feature('workCalc')?[['work','Positive work · J']]:[])];
  const labels={force:'Force vector',path:'Load path',...(m.joint?{muscle:'Muscle highlight'}:{}),...(m.kind==='arc'?{angle:'Segment angle'}:{}),...(torque?{arm:'Moment arm'}:{}),numbers:'Measurements'};
  const flags={force:true,path:true,muscle:true,numbers:true};
  const root=$('mlMotion');
  root.innerHTML=`<div id="mlDrawing"></div><small id="mlDiagramCaption">${esc(m.joint?m.joint+' reference · '+title(e):'Load path only · '+m.name)}</small><div class="bar"><b id="mlPosition"></b><div>${act('mlPlay','Play','soft')+act('mlZero','Reset','link')}</div></div>
    <input type="range" id="mlRange" min="0" max="${n}" value="0" aria-label="Movement position">
    <div id="mlLive"></div>${extraTools('Diagram layers',Object.entries(labels).map(([k,label])=>check('mlFlag'+k,label,flags[k])).join('')+note('Blue marks the load. Red shows resistance. Green highlights the primary region schematically.'),false)}
    ${feature('curve')?pick('chart','Resistance curve',metrics,metrics[0][0])+act('labExplain:curve','ⓘ Read the curve','link')+'<div id="mlGraph"></div><div id="mlTicks" class="bar"></div><small id="mlExtrema"></small>':''}`;
  if(!feature('motion')){for(const id of ['mlDrawing','mlDiagramCaption'])$(id).hidden=true;root.querySelector('.fold').hidden=true}
  const slider=$('mlRange'),play=root.querySelector('[data-do=mlPlay]');
  let running=false,frame,values=[];
  const render=()=>{
   const i=+slider.value,r=rows[i];
   if(feature('motion'))$('mlDrawing').innerHTML=diagram(result,r,flags);
   $('mlPosition').textContent=fmtLab(r.p,1)+'% of path';
   $('mlLive').textContent=flags.numbers?[r.angle!=null?round(r.angle,'°'):'',torque?round(r.tau,'N·m'):'',torque?round(r.arm*100,'cm'):'',feature('workCalc')?round(r.work,'J'):''].filter(Boolean).join('  ·  '):'';
   if($('mlPoint')){
    $('mlPoint').setAttribute('transform','translate('+(10+340*i/n)+' 0)');
    $('mlPoint').querySelector('circle').setAttribute('cy',125-98*values[i]/Math.max(.000001,...values))
   }
  };
  const stop=()=>{cancelAnimationFrame(frame);running=false;play.textContent='Play'};
  commands.mlPlay=()=>{
   if(running){stop();return}
   if(+slider.value===n)slider.value=0;
   const t=performance.now(),from=+slider.value;running=true;play.textContent='Pause';
   const draw=now=>{
    if(!slider.isConnected||page!=='lab'||document.hidden)return stop();
    slider.value=Math.min(n,Math.round(from+n*(now-t)/3200));render();
    if(+slider.value<n)frame=requestAnimationFrame(draw);else stop()
   };
   frame=requestAnimationFrame(draw)
  };
  commands.mlZero=()=>{stop();slider.value=0;render()};
  slider.oninput=()=>{stop();render()};
  for(const k in labels)$('mlFlag'+k).onchange=ev=>{flags[k]=ev.target.checked;render()};
  if($('mlchart')){
   function chart(){
    const k=get('chart'),field=k==='angular'?'tau':k;
    values=rows.map(x=>x[field]*(['arm','travel'].includes(k)?100:1));
    $('mlGraph').innerHTML=plot([values],k);
    const a=values.indexOf(Math.min(...values)),b=values.indexOf(Math.max(...values)),pos=i=>k==='angular'?round(rows[i].angle,'°'):fmtLab(rows[i].p,1)+'%';
    $('mlTicks').innerHTML='<small>'+pos(0)+'</small><small>'+pos(n)+'</small>';
    $('mlExtrema').textContent='Min '+fmtLab(values[a])+' at '+pos(a)+' · Max '+fmtLab(values[b])+' at '+pos(b);
    $('mlGraph').onclick=ev=>{const b=$('mlGraph').querySelector('svg').getBoundingClientRect();stop();slider.value=Math.round(n*clamp(((ev.clientX-b.left)/b.width*360-10)/340,0,1));render()};render()
   }
   $('mlchart').onchange=chart;chart()
  }else render()
 }
 function compare(e,base,w,r,u,pins){
  const host=$('mlCompare'),torque=!!base.peak&&feature('torque');
  const options=library.filter(x=>{
   const m=M.model(x);return x!==e&&families(x)===families(e)&&m.kind===base.m.kind&&!m.machine&&(m.free||m.cable)
  });
  host.innerHTML=box('Compare exercises',note('Keep the current setup as a reference, then adjust the inputs above. Compare up to three paths in the same movement family.')+
   '<div id="mlPinned"></div>'+pick('other','Add a reference',[[e.id,'Current technique'],...options.map(x=>[x.id,x.name])],e.id)+
   formNum('otherLoad','Comparison load ('+u+')',w,.001,100000)+flex(act('mlAddCompare','Add comparison','soft')+act('mlClearCompare','Clear','link'))+'<div id="mlCompareStatus" role="status"></div>');
  const render=()=>{
   $('mlPinned').innerHTML='';
   if(!pins.length)return;
   const all=[{e,base,w},...pins],metric=torque?'tau':feature('workCalc')?'work':'travel';
   const curves=all.map(x=>{const a=x.base.rows.map(y=>y[metric]);const peak=Math.max(...a);return a.map(y=>peak?y/peak:0)});
   $('mlPinned').innerHTML=(feature('curve')?plot(curves,'Normalized '+metric,0,true)+note('Normalized '+({tau:'external moment',work:'positive work',travel:'travel'})[metric]+' · each peak = 100%'):'')+
    all.map(({e,base:b,w},i)=>'<div class="mlComparison" style="border-left-color:'+hues[i]+'"><b>'+esc(e.name)+' · '+fmtLab(w)+' '+u+'</b><small>'+esc(title(e))+' · '+(b.c.angle!=null?fmtLab(b.c.angle)+'° force':b.m.cable?b.c.anchor+' pulley':b.m.machine?'Known resistance':'Gravity')+'</small>'+
      note([torque?round(b.peak.tau,'N·m')+' at '+fmtLab(b.peak.p,1)+'%':'',torque?round(b.peak.arm*100,'cm')+' arm':'',b.m.kind==='arc'?round(Math.abs(b.rows.at(-1).angle-b.rows[0].angle),'° ROM'):round(b.travel*100,'cm'),feature('workCalc')?round(b.positive,'J/rep'):''].filter(Boolean).join(' · '))+'</div>').join('')+
    (torque&&pins[0].base.peak.tau?note('Current peak moment is '+fmtLab(100*base.peak.tau/pins[0].base.peak.tau,1)+'% of the first reference. This comparison excludes internal joint and spinal loading.'):'')
  };
  commands.mlClearCompare=()=>{pins.length=0;render();$('mlCompareStatus').textContent=''};
  commands.mlAddCompare=()=>{
   try{
    if(pins.length>=2)throw Error('Clear a comparison before adding more.');
    if(!$('mlotherLoad').reportValidity())return;
    const x=db[get('other')],v=read('otherLoad'),b=M.run(x,v,r,u,x===e?base.c:M.defaults(x,state.profile?.heightCm||state.nutrition?.heightCm,gym()?.pulley));
    if(!b.rows.length)throw Error('No compatible resistance model.');
    pins.push({e:x,base:b,w:v});render();$('mlCompareStatus').textContent='';Usage.track('exercise_comparison_used')
   }catch(err){$('mlCompareStatus').textContent=err.message}
  };render()
 }
 Object.assign(commands,{labPick:id=>begin(db[id]),labTools:engineeringTools,
  analyze:(type,i,j,focus)=>{
   const h=type==='past'?state.history[i]:state.draft,ex=h.exercises[type==='past'?j:i];
   begin(lookup(ex.name),ex,h.unit,type==='past'?pretty(h.date):'Current draft',type==='past'?h.date:h.date||today(),focus)
  },labExplain:k=>modal('About this measure',note(meaning[k]))});
 screens.lab=home;
 return {home,begin}
})();



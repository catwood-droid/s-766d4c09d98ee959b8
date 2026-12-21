'use strict';
const Machines=(()=>{
 const R=Resistance,copy=p=>structuredClone(p),book=()=>state.machines||{v:1,list:[],last:[]};
 const applicable=ex=>!unladen(ex.sets[0].mode)&&ex.sets[0].mode!=='band';
 const activeProfiles=name=>book().list.filter(p=>!p.archived&&p.exercise===name);
 const short=(n,u='')=>n==null?'—':Number(n.toFixed(2)).toLocaleString('en-US',{maximumFractionDigits:2})+(u?' '+u:'');
 const station=p=>[p.gym,p.name].filter(Boolean).join(' · ')||R.kinds[p.kind];
 const strip=p=>{const v=copy(p);for(const k of ['notes','make','model','archived'])delete v[k];return v};
 function recall(name){
  const list=activeProfiles(name),last=book().last.filter(x=>x.exercise===name),g=gym()?.name;
  const byId=x=>list.find(p=>p.id===x?.id);
  return g?byId(last.find(x=>x.gym===g))||list.find(x=>x.gym===g):byId(last[0])||list[0]
 }
 function remember(p){
  if(!p.id)return;
  const b=book();b.last=[{gym:p.gym||'',exercise:p.exercise,id:p.id},...b.last.filter(x=>x.exercise!==p.exercise||x.gym!==(p.gym||''))];state.machines=b
 }
 function prior(ex,p){
  for(const h of state.history.slice().sort(first))for(const e of h.exercises)if(eq(e.name,ex.name))
   for(const s of work(e).slice().reverse())if(s.rig&&(!p||p.id&&p.id===s.rig.id))return s
 }
 function row(ex,i,s,j){
  const p=s.rig;
  if(!feature('equipment')||!applicable(ex))return p?note(R.title(p)):'';
  const remembered=!p&&!j&&recall(ex.name);
  return '<div class="rigRow">'+act('rig:'+i+':'+j,p?R.title(p):'Equipment calculator'+(remembered?' · '+station(remembered):''),'link')+
   (p&&R.hasPlates(p.kind)&&p.sym?'<div class="rigStep">'+act('rigNudge:'+i+':'+j+':-1','−','soft')+'<small>'+short(p.plates[0][0],p.u)+' / side</small>'+act('rigNudge:'+i+':'+j+':1','＋','soft')+'</div>':'')+(p?act('rigDirect:'+i+':'+j,'Direct entry','link'):'')+'</div>'
 }
 function setLoad(s,p,u){
  const x=R.calc(p);
  if(x.value==null||convert(x.value,p.u,u)>100000||convert(x.value,p.u,u)<=0&&p.kind!=='assist')throw Error('Choose a logging method with a valid load.');
  s.rig=strip(p);s.w=convert(x.value,p.u,u);delete s.tested;
  if(p.kind==='arms'&&['left','right'].includes(p.log))s.side=p.log==='left'?'Left':'Right'
 }
 function nudge(i,j,dir){
  const s=state.draft.exercises[i].sets[j],p=copy(s.rig),a=p.plates[0];
  if(a[1]+(+dir)<0)return;
  a[1]+=+dir;a[2]=a[1];try{setLoad(s,p,unit());draw()}catch(e){toast(e.message)}
 }
 function direct(i,j){
  const s=state.draft.exercises[i].sets[j];if(!s.rig)return;
  delete s.rig;s.w=null;draw();$('cards').children[i].querySelector('[data-j="'+j+'"] [data-field=w]')?.focus()
 }
 function diagram(p,forces=false){
  const rail=['sled','smith'].includes(p.kind),angle=p.angle??30;
  const arrows='<defs><marker id="rigPoint" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#f67839"/></marker></defs>';
  const line=(x,y,a,b,c,w=3,arrow=false)=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" '+(arrow?'marker-end="url(#rigPoint)"':'')+'/>';
  const arrow=(x,y,a,b)=>line(x,y,a,b,'#f67839',2.4,true);
  let scene='';
  if(rail){
   const co=Math.cos(angle*Math.PI/180),si=Math.sin(angle*Math.PI/180);
   scene=line(27,208,321,208,'#8696c7',6)+line(170-90*co,111+90*si,170-90*co,207,'#8593c2',6)+line(170+90*co,111-90*si,170+90*co,207,'#8593c2',6)+
    '<g transform="translate(170 111) rotate(-'+angle+')">'+line(-94,-5,94,-5,'#536aa8',6)+line(-94,6,94,6,'#536aa8',6)+
    '<rect x="-23" y="-15" width="46" height="30" rx="6" fill="#223bcc"/><rect x="-25" y="-43" width="7" height="56" rx="2" fill="#12225b"/><circle r="11" fill="#101d54" stroke="#93acff" stroke-width="4"/>'+
    (p.angle!=null?(p.angle>0?arrow(-29,-16,-78,-16):'')+arrow(29,-16,80,-16)+(forces&&p.angle<90?arrow(0,-18,0,-70):''):'')+'</g>'+
    (forces&&p.angle!=null?arrow(170,121,170,185):'')+'<text x="16" y="23" font-size="13" font-weight="700" fill="#20346b">'+(p.angle==null?'Angle unknown · schematic':angle+'° from horizontal')+'</text>'
  }
  if(R.hasPlates(p.kind)){
   for(const i of [1,2]){
    const n=p.plates.reduce((v,a)=>v+a[i],0),dx=Math.min(12,121/Math.max(1,n)),y=rail?256:53;
    let x=i===1?155:185,side=i===1?-1:1;
    scene+=line(30,y,310,y,'#798fc5',8);
    let count=0;
    for(const [j,a] of p.plates.entries()){
     if(!a[i])continue;
     const h=20+Math.min(40,Math.sqrt(a[0])*6);
     if(n>121){const end=x+side*dx*a[i];scene+='<rect x="'+Math.min(x,end)+'" y="'+(y-h/2)+'" width="'+Math.abs(x-end)+'" height="'+h+'" fill="'+['#293dce','#476dee','#162779'][j%3]+'"/>';x=end}
     else for(let k=0;k<a[i];k++){x+=side*dx;scene+='<rect x="'+(x-dx*.44)+'" y="'+(y-h/2)+'" width="'+dx*.88+'" height="'+h+'" rx="2" fill="'+['#293dce','#476dee','#162779'][j%3]+'"/>'}
     count+=a[i]
    }
    scene+='<text x="'+(i===1?90:250)+'" y="'+(y+49)+'" font-size="13" text-anchor="middle" fill="#19326a">'+(i===1?'Left':'Right')+' · '+count+'</text>'
   }
  }
  return scene?'<svg class="rigDiagram" role="img" aria-label="Equipment schematic with plate counts" viewBox="0 0 340 '+(rail?318:116)+'">'+arrows+scene+'</svg>':''
 }
 function details(p,r,lab=false,sets=[]){
  const v=R.calc(p,r),u=p.u,f=R.fu(u),G=R.gravity(u),k=p.kind;
  const rail=['sled','smith'].includes(k),a={};
  if(R.hasPlates(k)){
   if(v.even)a['Plates per side']=short(v.left,u);else{a.Left=short(v.left,u);a.Right=short(v.right,u)}
   a['Added plates']=short(v.plates,u);
   if(p.base==='start')a['Listed start']=short(p.empty,f);
   else a[k==='sled'?'Empty sled':'Unloaded mass']=short(p.base==='mass'?p.empty:null,u);
   a['Loaded mass']=short(v.total,u)
  }else{
   a[R.labels[k==='dumbbell'?'hand':k]||'Setting']=short(p.setting,u);
   if(v.logs.pair!=null)a['Both hands']=short(v.logs.pair,u);
   if(k==='cable')a['Pulley']=p.compensated?'Already adjusted':p.ratio?p.ratio+':1':'Unknown'
  }
  if(v.torque!=null)a['Plates · pivot moment']=short(v.torque,'N·m');
  if(v.force!=null||rail)a[rail?'Ideal rail force':k==='lever'?'Plates at handle':k==='dumbbell'?'One hand':'Resistance']=v.force==null?'Unavailable':short(v.force/G,f)+' · '+short(v.force,'N');
  if(lab&&rail){
   a['Rail angle']=short(p.angle,'°');a['Gravity']=short(v.weight,'N');a['Normal reaction']=short(v.normal,'N');
   a['Rail travel']=short(v.meters==null?null:v.meters*100,'cm');a['Vertical rise']=short(v.height==null?null:v.height*100,'cm');
   a['Work / rep']=short(v.work,'J');a['Work / set']=short(v.set,'J');a['Mean lifting power']=short(v.power,'W');
   const same=sets.filter(s=>s.rig&&R.station(s.rig)===R.station(p)&&!s.warm);
   const ws=same.map(s=>R.calc(s.rig,s.r).set);
   if(ws.length&&ws.every(Number.isFinite))a['Working sets · same setup ('+ws.length+')']=short(sum(ws),'J')
  }
  const hint=rail?'Direct rails only. Gravity acts down the rails. Friction, acceleration, counterbalances and other mechanisms are excluded. This estimates external resistance, not joint or muscle force.':k==='lever'?'Plates only at one angle. Empty lever, bar and counterweight moments are excluded.':k==='cable'?'One handle per stack. Use an adjusted label as printed. Unknown routing gives no force estimate.':k==='assist'?'Assistance is recorded separately. Less assistance is a progression.':k==='arms'?'Log one arm at a time for unilateral work. Actual handle forces depend on linkage.':k==='stack'?'Use the display unless the endpoint force is verified.':k==='plate'?'Linkage unknown. No force inferred.':'';
  return stats(a)+(hint?note(hint):'')+(R.hasPlates(k)&&!v.even&&k!=='arms'?'<p class="rigWarn">Uneven loading. Balance both sides on equipment requiring symmetry.</p>':'')
 }
 function history(ex,u,i,j,expanded=false){
  const rig=ex.sets.some(s=>s.rig),working=work(ex),label=quantity(ex.sets[0]);
  const rows=ex.sets.map((s,n)=>{
   const p=s.rig,x=p?R.calc(p):null;
   const sides=p&&R.hasPlates(p.kind)?(x.even?short(x.left,p.u):short(x.left)+' / '+short(x.right,p.u)):'—';
   const meta=[p&&R.title(p),s.band,s.side,effortText(s),feature('setNotes')&&s.note,s.tested&&'Tested max'].filter(Boolean).join(' · ');
   return '<tr><td>'+(s.warm?'W':n+1)+'</td>'+(rig?'<td>'+sides+'</td><td>'+(x?short(x.total,p.u):'—')+'</td>':'')+'<td>'+(!unladen(s.mode)?(s.mode==='assist'?'−':s.mode==='added'?'+':'')+short(s.w,R.loadUnit(s,u)):'—')+'</td><td>'+s.r+'</td></tr>'+(meta?'<tr><td colspan="5"><small>'+esc(meta)+'</small></td></tr>':'')
  }).join('');
  return '<details class="rigHistory" '+(expanded||!Customize.config().compactCards?'open':'')+'><summary>'+esc(ex.name)+' · '+countLabel(working.length,'work set')+'</summary><table><thead><tr><th>Set</th>'+(rig?'<th>Per side</th><th>Total</th>':'')+'<th>Logged</th><th>'+label+'</th></tr></thead><tbody>'+rows+'</tbody></table><small>'+countLabel(working.length,'working set')+' · '+sum(working.map(s=>s.r))+' '+label.toLowerCase()+'</small>'+
   flex((lookup(ex.name)?act('analyze:past:'+i+':'+j,'Analyze in Setbook Lab','soft'):'')+(!rig&&activeProfiles(ex.name).length?act('rigPast:'+i+':'+j,'Link machine','link'):'')+act('rigTrends:'+i+':'+j,'View progress','link'))+'</details>'
 }
 function open(i,j){
  i=+i;j=+j;
  const ex=state.draft.exercises[i],s=ex.sets[j],e=lookup(ex.name),saved=recall(ex.name),old=prior(ex,saved);
  const def=()=>({...R.fresh(R.guess(e),unit()),exercise:ex.name,gym:gym()?.name||''});
  let p=copy(s.rig||ex.sets[j-1]?.rig||saved||def()),reps=s.r??'',expanded=false;
  if(!s.rig&&!ex.sets[j-1]?.rig&&!saved&&!R.hasPlates(p.kind))p.setting=s.w;
  const meta={gym:'Gym',name:'Machine name',make:'Manufacturer',model:'Model',seat:'Seat',back:'Backrest',stop:'Safety stop',settings:'Machine settings',notes:'Personal notes'};
  const input=(k,title,min=0,max=100000)=>num('rg'+k,title,p[k],min,max,'any',false);
  const button=(action,title,c='soft')=>'<button type="button" class="'+c+'" data-rig="'+action+'">'+esc(title)+'</button>';
  function render(){
   const k=p.kind,u=p.u,rail=['sled','smith'].includes(k),plate=R.hasPlates(k),profiles=activeProfiles(ex.name);
   const same=profiles.find(a=>a.id===p.id);
   const kinds=['assist','added'].includes(s.mode)?[[s.mode,R.kinds[s.mode]]]:Object.entries(R.kinds).filter(([x])=>!['assist','added'].includes(x));
   const history=prior(ex,p.id?p:null);
   const card=select('rgProfile','My equipment',[['','New setup'],...profiles.map(a=>[a.id,station(a)])],same?.id||'')+
    (history?button('reuse','Reuse last · '+short(history.w===0?0:R.calc(history.rig).value,R.loadUnit(history,history.rig.u))+' × '+history.r,'link'):'')+
    select('rgKind','Equipment',kinds,k)+
    (plate&&k!=='arms'&&k!=='lever'?select('rgBase','Unloaded information',[['unknown','Unknown'],['mass',k==='bar'?'Bar mass':k==='sled'?'Physical sled mass':'Unloaded mass'],...(rail?[['start','Manufacturer starting resistance']]:[])],p.base)+
    (p.base!=='unknown'?input('empty',p.base==='start'?'Starting resistance ('+R.fu(u)+')':(k==='sled'?'Empty sled':'Unloaded')+' ('+u+')'):''):'')+
    (rail?input('angle','Track angle from horizontal (°)',0,90)+'<details class="rigMore"><summary>Travel & timing · optional</summary>'+input('travel','Sled travel ('+(u==='lb'?'in':'cm')+')',0,500)+input('seconds','Lifting seconds per rep',0,600)+'<details><summary>How to measure</summary>'+note('Measure the distance along the rails between the start and finish of one repetition. Use fixed reference marks and measure with the machine secured and stationary. Time only the lifting phase.')+'</details></details>':'')+
    (k==='lever'?input('radius','Pivot to plate center (cm)',0,1000)+input('theta','Arm to gravity angle (°)',0,180)+input('perp','Perpendicular handle arm (cm)',0,1000):'')+
    (!plate?input('setting',({assist:'Assistance',added:'Added weight',dumbbell:'One dumbbell',cable:'One stack'}[k]||'Stack label')+' ('+u+')'):'')+
    (k==='dumbbell'?check('rgSingle','One hand only',p.single):'')+
    (k==='cable'?check('rgComp','Stack label is already adjusted',p.compensated)+(!p.compensated?select('rgRatio','Pulley ratio',[['','Unknown'],...[1,2,3,4].map(n=>[n,n+':1']),['custom','Custom']],p.customRatio?'custom':p.ratio||'')+(p.customRatio?input('ratio','Mechanical advantage (x : 1)',.01,100):''):''):'')+
    (k==='stack'?input('verified','Verified endpoint force ('+R.fu(u)+') · optional'):'');
   const prev=$('rgPanel')?$('modal').scrollTop:0;
   modal('Equipment calculator','<div id="rgPanel"><h3>'+esc(ex.name)+'</h3>'+card+
    (plate?'<div id="rgDiagram"></div>'+check('rgSym','Same plates on both sides',p.sym)+'<div id="rgPlates"></div><div class="rigAdd">'+num('rgCustom','Custom plate ('+u+')',null,.001,10000,'any',false)+button('custom','Add plate')+'</div>':'')+
    '<div id="rgResults" aria-live="polite"></div>'+select('rgLog','Log as',[],null)+num('rgReps',quantity(s)+' · set '+(j+1),reps,1,10000,1,false)+
    '<details class="rigMore" id="rgEdit" '+(expanded?'open':'')+'><summary>Save or edit machine</summary>'+Object.entries(meta).map(([key,title])=>field('rg'+key,title,p[key]??same?.[key]??'','text','maxlength="'+(key==='notes'?500:80)+'"')).join('')+flex(button('save',same?'Save changes':'Save machine profile')+(same?button('copy','Duplicate')+button('archive','Archive','link'):'') )+'</details>'+
    '<div class="rigFooter"><span id="rgStatus" role="status"></span>'+button('use','Use weight','primary wide')+(e&&feature('mechanics')?button('lab','Use & analyze in Setbook Lab','link wide'):'')+'</div></div>');
   const el=$('rgPanel');
   function steps(){
    if(!plate)return;
    $('rgPlates').innerHTML='<small>'+(p.sym?'Plates per side':'Independent loading · left / right')+'</small>'+p.plates.map(([w,l,r],n)=>'<div class="rigPlate"><b>'+short(w,u)+'</b>'+[1,...(p.sym?[]:[2])].map(t=>'<div class="rigStep"><button type="button" data-rig="inc:'+n+':'+t+':-1" aria-label="Remove '+w+' '+u+' '+(p.sym?'per side':t===1?'left':'right')+'">−</button><b>'+(t===1?l:r)+'</b><button type="button" data-rig="inc:'+n+':'+t+':1" aria-label="Add '+w+' '+u+' '+(p.sym?'per side':t===1?'left':'right')+'">+</button></div>').join('')+'</div>').join('')
   }
   function refresh(){
    $('rgStatus').textContent='';
    if(!R.valid(p)||el.querySelector('input:invalid:not(#rgCustom)')){$('rgStatus').textContent='Check the highlighted numbers.';$('rgResults').innerHTML='';return}
    const v=R.calc(p);
    if(plate)$('rgDiagram').innerHTML=diagram(p)+(p.sym?'<div class="rigStep">'+button('inc:0:1:-1','−')+'<b>'+p.plates[0][1]+' × '+short(p.plates[0][0],u)+' per side</b>'+button('inc:0:1:1','+')+'</div>':'');
    $('rgResults').innerHTML=details(p,reps);
    const choices=Object.keys(v.logs);
    if(!choices.includes(p.log))p.log=choices[0];
    $('rgLog').innerHTML=opt(choices.map(x=>[x,R.labels[x]+' · '+short(v.logs[x],x==='force'?R.fu(u):u)]),p.log);
    const load=v.logs[p.log];
    el.querySelector('[data-rig=use]').textContent=load==null?'Use weight':'Use '+short(convert(load,u,unit()),p.log==='force'?R.fu(unit()):unit());
    if(!v.even&&k!=='arms')$('rgStatus').textContent='Uneven loading · check both sides'
   }
   el.oninput=ev=>{
    const t=ev.target,key=t.id.slice(2);
    if(t.type==='number'&&key!=='Custom'){
     if(key==='Reps')reps=t.value;else p[key]=t.value===''?null:t.valueAsNumber;
     refresh()
    }else if(Object.hasOwn(meta,key))p[key]=t.value
   };
   el.onchange=ev=>{
    const t=ev.target,key=t.id.slice(2);
    if(key==='Log'){p.log=t.value;refresh();return}
    if(key==='Profile'){p=copy(profiles.find(a=>a.id===t.value)||def());expanded=false}
    else if(key==='Kind')p={...R.fresh(t.value,unit()),exercise:ex.name,gym:p.gym};
    else if(key==='Base'){p.base=t.value;p.empty=null}
    else if(key==='Sym'){
     if(t.checked&&p.plates.some(a=>a[1]!==a[2])&&!confirm('Replace right plate counts with the left side?')){t.checked=false;return}
     p.sym=t.checked;if(p.sym)p.plates.forEach(a=>a[2]=a[1])
    }else if(key==='Comp'){p.compensated=t.checked;p.ratio=null;p.customRatio=false}
    else if(key==='Single')p.single=t.checked;
    else if(key==='Ratio'){p.customRatio=t.value==='custom';p.ratio=p.customRatio?null:+t.value||null}
    else return;
    render()
   };
   el.onclick=ev=>{
    const action=ev.target.closest('[data-rig]')?.dataset.rig;if(!action)return;
    const [op,n,t,d]=action.split(':');
    try{
     if(op==='inc'){
      const a=p.plates[n];a[t]=clamp(a[t]+(+d),0,100);if(p.sym)a[2]=a[1];steps();refresh();return
     }
     if(op==='reuse'){p=copy(history.rig);reps=history.r;render();return}
     if(op==='custom'){
      const w=number('rgCustom');if(!(w>=.001&&w<=10000)||p.plates.length>=40||p.plates.some(a=>a[0]===w))throw Error('Choose a new positive plate size.');
      p.plates.push([w,0,0]);$('rgCustom').value='';steps();refresh();return
     }
     if(op==='archive'){
      if(!confirm('Archive this machine? Past sets keep their original settings.'))return;
      const before=copy(book());same.archived=true;
      if(!persist()){state.machines=before;throw Error('Storage unavailable.')}
      p=def();expanded=false;render();return
     }
     if(el.querySelector('input:invalid:not(#rgCustom)'))throw Error('Check the numbers above.');
     if(op==='save'||op==='copy'){
      for(const key of Object.keys(meta))p[key]=val('rg'+key);
      if(!p.name)throw Error('Enter a machine name.');
      if(p.gym.length>80||p.name.length>80)throw Error('Enter a machine name.');
      if(!R.valid(p))throw Error('Check the settings.');
      const before=copy(book()),b=book(),newEntry=!same||op==='copy';
      if(newEntry){p.id=idNew();if(op==='copy')p.name=p.name.slice(0,70)+' copy'}
      if(!same||R.station(same)!==R.station(p))p.revision=idNew();
      if(newEntry)b.list.push(copy(p));else b.list[b.list.indexOf(same)]=copy(p);
      state.machines=b;remember(p);
      if(!persist()){state.machines=before;throw Error('Could not save machine.')}
      expanded=false;render();$('rgStatus').textContent='Machine saved';return
     }
     if(op==='lab'&&s.warm&&ex.sets.some(a=>!a.warm&&validSet(a)))throw Error('Use weight to save this warm-up. Lab analyzes the working sets.');
     if(op==='lab'&&!reps)throw Error('Enter '+quantity(s).toLowerCase()+' first.');
     if(!R.valid(p))throw Error('Check the equipment values.');
     const next=copy(s);setLoad(next,p,unit());next.r=reps?+reps:null;
     if(next.r!==null&&!validSet(next))throw Error('Check the load and count.');
     const before=copy(book());ex.sets[j]=next;remember(p);
     if(!persist()){state.machines=before;ex.sets[j]=s;throw Error('Could not save the draft.')}
     Usage.beginWorkout();Usage.track('equipment_calculator_used');closeDialog();draw();
     if(op==='lab')commands.analyze('draft',i,undefined,j);
     else if(!reps)$('cards').children[i].querySelector('[data-j="'+j+'"] [data-field=r]')?.focus()
    }catch(err){$('rgStatus').textContent=err.message}
   };
   steps();refresh();$('modal').scrollTop=prev
  }
  render()
 }
 function associate(i,j){
  const ex=state.history[i].exercises[j],list=activeProfiles(ex.name);
  if(!list.length||ex.sets.some(s=>s.rig))return;
  formBox('Link a previous workout',select('rgLink','Machine',list.map(p=>[p.id,station(p)]))+note('Confirm only if these sets used this machine. Original weights stay unchanged in a separate historical series. No plate counts or unloaded weights are assumed.'),()=>{
   const p=list.find(x=>x.id===val('rgLink'));if(!p)return;
   if(!confirm('Link these sets to '+station(p)+'?'))return;
   const old=ex.device;ex.device='Legacy '+p.id+' · '+station(p).slice(0,25);
   if(!persist()){ex.device=old;throw Error('Storage unavailable.')}closeDialog();past()
  },'Link without changing weights')
 }
 Object.assign(commands,{rig:open,rigDirect:direct,rigNudge:nudge,rigPast:associate,rigTrends:(i,j)=>{currentLift=state.history[i].exercises[j].name;closeDialog();goTab('trends')}});
 return {row,history,diagram,details}
})();


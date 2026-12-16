'use strict';
const routines={
 Push:'bench_press shoulder_press dumbbell_lateral_raise tricep_pushdown',Pull:'lat_pulldown dumbbell_row reverse_fly hammer_curl',Legs:'squat romanian_deadlift leg_extension seated_leg_curl standing_calf_raise',
 Upper:'bench_press bent_over_row shoulder_press pull_up',Lower:'front_squat hip_thrust lying_leg_curl seated_calf_raise',
 'Chest & back':'incline_bench_press pull_up dumbbell_fly seated_cable_row','Arms & shoulders':'arnold_press barbell_curl skull_crusher cable_lateral_raise',
 Chest:'bench_press incline_dumbbell_bench_press horizontal_cable_fly',Back:'deadlift pull_up seated_cable_row',Shoulders:'shoulder_press dumbbell_lateral_raise reverse_fly',Arms:'ez_bar_curl overhead_cable_extension hammer_curl',
 'Full body':'squat bench_press dumbbell_row romanian_deadlift plank',Beginner:'goblet_squat machine_chest_press lat_pulldown glute_bridge',
 Powerlifting:'squat bench_press deadlift',Powerbuilding:'deadlift incline_bench_press front_squat barbell_curl',
 Dumbbells:'goblet_squat dumbbell_floor_press dumbbell_row dumbbell_romanian_deadlift',Home:'deep_squat push_up glute_bridge plank'
};
const programs={
 'Push / Pull / Legs':['Push','Pull','Legs'],'Upper / Lower':['Upper','Lower'],'Arnold split':['Chest & back','Arms & shoulders','Legs'],'Full body':['Full body'],'Bro split':['Chest','Back','Legs','Shoulders','Arms'],
 'Beginner resistance':['Beginner'],'Intermediate hypertrophy':['Upper','Lower','Push','Pull','Legs'],Powerlifting:['Powerlifting'],Powerbuilding:['Powerbuilding'],'Dumbbell only':['Dumbbells'],'Home workout':['Home'],'Three days':['Full body','Upper','Lower'],'Four days':['Upper','Lower','Upper','Lower'],'Five days':['Chest','Back','Legs','Shoulders','Arms'],'Six days':['Push','Pull','Legs','Push','Pull','Legs']
};
function linePlan(e){const m=e.measure;return {name:e.name,n:3,lo:timed(m)?20:lengthMode(m)?10:8,hi:timed(m)?40:lengthMode(m)?30:12,method:'Double',pair:'',notes:'',warm:0,load:null,effort:'',alt:''}}
function example(k){
 const group=Object.keys(programs)[k],sessions=programs[group];
 return sessions.map((name,j)=>({id:idNew(),unit:unit(),group,name,days:[(1+Math.floor(j*7/sessions.length))%7],rows:routines[name].split(' ').map(id=>linePlan(db[id]))}))
}
const activeTemplates=()=>(state.templates||[]).filter(t=>!t.archived);
const template=id=>state.templates?.find(t=>t.id===id);
screens.templates=()=>{
 const t=state.templates||[];
 const cards=t.map(x=>box(x.name,note([x.group,x.archived?'Archived':x.days.map(j=>daysNames[j]).join(', '),x.rows.length+' exercises'].filter(Boolean).join(' · '))+note(x.rows.map(r=>r.name+(lookup(r.name)&&!available(lookup(r.name))?' (check equipment)':'')).join(' / '))+
 flex((x.archived?'':act('start:'+x.id,'Start','primary'))+act('editPlan:'+x.id,'Edit')+act('copyPlan:'+x.id,'Duplicate')+act('archive:'+x.id,x.archived?'Restore':'Archive')+act('sharePlan:'+x.id,'Share')+(x.group&&!x.archived?act('sharePlan:split:'+x.id,'Share split'):'')+act('deletePlan:'+x.id,'Delete','danger')))).join('');
 panel('Templates & splits',box('Your training week',note('Assign days to plan a split. Starting a routine leaves its prescriptions separate from your actual sets.')+flex(act('editPlan','New routine','primary')+act('draftPlan','Use draft')+act('importPlan','Scan or Import Workout')+(activeTemplates().length?act('sharePlan:week','Share active week'):'')))+cols(cards)+box('Editable examples',Object.keys(programs).map((name,i)=>{const x=example(i);return sections([['example:'+i,name,x.map(a=>a.name).join(' · ')+(x.every(t=>t.rows.every(r=>available(lookup(r.name))))?'':' · Check equipment')]])}).join('')))
};
function savePlans(plans){(state.templates??=[]).push(...plans);commitView('templates');if($('warning').hidden)Usage.track('template_created')}
function editPlan(id,initial){
 const t=structuredClone(initial||template(id)||{id:idNew(),name:'',unit:unit(),days:[],rows:[]});
 const opts=names().sort();
 const row=(r,i)=>{
  const e=lookup(r.name),m=e?.measure;
  return `<details class="editRow" draggable="true" data-line="${i}"><summary>${i+1}. ${esc(r.name)} · ${r.n} sets</summary>
  ${flex(act('up:'+i,'↑ Up')+act('down:'+i,'↓ Down')+act('cut:'+i,'Remove'))}
  ${cols(num('sets'+i,'Work sets',r.n,1,50,1)+num('warm'+i,'Warm-up rows',r.warm,0,10,1)+num('lo'+i,'Min '+quantity({mode:m}),r.lo,1,10000,1)+num('hi'+i,'Max',r.hi,1,10000,1)+(unladen(m)?'':num('wt'+i,'Starting '+t.unit,r.load,0,100000,'any',false))+field('pair'+i,'Superset',r.pair,'text','maxlength="12"'))}
  ${select('eff'+i,'Effort target',['','RPE 6','RPE 7','RPE 8','RPE 9','RPE 10','RIR 1','RIR 2','RIR 3','RIR 4'],r.effort)}
  ${select('method'+i,'Progression',methods,r.method)}
  ${select('alt'+i,'Substitution',['',...opts.filter(n=>n!==r.name)],r.alt)}
  ${field('note'+i,'Private notes',r.notes,'text','maxlength="400"')}</details>`
 };
 formBox('Routine editor',field('planName','Routine name',t.name,'text','maxlength="80" required')+field('splitName','Split name',t.group,'text','maxlength="80"')+daysChecks(t.days)+note('Drag rows or open one for ordering, targets, supersets and substitutions.')+'<div id="lines"></div>'+select('newLine','Exercise',opts)+act('appendLine','＋ Add exercise','soft wide'),()=>{
  read();if(!val('planName')||!t.rows.length||t.rows.length>40||t.rows.some(r=>r.lo>r.hi))throw Error('Name the routine and check 1–40 exercises and their ranges.');
  t.name=val('planName');t.group=val('splitName');t.days=readDays();
  if(id){Object.assign(template(id),t);commitView('templates')}else savePlans([t])
 });
 function read(){t.rows.forEach((r,i)=>Object.assign(r,{n:number('sets'+i),warm:number('warm'+i),lo:number('lo'+i),hi:number('hi'+i),load:$('wt'+i)&&val('wt'+i)?number('wt'+i):null,method:val('method'+i),alt:val('alt'+i),notes:val('note'+i),effort:val('eff'+i),pair:val('pair'+i)}))}
 function paint(){$('lines').innerHTML=t.rows.map(row).join('');t.rows.forEach((_,i)=>{for(const [key,on] of Object.entries({eff:Customize.config().effort!=='Off',pair:feature('supersets'),warm:feature('warm'),note:feature('exerciseNotes'),alt:feature('subs'),method:feature('progression')}))$(key+i).closest('label').hidden=!on})}
 function move(i,j){read();if(j>=0&&j<t.rows.length)t.rows.splice(j,0,t.rows.splice(i,1)[0]);paint()}
 let source;
 $('lines').ondragstart=ev=>{source=+ev.target.closest('[data-line]').dataset.line;ev.dataTransfer.setData('text/plain',String(source))};
 $('lines').ondragover=ev=>ev.preventDefault();$('lines').ondrop=ev=>{ev.preventDefault();const el=ev.target.closest('[data-line]');if(el&&Number.isInteger(source))move(source,+el.dataset.line);source=null};
 Object.assign(commands,{up:i=>move(+i,i-1),down:i=>move(+i,+i+1),cut:i=>{read();t.rows.splice(i,1);paint()},appendLine:()=>{
 const name=val('newLine');if(t.rows.some(r=>eq(r.name,name))){$('error').textContent='Already in routine.';return}read();t.rows.push(linePlan(lookup(name)||{name}));paint();$('lines').lastElementChild.open=true
 }});paint()
}
function fromWorkout(h){
 editPlan(null,{id:idNew(),name:h.title||'Workout '+h.date,unit:h.unit,days:[],rows:h.exercises.map(ex=>{
 const a=work(ex);return {...linePlan(lookup(ex.name)||ex),name:ex.name,n:Math.max(1,ex.sets.filter(s=>!s.warm).length),warm:ex.sets.filter(s=>s.warm).length,notes:ex.notes||'',pair:ex.pair||'',...(a.length?{lo:Math.min(...a.map(s=>s.r)),hi:Math.max(...a.map(s=>s.r))}:{})}
 })})
}
function start(id){
 const t=template(id);
 function apply(){
 const exercises=t.rows.map(r=>{
 const e=lookup(r.name),ex=lift(r.name),last=sessions(ex.name,ex.device||'')[0],m=e?.measure;
 ex.pair=r.pair;ex.notes=r.notes||last?.ex.notes||'';ex.rule={sets:r.n,low:r.lo,high:r.hi,method:r.method};
 ex.target=[r.n+' × '+r.lo+'–'+r.hi+' '+quantity({mode:m}).toLowerCase(),Customize.config().effort!=='Off'&&r.effort,feature('subs')&&r.alt?'Alternative · '+r.alt:''].filter(Boolean).join(' · ');
 ex.sets=Array.from({length:r.n+r.warm},(_,j)=>({...blank(m),warm:j<r.warm}));
 ex.plan=ex.sets.map((s,j)=>{const old=last?.sets[j-r.warm]||last?.sets.at(-1);return s.warm?{}:{w:r.load==null?old?.w:convert(r.load,t.unit,unit()),r:old?.r||r.lo,band:old?.band||''}});
 return ex
 });
 state.draft={date:today(),unit:unit(),title:t.name,exercises};state.edit=null;Usage.beginWorkout();goTab('log');if($('warning').hidden)Usage.track('template_used')
 }
 if(emptyDraft()&&!state.draft.notes&&!state.draft.title)apply();else ask('Replace unfinished workout?','This will replace the current draft. Your saved history will stay intact.','Replace draft',apply)
}
Object.assign(commands,{start,editPlan,example:i=>{const ts=example(i);modal(ts[0].group,ts.map(t=>box(t.name,note(t.rows.map(r=>r.name).join(' · ')))).join('')+act('saveExample','Add editable routines','primary wide'));commands.saveExample=()=>savePlans(ts)},
 draftPlan:()=>fromWorkout(state.draft),fromHistory:i=>fromWorkout(state.history[i]),copyPlan:id=>editPlan(null,{...structuredClone(template(id)),id:idNew(),name:template(id).name+' copy'}),
 archive:id=>{const t=template(id);t.archived=!t.archived;commitView()},deletePlan:id=>ask('Delete routine?',esc(template(id).name),'Delete',()=>{state.templates=state.templates.filter(t=>t.id!==id);commitView()})});
function encodePlans(ts,weights){
 const raw=JSON.stringify([1,ts.map(t=>[t.name,t.group||'',t.unit,t.days,t.rows.map(r=>[lookup(r.name)?.custom||!lookup(r.name)?'~'+r.name:lookup(r.name).id,r.n,r.lo,r.hi,r.effort,r.warm,r.pair,r.method,weights?r.load:null,r.alt||''])])]);
 return 'SB1.'+btoa(Array.from(new TextEncoder().encode(raw),v=>String.fromCharCode(v)).join('')).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
function decodePlans(str){
 if(str.startsWith(PUBLIC_APP+'#plan='))str=str.slice((PUBLIC_APP+'#plan=').length);
 function ok(v){if(!v)throw Error('Invalid or unsupported Setbook template.')}
 ok(/^SB1\.[\w-]+$/.test(str)&&str.length<150000);
 const obj=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(str.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))));
 const strOk=(x,n=80)=>typeof x==='string'&&x.length<=n&&!/[\u0000-\u001f<>]/.test(x),int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 ok(Array.isArray(obj)&&obj.length===2&&obj[0]===1&&Array.isArray(obj[1])&&int(obj[1].length,1,40));
 return obj[1].map(a=>{
  ok(Array.isArray(a)&&a.length===5);const [name,group,unit,days,lines]=a;
  ok(strOk(name)&&name.trim()&&strOk(group)&&['lb','kg'].includes(unit)&&Array.isArray(days)&&days.length<=7&&days.every(x=>int(x,0,6))&&Array.isArray(lines)&&int(lines.length,1,40));
  const rows=lines.map(l=>{
   ok(Array.isArray(l)&&l.length===10);
   const [id,n,lo,hi,effort,warm,pair,method,load,alt]=l;
   ok(strOk(id,81)&&(id.startsWith('~')?id.slice(1).trim():Object.hasOwn(db,id)&&!db[id].custom)&&int(n,1,50)&&int(lo,1,10000)&&int(hi,lo,10000)&&strOk(effort,10)&&(!effort||/^(RPE (6|7|8|9|10)|RIR [1-4])$/.test(effort))&&int(warm,0,10)&&strOk(pair,12)&&methods.includes(method)&&strOk(alt)&&(load===null||Number.isFinite(load)&&load>=0&&load<=100000));
   return {name:id.startsWith('~')?id.slice(1):db[id].name,n,lo,hi,effort,warm,pair,method,load,alt,notes:''}
  });
  ok(uniq(rows.map(r=>norm(r.name))).length===rows.length);
  return {name,group,unit,days,rows,id:idNew()}
 })
}
function sharePlan(id,member){
 const ts=id==='week'?activeTemplates():id==='split'?activeTemplates().filter(t=>t.group===template(member).group):[template(id)];
 Usage.track('template_share_initiated');modal('Share routine',note('Review names, training days, targets and substitutions below. Private notes, accounts and results stay here.')+check('includeLoads','Include prescribed weights',false)+'<div id="sharePreview"></div><canvas id="routineQR" aria-label="Routine QR code"></canvas><textarea id="shareData" class="wide" readonly rows="3"></textarea>'+flex(act('copyPlanData','Copy text')+act('filePlan','Download file')+act('nativePlan','Share','primary')));
 function paint(){
  const text=encodePlans(ts,$('includeLoads').checked),link=PUBLIC_APP+'#plan='+text,c=$('routineQR');
  $('shareData').value=text;$('sharePreview').innerHTML=preview(ts,$('includeLoads').checked);c.hidden=true;
  try{
   if(link.length>1350)throw Error();
   const qr=qrcode(0,'M');qr.addData(link);qr.make();const n=qr.getModuleCount(),ctx=c.getContext('2d');c.width=c.height=(n+8)*10;
   ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';
   for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))ctx.fillRect(10*(j+4),10*(i+4),10,10);
   c.hidden=false
  }catch{$('sharePreview').innerHTML+=note('Too large for a reliable QR. Use file or copy instead.')}
  commands.copyPlanData=async()=>{try{await navigator.clipboard.writeText(text);$('error').textContent='Copied'}catch{$('shareData').select();$('error').textContent='Copy the selected text.'}};
  commands.filePlan=()=>download('Setbook-routine.sbr',text,'text/plain');
  commands.nativePlan=async()=>{if(!navigator.share)return commands.copyPlanData();try{await navigator.share(c.hidden?{text}:{title:'Setbook routine',url:link})}catch(e){if(e.name!=='AbortError')commands.filePlan()}}
 }
 $('includeLoads').onchange=paint;paint()
}
function preview(ts,weight=true){
 return ts.map(t=>box(t.name,note([t.group,countLabel(t.rows.length,'exercise'),t.days.map(i=>daysNames[i]).join(' ')].filter(Boolean).join(' · '))+t.rows.map(r=>note([r.name,r.n+' × '+r.lo+'–'+r.hi,r.effort,r.warm?r.warm+' warm-ups':'',r.pair?'Group '+r.pair:'',r.method,weight&&r.load!=null?r.load+' '+t.unit:'',r.alt?'Alt '+r.alt:'',lookup(r.name)?.tools.join(' / ')||'Missing custom exercise'].filter(Boolean).join(' · '))).join(''))).join('')
}
function importPlan(data=''){
 modal('Scan or Import Workout','<label>Template or QR image<input type="file" id="planFile" accept=".sbr,.txt,image/*"></label><label>Take QR photo<input type="file" id="photo" accept="image/*" capture="environment"></label><label>Paste template<textarea id="pastePlan" rows="3" class="wide"></textarea></label>'+act('readPlan','Preview','soft wide')+'<div id="preview"></div>');
 async function readFile(ev){
  const file=ev.target.files[0];if(!file)return;
  try{
   if(file.size>12000000)throw Error();
   if(!file.type.startsWith('image/'))$('pastePlan').value=await file.text();
   else{
     const img=new Image();img.src=URL.createObjectURL(file);
     try{await img.decode();const c=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.width,img.height));c.width=img.width*scale;c.height=img.height*scale;
     const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
     $('pastePlan').value=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height).data}finally{URL.revokeObjectURL(img.src)}
   }
   commands.readPlan()
  }catch{$('preview').replaceChildren();$('error').textContent='Unable to read this file. Try a clearer photo or paste the template.'}
 }
 $('planFile').onchange=$('photo').onchange=readFile;
 $('pastePlan').oninput=()=>$('preview').replaceChildren();
 commands.readPlan=()=>{
   $('preview').replaceChildren();$('error').textContent='';
   try{const plans=decodePlans(val('pastePlan'));
    $('preview').innerHTML=preview(plans)+(plans.some(t=>t.rows.some(r=>!lookup(r.name)))?note('Create missing exercises before importing.'):act('confirmPlans','Import as new routines','primary wide'));
    commands.confirmPlans=()=>savePlans(plans)
   }catch{$('error').textContent='Invalid template. Check the complete code and version.'}
 };
 if(data){$('pastePlan').value=data;commands.readPlan()}
}
Object.assign(commands,{sharePlan,importPlan});

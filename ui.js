'use strict';
const act=(cmd,label,c='')=>`<button type="button" class="${c}" data-do="${esc(cmd)}">${esc(label)}</button>`;
const opt=(arr,v)=>arr.map(x=>{let [id,n]=Array.isArray(x)?x:[x,x];return `<option value="${esc(id)}" ${String(v)===String(id)?'selected':''}>${esc(n)}</option>`}).join('');
const select=(id,title,arr,v)=>`<label>${esc(title)}<select id="${id}">${opt(arr,v)}</select></label>`;
const field=(id,label,v='',type='text',attrs='')=>`<label>${esc(label)}<input id="${id}" type="${type}" value="${esc(v??'')}" ${attrs}></label>`;
const num=(id,title,v,l=0,max=100000,step='any',required=true)=>field(id,title,v,'number','inputmode="decimal" min="'+l+'" max="'+max+'" step="'+step+'" '+(required?'required':''));
const check=(id,title,v)=>`<label class="check"><input type="checkbox" id="${id}" ${v?'checked':''}> ${esc(title)}</label>`;
const val=id=>$(id).value.trim(),number=id=>$(id).valueAsNumber;
const box=(title,content,c='')=>`<section class="box ${c}">${title?'<h3>'+esc(title)+'</h3>':''}${content}</section>`;
const flex=s=>'<div class="gActions">'+s+'</div>',cols=s=>'<div class="cols">'+s+'</div>',note=s=>'<p>'+esc(s)+'</p>';
const stats=o=>'<div class="metrics">'+Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const sections=rows=>rows.map(([cmd,title,hint])=>`<button class="menuItem" data-do="${esc(cmd)}"><span>${esc(title)}<small>${esc(hint)}</small></span><span>›</span></button>`).join('');
const navGroup={past:'insights',trends:'insights',load:'insights',calendar:'insights',goals:'insights',reports:'insights',records:'insights',power:'insights',share:'settings',lab:'guide',templates:'log'};
const goTab=tab=>{show(tab);scrollTo(0,0)};
const commands={tab:goTab,profile:()=>$('profile').click(),security:()=>Pins.settings(),logout:()=>$('logout').click(),export:()=>$('transfer').click(),add:()=>picker(null)};
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-do]');if(!b||!session)return;
 const [cmd,...args]=b.dataset.do.split(':');
 if(Object.hasOwn(commands,cmd))commands[cmd](...args)
});
function formBox(title,body,submit,action='Save'){
 if($('modal').open)closeDialog();
 modal(title,`<form class="form2" id="editor">${body}<button class="primary wide">${esc(action)}</button></form>`);
 $('editor').onsubmit=async ev=>{ev.preventDefault();try{await submit()}catch(e){$('error').textContent=e.message||'Check the entries.'}};
 $('modal').scrollTop=0
}
function commitView(tab=page){if(!persist()){toast('Storage unavailable. Make an encrypted backup.');return}closeDialog();show(tab)}
const idNew=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),i=>i.toString(36)).join('');
const names=()=>library.map(e=>e.name).concat(uniq(state.history.flatMap(h=>h.exercises.map(e=>e.name)).filter(n=>!lookup(n))));
function selectLift(id,v){return select(id,'Exercise',names().sort(),v)}
function emptyDraft(){return state.edit==null&&JSON.stringify(state.draft.exercises)===JSON.stringify(fresh().exercises)}
const effortText=s=>s.rpe!=null?'RPE '+s.rpe:s.rir!=null?'RIR '+s.rir:'';
const showSet=(s,u)=>[s.side,s.band,setText(s,u),effortText(s),s.tested?'Tested max':''].filter(Boolean).join(' · ');
function show(tab){
 page=tab;
 const nav=navGroup[tab]||tab;
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===nav);b.setAttribute('aria-current',b.dataset.tab===nav?'page':'false')});
 const p=state.profile;
 $('profile').textContent=p?fmt(p.lb/toLb(unit()))+' '+unit()+' · Age '+p.age:'Set up profile';
 const screen=['log','past','trends','guide','share'].includes(tab)?tab:'panel';
 for(const t of ['log','past','trends','guide','share','panel'])$(t).hidden=t!==screen;
 $('toolsNav').innerHTML=tab==='guide'?flex(act('tab:lab','Setbook Lab →','soft')+act('tab:load','Training load')+act('learn:recovery','ⓘ Load guide','link')):tab==='log'?flex(act('tab:templates','Templates','soft')+act('tab:past','History')+act('plates','Plates')+act('gym','Gym · '+(gym()?.name||'All'))+act('preferences','Effort · '+(prefs().effort||'Off'))):nav!==tab?flex(act('tab:'+nav,'← '+({settings:'Profile',insights:'Progress',log:'Workout',guide:'Explore'})[nav],'link')):'';
 if(tab==='share')sharePage();else if(tab==='guide')Guide.draw();else if(tab==='log')draw();else if(tab==='past')past();else if(tab==='trends')trends();else screens[tab]()
}
function panel(title,html,actions=''){$('panel').innerHTML=`<div class="bar title"><h1>${esc(title)}</h1>${actions}</div>`+html}
const screens={
 home(){
 const h=state.history,d=today(),days=7,period=week(d,prefs().start),{global:t,table}=exposures(h,period,d,unit(),prefs());
 const recent=h.map((x,i)=>({...x,i})).sort(first).slice(0,3),prs=records(h,unit(),state.profile).events.filter(x=>x.old!=null).slice(-3).reverse();
 const scheduled=activeTemplates().filter(x=>x.days.includes(dow(d)));
 panel('Welcome, '+session.name,`<div class="layout"><div><div class="hero"><div class="label">${emptyDraft()?'Ready to train':'In progress'}</div><strong>${emptyDraft()?'Start your workout':esc(state.draft.title||'Resume your workout')}</strong>${act('tab:log',emptyDraft()?'Start Workout →':'Resume Workout →')} ${act('tab:templates','Templates')}</div>`+
 box('Today',scheduled.length?scheduled.map(t=>act('start:'+t.id,t.name+' →','soft wide')).join(''):note((prefs().days||[]).includes(dow(d))?'Planned training day':'No session scheduled')+act('tab:calendar','Calendar →','link'))+
 Nutrition.home()+box('This week',stats({'Training days':t.days.size+' / '+(prefs().weekly||3),'Working sets':t.sets,Reps:t.reps})+bars(table)+flex(act('tab:load','Training load')+act('tab:reports','Weekly report')))+
 box('Recent workouts',recent.map(x=>act('detail:'+x.i,pretty(x.date)+' · '+(x.title||x.exercises[0].name),'wide')).join('')||note('Your saved workouts will appear here.'))+'</div><div>'+
 box('Shortcuts',sections([['add','Find an exercise','Recents, favorites & search'],['tab:guide','Muscle Guide',library.length+' exercises'],['tab:lab','Setbook Lab','Biomechanics & strength models'],['export','Back up this account','Save an encrypted copy']]))+
 box('Goals',goalList().slice(0,3).join('')+act('tab:goals','Manage goals','link'))+
 box('Recent records',prs.map(x=>note(x.name+' · '+x.label+' · '+fmt(x.v))).join('')||note('A second performance can beat a first baseline.'))+'</div></div>',act('tab:log','Workout','primary'))
 },
 settings(){panel('Profile',cols(box(session.name,sections([['profile','Strength profile','Bodyweight, age & comparison group'],['security','Security','Set up or change PIN'],['preferences','Preferences','Units, effort, training days & progression'],['gym','Gyms & equipment',gym()?.name||'All equipment'],['custom','Create custom exercise','Tracking, equipment and muscle roles']]))+box('Data & sharing',sections([['export','Backup, import & export','Encrypted backups, CSV and JSON'],['tab:share','Share Setbook','Public QR code and app link'],['tab:templates','Share a routine','Programs and template files'],['importPlan','Scan or Import Workout','Camera, image, file or text'],['foodGoals','Nutrition goals','Calories, macros & dashboard'],['tutorialSettings','Personal setup','Interests, weekly target & units'],['helpMenu','Help & Tutorials','Replay a walkthrough'],['foodSources','Data Sources & Licenses','USDA, Open Food Facts and software'],['logout','Sign out','Keep this account on this device']]))))},
 insights(){panel('Progress',cols(box('Performance',sections([['tab:trends','Strength analytics','Interactive graphs & exercise history'],['tab:past','Workout history','Edit, repeat or save a template'],['tab:records','Trophy room','Personal records and consistency'],['tab:power','Strength standards','Competition tiers, totals and DOTS']]))+box('Training',sections([['tab:load','Muscle load & volume','Recovery map and weekly targets'],['tab:calendar','Training calendar','Streaks, plans and annual heat map'],['tab:goals','Goals','Trends and milestone forecasts'],['foodInsights','Nutrition insights','Intake, costs and training days'],['tab:reports','Reports & year in review','Weekly, monthly and annual summaries']]))))}
};
const ruleDefaults=()=>({method:'Double',low:8,high:12,sets:3,increment:unit()==='lb'?5:2.5,percent:5,rir:2,timeStep:5,...prefs().rule});
const methods=['Double','Linear','Percentage','Repetitions','Effort','Custom','Off'];
const daysNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const daysChecks=(days=[])=>flex(daysNames.map((n,i)=>check('dow'+i,n,days.includes(i))).join(''));
const readDays=()=>daysNames.map((_,i)=>i).filter(i=>$('dow'+i).checked);
function preferences(index){
 const ex=state.draft.exercises[index],p=prefs(),r={...ruleDefaults(),...(ex?state.rules?.[ex.name]:{}),...ex?.rule};
 formBox(ex?'Progression · '+ex.name:'Preferences',(ex?'':select('prefUnit','Weight unit',['lb','kg'],unit())+select('effort','Optional set effort',['Off','RPE','RIR'],p.effort||'Off')+act('learn:effort','ⓘ Effort guide','link')+note('RPE 10 ≈ 0 reps left, 9 ≈ 1, 8 ≈ 2, 7 ≈ 3, 6 ≈ 4+. Half steps are approximate.')+check('celebrate','Celebrate personal records',p.celebrate!==false)+check('plateau','Show plateau hints',p.plateau!==false)+num('weekly','Training days per week',p.weekly||3,1,7,1)+select('weekStart','Week starts',[[1,'Monday'],[0,'Sunday']],p.start??1)+note('Planned training days')+daysChecks(p.days))+
 select('method','Progression',methods,r.method)+cols(num('low','Minimum reps',r.low,1,10000,1)+num('high','Upper target',r.high,1,10000,1)+num('nsets','Working sets',r.sets,1,50,1)+num('inc','Increment · '+unit(),r.increment,.001)+num('pct','Percent step',r.percent,.1,100)+num('rir','Target RIR',r.rir,0,6,.5)+num('timeStep','Seconds or meters per step',r.timeStep,1,1000,1))+note('Custom progression increases load after all prescribed sets reach the minimum. Double waits for the upper target. Suggestions never count as completed work.'),()=>{
 const rule={method:val('method'),low:number('low'),high:number('high'),sets:number('nsets'),increment:number('inc'),percent:number('pct'),rir:number('rir'),timeStep:number('timeStep')};
 if(rule.low>rule.high)throw Error('Minimum must be below or equal to target.');
 if(ex){(state.rules??={})[ex.name]=rule;delete ex.rule}
 else{state.settings={...p,rule,weekly:number('weekly'),start:+val('weekStart'),days:readDays(),effort:val('effort'),celebrate:$('celebrate').checked,plateau:$('plateau').checked};
 if(val('prefUnit')!==unit())changeUnit(val('prefUnit'))}
 commitView()
 })
}
commands.preferences=preferences;
function custom(){
 formBox('Create custom exercise',field('cx','Name','','text','required maxlength="80"')+field('gear','Equipment','','text','required maxlength="48" list="gearList"')+'<datalist id="gearList">'+opt(uniq(library.flatMap(e=>e.tools)))+'</datalist>'+select('track','Tracking',Object.entries(modes),'load')+select('mainMuscle','Primary muscle',all(mus).map(m=>[m.id,m.latin]))+'<label>Secondary muscles<select id="secondary" multiple>'+opt(all(mus).map(m=>[m.id,m.latin]))+'</select></label>'+field('aka','Aliases separated by commas','','text','maxlength="200"')+select('sides','Sides',['Bilateral','Unilateral'])+field('motion','Movement pattern','','text','maxlength="60"')+field('tech','Notes & technique','','text','maxlength="500"'),()=>{
 const x={name:val('cx'),id:'user_'+idNew(),gear:val('gear'),measure:val('track'),primary:val('mainMuscle'),secondary:[...$('secondary').selectedOptions].map(o=>o.value),aliases:val('aka').split(',').map(x=>x.trim()).filter(Boolean),side:val('sides'),motion:val('motion'),notes:val('tech')};
 if(!norm(x.name)||!x.gear||[x.name,...x.aliases].some(n=>lookup(n)||Object.hasOwn(Object.prototype,n)))throw Error('Use a unique name and aliases.');
 Library.addCustom(x);if(!db[x.id])throw Error('Choose a different name.');
 (state.custom??=[]).push(x);commitView();toast('Exercise saved');picker(null,x.name)
 })
}
commands.custom=custom;
function picker(index=null,query='',replace=false){
 if($('modal').open)closeDialog();
 const d=state.draft,log=usage([...(state.edit==null?[d]:[]),...state.history],today());
 const extra=uniq([...log.map(x=>x.name),...d.exercises.map(e=>e.name)]).filter(n=>!lookup(n)).map((name,i)=>({name,id:'legacy_'+i,tools:[],primary:[]}));
 const list=[...library,...extra],recent=new Map(log.map(x=>[key(x.name),x])),fav=()=>state.favorites||[];
 const current=index!=null&&lookup(d.exercises[index].name),subs=current?substitutes(current):[];
 modal(replace?'Replace Exercise':index==null?'Add Exercise':'Choose exercise',`<input id="search" class="wide" type="search" autocomplete="off" value="${esc(query)}" aria-label="Search exercises" placeholder="Search exercises, muscles, or equipment..."><div id="pickerPills"></div><div id="choices"></div>${flex(act('browse','Browse by Muscle','soft')+act('custom','Create Custom Exercise')+act('done','Done','primary'))}`);
 let filter='All',limit=36;
 function render(){
   const q=val('search'),seen=new Set(),filtered=list.filter(e=>filter==='All'||filter==='Gym'&&available(e)||filter==='★'&&fav().includes(e.id)||filter==='Arms'&&['biceps','triceps','forearms'].includes(e.group)||filter==='Legs'&&['hips','ham','quads','glutes','calves'].includes(e.group)||areas[e.group]?.name===filter);
   $('pickerPills').innerHTML=flex(['All','Chest','Back','Arms','Legs','★','Gym'].map(x=>`<button data-filter="${x}" class="${filter===x?'soft':''}">${x}</button>`).join(''));
   const section=(title,rows)=>{
    rows=rows.filter(e=>e&&filtered.includes(e)&&!seen.has(e)&&seen.add(e));
    if(!rows.length)return '';
    return '<div class="label">'+title+'</div>'+rows.slice(0,limit).map(e=>{
     const i=list.indexOf(e),h=recent.get(key(e.name)),star=fav().includes(e.id),added=d.exercises.some(a=>eq(a.name,e.name)),info=subs.find(s=>s.x===e)?.why;
     return `<div class="pick"><button data-star="${i}" aria-label="Favorite ${esc(e.name)}" aria-pressed="${star}">${star?'★':'☆'}</button><button data-pick="${i}">${esc(e.name)}<small>${esc(h?'Last · '+showSet(h.s,h.u)+(h.device?' · '+h.device:''):e.tools.join(' · '))}</small>${replace&&info?'<small>'+esc(info)+'</small>':''}</button>${db[e.id]?'<button aria-label="Information about '+esc(e.name)+'" data-info="'+i+'">ⓘ</button>':''}<button data-pick="${i}" aria-label="Add ${esc(e.name)}">${added?'✓':'＋'}</button></div>`
    }).join('')+(rows.length>limit?'<button data-more="1">Show more · '+(rows.length-limit)+'</button>':'')
   };
   const byLog=x=>list.find(e=>key(e.name)===key(x.name));
   $('choices').innerHTML=(q?section('Matches',filtered.map(e=>[searchScore(e,q),e]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])):(replace?section('Recommended alternatives',subs.slice(0,8).map(x=>x.x)):'')+section('Recently Used',log.slice(0,12).map(byLog))+section('Favorites',list.filter(e=>fav().includes(e.id)))+section('Frequently Used',log.filter(x=>x.count>1).sort((a,b)=>b.score-a.score).slice(0,24).map(byLog))+section('All Exercises',filtered.slice().sort((a,b)=>a.name.localeCompare(b.name))))||note('No matches. Try another name or create an exercise.')
 }
 $('search').oninput=()=>{limit=36;render();$('choices').scrollTop=0};
 $('pickerPills').onclick=ev=>{if(ev.target.dataset.filter){filter=ev.target.dataset.filter;render();$('choices').scrollTop=0}};
 $('choices').onclick=ev=>{
   const b=ev.target.closest('button');if(!b)return;
   const {star,pick,info,more}=b.dataset,e=list[star??pick??info];
   if(more){limit+=60;render();return}
   if(star!=null){state.favorites=fav().includes(e.id)?fav().filter(x=>x!==e.id):[...fav(),e.id];persist();render();return}
   if(info!=null){closeDialog();goTab('guide');Guide.open(e.id);return}
   if(d.exercises.some(a=>eq(a.name,e.name))&&!(emptyDraft()&&e.name==='Bench Press')){$('error').textContent='Already in your draft.';return}
   const next=lift(e.name),old=d.exercises[index];
   if(old&&old.sets.some(s=>s.r!=null||s.w>0||s.warm||s.band)||old?.notes||old?.target||old?.sets.length>1){
    d.exercises.splice(index+1,0,next);toast('Kept original sets and added the replacement.')
   }else if(index!=null)d.exercises[index]=next;
   else if(emptyDraft())d.exercises=[next];else d.exercises.push(next);
   if(e.name==='Bench Press'&&emptyDraft())d.exercises[0].eid=e.id;
   if(page!=='log')goTab('log');else draw();
   if(index!=null||qSingle()){closeDialog();$('lift'+d.exercises.indexOf(next))?.focus()}else{$('error').textContent=e.name+' added';render()}
 };
 function qSingle(){return !document.getElementById('multiPick')?.checked}
 $('pickerPills').insertAdjacentHTML('afterend',check('multiPick','Add several exercises',false));
 render();$('search').focus()
}
commands.done=()=>closeDialog();
commands.browse=()=>{closeDialog();Guide.reset();goTab('guide')};
commands.info=i=>{const e=lookup(state.draft.exercises[i].name);goTab('guide');Guide.open(e.id)};
commands.replace=i=>picker(+i,'',true);
function detail(index){
 const h=state.history[index];if(!h)return;
 const t=totals(h.exercises),prs=records(state.history,h.unit,state.profile).events.filter(x=>x.i===+index&&x.old!=null);
 modal(h.title||pretty(h.date),note(pretty(h.date)+' · '+t.sets+' sets · '+fmt(t.volume)+' '+h.unit)+(h.notes?note(h.notes):'')+h.exercises.map(e=>box(e.name,note(e.sets.map(s=>showSet(s,h.unit)).join(' / '))+note([e.device,e.notes,...(lookup(e.name)?.primary||[]).map(k=>mus[k].name)].filter(Boolean).join(' · ')))).join('')+prs.map(x=>note('★ '+x.name+' · '+x.label+' · '+fmt(x.v))).join('')+act('fromHistory:'+index,'Save as template','wide soft'))
}
commands.detail=detail;
function draw(){
 const d=state.draft;
 $('pitch').hidden=!!state.profile;$('date').max=today();$('date').value=d.date;$('unit').value=d.unit;
 $('heading').textContent=state.edit==null?(d.title||'New workout'):'Edit workout';
 $('clear').textContent=state.edit==null?'Reset draft':'Cancel edit';$('save').textContent=state.edit==null?'Save workout':'Save changes';
 $('sessionNotes').value=d.notes||'';$('sessionName').value=d.title||'';
 $('cards').innerHTML=d.exercises.map((ex,i)=>{
   const e=lookup(ex.name),m=ex.sets[0].mode,devices=ex.device||'',previous=sessions(ex.name,devices,state.history.filter((h,j)=>j!==state.edit&&h.date<=(d.date||today()))),last=previous[0],rule={...ruleDefaults(),...state.rules?.[ex.name],...ex.rule},suggest=e&&planNext(e,previous,rule,gym(),unit(),state.draft.date||today());
   const effort=prefs().effort,side=e?.side==='Unilateral'||ex.sides,primary=m==='assist'?'Assist':m==='added'?'Added':m==='band'?'Band':'Load';
   const prev=last?`<div class="last"><small>Last · ${pretty(last.date)}</small><br>${esc(last.sets.map(s=>showSet(s,unit())).join(' / '))}</div>`:'';
   const targets=ex.target?note('Plan · '+ex.target):'';
   const offer=suggest&&!ex.dismiss?`<details class="offer"><summary>Next · ${esc(showSet(suggest,unit()))}</summary>${note(suggest.reason)}${flex(act('accept:'+i,'Accept','primary')+act('modify:'+i,'Modify')+act('dismiss:'+i,'Dismiss')+act('disable:'+i,'Disable'))}</details>`:'';
   const rows=ex.sets.map((s,j)=>{
     const old=last?.sets[j]||last?.sets.at(-1),planned=ex.plan?.[j]||old||{};
     const eff=s.rpe!=null?'RPE':s.rir!=null?'RIR':effort;
     return `<div data-j="${j}" class="setBlock"><div class="row">
      <button class="${s.warm?'warm':''}" data-act="warm" aria-pressed="${s.warm}" aria-label="Warm-up set ${j+1}">${s.warm?'W':j+1}</button>
      ${s.mode==='band'?'<input aria-label="Band set '+(j+1)+'" data-field="band" list="bands" maxlength="60" required value="'+esc(s.band||'')+'" placeholder="'+esc(planned.band||'Band')+'">':unladen(s.mode)?'<small>—</small>':`<input aria-label="Weight set ${j+1}" type="number" data-field="w" step="any" min="${s.mode==='assist'?0:.000001}" required max="100000" inputmode="decimal" value="${s.w??''}" placeholder="${planned.w??'–'}">`}
      <input aria-label="${quantity(s)} set ${j+1}" type="number" data-field="r" min="1" required max="10000" inputmode="numeric" value="${s.r??''}" placeholder="${planned.r??'–'}">
      <b id="m${i}-${j}"></b><button class="remove" data-act="remove" aria-label="Remove set ${j+1}">×</button></div>
      <div class="extras">${side||s.side?'<select data-field="side" aria-label="Side set '+(j+1)+'">'+opt([['','Both / unspecified'],'Left','Right'],s.side)+'</select>':''}
      ${eff&&eff!=='Off'&&!s.warm?`<label>${eff} <input type="number" min="${eff==='RPE'?1:0}" max="10" step=".5" inputmode="decimal" data-field="${eff.toLowerCase()}" value="${s[eff.toLowerCase()]??''}"></label>`:''}
      ${!s.warm&&!s.mode?`<label class="test" ${s.r===1?'':'hidden'}><input type="checkbox" data-field="tested" ${s.tested?'checked':''}> Tested max</label>`:''}</div></div>`
   }).join('');
   return `<article class="box"><div class="bar"><button class="lift" id="lift${i}" data-act="change">${esc(ex.name)}</button>${d.exercises.length>1?'<button data-act="drop" class="link" aria-label="Remove exercise">×</button>':''}</div>
   <small>${esc([ex.pair?'Superset '+ex.pair:'',devices,m?modes[m]:entryHint(ex)].filter(Boolean).join(' · '))}</small>${prev}${targets}${offer}
   <div class="row label"><span>#</span><span>${unladen(m)&&m!=='band'?'':primary+(m==='band'?'':' · '+d.unit)}</span><span>${quantity(ex.sets[0])}</span><span>${m?'Logged':'Est. 1RM'}</span></div>${rows}
   <div class="line setactions"><button class="soft" data-act="add">＋ Add set</button><button data-act="repeat">Repeat last</button></div>
   <div class="result" id="r${i}"></div>
   ${flex(act('replace:'+i,'Replace Exercise')+(e?act('info:'+i,'Guide'):'')+act('options:'+i,'Set options'))}
   ${ex.notes?note(ex.notes):''}${!unladen(m)&&m!=='assist'?flex((e?.tools.includes('Barbell')||e?.tools.includes('Smith machine')||!e?act('plates:'+i,'Plates','soft'):'')+(hasReps(m)?act('warm:'+i,'Warm-up','soft'):'')):''}</article>`
 }).join('');
 $('bands').innerHTML=opt((gym()?.bands||'Light,Medium,Heavy').split(','));
 Array.from($('cards').children).forEach((card,i)=>{
  const e=d.exercises[i];
  card.oninput=ev=>{
   const input=ev.target,f=input.dataset.field;if(!f)return;
   const row=input.closest('.setBlock'),s=e.sets[row.dataset.j];
   if(input.type==='checkbox')s[f]=input.checked;
   else if(!input.value&&['rpe','rir','side'].includes(f))delete s[f];
   else s[f]=input.type==='number'?(input.value===''?null:input.valueAsNumber):input.value;
   if(f==='r'&&row.querySelector('.test')){row.querySelector('.test').hidden=s.r!==1;if(s.r!==1){delete s.tested;row.querySelector('.test input').checked=false}}
   refresh()
  };
  card.onclick=ev=>{
   const a=ev.target.dataset.act,j=+(ev.target.closest('.setBlock')?.dataset.j??0);
   if(!a)return;
   if(a==='change')return picker(i);
   if(a==='drop')return ask('Remove exercise?',esc(e.name)+' and its sets will leave the draft.','Remove',()=>{d.exercises.splice(i,1);draw()});
   if(a==='add')e.sets.push(blank(e.sets[0].mode));
   if(a==='repeat'){const s={...e.sets.at(-1)};delete s.tested;e.sets.push(s)}
   if(a==='remove'){const mode=e.sets[0].mode;e.sets.splice(j,1);if(!e.sets.length)e.sets.push(blank(mode))}
   if(a==='warm'){e.sets[j].warm=!e.sets[j].warm;delete e.sets[j].tested}
   draw();if(a==='add')$('cards').children[i].querySelector('[data-j="'+(e.sets.length-1)+'"] input')?.focus()
  }
 });
 refresh()
}
function changeUnit(u){
 const d=state.draft,old=d.unit;
 for(const ex of d.exercises){for(const s of [...ex.sets,...(ex.plan||[])])if(s.w!=null)s.w=convert(s.w,old,u);if(ex.rule?.increment)ex.rule.increment=convert(ex.rule.increment,old,u)}
 for(const r of [prefs().rule,...all(state.rules||{})])if(r?.increment)r.increment=convert(r.increment,old,u);
 d.unit=u
}
function suggestion(i){
 const ex=state.draft.exercises[i];
 return planNext(lookup(ex.name),sessions(ex.name,ex.device||'',state.history.filter((h,j)=>j!==state.edit&&h.date<=state.draft.date)),{...ruleDefaults(),...state.rules?.[ex.name],...ex.rule},gym(),unit(),state.draft.date||today())
}
function applyPlan(i,s){
 const ex=state.draft.exercises[i];ex.plan=ex.sets.map(()=>({w:s.w,r:s.r,band:s.band||''}));ex.target=showSet(s,unit())+' per set';ex.dismiss=true;closeDialog();draw();toast('Target saved. Enter your actual results to log them.')
}
Object.assign(commands,{
 options(i){
 const ex=state.draft.exercises[i],e=lookup(ex.name);
 formBox('Set options',field('pair','Superset group · use the same letter for paired exercises',ex.pair,'text','maxlength="12"')+field('notes','Exercise notes',ex.notes,'text','maxlength="500"')+check('sides','Separate left and right entries',ex.sides||e?.side==='Unilateral')+(machine(e)?field('device','Gym / machine identifier',ex.device,'text','maxlength="60"'):'')+act('preferences:'+i,'Progression settings','soft'),()=>{
 ex.notes=val('notes');ex.sides=$('sides').checked;ex.pair=val('pair');if($('device'))ex.device=val('device');commitView()
 })
 },
 accept:i=>applyPlan(i,suggestion(i)),
 modify(i){const s=suggestion(i);formBox('Modify target',(unladen(s.mode)?'':num('newLoad','Load · '+unit(),s.w,s.mode==='assist'?0:.001))+num('newReps',quantity(s),s.r,1,10000,1),()=>applyPlan(i,{...s,w:$('newLoad')?number('newLoad'):0,r:number('newReps')}))},
 dismiss(i){state.draft.exercises[i].dismiss=true;draw()},
 disable(i){const ex=state.draft.exercises[i];delete ex.rule;(state.rules??={})[ex.name]={method:'Off'};draw()}
});
function showCelebration(events){
 const prs=events.filter(x=>x.old!=null&&x.i===0);
 if(!prs.length||prefs().celebrate===false)return;
 modal('New personal record',`<div class="hero award"><div class="label">★ ${prs.length} new bests</div><strong>${esc(prs[0].name)}</strong>${esc(prs[0].label)} · ${fmt(prs[0].v)}<p>Previous · ${fmt(prs[0].old)}   /   Change · ${fmt(prs[0].v-prs[0].old)}</p></div>`+act('trophies','View records →','primary wide'))
}
commands.trophies=()=>{closeDialog();goTab('records')};


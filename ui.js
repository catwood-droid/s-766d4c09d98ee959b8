'use strict';
const act=(cmd,label,c='')=>!Customize.command(cmd)?'':`<button type="button" class="${c}" data-do="${esc(cmd)}">${esc(label)}</button>`;
const opt=(arr,v)=>arr.map(x=>{let [id,n]=Array.isArray(x)?x:[x,x];return `<option value="${esc(id)}" ${String(v)===String(id)?'selected':''}>${esc(n)}</option>`}).join('');
const select=(id,title,arr,v)=>`<label>${esc(title)}<select id="${id}">${opt(arr,v)}</select></label>`;
const field=(id,label,v='',type='text',attrs='')=>`<label>${esc(label)}<input id="${id}" type="${type}" value="${esc(v??'')}" ${attrs}></label>`;
const num=(id,title,v,l=0,max=100000,step='any',required=true)=>field(id,title,v,'number','inputmode="decimal" min="'+l+'" max="'+max+'" step="'+step+'" '+(required?'required':''));
const check=(id,title,v)=>`<label class="check"><input type="checkbox" id="${id}" ${v?'checked':''}> ${esc(title)}</label>`;
const val=id=>$(id).value.trim(),number=id=>$(id).valueAsNumber;
const box=(title,content,c='')=>!content?'':`<section class="box ${c}">${title?'<h3>'+esc(title)+'</h3>':''}${content}</section>`;
const flex=s=>'<div class="gActions">'+s+'</div>',cols=s=>'<div class="cols">'+s+'</div>',note=s=>'<p>'+esc(s)+'</p>';
const stats=o=>'<div class="metrics">'+Object.entries(o).filter(([,v])=>v!=null&&v!=='').map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>';
const sections=rows=>rows.filter(([cmd])=>Customize.command(cmd)).map(([cmd,title,hint])=>`<button class="menuItem" data-do="${esc(cmd)}"><span>${esc(title)}<small>${esc(hint)}</small></span><span>›</span></button>`).join('');
const navGroup={body:'settings',past:'insights',trends:'insights',load:'insights',calendar:'insights',goals:'insights',reports:'insights',records:'insights',power:'insights',share:'settings',lab:'guide',templates:'log'};
const goTab=tab=>{show(tab);scrollTo(0,0)};
const commands={tab:goTab,profile:()=>$('profile').click(),security:()=>Pins.settings(),logout:()=>$('logout').click(),export:()=>$('transfer').click(),add:()=>picker(null)};
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-do]');if(!b||!session)return; if(!Customize.command(b.dataset.do))return;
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
const effortText=s=>Customize.config().effort==='Off'?'':s.rpe!=null?'RPE '+s.rpe:s.rir!=null?'RIR '+s.rir:'';
const visibleRecord=x=>(feature('max')||!x.label.startsWith('Best set estimate'))&&(feature('ratios')||!x.label.includes('bodyweight'));
const showSet=(s,u)=>[s.side,s.band,setText(s,u?Resistance.loadUnit(s,u):u),effortText(s),s.tested?'Tested max':'',feature('setNotes')&&s.note].filter(Boolean).join(' · ');
function show(tab){
 if(!feature(Customize.route[tab]))tab='home';

 page=tab;if(!['nutrition','foodStats','planner','recipes'].includes(tab))Usage.screen(tab);
 $('workspace').dataset.page=tab;$('workspace').dataset.layout=displayMode();
 const nav=Customize.nav(tab);
 document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===nav);b.setAttribute('aria-current',b.dataset.tab===nav?'page':'false')});
 const p=state.profile;
 $('profile').textContent=p?fmt(p.lb/toLb(unit()))+' '+unit()+' · Age '+p.age:'Set up profile';
 const screen=['log','past','trends','guide','share'].includes(tab)?tab:'panel';
 for(const t of ['log','past','trends','guide','share','panel'])$(t).hidden=t!==screen;
 $('toolsNav').innerHTML=tab==='guide'?flex(act('tab:lab','Setbook Lab →','soft')+act('tab:load','Training load')+act('learn:recovery','ⓘ Load guide','link')):tab==='log'?trainingTools():nav!==tab?flex(act('tab:'+nav,'← '+({settings:'Profile',insights:'Progress',log:'Workout',guide:'Explore'})[nav],'link')):'';
 if(tab==='share')sharePage();else if(tab==='guide')Guide.draw();else if(tab==='log')draw();else if(tab==='past')past();else if(tab==='trends')trends();else screens[tab]()
}
function panel(title,html,actions=''){$('panel').innerHTML=`<div class="bar title"><h1>${esc(title)}</h1>${actions}</div>`+html}
// Solid end plates, knurled handle and an oblique view of the near end.
function trainingArt(prefix){
 const colors={
 rim:['#171d52','#758dff','#bbcaff','#556fe9','#202978','#101645','#465acd'],
 face:['#97aaff','#455be1','#1d2e9e','#192067'],
 metal:['#243075','#b7d0ff','#f4faff','#98acff','#5164be','#cedfff','#566ac7'],
 core:['#121944','#3b4eb4','#243286','#11173b'],
 edge:['#819dff','#dde5ff','#546bed','#101b69']
 };
 const grad=k=>'url(#'+prefix+k+')';
 const defs=Object.entries(colors).map(([k,values])=>'<linearGradient id="'+prefix+k+'" x2="'+(k==='face'?'.65':'0')+'" y2="1">'+values.map((color,i)=>'<stop offset="'+(i/(values.length-1))+'" stop-color="'+color+'"/>').join('')+'</linearGradient>').join('');
 const disc=(x,y,w,r,face='face',edge='rim')=>{
  const a=r*.53;
  return `<g transform="translate(${x} ${y})"><path d="M0 -${r}h${w}v${r*2}H0A${a} ${r} 0 0 1 0 -${r}" fill="${grad(edge)}"/><ellipse cx="${w}" rx="${a}" ry="${r}" fill="${grad(face)}" stroke="${grad('edge')}" stroke-width="1.6"/></g>`
 };
 const plate=x=>disc(x,0,24,64)+disc(x+25,0,5,45,'core','core')+disc(x+31,0,20,60)+disc(x+52,0,3,42,'core','core')+disc(x+56,0,14,50)+disc(x+71,0,3,39,'core','rim')+disc(x+74,0,5,28,'face','edge')+disc(x+79,0,10,17,'metal','metal')+disc(x+89,0,1,10,'core','rim');
 return `<svg class="trainArt" viewBox="0 0 335 260" aria-hidden="true" focusable="false">
 <defs>${defs}<pattern id="${prefix}grip" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M0 5L5 0" stroke="#28346d" opacity=".45" stroke-width=".8"/></pattern></defs>
 <g transform="translate(167 130) rotate(28)">
 ${disc(-154,0,24,16,'metal','metal')+plate(-131)+disc(-67,0,149,14,'metal','metal')}
 <path d="M-44 -14h116v28H-44z" fill="${grad('grip')}"/>
 ${disc(-61,0,7,19,'metal','metal')+disc(38,0,13,18,'metal','metal')+plate(49)}
 </g></svg>`
}
const displayMode=()=>Customize.config().mode;

const icons={
 tune:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4v6m9 4v6',
 train:'M2 12h20M5 7v10M8 4v16m8-16v16m3-13v10',
 plate:'M3 3v5q3 6 6 0V3M6 3v18M19 21V3q-6 4-5 10h5',
 back:'M20 12H4m7-7-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',
 add:'M4 12h16M12 4v16',clock:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M12 7v5l3 2',
 scan:'M8 4H4v4M16 4h4v4M4 16v4h4m8 0h4v-4M8 9v6m4-6v6m4-6v6',
 cal:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2',
 done:'M5 12l5 5L20 7',list:'M4 5h16v14H4zM8 10h8m-8 4h5',
 graph:'M3 20h18M6 16v-4m6 4V5m6 11V9',
 find:'M16 10a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0M15 15l6 6',
 goal:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 forward:'M9 6l6 6-6 6'
};
const mark=k=>'<svg class="glyph" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
function tool(key,name,icon,cls=''){
 if(!Customize.command(key))return '';
 return '<button type="button" class="withIcon '+cls+'" aria-label="'+esc(name)+'" data-do="'+esc(key)+'">'+(icon?mark(icon):'')+esc(name)+'</button>'
}











function extraTools(title,content,opened=displayMode()==='Advanced',cls=''){
 if(!content||content===flex(''))return '';
 return '<details class="fold '+cls+'" '+(opened?'open':'')+'><summary>'+esc(title)+'</summary>'+content+'</details>'
}
function summaryTitle(title,action,label){
 return '<div class="bar blockTitle"><h3>'+title+'</h3>'+tool(action,label,'','link')+'</div>'
}
function dashboard(){
 const c=Customize.config(),ids=Customize.visible(c,'dashboard').sort((a,b)=>+c.pinned.includes(b)-c.pinned.includes(a)),d=today(),h=state.history,start=week(d,prefs().start);
 const {global:t,table}=ids.some(k=>['week','muscles','stats'].includes(k))?exposures(h,start,d,unit(),prefs()):{};
 const dt=new Date(),hour=dt.getHours(),welcome=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
 const date=dt.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
 const current=!emptyDraft()||state.draft.title||state.draft.notes,plan=feature('templates')?planned(d):[],a=state.draft,completed=totals(a.exercises).sets;
 const title=current?a.title||(a.exercises.length===1?a.exercises[0].name:'Workout in progress'):plan.length===1?plan[0].name:'Ready to train?';
 const startBtn=current?'Resume workout':plan.length===1?'Start routine':'Start workout';
 const lastSet=a.exercises.length===1?a.exercises[0].sets.filter(validSet).at(-1):null;
 const subtitle=current?lastSet?countLabel(completed,'set')+' · Last '+showSet(lastSet,a.unit):countLabel(a.exercises.length,'exercise')+' · '+countLabel(completed,'set')+' entered':plan.length===1?countLabel(plan[0].rows.length,'exercise')+' scheduled for today':plan.length?'Choose a routine below or start a new session.':feature('templates')?'Pick your exercises or use a saved routine.':'Choose a lift and enter your first set.';
 const hero=`<section class="trainCard">${trainingArt('main')}<div class="trainCopy">
 <div class="kicker">${mark('train')} ${current?'Saved draft':"Today’s workout"}</div>
 <h2>${esc(title)}</h2><p>${esc(subtitle)}</p>
 <div class="trainBtns">${tool(!current&&plan.length===1?'start:'+plan[0].id:'tab:log',startBtn,'arrow','startNow')}${tool(!current&&plan.length===1?'tab:log':'tab:templates',!current&&plan.length===1?'New workout':'Templates','','clearBtn')}</div></div></section>`;
 const days=Array.from({length:7},(_,i)=>shift(start,i)),goal=prefs().weekly||3;
 const weekly=()=>summaryTitle('This week','tab:calendar','Calendar')+
 '<div class="miniWeek">'+days.map(x=>{
   const done=t.days.has(x),booked=feature("templates")&&schedule(x),active=x===d;
   return '<button data-do="day:'+x+'" class="'+(done?'trained ':'')+(active?'today ':'')+(booked?'booked':'')+'" aria-label="'+pretty(x)+(active?', today':'')+(done?', trained':booked?', planned':'')+'"><small>'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dow(x)]+'</small><span>'+(done?mark('done'):+x.slice(-2))+'</span></button>'
 }).join('')+'</div><div class="weekTotals"><span><b>'+t.days.size+'<em> / '+goal+'</em></b>Training days</span><span><b>'+fmt(t.sets)+'</b>Work sets</span><span><b>'+fmt(t.reps)+'</b>Reps</span></div>';
 const recent=ids.includes('recent')?h.map((x,i)=>({...x,i})).sort(first).slice(0,3):[];
 const activity=summaryTitle('Recent workouts','tab:past','All history')+(recent.length?recent.map(r=>{
  const x=totals(r.exercises);
  return `<button class="recentRow" data-do="detail:${r.i}"><i>${mark('train')}</i><span><b>${esc(r.title||r.exercises[0].name)}</b><small>${countLabel(r.exercises.length,'exercise')} · ${countLabel(x.sets,'set')}</small></span><small>${r.date===d?'Today':pretty(r.date).split(',')[0]}</small>${mark('forward')}</button>`
 }).join(''):'<div class="emptyRecent">'+mark('clock')+note('Your first saved workout will appear here.')+'</div>');
 const parts={
  hero:()=>hero+(plan.length>1||current&&plan.length?box('Scheduled today',flex(plan.map(x=>act('start:'+x.id,x.name,'soft')).join(''))):''),
  week:()=>box('',weekly()),recent:()=>box('',activity),food:()=>Nutrition.home(),
  muscles:()=>box('',summaryTitle('Muscle activity','tab:load','View load')+(bars(table)||note('Log working sets to see your distribution.'))),
  goals:()=>box('',summaryTitle('Strength goals','tab:goals','Manage')+(goalList().slice(0,3).join('')||note('Choose a lift and set a target.'))),
  records:()=>box('',summaryTitle('Personal records','tab:records','All records')+(records(h,unit(),state.profile).events.filter(visibleRecord).slice(-3).reverse().map(x=>note(x.name+' · '+x.label+' · '+fmt(x.v))).join('')||note('Your best lifts will appear here.'))),
  plan:()=>Nutrition.summary('plan'),groceries:()=>Nutrition.summary('groceries'),
  stats:()=>box('This week',stats({'Training days':t.days.size,'Work sets':t.sets,Reps:t.reps})),
  short:()=>'<div class="quickGrid">'+Customize.visible(c,'shortcuts').map(k=>{const [name,,cmd,icon]=Customize.actions[k];return tool(cmd,k==='log'&&current?'Resume workout':name,icon)}).join('')+'</div>'
 };
 if(feature('bp'))for(const id of ['bpWeight','bpRecent','bpTrend','bpComplete'])parts[id]=()=>BodyProfile.widget(id);
 const view=ids.map(id=>c.collapsed.includes(id)?extraTools(Customize.widgets[id][0],parts[id](),false,'box'):parts[id]()).join('');
 $('panel').innerHTML=`<div class="dayHeading"><div><small>${date}</small><h1>${welcome}, ${esc(session.name)}</h1></div>${tool('layout','Customize','tune','customize')}</div>`+
   '<div class="dashGrid flexible">'+(view||box('Your dashboard',note('Add a widget or enable a feature to get started.')))+
   '</div><div class="editDash">'+tool('editHome','Edit dashboard','tune','link')+'</div>'







}
function trainingTools(){ 
 return '<div class="workShortcuts">'+tool('tab:lab','Setbook Lab','lab','soft')+tool('tab:templates','Templates','list','soft')+tool('tab:past','History','clock')+extraTools('Tools',flex(act('plates','Plate calculator')+act('gym','Gym · '+(gym()?.name||'All'))),undefined,'toolbarFold')+'</div>'
}

const screens={
 home:dashboard,
 settings(){
 const section=(name,arr)=>box(name,sections(arr));
 panel('Profile',cols('<div>'+section('Account',[
 ['tab:body','Body Profile','Measurements, history and proportions'],['profile','Strength profile','Bodyweight, age and comparison group'],['security','Security','PIN and device access'],['export','Backup, import & export','Save an encrypted copy or transfer data']])+
 section('Personalize',[
 ['layout','Customize Setbook',displayMode()+' layout'],['tutorialSettings','Personal setup','Interests, weekly target and units'],['foodGoals','Nutrition goals','Daily targets and food preferences'],['preferences','Training preferences',feature('progression')?'Schedule, units and progression':'Schedule and units']])+Customize.more()+'</div><div>'+
 section('Training & sharing',[['gym','Gyms & equipment',gym()?.name||'All equipment'],['custom','Create custom exercise','Choose how to track a movement'],['tab:share','Share Setbook','QR code and link'],['tab:templates','Share a routine','Programs and template files'],['importPlan','Scan or Import Workout','Camera, image, file or text']])+
 section('Support',[['privacy','Privacy & analytics','Choose whether to share usage counts'],['helpMenu','Help & Tutorials','Replay a walkthrough'],['foodSources','Data Sources & Licenses','USDA, Open Food Facts and software']])+'</div>'),act('logout','Sign out'))
 },
 insights(){panel('Progress',cols(box('Training',sections([['tab:lab','Setbook Lab','Analyze a set or explore a lift'],['tab:body','Body Profile','Review measurements and trends'],['tab:trends','Strength analytics','Graphs and exercise history'],['tab:past','Workout history','Edit, repeat or save a template'],['tab:calendar','Training calendar','Schedule and consistency'],['tab:records','Trophy room','Personal records']]))+box('Goals & insights',sections([['tab:goals','Goals','Track your next milestone'],['tab:load','Muscle load & volume','Muscle map and weekly targets'],['foodInsights','Nutrition insights','Intake, costs and training days'],['tab:power','Strength standards','Ratings, totals and DOTS']])) )+box('',sections([['tab:reports','Reports & year in review','Compare periods and export a report']])))}
};
const ruleDefaults=()=>({method:'Double',low:8,high:12,sets:3,increment:unit()==='lb'?5:2.5,percent:5,rir:2,timeStep:5,...prefs().rule});
const methods=['Double','Linear','Percentage','Repetitions','Effort','Custom','Off'];
const daysNames=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const daysChecks=(days=[])=>flex(daysNames.map((n,i)=>check('dow'+i,n,days.includes(i))).join(''));
const readDays=()=>daysNames.map((_,i)=>i).filter(i=>$('dow'+i).checked);
function preferences(index){
 const ex=state.draft.exercises[index],p=prefs(),r={...ruleDefaults(),...(ex?state.rules?.[ex.name]:{}),...ex?.rule};
 formBox(ex?'Progression · '+ex.name:'Preferences',(ex?'':select('prefUnit','Weight unit',['lb','kg'],unit())+num('weekly','Training days per week',p.weekly||3,1,7,1)+select('weekStart','Week starts',[[1,'Monday'],[0,'Sunday']],p.start??1)+note('Planned training days')+daysChecks(p.days))+
 (feature('progression')?select('method','Progression',methods,r.method)+cols(num('low','Minimum reps',r.low,1,10000,1)+num('high','Upper target',r.high,1,10000,1)+num('nsets','Working sets',r.sets,1,50,1)+num('inc','Increment · '+unit(),r.increment,.001)+num('pct','Percent step',r.percent,.1,100)+num('rir','Target RIR',r.rir,0,6,.5)+num('timeStep','Seconds or meters per step',r.timeStep,1,1000,1))+note('Custom progression increases load after all prescribed sets reach the minimum. Double waits for the upper target. Suggestions never count as completed work.') : ''),()=>{
 const rule=!feature('progression')?p.rule:{method:val('method'),low:number('low'),high:number('high'),sets:number('nsets'),increment:number('inc'),percent:number('pct'),rir:number('rir'),timeStep:number('timeStep')};
 if(rule&&rule.low>rule.high)throw Error('Minimum must be below or equal to target.');
 if(ex){(state.rules??={})[ex.name]=rule;delete ex.rule}
 else{state.settings={...p,rule,weekly:number('weekly'),start:+val('weekStart'),days:readDays(),};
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
 const current=index!=null&&lookup(d.exercises[index].name),subs=current&&feature('subs')?substitutes(current):[];
 modal(replace?'Replace Exercise':index==null?'Add Exercise':'Choose exercise',`<input id="search" class="wide" type="search" autocomplete="off" value="${esc(query)}" aria-label="Search exercises" placeholder="Search exercises, muscles, or equipment..."><div id="pickerPills"></div><div id="choices"></div>${flex(act('browse','Browse by Muscle','soft')+act('custom','Create Custom Exercise')+act('done','Done','primary'))}`);
 let filter='All',limit=36;
 function render(){
   const q=val('search'),untouched=emptyDraft(),seen=new Set(),filtered=list.filter(e=>filter==='All'||filter==='Gym'&&available(e)||filter==='★'&&fav().includes(e.id)||filter==='Arms'&&['biceps','triceps','forearms'].includes(e.group)||filter==='Legs'&&['hips','ham','quads','glutes','calves'].includes(e.group)||areas[e.group]?.name===filter);
   $('pickerPills').innerHTML=flex(['All','Chest','Back','Arms','Legs',...feature('favorites')?['★']:[],...feature('gym')?['Gym']:[]].map(x=>`<button data-filter="${x}" class="${filter===x?'soft':''}">${x}</button>`).join(''));
   const section=(title,rows)=>{
    rows=rows.filter(e=>e&&filtered.includes(e)&&!seen.has(e)&&seen.add(e));
    if(!rows.length)return '';
    return '<div class="label">'+title+'</div>'+rows.slice(0,limit).map(e=>{
     const i=list.indexOf(e),h=recent.get(key(e.name)),star=fav().includes(e.id),added=!untouched&&d.exercises.some(a=>eq(a.name,e.name)),info=subs.find(s=>s.x===e)?.why;
     return `<div class="pick">${feature("favorites")?`<button data-star="${i}" aria-label="Favorite ${esc(e.name)}" aria-pressed="${star}">${star?'★':'☆'}</button>`:""}<button data-pick="${i}">${esc(e.name)}<small>${esc(h&&feature('previous')?'Last · '+showSet(h.s,h.u)+(h.device?' · '+h.device:''):e.tools.join(' · '))}</small>${replace&&info?'<small>'+esc(info)+'</small>':''}</button>${db[e.id]&&feature("info")?'<button aria-label="Information about '+esc(e.name)+'" data-info="'+i+'">ⓘ</button>':''}<button data-pick="${i}" aria-label="Add ${esc(e.name)}">${added?'✓':'＋'}</button></div>`
    }).join('')+(rows.length>limit?'<button data-more="1">Show more · '+(rows.length-limit)+'</button>':'')
   };
   const byLog=x=>list.find(e=>key(e.name)===key(x.name));
   $('choices').innerHTML=(q?section('Matches',filtered.map(e=>[searchScore(e,q),e]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])):(replace?section('Recommended alternatives',subs.slice(0,8).map(x=>x.x)):'')+section('Recently Used',!feature('recent')?[]:log.slice(0,12).map(byLog))+section('Favorites',!feature('favorites')?[]:list.filter(e=>fav().includes(e.id)))+section('Frequently Used',!feature('frequent')?[]:log.filter(x=>x.count>1).sort((a,b)=>b.score-a.score).slice(0,24).map(byLog))+section('All Exercises',filtered.slice().sort((a,b)=>a.name.localeCompare(b.name))))||note('No matches. Try another name or create an exercise.')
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
   if(old&&old.sets.some(s=>s.r!=null||s.w>0||s.warm||s.band||s.note)||old?.notes||old?.target||old?.sets.length>1){
    d.exercises.splice(index+1,0,next);toast('Kept original sets and added the replacement.')
   }else if(index!=null)d.exercises[index]=next;
   else if(emptyDraft())d.exercises=[next];else d.exercises.push(next);
   if(e.name==='Bench Press'&&emptyDraft())d.exercises[0].eid=e.id;
   Usage.beginWorkout();if(page!=='log')goTab('log');else draw();
   if($('warning').hidden)Usage.track(replace&&old&&d.exercises[index]===next?'exercise_substitution_used':'exercise_added');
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
 const t=totals(h.exercises),prs=!feature('records')?[]:records(state.history,h.unit,state.profile).events.filter(x=>visibleRecord(x)&&x.i===+index&&x.old!=null);
 modal(h.title||pretty(h.date),note(pretty(h.date)+' · '+t.sets+' sets'+(feature('volume')?' · '+fmt(t.volume)+' '+h.unit:''))+(feature('notes')&&h.notes?note(h.notes):'')+h.exercises.map((e,j)=>box(e.name,Machines.history(e,h.unit,index,j,true)+note([feature('gym')&&e.device,feature('exerciseNotes')&&e.notes,...(lookup(e.name)?.primary||[]).map(k=>mus[k].name)].filter(Boolean).join(' · ')))).join('')+prs.map(x=>note('★ '+x.name+' · '+x.label+' · '+fmt(x.v))).join('')+act('fromHistory:'+index,'Save as template','wide soft'))
}
commands.detail=detail;
function draw(){
 const d=state.draft;
 const log=$('log');log.classList.toggle('noMax',!feature('max'));log.classList.toggle('noSummary',!feature('volume')&&!feature('max'));
 log.querySelectorAll('aside details p')[2].hidden=!feature('standards');
 log.querySelector('.naming').hidden=!feature('notes');log.querySelector('aside details').hidden=!feature('max');
  $('pitch').hidden=!feature('standards')||!!state.profile;$('date').max=today();$('date').value=d.date;$('unit').value=d.unit;
 $('heading').textContent=state.edit==null?(d.title||'New workout'):'Edit workout';
 $('clear').textContent=state.edit==null?'Reset draft':'Cancel edit';$('save').textContent=state.edit==null?'Save workout':'Save changes';
 $('sessionNotes').value=d.notes||'';$('sessionName').value=d.title||'';
 $('cards').innerHTML=d.exercises.map((ex,i)=>{
   const e=lookup(ex.name),m=ex.sets[0].mode,devices=ex.device||'',previous=sessions(ex.name,devices,state.history.filter((h,j)=>j!==state.edit&&h.date<=(d.date||today()))),last=previous[0],rule={...ruleDefaults(),...state.rules?.[ex.name],...ex.rule},suggest=!ex.sets.some(s=>s.rig)&&feature('progression')&&e&&planNext(e,previous,rule,gym(),unit(),state.draft.date||today());
   const effort=Customize.config().effort,side=e?.side==='Unilateral'||ex.sides,primary=m==='assist'?'Assist':m==='added'?'Added':m==='band'?'Band':'Load';
   const prev=feature('previous')&&last?`<div class="last"><small>Last · ${pretty(last.date)}</small><br>${esc(last.sets.map(s=>showSet(s,unit())).join(' / '))}</div>`:'';
   const targets=ex.target?note('Plan · '+ex.target):'';
   const offer=suggest&&!ex.dismiss?`<details class="offer"><summary>Next · ${esc(showSet(suggest,unit()))}</summary>${note(suggest.reason)}${flex(act('accept:'+i,'Accept','primary')+act('modify:'+i,'Modify')+act('dismiss:'+i,'Dismiss')+act('disable:'+i,'Disable'))}</details>`:'';
   const rows=ex.sets.map((s,j)=>{
     const old=last?.sets[j]||last?.sets.at(-1),planned=ex.plan?.[j]||old||{};
     const eff=effort==='Off'?'Off':s.rpe!=null?'RPE':s.rir!=null?'RIR':effort;
     return `<div data-j="${j}" class="setBlock"><div class="row">
      <button ${!feature('warm')&&!s.warm?'disabled':''} class="${s.warm?'warm':''}" data-act="warm" aria-pressed="${s.warm}" aria-label="Warm-up set ${j+1}">${s.warm?'W':j+1}</button>
      ${s.mode==='band'?'<input aria-label="Band set '+(j+1)+'" data-field="band" list="bands" maxlength="60" required value="'+esc(s.band||'')+'" placeholder="'+esc(planned.band||'Band')+'">':unladen(s.mode)?'<small>—</small>':`<input aria-label="Weight set ${j+1}" type="number" data-field="w" step="any" min="${s.mode==='assist'?0:.000001}" required max="100000" inputmode="decimal" ${s.rig&&feature('equipment')?'readonly title="Use Equipment or Direct entry to edit"':''} value="${s.w??''}" placeholder="${(ex.plan||feature('weights')?planned.w:null)??'–'}">`}
      <input aria-label="${quantity(s)} set ${j+1}" type="number" data-field="r" min="1" required max="10000" inputmode="numeric" value="${s.r??''}" placeholder="${(ex.plan||feature('reps')?planned.r:null)??'–'}">
      <b id="m${i}-${j}"></b><button class="remove" data-act="remove" aria-label="Remove set ${j+1}">×</button></div>
      <div class="extras">${(side||s.side)&&feature('sides')?'<select data-field="side" aria-label="Side set '+(j+1)+'">'+opt([['','Both / unspecified'],'Left','Right'],s.side)+'</select>':''}
      ${eff&&eff!=='Off'&&!s.warm?`<label>${eff} <input type="number" min="${eff==='RPE'?1:0}" max="10" step=".5" inputmode="decimal" data-field="${eff.toLowerCase()}" value="${s[eff.toLowerCase()]??''}"></label>`:''}
      ${feature("tested")&&!s.warm&&!s.mode?`<label class="test" ${s.r===1?'':'hidden'}><input type="checkbox" data-field="tested" ${s.tested?'checked':''}> Tested max</label>`:''}</div>${feature('setNotes')?`<input class="setNote wide" data-field="note" aria-label="Note for set ${j+1}" maxlength="180" placeholder="Set note (optional)" value="${esc(s.note||'')}">`:''}${Machines.row(ex,i,s,j)}</div>`
   }).join('');
   return `<article class="box"><div class="bar"><button class="lift" id="lift${i}" data-act="change" title="Change exercise">${esc(ex.name)}</button>${d.exercises.length>1?'<button data-act="drop" class="link" aria-label="Remove exercise">×</button>':''}</div>
   <small>${esc([feature('supersets')&&ex.pair?'Superset '+ex.pair:'',feature('gym')&&devices,m?modes[m]:entryHint(ex)].filter(Boolean).join(' · '))}</small>${prev}${targets}${offer}
   <div class="row label"><span>Set</span><span>${unladen(m)&&m!=='band'?'':primary+(m==='band'?'':' · '+d.unit)}</span><span>${quantity(ex.sets[0])}</span><span>${m?'Logged':'Est. 1RM'}</span></div>${rows}
   <div class="line setactions"><button class="soft" data-act="add">＋ Add set</button><button data-act="repeat">Repeat last</button></div>
   <div class="result" id="r${i}"></div>
   ${feature('exerciseNotes')&&ex.notes?note(ex.notes):''}
   ${e?act('analyze:draft:'+i,'Analyze in Setbook Lab','soft wide'):''}
   ${extraTools('Exercise tools',flex((!unladen(m)&&m!=='assist'?((e?.tools.includes('Barbell')||e?.tools.includes('Smith machine')||!e?act('plates:'+i,'Plates','soft'):'')+(hasReps(m)?act('warm:'+i,'Warm-up','soft'):'')):'')+act('replace:'+i,'Replace exercise')+(e?act('info:'+i,'Guide'):'')+act('options:'+i,'Set options')+'<button type="button" data-act="duplicate">Duplicate exercise</button>'+(i?'<button type="button" data-act="up">Move up</button>':'')+(i+1<d.exercises.length?'<button type="button" data-act="down">Move down</button>':'')))} </article>`
 }).join('');
 $('bands').innerHTML=opt((gym()?.bands||'Light,Medium,Heavy').split(','));
 Array.from($('cards').children).forEach((card,i)=>{
  const e=d.exercises[i];
  card.oninput=ev=>{
   const input=ev.target,f=input.dataset.field;if(!f)return;
   const row=input.closest('.setBlock'),s=e.sets[row.dataset.j];
   if(f==='w'&&s.rig)delete s.rig;
   if(input.type==='checkbox')s[f]=input.checked;
   else if(!input.value&&['rpe','rir','side'].includes(f))delete s[f];
   else s[f]=input.type==='number'?(input.value===''?null:input.valueAsNumber):input.value;
   if(['w','r','band'].includes(f)&&input.value)Usage.beginWorkout();
   if(f==='r'&&row.querySelector('.test')){row.querySelector('.test').hidden=s.r!==1;if(s.r!==1){delete s.tested;row.querySelector('.test input').checked=false}}
   refresh(i)
  };
  card.onclick=ev=>{
   const a=ev.target.dataset.act,j=+(ev.target.closest('.setBlock')?.dataset.j??0);
   if(!a)return;
   if(a==='change')return picker(i);
   if(a==='drop')return ask('Remove exercise?',esc(e.name)+' and its sets will leave the draft.','Remove',()=>{d.exercises.splice(i,1);draw()});
   if(a==='add')e.sets.push(blank(e.sets[0].mode));
   if(a==='up'&&i)d.exercises.splice(i-1,0,d.exercises.splice(i,1)[0]);
   if(a==='down'&&i+1<d.exercises.length)d.exercises.splice(i+1,0,d.exercises.splice(i,1)[0]);
   if(a==='duplicate')d.exercises.splice(i+1,0,structuredClone(e));
   if(a==='repeat'){const s={...e.sets.at(-1)};delete s.tested;delete s.note;e.sets.push(s)}
   if(a==='remove'){const mode=e.sets[0].mode;e.sets.splice(j,1);if(!e.sets.length)e.sets.push(blank(mode))}
   if(a==='warm'){e.sets[j].warm=!e.sets[j].warm;delete e.sets[j].tested}
   const expanded=card.querySelector('.fold')?.open;draw();const fold=$('cards').children[i]?.querySelector('.fold');if(fold)fold.open=expanded;if(a==='add')$('cards').children[i].querySelector('[data-j="'+(e.sets.length-1)+'"] input')?.focus()
  }
 });
 refresh()
}
function changeUnit(u){
 const d=state.draft,old=d.unit;
 for(const ex of d.exercises){for(const s of [...ex.sets,...(ex.plan||[])])if(s.w!=null)s.w=s.rig?convert(Resistance.calc(s.rig).value,s.rig.u,u):convert(s.w,old,u);if(ex.rule?.increment)ex.rule.increment=convert(ex.rule.increment,old,u)}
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
 if(feature('exerciseNotes'))ex.notes=val('notes');if(feature('sides'))ex.sides=$('sides').checked;if(feature('supersets'))ex.pair=val('pair');if(feature('gym')&&$('device'))ex.device=val('device');commitView()
 })
 for(const [id,key] of Object.entries({notes:'exerciseNotes',pair:'supersets',sides:'sides',device:'gym'}))if($(id))$(id).closest('label').hidden=!feature(key);
 if(!feature('progression'))$('editor').querySelector('[data-do^="preferences"]')?.remove()
 },
 accept:i=>applyPlan(i,suggestion(i)),
 modify(i){const s=suggestion(i);formBox('Modify target',(unladen(s.mode)?'':num('newLoad','Load · '+unit(),s.w,s.mode==='assist'?0:.001))+num('newReps',quantity(s),s.r,1,10000,1),()=>applyPlan(i,{...s,w:$('newLoad')?number('newLoad'):0,r:number('newReps')}))},
 dismiss(i){state.draft.exercises[i].dismiss=true;draw()},
 disable(i){const ex=state.draft.exercises[i];delete ex.rule;(state.rules??={})[ex.name]={method:'Off'};draw()}
});
function showCelebration(events){
 const prs=events.filter(x=>visibleRecord(x)&&x.old!=null&&x.i===0);
 if(!prs.length||!feature('celebrate'))return;
 modal('New personal record',`<div class="hero award"><div class="label">★ ${prs.length} new bests</div><strong>${esc(prs[0].name)}</strong>${esc(prs[0].label)} · ${fmt(prs[0].v)}<p>Previous · ${fmt(prs[0].old)}   /   Change · ${fmt(prs[0].v-prs[0].old)}</p></div>`+act('trophies','View records →','primary wide'))
}
commands.trophies=()=>{closeDialog();goTab('records')};



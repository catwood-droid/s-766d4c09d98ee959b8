'use strict';
// IDs are stable storage keys. s = Simple, t = Standard. All relevant
// switches are on in Advanced and the two dedicated experiences.
const Customize=(()=>{
const modes=['Simple','Standard','Advanced','Workout Only','Nutrition Only'];
const blurbs=['Sets, reps, history and basic graphs','Training, progress and the Muscle Guide','Training, nutrition and Lab','All training tools, no food diary','Food diary, recipes and planning','Pick your own tools and layout'];
const registry={},groups={};
function group(title,parent,rows){
 groups[title]=rows.trim().split('\n').map(line=>{
  const [raw,name,description,extra='']=line.split('|'),[id,flags='']=raw.split(':');
  const dependencies=[parent,...extra.split(' ')].filter(Boolean);
  const food=id==='nutrition'||parent==='nutrition'||registry[parent]?.food;
  const available=id==='bp'?['Advanced','Workout Only']:id.startsWith('bp')?[]:modes.filter((m,i)=>[flags.includes('s'),flags.includes('t'),true,!food,!!food][i]);
  registry[id]={id,name,description,category:title,parent:parent||null,food:!!food,dependencies,defaultEnabled:available.includes('Standard'),presets:available,canDisable:true,navigation:[],widgets:[],preference:'features.'+id};return id
 })
}
group('Main features','',`
work:st|Workout tracking|Log exercises and keep a training history.
bp|Body Profile|Optional measurements stored in this account. Turning off keeps entries.
nutrition|Nutrition tracking|Show the food diary and meal tools.
`);
group('Training tools','work',`
analytics:t|Strength analytics|Enable estimates and strength comparisons.
guide:t|Muscle Guide|Explore exercises and anatomy.
lab|Setbook Lab|Use biomechanics and prediction tools.
templates:t|Workout templates|Save routines and use training splits.
calendar:t|Training calendar|Review dates and training consistency.
records:st|Personal records|Open the trophy room and see workout bests.
goals:t|Strength goals|Set milestones for specific exercises.
graphs:st|Progress graphs|Chart recorded performance by exercise.
load|Muscle load and volume|Explore weekly working sets and muscle recovery estimates.
reports|Training reports|Compare periods and open Year in Review.
gym|Equipment profiles|Adjust suggestions and filters to your gym.
equipment:t|Equipment calculator|Log plates, sleds, cables and saved machines.
plates:t|Plate calculator|Calculate the plates needed per side.
`);
group('Workout settings','work',`
previous:st|Previous performance|Show the last session above each exercise.
weights:st|Previous weight hints|Use the last load as a placeholder.
reps:st|Previous rep hints|Use the previous count as a placeholder.
notes:t|Workout notes|Give the session a name and notes.
setNotes|Individual set notes|Add a short note below each set.
exerciseNotes:t|Exercise notes|Write cues for individual lifts.
warm:t|Warm-up sets|Tap set numbers to mark warm-ups.
warmPlan:t|Warm-up suggestions|Prepare ramp-up sets for a lift.|warm
supersets|Supersets|Label paired exercises.
sides:t|Unilateral tracking|Select left or right for single-side movements.
progression:t|Progressive overload|Show next-session recommendations.
volume:t|Workout volume|Show a running summary of sets, reps and load.
tested:t|Tested singles|Mark a single as a tested max.
`);
group('Exercise library','work',`
customLift:t|Custom exercises|Create new movements. Existing ones remain searchable.
favorites:st|Favorite exercises|Star lifts and filter the picker.
recent:st|Recently used|Show recent lifts first.
frequent:t|Frequently used|Group frequently logged exercises.
subs:t|Exercise substitutions|Suggest replacements in the workout editor.
info:t|Quick exercise info|Open the guide from a lift.|guide
`);
group('Strength analytics','analytics',`
max:t|Estimated 1RM|See per-set estimates and rolling strength.
standards:t|Strength standards|Compare strength tiers using your profile.|max
ratios:t|Relative strength|Show the estimated bodyweight ratio in graphs.|max graphs
totals|Powerlifting totals|Combine the three competition lifts.|standards
dots|DOTS score|Adjust totals for bodyweight.|totals
historical:t|Historical maximum|Show the highest rolling estimate.|max graphs
forecast:t|Strength forecasting|Project milestones in the Goals section.|goals
trend|Growth statistics|See regression, moving averages and variability.|graphs max
plateau|Plateau detection|Look for repeated loads without progress.|trend
`);
group('Progress & graphs','graphs',`
loads:st|Weight progression|Chart peak and mean load.
counts:st|Repetition progression|Chart reps at the selected load.
volumeChart:t|Volume progression|Chart session volume.
`);
group('Muscle analytics','load',`
heat|Muscle heat map|Show estimated regional training load.
frequency|Exercise frequency|Count sessions per movement.
distribution|Regional distribution|Review direct sets within each muscle group.
`);
group('Muscle Guide','guide',`
map:t|Interactive diagram|Browse front and back muscle views.
illustrations:t|Exercise illustrations|Highlight the muscles involved.
secondary:t|Secondary muscles|List supporting muscles on exercise pages.
stability|Stabilizers|List stabilizing muscles.
latin|Anatomical terminology|Show Latin muscle names.
instructions:t|Exercise instructions|Show technique and safety cues.
mistakes:t|Common mistakes|Include errors to avoid.|instructions
science|Scientific references|Show evidence notes and sources.
alternatives:t|Exercise alternatives|Show related exercises below the guide.
`);
const labIds=['torque','curve','workCalc','powerCalc','pulley','models','errors'];
group('Setbook Lab','lab',`
mechanics|Exercise mechanics|Analyze a lift from the library, workout or history.
motion|Movement illustrations|Show the interactive reference path.|mechanics
comparisonLab|Exercise comparisons|Overlay up to three compatible models.|mechanics
mathLab|Advanced equations|See the calculations and numerical inputs.|mechanics
torque|Joint torque|Explore moments around a joint.
curve|Resistance curves|Plot resistance over motion.
workCalc|Mechanical work|Calculate work from load and distance.
powerCalc|Mechanical power|Calculate power over a movement.
pulley|Cable pulley ratio|Compare effective resistance.
models|1RM models|Compare estimation equations.
errors|Prediction errors|Compare predictions with tested singles.
`);
group('Body Profile','bp',`
bpMass|Bodyweight tracking|Keep dated scale readings and a weekly average.
bpTape|Circumference tracking|Record relaxed and flexed tape measurements.
bpLengths|Biomechanical dimensions|Record straight lengths for each side.
bpHistory|Measurement history|Review timelines and past sessions.
bpSides|Left vs. right comparisons|Compare both sides without a score.
bpRatios|Body proportions|See descriptive reach and segment ratios.
bpStrength|Strength comparisons|Align measurements with your training log.|work bpHistory
`);
group('Personalized Lab','bp',`
bpUse|Use personalized measurements|Opt in separately to use dated body dimensions in Setbook Lab.|mechanics
bpReference|Show reference comparisons|Compare reference and personalized models.|bpUse
bpSource|Show measurement sources|Label dimensions and dates in the Lab.|bpUse
`);
group('Nutrition','nutrition',`
kcal|Calories|Show energy in kcal.
protein|Protein|Track grams of protein.
carbs|Carbohydrates|Track grams of carbohydrates.
fat|Fat|Track grams of fat.
fiber|Fiber|Include dietary fiber in daily totals.
sugar|Sugar|Show sugars in the nutrient breakdown.
sodium|Sodium|Show sodium in the nutrient breakdown.
micro|Other nutrients|View available vitamins and minerals.
foodGoals|Nutrition goals|Set and display daily targets.
rings|Calorie ring|Visualize progress toward your calorie target.|kcal foodGoals
remaining|Remaining calories|Show calories left or over target.|kcal foodGoals
mealTotals|Meal totals|Add subtotals to each meal.
`);
group('Food logging','nutrition',`
scan|Barcode scanner|Look up a package using its barcode.
stars|Favorite foods|Star and find food favorites.
recentFood|Recent foods|Repeat a recent serving in one tap.
customFood|Custom foods|Create your own nutrition labels.
foodNotes|Meal notes|Write a note under each meal.
copyFood|Copy yesterday|Reuse the previous day’s diary.
savedMeals|Saved meals|Reuse a group of foods as a meal.
recipes|Recipes|Build recipes with servings and ingredients.
planner|Meal planning|Plan daily and weekly meals.
groceries|Grocery lists|Shop from your meal plans.|planner
suggestFood|Meal recommendations|Find foods that fit your macros.|foodGoals
prices|Food prices|Show package costs and grocery estimates.
unitCost|Cost per gram of protein|Compare protein and calorie costs.|prices
foodStats|Nutrition insights|Review calorie and nutrient history.
comparison|Training day comparisons|Compare eating and training days.|foodStats work
`);
group('Notifications & achievements','records',`
celebrate:t|Personal record celebrations|Show a message after a new best.
`);
const destinations={
 home:['Home','','home'],log:['Workout','work','train'],past:['History','work','clock'],insights:['Progress','work','graph'],
 guide:['Explore','guide','find'],calendar:['Calendar','calendar','cal'],templates:['Routines','templates','list'],lab:['Lab','lab','lab'],
 nutrition:['Nutrition','nutrition','plate'],planner:['Planner','planner','cal'],recipes:['Recipes','recipes','list'],foodStats:['Insights','foodStats','graph'],
 settings:['Profile','','person']
};
const widgets={bpWeight:['Bodyweight','bpMass'],bpRecent:['Recent measurements','bpHistory'],bpTrend:['Measurement trends','bpHistory'],bpComplete:['Body Profile completeness','bpLengths'],hero:['Start or resume workout','work'],food:['Daily nutrition','nutrition'],week:['This week','calendar'],recent:['Recent workouts','work'],short:['Quick actions',''],muscles:['Muscle activity','load'],records:['Personal records','records'],goals:['Strength goals','goals'],plan:['Today’s meal plan','planner'],groceries:['Grocery list','groceries'],stats:['Training statistics','work']};
const actions={lab:['Setbook Lab','lab','tab:lab','lab'],log:['Workout','work','tab:log','train'],find:['Find exercise','work','add','find'],templates:['Templates','templates','tab:templates','list'],food:['Log food','nutrition','quickFood','plate'],scan:['Scan barcode','scan','quickScan','scan'],planner:['Meal plan','planner','tab:planner','cal'],trends:['Strength trends','graphs','tab:trends','graph'],guide:['Muscle Guide','guide','tab:guide','train'],plates:['Plates','plates','plates','train'],calendar:['Calendar','calendar','tab:calendar','cal'],goals:['Goals','goals','tab:goals','goal'],share:['Share','', 'tab:share','arrow'],backup:['Backup','','export','list']};
const lists={nav:destinations,dashboard:widgets,shortcuts:actions};
for(const [key,items] of Object.entries(lists))for(const [id,[,dep]] of Object.entries(items))if(dep)(registry[dep][{nav:'navigation',dashboard:'widgets',shortcuts:'actions'}[key]]??=[]).push(id);
const themes=['Setbook','Light','Dark','System','Black'],accents={Indigo:'#243bea',Blue:'#1059bd',Green:'#137442',Red:'#b22142',Purple:'#7431be',Orange:'#ad4505',Teal:'#006c73'};
const appearance={theme:themes,accent:Object.keys(accents),density:['Standard','Compact','Comfortable'],precision:['1','0','2']};
const flags=['large','reduced','noIcons','compactCards','plainGraphs','resume'];
function preset(mode='Standard'){
 const simple=mode==='Simple',food=mode==='Nutrition Only',full=mode==='Advanced',pro=full||mode==='Workout Only';
 return {mode,base:mode,features:Object.fromEntries(Object.values(registry).map(x=>[x.id,x.id==='bp'?pro:x.id.startsWith('bp')?x.id!=='bpUse':x.presets.includes(mode)||(x.food&&x.id!=="nutrition")||(food&&!x.food&&x.id!=="work"&&x.presets.includes("Standard"))])),
 nav:food?['home','nutrition','planner','foodStats','settings']:simple?['home','log','past','settings']:full?['home','log','nutrition','insights','guide']:['home','log','insights','guide','settings'],
 dashboard:food?['food','plan','groceries','short']:simple?['hero','recent']:['hero',...(full?['food']:[]),'week','recent','short',...(pro?['muscles','records','goals']:[])],
 shortcuts:food?['food','scan','planner','backup']:['find','guide','trends','goals'],pinned:[],collapsed:[],startup:'home',effort:pro?'RPE':'Off',...Object.fromEntries(Object.entries(appearance).map(([k,v])=>[k,v[0]]))}
}
const allowed=(cfg,key)=>!key||!!(registry[key]&&cfg.features[key]&&registry[key].dependencies.every(d=>allowed(cfg,d)));
const visible=(cfg,k)=>cfg[k].filter(id=>allowed(cfg,lists[k][id][1])&&(id!=='short'||visible(cfg,'shortcuts').length));
function clean(raw){
 const cfg=preset(modes.includes(raw?.base)?raw.base:'Standard');
 if(raw?.mode==='Custom')cfg.mode='Custom';
 for(const id in registry)if(typeof raw?.features?.[id]==='boolean')cfg.features[id]=raw.features[id];
 for(const [key,a] of Object.entries({...appearance,effort:['Off','RPE','RIR'],startup:[...Object.keys(destinations),'last','draft']}))if(a.includes(raw?.[key]))cfg[key]=raw[key];
 for(const key of flags)cfg[key]=raw?.[key]===true;
 for(const k of [...Object.keys(lists),'pinned','collapsed'])if(Array.isArray(raw?.[k]))cfg[k]=[...new Set(raw[k].filter(x=>typeof x==='string'&&Object.hasOwn(lists[k]||widgets,x)))].slice(0,k==='nav'?5:k==='shortcuts'?6:50);
 if(raw?.features?.bp===undefined)cfg.features.bp=false;
 if(cfg.features.lab&&raw?.features?.mechanics===undefined)for(const id of ['mechanics','motion','comparisonLab','mathLab'])cfg.features[id]=true;
 if(!cfg.nav.length)cfg.nav=['home','settings'];
 return cfg
}
function init(value,fresh=false){
 const old=value.customization;
 let current;
 if(fresh)current=preset();
 else if(old)current=clean(old.current||old);
 else{
  current=preset('Advanced');current.features.bp=false;current.mode='Custom';current.effort=value.settings?.effort||'Off';
  current.features.celebrate=value.settings?.celebrate!==false;current.features.plateau=value.settings?.plateau!==false;
  current.dashboard=['hero',...(!value.nutrition?.hide?['food']:[]),'week','recent','short'];
  current=clean(current)
 }
 value.customization={version:2,current,last:typeof old?.last==='string'&&Object.hasOwn(destinations,old.last)?old.last:'home',
 custom:old?.custom?clean(old.custom):null,saved:Array.isArray(old?.saved)?old.saved.filter(x=>typeof x?.name==='string'&&x.name.trim()&&x.config).map(x=>({name:x.name.slice(0,48),config:clean(x.config)})):[]}
}
const config=()=>state?.customization?.current||fallback,fallback=preset('Advanced');
const enabled=id=>allowed(config(),id);
const route={body:'bp',...Object.fromEntries(Object.entries(destinations).map(([k,v])=>[k,v[1]])),trends:'graphs',goals:'goals',load:'load',records:'records',reports:'reports',power:'standards'};
const gates={rigTrends:'graphs',rig:'equipment',rigPast:'equipment',rigDirect:'equipment',rigNudge:'equipment',labPick:'mechanics',analyze:'mechanics',labTools:'lab',importPlan:'templates',plates:'plates',replace:'subs',custom:'customLift',info:'info',browse:'guide',warm:'warmPlan',gym:'gym',preferences:'work',foodGoals:'foodGoals',foodInsights:'foodStats',foodSources:'nutrition',fromHistory:'templates',profile:'work',add:'work',recommend:'guide',start:'templates',day:'calendar',diary:'nutrition',quickFood:'nutrition',quickScan:'scan',tutorialSettings:'work'};
function command(key){
 const [a,b]=key.split(':');
 if(a.startsWith('bp'))return enabled('bp');
 if(session?.demo&&['export','security','analyticsNo','analyticsYes'].includes(a))return false;
 if(a==='tab')return enabled(route[b]);
 if(a==='options')return ['exerciseNotes','sides','gym','supersets','progression'].some(enabled);
 if(a==='learn')return enabled(({effort:'work',volume:'volume',max:'max',standards:'standards',recovery:'load',macro:'nutrition',recipe:'recipes',maintenance:'foodGoals',raw:'nutrition'})[b]);
 return enabled(gates[a])
}
function appearanceFor(c){
 const root=document.documentElement,d=root.dataset;
 d.theme=(c.theme==='System'?matchMedia('(prefers-color-scheme:dark)').matches?'Dark':'Light':c.theme);
 d.density=c.density;d.motion=c.reduced?'off':'auto';d.large=!!c.large;d.icons=!c.noIcons;d.compact=!!c.compactCards;d.simplegraph=!!c.plainGraphs;
 root.style.setProperty('--accent',accents[c.accent]);root.style.setProperty('--blue',accents[c.accent])
}
matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>{if(state)appearanceFor(config())});
function startup(){
 const c=config(),t=c.resume&&draft()||c.startup==='draft'&&draft()?'log':c.startup==='last'?state.customization.last:c.startup;
 return Object.hasOwn(destinations,t)&&enabled(route[t])?t:'home'
}
function draft(){return !!(!emptyDraft()||state.draft.title||state.draft.notes)}
const navIcons={home:'M3 10l9-8 9 8v11h-6v-7H9v7H3z',person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a8 6 0 0 1 16 0v2z',lab:'M9 3h6m-5 0v7l-6 9v2h16v-2l-6-9V3M7 15h10'};
Object.assign(icons,navIcons);
function nav(t){
 const c=config(),nav=document.querySelector('header nav'),ids=visible(c,'nav');
 if(!ids.some(x=>x!=='settings'))ids.unshift('home');
 if(nav.dataset.keys!==ids.join()){
  nav.dataset.keys=ids.join();nav.style.setProperty('--tabs',ids.length);
  nav.innerHTML=ids.map(k=>'<button data-tab="'+k+'">'+mark(destinations[k][2])+destinations[k][0]+'</button>').join('');
  nav.onclick=e=>{const b=e.target.closest('[data-tab]');if(b){if(page==='guide'&&b.dataset.tab==='guide')Guide.reset();if(b.dataset.tab==='nutrition')Nutrition.diary();goTab(b.dataset.tab)}}
 }
 if(c.startup==='last'&&state.customization.last!==t){state.customization.last=Object.hasOwn(destinations,t)?t:navGroup[t]||'home';persist()}
 return ids.includes(t)?t:navGroup[t]||t
}
function more(){
 const items=Object.keys(destinations).filter(k=>k!=='settings'&&enabled(route[k])&&!visible(config(),'nav').includes(k));
 return items.length?box('More pages',sections(items.map(k=>['tab:'+k,destinations[k][0],'Open page']))):''
}
const card=(m,c)=>`<button type="button" class="modeCard" data-preset="${m}" aria-pressed="${c===m}"><b>${m}</b><small>${blurbs[[...modes,'Custom'].indexOf(m)]}</small></button>`;
const cards=c=>'<div class="modeCards">'+[...modes,'Custom'].map(m=>card(m,c)).join('')+'</div>';
function choose(book,m){
 if(book.current.mode==='Custom')book.custom=structuredClone(book.current);
 book.current=m==='Custom'?structuredClone(book.custom||{...book.current,mode:'Custom'}):preset(m)
}
const ctrl=(key,label,extra='')=>`<button type="button" data-cmd="${key}" ${extra}>${label}</button>`;
function edit(start=''){
 Usage.track('customization_opened');let resetApplied=false;
 const saved=state.customization;
 let book=structuredClone(saved),undo,layoutName='',query='',focus=start,c=book.current,units=unit(),imperial=state.nutrition?.imperial||false;
 modal(start==='dashboard'?'Edit dashboard':'Customize Setbook','<div id="customizer"></div>');
 const el=$('customizer'),dlg=$('modal');
 const dirty=()=>{c.mode='Custom'};
 const toggle=(id,name,desc,on)=>`<label class="settingRow"><span><b>${esc(name)}</b><small>${esc(desc)}</small></span><input role="switch" type="checkbox" data-switch="${id}" ${on?'checked':''}></label>`;
 const match=(...words)=>!query||query.split(/\s+/).every(q=>words.join(' ').toLowerCase().includes(q));
 function render(top=false){
  const scroll=dlg.scrollTop,opened=[...el.querySelectorAll('details[open]')].map(x=>x.id);
  c=book.current;
  function section(id,title,body,keywords=''){
   if(!body||query&&keywords&&!match(title,keywords))return '';
   return `<details id="${id}" class="tuneSection" ${query||focus===id||(!focus&&opened.includes(id))?'open':''}><summary>${title}</summary>${body}</details>`
  }
  function ordering(k){
   const list=lists[k],keys=c[k],shown=visible(c,k),max={nav:5,shortcuts:6}[k]||100;
   const opts=Object.keys(list).filter(id=>!keys.includes(id)&&allowed(c,list[id][1]));
   const result=keys.map((id,i)=>{
    const [title,dep]=list[id],locked=!shown.includes(id);
    return `<div class="sortRow" draggable="true" data-sort="${k}" data-pos="${i}"><span class="grip" aria-hidden="true">⠿</span><div><b>${title}</b>${locked?'<small>Hidden · '+(registry[dep]?.name||'no actions')+'</small>':''}${k==='dashboard'?'<div>'+['pinned','collapsed'].map((a,j)=>ctrl(a+':'+id,(c[a].includes(id)?['Pinned','Collapsed']:['Pin','Collapse'])[j],'aria-pressed="'+c[a].includes(id)+'"')).join('')+'</div>':''}</div>${['↑','↓','×'].map((s,j)=>ctrl(['up','down','remove'][j]+':'+k+':'+i,s,'aria-label="'+['Move up','Move down','Remove'][j]+' '+title+'" '+(j===0&&!i||j===1&&i===keys.length-1||j===2&&k==='nav'&&keys.length===1?'disabled':''))).join('')}</div>`
   }).join('');
   const preview=k==='dashboard'?'<div class="widgetPreview" aria-label="Live layout preview">'+[...shown].sort((a,b)=>+c.pinned.includes(b)-c.pinned.includes(a)).map(x=>'<div class="'+(c.collapsed.includes(x)?'closed':'')+'">'+(c.pinned.includes(x)?'◆ ':'')+list[x][0]+'</div>').join('')+'</div>':shown.length?'<div class="tabPreview">'+shown.map(x=>'<span>'+list[x][0]+'</span>').join('')+'</div>':'';
   return note(k==='dashboard'?'Drag or use the arrows. Pinned cards appear first.':k==='nav'?'Choose up to five tabs. Other pages stay in Profile.':'Choose up to six actions for the Quick actions card.')+preview+result+
    (opts.length&&keys.length<max?'<div class="addChoice">'+select('add'+k,k==='dashboard'?'Add widget':k==='nav'?'Add tab':'Add shortcut',opts.map(x=>[x,list[x][0]]))+ctrl('add:'+k,'＋ Add','class="soft"')+'</div>':'')+
    (k==='nav'?select('startup','Open after sign-in',[['last','Last visited page'],...Object.keys(destinations).filter(id=>allowed(c,destinations[id][1])).map(id=>[id,destinations[id][0]]),...(c.features.work?[['draft','Resume draft or open Home']]:[])],allowed(c,route[c.startup])?c.startup:'home')+toggle('resume','Auto-resume workouts','Open an unfinished workout before any other page.',c.resume):'')+
    ctrl('reset:'+k,'Restore default '+({nav:'navigation',dashboard:'dashboard',shortcuts:'shortcuts'})[k],'class="link"')
  }
  const presetUI=section('presets','Experience presets',cards(c.mode)+note('You can change your experience anytime in Profile → Customize Setbook.'),'simple standard advanced workout only nutrition only custom');
  const main=section('main','Main features',['work','nutrition','bp','analytics','guide','lab','calendar','records','planner'].map(id=>row(id,true)).join(''));
  function row(id,main=false){
   const x=registry[id],deps=x.dependencies.filter(a=>!allowed(c,a));
   if(!match(x.name,x.description,x.category,id))return '';
   return toggle((main?'main-':'')+id,x.name,deps.length?'Requires '+deps.map(d=>registry[d].name).join(', ')+(c.features[id]?' · selection saved':''):x.description,allowed(c,id))
  }
  const sections=Object.entries(groups).slice(1).map(([name,ids],i)=>{
   let html=ids.filter(x=>!['analytics','guide','lab','calendar','records','planner'].includes(x)).map(x=>row(x)).join('');
   if(i===1&&match('RPE RIR reps in reserve effort'))html+=select('setEffort','Optional effort per working set',['Off','RPE','RIR'],c.effort);
   return section('cat'+i,name,html)
  }).join('');
  const orderUI=section('dashboard','Home dashboard',ordering('dashboard'),'cards widgets pin collapse reorder edit '+Object.values(widgets).map(x=>x[0]).join(' '))+
   section('nav','Navigation & startup',ordering('nav'),'tabs auto resume last screen startup reorder')+section('shortcuts','Quick actions',ordering('shortcuts'),'shortcuts '+Object.values(actions).map(x=>x[0]).join(' '));
  const look=section('look','Appearance & units',cols(Object.entries(appearance).map(([k,v],i)=>select(k,['Theme','Accent color','Density','Decimal places'][i],v,c[k])).join('')+select('liftUnit','Workout units',['lb','kg'],units)+select('mealUnit','Food units',['Metric','US'],imperial?'US':'Metric'))+
   [['large','Larger text','Increase reading size.'],['reduced','Reduce motion','Turn off animated transitions.'],['noIcons','Labels only','Hide icons beside navigation labels.'],['plainGraphs','Simpler graphs','Hide decorative chart grid lines and fills.'],['compactCards','Compact exercises','Reduce space between sets.']].map(([k,a,b])=>toggle(k,a,b,c[k])).join('')+ctrl('reset:look','Restore default appearance','class="link"'),'color density dark system light black accent decimal weight food measurement larger text motion animations icons labels compact comfortable graphs');
  const manage=section('manage','Saved layouts & defaults',field('layoutName','Name this layout',layoutName,'text','maxlength="48" placeholder="My gym setup"')+ctrl('saveAs','Save custom preset','class="wide soft"')+
    book.saved.map((x,i)=>'<div class="savedRow"><b>'+esc(x.name)+'</b>'+flex(['Use','Duplicate','Rename','Delete'].map(a=>ctrl(a+':'+i,a)).join(''))+'</div>').join('')+
    flex(ctrl('reset:preset','Restore current preset')+ctrl('reset:all','Restore defaults')),'custom preset save duplicate rename restore reset');
  el.innerHTML=`<div class="tuneHead"><small>${c.mode} · ${Object.keys(registry).filter(id=>allowed(c,id)).length} features enabled</small>${undo?ctrl('undo','Undo','class="link"'):''}</div><input type="search" class="wide" aria-label="Search settings and features" placeholder="Search settings and features…" id="settingSearch" value="${esc(query)}">`+
   (start==='dashboard'?orderUI+presetUI+main:presetUI+main+orderUI)+sections+look+manage+
   '<div class="tuneFoot">'+ctrl('cancel','Cancel')+ctrl('save','Save changes','class="primary"')+'</div>';
  if(!el.querySelector('details'))$('settingSearch').insertAdjacentHTML('afterend',note('No settings found. Try a different term.'));
  focus='';dlg.scrollTop=top?0:scroll;
 }
 const confirmChange=msg=>window.confirm(msg+' Your saved workouts, food and account will stay intact.');
 function move(k,i,j){
  if(i===j||j<0||j>=c[k].length)return;
  c[k].splice(j,0,c[k].splice(i,1)[0]);dirty();render()
 }
 let drag;
 el.ondragstart=e=>{const row=e.target.closest('[data-sort]');if(!row)return;drag=row.dataset;e.dataTransfer.setData('text/plain',drag.pos)};
 el.ondragover=e=>{if(drag&&e.target.closest('[data-sort]')?.dataset.sort===drag.sort)e.preventDefault()};
 el.ondrop=e=>{e.preventDefault();const t=e.target.closest('[data-sort]')?.dataset;if(drag&&t?.sort===drag.sort)move(t.sort,+drag.pos,+t.pos);drag=null};
 el.ondragend=()=>drag=null;
 el.oninput=e=>{if(e.target.id==='layoutName')layoutName=e.target.value;if(e.target.id==='settingSearch'){query=e.target.value.toLowerCase();const pos=e.target.selectionStart;render(true);$('settingSearch').focus({preventScroll:true});$('settingSearch').setSelectionRange(pos,pos)}};
 el.onchange=e=>{
  const b=e.target,k=b.id,id=b.dataset.switch?.replace('main-','');
  if(id&&registry[id]){
   let need=new Set();
   function requireParent(a){for(const d of registry[a].dependencies)if(!allowed(c,d)){need.add(d);requireParent(d)}}
   if(b.checked)requireParent(id);
   if(need.size&&!confirmChange('Enable '+[...need].map(a=>registry[a].name).join(' and ')+' too?')){b.checked=false;return}
   for(const d of need)c.features[d]=true;
   c.features[id]=b.checked;
   
  }else if(flags.includes(id))c[id]=b.checked;
  else if(k==='liftUnit')units=b.value;
  else if(k==='mealUnit')imperial=b.value==='US';
  else if(k==='setEffort')c.effort=b.value;
  else if(k==='startup'||Object.hasOwn(appearance,k))c[k]=b.value;
  else return;
  dirty();const index=[...el.querySelectorAll('input,select')].indexOf(b);render();
  el.querySelectorAll('input,select')[index]?.focus({preventScroll:true})
 };
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.preset){
   if(c.mode==='Custom'&&b.dataset.preset!=='Custom'&&!confirmChange('Switch presets? You can return using Custom.'))return;
   undo=structuredClone(book);choose(book,b.dataset.preset);render();return
  }
  const [op,k,i]=b.dataset.cmd.split(':'),index=+i;
  if(op==='cancel')return closeDialog();
  if(op==='save'){
   const hidden=[];
   if(enabled('work')&&!c.features.work&&draft())hidden.push('Your draft will return when you enable Workout tracking.');
   if(Nutrition.hasDraft()&&!allowed(c,Nutrition.hasDraft()))hidden.push('Resume your recipe in the diary’s recipe or meal tab after enabling that feature again. Your draft is kept with this account.');
   if(hidden.length&&!confirmChange(hidden.join(' ')))return;
   const before=JSON.stringify(state);
   if(c.mode==='Custom')book.custom=structuredClone(c);
   state.customization=book;
   if(imperial!==!!state.nutrition?.imperial)(state.nutrition??=Fuel.initial()).imperial=imperial;
   if(units!==unit())changeUnit(units);
   if(!persist()){state=JSON.parse(before);$('error').textContent='Changes were not saved. Check storage or other open tabs.';return}
   if(saved.current.mode!==c.mode)Usage.track('preset_selected',c.mode);
   for(const [event,keys] of [['dashboard_edited',['dashboard','pinned','collapsed','shortcuts']],['navigation_customized',['nav','startup','resume']]])if(keys.some(k=>JSON.stringify(saved.current[k])!==JSON.stringify(c[k])))Usage.track(event);
   if(resetApplied)Usage.track('settings_restored');
   Guide.reset();appearanceFor(c);closeDialog();show(page);toast('Layout saved');return
  }
  if(op==='up'||op==='down'){const j=index+(op==='up'?-1:1);move(k,index,j);el.querySelector('[data-cmd="'+op+':'+k+':'+j+'"]')?.focus();return}
  if(op==='remove'){c[k].splice(index,1);dirty()}
  if(op==='add'){c[k].push(val('add'+k));dirty()}
  if(['pinned','collapsed'].includes(op)){c[op]=c[op].includes(k)?c[op].filter(x=>x!==k):[...c[op],k];dirty()}
  if(op==='undo'){resetApplied=false;book=undo;undo=null}
  if(op==='reset'){
   if(!confirmChange('Restore '+b.textContent.replace(/^Restore /,'')+'?'))return;
   undo=structuredClone(book);
   resetApplied=true;const base=preset(c.base);
   if(k==='all'||k==='preset')choose(book,k==='all'?'Standard':c.base);
   else{
    const keys=k==='look'?[...Object.keys(appearance),...flags.filter(k=>k!=='resume')]:k==='dashboard'?[k,'pinned','collapsed']:k==='nav'?[k,'startup','resume']:[k];
    for(const key of keys)c[key]=base[key];dirty()
   }
  }
  const item=book.saved[k];
  if(op==='saveAs'){const name=val('layoutName');if(!name){$('layoutName').focus();return}layoutName='';book.saved.push({name,config:structuredClone(c)})}
  if(op==='Use'){if(!confirmChange('Apply '+item.name+'?'))return;undo=structuredClone(book);book.current={...structuredClone(item.config),mode:'Custom'}}
  if(op==='Duplicate')book.saved.push({name:(item.name.slice(0,40)+' copy'),config:structuredClone(item.config)});
  if(op==='Rename'){const name=prompt('New preset name',item.name)?.trim();if(name)item.name=name.slice(0,48)}
  if(op==='Delete'&&confirmChange('Delete the saved layout '+item.name+'?'))book.saved.splice(+k,1);
  render()
 };
 focus=start||'presets';render(true)
}
Object.assign(commands,{layout:()=>edit(),editHome:()=>edit('dashboard')});
function setup(m){
 const book=state.customization;choose(book,m);appearanceFor(config())
}
return {init,registry,enabled,config,command,route,nav,startup,appearanceFor,more,edit,setup,cards,labIds,visible,widgets,actions,preset,clean,allowed,lists}
})();
const feature=Customize.enabled;



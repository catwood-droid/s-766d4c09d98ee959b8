'use strict';
const Tutorial=(()=>{
const topics={
 max:['Estimated 1RM','An estimate of your heaviest single based on eligible work sets. The model weighs recent, challenging sets more heavily. A tested single is marked separately.'],
 effort:['RPE and RIR','RPE is how difficult a set felt. RIR is how many more repetitions you think you could do. An RPE of 8 is roughly 2 reps in reserve.'],
 volume:['Training volume','Total external load × reps. The workout summary counts warm-ups. Training reports keep them separate.'],
 recovery:['Muscle load','Colors reflect recent direct and secondary work with a time decay. They cannot tell whether you are fully recovered.'],
 standards:['Strength standards','Bench press, squat and deadlift use OpenPowerlifting competition cohorts by age, weight and sex. Other exercises use personal progress.'],
 maintenance:['Maintenance calories','Estimated intake to maintain weight at a given activity level. Daily needs vary. The calculator does not credit exercise calories.'],
 macro:['Macronutrients','Protein and carbohydrate contribute approximately 4 kcal per gram and fat contributes 9. Fiber and label rounding can affect the total.'],
 raw:['Raw or cooked?','Water changes the weight of food. If you weigh dry rice, use the dry entry. If you weigh cooked rice, select the matching cooked method.'],
 recipe:['Weighed servings','Sum all ingredients once. Enter the final cooked weight excluding the pot. A 300 g portion of a 1,200 g batch receives one quarter of the nutrients.']
};
const lessons=[
 ['Welcome to Setbook','Choose your layout, then try a few examples. Your profile is always in the top corner.','Explore navigation'],
 ['Your account stays here','Sign in with the name and password you created. Use Security for a PIN. Usage analytics are optional. Profile lets you change your choice. Clearing browser data, deleting the app or changing devices can lose local records. Save an encrypted backup first.','Show backup steps'],
 ['Make it yours','Choose as many interests as you like. These settings can be changed later in Profile.','Personal setup'],
 ['Log a workout','Start Workout, search for a lift, then enter weight and reps. Stars save favorites. Recent lifts show the previous weight and reps. Tap the star to favorite a lift. Add another exercise or save the session.','Start demo workout'],
 ['Understand strength','An estimated 1RM uses eligible work sets. Compare past performances in Progress. The trophy room shows personal bests and the three competition lifts have strength tiers.','See example trend'],
 ['Use the Muscle Guide','Open Explore. Tap a muscle on the map, select a subdivision and review its exercises. The load map estimates recent work.','Explore chest'],
 ['Log a meal','Set optional targets in Goals. Choose Breakfast → Add food. Search by name or scan a package. Check the serving before logging. The demo never opens your camera.','Try simulated scan'],
 ['Prep for the week','In Recipes add ingredients and the final batch weight, then save. You can also save a regular meal. Plan future portions and generate groceries. Only confirmed portions count as eaten.','Try meal prep'],
 ['Explore progress','Open Progress to review exercise history and changes over time.','Show weekly example'],
 ['You’re all set','Profile → Backup, import & export → Save encrypted backup. Keep the file and your password safe. On another device choose Restore encrypted backup with an unused local username. Devices do not sync automatically.','Review backup steps'],
 ['Share Setbook','Open Profile → Share Setbook. Share the public QR link. For routines use Templates → Share, then review the data before sending.','See sharing options'],
 ['Scan a food barcode','From Add food tap Scan barcode. Choose Start camera and center the bars. You can also upload an image or type digits. Check the label and confirm the quantity.','Try simulated scan'],
 ['Generate a grocery list','In Grocery List choose Generate from plan. Select your dates and remaining servings. Recipes expand into their ingredients. Check items off or edit quantities.','See a sample list'],
 ['Explore Setbook Lab','Search a lift, enter a set or open an existing one. Drag the movement slider to see how the load changes. The path is illustrative.','Try a dumbbell curl'],
 ['Customize Setbook','Use Profile → Customize Setbook to search for features, edit tabs and save a named layout. Use Edit dashboard on Home to rearrange cards.','Try the controls']
];
const interests=['Strength training','Muscle growth','General fitness','Workout tracking','Nutrition tracking','Meal preparation','Training and nutrition'];
let step=0,solo=false,automatic=false,phase=0;
function welcome(){
 $('loginForm').hidden=true;$('hello').hidden=false;
 function start(mode){$('hello').hidden=true;$('loginForm').hidden=false;chooseMode(mode)}
 $('begin').onclick=()=>start('new');$('existing').onclick=()=>start('login');$('recover').onclick=()=>start('restore')
}
function preferences(){
 const p=state.interests||{};
 return detailsSetup()+cols(select('weightPref','Lift units',['lb','kg'],unit())+select('foodPref','Default food units',['Metric','US'],state.nutrition?.imperial?'US':'Metric')+select('experience','Experience',['Prefer not to say','New','Intermediate','Experienced'],p.level)+num('weeklyPref','Days per week',prefs().weekly||3,1,7,1))+
 field('primaryGoal','Training goal',p.goal||'','text','maxlength="100"');
 function detailsSetup(){return '<div class="choices">'+interests.map((s,i)=>check('choice'+i,s,p.selected?.includes(i))).join('')+'</div>'}
}
function saveSettings(){
 const days=number('weeklyPref');if(!Number.isInteger(days)||days<1||days>7){$('error').textContent='Use 1–7 training days.';return false}
 const n=state.nutrition??=Fuel.initial();n.imperial=val('foodPref')==='US';
 state.interests={level:val('experience'),goal:val('primaryGoal'),selected:interests.map((_,i)=>i).filter(i=>$('choice'+i).checked)};
 (state.settings??={}).weekly=days;if(val('weightPref')!==unit())changeUnit(val('weightPref'));return persist()
}
function remember(done=false,skip=false){
 if(automatic){
  state.onboarding={v:1,index:step,completed:done,skipped:skip};
  return persist()
 }
 return true
}
function open(i=0,single=false,auto=false){step=+i;solo=single;automatic=auto;phase=0;if(!single){if(!auto)Usage.track('tutorial_replayed');if(!step)Usage.track('tutorial_started')}paint()}
const relevant=i=>feature(({3:'work',4:'max',5:'guide',6:'nutrition',7:'planner',8:'graphs',11:'scan',12:'groceries',13:'mechanics'})[i]);
const sequence=()=>[0,2,1,3,4,5,6,7,13,9].filter(relevant);
let selection;
function paint(){
 if(!solo&&step===2){
  selection=displayMode();
  modal('How would you like to use Setbook?',Customize.cards(selection)+'<div id="optDiary" '+(selection==='Standard'?'':'hidden')+'>'+check('addDiary','Include nutrition tracking',false)+'</div>'+note('You can change your experience anytime in Profile → Customize Setbook.')+flex(act('tourBack','Back')+act('tourNext','Next','primary')+act('tourSkip','Skip tutorial','link')));
  for(const b of $('body').querySelectorAll('[data-preset]'))b.onclick=()=>{selection=b.dataset.preset;$('optDiary').hidden=selection!=='Standard';for(const a of $('body').querySelectorAll('[data-preset]'))a.setAttribute('aria-pressed',a===b)};
  $('modal').scrollTop=0;return
 }
 const [name,desc,action]=lessons[step];
 modal(name,'<div class="tour">'+(solo?'':'<div class="nBetween"><b>Setbook</b><small>Step '+(sequence().indexOf(step)+1)+' of '+sequence().length+'</small></div><progress max="'+sequence().length+'" value="'+(sequence().indexOf(step)+1)+'"></progress>')+note(desc)+
 (step===2?preferences():'<div class="demo" id="sandbox">'+act('demo',action,'soft')+'</div>')+
 flex((step&&!solo?act('tourBack','Back'):'')+(step!==9||solo?act('tourNext',solo?'Finish':'Next','primary'):act('tourDone:log','Start a workout','primary')+(feature('nutrition')?act('tourDone:diary','Log my first meal'):'')+(feature('guide')?act('tourDone:guide','Explore Setbook'):'')+act('tourDone:home','Finish'))+(solo?'':act('tourSkip','Skip tutorial','link')))+'</div>');
 if(solo&&step===2&&!feature('nutrition')){for(const id of ['foodPref','choice4','choice5','choice6'])$(id)?.closest('label').setAttribute('hidden','')}
 $('modal').scrollTop=0
}
function demo(){
 const next=t=>act('demo',t,'soft'),chart=()=>graph([65,78,74,88,98].map((v,i)=>({date:shift(today(),(i-4)*7),v})),'Example estimate · kg');
 const demoRows=[
 [flex(next('Home')+next('Profile')),note('Use the bottom bar on your phone. You can switch tabs without discarding a workout.')],
 [note('Save encrypted backup → Keep the .setbook file safe → Restore with the original password. The PIN stays on this device.')],[],
 [field('tryLift','Search exercises','Bench','search')+'<div id="tryResults">'+next('★ Bench Press')+'</div>',note('Previous · 135 lb × 10')+cols(num('tryW','Weight (lb)',155)+num('tryR','Reps',8))+next('Complete set'),note('Set complete')+next('＋ Add dumbbell row'),note('Bench Press and Dumbbell Row')+next('Save demo workout'),note('Demo finished. No workout was saved.')],
 [chart(),note('A rising estimate can indicate progress. Compare similar sets and techniques.')],
 [next('Chest → Upper chest'),next('Incline Dumbbell Press'),next('Add to workout'),note('Demo draft · Incline Dumbbell Press')],
 [next('Scan sample barcode ▥'),note('Example oats · 150 kcal per 40 g')+num('tryGram','Serving (g)',40)+next('Add to breakfast'),note('Check the diary for remaining calories and macros.')],
 [next('Add rice and chicken'),note('4 servings · 1,200 g finished weight')+next('Save recipe & plan 300 g'),note('Lunch planned · 0 consumed')+next('Generate groceries'),note('Rice, chicken')+next('Mark as eaten'),note('Lunch consumed · 1 serving')],
 [chart(),stats({'Sessions':3,'Work sets':15})],
 [note('Restore requires the password. Neither your PIN nor Remember me transfers between devices.')],
 [note('App link · No account data. Template code · Exercise targets with optional weights.')],[],
 [check('tryRice','Rice · dry · 200 g',false)+check('tryChicken','Chicken · raw · 450 g',false)]
 ];
 demoRows[13]=[cols(num('tryMass','Dumbbell (kg)',10,1,100)+num('tryCount','Reps',8,1,100,1))+next('Analyze example')];
 demoRows[14]=[check('exampleLayout','Show a training calendar',true)+note('Practice only. Use Profile to save your choices.')];
 demoRows[11]=demoRows[6];const rows=demoRows[step];let html=rows[phase%rows.length];
 if((step===6||step===11)&&$('tryGram'))html=note('Example breakfast · '+fmt(Math.max(0,number('tryGram')||0)*150/40)+' kcal. The sample was not saved.');
 if(step===13&&$('tryMass')){
  const sample=Mechanics.run(db.dumbbell_curl,clamp(number('tryMass')||10,1,100),Math.round(clamp(number('tryCount')||8,1,100)),'kg');
  html=stats({'Peak external moment':fmt(sample.peak.tau)+' N·m','Positive work':fmt(sample.set)+' J'})+note('Reference curl · assumed 34 cm lever')+next('Try again')
 }
 if(step===3&&$('tryW'))html=note('Sample · '+fmt(number('tryW'))+' lb × '+fmt(number('tryR')))+html;
 $('sandbox').innerHTML='<small>Practice only</small>'+html;phase++;
 if($('tryLift'))$('tryLift').oninput=()=>{
  const matches=library.filter(x=>!x.measure&&!x.custom&&x.name.toLowerCase().includes(val('tryLift').toLowerCase())).slice(0,4);
  $('tryResults').innerHTML=matches.map(e=>next('★ '+e.name)).join('')||note('Try bench, curl or row.')
 }
}
function done(t){if(!remember(true))return;if(!solo){Usage.track('tutorial_step_completed',sequence().length);Usage.track('tutorial_complete')}closeDialog();if(t==='diary')Nutrition.open(today(),0);else goTab(t||page)}
function menu(){modal('Help & Tutorials',act('tour','Complete Setbook walkthrough','primary wide')+sections([3,4,5,6,11,7,12,13,14,8,10,1,9].filter(relevant).map(i=>['lesson:'+i,lessons[i][0],i===7?'Recipes, saved meals and planning':'Interactive tutorial']))+flex(act('privacy','Analytics & privacy')+(feature('planner')?act('lesson:7','How to plan meals'):'')+act('lesson:9','Back up and restore'))+Object.keys(topics).map(k=>act('learn:'+k,'ⓘ '+topics[k][0],'link')).join(''))}
Object.assign(commands,{helpMenu:menu,tour:()=>open(),lesson:i=>open(i,true),tutorialSettings:()=>open(2,true),demo,
 tourNext(){if(!solo)Usage.track('tutorial_step_completed',sequence().indexOf(step)+1);if(step===2){
   if(solo){if(!saveSettings())return}
   else{
    if(selection!==displayMode())Customize.setup(selection);
    if(selection==='Standard'&&$('addDiary').checked){
      const c=Customize.config();c.features.nutrition=true;c.mode='Custom';c.dashboard.splice(1,0,'food');c.nav.splice(2,0,'nutrition');c.nav=c.nav.slice(0,5)
    }
    Usage.track('preset_selected',displayMode());persist();
    show('home');
    if(selection==='Custom'){if(automatic){state.onboarding={v:1,index:1};persist()}closeDialog();Customize.edit();const resumeAfter=()=>{if($('modal').open)return;$('modal').removeEventListener('close',resumeAfter);if(session)open(1,false,automatic)};$('modal').addEventListener('close',resumeAfter);return}
   }
  }if(solo)return done();step=sequence()[sequence().indexOf(step)+1]??9;phase=0;if(remember())paint()},
 tourBack(){step=sequence()[sequence().indexOf(step)-1]??0;phase=0;remember();paint()},tourDone:done,tourSkip(){if(remember(false,true)){Usage.track('tutorial_skipped');closeDialog();show(page)}},
 learn(k){if($('modal').open){const root=$('body');$('learnMore')?.remove();root.insertAdjacentHTML('afterbegin','<div class="offer box" id="learnMore">'+note(topics[k][1])+'</div>');$('modal').scrollTop=0}else modal(topics[k][0],note(topics[k][1]))}
});
return {welcome,open,resume(){const p=state.onboarding;if(p?.v===1&&!p.completed&&!p.skipped&&Number.isInteger(p.index)&&p.index>=0&&(p.index<10||p.index===13))open(relevant(p.index)?p.index:9,false,true)}}
})();


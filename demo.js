'use strict';
const Guest=(()=>{
 function start(){
  if(session||busy)return;
  Usage.stop();
  const d=today(),sample=emptyState();
  Customize.init(sample,true);sample.customization.current=Customize.preset('Advanced');
  const lift=(name,w,r)=>({name,sets:[{w,r,warm:false},{w,r:r-1,warm:false}]});
  sample.history=Array.from({length:7},(_,i)=>({date:shift(d,-1-3*i),unit:'lb',title:i%2?'Upper body':'Push & pull',exercises:[lift('Bench Press',175-i*5,8),lift('Dumbbell Curl',35-Math.floor(i/2)*2.5,10)]}));
  sample.labRecent=['dumbbell_curl','deadlift','bench_press'];sample.favorites=['bench_press','dumbbell_curl'];
  const n=sample.nutrition=Fuel.initial();n.goals=[2200,140,250,70,28];
  for(const [i,[name,v]] of [['Oats & yogurt',[420,24,56,11,7]],['Rice bowl',[570,35,70,15,6]],['Lentil soup',[320,20,52,5,11]]].entries()){
   const id='sample'+i;
   n.foods[id]={id,key:id,type:'Custom',name,src:'Demo',base:'portion',ref:1,v:Fuel.names.map((_,j)=>v[j]??null),units:[],cat:'Meals'};
   const entry={id,uid:'row'+i,q:1,u:'portion',cat:i,d};
   if(i===2)n.plan.push(entry);else n.log.push(entry)
  }
  n.stars=['sample0'];session={name:'Avery',demo:true};state=sample;
  $('account').reset();$('gate').hidden=true;$('workspace').hidden=false;$('demoBanner').hidden=false;$('usageBanner').hidden=true;
  document.documentElement.dataset.guest='true';
  Customize.appearanceFor(Customize.config());persist();goTab('home')
 }
 function exit(mode=''){
  if(!session?.demo)return;
  location.hash=mode;location.reload()
 }
 function init(){
  $('trySetbook').onclick=start;$('demoExit').onclick=()=>exit();$('demoNew').onclick=()=>exit('join');$('demoRestart').onclick=()=>exit('sample');
  document.addEventListener('click',e=>{
   if(!session?.demo)return;
   if(e.target.closest('#security,#help,#transfer,[data-do="security"],[data-do="export"]')){
    e.preventDefault();e.stopImmediatePropagation();toast('Account security and backups are available after you create an account.')
   }
  },true)
 }
 return {init,start,exit}
})();

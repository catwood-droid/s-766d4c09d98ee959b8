'use strict';
const levels=['Base','Bronze','Silver','Gold','Platinum','Diamond'];
const toLb=u=>u==='kg'?1/0.45359237:1;
const dayNumber=d=>Date.parse(d+'T00:00:00Z')/86400000;
function validDate(d){
  return typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(dayNumber(d)) && new Date(dayNumber(d)*86400000).toISOString().startsWith(d);
}
const key=name=>name.trim().replace(/\s+/g,' ').toLowerCase();
const standard=name=>Library.find(name);
const validSet=s=>s && Number.isFinite(s.w) && (!s.rig||Resistance.valid(s.rig)) && (s.mode===undefined||Object.hasOwn(modes,s.mode)) &&
  (unladen(s.mode)?s.w===0:s.mode==='assist'?s.w>=0:s.w>0) && (s.mode!=='band'||typeof s.band==='string'&&s.band.trim().length>0&&s.band.length<=60) && s.w<=100000 &&
  Number.isInteger(s.r) && s.r>=1 && s.r<=10000 && typeof s.warm==='boolean';
function setMax(s){
  if(!validSet(s)||s.rig&&!['total','hand'].includes(s.rig.log)||s.mode||s.warm||s.r>12)return null;
  if(s.r===1)return s.w;
  return s.w*((1+s.r/30)+36/(37-s.r))/2;
}
function totals(exercises){
  const t={sets:0,reps:0,volume:0};
  for(const e of exercises)for(const s of e.sets)if(validSet(s)&&!s.warm){
    t.sets++;if(!hasReps(s.mode))continue;t.reps+=s.r;if(s.mode!=='assist'&&s.rig?.log!=='force')t.volume+=s.w*s.r;
  }
  return t;
}
// Each date contributes one combined observation per lift. Keep the calculation
// stable when a training day was split across multiple saved workouts.
function estimate(history,name,date,unit,station=''){
  const days=new Map();
  for(const h of history){
    const age=dayNumber(date)-dayNumber(h.date);
    if(age<0||age>89)continue;
    for(const ex of h.exercises)if(key(ex.name)===key(name))for(const s of ex.sets){
      if((s.rig?Resistance.station(s.rig):'')!==station)continue;
      const max=setMax(s);
      if(!max)continue;
      if(!days.has(age))days.set(age,[]);
      days.get(age).push({m:max*toLb(h.unit)/toLb(unit),r:s.r});
    }
  }
  let sum=0,den=0,floor=0,count=0;
  for(const [age,sets] of days){
    const peak=sets.reduce((a,s)=>Math.max(a,s.m),0);
    let numerator=0,weights=0;
    for(const {m,r} of sets){
      const w=(m/peak)**6/(1+(r-1)/6);
      numerator+=m*w;weights+=w;count++;
      if(age===0)floor=Math.max(floor,m/(r===1?1:((1+r/30)+36/(37-r))/2));
    }
    const importance=2**(-age/21);
    sum+=importance*numerator/weights;den+=importance;
  }
  return {max:den?Math.max(floor,sum/den):null,count,days:days.size};
}
function rate(name,max,profile,unit){
  const lift=standard(name)?.lift;
  if(lift==null||!profile||!max)return null;
  const boundaries=[15,19,24,35,40,50,60,70,91];
  const age=boundaries.findIndex(n=>n>profile.age)-1;
  const kg=Math.floor((profile.lb*0.45359237+0.000001)/10);
  const data=kg>=3&&kg<25&&age>=0?cohorts[1000*profile.group+age*100+kg]:null;
  if(!data)return {outside:true};
  const targets=data.slice(1+5*lift,6+5*lift).map(n=>n*toLb('kg')/toLb(unit));
  const rank=targets.filter(n=>max+1e-6>=n).length;
  const group=boundaries[age]+'–'+(boundaries[age+1]-1)+' yrs · '+kg*10+' to <'+(kg+1)*10+' kg';
  return {targets,rank,label:levels[rank],group,n:data[0]};
}
function validWorkout(h){
  return h && validDate(h.date) && ['lb','kg'].includes(h.unit) &&
    Array.isArray(h.exercises) && h.exercises.length>0 && h.exercises.every(e=>
      e && typeof e.name==='string' && e.name.trim().length && e.name.length<=80 &&
      Array.isArray(e.sets) && e.sets.length && e.sets.every(s=>validSet(s)&&(!s.rig||Resistance.matches(s,h.unit))));
}
function validProfile(p){
  return p===null||!!p&&Number.isInteger(p.age)&&p.age>=15&&p.age<=90&&
    [0,1].includes(p.group)&&Number.isFinite(p.lb)&&p.lb>0&&p.lb<3000;
}



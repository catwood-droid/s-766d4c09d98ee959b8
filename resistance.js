'use strict';
// Mass inputs in the snapshot unit. Forces in N internally, distances in m.
const Resistance=(()=>{
 const kinds={sled:'Direct sled · leg press / hack squat',smith:'Smith · direct plate loading',bar:'Barbell · straight, EZ, trap or specialty',dumbbell:'Adjustable dumbbells',plate:'Plate machine · unknown mechanism',arms:'Independent plate arms',lever:'Lever / pendulum / landmine',cable:'Cable / adjustable pulley',stack:'Selectorized machine',assist:'Assisted bodyweight',added:'Weighted bodyweight'};
 const labels={plates:'Added plates',total:'Loaded mass',side:'Per side',left:'Left arm',right:'Right arm',setting:'Machine setting',force:'Ideal resistance',hand:'Per hand',pair:'Both hands',assist:'Assistance',added:'Added weight'};
 const g=9.80665,kg=u=>u==='kg'?1:.45359237,gravity=u=>kg(u)*g,fu=u=>u==='lb'?'lbf':'kgf';
 const sizes=u=>u==='kg'?[20,25,15,10,5,2.5,1.25,.5,.25]:[45,35,25,10,5,2.5,1.25,55,100];
 const hasPlates=k=>['sled','smith','bar','plate','arms','lever'].includes(k);
 function guess(e){
  if(e?.measure==='assist')return 'assist';
  if(e?.measure==='added')return 'added';
  const t=e?.tools||[],n=e?.name||'';
  if(/leg press|hack squat/i.test(n))return 'sled';
  if(/smith/i.test(n)||t.includes('Smith machine'))return 'smith';
  if(/landmine|pendulum/i.test(n))return 'lever';
  if(/cable/i.test(n)||t.includes('Cable'))return 'cable';
  if(/dumbbell/i.test(n)||t.includes('Dumbbell'))return 'dumbbell';
  return t.includes('Machine')?'plate':'bar'
 }
 const fresh=(kind,u)=>({v:1,kind,u,sym:true,base:'unknown',plates:sizes(u).map(x=>[x,0,0]),log:hasPlates(kind)?'plates':kind==='dumbbell'?'hand':['added','assist'].includes(kind)?kind:'setting'});
 const number=(x,max=100000)=>Number.isFinite(x)&&x>=0&&x<=max;
 function valid(p){
  return !!p&&p.v===1&&Object.hasOwn(kinds,p.kind)&&['lb','kg'].includes(p.u)&&typeof p.sym==='boolean'&&['unknown','mass','start'].includes(p.base)&&Object.hasOwn(labels,p.log)&&
  ['id','gym','name','make','model','seat','back','stop','notes','exercise','settings','revision'].every(k=>p[k]==null||typeof p[k]==='string'&&p[k].length<=600)&&
  ['empty','angle','setting','ratio','radius','perp','theta','travel','seconds','verified'].every(k=>p[k]==null||number(p[k],({angle:90,ratio:100,radius:1000,perp:1000,theta:180,travel:500,seconds:600})[k]))&&
  ['compensated','single','archived'].every(k=>p[k]==null||typeof p[k]==='boolean')&&Array.isArray(p.plates)&&p.plates.length>0&&p.plates.length<=40&&p.plates.every(a=>Array.isArray(a)&&a.length===3&&number(a[0],10000)&&a[0]>0&&a.slice(1).every(n=>Number.isInteger(n)&&number(n,100))&&(!p.sym||a[1]===a[2]))
 }
 const validStore=b=>b==null||b.v===1&&Array.isArray(b.list)&&b.list.every(valid)&&Array.isArray(b.last)&&b.last.every(x=>x&&['gym','exercise','id'].every(k=>typeof x[k]==='string'));
 function calc(p,reps=1){
  if(!valid(p))throw Error('Check the plate counts, angle and equipment settings.');
  const {kind:k,base,empty,angle,setting,ratio,u}=p,G=gravity(u),sin=a=>Math.sin(a*Math.PI/180);
  const side=i=>p.plates.reduce((v,a)=>v+a[0]*a[i],0),left=side(1),right=side(2),plates=left+right,even=Math.abs(left-right)<1e-8;
  const total=hasPlates(k)&&base==='mass'&&empty!=null?plates+empty:null;
  let force=null,normal=null,weight=total==null?null:total*G,torque=null,height=null,work=null,meters=null;
  const logs={};
  if(hasPlates(k)){
   logs.plates=plates;
   if(total!=null)logs.total=total;
   if(even)logs.side=left;
   if(k==='arms'){logs.left=left;logs.right=right}
   if(k==='bar')force=weight;
   if(['sled','smith'].includes(k)&&angle!=null){
    if(weight!=null){force=weight*sin(angle);normal=weight*Math.cos(angle*Math.PI/180)}
    else if(base==='start'&&empty!=null)force=(empty+plates*sin(angle))*G;
    if(p.travel>0){
     meters=p.travel*(u==='lb'?.0254:.01);height=meters*sin(angle);
     if(force!=null)work=force*meters
    }
   }
   if(k==='lever'&&p.radius>0&&p.theta!=null){
    torque=p.radius/100*plates*G*sin(p.theta);
    if(p.perp>0)force=torque/(p.perp/100)
   }
  }else if(k==='dumbbell'){
   logs.hand=setting;if(!p.single&&setting!=null)logs.pair=setting*2;
   if(setting!=null)force=setting*G
  }else if(k==='assist'||k==='added')logs[k]=setting;
  else{
   logs.setting=setting;
   if(k==='cable'&&setting!=null&&(p.compensated||ratio>0))force=setting*G/(p.compensated?1:ratio);
   if(k==='stack'&&p.verified>0)force=p.verified*G
  }
  if(force!=null&&k!=='dumbbell'&&k!=='bar')logs.force=force/G;
  const value=logs[p.log],usable=number(value)&&(value>0||k==='assist');
  return {left,right,plates,total,even,force,normal,weight,meters,height,work,torque,set:work!=null&&Number.isInteger(reps)&&reps>0?work*reps:null,power:work!=null&&p.seconds>0?work/p.seconds:null,logs,value:usable?+value.toFixed(6):null}
 }
 // Stable identity ignores plate counts and display units, but includes load definition and geometry.
 function station(p){
  const fields=['id','revision','gym','kind','log','base','empty','angle','ratio','compensated','radius','perp','theta','single','seat','back','stop','settings'];
  const key=fields.map(k=>p[k]??null);
  if(p.empty!=null)key.push(p.u);
  return 'rig/'+JSON.stringify(key)
 }
 function title(p){return [p.gym,p.name||kinds[p.kind].split(' · ')[0],labels[p.log],p.angle!=null?p.angle+'°':'',p.compensated?'Adjusted':p.ratio?p.ratio+':1':'',p.empty!=null&&p.base!=='unknown'?p.empty+' '+(p.base==='mass'?p.u:fu(p.u)):''].filter(Boolean).join(' · ')}
 const loadUnit=(s,u)=>s.rig?.log==='force'?fu(u):u;
 function groups(ex){
  if(!ex.sets.some(s=>s.rig))return [ex];
  const out=new Map();
  for(const s of ex.sets){
   const k=s.rig?station(s.rig):ex.device||'';
   if(!out.has(k))out.set(k,{...ex,sets:[],device:k,deviceLabel:s.rig?title(s.rig):k});
   out.get(k).sets.push(s)
  }
  return [...out.values()]
 }
 function matches(s,u){
  if(!s.rig)return true;
  if(!valid(s.rig))return false;
  const n=calc(s.rig).value;
  return n!=null&&Number.isFinite(s.w)&&Math.abs(n*kg(s.rig.u)/kg(u)-s.w)<.00001
 }
 return {kinds,labels,g,kg,gravity,fu,hasPlates,guess,fresh,valid,validStore,calc,station,title,loadUnit,groups,matches}
})();


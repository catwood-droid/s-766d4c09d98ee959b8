'use strict';
const {items:library,find:lookup,muscles:mus,groups:areas,byId:db,normalize:norm}=Library;
const all=o=>Object.values(o),uniq=a=>[...new Set(a)],sum=a=>a.reduce((s,x)=>s+x,0),mean=a=>a.length?sum(a)/a.length:null,clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const best=a=>a.length?Math.max(...a):null,sd=a=>{const m=mean(a);return a.length?Math.sqrt(mean(a.map(v=>(v-m)**2))):null};
const convert=(n,from,to)=>n==null?null:+(n*toLb(from)/toLb(to)).toFixed(6);
const shift=(d,n)=>new Date((dayNumber(d)+n)*86400000).toISOString().slice(0,10);
const dow=d=>new Date(d+'T12:00:00Z').getUTCDay(),week=(d,start=1)=>shift(d,-((dow(d)-start+7)%7));
const prefs=()=>state.settings||{},gym=()=>typeof feature!=='undefined'&&!feature('gym')?null:state.gyms?.find(g=>g.id===state.activeGym);
const machine=e=>e?.tools.some(t=>['Cable','Smith machine','Machine'].includes(t));
const apparatus=e=>machine(e)?gym()?.name||'':'';
const eq=(a,b)=>key(a)===key(b)||!!lookup(a)&&lookup(a)===lookup(b);
const first=(a,b)=>b.date.localeCompare(a.date);
const rpe=s=>s.rpe??(s.rir==null?null:Math.max(1,10-s.rir));
const work=e=>e.sets.filter(s=>validSet(s)&&!s.warm);
const unit=()=>state.draft.unit;
function sessions(name,device=null,history=state.history,u=unit()){
 const out=[];
 history.forEach((h,i)=>{for(const item of h.exercises)for(const ex of (item.sets.some(s=>s.rig)?Resistance.groups(item):[item])){
   if(!eq(ex.name,name)||device!=null&&(ex.device||'')!==device)continue;
   const sets=work(ex).map(s=>({...s,w:convert(s.w,h.unit,u)}));
   if(sets.length)out.push({date:h.date,i,ex,sets})
 }});
 return out.sort(first)
}
function usage(data,day){
 const events=new Map();
 for(const h of data)for(const ex of h.exercises){
   const s=work(ex).at(-1)||ex.sets.filter(validSet).at(-1);if(!s)continue;
   const name=lookup(ex.name)?.name||ex.name,k=key(name);
   let item=events.get(k)||{name,count:0,score:0};
   item.score+=2**(-Math.max(0,dayNumber(day)-dayNumber(h.date))/28);item.count++;
   if(!item.date||item.date<h.date)Object.assign(item,{date:h.date,s,u:h.unit,device:ex.device||''});
   events.set(k,item)
 }
 return [...events.values()].sort(first)
}
function typo(a,b){
 if(a.length<4||Math.abs(a.length-b.length)>1)return false;
 if(a.length<b.length)return typo(b,a);
 let i=0;while(i<b.length&&a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i+Number(a.length===b.length))||a.length===b.length&&a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
}
function searchScore(e,q){
 const n=norm(q),one=n.replaceAll(' ',''),names=e.tokens||[norm(e.name).replaceAll(' ','')];
 if(!n)return 1;if(names[0]===one)return 100;
 if(names.includes(one))return 95;
 if(names.some(x=>x.startsWith(one)))return 86;
 if(names.some(x=>x.includes(one)))return 80;
 const terms=n.split(' ').map(t=>t==='db'?'dumbbell':t==='bb'?'barbell':t);
 const words=norm([e.name,...(e.aliases||[])].join(' ')).split(' ');
 if(terms.every(t=>words.some(w=>w.startsWith(t))))return 73;
 if(Library.match(e.search||norm(e.name),q))return 60;
 if(terms.every(t=>words.some(w=>w.startsWith(t)||typo(t,w)))||names.some(x=>typo(one,x)))return 35;
 return 0
}
function available(e,g=gym()){return !g||e.tools.every(t=>g.tools.includes(t)||['Bodyweight','No equipment'].includes(t))}
function substitutes(e){
 return library.filter(x=>x!==e&&x.primary.some(k=>e.primary.includes(k))).map(x=>{
 const terms=[[available(x)&&!!gym(),26,'gym match'],[x.primary[0]===e.primary[0],8,'same emphasis'],[x.pattern===e.pattern,5,'same pattern'],[x.action===e.action,3,'same joint action'],[x.tools[0]===e.tools[0],2,'same equipment'],[x.kind===e.kind,2,x.kind],[x.side===e.side,1,x.side],[state.favorites?.includes(x.id),3,'favorite'],[x.secondary.some(k=>e.secondary.includes(k)),1,'similar support']];
 return {x,score:sum(terms.filter(t=>t[0]).map(t=>t[1])),why:terms.filter(t=>t[0]).slice(0,3).map(t=>t[2]).join(' · ')}
 }).sort((a,b)=>b.score-a.score)
}
function regression(p){
 if(p.length<2)return null;
 const x=mean(p.map(a=>a[0])),y=mean(p.map(a=>a[1])),xx=sum(p.map(a=>(a[0]-x)**2));
 if(xx===0)return null;
 const slope=sum(p.map(a=>(a[0]-x)*(a[1]-y)))/xx,intercept=y-slope*x;
 const ss=sum(p.map(a=>(a[1]-y)**2)),err=sum(p.map(a=>(a[1]-intercept-slope*a[0])**2));
 return {slope,intercept,r2:ss?clamp(1-err/ss,0,1):0,se:p.length>2?Math.sqrt(err/((p.length-2)*xx)):null}
}
function trend(points,target,asof){
 const p=points.filter(x=>Number.isFinite(x.v)).map(x=>[dayNumber(x.date),x.v]).sort((a,b)=>a[0]-b[0]);
 const fit=regression(p),latest=p.at(-1);if(!fit)return {};
 const span=latest[0]-p[0][0],diff=target-latest[1],slow=fit.slope-2.6*fit.se;
 const forecast=uniq(p.map(a=>a[0])).length>=8&&span>=28&&asof-latest[0]<=14&&fit.r2>=.6&&slow>0&&diff>0&&diff/slow<=Math.min(span,90)?[Math.ceil(diff/(fit.slope+2.6*fit.se)),Math.ceil(diff/slow)]:null;
 return {...fit,forecast,span}
}
function plates(bar,collars,stock){
 if(![bar,collars].every(v=>Number.isFinite(v)&&v>=0&&v<=2000)||stock.length>20)throw Error('Check the bar, collars and plate counts.');
 let pool=new Map([[0,[]]]);
 for(const [w,n] of stock.slice().sort((a,b)=>b[0]-a[0])){
   if(!(w>0&&w<=500&&Number.isInteger(n)&&n>=0&&n<=100))throw Error('Use positive plates and counts from 0 to 100.');
   const before=[...pool];
   for(const [base,row] of before)for(let i=1;i<=Math.floor(n/2);i++){
     const k=base+Math.round(w*10000)*i;
     if(pool.size>30000)throw Error('Use fewer fractional combinations.');
     if(!pool.has(k)||pool.get(k).length>row.length+i)pool.set(k,[...row,...Array(i).fill(w)])
   }
 }
 return [...pool].sort((a,b)=>a[0]-b[0]).map(([v,row])=>({total:+(bar+collars+v/5000).toFixed(5),row}))
}
const stockText=u=>u==='kg'?'25×4,20×4,15×2,10×2,5×2,2.5×2,1.25×2':'45×8,35×2,25×2,10×4,5×2,2.5×2';
function stock(s){return s.split(',').map(t=>{const pair=t.trim().split(/[x×*]/i);if(pair.length!==2||!pair.every(x=>/^\d+(\.\d{1,4})?$/.test(x.trim())))throw Error('Use weight × total count, separated by commas.');return pair.map(Number)})}
function neighbors(pool,n){return [pool.filter(p=>p.total<=n+1e-6).at(-1),pool.find(p=>p.total>=n-1e-6)]}
function planNext(e,sessions,rule,g,u,day){
 if(!sessions.length||!e.capabilities.progressiveOverload||rule.method==='Off')return;
 const last=sessions[0],sets=last.sets,rep=Math.min(...sets.map(s=>s.r)),m=e.measure,assisted=m==='assist',timelike=timed(m)||lengthMode(m);
 const w=sets.at(-1).w;
 const gap=dayNumber(day)-dayNumber(last.date),efforts=sets.map(rpe).filter(Number.isFinite);
 const increment=convert(e.db?g?.dbStep:machine(e)?g?.machineStep:g?.step,g?.unit,u)||rule.increment;
 const hard=efforts.some(x=>x>10-rule.rir),ready=sets.length>=rule.sets&&rep>=rule.high;
 let load=w,r=rep,reason='Repeat your last target to establish a consistent baseline.';
 if(gap>28||hard||!available(e,g)||sets.some(s=>s.w!==w||s.mode!==sets[0].mode||s.band!==sets[0].band)||sets[0].mode!==(m||undefined)){
 reason=gap>28?'More than four weeks away. Review your previous set before choosing a starting load.':hard?'Reported effort exceeded your target. Repeat or reduce the load.':'Setup or loads vary. Check available equipment and the last set before progressing.';
 r=sets.at(-1).r
 }else if(timelike||unladen(m)||rule.method==='Repetitions'){
 r+=timelike?rule.timeStep:1;reason=timelike?'Add a small amount to the shortest completed effort.':'Try one more rep with the same setup.'
 }else if(rule.method==='Effort'&&!efforts.length){reason='Log effort before using effort progression.'}
 else if(ready||rule.method==='Linear'||rule.method==='Percentage'||rule.method==='Effort'&&mean(efforts)<10-rule.rir||rule.method==='Custom'&&rep>=rule.low&&sets.length>=rule.sets){
 const change=rule.method==='Percentage'?Math.max(1,Math.round(w*rule.percent/100/increment))*increment:increment;
 load=Math.max(0,w+(assisted?-change:change));r=ready?rule.low:rep;
 reason=(ready?'All required sets reached your upper target. ':rule.method+' rule met. ')+(assisted?'Reduce assistance.':'Try the next load.');
 if(e.db&&g?.dbMax&&load>convert(g.dbMax,g.unit,u)){load=w;r=rep;reason='At your gym’s dumbbell limit. Hold the load.'}
 if(e.tools[0]==='Barbell'&&g){const p=plates(g.bar,g.collars,stock(g.stock)).find(a=>a.total>=convert(load,u,g.unit)-1e-5);load=p?convert(p.total,g.unit,u):w;if(!p)reason='No larger balanced combination available.'}
 }else if(rule.method!=='Effort'){
 r=Math.min(rule.high,rep+1);reason=sets.length<rule.sets?'Build toward the planned set count.':'Keep the load and bring up the lowest rep count.'
 }
 return {w:load,r:Math.min(10000,r),reason,band:sets.at(-1).band||'',mode:m||undefined}
}
function exposures(history,start,end,u,options={}){
 const table={},global={sets:0,warm:0,volume:0,reps:0,days:new Set(),effort:[]};
 const row=k=>table[k]??={sets:0,warm:0,volume:0,reps:0,days:new Set(),indirect:0,load:0,effort:[],events:[]};
 for(const h of history){
   if(h.date>end)continue;
   const age=dayNumber(end)-dayNumber(h.date),inside=h.date>=start;
   for(const ex of h.exercises){
     const e=lookup(ex.name),p=e?.primary||[],s=e?.secondary||[];
     const primary=uniq([...p,...p.map(k=>mus[k].parent)]),other=uniq([...s,...s.map(k=>mus[k].parent)]).filter(k=>!primary.includes(k));
     for(const set of ex.sets){
       if(!validSet(set))continue;
       const effort=rpe(set),fraction=setMax(set)?set.w/setMax(set):.8;
       const intensity=clamp((effort??8)/8,.6,1.25)*clamp(fraction/.8,.75,1.25)*(e?.kind==='Compound'?1.1:1);
       const decay=2**(-age/(options.half||2));
       const update=(r,indirect)=>{
         if(!set.warm){
           r.load+=intensity*decay*(indirect?(options.indirect??.4):1);
           if(r!==global)r.events.push({date:h.date,name:ex.name,effort,indirect})
         }
         if(!inside)return;
         if(set.warm){if(!indirect)r.warm++;return}
         r.days.add(h.date);
         if(effort!=null)r.effort.push(effort);
         if(indirect){r.indirect++;return}
         r.sets++;if(hasReps(set.mode)){r.reps+=set.r;if(set.mode!=='assist'&&set.rig?.log!=='force')r.volume+=convert(set.w,h.unit,u)*set.r}
       };
       update(global,false);
       for(const k of primary)update(row(k),false);
       for(const k of other)update(row(k),true)
     }
   }
 }
 return {table,global}
}
function records(history,u,profile){
 const records=new Map(),events=[];
 function add(label,v,ex,h,i,lower=false,tag=''){
  if(v==null||!Number.isFinite(v)||(!lower&&v<=0))return;
  const name=lookup(ex?.name)?.name||ex?.name||'Full workout';
  const id=JSON.stringify([name,ex?.device||'',label,tag]),old=records.get(id)?.v;
  if(old!=null&&(lower?v>=old:v<=old))return;
  const item={name,v,old,label,tag,i,date:h.date,device:ex?.deviceLabel||ex?.device||''};records.set(id,item);events.push(item)
 }
 history.map((h,i)=>({h,i})).sort((a,b)=>a.h.date.localeCompare(b.h.date)||b.i-a.i).forEach(({h,i})=>{
   let total=0;
   for(const raw of h.exercises)for(const ex of (raw.sets.some(s=>s.rig)?Resistance.groups(raw):[raw])){
    let volume=0;
    for(const s of work(ex)){
      const w=convert(s.w,h.unit,u),q=s.r,tag=s.side||'',record=(l,n,low=false)=>add(l,n,ex,h,i,low,tag);
      if(s.rig?.log==='force'){record('Resistance · '+Resistance.fu(u),w);record('Resistance at '+q+' reps · '+Resistance.fu(u),w);continue}
      if(s.mode==='assist')record('Assistance · '+q+' reps · '+u,w,true);
      else if(w){
        record('Load · '+u,w);
        if(hasReps(s.mode)){
         record('Load at '+q+' reps · '+u,w);record('Set volume · '+u,w*q);volume+=w*q;
         if(setMax(s)){record('Best set estimate · '+u,convert(setMax(s),h.unit,u));if(profile)record('Load / current bodyweight',w*toLb(u)/profile.lb)}
        }
      }
      if(hasReps(s.mode))record('Reps'+(s.band?' · '+s.band:w?' · '+(s.mode==='assist'?'assisted ':'')+w+' '+u:''),q);
      else record((timed(s.mode)?'Seconds':'Meters')+(w?' · '+w+' '+u:''),q)
    }
    add('Exercise volume · '+u,volume,ex,h,i);total+=volume
   }
   if(!h.exercises.some(ex=>ex.sets.some(s=>s.rig)))add('Workout volume · '+u,total,null,h,i)
 });
 return {top:[...records.values()],events}
}
function dots(totalKg,bw,female){
 if(!(totalKg>0&&bw>0))return null;
 const x=clamp(bw,40,female?150:210);
 const co=female?[-.0000010706,.0005158568,-.1126655495,13.6175032,-57.96288]:[-.000001093,.0007391293,-.1918759221,24.0900756,-307.75076];
 return 500*totalKg/co.reduce((v,c)=>v*x+c,0)
}
const Physics={
 force:(v,u)=>v*({N:1,lbf:4.4482216152605,kg:9.80665,lb:4.4482216152605})[u],
 length:(v,u)=>v*({in:.0254,m:1,cm:.01,ft:.3048})[u],
 torque:(f,r,a)=>f*r*Math.sin(a*Math.PI/180),
 work:(f,d,a)=>f*d*Math.cos(a*Math.PI/180),
 power:(j,t)=>t>0?j/t:null,
 pulley:(f,d,k)=>k>0?{force:f/k,travel:d*k}:null,
 models(w,r){
  if(!Number.isFinite(w)||w<=0||w>100000||!Number.isInteger(r)||r<2||r>10)return null;
  return {Epley:w*(1+r/30),Brzycki:w*36/(37-r),Lombardi:w*r**.1,"O’Conner":w*(1+.025*r),Mayhew:100*w/(52.2+41.9*Math.exp(-.055*r)),Wathan:100*w/(48.8+53.8*Math.exp(-.075*r)),Setbook:setMax({w,r,warm:false})}
 },
 errors(pairs){
   if(!pairs.length)return null;
   const d=pairs.map(([p,y])=>p-y);
   return {MAE:mean(d.map(Math.abs)),RMSE:Math.sqrt(mean(d.map(x=>x*x))),bias:mean(d),MAPE:100*mean(d.map((x,i)=>Math.abs(x)/pairs[i][1]))}
 }
};


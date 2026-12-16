'use strict';
const gearOptions=()=>uniq(library.flatMap(e=>e.tools)).sort();
function editGym(id){
 const g=state.gyms?.find(x=>x.id===id)||{unit:unit()},lb=g.unit==='lb',bars={Barbell:lb?45:20,'Light bar':lb?35:15,'EZ-bar':lb?20:10,'Trap bar':lb?55:25,'Smith machine':lb?15:7};
 formBox('Gym profile',field('gymName','Gym name',g.name,'text','maxlength="40" required')+note('Use '+g.unit+' for this profile. Set bar weights to match your actual equipment.')+cols(Object.keys(bars).map((k,i)=>num('bar'+i,k,g.bars?.[i]??bars[k])).join('')+num('collars','Collars combined',g.collars??0)+num('gymStep','Load increment',g.step??(lb?5:2.5),.0001)+num('dbStep','Dumbbell step',g.dbStep??(lb?5:2),.0001)+num('dbMax','Dumbbell limit',g.dbMax??(lb?100:45),.0001)+num('machineStep','Machine step',g.machineStep??5,.0001))+field('inventory','Plates · size × total count',g.stock||stockText(g.unit))+field('bandNames','Bands, separated by commas',g.bands||'Light, Medium, Heavy')+num('pulleyRatio','Cable ratio · 2 for 2:1',g.pulley||1,.1,50)+field('machineNotes','Cable stations & machine notes',g.notes,'text','maxlength="300"')+'<details><summary>Available equipment</summary>'+cols(gearOptions().map((t,i)=>check('tool'+i,t,!g.tools||g.tools.includes(t))).join(''))+'</details>',()=>{
 const name=val('gymName');if(!name||(state.gyms||[]).some(x=>x.id!==id&&key(x.name)===key(name)))throw Error('Use a unique gym name.');
 const a={name,id:g.id||idNew(),unit:g.unit,bars:Object.keys(bars).map((_,i)=>number('bar'+i)),bar:number('bar0'),collars:number('collars'),step:number('gymStep'),dbStep:number('dbStep'),dbMax:number('dbMax'),machineStep:number('machineStep'),stock:val('inventory'),bands:val('bandNames'),pulley:number('pulleyRatio'),notes:val('machineNotes'),tools:gearOptions().filter((t,i)=>$('tool'+i).checked)};
 plates(a.bar,a.collars,stock(a.stock));
 if(g.id)Object.assign(g,a);else(state.gyms??=[]).push(a);
 state.activeGym=a.id;commitView()
 })
}
commands.editGym=editGym;
commands.gym=()=>{
 modal('Gyms & equipment',note('New machine and cable entries use the active gym as their identifier. Edit Set options to distinguish machines. Changing gyms keeps existing entries attached to their previous equipment.')+act('useGym:','All equipment','wide')+(state.gyms||[]).map(g=>flex(act('useGym:'+g.id,g.name,state.activeGym===g.id?'primary':'')+act('editGym:'+g.id,'Edit'))+note(g.notes)).join('')+act('editGym','＋ Add gym','wide soft'))
};
commands.useGym=id=>{state.activeGym=id;commitView()};
function loader(i,warm){
 const ex=state.draft.exercises[i],e=lookup(ex?.name),g=gym(),u=g?.unit||unit(),lb=u==='lb',values=g?.bars||[lb?45:20,lb?35:15,lb?20:10,lb?55:25,lb?15:7],labels=['Barbell','Light bar','EZ-bar','Trap bar','Smith machine','Custom'],k=Math.max(0,labels.indexOf(e?.tools[0])),prev=ex?sessions(ex.name,ex.device||'')[0]?.sets.at(-1)?.w:null;
 const target=convert(ex?.sets.find(s=>!s.warm&&s.w)?.w||ex?.plan?.[0]?.w||prev,unit(),u);
 const free=warm&&!['Barbell','Smith machine','EZ-bar','Trap bar'].includes(e?.tools[0]);
 modal(warm?'Warm-up · '+ex.name:'Plate calculator',`<form class="form2" id="loadForm">${cols(num('wanted','Working weight',target||'',.001)+select('wu','Unit',['lb','kg'],u))}${free?num('jump','Available step',e?.db?g?.dbStep||2.5:g?.machineStep||5,.001):select('barType','Bar',labels.map((v,j)=>[j,v]),k)+cols(num('bar','Bar weight',values[k])+num('collar','Collars combined',g?.collars||0))+field('supply','Each plate size × total pieces',g?.stock||stockText(u))}${warm?select('scheme','Ramp',['Minimal','Standard','Extended','Custom'],'Standard')+field('ramp','Percentages · one per set','40, 60, 80'):''}<div id="loadAnswer"></div></form>`);
 let lastUnit=u;
 let tracked=false;
 function update(ev){
  const unitNow=val('wu'),result=$('loadAnswer');result.innerHTML='';
  if(ev?.target.id==='wu'){
   for(const id of ['wanted','bar','collar','jump'])if($(id)&&val(id))$(id).value=convert(number(id),lastUnit,unitNow);
   if(!free)$('supply').value=unitNow===u&&g?g.stock:stockText(unitNow);lastUnit=unitNow
  }
  if(ev?.target.id==='barType'&&+val('barType')<5)$('bar').value=convert(values[+val('barType')],u,unitNow);
  if(ev?.target.id==='scheme')$('ramp').value=({Minimal:'50, 75',Standard:'40, 60, 80',Extended:'20, 40, 60, 80, 90'})[val('scheme')]||val('ramp');
  if(ev?.target.id==='ramp')$('scheme').value='Custom';
  if(!$('loadForm').checkValidity())return;
  try{
   const w=number('wanted'),pool=free?[]:plates(number('bar'),number('collar'),stock(val('supply')));
   if(!warm){
    if(!tracked&&w>0){tracked=true;Usage.track('plate_calculator_used')}
    const rows=uniq(neighbors(pool,w).filter(Boolean));
    result.innerHTML=rows.map((x,j)=>{
     const side=x.row.map(y=>'<i style="height:'+Math.min(70,18+1.3*y)+'px"></i>').join('');
     return box(fmt(x.total)+' '+unitNow+(Math.abs(x.total-w)<1e-5?' · Exact':x.total<w?' · Lower':' · Higher'),'<div class="barbell"><span>'+side+'</span><b></b><span>'+side+'</span></div>'+note('Left and right each · '+(x.row.join(' + ')||'Empty bar'))+(ex?act('platePlan:'+j,'Use as target','soft'):''))
    }).join('');
    commands.platePlan=j=>{ex.plan=[{w:convert(rows[j].total,unitNow,unit())}];ex.target=fmt(rows[j].total)+' '+unitNow;commitView()};
    return
   }
   const pct=val('ramp').split(',').map(Number);
   if(pct.length>10||pct.some((v,j)=>!(v>0&&v<100)||j&&v<=pct[j-1]))throw Error('Use 1–10 increasing percentages below 100.');
   const ramp=uniq(pct.map(v=>{const t=w*v/100;return free?Math.round(t/number('jump'))*number('jump'):neighbors(pool,t).filter(Boolean).sort((a,b)=>Math.abs(t-a.total)-Math.abs(t-b.total))[0]?.total})).filter(v=>v>0&&v<w);
   const sets=ramp.map(v=>({w:convert(v,unitNow,unit()),warm:true,r:Math.max(1,Math.round(11-10*v/w)),...(ex.sets[0].mode?{mode:ex.sets[0].mode}:{})}));
   if(!tracked&&sets.length){tracked=true;Usage.track('warmup_generator_used')}
   result.innerHTML=sets.length?sets.map(s=>note(showSet(s,unit()))).join('')+act('insertWarm','Add warm-ups','primary wide'):note('No lighter steps available. Skip the ramp or change equipment.');
   commands.insertWarm=()=>{ex.sets.unshift(...sets);commitView()}
  }catch(err){result.textContent=err.message}
 }
 $('loadForm').onsubmit=ev=>ev.preventDefault();$('loadForm').oninput=update;update()
}
commands.plates=i=>loader(i,false);commands.warm=i=>loader(i,true);

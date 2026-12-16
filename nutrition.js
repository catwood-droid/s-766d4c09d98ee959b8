'use strict';
const Nutrition=(()=>{
const F=Fuel,db=()=>state.nutrition??=F.initial(),food=x=>F.get(db(),x),total=rows=>F.total(db(),rows);
let day,tab=0,serial=0,editing=null,rangeKey='30',graphKey=0,from,to;
const actions=new Map();
const nutrient=i=>feature(['kcal','protein','carbs','fat','fiber','sugar','sugar'][i]||(i===10?'sodium':'micro'));
const kitchenAllowed=f=>!f.type||feature(f.type==='Meal'?'savedMeals':f.type==='Recipe'?'recipes':'customFood');
const buttons={Price:'prices','Save meal':'savedMeals','New saved meal':'savedMeals','New recipe':'recipes','Custom food':'customFood','Create custom food':'customFood','Scan barcode':'scan','Look up barcode':'scan',Notes:'foodNotes','Copy yesterday':'copyFood','Generate groceries':'groceries',Plan:'planner',Goals:'foodGoals','What fits my macros?':'suggestFood','★ Favorite':'stars','☆ Favorite':'stars','★':'stars','☆':'stars'};
const b=(label,fn,cls='')=>feature(buttons[label])?button(esc(label),fn,cls):'';
function button(body,fn,cls){
 const id=++serial;actions.set(id,fn);
 return '<button type="button" class="'+cls+'" data-food="'+id+'">'+body+'</button>'
}
const onError=e=>{if($('modal').open)$('error').textContent=e.message;else toast(e.message)};
document.addEventListener('click',async ev=>{
 const el=ev.target.closest?.('[data-food]');if(!el||!session)return;
 try{await actions.get(+el.dataset.food)?.()}catch(e){onError(e)}
});
function prune(){
 const live=new Set(Array.from(document.querySelectorAll('[data-food]'),el=>+el.dataset.food));
 for(const id of actions.keys())if(!live.has(id))actions.delete(id)
}
const cash=t=>!feature('prices')?'':t.cost==null?'No price':'$'+t.cost.toFixed(2)+(t.missing?' partial':'');
const label=(t,i)=>t.v[i]==null?'—':(t.v[i]>0&&t.v[i]<0.05?'‹0.05':fmt(t.v[i]))+' '+F.unit(i)+(t.partial[i]?'*':'');
const macros=t=>[0,1,2,3,4].filter(nutrient).map(i=>(i?F.names[i]+' ':'')+label(t,i)).join(' · ');
const txt=(id,title,s='',req=false)=>field(id,title,s,'text','maxlength="140" '+(req?'required':''));
const qty=(id,title,v,req=true)=>num(id,title,v??'',.000001,1000000,'any',req);
const area=(id,title,s='')=>'<label>'+esc(title)+'<textarea id="'+id+'" rows="3" maxlength="2000">'+esc(s)+'</textarea></label>';
const line=(title,sub='',actions='')=>'<div class="nLine"><div><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></div>'+actions+'</div>';
const details=(title,body,open=false)=>'<details '+(open?'open':'')+'><summary>'+esc(title)+'</summary>'+body+'</details>';
const msg='An internet connection is required to search additional foods. You can still use your saved foods or create a custom entry.';
const help=(k)=>act('learn:'+k,'ⓘ','hint');
const getDay=(d=day,plan=false,cat)=>db()[plan?'plan':'log'].filter(x=>x.d===d&&(cat==null||x.cat===cat));
const at=(d,t=tab)=>{day=d;tab=t;goTab('nutrition')};
const more=(n,c,d)=>Number.isFinite(n)&&n>0?fmt(n)+' '+c:d;
const mini=t=>stats(Object.fromEntries([0,1,2,3,4].filter(nutrient).map(i=>[F.names[i],label(t,i)])));
function caution(t){return t.partial.some(Boolean)?note('— unavailable · * partial sum of reported amounts') :''}
function breakdown(t){
 return details('All nutrients',F.names.map((n,i)=>!nutrient(i)?'':line(n,'','<b>'+label(t,i)+'</b>')).join('')+caution(t))
}
function ensure(ok,message='Check your entries.'){if(!ok)throw Error(message)}
function save(fn,after){
 const old=structuredClone(db());
 try{fn();if(!persist())throw Error('Could not save. Check storage and other open tabs.')}
 catch(e){state.nutrition=old;throw e}
 if($('modal').open)closeDialog();show(page);after?.();prune()
}
const confirmRemove=(fn,after)=>ask('Remove this item?','Other days and previously saved servings will stay unchanged.','Remove',()=>{try{save(fn,after)}catch(e){onError(e)}});
function remember(f){
 const n=db(),old=n.foods[f.id];if(!old){n.foods[f.id]=f}
 return f.id
}
const stored=()=>Object.values(db().foods).filter(f=>!f.archived&&!f.old).reverse();
const star=f=>db().stars.includes(f.key);
function toggle(f,after){
 save(()=>{remember(f);const n=db();n.stars=star(f)?n.stars.filter(k=>k!==f.key):[f.key,...n.stars]},after)
}
const portion=(f,u=f.units?.[0]?.[0]||f.base,q=u===f.base&&f.base!=='portion'?100:1)=>({id:f.id,u,q});
function mealNow(){
 const hour=new Date().getHours();return hour<11?0:hour<15?1:hour<17?3:hour<21?2:3
}
function quickFood(scanOnly=false,homePage=false){
 if(homePage)at(today(),0);
 const ctx={cat:mealNow(),quick:true};if(scanOnly)scan(ctx);else pick(ctx)
}
function goalsBar(t,title='Consumed',miniMode=false,logged=true){
 const n=db(),g=feature('foodGoals')&&n.goals[0],v=t.v[0],missing=v==null,keys=(miniMode?[1,2,3]:[1,2,3,4,...n.pins]).filter(nutrient);
 const pct=g&&!missing?Math.round(100*v/g):null;
 const status=missing?(logged?'Calories unavailable':'No food logged yet'):g?fmt(Math.abs(g-v))+' kcal '+(v>g?'over':'left')+(t.partial[0]?' · partial':''):title;
 const dial=`<div class="energyDial"><svg viewBox="0 0 88 88" aria-hidden="true"><circle cx="44" cy="44" r="37" stroke="#e7eaf5"/><circle class="arc" cx="44" cy="44" r="37" pathLength="100" stroke="${pct>100?'#c96722':'#3c50eb'}" stroke-dasharray="${Math.min(100,pct||0)} 100" transform="rotate(-90 44 44)"/></svg>${pct==null?mark('plate'):'<b>'+fmt(pct)+'%</b>'}</div>`;
 const head=`<div class="energyLine">${g&&feature('rings')?dial:'<i class="mealGlyph">'+mark('plate')+'</i>'}<div><small>${miniMode?'Nutrition today':title}</small><strong ${feature("kcal")?"":"hidden"}>${missing?'—':fmt(v)+(t.partial[0]?'*':'')} <em>${g?'/ '+fmt(g):''} kcal</em></strong>${feature("kcal")&&((g&&feature("remaining"))||missing)?'<small>'+status+'</small>':''}</div>${miniMode?b('Diary →',()=>at(today(),0),'link'):b('Goals',goals,'soft')}</div>`;
 return '<div class="energy">'+head+'<div class="nutrientGrid">'+keys.map(i=>{
   const v=t.v[i],g=feature('foodGoals')&&n.goals[i],ratio=g&&v!=null?v/g:null;
   return `<div><small><i></i>${F.names[i]}</small><b>${label(t,i)}</b>${g?'<em> / '+fmt(g)+' '+F.unit(i)+'</em>':''}${ratio==null?'':'<div class="macroLine"><i style="width:'+Math.min(100,ratio*100)+'%"></i></div>'+(miniMode?'':'<small>'+fmt(100*ratio)+'% · '+fmt(Math.abs(g-v))+' '+F.unit(i)+(v>g?' over':' left')+'</small>')}</div>`
 }).join('')+'</div>'+(t.partial[0]||keys.some(i=>t.partial[i])?caution(t):'')+'</div>'
}
function mealButtons(homePage){
 return '<div class="mealBtns">'+button(mark('add')+'Log food',()=>quickFood(false,homePage),'withIcon primary')+(feature('scan')?button(mark('scan')+'Scan barcode',()=>quickFood(true,homePage) ,'withIcon'):'')+'</div>'
}
function home(){

 const rows=state.nutrition?getDay(today()):[],t=total(rows);
 return '<section class="box homeNutrition">'+goalsBar(t,'Consumed',true,rows.length)+mealButtons(true)+'</section>'
}
function render(){
 const options=[true,feature('planner'),feature('recipes')||feature('savedMeals'),feature('groceries'),feature('foodStats')&&F.names.some((_,i)=>nutrient(i))];
 if(!options[tab])tab=0;Usage.screen(['nutrition','planner','recipes','groceries','foodStats'][tab]);
  day??=today();const titles=['Diary','Meal Planner',feature('recipes')?'Recipes':'Meals','Grocery List','Insights'];
 panel('Nutrition','<div class="nTabs">'+titles.map((t,i)=>!options[i]?'':b(t,()=>at(day,i),i===tab?'primary':'')).join('')+'</div><div id="nPage"></div>',b('ⓘ Help',()=>Tutorial.open(6,true),'link'));
 const root=$('nPage');
 root.innerHTML=(tab<2?'<div class="nDate">'+b('‹',()=>at(shift(day,-1)))+field('foodDay','Date',day,'date')+b('›',()=>at(shift(day,1)))+b('Today',()=>at(today()),'link')+'</div>':'')+[diary,planner,kitchen,shopping,insights][tab]();
 if($('foodDay'))$('foodDay').onchange=()=>{if(validDate(val('foodDay')))at(val('foodDay'))};
 if(tab===4)chart();prune();
 const id=['nutrition','planner','recipes',null,'foodStats'][tab];
 if(id&&document.querySelector('nav [data-tab="'+id+'"]')){for(const a of document.querySelectorAll('nav [data-tab]')){a.classList.toggle('active',a.dataset.tab===id);a.setAttribute('aria-current',a.dataset.tab===id?'page':'false')}}
 if(Customize.config().startup==='last'&&id&&state.customization.last!==id){state.customization.last=id;persist()}
}
const mealName=x=>db().cats[x.cat];
function addCat(){
 formBox('Meal categories',txt('newCat','New category','',true),()=>{
  const name=val('newCat');ensure(name&&!db().cats.includes(name),'Use a new category name.');save(()=>db().cats.push(name))
 },'Add category')
}
function diary(){
 const n=db(),rows=getDay(),t=total(rows),plan=feature('planner')?F.pending(n,day,day):[];
 const again=feature('recentFood')?F.recent(n,mealNow()).filter(x=>!food(x).archived&&!food(x).old&&kitchenAllowed(food(x))).slice(0,3):[];
 const repeats=again.length?'<div class="repeats"><small>Repeat a serving · '+esc(n.cats[mealNow()])+'</small>'+again.map(x=>button('<span>'+esc(food(x).name)+'<small>'+fmt(x.q)+' '+esc(x.u)+'</small></span>＋',()=>put(food(x),{},x,mealNow(),day),'nRow')).join('')+'</div>':'';
 return '<div class="layout"><div><section class="box nBalance">'+goalsBar(t,'Consumed',false,rows.length)+mealButtons(false)+repeats+'</section>'+
 (plan.length?box('Still planned',note(macros(total(plan)))+b('Review plan →',()=>at(day,1))):'')+
 n.cats.map((name,cat)=>{
  const a=rows.filter(r=>r.cat===cat),k=day+'-'+cat,info=total(a);
  const body=(a.length?a.map(x=>entry(x)).join('')+(feature('mealTotals')?note(macros(info)+(feature('prices')&&info.cost!=null?' · '+cash(info):'')):''):'')+
   (feature('foodNotes')&&n.notes[k]?note(n.notes[k]):'')+flex(b('Notes',()=>formBox(name,area('nNote','Meal notes',n.notes[k]),()=>save(()=>n.notes[k]=val('nNote'))))+
    (a.length?b('Save meal',()=>build('Meal',null,a))+b('Copy',()=>copyRows(a,false)):'')); 
  return '<section class="box nMeal">'+b('＋ Add food',()=>pick({cat}),'soft addHere')+details(name+(feature('mealTotals')&&feature('kcal')&&a.length?'  ·  '+label(info,0):''),body,!!(a.length||feature('foodNotes')&&n.notes[k]))+'</section>'
 }).join('')+'</div><div>'+
 box(n.done[day]?'Complete diary':rows.length?'Partially logged':'Unlogged day',flex((rows.length?b(n.done[day]?'Reopen day':'Mark day complete',()=>save(()=>n.done[day]=!n.done[day]),'primary'):'')+b('Copy yesterday',()=>copyRows(getDay(shift(day,-1)),false,day))+b('Add category',addCat)+b('Custom food',()=>custom()))+note('Only logged foods count.'+(feature('prices')&&t.cost!=null?' Estimated cost · '+cash(t):'')))+
 box('Nutrient details',breakdown(t)+flex(help('macro')+b('What fits my macros?',suggestions,'link')))+'</div></div>'
}
function entry(x,plan=false){
 const f=food(x),rem=plan?F.remaining(db(),x):1;
 const status=plan?(x.status||(rem<1e-9?'Consumed':rem<1?'Partially consumed':'Planned')):'';
 return '<div class="nItem">'+button('<span>'+esc(f.name)+'<small>'+esc([status,fmt(x.q)+' '+x.u,f.brand,x.link&&feature('planner')?'From plan':''].filter(Boolean).join(' · '))+'</small></span><b>'+(feature('kcal')?label(total([x]),0):'')+' ›</b>',()=>detail(f,{cat:x.cat,plan,edit:x},x),'nRow')+
 (plan&&rem>1e-9?flex(b('Mark as Eaten',()=>detail(f,{cat:x.cat,eat:x},{...x,q:x.q*rem}),'soft')+b('Skip',()=>save(()=>x.status='Skipped'))+b('Replace',()=>pick({plan:true,cat:x.cat,replace:x}))):'')+
 (x.status?b('Restore to plan',()=>save(()=>delete x.status),'link'):'')+'</div>'
}
function copyRows(rows,plan,target=shift(day,1)){
 if(!rows.length)return toast('No entries to copy.');
 const start=rows.map(x=>x.d).sort()[0];
 formBox('Copy '+rows.length+' entries',field('targetDay','Destination',target,'date','required')+note('Adds a copy without removing existing entries.'),()=>{
  const dest=val('targetDay');ensure(validDate(dest));save(()=>{
   for(const x of rows){const d=shift(dest,dayNumber(x.d)-dayNumber(start));db()[plan?'plan':'log'].push({...portion(food(x),x.u,x.q),uid:idNew(),cat:x.cat,d});if(!plan)db().done[d]=false}
   day=dest
  })
 },'Copy')
}
function planner(){
 const n=db(),start=week(day,prefs().start),dates=datesBetween(start,shift(start,6)),weekRows=n.plan.filter(x=>dates.includes(x.d)&&!x.status);
 const t=total(getDay()),left=F.pending(n,day,day),all=total([...getDay(),...left]),rows=getDay(day,true);
 return '<div class="nWeek">'+dates.map((d,i)=>button(['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dow(d)]+'<b>'+Number(d.slice(-2))+'</b><small>'+getDay(d,true).length+' items</small>',()=>at(d),day===d?'primary':'')).join('')+'</div>'+
 '<div class="layout"><div><section class="box nBalance">'+goalsBar(all,'Projected total',false,rows.length+getDay().length)+'</section>'+box('Daily plan',stats({'Consumed':feature('kcal')?label(t,0):null,'Still planned':!feature('kcal')?null:left.length?label(total(left),0):'None','Projected cost':cash(all)})+note('Still planned · '+(left.length?macros(total(left)):'No remaining portions.')))+
 n.cats.map((name,i)=>box(name,rows.filter(x=>x.cat===i).map(x=>entry(x,true)).join('')+b('＋ Plan food',()=>pick({cat:i,plan:true}),'soft'))).join('')+
 '</div><div>'+box('Weekly plan',note(pretty(start)+' – '+pretty(dates.at(-1)))+flex(b('Previous week',()=>at(shift(day,-7)))+b('Next week',()=>at(shift(day,7)))+b('Copy day',()=>copyRows(rows.filter(x=>!x.status),true))+b('Duplicate week',()=>copyRows(weekRows,true,weekRows.length?shift(weekRows.map(x=>x.d).sort()[0],7):start))+b('Save week',()=>{
  if(!weekRows.length)return toast('Plan a meal first.');
  formBox('Save this week',txt('weekName','Plan name','',true),()=>save(()=>n.weeks.push({name:val('weekName'),rows:structuredClone(weekRows)})))
 })+b('Generate groceries',()=>generate(start,dates.at(-1)),'primary'))+
 n.weeks.map(w=>line(w.name,w.rows.length+' items',flex(b('Use week',()=>copyRows(w.rows,true,shift(start,(dow(w.rows.map(x=>x.d).sort()[0])-dow(start)+7)%7)))+b('Delete',()=>confirmRemove(()=>n.weeks.splice(n.weeks.indexOf(w),1)))))).join(''))+
 box('This week',note(macros(total(weekRows))+(feature('prices')?' · '+cash(total(weekRows)):''))+dates.map(d=>line(pretty(d),weekRows.filter(r=>r.d===d).map(r=>food(r).name).join(', '))).join(''))+'</div></div>'
}


const pages={},cache=new Map();
function data(k){
 return pages[k]??=(async()=>{
  try{
   if(window.SETBOOK_DATA)return window.SETBOOK_DATA(k);
   const r=await fetch('./foods'+k+'.bin');
   if(!r.ok)throw Error();
   const bytes=await r.arrayBuffer();
   return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json()
  }catch(e){delete pages[k];throw Error(msg)}
 })()
}
async function usda(row){
 const [key,name,c]=row,[v,units]=(await data(key%5))[key],groups=(await data(''))[0];
 const id='u'+key;
 return db().foods[id]||{id,key:id,name,src:'USDA FDC '+key,cat:groups[c],ref:100,base:'g',v,units}
}
function previous(f,r){
 if(r)return r;
 if(f.parts)return portion(f,'serving',1);
 if(db().imperial&&f.base==='g')return portion(f,'oz',1);
 if(f.src.startsWith('USDA'))return portion(f,'g',100);
 if(f.type==='Custom')return portion(f,f.base,f.ref);
 return portion(f)
}
let catalog;
function pick(ctx,initial=''){
 const n=db(),recent=!feature('recentFood')?[]:F.recent(n,ctx.cat).filter(x=>kitchenAllowed(food(x))&&!food(x).archived&&!food(x).old),scope=['Recent','Favorites','All foods','Recipes','Saved meals'];
 let group=initial||!feature('recentFood')?2:0,limit=30,index,cats;
 modal(ctx.part?'Add ingredient':ctx.plan?'Plan a meal':'Add food',
 (ctx.quick?select('quickMeal','Log to',n.cats.map((name,i)=>[String(i),name]),String(ctx.cat)):'')+'<input type="search" id="findFood" class="wide" aria-label="Search foods" placeholder="Search foods or brands">'+flex(b('Scan barcode',()=>scan(ctx),'soft')+b('Custom food',()=>custom(null,ctx))+b('Search packaged',()=>external(ctx,val('findFood'))))+
 '<div id="nFilters" class="gActions"></div><div id="catFilter"></div><div id="nMatches"></div>'+note('Packaged search sends only your query to Open Food Facts. Review the label before logging.'));
 const input=$('findFood'),out=$('nMatches');input.value=initial;
 const active=()=>out.isConnected;
 if($('quickMeal'))$('quickMeal').onchange=()=>{ctx.cat=+val('quickMeal');pick(ctx,input.value)};
 function display(){
  if(!active())return;
  const q=F.words(input.value),filter=$('fdGroup')?.value||'',rows=[];
  $('nFilters').innerHTML=scope.map((s,i)=>!feature(['recentFood','stars',null,'recipes','savedMeals'][i])?'':b(s,()=>{group=i;limit=30;display()},group===i?'soft':'link')).join('');
  if($('catFilter'))$('catFilter').hidden=group!==2;
  let list=group===0?recent.map(food):stored().filter(kitchenAllowed).filter(f=>group===1?star(f):group===3?f.type==='Recipe':group===4?f.type==='Meal':true);
  for(const f of list){
    if(ctx.part&&f.parts)continue;
    if(group===2&&filter&&f.cat!==cats?.[filter])continue;
    const score=q.length?F.score(F.clean([f.name,f.brand,f.barcode,f.ingredients,f.cat].join(' ')),q):1;
    if(score<0)continue;
    const last=recent.find(x=>food(x).key===f.key);
    rows.push({f,last,score:score+2})
  }
  if(group===2&&index){
    for(const row of index){
     if(n.foods['u'+row[0]]||filter&&row[2]!==+filter)continue;
     const score=q.length?F.score(row[3],q):1;
     if(score>=0)rows.push({row,score})
    }
  }
  if(q.length)rows.sort((a,b)=>b.score-a.score);
  out.innerHTML=(group===0?'<h3>Recently consumed</h3>':'')+rows.slice(0,limit).map(({f,last,row})=>{
   const open=async()=>{const picked=f||await usda(row);if(active())detail(picked,ctx,last)};
   const sub=last?[fmt(last.q)+' '+last.u,mealName(last),feature('kcal')&&label(total([last]),0)].filter(Boolean).join(' · '):f?[f.type||f.src,f.brand].filter(Boolean).join(' · '):cats[row[2]]+' · USDA';
   return '<div class="nPick">'+button('<span>'+esc(f?.name||row[1])+'<small>'+esc(sub)+'</small></span>',open,'nRow')+
    (f&&(!ctx.part||!f.parts)?b('＋',()=>put(f,ctx,previous(f,last),ctx.cat,day),'soft'):b('›',open,'link'))+'</div>'
  }).join('')+(rows.length>limit?b('Show more',()=>{limit+=30;display()},'wide'):'')+
   (!rows.length?note(group===0?'Search for a food to begin.':group===2&&!index?'Loading USDA foods…':'No matches here.'):'')+
   (group===2&&/^\d{8,13}$/.test(input.value)?b('Look up barcode',()=>external(ctx,input.value,true)):'');
  prune()
 }
 let timer;
 input.oninput=()=>{group=input.value||!feature('recentFood')?2:0;limit=30;clearTimeout(timer);timer=setTimeout(display,135)};
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();display()}};
 display();
 function load(){
  data('').then(([g,list])=>{
   if(!active())return;
   cats=g;index=catalog??=list.map(r=>[...r,F.clean(r[1]+' '+g[r[2]])]);
   $('catFilter').innerHTML=select('fdGroup','USDA category',[['','All categories'],...Object.entries(g)],'');$('fdGroup').onchange=display;display()
  }).catch(()=>{if(active()){$('catFilter').innerHTML=note(msg);$('nMatches').insertAdjacentHTML('afterend',note(msg))}})
 }
 if(group===2)load();else{
  const previousInput=input.oninput;input.oninput=()=>{if(!index)load();previousInput()};
  $('nFilters').addEventListener('click',()=>{if(!index&&group===2)load()})
 }
}
const endpoint='https://world.openfoodfacts.org';
const fields='code,product_name,generic_name,brands,quantity,serving_size,nutriments,ingredients_text,allergens';
let lastRead=0,lastSearch=0;
async function external(ctx,term,barcode=false){
 if(!barcode&&/^\d{8,13}$/.test(term))barcode=true;
 if(!term||term.length<2)throw Error('Enter a product name or barcode.');
 let code='';
 if(barcode){
  code=F.barcode(term);ensure(code,'Check the UPC or EAN digits.');
  const local=stored().sort((a,b)=>Number(b.type==='Custom')-Number(a.type==='Custom')).find(f=>f.barcode&&f.barcode.replace(/^0+/,'')===code.replace(/^0+/,''));
  if(local){Usage.track('barcode_used');return detail(local,ctx)}
 }
 const url=barcode?endpoint+'/api/v2/product/'+code+'.json?fields='+fields+'&app_name=Setbook&app_version=2.1':'https://search.openfoodfacts.org/search?q='+encodeURIComponent(term.slice(0,110))+'&langs=en&page_size=12&fields=code,product_name,brands,quantity';
 const retry=()=>flex(b('Create custom food',()=>custom(null,ctx,code))+b('Enter barcode manually',()=>scan(ctx))+b('Search by name',()=>pick(ctx))+b('Try again',()=>external(ctx,term,barcode)));
 modal('Open Food Facts','<div id="nRemote">Looking up product…</div>'+note('Community data · ODbL · Check the packaging for ingredients and allergens.'));
 const root=$('nRemote');
 try{
  let list=cache.get(url);
  if(!list){
   const now=Date.now();
   if(barcode?now-lastRead<4100:now-lastSearch<6200){root.innerHTML=note('Please wait a few seconds before another lookup.')+retry();return}
   if(barcode)lastRead=now;else lastSearch=now;
   const response=await fetch(url,{headers:{'X-User-Agent':'Setbook/2.1 ('+PUBLIC_APP+')'},credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(13000)});
   if(response.status===404)list=[];
   else{
    if(!response.ok)throw Error();
    const body=await response.json();
    list=(barcode?[body.product]:body.hits||[]).filter(Boolean).map(F.off).filter(Boolean).map(f=>({...f,id:idNew()}))
   }
   cache.set(url,list)
  }
  if(!root.isConnected)return;
  if(barcode&&list.length)Usage.track('barcode_used');
  root.innerHTML=list.map(f=>button(esc(f.name)+'<small>'+esc(f.brand||f.barcode)+'</small>',()=>barcode?detail(stored().find(a=>a.key===f.key)||f,ctx):external(ctx,f.barcode,true),'wide')).join('')||note('Product not found')+retry()
 }catch{if(root.isConnected)root.innerHTML=note('Lookup unavailable. Check your connection or try again later.')+retry()}
}
let stream,scanSession=0;
function stop(){
 scanSession++;stream?.getTracks().forEach(t=>t.stop());stream=null;
}
const readers=['ean_reader','ean_8_reader','upc_reader','upc_e_reader'];
let lib;
function fallback(){
 return lib??=new Promise((resolve,reject)=>{
  if(window.Quagga)return resolve();
  if(location.protocol==='file:'){reject(Error('Use the hosted scanner or enter digits.'));return}
  const s=document.createElement('script');s.src='./barcode.js';s.onload=resolve;s.onerror=()=>{lib=null;reject(Error('Scanner unavailable. Enter the barcode manually.'))};document.head.append(s)
 })
}
async function detect(source,live=false){
 if(window.BarcodeDetector){
  try{
    const types=(await BarcodeDetector.getSupportedFormats()).filter(f=>['ean_13','ean_8','upc_a','upc_e'].includes(f));
    if(types.length){
     const list=await new BarcodeDetector({formats:types}).detect(source);
     for(const x of list){const code=F.barcode(x.rawValue,x.format==='upc_e');if(code)return code}
     if(live&&types.length===4)return ''
    }
  }catch{}
 }
 await fallback();
 const canvas=document.createElement('canvas'),w=source.videoWidth||source.width,h=source.videoHeight||source.height;
 if(!w||!h)return '';
 canvas.width=Math.min(1280,w);canvas.height=Math.round(canvas.width*h/w);
 canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
 for(const locate of [false,true]){
  const r=await new Promise(resolve=>Quagga.decodeSingle({src:canvas.toDataURL('image/jpeg',.95),numOfWorkers:0,inputStream:{size:canvas.width},decoder:{readers},locator:{halfSample:false,patchSize:'medium'},locate},resolve));
  const hit=r?.codeResult,code=hit&&F.barcode(hit.code,hit.format==='upc_e');if(code)return code
 }
 return ''
}
function scan(ctx,immediate=false){
 stop();
 modal('Scan barcode',note('Center the bars horizontally in good light. Only the digits are sent to Open Food Facts for an unknown product.')+
 '<video playsinline muted id="foodVideo" hidden></video><div id="scanStatus" role="status"></div>'+
 flex(b('Start camera',camera,'primary')+b('Stop camera',()=>{stop();$('foodVideo').hidden=true}))+field('scanImage','Choose barcode photo','','file','accept="image/*"')+
 field('upc','UPC or EAN','','text','inputmode="numeric" maxlength="16"')+flex(b('Look up',()=>external(ctx,val('upc'),true),'primary')+b('Search by name',()=>pick(ctx))+b('Create custom food',()=>custom(null,ctx,val('upc')))));
 const video=$('foodVideo'),status=$('scanStatus');
 const read=code=>{stop();video.hidden=true;$('upc').value=code;external(ctx,code,true).catch(onError)};
 async function camera(){
  stop();const key=scanSession;
  try{
   const current=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false});
   if(key!==scanSession||!video.isConnected){current.getTracks().forEach(t=>t.stop());return}
   stream=current;video.srcObject=current;video.hidden=false;await video.play();status.textContent='Looking for barcode…';
   while(key===scanSession&&video.isConnected){
    const code=await detect(video,true);if(key!==scanSession)return;
    if(code)return read(code);
    await new Promise(r=>setTimeout(r,260))
   }
  }catch{if(key===scanSession){stop();status.textContent='Camera unavailable. Upload a photo or enter the digits.'}}
 }
 $('scanImage').onchange=async ev=>{
   stop();const file=ev.target.files[0];if(!file)return;
   const key=scanSession,img=new Image();img.src=URL.createObjectURL(file);
   try{await img.decode();const code=await detect(img);if(key===scanSession&&video.isConnected){if(code)read(code);else status.textContent='No barcode detected. Try another photo.'}}
   catch{status.textContent='Could not read this image.'}finally{URL.revokeObjectURL(img.src)}
 };
 if(immediate)camera()
}
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});


function put(f,ctx,x,cat,d){
 ensure(validDate(d),'Choose a date.');F.amount(f,x);
 if(ctx.part){
  if(f.parts)throw Error('Choose a single ingredient.');
  const row={food:f,id:f.id,u:x.u,q:x.q};
  if(ctx.edit)editing.parts.splice(editing.parts.indexOf(ctx.edit),1,row);else editing.parts.push(row);
  return builder()
 }
 const n=db(),target=ctx.plan?n.plan:n.log;ensure(Number.isInteger(cat)&&n.cats[cat],'Select a meal.');
 save(()=>{
  remember(f);
  const r={uid:idNew(),id:f.id,q:x.q,u:x.u,d,cat};
  if(ctx.eat)F.consume(n,ctx.eat,r);
  else if(ctx.edit){if(!ctx.plan)n.done[ctx.edit.d]=false;Object.assign(ctx.edit,{...r,uid:ctx.edit.uid})}
  else {if(ctx.replace)ctx.replace.status='Replaced';target.push(r)}
  if(!ctx.plan)n.done[d]=false;
  day=d;
  if(!ctx.eat)tab=ctx.plan?1:0
 },()=>{if(!ctx.edit)Usage.track(ctx.plan?'meal_plan_created':'food_logged');toast(ctx.plan?'Added to plan':'Food logged')})
}
function detail(f,ctx={},last){
 const n=db(),x=previous(f,last),e=ctx.edit;
 const opts=Object.entries(F.options(f)).map(([k,size])=>[k,k+(k===f.base?'':' · '+fmt(size)+' '+f.base)]);
 const main=ctx.part?'Use ingredient':ctx.eat?'Confirm eaten':e?'Save changes':ctx.plan?'Add to plan':'Log food';
 const extra=e?flex(b('Duplicate',()=>put(f,{plan:ctx.plan,cat:e.cat},e,e.cat,e.d))+
 b('Remove',()=>confirmRemove(()=>{const a=ctx.plan?n.plan:n.log;a.splice(a.indexOf(e),1);if(!ctx.plan)n.done[e.d]=false},ctx.part?builder:null),'danger')):'';
 const recipe=f.parts?details('Ingredients and instructions',f.parts.map(r=>line(food(r).name,fmt(r.q)+' '+r.u)).join('')+note(f.notes||'')+note(f.weight?fmt(f.weight/f.serves)+' g per serving · '+(f.v[0]==null?'—':+(f.v[0]/f.weight).toFixed(4))+' kcal/g':'Serving count only')):'';
 formBox(f.name,note([f.brand,f.src,'Per '+fmt(f.ref)+' '+f.base].filter(Boolean).join(' · '))+
 (f.barcode?note('Barcode '+f.barcode):'')+
 (f.src==='Open Food Facts'?note('Confirm the per-100 basis, serving and allergens on the label. Community values can be incomplete.'):'')+
 cols(qty('portionQty','Quantity',x.q)+select('portionUnit','Unit',opts,x.u))+
 '<div id="nPreview" aria-live="polite"></div>'+
 (ctx.part?'':cols(field('entryDay','Date',e?.d||day,'date','required')+select('entryMeal','Meal',n.cats.map((v,i)=>[String(i),v]),String(ctx.cat??last?.cat??0))))+
 (ctx.eat?note('A smaller amount leaves the balance planned. Skip the remainder if finished.'):'')+
 flex(b(star(f)?'★ Favorite':'☆ Favorite',()=>{const r=current();toggle(f,()=>detail(f,ctx,r))})+b('Price',()=>price(f,()=>detail(f,ctx,x)))+help('raw'))+
 recipe+(!f.parts?details('Ingredients, allergens & notes',note(f.ingredients||'Ingredients unavailable')+note(f.allergy||'Allergen data unavailable')+note(f.notes||'')):'')+
 (ctx.part&&e?flex(b('Replace',()=>pick(ctx))+b('Remove',()=>{editing.parts.splice(editing.parts.indexOf(e),1);builder()},'danger')):extra),
 ()=>put(f,ctx,current(),ctx.part?0:+val('entryMeal'),ctx.part?day:val('entryDay')),main);
 function current(){return {id:f.id,food:f,u:val('portionUnit'),q:number('portionQty')}}
 function display(){
  try{const r=current(),t=total([r]);$('nPreview').innerHTML=mini(t)+note(fmt(F.amount(f,r))+' '+f.base+(feature('prices')?' · '+cash(t):''))+caution(t)+breakdown(t)+costStats(t)}
  catch{$('nPreview').textContent='Enter a positive amount.'}
 }
 
 $('portionUnit').onchange=display;$('portionQty').oninput=display;display()
}
function price(f,after){
 const old=db().prices[f.key]||{};
 formBox('Package cost',note(f.name)+cols(num('price','Price ($)',old.price??'')+qty('priceQ','Package quantity',old.q||1))+select('priceU','Unit',Object.keys(F.options(f)),old.u||f.base)+cols(txt('brand','Brand',old.brand||f.brand)+txt('store','Store',old.store))+field('bought','Purchased',old.d||today(),'date','required')+note('Latest package price is used for cost estimates across all dates.')+(old.price!=null?b('Clear price',()=>save(()=>delete db().prices[f.key],after),'danger'):''),
 ()=>save(()=>{remember(f);const q=number('priceQ'),u=val('priceU');db().prices[f.key]={price:number('price'),amount:F.amount(f,{u,q}),q,u,d:val('bought'),brand:val('brand'),store:val('store')}},after))
}
function costStats(t){
 if(t.cost==null||!feature('unitCost'))return '';
 const p=feature('protein')&&t.v[1],k=feature('kcal')&&t.v[0],ratio=(n,x)=>n?'$'+(t.cost*x/n).toFixed(3):null;
 return details('Cost estimates'+(t.missing||t.partial[0]||t.partial[1]?' · partial':''),stats({'Cost per g protein':ratio(p,1),'Per 100 g protein':ratio(p,100),'Per 1,000 kcal':ratio(k,1000)}))
}
const storeVersion=(f,old)=>{
 if(old){old.old=true;if(old.base!==f.base)delete db().prices[old.key]}
 remember(f)
};
function custom(old,ctx=null,barcode='',copy=false){
 const a=old||{},unit=a.units?.[0],pr=db().prices[a.key];
 const input=i=>num('nut'+i,F.names[i]+' ('+F.unit(i)+')',a.v?.[i]??'',0,1e8,'any',false);
 formBox('Custom food',txt('fname','Food name',(copy?'Copy of ':'')+(a.name||''),true)+cols(txt('fbrand','Brand',a.brand)+txt('code','Barcode',copy?'':a.barcode||barcode))+
 cols(qty('fref','Label serving size',a.ref||100)+select('fbase','Measured in',['g','mL','portion'],a.base||'g'))+
 note('Enter nutrition for that exact amount. Leave unknown values empty.')+
 cols(txt('funit','Portion name (scoop, slice…)',unit?.[0])+qty('fweight','Weight or volume per portion',unit?.[1],false))+
 cols([0,1,2,3,4].map(input).join(''))+details('Other nutrients',cols(F.names.slice(5).map((_,i)=>input(i+5)).join('')))+
 txt('fcat','Grocery group',a.cat)+area('ingredients','Ingredients',a.ingredients)+txt('allergy','Allergens',a.allergy)+area('foodNotes','Notes',a.notes)+(feature('prices')?num('fprice','Optional price per label serving ($)','',0,1e6,'any',false):''),
 ()=>{
  const name=val('fname'),code=val('code'),ref=number('fref'),base=val('fbase'),u=val('funit'),size=number('fweight'),v=F.names.map((_,i)=>val('nut'+i)===''?null:number('nut'+i));
  ensure(name&&v.some(a=>a!==null),'Give the food a name and at least one nutritional value.');
  ensure(!code||F.barcode(code),'Check the barcode and its check digit.');
  ensure(!code||!stored().some(f=>f.type==='Custom'&&f.barcode===F.barcode(code)&&f!==old),'That product already has a custom entry.');
  ensure((!u&&!size)||(u&&size>0&&!Object.hasOwn(F.options({base}),u)),'Give the custom portion a distinct name and a measured size.');
  const f={id:idNew(),key:!copy&&a.key||idNew(),type:'Custom',src:'Custom',barcode:F.barcode(code),name,brand:val('fbrand'),base,ref,units:u?[[u,size]]:[],v,ingredients:val('ingredients'),cat:val('fcat'),allergy:val('allergy'),notes:val('foodNotes')};
  save(()=>{storeVersion(f,copy?null:old);if($('fprice')&&val('fprice'))db().prices[f.key]={price:number('fprice'),amount:ref,q:ref,u:base}},()=>{if(!old||copy)Usage.track('custom_food_created');if(ctx)detail(f,ctx,portion(f,base,ref))})
 })
}
function restoreDraft(){
 const d=state.mealDraft;
 if(!d||!['Recipe','Meal'].includes(d.type)||!Array.isArray(d.parts)||typeof d.name!=='string'||typeof d.notes!=='string')return;
 try{
  if(d.parts.some(x=>!x||!food(x)||!Number.isFinite(F.amount(food(x),x))))return;
  editing={...d,old:d.old?db().foods[d.old.id]:undefined}
 }catch{editing=null}
}
function build(type,old,parts=[],copy=false){
 if(editing&&!confirm('Replace the unfinished recipe or meal? Open your existing draft from the diary to keep working on it.'))return;
 if(!old&&parts.length){
  const split=(x,scale=1)=>{const f=food(x);return f.parts?f.parts.flatMap(p=>split(p,scale*F.amount(f,x)/f.ref)):[{...x,q:x.q*scale}]};
  parts=parts.flatMap(x=>split(x))
 }
 editing={type,old:copy?null:old,parts:[...(old?.parts||parts)].map(x=>({id:x.id,q:x.q,u:x.u})),name:(copy?'Copy of ':'')+(old?.name||''),serves:old?.serves||1,weight:old?.weight,notes:old?.notes||''};builder()
}
function builder(){
 const e=editing,rec=e.type==='Recipe';
 function read(){
  e.name=val('dish');e.notes=val('method');e.serves=rec?number('serves'):1;e.weight=rec?number('yieldG')||null:null
 }
 function preview(){
  read();state.mealDraft=e;persist();if(!(e.serves>0)||!e.parts.length){$('yieldPreview').innerHTML=note('Add ingredients and a serving count to calculate nutrition.');return}
  const f=F.recipe(db(),e),t=total(e.parts),s=total([{food:f,q:1,u:'serving'}]);
  $('yieldPreview').innerHTML=box('Per serving',mini(s)+note((feature('prices')?'Serving '+cash(s)+' · Batch '+cash(t):'')+(e.weight?' · '+fmt(e.weight/e.serves)+' g per serving':''))+caution(s)+(e.weight?details('Per gram',mini(total([{food:f,q:1,u:'g'}]))+breakdown(total([{food:f,q:1,u:'g'}]))):'')+costStats(s))
 }
 formBox(rec?'Recipe builder':'Saved meal',txt('dish',e.type+' name',e.name,true)+
 e.parts.map(x=>button('<span>'+esc(food(x).name)+'<small>'+esc(fmt(x.q)+' '+x.u)+'</small></span><b>Edit ›</b>',()=>{read();detail(food(x),{part:true,edit:x},x)},'nRow')).join('')+
 flex(b('＋ Add ingredient',()=>{read();pick({part:true})},'soft')+help('recipe'))+
 (rec?cols(num('serves','Servings',e.serves,1,10000,1)+qty('yieldG','Final cooked weight (g)',e.weight,false)):'')+'<div id="yieldPreview"></div>'+area('method','Instructions or notes',e.notes),
 ()=>{
  read();ensure(e.name&&e.parts.length,'Add a name and ingredients.');
  const f=F.recipe(db(),{type:e.type,src:'My '+e.type.toLowerCase(),id:idNew(),key:e.old?.key||idNew(),name:e.name,serves:e.serves,weight:e.weight,notes:e.notes,parts:e.parts.map(x=>({id:x.id,q:x.q,u:x.u})) ,ingredients:e.parts.map(x=>food(x).name).join(', ')});
  save(()=>{e.parts.forEach(x=>remember(food(x)));storeVersion(f,e.old);editing=null;delete state.mealDraft;tab=2},()=>{if(rec&&!e.old)Usage.track('recipe_created');toast('Saved to recipes')})
 },'Save '+e.type.toLowerCase());
 $('editor').oninput=preview;preview()
}
function kitchen(){
 const n=db(),showCard=f=>{
  const t=total([{food:f,q:f.parts?1:f.ref,u:f.parts?'serving':f.base}]);
  return box(f.name,note([f.type,f.parts?'Per serving':f.ref+' '+f.base,cash(t)].filter(Boolean).join(' · '))+note(macros(t))+flex(
    b('Log',()=>detail(f),'primary')+b('Plan',()=>detail(f,{plan:true}),'soft')+b(star(f)?'★':'☆',()=>toggle(f))+
    b('Edit',()=>f.parts?build(f.type,f):custom(f))+b('Duplicate',()=>f.parts?build(f.type,f,[],true):custom(f,null,'',true))+b('Price',()=>price(f))+
    b(f.type==='Meal'?'Delete':'Archive',()=>confirmRemove(()=>{f.archived=true;if(f.type==='Meal')f.deleted=true}),'danger')))
 };
 const items=stored().filter(f=>f.type&&kitchenAllowed(f)),old=Object.values(n.foods).filter(kitchenAllowed).filter(f=>f.archived&&!f.deleted&&!f.old);
 return box('My kitchen',flex(b('New recipe',()=>build('Recipe'),'primary')+b('New saved meal',()=>build('Meal'))+b('Custom food',()=>custom())+(editing&&kitchenAllowed(editing)?b('Resume draft',builder):''))+note('Weigh ingredients in the preparation state you select. Enter the finished weight to log any portion in grams.'))+
 cols(items.map(showCard).join(''))+(old.length?details('Archived',old.map(f=>line(f.name,'',b('Restore',()=>save(()=>delete f.archived)))).join('')):'')
}
function suggestions(){
 const n=db(),t=total(getDay()),remaining=n.goals.map((g,i)=>g?g-(t.v[i]||0):null);
 if(!n.goals.some(Boolean))return goals();
 const list=stored().filter(f=>star(f)||f.parts).map(f=>{
  const x=previous(f),a=total([x]);
  const score=remaining.reduce((s,g,i)=>s+(g!=null?(a.v[i]==null?2:Math.abs(a.v[i]-g)/n.goals[i]):0),0);
  return {f,x,a,score}
 }).sort((a,b)=>a.score-b.score);
 modal('What fits my macros?',note('Closest saved servings to the remaining targets. Missing intake is treated as unlogged. Review partial days before choosing.')+check('onlyStars','Only favorites',false)+check('proteinFirst','At least 20 g protein',false)+qty('budget','Maximum known cost ($)','',false)+'<div id="fits"></div>');
 const paint=()=>{$('fits').innerHTML=list.filter(({f,a})=>(!$('onlyStars').checked||star(f))&&(!$('proteinFirst').checked||a.v[1]>=20)&&(!number('budget')||a.cost!=null&&!a.missing&&a.cost<=number('budget'))).slice(0,15).map(({f,x,a})=>line(f.name,macros(a)+' · '+cash(a),b('Review',()=>detail(f,{},x)))).join('')||note('No matches. Save a meal or star foods first.')};
 for(const id of ['onlyStars','proteinFirst','budget'])$(id).oninput=paint;paint()
}


function generate(a=day,z=shift(day,6)){
 formBox('Generate grocery list',cols(field('gFrom','From',a,'date','required')+field('gTo','Through',z,'date','required'))+qty('scaleG','Multiply remaining servings',1)+note('Includes remaining planned portions. Recipe amounts use original ingredients, including their preparation state.')+check('appendList','Append to current list',true),
 ()=>{
  const start=val('gFrom'),end=val('gTo');ensure(validDate(start)&&validDate(end)&&start<=end);
  const list=F.grocery(db(),F.pending(db(),start,end));ensure(list.length,'No remaining planned servings in that period.');
  const append=$('appendList').checked;
  save(()=>{
   if(!append)db().list=[];
   for(const x of list){
    const prev=db().list.find(y=>y.id&&!y.checked&&food(y).key===food(x).key&&food(y).base===x.u&&F.options(food(y))[y.u]);
    if(prev)prev.q+=x.q*number('scaleG')/F.options(food(prev))[prev.u];else db().list.push({...x,q:x.q*number('scaleG')})
   }
   db().listDates=start+' – '+end;tab=3
  },()=>Usage.track('grocery_list_generated'))
 },'Generate list')
}
function groceryItem(x){
 const f=x?.id&&food(x);
 formBox('Grocery item',txt('item','Name',x?.name,true)+txt('aisle','Aisle',x?.cat)+cols(qty('itemQ','Amount',x?.q||1)+(f?select('itemU','Unit',Object.keys(F.options(f)),x.u):txt('itemU','Unit',x?.u||'piece',true)))+
 (x?flex(b('Remove',()=>confirmRemove(()=>db().list.splice(db().list.indexOf(x),1)),'danger')+(f?b('Price',()=>price(f)):'')):''),
 ()=>save(()=>{const obj={name:val('item'),cat:val('aisle')||'Other',q:number('itemQ'),u:val('itemU')};ensure(obj.name&&obj.u);if(x)Object.assign(x,obj);else db().list.push(obj)}));
 if(f)$('itemU').onchange=()=>{$('itemQ').value=+(F.amount(f,x)/F.options(f)[val('itemU')]).toFixed(6)}
}
function shopping(){
 const n=db(),list=n.list,amount=x=>fmt(x.q)+' '+x.u;
 const text=()=>['Setbook groceries',n.listDates||'',...list.map(x=>(x.checked?'[x] ':'[ ] ')+x.name+' · '+amount(x))].join('\n');
 const t=total(list.filter(x=>x.id));if(list.some(x=>!x.id))t.missing=true;
 return box('Shopping list',note([n.listDates,cash(t)].filter(Boolean).join(' · '))+flex(b('Generate from plan',()=>generate(),'primary')+b('Add item',()=>groceryItem())+(list.length?
 b('Share',async()=>{if(navigator.share){try{await navigator.share({text:text()});return}catch(e){if(e.name==='AbortError')return}}modal('Copy list',area('shoppingText','Shopping list',text()));$('shoppingText').select()})+
 b('Download printable list',()=>download('Setbook-groceries.html','<!doctype html><meta charset="utf-8"><title>Groceries</title><pre style="font:18px/1.8 system-ui;white-space:pre-wrap">'+esc(text())+'</pre>','text/html'))+b('Print',()=>window.print())+b('Clear purchased',()=>save(()=>n.list=list.filter(x=>!x.checked))):'')))+
 '<div class="cols printable">'+uniq(list.map(x=>x.cat)).map(cat=>box(cat,list.filter(x=>x.cat===cat).map(x=>'<div class="nPick">'+b(x.checked?'☑':'☐',()=>save(()=>x.checked=!x.checked),'soft')+button('<span>'+esc(x.name)+'<small>'+esc(amount(x))+' · '+(x.id?cash(total([x])):'')+'</small></span>›',()=>groceryItem(x),'nRow')+'</div>').join(''))).join('')+'</div>'
}
function goals(){
 const n=db(),g=n.goals;
 formBox('Nutrition goals',note('All goals are optional. Leave any blank. Workouts do not add calories.')+
 select('intent','Goal',['Maintain weight','Gradual muscle gain','Gradual fat loss','Balanced nutrition','Custom'],n.intent)+
 cols(qty('ng0','Daily calories',g[0],false)+qty('massGoal','Weight (kg)',n.kg||state.profile?.lb*.45359237||'',false))+
 details('Adult maintenance estimate',note('Mifflin–St Jeor estimates resting energy. Multiply by your activity level for an approximate maintenance target. Adults only. Excludes pregnancy and breastfeeding. No automatic calorie deficits.')+
 cols(num('ageG','Age',state.profile?.age||'',18,100,1,false)+num('heightG','Height (cm)','',120,240,1,false)+select('sexG','Equation',['Female','Male'],state.profile?.group===0?'Male':'Female')+num('pal','Activity factor (1.4–2.5)',1.4,1.4,2.5,'any',false))+
 flex(b('Calculate',()=>{const v=F.maintenance(number('massGoal'),number('heightG'),number('ageG'),val('sexG')[0],number('pal'));$('estimateG').innerHTML=note(fmt(v)+' kcal/day for maintenance')+b('Use estimate',()=>{$('ng0').value=Math.round(v);update()})})+help('maintenance'))+'<div id="estimateG"></div>')+
 [1,2,3,4].map(i=>'<div class="nGoal">'+qty('ng'+i,F.names[i],g[i],false)+select('basis'+i,'Basis',i===4?['g','g/kg','g/lb']:['g','g/kg','g/lb','%'],'g')+check('lock'+i,'Lock',n.locks?.[i])+'</div>').join('')+
 '<div id="compat"></div>'+flex(b('Balance unlocked macros',balance)+help('macro'))+
 details('More dashboard nutrients',F.names.slice(5).map((x,i)=>check('pinN'+i,x,n.pins.includes(i+5))).join('')),
 ()=>{
  const result=read();save(()=>{n.goals=result;n.kg=number('massGoal')||null;n.intent=val('intent');n.pins=F.names.slice(5).map((_,i)=>i+5).filter(i=>$('pinN'+(i-5)).checked);n.locks=[false,...[1,2,3,4].map(i=>$('lock'+i).checked)]})
 });
 const read=()=>[number('ng0')||null,...[1,2,3,4].map(i=>!val('ng'+i)?null:F.grams(number('ng'+i),val('basis'+i),number('ng0'),number('massGoal'),i))];
 const energy=r=>4*(r[1]||0)+4*(r[2]||0)+9*(r[3]||0);
 function update(){
  for(const i of [1,2,3,4]){
   const lock=$('lock'+i).checked;
   if(lock&&val('basis'+i)!=='g'&&val('ng'+i)){try{$('ng'+i).value=read()[i];$('basis'+i).value='g'}catch{$('lock'+i).checked=false;continue}}
   $('ng'+i).readOnly=$('basis'+i).disabled=lock
  }
  try{const vals=read(),v=energy(vals),diff=v-vals[0];$('compat').textContent='Macros · '+fmt(v)+' kcal'+(vals[0]&&Math.abs(diff)>1?' · '+fmt(Math.abs(diff))+' kcal '+(diff>0?'over':'below')+' target':'')}
  catch(e){$('compat').textContent=e.message}
 }
 function balance(){
  const values=read(),ids=[1,2,3].filter(i=>!$('lock'+i).checked),energyLeft=values[0]-energy(values.map((v,i)=>ids.includes(i)?0:v));
  ensure(energyLeft>0&&ids.length,'Set calories above locked goals and unlock a macro.');
  const weight=i=>(values[i]||0)*(i===3?9:4),den=sum(ids.map(weight));
  for(const i of ids){$('basis'+i).value='g';$('ng'+i).value=+(energyLeft*(den?weight(i)/den:1/ids.length)/(i===3?9:4)).toFixed(2)}
  update()
 }
 $('editor').oninput=update;update()
}
function insights(){
 if(!nutrient(graphKey))graphKey=F.names.findIndex((_,i)=>nutrient(i));
  return box('Nutrition history',cols(select('nPeriod','Period',[['7','7 days'],['30','30 days'],['90','90 days'],['180','6 months'],['365','1 year'],['custom','Custom']],rangeKey)+select('nMetric','Nutrient',F.names.map((n,i)=>[String(i),n]).filter(([i])=>nutrient(+i)),String(graphKey)))+
 '<div id="bounds">'+cols(field('nStart','From',from||shift(today(),-29),'date')+field('nEnd','Through',to||today(),'date'))+'</div>')+'<div id="nAnalysis"></div>'
}
function chart(){
 const root=$('nAnalysis'),n=db();
 function draw(){
  rangeKey=val('nPeriod');graphKey=+val('nMetric');from=val('nStart');to=val('nEnd');$('bounds').hidden=rangeKey!=='custom';
  function monthsAgo(k){
   const d=new Date(today()+'T00:00:00Z'),end=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-k);d.setUTCDate(Math.min(end,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()));return shift(d.toISOString().slice(0,10),1)
  }
  const start=rangeKey==='custom'?from:rangeKey==='180'?monthsAgo(6):rangeKey==='365'?monthsAgo(12):shift(today(),1-Number(rangeKey)),end=rangeKey==='custom'?to:today();
  if(!validDate(start)||!validDate(end)||start>end){root.textContent='Choose a valid date range.';return}
  const rows=n.log.filter(x=>x.d>=start&&x.d<=end),dates=uniq(rows.map(r=>r.d)).sort(),days=dates.map(d=>({d,t:total(rows.filter(x=>x.d===d)),done:n.done[d]})),full=days.filter(x=>x.done),tx=total(rows);
  if(!days.length){root.innerHTML=note('No entries in this period. Unlogged days are excluded.');return}
  const avg=a=>a.length?mean(a):null,average=(a,i)=>avg(a.filter(x=>x.t.v[i]!=null&&!x.t.partial[i]).map(x=>x.t.v[i]));
  const ratio=(a,i)=>{const k=average(a,i);return k==null?'—':fmt(k)+' '+F.unit(i)};
  const i=graphKey,points=days.filter(x=>x.t.v[i]!=null).map(x=>({date:x.d,v:x.t.v[i],done:x.done,partial:x.t.partial[i]}));
  const training=new Set(!feature('comparison')?[]:state.history.map(h=>h.date)),train=full.filter(x=>training.has(x.d)),rest=full.filter(x=>!training.has(x.d));
  const dist=key=>{const m=new Map();for(const r of rows)m.set(key(r),(m.get(key(r))||0)+1);return [...m].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>line(k,v+' entries')).join('')};
  const compare=()=>{
   const pair=(i,metric)=>{
    const pairs=train.filter(x=>x.t.v[i]!=null&&!x.t.partial[i]).map(x=>[x.t.v[i],metric(x.d)]).filter(p=>p[1]>0).sort((a,b)=>a[0]-b[0]);
    if(pairs.length<6)return note('Needs six complete training days with matching '+F.names[i].toLowerCase()+' and performance data.');
    const k=Math.floor(pairs.length/2),groups=[pairs.slice(0,k),pairs.slice(-k)];
    return groups.map((g,j)=>line((j?'Higher':'Lower')+' intake days · '+fmt(mean(g.map(x=>x[0])))+' g '+F.names[i],fmt(mean(g.map(x=>x[1])))+' '+unit()+' average '+(i===1?'estimated max':'working volume'))).join('')
   };
   return pair(1,d=>estimate(state.history,val('cmpLift'),d,unit()).max)+pair(2,d=>exposures(state.history,d,d,unit()).global.volume)
  };
  const lifts=!feature('comparison')?[]:usage(state.history,today()).map(x=>x.name).filter(n=>lookup(n)?.capabilities.estimated1RM);
  const costs=days.filter(x=>x.t.cost!=null);
  root.innerHTML=cols(box('Logged-day averages',stats({'Days logged':dates.length+' / '+(dayNumber(end)-dayNumber(start)+1),'Complete':full.length,'Partial':dates.length-full.length,'Workout days':!feature('comparison')?null:[...training].filter(d=>d>=start&&d<=end).length,'Training days logged':!feature('comparison')?null:train.length+' complete','Avg cost':feature('prices')&&costs.length?'$'+avg(costs.map(x=>x.t.cost)).toFixed(2)+(tx.missing?' partial':''):null})+
  [0,1,2,3,4,...(i>4?[i]:[])].filter(nutrient).map(k=>line(F.names[k],ratio(days,k)+(feature('foodGoals')&&n.goals[k]&&average(days,k)!=null?' · '+fmt(100*average(days,k)/n.goals[k])+'% of goal':''))).join('')+note('Partial days are included. Averages exclude missing or incomplete nutrient values. Current goals and prices apply.')+breakdown(tx))+
  box(F.names[i]+' · '+F.unit(i),'<div class="nPlot">'+graph(points,F.names[i])+'</div><div id="nPoint"></div>'+details('Daily entries',days.map(x=>line(pretty(x.d),label(x.t,i)+' · '+(x.done?'Complete':'Partial'))).join(''))))+
  cols(box('Meal distribution',n.cats.map((m,k)=>line(m,macros(total(rows.filter(r=>r.cat===k))))).join(''))+box('Most logged foods and meals',dist(x=>food(x).name)+details('Meal frequency',dist(mealName))))+
  (!feature('comparison')?'':box('Training comparisons',note('Descriptive only. Training, recovery and diet can vary together without one causing the other.')+
   (train.length>=3&&rest.length>=3?[train,rest].map((a,j)=>line((j?'Rest':'Training')+' · '+a.length+' complete days',[0,1,2,3,4].filter(nutrient).map(k=>F.names[k]+' '+ratio(a,k)).join(' · '))).join(''):note('Log at least three complete days of each type to compare averages.'))+
   select('cmpLift','Strength exercise',lifts.length?lifts:['No rated sets'],'')+'<div id="nCompare"></div>'));
 if($('cmpLift')){  $('cmpLift').onchange=()=>{$('nCompare').innerHTML=compare()};$('cmpLift').onchange();}
  const plot=root.querySelector('.nPlot svg');
  if(plot&&points.length){
    const choose=p=>{$('nPoint').textContent=pretty(p.date)+' · '+fmt(p.v)+' '+F.unit(i)+(p.partial?'*':'')+(p.done?' · Complete':' · Partial')};
    choose(points.at(-1));plot.onclick=e=>{const r=plot.getBoundingClientRect(),target=dayNumber(points[0].date)+(dayNumber(points.at(-1).date)-dayNumber(points[0].date))*(e.clientX-r.left)/r.width;choose(points.reduce((a,p)=>Math.abs(dayNumber(p.date)-target)<Math.abs(dayNumber(a.date)-target)?p:a))}
  }
 }
 for(const id of ['nPeriod','nMetric','nStart','nEnd'])$(id).onchange=draw;draw()
}
function sources(){
 modal('Data sources & licenses',note('USDA FoodData Central · SR Legacy, April 2018. 7,793 public-domain records, CC0. Values are per 100 g of edible food. Select the exact preparation and weight.')+
 '<a href="https://fdc.nal.usda.gov/download-datasets/" target="_blank" rel="noopener">USDA downloads ↗</a>'+
 note('Packaged products are separate community records from Open Food Facts contributors, ODbL 1.0, contents DbCL. No product images are copied. Explicit packaged searches and unknown barcode lookups send the search term or digits to Open Food Facts. Camera frames stay on your device.')+
 '<a href="https://world.openfoodfacts.org/terms-of-use" target="_blank" rel="noopener">Open Food Facts terms ↗</a>'+
 note('Barcode fallback · Quagga2 1.14.1, MIT. License included in barcode.js.')+
 '<a href="./barcode.js" target="_blank" rel="noopener">Quagga2 license and source ↗</a>'+
 note('Maintenance calculator · Mifflin–St Jeor, 1990. Macro comparisons use 4 kcal/g for protein and carbs and 9 kcal/g for fat. Values are estimates.')+
 '<a href="https://pubmed.ncbi.nlm.nih.gov/2305711/" target="_blank" rel="noopener">Equation reference ↗</a>')
}
screens.nutrition=render;
Object.assign(commands,{quickFood:()=>quickFood(false,true),quickScan:()=>quickFood(true,true),foodGoals:goals,foodSources:sources,foodInsights:()=>at(today(),4),diary:()=>at(today(),0)});
for(const [id,k] of Object.entries({planner:1,recipes:2,foodStats:4}))screens[id]=()=>{day=today();tab=k;render()};
function summary(kind){
 const list=kind==='plan'?F.pending(db(),today(),today()):db().list.filter(x=>!x.checked);
 return box(kind==='plan'?'Today’s meal plan':'Grocery list',note(countLabel(list.length,'item')+' remaining')+list.slice(0,3).map(x=>note(x.id?food(x).name:x.name)).join('')+b(kind==='plan'?'View plan':'View list',()=>at(today(),kind==='plan'?1:3),'soft'))
}
return {home,stop,detect,open:at,summary,restoreDraft,hasDraft:()=>editing&&(editing.type==='Recipe'?'recipes':'savedMeals'),diary:()=>{tab=0;day=today()}};
})();

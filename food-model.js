'use strict';
const Fuel=(()=>{
 const names='Calories|Protein|Carbs|Fat|Fiber|Sugar|Added sugar|Saturated fat|Trans fat|Cholesterol|Sodium|Potassium|Vitamin A|Vitamin C|Vitamin D|Vitamin E|Vitamin K|Vitamin B6|Vitamin B12|Folate|Thiamin|Riboflavin|Niacin|Calcium|Iron|Magnesium|Zinc|Phosphorus|Copper|Selenium|Manganese'.split('|');
 const unit=i=>i===0?'kcal':i<=8?'g':[12,14,16,18,19,29].includes(i)?'µg':'mg';
 const offKeys='energy-kcal proteins carbohydrates fat fiber sugars added-sugars saturated-fat trans-fat cholesterol sodium potassium vitamin-a vitamin-c vitamin-d vitamin-e vitamin-k vitamin-b6 vitamin-b12 folates vitamin-b1 vitamin-b2 vitamin-pp calcium iron magnesium zinc phosphorus copper selenium manganese'.split(' ');
 const ml={'mL':1,'US fl oz':29.5735295625,'US cup':236.5882365,'tbsp':14.78676478125,'tsp':4.92892159375};
 const mass={g:1,kg:1000,oz:28.349523125,lb:453.59237};
 const initial=()=>({v:1,cats:['Breakfast','Lunch','Dinner','Snacks'],foods:{},stars:[],log:[],plan:[],notes:{},done:{},goals:[],pins:[],prices:{},list:[],weeks:[]});
 const clean=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const aliases={pb:'peanut butter',evoo:'olive oil',oats:'oat',oatmeal:'oat',yoghurt:'yogurt',aubergine:'eggplant',courgette:'zucchini',garbanzo:'chickpea',fries:'french fried',eggs:'egg',bananas:'banana',potatoes:'potato',bbq:'barbecue',cheddar:'cheddar',chix:'chicken'};
 const words=q=>clean(q).split(' ').map(x=>Object.hasOwn(aliases,x)?aliases[x]:x).join(' ').split(' ').filter(Boolean);
 function near(a,b){
  if(a.length<4||Math.abs(a.length-b.length)>1)return false;
  if(a.length>b.length)[a,b]=[b,a];
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+(a.length===b.length?1:0))===b.slice(i+1)||a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2)
 }
 function score(s,q){
  let points=0;
  for(const w of q){
   if(s.startsWith(w))points+=10;else if(s.includes(' '+w))points+=6;else if(s.includes(w))points+=3;else if(w.length>=4&&s.split(' ').some(x=>near(x,w)))points++;else return -1
  }
  return points+(s.includes(q.join(' '))?8:0)-Math.min(s.length/180,.95)
 }
 function options(f){
  const o=f.base==='g'?{...mass}:f.base==='mL'?{...ml}:{portion:1};
  for(const [key,v] of f.units||[])if(v>0&&Number.isFinite(v)&&key&&!Object.hasOwn(o,key)&&!['__proto__','prototype','constructor'].includes(key))o[key]=v;
  return o
 }
 function amount(f,x){
  const a=options(f)[x.u]*x.q;
  if(!Number.isFinite(a)||a<=0||a>1e9)throw Error('Check the serving unit and amount.');
  return a
 }
 const valid=v=>v!=null&&v!==''&&Number.isFinite(+v)&&+v>=0?+v:null;
 function off(p){
  const t=p.nutriments||{},barcode=String(p.code||'').replace(/\D/g,'');
  if(!barcode)return null;
  const v=offKeys.map((k,i)=>{const n=valid(t[k+'_100g']);return n===null?null:n*(unit(i)==='mg'?1e3:unit(i)==='µg'?1e6:1)});
  if(v[0]===null&&valid(t['energy-kj_100g'])!==null)v[0]=+t['energy-kj_100g']/4.184;
  const units=[],portion=s=>String(s||'').toLowerCase().replace(',','.').match(/([\d.]+)\s*(kg|ml|cl|g|l)\b/);
  const pack=portion(p.quantity),serving=portion(p.serving_size),base=/^(cl|ml|l)$/.test((pack||serving)?.[2])?'mL':'g';
  for(const [k,m] of [['serving',serving],['package',pack]])if(m&&(/^(ml|cl|l)$/.test(m[2])===(base==='mL')))units.push([k,+m[1]*({kg:1000,g:1,l:1000,cl:10,ml:1})[m[2]]]);
  return {key:'off'+barcode,barcode,name:(p.product_name||p.generic_name||barcode).slice(0,160),brand:(Array.isArray(p.brands)?p.brands.map(x=>String(x).replace(/^xx:/,'')).join(', '):p.brands)?.slice(0,160),src:'Open Food Facts',base,ref:100,v,units,ingredients:p.ingredients_text?.slice(0,1800),allergy:p.allergens?.slice(0,500),notes:[p.serving_size,p.quantity].filter(Boolean).join(' · ').slice(0,200)}
 }
 function barcode(s,upce=false){
  s=s.trim().replace(/[\s-]/g,'');
  if(!/^(?:\d{8}|\d{12}|\d{13})$/.test(s))return '';
  function ok(t){return [...t].reverse().reduce((a,n,i)=>a+Number(n)*(i%2?3:1),0)%10===0}
  if(s.length===8&&(upce||!ok(s))&&/^[01]/.test(s)){
    const [n,a,b,c,d,e,f,k]=s;
    const code=n+a+b+(+f<3?f+'0000'+c+d+e:f==='3'?c+'00000'+d+e:f==='4'?c+d+'00000'+e:c+d+e+'0000'+f)+k;
    if(ok(code))return code;
    if(upce)return ''
  }
  return ok(s)?s:''
 }
 const get=(db,x)=>x.food||db.foods[x.id];
 function total(db,items){
  const v=names.map(()=>0),partial=names.map(()=>false),counts=names.map(()=>0);
  let cost=0,priced=0,missing=false;
  for(const x of items){
   const f=get(db,x),ratio=amount(f,x)/f.ref;
   v.forEach((_,i)=>{if(f.v[i]==null||f.partial?.[i])partial[i]=true;if(f.v[i]!=null){v[i]+=f.v[i]*ratio;counts[i]++}});
   const price=db.prices[f.key];
   if(price){cost+=price.price*amount(f,x)/price.amount;priced++}
   else if(f.parts){const p=total(db,f.parts);if(p.cost!=null){cost+=p.cost*ratio;priced++}missing||=p.missing}
   else missing=true
  }
  return {v:v.map((a,i)=>counts[i]?a:null),partial,cost:priced?cost:null,missing}
 }
 function recipe(db,f){
  const t=total(db,f.parts);
  return {...f,ref:f.weight||f.serves,base:f.weight?'g':'portion',units:[['serving',(f.weight||f.serves)/f.serves]],v:t.v,partial:t.partial}
 }
 const eaten=(db,x)=>db.log.filter(r=>r.link===x.uid).reduce((a,r)=>a+amount(get(db,r),r),0);
 function remaining(db,x){
   if(x.status)return 0;
   const f=get(db,x),a=amount(f,x);
   return Math.max(0,(a-eaten(db,x))/a)
 }
 function pending(db,from,to){
  return db.plan.filter(x=>x.d>=from&&x.d<=to).map(x=>({...x,q:x.q*remaining(db,x)})).filter(x=>x.q>1e-9)
 }
 function consume(db,x,r){
  if(!db.plan.includes(x)||remaining(db,x)<1e-9||r.id!==x.id)throw Error('This plan is no longer available.');
  amount(get(db,x),r);db.log.push({...r,link:x.uid})
 }
 function grocery(db,rows){
  const map=new Map();
  function add(x,scale){
    const f=get(db,x),qty=amount(f,x)*scale;
    if(f.parts){for(const y of f.parts)add(y,qty/f.ref);return}
    const k=f.key+'|'+f.base;
    if(!map.has(k))map.set(k,{id:x.id,name:f.name,cat:f.cat||'Other',q:0,u:f.base});
    map.get(k).q+=qty
  }
  for(const x of rows)add(x,1);
  return [...map.values()].sort((a,b)=>a.cat.localeCompare(b.cat)||a.name.localeCompare(b.name))
 }
 function recent(db,cat){
  const m=new Map();
  for(const x of [...db.log].reverse().sort((a,b)=>b.d.localeCompare(a.d))){
   const k=get(db,x).key;
   if(!m.has(k))m.set(k,{x,hits:0,index:m.size});
   if(x.cat===cat)m.get(k).hits++
  }
  return [...m.values()].slice(0,20).sort((a,b)=>a.index-b.index-2*(Math.min(3,a.hits)-Math.min(3,b.hits))).map(r=>r.x)
 }
 function validate(db){
  try{
   if(!db)return db===undefined;
   const arr=['cats','stars','log','plan','goals','pins','list','weeks'];
   if(db.v!==1||!db.foods||!db.notes||!db.done||!db.prices||arr.some(k=>!Array.isArray(db[k])))return false;
   const row=x=>!!db.foods[x.id]&&amount(db.foods[x.id],x)>0;
   const entry=x=>row(x)&&typeof x.d==='string'&&Number.isInteger(x.cat)&&x.cat>=0&&x.cat<db.cats.length;
   return Object.entries(db.foods).every(([id,f])=>f.id===id&&typeof f.name==='string'&&typeof f.key==='string'&&Number.isFinite(f.ref)&&f.ref>0&&Array.isArray(f.v)&&f.v.every(v=>v===null||Number.isFinite(v)&&v>=0)&&(!f.parts||f.parts.every(x=>row(x)&&!db.foods[x.id].parts)))&&db.log.every(entry)&&db.plan.every(entry)&&db.weeks.every(w=>w.rows.every(entry))&&db.list.every(x=>!x.id||row(x))
  }catch{return false}
 }
 function maintenance(kg,cm,age,sex,pal){
  if(!(age>=18&&age<=100&&kg>=30&&kg<=350&&cm>=120&&cm<=240&&pal>=1.4&&pal<=2.5))throw Error('Check the calculator inputs.');
  return (10*kg+6.25*cm-5*age+(sex==='M'?5:-161))*pal
 }
 function grams(n,mode,kcal,kg,k){
  if(mode==='g')return n;
  if(mode==='%'){if(!kcal||n>100)throw Error('Check calories and percentages.');return kcal*n/100/(k===3?9:4)}
  if(!kg)throw Error('Enter weight for relative goals.');
  return n*kg/(mode==='g/lb'?.45359237:1)
 }
 return {validate,names,unit,initial,clean,words,score,options,amount,off,barcode,valid,total,recipe,get,remaining,pending,consume,grocery,recent,maintenance,grams,mass,ml};
})();
if(typeof module!=='undefined')module.exports=Fuel;

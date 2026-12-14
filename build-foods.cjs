'use strict';
// Node 22+, no package installation. Input is USDA SR Legacy April 2018 CSV.
const fs=require('node:fs'),z=require('node:zlib'),crypto=require('node:crypto'),path=require('node:path');
const ids=[1008,1003,1005,1004,1079,2000,1235,1258,1257,1253,1093,1092,1106,1162,1114,1109,1185,1175,1178,1177,1165,1166,1167,1087,1089,1090,1095,1091,1098,1103,1101];
const files=['foods',...Array.from({length:5},(_,i)=>'foods'+i)].map(n=>n+'.bin');
function csv(dir,file,callback){
 const lines=fs.readFileSync(path.join(dir,file+'.csv'),'utf8').trimEnd().split(/\r?\n/);
 for(let i=1;i<lines.length;i++){
  const parts=lines[i].slice(1,-1).split('","').map(x=>x.replaceAll('""','"'));
  callback(parts)
 }
}
function required(ok){if(!ok)throw Error('USDA validation failed. Previous data retained.')}
function validate(parts){
 const [index,...pages]=parts.map(b=>JSON.parse(z.gunzipSync(b)));
 const names=new Set(),[groups,items]=index;
 required(items.length>=7700&&items.length<=9000&&pages.length===5);
 for(const [id,name,cat] of items){
  required(Number.isInteger(id)&&id>0&&!names.has(id)&&name?.length>1&&name.length<500&&groups[cat]);
  names.add(id);
  const [values,units]=pages[id%5][id];
  required(values.length===ids.length&&values[0]!=null&&values[0]<=1000&&values.every(x=>x===null||(Number.isFinite(x)&&x>=0)));
  required(units.every(([u,m])=>u&&m>0&&Number.isFinite(m)))
 }
 required(pages.reduce((n,p)=>n+Object.keys(p).length,0)===items.length);
 required(parts.reduce((a,b)=>a+b.length,0)<1600000);
 console.log(items.length,'verified public records,',parts.map(b=>b.length),'bytes')
}
async function generate(dir,target,refresh){
 const groups={},foods=new Map();
 csv(dir,'food_category',([id,,name])=>groups[id]=name);
 csv(dir,'food',([id,type,name,c])=>{if(type==='sr_legacy_food')foods.set(id,[+id,name,+c,Array(ids.length).fill(null),[]])});
 csv(dir,'food_nutrient',([,id,n,v])=>{const k=ids.indexOf(+n);if(k>=0&&v!==''&&foods.has(id))foods.get(id)[3][k]=+v});
 csv(dir,'food_portion',([,id,,qty,,desc,unit,g])=>{
   if(foods.has(id)&&+g>0&&+qty>0&&(unit||desc))foods.get(id)[4].push([unit||desc,+g/+qty])
 });
 // A single targeted POST for up to 20 selected existing FDC IDs. Never log URLs or responses.
 if(refresh){
  const list=refresh.split(',').map(x=>x.trim());required(list.length<=20&&list.every(id=>foods.has(id)));
  const secret=process.env.USDA_API_KEY;
  if(!secret)throw Error('Add USDA_API_KEY under Actions secrets or leave the optional IDs blank.');
  try{
   const res=await fetch('https://api.nal.usda.gov/fdc/v1/foods?api_key='+encodeURIComponent(secret),{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({fdcIds:list.map(Number),format:'full'}),signal:AbortSignal.timeout(30000)});
   required(res.ok);const rows=await res.json();required(rows.length===list.length);
   for(const id of list){
    const r=rows.find(x=>String(x.fdcId)===id);required(r.dataType==='SR Legacy');
    for(const {nutrient,amount} of r.foodNutrients){
     const k=ids.indexOf(nutrient?.id);if(k>=0&&Number.isFinite(amount))foods.get(id)[3][k]=amount
    }
   }
  }catch{throw Error('Targeted update failed. Check IDs, rate limits and secret.')}
 }
 const items=[],pages=files.slice(1).map(()=>({}));
 for(const [id,name,cat,v,u] of foods.values()){
  if(v[0]==null||!groups[cat])continue;
  items.push([id,name,cat]);pages[id%5][id]=[v,u]
 }
 const outputs=[[groups,items],...pages].map(x=>z.gzipSync(JSON.stringify(x),{level:9}));
 validate(outputs);
 fs.mkdirSync(target,{recursive:true});
 outputs.forEach((b,i)=>fs.writeFileSync(path.join(target,files[i]),b));
}
if(require.main===module){
 const [, ,src,dest]=process.argv;
 if(src==='--check')validate(files.map(n=>fs.readFileSync(path.join(dest||'.',n))));
 else generate(src,dest,process.env.USDA_REFRESH_IDS).catch(e=>{console.error(e.message);process.exitCode=1})
}
module.exports={ids,files,validate,generate};

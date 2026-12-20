'use strict';
// Canonical units are centimetres and kilograms. History is append-only except explicit edits.
const BodyData=(()=>{
 const list=[
  {"id":"height","name":"Height","group":"Basics","start":"Crown","end":"Floor","use":"Stature for segment estimates and reach ratios","avoid":"Keep shoes off and the head level","steps":["Remove shoes.","Stand against a flat wall.","Keep feet flat on the floor.","Stand naturally upright.","Look straight ahead with the head level.","Place a flat object horizontally on top of the head.","Mark the wall at the bottom of the object.","Measure vertically from the floor to the mark."],"both":false,"kind":"base"},
  {"id":"weight","name":"Bodyweight","group":"Basics","start":"Both feet","end":"Scale platform","use":"Trend and strength relative to mass","avoid":"Use a hard surface and the same time of day","steps":["Place a scale on a hard, level surface.","Weigh under consistent conditions.","Preferably measure in the morning after using the bathroom.","Wear minimal or consistent clothing.","Stand centered on the scale.","Record the displayed weight."],"both":false,"kind":"mass"},
  {"id":"span","name":"Wingspan","group":"Basics","start":"Middle fingertip","end":"Opposite middle fingertip","use":"Reach relative to height","avoid":"Keep arms level without forcing the shoulders","steps":["Stand with your back against a wall.","Extend both arms horizontally at shoulder height.","Keep elbows straight.","Extend the fingers naturally.","Measure the straight-line distance between the tips of both middle fingers."],"both":false,"kind":"base"},
  {"id":"upper","name":"Upper arm length","group":"Arm lengths","start":"Outer shoulder (acromion)","end":"Outer elbow (lateral epicondyle)","use":"Upper arm in reach estimates and curl diagrams","avoid":"Bridge the landmarks rather than tracing the biceps","steps":["Locate the hard bony point at the outer top of your shoulder.","Locate the bony prominence on the outside of your elbow.","Allow your upper arm to rest naturally alongside your torso.","Measure the straight-line distance between these two landmarks.","Repeat on the opposite arm."],"both":true,"kind":"segment"},
  {"id":"fore","name":"Forearm length","group":"Arm lengths","start":"Outer elbow","end":"Thumb-side wrist (radial styloid)","use":"Estimate reach for curls and extensions","avoid":"Avoid the little-finger side of the wrist","steps":["Bend your elbow approximately 90 degrees.","Keep your wrist straight.","Locate the bony prominence on the outside of your elbow.","Locate the bony prominence on the thumb side of your wrist.","Measure the straight-line distance between these points.","Repeat on the other side."],"both":true,"kind":"segment"},
  {"id":"elbow","name":"Elbow to grip","group":"Arm lengths","start":"Elbow axis from the side","end":"Handle center","use":"Direct lever for curls and extensions","avoid":"Keep the wrist neutral and stop at the handle center","steps":["Hold a lightweight dumbbell, dowel, or similar cylindrical handle.","Bend your elbow to approximately 90 degrees.","Keep your wrist neutral.","Locate the estimated elbow joint axis from the side.","Measure the straight-line distance from that axis to the centerline of the handle in your palm.","Repeat for both arms."],"both":true,"kind":"segment"},
  {"id":"reach","name":"Total arm length","group":"Arm lengths","start":"Outer shoulder","end":"Middle fingertip","use":"Reach and segment cross-checks","avoid":"Keep the elbow straight without leaning","steps":["Extend your arm comfortably.","Keep the elbow straight.","Maintain a neutral wrist.","Measure from the outer shoulder landmark to the tip of the middle finger.","Repeat on both sides."],"both":true,"kind":"segment"},
  {"id":"grip","name":"Shoulder to grip","group":"Arm lengths","start":"Outer shoulder","end":"Handle center","use":"Straight-arm raises and modeled pull or press travel","avoid":"Keep the elbow straight and measure to the handle axis","steps":["Hold a lightweight handle with a conventional grip.","Extend your arm comfortably.","Keep the elbow straight without forcing hyperextension.","Measure from the outer shoulder landmark to the center of the handle.","Repeat on the opposite arm."],"both":true,"kind":"segment"},
  {"id":"hand","name":"Hand length","group":"Hand & wrist","start":"Base wrist crease","end":"Middle fingertip","use":"Estimate grip offset using half the hand","avoid":"Keep the fingers together without stretching","steps":["Open your hand.","Hold your fingers straight and together.","Measure from the wrist crease at the base of your palm to the middle fingertip.","Repeat on both hands."],"both":true,"kind":"segment"},
  {"id":"palm","name":"Palm width","group":"Hand & wrist","start":"Index knuckle edge","end":"Little finger knuckle edge","use":"Grip fit reference","avoid":"Exclude the thumb","steps":["Open your hand.","Keep your fingers together.","Measure across the widest part of your palm at the knuckles.","Exclude the thumb."],"both":true,"kind":"segment"},
  {"id":"breadth","name":"Shoulder width","group":"Torso dimensions","start":"Left acromion","end":"Right acromion","use":"Grip spacing and equipment reference","avoid":"Avoid following the upper back","steps":["Stand upright with shoulders relaxed.","Locate the outer bony points of both shoulders.","Have another person measure the straight horizontal distance between them.","Use a rigid measuring device where possible.","Do not follow the curve of the back."],"both":false,"kind":"segment"},
  {"id":"torso","name":"Torso length","group":"Torso dimensions","start":"Outer hip (greater trochanter)","end":"Outer shoulder","use":"Trunk geometry for squats and hinges","avoid":"Use the shoulder on the same side","steps":["Stand upright in a neutral position.","Locate the greater trochanter, the bony prominence on the outside of your upper thigh near the hip.","Locate the outer shoulder landmark.","Measure the straight-line distance between them on the same side.","Repeat if necessary."],"both":false,"kind":"segment"},
  {"id":"seated","name":"Seated height","group":"Torso dimensions","start":"Firm seat","end":"Crown","use":"Seated proportions and equipment fit","avoid":"Do not include chair height","steps":["Sit upright on a firm, flat surface against a wall.","Maintain a natural upright posture.","Keep your head level.","Measure vertically from the seating surface to the top of your head."],"both":false,"kind":"segment"},
  {"id":"thigh","name":"Thigh length","group":"Leg lengths","start":"Outer hip (greater trochanter)","end":"Outer knee (lateral epicondyle)","use":"Thigh segment in hip and squat models","avoid":"Keep both landmarks on the outside","steps":["Locate the prominent bone on the outside of the hip.","Locate the bony prominence on the outside of the knee.","Maintain a comfortable, consistent leg position.","Measure the straight-line distance between the two points.","Repeat on both legs."],"both":true,"kind":"segment"},
  {"id":"shin","name":"Lower leg length","group":"Leg lengths","start":"Outer knee","end":"Outer ankle (lateral malleolus)","use":"Shank in squat geometry and knee pad estimates","avoid":"Stop at the ankle bone, above the sole","steps":["Sit with your knee bent approximately 90 degrees.","Locate the outer bony point of your knee.","Locate the outer ankle bone.","Measure the straight-line distance between these landmarks.","Repeat on the other leg."],"both":true,"kind":"segment"},
  {"id":"leg","name":"Functional leg length","group":"Leg lengths","start":"Outer hip","end":"Floor","use":"Standing height reference only","avoid":"Use a vertical line with both feet flat","steps":["Stand upright with feet flat.","Locate the greater trochanter near the outer hip.","Measure vertically from the hip landmark to the floor.","Record both sides if desired."],"both":true,"kind":"segment"},
  {"id":"inseam","name":"Inseam","group":"Leg lengths","start":"Top of level book","end":"Floor","use":"Equipment sizing","avoid":"Avoid tilting the book or rising onto toes","steps":["Stand barefoot against a wall.","Place a flat book comfortably between the legs at crotch height.","Keep the book level.","Measure vertically from the floor to its upper edge."],"both":false,"kind":"segment"},
  {"id":"foot","name":"Foot length","group":"Foot & ankle","start":"Back of heel","end":"Longest toe","use":"Footwear and stance reference","avoid":"Measure the longest toe even if it is the second","steps":["Stand barefoot on a sheet of paper.","Distribute bodyweight evenly.","Mark the back of the heel.","Mark the tip of the longest toe.","Measure the distance between marks.","Repeat on both feet."],"both":true,"kind":"segment"},
  {"id":"ankleArm","name":"Ankle to forefoot","group":"Foot & ankle","start":"Ankle axis projection","end":"Ball of foot","use":"Reference radius for a calf raise","avoid":"Measure horizontally. Pressure can shift during a raise","steps":["Stand with your foot flat.","Locate the ankle joint region from the side.","Identify the ball of your foot beneath the forefoot.","Measure the approximate horizontal distance between these points."],"both":true,"kind":"segment"},
  {"id":"neck","name":"Neck","group":"Upper body","start":"Below larynx","end":"Level loop","use":"Track neck circumference","avoid":"Keep the tape loose enough to avoid pressure","steps":["Stand upright with your head level.","Wrap the tape around the neck immediately below the Adam's apple.","Keep the tape approximately horizontal.","Avoid tightening the tape."],"both":false,"kind":"loop"},
  {"id":"shoulders","name":"Shoulders","group":"Upper body","start":"Widest deltoid line","end":"Around both shoulders","use":"Shoulder-to-waist ratio","avoid":"Relax shoulders and ask for help","steps":["Stand upright.","Relax your shoulders and arms.","Wrap the tape around the widest portion of both deltoids, upper chest, and upper back.","Keep the tape level.","Have another person assist if possible."],"both":false,"kind":"loop"},
  {"id":"chest","name":"Chest · relaxed","group":"Upper body","start":"Mid chest","end":"Same level across back","use":"Chest-to-waist ratio and press trends","avoid":"Avoid inhaling or lifting the chest","steps":["Stand naturally upright.","Place the measuring tape around the chest at a consistent mid-chest landmark.","Keep the tape horizontal across the back.","Relax the arms.","Measure after a normal exhalation."],"both":false,"kind":"loop"},
  {"id":"relaxed","name":"Upper arm · relaxed","group":"Arms","start":"Shoulder–elbow midpoint","end":"Perpendicular loop","use":"Resting arm trend and curl comparison","avoid":"Keep the biceps relaxed","steps":["Identify the midpoint between the shoulder and elbow.","Allow the arm to hang naturally.","Wrap the measuring tape perpendicular to the upper arm.","Avoid flexing.","Record each side separately."],"both":true,"kind":"loop"},
  {"id":"flexed","name":"Upper arm · flexed","group":"Arms","start":"Largest flexed section","end":"Perpendicular loop","use":"Flexed arm trend and curl comparison","avoid":"Avoid compressing the arm","steps":["Raise your upper arm comfortably.","Bend your elbow approximately 90 degrees.","Flex your biceps.","Measure around the largest circumference of the upper arm.","Avoid compressing the tissue.","Repeat on the opposite side."],"both":true,"kind":"loop"},
  {"id":"foreG","name":"Forearm","group":"Arms","start":"Widest relaxed section","end":"Perpendicular loop","use":"Forearm development trend","avoid":"Avoid gripping tightly","steps":["Extend your arm comfortably.","Keep the hand and forearm relaxed.","Wrap the tape around the widest portion of the forearm.","Keep the tape perpendicular to the forearm.","Repeat on both sides."],"both":true,"kind":"loop"},
  {"id":"wrist","name":"Wrist","group":"Arms","start":"Narrowest wrist","end":"Level loop","use":"Wrist trend and equipment reference","avoid":"Relax the hand and avoid the bony flare","steps":["Wrap the tape around the narrowest portion of the wrist near the wrist bones.","Keep the hand relaxed.","Do not compress the skin.","Measure both wrists."],"both":true,"kind":"loop"},
  {"id":"waist","name":"Waist","group":"Torso","start":"Lowest rib–hip crest midpoint","end":"Horizontal loop","use":"Waist trend and descriptive ratios","avoid":"Do not substitute the navel","steps":["Stand naturally upright.","Locate the midpoint between the lowest palpable rib and the top of the hip bone.","Wrap the tape horizontally around the waist.","Relax the abdomen.","Measure after a normal exhalation."],"both":false,"kind":"loop"},
  {"id":"navel","name":"Abdomen","group":"Torso","start":"Navel","end":"Horizontal loop","use":"Abdominal trend at a repeatable level","avoid":"Avoid pulling the stomach in","steps":["Stand upright.","Position the measuring tape horizontally at navel height.","Relax your abdomen.","Measure after a normal exhalation."],"both":false,"kind":"loop"},
  {"id":"hips","name":"Hips & glutes","group":"Torso","start":"Widest buttock line","end":"Horizontal loop","use":"Hip circumference over time","avoid":"Keep the tape level behind you","steps":["Stand with your feet together.","Wrap the tape around the widest portion of the buttocks.","Keep the measuring tape horizontal.","Maintain a relaxed posture."],"both":false,"kind":"loop"},
  {"id":"upperG","name":"Upper thigh","group":"Lower body","start":"Just below gluteal fold","end":"Perpendicular loop","use":"Thigh trend and squat comparison","avoid":"Mark the same distance below the fold","steps":["Stand naturally with weight evenly distributed.","Position the tape immediately below the gluteal fold at a consistent marked distance.","Keep the tape perpendicular to the thigh.","Relax the quadriceps.","Measure both legs."],"both":true,"kind":"loop"},
  {"id":"midG","name":"Mid-thigh","group":"Lower body","start":"Hip crease–kneecap midpoint","end":"Perpendicular loop","use":"Thigh trend and squat comparison","avoid":"Use the upper edge of the kneecap","steps":["Locate the midpoint between the front hip crease and the upper edge of the kneecap.","Wrap the tape around the thigh at this point.","Keep the leg relaxed.","Repeat on both sides."],"both":true,"kind":"loop"},
  {"id":"calf","name":"Calf","group":"Lower body","start":"Widest calf","end":"Level loop","use":"Calf trend and raise comparison","avoid":"Distribute weight evenly","steps":["Stand naturally with weight distributed evenly.","Locate the widest portion of the calf.","Wrap the measuring tape horizontally around it.","Keep the calf relaxed.","Repeat on both sides."],"both":true,"kind":"loop"},
  {"id":"ankle","name":"Ankle","group":"Lower body","start":"Narrowest point above ankle","end":"Level loop","use":"Ankle circumference over time","avoid":"Avoid the ankle bones","steps":["Locate the narrowest portion of the lower leg immediately above the ankle bones.","Wrap the tape around this location.","Keep the muscles relaxed.","Record each side separately."],"both":true,"kind":"loop"},
  {"id":"expanded","name":"Chest · expanded","group":"Upper body","start":"Mid chest","end":"Same level across back","use":"Separate expanded chest trend","avoid":"Use the same comfortable inspiration each time","steps":["Stand upright with relaxed shoulders.","Place the tape level at the same line as the relaxed chest reading.","Breathe in comfortably, without straining.","Read the tape at that point and breathe normally."],"both":false,"kind":"loop"}
 ];
 const fields=Object.fromEntries(list.map(x=>[x.id,x]));
 const sides=d=>d.both?['Left','Right']:[''];
 const factors={cm:1,mm:.1,in:2.54,ft:2.54,kg:1,lb:.45359237};
 function parse(value,u){
  let s=String(value??'').trim().replace(/[′’]/g,"'").replace(/[″”]/g,'"').replace(',','.');
  if(!s)return null;
  if(!Object.hasOwn(factors,u))throw Error('Choose a unit.');
  const bad=()=>{throw Error('Use a positive number. For inches try 12 1/2 or 5′ 10″.')};
  let v=0;
  if(u==='ft'||u==='in'){
   s=s.replace(/\s*(?:"|in)$/i,'').replace(/feet|ft/gi,"'").trim();
   const m=s.match(/^(\d+)\s*'\s*(.*)$/);
   if(m){v=12*Number(m[1]);s=m[2]||'0'}
   const f=s.match(/^(?:(\d+)[ -]+)?(\d+)\/(\d+)$/);
   if(f){if(!+f[3]||(+f[2]>=+f[3]&&f[1]))bad();s=String(+(f[1]||0)+(+f[2]/+f[3]))}
   if(m&&+s>=12)bad()
  }
  if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))bad();
  let n=(v+Number(s))*factors[u];
  if(!Number.isFinite(n)||n<.01||n>1000)bad();
  return +n.toFixed(7)
 }
 const round=n=>+n.toFixed(2);
 function display(v,u,diff=false){
  if(!Number.isFinite(v))return '—';
  const q=round(v/factors[u]);
  if(u==='ft'&&!diff)return Math.floor(q/12)+'′ '+round(q%12)+'″';
  return (diff&&q>0?'+':'')+q+' '+(u==='ft'?'in':u)
 }
 function average(a){
  let v=a.filter(x=>x!=null);
  if(!v.length||v.some(x=>!Number.isFinite(x)||x<=0))throw Error('Enter at least one reading.');
  return {value:+(v.reduce((a,b)=>a+b)/v.length).toFixed(7),spread:Math.max(...v)-Math.min(...v)}
 }
 const init=()=>({version:1,dominant:'',entries:[],analyses:[]});
 const dateOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 function valid(b){
  if(b==null)return true;
  const num=x=>Number.isFinite(x)&&x>0&&x<=1000;
  return (b.mass==null||['kg','lb'].includes(b.mass))&&(b.length==null||['in','ft','cm','mm'].includes(b.length))&&b.version===1&&['','Left','Right'].includes(b.dominant)&&Array.isArray(b.entries)&&Array.isArray(b.analyses)&&
   b.entries.every(x=>x&&Object.hasOwn(fields,x.type)&&sides(fields[x.type]).includes(x.side)&&num(x.value)&&dateOK(x.date)&&
   typeof x.time==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/.test(x.time)&&typeof x.notes==='string'&&x.notes.length<=600&&
   typeof x.id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x.id)&&(x.spread==null||x.spread===0||num(x.spread)||x.spread>0&&x.spread<.01&&Number.isFinite(x.spread)))&&
   new Set(b.entries.map(x=>x.id)).size===b.entries.length&&
   b.analyses.every(x=>x&&x.version===1&&typeof x.exercise==='string'&&dateOK(x.date)&&dateOK(x.asOf)&&['kg','lb'].includes(x.unit)&&['Left','Right'].includes(x.side)&&Number.isInteger(x.reps)&&x.reps>0&&x.reps<=10000&&Number.isFinite(x.load)&&x.load>=0&&x.settings&&x.reference&&typeof x.assumptions==='string'&&x.outputs&&Array.isArray(x.inputs)&&Array.isArray(x.curve)&&x.curve.length<=1001&&x.curve.every(Number.isFinite)&&Array.isArray(x.manual)&&x.manual.every(k=>['arm','length','travel'].includes(k))&&x.inputs.every(i=>i&&Object.hasOwn(fields,i.type)&&sides(fields[i.type]).includes(i.side)&&num(i.value)&&dateOK(i.date)))
 }
 const sorted=rows=>rows.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const series=(p,id,side='',to='9999-12-31',from='0001-01-01')=>sorted((p?.entries||[]).filter(x=>x.type===id&&x.side===side&&x.date<=to&&x.date>=from));
 const days=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
 function summary(rows){
  const a=rows[0],b=rows.at(-1);if(!a)return null;
  const change=b.value-a.value,t=days(a.date,b.date);
  return {first:a.value,current:b.value,previous:rows.at(-2)?.value,change,percent:a.value>0?100*change/a.value:null,monthly:t>0?change*30.4375/t:null,n:rows.length,small:Math.abs(change)<=Math.max(a.spread||0,b.spread||0)}
 }
 function rolling(rows){
  const byDay=new Map();
  for(const x of rows){if(!byDay.has(x.date))byDay.set(x.date,[]);byDay.get(x.date).push(x.value)}
  const a=Array.from(byDay,([date,v])=>({date,value:average(v).value}));
  return a.map((x,i)=>({date:x.date,value:average(a.slice(Math.max(0,i-6),i+1).filter(y=>days(y.date,x.date)<7).map(y=>y.value)).value}))
 }
 const diff=(l,r)=>l>0&&r>0?{gap:Math.abs(l-r),percent:200*Math.abs(l-r)/(l+r)}:null;
 function save(p,entries,edit){
  const next={...p,entries:p.entries.slice()};
  for(const entry of entries){
   if(entry.value==null)continue;
   if(edit){const i=next.entries.findIndex(x=>x.id===edit);if(i<0)throw Error('Record no longer available.');next.entries[i]={...entry,id:edit}}
   else next.entries.push(entry)
  }
  if(!valid(next))throw Error('Check the date, time and measurements.');
  return next
 }
 const needed=m=>m.joint==='Elbow'?['elbow','fore','hand','upper']:m.joint==='Shoulder'||['row','over','press','down'].includes(m.family)?['grip','upper','elbow','fore','hand',...m.family==='press'?['breadth']:[]]:m.joint==='Knee'?['shin','thigh']:m.kind==='hip'?['thigh','shin','torso',...(m.family==='hinge'?['grip','upper','elbow','fore','hand']:[])]:m.family==='calf'?['ankleArm']:m.family==='hip'?['torso','thigh']:[];
 function resolve(p,m,side,date,base,enabled=()=>true){
  const inputs=[],refs={},values={...base},changed=[];
  const get=id=>{
   if(!enabled(fields[id]))return;
   const x=series(p,id,fields[id].both?side:'',date).at(-1);
   if(x&&!inputs.includes(x))inputs.push(x);
   return x?.value/100||undefined
  };
  const put=(key,value,source)=>{values[key]=value;refs[key]=source;changed.push(key)};
  const pair=(a,b,scale=1)=>{
   const n=inputs.length,first=get(a),last=b();
   if(first&&last)return first+last*scale;
   inputs.length=n;return 0
  };
  const elbow=()=>get('elbow')||pair('fore',()=>get('hand'),.5);
  const reach=()=>get('grip')||pair('upper',elbow);
  if(m.kind==='arc'){
   const direct=get(({Elbow:'elbow',Shoulder:'grip',Knee:'shin'})[m.joint]);
   const len=m.joint==='Elbow'?elbow():m.joint==='Shoulder'?reach():direct*.9;
   if(len)put('length',len,m.joint==='Knee'?'Derived · pad at 90% of shank':direct?'Measured':'Derived · segment sum');
   else{
    const h=get('height');
    if(h&&(h<1.2||h>2.4))inputs.pop();
    if(h>=1.2&&h<=2.4)put('length',h*({Elbow:.2,Shoulder:.386,Knee:.2214}[m.joint]),'Estimated from height')
   }
   const proximal=m.joint==='Elbow'?get('upper'):m.joint==='Knee'?get('thigh'):null;
   if(proximal)values.proximal=proximal
  }else if(m.kind==='hip'){
   const hinge=m.family==='hinge',a=get('thigh'),b=get('shin'),c=get('torso'),d=hinge?reach():0;
   if(a||b||c||d){
    const dims={thigh:a||.44,shin:b||.43,torso:c||.55,grip:d||.68,hinge,partial:/romanian|rack_pull|block_pull/.test(m.id)};
    const start=pose(dims,0),end=pose(dims,1);
    if(start.y<end.y&&start.x>start.hx){
     values.chain=dims;put('arm',start.x-start.hx,'Derived · linked segments');put('travel',end.y-start.y,'Derived · linked segments')
    }
   }
  }else if(m.kind==='line'){
   if(['row','over','press','down'].includes(m.family)){
    const length=reach();if(length)put('travel',base.travel*length/.68,'Estimated · reach-scaled path')
   }else if(m.family==='calf'){
    const a=get('ankleArm');if(a)put('travel',a*Math.sin(Math.PI/6),'Estimated · 30° foot rotation')
   }else if(m.family==='hip'){
    const t=get('thigh'),b=get('torso');if(t&&b)put('travel',base.travel*(t+b)/.99,'Estimated · thigh and torso scale')
   }
  }
  if(!changed.length&&!values.proximal)inputs.length=0;
  return {values,refs,changed,inputs:inputs.map(({date,type,value,side})=>({date,type,value,side}))}
 }
 // Sagittal chain from a fixed ankle. Angles are illustrative, not fitted from the user.
 function pose(c,t){
  const k=1-t,r=Math.PI/180,hinge=c.hinge;
  const sh=(hinge?10:24)*r*k,th=(hinge?(c.partial?27:46):76)*r*k,tr=(hinge?58:38)*r*k;
  const kx=c.shin*Math.sin(sh),ky=c.shin*Math.cos(sh);
  const hx=kx-c.thigh*Math.sin(th),hy=ky+c.thigh*Math.cos(th);
  const sx=hx+c.torso*Math.sin(tr),sy=hy+c.torso*Math.cos(tr);
  return {kx,ky,hx,hy,sx,sy,x:sx,y:sy-(hinge?c.grip:0)}
 }
 return {list,fields,sides,factors,round,parse,display,average,valid,init,dateOK,sorted,series,summary,days,rolling,diff,save,resolve,pose,needed}
})();

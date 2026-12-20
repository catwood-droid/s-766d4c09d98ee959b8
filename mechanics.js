'use strict';
// SI coordinates. +x is right, +y is up. Angles are absolute in the diagram plane.
// Defaults are illustrative setup geometry, not normative joint ranges.
const Mechanics=(()=>{
 const rad=Math.PI/180;
 const anchors={Low:[.68,-1.05],Middle:[1.1,.1],High:[.85,1.15],Behind:[-.55,-1.05]};
 function model(e){
  const id=e.id,p=e.pattern,t=e.tools[0];
  const db=t==='Dumbbell',cable=t==='Cable',machine=['Machine','Smith machine'].includes(t);
  const free=['Dumbbell','Barbell','EZ-bar','Trap bar','Plate','Kettlebell','Weighted vest'].includes(t)&&!e.tools.includes('Landmine attachment')&&!e.tools.includes('Wrist roller');
  const single=db&&!['overhead_dumbbell_extension','goblet_squat'].includes(id)||e.side==='Unilateral'||/single_arm|single_leg/.test(id);
  const desc={id,db,cable,machine,free,single,kind:'basic',family:p,source:db?'Per dumbbell':cable?'Stack mass':machine?'Displayed load':'External load'};
  if(e.custom||/landmine|upright_row|meadows_row/.test(id)||e.measure==='band'||e.measure==='assist'||(!cable&&!free&&!machine))return {...desc,kind:/plank|wall_sit|hollow_body_hold/.test(id)&&e.measure==='time'?'hold':'basic',free:false,cable:false,machine:false};
  const arc=(joint,name,start,end,length,anchor='Low')=>({...desc,kind:'arc',joint,name,start,end,length,anchor});
  const line=(name,travel,orientation=90,anchor='Low')=>({...desc,kind:'line',name,travel,orientation,anchor});
  if(id==='weighted_push_up')return desc;
  if(['time','distance','hold','reps'].includes(e.measure))return {...desc,kind:e.measure==='hold'?'hold':'basic'};
  if(p==='curl'&&!/drag|cross_body/.test(id)){
   const a=/preacher|spider/.test(id)?-48:id.includes('incline')?-105:id.includes('high')?2:-80;
   return arc('Elbow','Elbow flexion',a,a+125,.34,id.includes('bayesian')?'Behind':id.includes('high')?'High':'Low')
  }
  if(p==='raise'&&!/side_lying/.test(id))return arc('Shoulder',/front/.test(id)?'Shoulder flexion':'Shoulder abduction',-85,5,.63,/behind|lateral/.test(id)?'Behind':'Low');
  if(p==='extend'){
   if(/overhead|skull/.test(id))return arc('Elbow','Overhead extension',210,96,.34,'Behind');
   if(/kickback/.test(id))return arc('Elbow','Elbow extension',-95,-172,.34,'Low');
   return arc('Elbow','Elbow extension',15,-80,.34,'High')
  }
  if(/^(single_leg_extension|leg_extension|cable_knee_extension)$/.test(id))return arc('Knee','Knee extension',-90,-5,.38,'Behind');
  if(p==='legcurl'&&machine)return arc('Knee','Knee flexion',-10,-95,.38,'Low');
  if(p==='squat'&&!/leg_press|landmine|belt|pendulum|hack/.test(id)||p==='hinge'&&/deadlift|rack_pull|block_pull/.test(id)){
   const hinge=p==='hinge';
   return {...desc,kind:'hip',joint:'Hip',name:hinge?'Hip hinge':'Squat',arm:hinge?.24:.16,travel:hinge?(id.includes('romanian')?.4:.54):.46}
  }
  if(p==='press')return line('Horizontal press',.38,cable?0:90,cable?'Behind':'Low');
  if(p==='over')return line('Vertical press',.46,90,'Low');
  if(p==='row')return line('Horizontal pull',.36,cable?180:90,id.includes('high')?'High':'Middle');
  if(p==='down'&&/pulldown/.test(id))return line('Vertical pull',.5,-90,'High');
  if(p==='calf')return line('Ankle plantarflexion',.07);
  if(p==='hip'&&/thrust|bridge/.test(id))return line('Hip extension',.24);
  if(p==='shrug')return line('Shoulder elevation',.09);
  return desc
 }
 function defaults(e,height,ratio){
  const m=model(e),H=height>=120&&height<=240?height/100:null;
  // Drillis & Contini. Grip at half-hand and pad at 90% shank are assumptions.
  const length=H&&m.kind==='arc'?H*({Shoulder:.186+.146+.054,Elbow:.146+.054,Knee:.246*.9}[m.joint]):m.length;
  const bench=e.id.includes('incline')?30:e.id.includes('decline')?-15:0;
  const anchor=m.anchor||'Low';
  return {length:length?+length.toFixed(4):null,start:m.start,end:m.end,arm:m.arm,travel:m.travel,bench,anchor,ax:anchors[anchor][0],ay:anchors[anchor][1],
   ratio:ratio>0&&ratio<=50?ratio:1,seconds:1.5,resolution:160,force:null,angle:null,range:100}
 }
 function run(e,w,reps,u='lb',settings={}){
  const m=model(e),c={...defaults(e),...settings};
  const finite=Number.isFinite;
  if(![w,reps,c.seconds,c.resolution,c.ratio,c.range].every(finite)||w<0||w>100000||!Number.isInteger(reps)||reps<1||reps>10000||!['kg','lb'].includes(u)||c.seconds<=0||c.ratio<=0||!Number.isInteger(c.resolution)||c.resolution<10||c.resolution>1000||c.range<=0||c.range>100)throw Error('Check the load, count and model settings.');
  const mass=Physics.force(w,u);
  const force=c.force??(m.cable?mass/c.ratio:m.free?mass:null);
  const basic={m,c,force,level:force>0?2:1,rows:[]};
  if(!force||m.kind==='basic'||m.kind==='hold')return basic;
  if(!finite(force)||force<=0||force>1e7)throw Error('Use a positive external force.');
  const arc=m.kind==='arc',hip=m.kind==='hip';
  if(arc&&(!(c.length>0)||c.start===c.end||Math.abs(c.start-c.end)>360))throw Error('Use a positive length and two distinct angles within one turn.');
  if(!arc&&!(c.travel>0)||hip&&!(c.arm>=0))throw Error('Check the reference path.');
  const n=c.resolution,rows=[],span=(c.end-c.start)*rad*c.range/100;
  const orientation=((m.family==='press'&&m.free)?90-c.bench:m.orientation||90)*rad;
  let positive=0,travel=0;
  for(let i=0;i<=n;i++){
   const t=i/n*c.range/100,a=arc?(c.start+(c.end-c.start)*t)*rad:null;
   let x=0,y=0,px=0,py=0;
   if(arc){x=c.length*Math.cos(a);y=c.length*Math.sin(a)}
   else if(hip&&c.chain){
    const q=BodyData.pose(c.chain,t);x=q.x;y=q.y;px=q.hx;py=q.hy
   }else if(hip){y=c.travel*t;px=-c.arm*(1-t);py=y+(m.family==='hinge'?.32:-.36)}
   else{x=c.travel*t*Math.cos(orientation);y=c.travel*t*Math.sin(orientation)}
   // For a machine the optional supplied endpoint load opposes travel.
   let dx=0,dy=-1;
   if(c.angle!=null){dx=Math.cos(c.angle*rad);dy=Math.sin(c.angle*rad)}
   else if(m.cable){
    const dist=Math.hypot(c.ax-x,c.ay-y);
    if(!(dist>.01))throw Error('Place the anchor outside the handle path.');
    dx=(c.ax-x)/dist;dy=(c.ay-y)/dist
   }else if(m.machine){
    if(arc){dx=Math.sign(span)*Math.sin(a);dy=-Math.sign(span)*Math.cos(a)}
    else{dx=-Math.cos(orientation);dy=-Math.sin(orientation)}
   }
   const cross=(x-px)*dy-(y-py)*dx;
   const arm=arc||hip?Math.abs(cross):null,tau=arm==null?null:arm*force;
   const prev=rows.at(-1);
   if(prev){
    const sx=x-prev.x,sy=y-prev.y;
    travel+=arc?Math.abs(span/n)*c.length:Math.hypot(sx,sy);
    // Arc drive work = -integral(tau_external d angle). Moving hip is not a fixed pivot.
    const delta=arc?-force*(cross+prev.cross)*span/(2*n):-force*((dx+prev.dx)*sx+(dy+prev.dy)*sy)/2;
    positive+=Math.max(0,delta)
   }
   if(![x,y,dx,dy,travel,positive,cross].every(finite))throw Error('Check the geometry and force.');
   rows.push({p:i/n*100,x,y,px,py,dx,dy,cross,force,angle:arc?a/rad:null,arm,tau,travel,work:positive})
  }
  const result={...basic,rows,level:arc?4:hip?3:2,travel,positive,set:positive*reps,power:positive/c.seconds};
  if(arc||hip){
   result.peak=rows.reduce((a,b)=>a.tau>=b.tau?a:b);
   result.min=rows.reduce((a,b)=>a.tau<=b.tau?a:b);
   result.avg=rows.reduce((v,r,i)=>v+(i&&i<n?1:.5)*r.tau,0)/n
  }
  return result
 }
 return {model,defaults,run,anchors}
})();


'use strict';
const curveExamples={'Dumbbell curl':[-80,55,-90],'Dumbbell lateral raise':[-90,0,-90],'Cable lateral raise':[-90,25,-90,-.7,-.9],'Cable curl':[-75,60,-90,1,-1.2],'Dumbbell fly':[5,90,-90],'Leg extension':[-90,0,-90],'Triceps extension':[20,100,-90]};
function geometry(force,r,angle,direction,anchor){
 const a=angle*Math.PI/180,x=r*Math.cos(a),y=r*Math.sin(a);
 const theta=anchor?Math.atan2(anchor[1]-y,anchor[0]-x):direction*Math.PI/180;
 if(anchor&&Math.hypot(anchor[1]-y,anchor[0]-x)<1e-8)throw Error('Move the anchor away from the handle.');
 const dx=Math.cos(theta),dy=Math.sin(theta),arm=x*dy-y*dx;
 return {x,y,dx,dy,arm,tau:arm*force,px:x-(x*dx+y*dy)*dx,py:y-(x*dx+y*dy)*dy}
}
function diagram(p,r,anchor){
 const scale=120/Math.max(r,...(anchor||[]).map(Math.abs)),x=v=>220+v*scale,y=v=>170-v*scale;
 const line=(a,b,c,d,style)=>`<path d="M${x(a)} ${y(b)}L${x(c)} ${y(d)}" ${style}/>`;
 return `<svg viewBox="0 0 440 330" class="labplot" role="img" aria-label="Position in blue, perpendicular arm in teal, applied force in red"><defs><marker id="arrow" orient="auto" markerWidth="6" markerHeight="6" refX="5" refY="3"><path d="M0 0L6 3 0 6" fill="#df3652"/></marker></defs>
 <path d="M60 170H380 M220 35V305" stroke="#cdd6ed" stroke-dasharray="5"/>
 ${line(0,0,p.x,p.y,'stroke="#243bea" stroke-width="9" stroke-linecap="round"')}
 ${line(p.x,p.y,p.px,p.py,'stroke="#7881a3" stroke-dasharray="3"')}
 ${line(0,0,p.px,p.py,'stroke="#0a9e75" stroke-width="4"')}
 ${anchor?line(p.x,p.y,...anchor,'stroke="#596483" stroke-dasharray="4"'):''}
 ${line(p.x,p.y,p.x+p.dx*42/scale,p.y+p.dy*42/scale,'stroke="#df3652" marker-end="url(#arrow)" stroke-width="4"')}
 <circle cx="220" cy="170" r="9" fill="#111939"/><text x="228" y="194">Pivot</text></svg>`
}
function curve(data,labels){
 const max=best(data.flat().map(v=>Math.abs(v)))||1,colors=['#243bea','#d23d60','#09966d','#bd631c','#7825bb','#18658f','#101830'];
 return `<svg viewBox="0 0 450 170" class="plot" role="img" aria-label="${esc(labels.join(', '))}"><path d="M18 10V150H440" stroke="#9cabcb" fill="none"/>${data.map((v,j)=>'<polyline fill="none" stroke="'+colors[j]+'" stroke-width="3" points="'+v.map((x,i)=>(18+415*i/(v.length-1))+','+(150-135*Math.abs(x)/max)).join(' ')+'"/>').join('')}</svg>`+flex(labels.map((l,i)=>'<small><i class="dot" style="background:'+colors[i]+'"></i>'+esc(l)+'</small>').join(''))
}
function modelTable(set,actual){
 const v=all(set),a=v.slice().sort((a,b)=>a-b);
 return stats({Mean:fmt(mean(v)),Median:fmt(a[3]),Spread:fmt(a[6]-a[0])})+Object.entries(set).map(([name,x])=>'<div class="bar statline"><b>'+name+'</b><span>'+fmt(x)+'</span>'+(actual?'<small>Δ '+fmt(x-actual)+' · abs '+fmt(Math.abs(x-actual))+' · '+fmt(100*Math.abs(x-actual)/actual)+'%</small>':'')+'</div>').join('')
}
function evaluation(name,device){
 const pairs=[];
 for(const r of sessions(name,device)){
 const actual=best(r.sets.filter(s=>s.tested&&s.r===1&&!s.mode).map(s=>s.w)),set=r.sets.find(s=>!s.mode&&s.r>=2&&s.r<=10);
 if(actual&&set)pairs.push([Physics.models(set.w,set.r),actual])
 }
 return note(pairs.length+' matched sessions · '+unit()+'. The first working set of 2–10 reps is paired with the heaviest explicitly tested single in that session at the same station. A small or fatigued sample may mislead.')+(pairs.length>=3?Object.keys(pairs[0][0]).map(k=>{
 const v=Physics.errors(pairs.map(([p,y])=>[p[k],y]));
 return box(k,stats({'Mean absolute error':fmt(v.MAE),RMSE:fmt(v.RMSE),'Bias · predicted − actual':fmt(v.bias),'Mean absolute % error':fmt(v.MAPE)+'%'}))
 }).join(''):note('At least three paired sessions are required. Mark genuine tested singles in the workout logger.'))
}
function engineeringTools(){
 const ids=Customize.labIds.map((_,i)=>i).filter(i=>feature(Customize.labIds[i]));
 if(!ids.length)return panel('Setbook Lab',note('Select a calculator to begin.')+act('layout','Customize Setbook'));
 panel('Engineering tools',box('Tools',select('tool','Calculator',['Joint torque','Resistance curves','Mechanical work','Mechanical power','Pulley ratio','1RM equations','Personal model errors'].filter((_,i)=>ids.includes(i))))+'<div id="labBody"></div>',feature('mechanics')?act('tab:lab','← Exercises','soft'):'');
 function setup(){
 const k=ids[$('tool').selectedIndex],force=num('force','Resistance',20,.0001)+select('forceU','Mass or force',['kg','lb','N','lbf']),length=select('lengthU','Distance unit',['m','cm','in','ft']),radius=num('radius','Segment length',.35,.0001),angle=num('angle','Segment angle °',-30,-360,360),dir=num('direction','Force direction °',-90,-360,360);
 let form;
 if(k<2)form=(k?select('exampleCurve','Example',Object.keys(curveExamples)):'')+cols(force+radius+length+angle+dir+num('minA','From °',-80,-360,360)+num('maxA','Through °',55,-360,360))+'<input class="wide" id="scrub" aria-label="Segment angle" type="range" min="-80" max="55" value="-30">'+check('cable','Pull toward a fixed anchor',false)+'<div id="anchors" hidden>'+cols(num('ax','Anchor x',-.7,-500,500)+num('ay','Anchor y',-.9,-500,500))+'</div>';
 if(k===2||k===3)form=cols(force+num('displacement',k===3?'Vertical rise':'Displacement',.5,.0001)+length+(k===3?num('duration','Concentric seconds',1,.001):num('theta','Force to travel angle °',0,0,180)+num('nrep','Reps',8,1,10000,1)+num('nset','Sets',3,1,1000,1)));
 if(k===4)form=cols(force+num('ratio','Travel ratio · handle / stack',2,.01,100)+num('travel','Stack rise · m',.25,.00001))+flex([1,2,3,4].map(x=>act('ratio:'+x,x+':1')).join(''));
 if(k===5)form=cols(num('weight','Load · '+unit(),100,.001)+num('reps','Reps · 2 to 10',5,2,10,1)+num('actual','Tested maximum (optional)',null,.001,100000,'any',false));
 if(k===6)form=select('paired','Exercise',library.filter(e=>!e.measure).map(e=>e.name),'Bench Press')+'<div id="labDevices"></div>';
 $('labBody').innerHTML=cols(box('Inputs','<form id="parameters" class="form2">'+form+'</form>')+box('Calculated results','<div id="labResult"></div>'));
 function update(ev){
 const reason=ev?.target.id,out=$('labResult');
 if(k<2){
 if(reason==='exampleCurve'){const [a,b,d,x,y]=curveExamples[val('exampleCurve')];$('minA').value=a;$('maxA').value=b;$('direction').value=d;$('angle').value=(a+b)/2;$('cable').checked=x!=null;if(x!=null){$('ax').value=x;$('ay').value=y}}
 $('anchors').hidden=!$('cable').checked;
 $('scrub').min=val('minA');$('scrub').max=val('maxA');if(reason==='scrub')$('angle').value=val('scrub');else $('scrub').value=val('angle')
 }
 if(k===6&&reason!=='labStation')$('labDevices').innerHTML=select('labStation','Station',uniq(['',...sessions(val('paired')).map(r=>r.ex.device||'')]).map(n=>[n,n||'Unspecified']));
 if(!$('parameters').checkValidity()){out.innerHTML=note('Check the units and input ranges.');return}
 try{
 const F=k<5?Physics.force(number('force'),val('forceU')):null,len=id=>Physics.length(number(id),val('lengthU'));
 if(k<2){
 const r=len('radius'),lo=number('minA'),hi=number('maxA'),a=number('angle'),d=number('direction'),anchor=$('cable').checked?[len('ax'),len('ay')]:null;
 if(hi<=lo||a<lo||a>hi)throw Error('Choose increasing limits and an angle between them.');
 const p=geometry(F,r,a,d,anchor),xs=Array.from({length:181},(_,i)=>lo+(hi-lo)*i/180),ys=xs.map(x=>Math.abs(geometry(F,r,x,d,anchor).tau)),peak=best(ys);
 out.innerHTML=stats({'Torque · N·m':fmt(p.tau),'Arm · cm':fmt(100*Math.abs(p.arm)),'Force · N':fmt(F),'Angle':fmt(a)+'°'})+diagram(p,r,anchor)+note('Blue segment, green perpendicular arm, red applied force. Right is 0°, up is 90°. A cable replaces the specified direction. Positive torque is counterclockwise.')+curve([ys],['Absolute external torque · N·m'])+note(lo+'° to '+hi+'° · Sampled peak '+fmt(peak)+' N·m at '+fmt(xs[ys.indexOf(peak)])+'°. Single rigid segment, fixed pivot and constant force magnitude. External torque does not measure internal muscle force, activation or growth.')
 }else if(k===2){
 const w=Physics.work(F,len('displacement'),number('theta')),total=w*number('nrep')*number('nset');
 out.innerHTML=stats({'Signed work per rep · J':fmt(w),'Positive phase · J':fmt(Math.max(0,w)),'Per set · J':fmt(w*number('nrep')),'All sets · J':fmt(total),'All sets · kJ':total.toFixed(3)})+note('W = Fd cos θ. For a lift against gravity use mass and 0° for the applied upward force. Net work over a return path may cancel. External work is separate from metabolic energy.')
 }else if(k===3){const s=number('duration'),d=len('displacement'),p=Physics.power(F*d,s);out.innerHTML=stats({'Average W':fmt(p),'Average kW':(p/1000).toFixed(3),'Velocity · m/s':fmt(d/s),'Work · J':fmt(F*d)})+note('Ideal vertical lift with constant opposing load. Average power uses manually entered time.')}
 else if(k===4){const p=Physics.pulley(F,number('travel'),number('ratio'));out.innerHTML=stats({'Handle · N':fmt(p.force),'Handle · lbf':fmt(p.force/4.4482216152605),'Cable travel · m':fmt(p.travel)})+note('An ideal pulley exchanges force for travel. Real friction, geometry, stack labels and counterweights can differ. Historical loads stay unchanged.')}
 else if(k===5){const w=number('weight'),models=Physics.models(w,number('reps'));out.innerHTML=modelTable(models,number('actual'))+curve(Object.keys(models).map(k=>Array.from({length:9},(_,i)=>Physics.models(w,i+2)[k])),Object.keys(models))+note('2 to 10 reps · Setbook here is the single-set blend. The workout model additionally weights performance across sessions. These estimates depend on exercise, technique and effort.')}
 else out.innerHTML=evaluation(val('paired'),val('labStation'));
 if(k<5)out.innerHTML+=note('Mass uses 9.80665 m/s². lb means pounds mass and lbf means pounds force.')
 }catch(e){out.innerHTML=note(e.message)}
 }
 commands.ratio=x=>{$('ratio').value=x;update()};
 $('parameters').onsubmit=e=>e.preventDefault();$('parameters').oninput=update;update()
 }
 $('tool').onchange=setup;setup()
};

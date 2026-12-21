'use strict';
function bars(table,targets=false){
 const list=all(areas).map(g=>[g,table[g.id]?.sets||0]).sort((a,b)=>b[1]-a[1]);
 const top=list[0][1];
 return list.filter(x=>targets||x[1]).map(([g,n])=>`<button class="dist" data-do="zone:${g.id}"><span>${esc(g.name)}</span><i style="--bar:${100*n/(top||1)}%"></i><b>${n}</b></button>`).join('')
}
const spanChoices=['7 days','30 days','90 days','6 months','1 year','All time','Custom'];
function period(k,d=today()){
 const month=d.slice(0,7)+'-01',w=week(d,prefs().start);
 if(k==='Current week')return [w,d];
 if(k==='Previous week')return [shift(w,-7),shift(w,-1)];
 if(k==='Month')return [month,d];
 if(k==='All time')return ['0001-01-01',d];
 if(k==='Custom')return [val('from'),val('to')];
 if(['6 months','1 year'].includes(k)){const x=new Date(month+'T00:00:00Z');x.setUTCMonth(x.getUTCMonth()-(k==='1 year'?12:6));const cap=new Date(Date.UTC(x.getUTCFullYear(),x.getUTCMonth()+1,0)).getUTCDate();x.setUTCDate(Math.min(cap,+d.slice(-2)));return [shift(x.toISOString().slice(0,10),1),d]}
 return [shift(d,1-({'4 weeks':28,'12 weeks':84}[k]||parseInt(k))),d]
}
const dateInputs=k=>select('span','Period',k,'90 days')+`<div id="manual" hidden>${cols(field('from','From',shift(today(),-89),'date')+field('to','Through',today(),'date'))}</div>`;
function ranges(){
 $('manual').hidden=val('span')!=='Custom';const [a,b]=period(val('span'));
 return validDate(a)&&validDate(b)&&a<=b&&b<=today()?[a,b]:null
}
function graph(points,label){
 if(!points.length)return note('No qualifying values in this range.');
 const v=points.map(p=>p.v),lo=Math.min(...v),hi=Math.max(...v),firstDay=dayNumber(points[0].date),span=dayNumber(points.at(-1).date)-firstDay;
 const coords=points.map((p,i)=>[span?18+464*(dayNumber(p.date)-firstDay)/span:250,hi===lo?80:142-122*(p.v-lo)/(hi-lo)]);
 return `<p>${esc(label)} · ${fmt(lo)} – ${fmt(hi)}</p><svg class="plot" viewBox="0 0 500 165" aria-label="${esc(label)}"><path d="M10 20H490M10 80H490M10 142H490" stroke="#ccd5ed" stroke-dasharray="5 4"/><polyline points="${coords.join(' ')}" fill="none" stroke="#243bea" stroke-width="4"/>${coords.map(([x,y],j)=>`<circle r="6" fill="#243bea" cx="${x}" cy="${y}" ${points[j].i!=null?'data-do="detail:'+points[j].i+'" tabindex="0" role="button"':''}><title>${points[j].date} · ${fmt(v[j])}</title></circle>`).join('')}</svg><div class="bar"><small>${points[0].date}</small><small>${points.at(-1).date}</small></div><details><summary>Values by date</summary>${points.slice().reverse().map(p=>p.i!=null?act('detail:'+p.i,p.date+' · '+fmt(p.v),'wide'):note(p.date+' · '+fmt(p.v))).join('')}</details>`
}
document.addEventListener('keydown',ev=>{if(ev.target.matches?.('svg [data-do]')&&['Enter',' '].includes(ev.key)){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
function strengthSeries(rows,name,u){
 const h=rows.map(r=>({date:r.date,unit:u,exercises:[{name,sets:r.sets}]}));
 return rows.filter(r=>r.sets.some(setMax)).map(r=>({date:r.date,i:r.i,v:estimate(h,name,r.date,u,r.sets[0].rig?Resistance.station(r.sets[0].rig):'').max})).reverse()
}
function plateau(rows){
 if(!feature('plateau'))return '';
 const last=rows.slice(0,7);
 if(last.length<7||uniq(last.map(r=>r.date)).length<7||dayNumber(last[0].date)-dayNumber(last.at(-1).date)<21||last.some((r,i)=>i&&dayNumber(last[i-1].date)-dayNumber(r.date)>21))return '';
 const tops=last.map(r=>r.sets.filter(setMax).sort((a,b)=>setMax(b)-setMax(a))[0]);
 if(tops.some(s=>!s)||uniq(tops.map(s=>s.side)).length>1)return '';
 const efforts=tops.map(rpe).filter(Number.isFinite),v=tops.map(setMax);
 if((efforts.length&&Math.max(...efforts)-Math.min(...efforts)>1.5)||sd(v)/mean(v)>.035||Math.abs(v[0]-v[6])/mean(v)>.025)return '';
 return note('Possible plateau over seven dates. Best-set estimates vary little. Top set changed from '+showSet(tops[6],unit())+' to '+showSet(tops[0],unit())+'. Check effort and technique or try a smaller increment.'+(efforts.length<7?' Effort logs are incomplete.':''))
}
let currentLift='',chartChoice='Estimated 1RM';
function trends(){
 const names=usage(state.history,today()).map(x=>x.name);
 $('range').hidden=!names.length;if(!names.length){$('results').innerHTML=empty;return}
 $('range').innerHTML=opt(names,names.includes(currentLift)?currentLift:names[0]);
 function setup(){
 const name=currentLift=val('range'),e=lookup(name),rows=sessions(name),u=unit(),devices=uniq(rows.map(r=>r.ex.device||''));
 $('results').innerHTML=box('Analysis',`<div id="graphForm">${select('station','Station',devices.map(n=>[n,rows.find(r=>r.ex.device===n)?.ex.deviceLabel||n||'Unspecified']),devices[0])}<div id="metricChoice"></div>${dateInputs(spanChoices)}</div>`)+'<div id="analysis"></div>';
 function render(renew=false){
 const a=rows.filter(r=>(r.ex.device||'')===val('station')),sets=a.flatMap(r=>r.sets),m=sets[0]?.mode,caps=e?.capabilities;
 const force=sets[0]?.rig?.log==='force',label=force?Resistance.fu(u):u;
 const weighted=caps?caps.weightRecords:!unladen(m),canMax=!force&&feature('max')&&(!sets[0]?.rig||['hand','total'].includes(sets[0].rig.log))&&(caps?.estimated1RM??!m),volume=!force&&feature('volumeChart')&&(caps?.volume??weighted);
 const levels=uniq(sets.map(s=>s.w)).sort((a,b)=>b-a);
 const metrics={'Working sets':r=>r.sets.length,'Training frequency · trailing 7 days':r=>uniq(a.filter(x=>x.date<=r.date&&x.date>=shift(r.date,-6)).map(x=>x.date)).length};
 if(weighted&&feature('loads')){metrics['Maximum load']=r=>best(r.sets.map(s=>s.w));metrics['Mean load']=r=>mean(r.sets.map(s=>s.w))}
 if(feature('loads')&&m==='assist')metrics['Least assistance']=r=>Math.min(...r.sets.map(s=>s.w));
 if(hasReps(m)&&feature('counts'))metrics['Reps at load']=r=>best(r.sets.filter(s=>s.w===+val('repLoad')).map(s=>s.r));
 if(volume)metrics['Session volume']=r=>sum(r.sets.map(s=>s.w*s.r));
 if(timed(m)||lengthMode(m))metrics[quantity({mode:m})]=r=>best(r.sets.map(s=>s.r));
 for(const f of ['rpe','rir'])if(Customize.config().effort!=='Off'&&sets.some(s=>s[f]!=null))metrics[f.toUpperCase()]=r=>mean(r.sets.map(s=>s[f]).filter(Number.isFinite));
 if(renew){
 const choices=[...(canMax?['Estimated 1RM']:[]),...Object.keys(metrics)];
 $('metricChoice').innerHTML=select('metric','Metric',choices,choices.includes(chartChoice)?chartChoice:choices[0])+select('repLoad','Load or assistance · '+u,levels);
 }
 chartChoice=val('metric');$('repLoad').parentElement.hidden=chartChoice!=='Reps at load'||levels.length<2;
 const range=ranges();if(!range){$('analysis').innerHTML=note('Choose a valid range through today.');return}
 const inside=x=>x.date>=range[0]&&x.date<=range[1],b=a.filter(inside),ss=b.flatMap(r=>r.sets);
 if(!ss.length){$('analysis').innerHTML=note('No working sets in this range.');return}
 const series=canMax?strengthSeries(a,name,u):[],points=chartChoice==='Estimated 1RM'?series.filter(inside):b.map(r=>({date:r.date,i:r.i,v:metrics[chartChoice](r)})).filter(p=>Number.isFinite(p.v)).reverse();
 const maxes=series.filter(inside),tr=feature('trend')&&trend(maxes,0,dayNumber(today())),peak=best(series.map(p=>p.v)),now=canMax?estimate(a.map(r=>({date:r.date,unit:u,exercises:[{name,sets:r.sets}]})),name,today(),u,sets[0]?.rig?Resistance.station(sets[0].rig):'').max:null;
 const actual=best(ss.filter(s=>s.r===1&&s.tested).map(s=>s.w)),weights=ss.map(s=>s.w),eff=ss.map(rpe).filter(Number.isFinite),v=maxes.map(p=>p.v),diff=v.length>1?v.at(-1)-v[0]:null;
 const top=ss.slice().sort((a,b)=>(setMax(b)||b.w*b.r||b.r)-(setMax(a)||a.w*a.r||a.r))[0];
 $('analysis').innerHTML=cols(box(chartChoice,graph(points,chartChoice+(['Mean load','Maximum load','Estimated 1RM','Session volume','Least assistance'].includes(chartChoice)?' · '+label:''))+note('Select a point or date to open its workout.'))+box('Performance',stats({'Working sets':ss.length,'Training days':uniq(b.map(r=>r.date)).length,'Heaviest':weighted?fmt(best(weights))+' '+label:null,'Average load':weighted?fmt(mean(weights))+' '+label:null,'Working volume':volume?fmt(sum(ss.map(s=>s.w*s.r)))+' '+u:null,'Mean reps':hasReps(m)?fmt(mean(ss.map(s=>s.r))):null,['Best '+quantity({mode:m})]:best(ss.map(s=>s.r)),'Avg. RPE':Customize.config().effort!=='Off'&&eff.length?fmt(mean(eff)):null,'Tested max':actual?fmt(actual)+' '+u:null,'Current estimate':now?fmt(now)+' '+u:null,'All-time estimate':feature('historical')&&peak?fmt(peak)+' '+u:null,'Est. / bodyweight':feature('ratios')&&now&&state.profile?fmt(now*toLb(u)/state.profile.lb)+'×':null})+note('Best by '+(canMax?'set estimate':'recorded quantity')+' · '+showSet(top,u))+(now&&!sets[0]?.rig?ratingHtml(name,now,u):'')))+
 (feature('trend')&&diff!=null?box('Estimated strength trend',stats({'Change':fmt(diff)+' '+u,'Growth':fmt(100*diff/v[0])+'%','Per week':tr.slope!=null?fmt(tr.slope*7)+' '+u:null,'Monthly pace':tr.slope!=null?fmt(tr.slope*30.44)+' '+u:null,'Last 3 mean':fmt(mean(v.slice(-3))),'Std. deviation':fmt(sd(v))})+plateau(b)+note('Linear fit over selected dates. Monthly pace uses 30.44 days. The 90-day estimate also uses earlier qualifying sets.')):'')+
 box('Session history',b.map(r=>act('detail:'+r.i,pretty(r.date)+' · '+r.sets.map(s=>showSet(s,u)).join(' / '),'wide')).join(''))
 }
 if(rows[0]?.date<shift(today(),-89))$('span').value='All time';
 $('graphForm').onchange=ev=>render(ev.target.id==='station');render(true)
 }
 $('range').onchange=setup;setup()
}
const palette=['#c9d1e1','#22a57b','#f6cb3f','#ff8a39','#e63e51'];
const loads=['Insufficient data','Low','Decreasing','Moderately high','High'];
let loadView='Front',selectedGroup='chest',selectedRegion='',loadRange='Current week',loadDates;
function loadRank(r,k){
 if(!r?.events.length)return 0;
 const v=r.load+(prefs().sore?.[k]?.date===today()?prefs().sore[k].value:0);
 return v<1?1:v<3?2:v<6?3:4
}
function volumePage(){
 panel('Muscle load',box('Training window','<div id="reportRange">'+dateInputs(['Current week','Previous week','7 days','4 weeks','12 weeks','Month','Custom'])+'</div>')+'<div id="loadArea"></div>',act('decay','Model settings'));
 $('span').value=loadRange;if(loadDates){$('from').value=loadDates[0];$('to').value=loadDates[1]}
 $('reportRange').onchange=paintLoad;paintLoad()
}
function paintLoad(){
 const range=ranges(),root=$('loadArea');if(!range){root.innerHTML=note('Choose valid dates through today.');return}
 loadRange=val('span');if(loadRange==='Custom')loadDates=range;
 const {global:t,table}=exposures(state.history,...range,unit(),prefs());
 const group=areas[selectedGroup],id=selectedRegion||group.id,r=table[id],events=r?.events.slice().sort(first)||[],last=events[0],target=prefs().targets?.[id];
 const colors=Object.fromEntries(all(areas).map(g=>[g.id,palette[loadRank(table[g.id],g.id)]]));
 const counts=new Map();
 for(const ev of events)if(!ev.indirect&&ev.date>=range[0])counts.set(ev.date,(counts.get(ev.date)||0)+1);
 const points=[...counts].reverse().map(([date,v])=>({date,v}));
 const body=feature('heat')&&Guide.body(loadView,colors,null,true);
 const days=dayNumber(range[1])-dayNumber(range[0])+1;
 root.innerHTML=box('Whole body',stats({'Direct sets':t.sets,'Warm-ups':t.warm,'Training days':t.days.size,Reps:t.reps,'Volume':fmt(t.volume)+' '+unit()})+note('Each working set counts once here. Regional exposures overlap. Colors estimate residual training load at the end of this window, including prior sessions. They cannot measure recovery or readiness.'))+
 '<div class="guideGrid">'+box(feature('heat')?'Regional load':'Muscle group',(feature('heat')?flex(act('turn:Front','Front',loadView==='Front'?'primary':'')+act('turn:Back','Back',loadView==='Back'?'primary':''))+'<div class="loadFigure">'+body+'</div>'+flex(loads.map((v,i)=>'<small><i class="dot" style="background:'+palette[i]+'"></i> '+v+'</small>').join('')):'')+select('loadGroup','Selected group',all(areas).map(g=>[g.id,g.name]),group.id))+
 '<div>'+box(selectedRegion?mus[id].name:group.name,flex(act('zone:'+group.id,'Whole group',!selectedRegion?'primary':'')+group.ids.map(k=>act('region:'+k,mus[k].name,id===k?'primary':'')).join(''))+
 stats({'Load':loads[loadRank(r,id)],'Direct':r?.sets||0,'Indirect':r?.indirect||0,'Warm-ups':r?.warm||0,'Repetitions':r?.reps||0,'Days':r?.days.size||0,'Volume':fmt(r?.volume||0)+' '+unit(),'Avg RPE':r?.effort.length?fmt(mean(r.effort)):null,'Last trained':last?.date,'Last day sets':last?events.filter(x=>x.date===last.date&&!x.indirect).length:null,'Weekly target':target?target.join('–'):null})+flex(act('setTarget:'+id,'Weekly target')+act('recommend:'+id,'View exercises','soft')+(range[1]===today()?act('sore:'+id,'Soreness today'):''))+
 (points.length?graph(points,'Direct sets by training day'):'')+'<details><summary>Training history</summary>'+uniq(events.map(x=>x.date+' · '+x.name+(x.indirect?' (indirect)':''))).map(note).join('')+'</details>')+
 (feature('distribution')?box('Regional distribution',group.ids.map(k=>act('region:'+k,mus[k].name+' · '+(table[k]?.sets||0)+' sets','wide')).join('')):'')+'</div></div>'+
 box('Direct sets by muscle group',bars(table,true)+all(areas).map(g=>{const x=table[g.id],a=prefs().targets?.[g.id];return '<div class="statline"><b>'+esc(g.name)+'</b><small> · '+(x?.sets||0)+' direct · '+(x?.indirect||0)+' indirect'+(a?' · Goal '+a.join('–')+' / week':'')+'</small></div>'}).join(''))+
 (feature('frequency')?box('Exercise frequency',countBy(state.history.filter(h=>h.date>=range[0]&&h.date<=range[1]).flatMap(h=>h.exercises.filter(e=>work(e).length).map(e=>e.name))).map(([n,k])=>note(n+' · '+k+' sessions')).join('')):'');
 $('loadGroup').onchange=()=>commands.zone(val('loadGroup'))
}
screens.load=volumePage;
Object.assign(commands,{
 zone(k){selectedGroup=k;selectedRegion='';if(page!=='load')goTab('load');else paintLoad()},
 region(k){selectedRegion=k;paintLoad()},
 turn(v){loadView=v;paintLoad()},
 recommend(id){goTab('guide');Guide.browse(id)},
 decay(){formBox('Training-load settings',note('Working sets decay by half every specified number of days. Primary weight is 1. Secondary exposure is adjustable. Compound sets receive ×1.1. Effort uses RPE / 8 bounded to 0.6–1.25 and load / set estimate relative to 80% bounded to 0.75–1.25. Missing factors default to 1. No data is gray. Thresholds are 1, 3 and 6 points. These are planning assumptions.')+num('half','Half-life in days',prefs().half||2,.5,14,.5)+num('ind','Secondary weight',prefs().indirect??.4,0,1,.05),()=>{state.settings={...prefs(),half:number('half'),indirect:number('ind')};commitView()})},
 setTarget(k){const t=prefs().targets?.[k];formBox('Weekly direct sets',note('Choose your own range. Use zero for both to remove.')+num('mn','Minimum',t?.[0]||0,0,500,1)+num('mx','Maximum',t?.[1]||0,0,500,1),()=>{if(number('mn')>number('mx'))throw Error('Check your range.');const a=(state.settings??={}).targets??={};if(number('mx'))a[k]=[number('mn'),number('mx')];else delete a[k];commitView()})},
 sore(k){formBox('Optional soreness',note('Add 0–3 points to today’s selected area only. Self-report changes the display for today.')+num('value','Points',0,0,3,1),()=>{((state.settings??={}).sore??={})[k]={date:today(),value:number('value')};commitView()})}
});
function countBy(a){const m=new Map();for(const k of a)m.set(k,(m.get(k)||0)+1);return [...m].sort((a,b)=>b[1]-a[1])}
function goalInfo(g,end=today()){
 const rows=sessions(g.name,g.device??'',state.history.filter(h=>h.date<=end),g.unit);
 const series=g.type==='estimate'?strengthSeries(rows,g.name,g.unit):rows.map(r=>({date:r.date,v:best(r.sets.map(s=>g.type==='load'?s.w:s.r))})).reverse();
 const v=series.at(-1)?.v,trendData=feature('forecast')&&trend(series.slice(-24),g.target,dayNumber(end));
 const suffix=g.type==='estimate'||g.type==='load'?g.unit:g.type;
 return {v,series,label:g.name+' · '+g.type+(g.device?' · '+g.device:''),summary:(v==null?'No working sets':fmt(v)+' of '+fmt(g.target)+' '+suffix+' · '+fmt(v/g.target*100)+'% · '+fmt(Math.max(0,g.target-v))+' left'),detail:!series.length||!feature('forecast')?'':v>=g.target?'Target reached':(trendData.slope!=null?fmt(trendData.slope*7)+' '+suffix+' per week. ':'')+(trendData.forecast?'Illustrative range '+trendData.forecast.join('–')+' days after '+series.at(-1).date:'No reliable short-term forecast.')}
}
function goalList(full=false){
 return (state.goals||[]).filter(g=>g.type!=='estimate'||feature('max')).map(g=>{const a=goalInfo(g);return '<div class="statline"><b>'+esc(a.label)+'</b>'+note(a.summary)+(full?note(a.detail)+(feature('graphs')?graph(a.series,a.label):'')+act('removeGoal:'+g.id,'Remove goal','danger'):'')+'</div>'})
}
screens.goals=()=>panel('Goals',box('Milestones',goalList(true).join('')+note('Forecasts need at least eight distinct training dates over four weeks, a recent observation and a stable positive slope. The range varies the fitted slope by 2.6 standard errors. It is illustrative and capped at 90 days and the observed span.')),act('goal','New goal','primary'));
commands.goal=()=>{
 formBox('New goal',selectLift('goalName',currentLift||'Bench Press')+'<div id="goalType"></div>'+num('goalValue','Target',null,.01),()=>{
 (state.goals??=[]).push({id:idNew(),name:val('goalName'),device:val('goalDevice'),type:val('goalKind'),target:number('goalValue'),unit:unit()});commitView()
 });
 function refresh(){const name=val('goalName'),e=lookup(name),c=e?.capabilities;
 const kinds=[...(feature('max')&&(!c||c.estimated1RM)?['estimate']:[]),...(!c||c.weightRecords?['load']:[]),timed(e?.measure)?'seconds':lengthMode(e?.measure)?'meters':'reps'];
 $('goalType').innerHTML=select('goalKind','Measure · loads in '+unit(),kinds)+select('goalDevice','Station',uniq([apparatus(e),...sessions(name).filter(r=>!r.sets[0].rig).map(r=>r.ex.device||'')]).map(n=>[n,n||'Unspecified']))}
 $('goalName').onchange=refresh;refresh()
};
commands.removeGoal=id=>{state.goals=state.goals.filter(x=>x.id!==id);commitView()};
screens.records=()=>{
 const h=state.history,{top,events}=records(h,unit(),state.profile);
 panel('Trophy room',box('Consistency',stats({'Training days':uniq(h.map(x=>x.date)).length,'Active weeks':uniq(h.map(x=>week(x.date,prefs().start))).length,'Records beaten':events.filter(x=>x.old!=null).length}))+
 box('Personal bests','<div id="recordFilters">'+cols(select('recordMode','View',['All-time bests','Milestones','Baselines'])+field('recordMonth','Month','','month')+select('recordName','Exercise',['All',...uniq(events.map(x=>x.name))])+select('recordGroup','Group',[['','All groups'],...all(areas).map(g=>[g.id,g.name])]))+'</div><div id="trophies"></div>'));
 function draw(){const g=val('recordGroup'),v=val('recordMode');
 const filtered=(v==='All-time bests'?top:events.filter(x=>v==='Milestones'?x.old!=null:x.old==null)).filter(x=>visibleRecord(x)&&x.date.startsWith(val('recordMonth'))&&(val('recordName')==='All'||x.name===val('recordName'))&&(!g||lookup(x.name)?.primary.some(k=>mus[k].parent===g))).sort(first);
 const cards=new Map();
 for(const x of filtered){const name=[x.name,x.device].filter(Boolean).join(' · ');if(!cards.has(name))cards.set(name,[]);cards.get(name).push(x)}
 $('trophies').innerHTML=Array.from(cards,([name,xs])=>'<details class="rigHistory"><summary>'+esc(name)+' · '+xs.length+'</summary>'+xs.map(x=>act('detail:'+x.i,[x.date,x.tag,x.label,fmt(x.v),x.old!=null?'from '+fmt(x.old):'Baseline'].filter(Boolean).join(' · '),'wide')).join('')+'</details>').join('')||note('No records for these filters.')}
 $('recordFilters').onchange=draw;draw()
};
screens.power=()=>{
 const names=['Squat','Bench Press','Deadlift'],p=state.profile,u=unit(),h=state.history;
 const lifts=names.map(n=>estimate(h,n,today(),u).max),tested=names.map(n=>best(sessions(n,'').flatMap(r=>r.sets.filter(s=>s.tested&&s.r===1).map(s=>s.w))));
 const dates=uniq(h.map(x=>x.date)).sort(),series=!feature('totals')?[]:dates.map(d=>{const a=names.map(n=>estimate(h,n,d,u).max);return {date:d,v:a.every(Boolean)?sum(a):null}}).filter(x=>x.v);
 const total=feature('totals')&&lifts.every(Boolean)?sum(lifts):null,measured=feature('totals')&&tested.every(Boolean)?sum(tested):null;
 const score=v=>feature('dots')&&v&&p?fmt(dots(v*toLb(u)*.45359237,p.lb*.45359237,p.group===1)):null;
 const ranks=names.map((n,i)=>rate(n,lifts[i],p,u)).filter(r=>r?.label).map(r=>r.rank);
 panel('Strength standards',box('Powerlifting profile',stats({'Overall tier':ranks.length?average(ranks):null,'Estimated total':total?fmt(total)+' '+u:null,'Tested bests total':measured?fmt(measured)+' '+u:null,'Estimated DOTS':score(total),'Tested bests DOTS':score(measured)})+(feature('totals')?note('Totals require all three lifts. Best tested singles may span different days. Mark a true tested single in Workout. '+(feature('dots')?'DOTS uses your current profile and the OpenPowerlifting coefficients.':'')) :''))+
 names.map((n,i)=>{const r=rate(n,lifts[i],p,u),target=r?.targets?.[r.rank];return box(n,stats({'Estimate':lifts[i]?fmt(lifts[i])+' '+u:null,'Tested':tested[i]?fmt(tested[i])+' '+u:null,'Contribution':total?fmt(100*lifts[i]/total)+'%':null,'To next tier':target?fmt(target-lifts[i])+' '+u:null,'Of next threshold':target?fmt(100*lifts[i]/target)+'%':null})+ratingHtml(n,lifts[i],u))}).join('')+
 (feature('totals')?box('Historical estimated totals',graph(series,'Rolling total · '+u)+note('Tiers use the original raw OpenPowerlifting competition cohorts. No cross-exercise conversion is used.')):''),act('profile','Profile'))
};


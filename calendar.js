'use strict';
function monthStep(d,n){const dt=new Date(d.slice(0,7)+'-01T12:00:00Z');dt.setUTCMonth(dt.getUTCMonth()+n);return dt.toISOString().slice(0,10)}
function planned(d){if(typeof feature==='function'&&!feature('templates'))return [];return activeTemplates().filter(x=>x.days.includes(dow(d)))}
function datesBetween(start,end){return Array.from({length:dayNumber(end)-dayNumber(start)+1},(_,i)=>shift(start,i))}
function schedule(d){return planned(d).length||prefs().days?.includes(dow(d))}
function consistency(start,end,history=state.history){
 const days=datesBetween(start,end).filter(d=>d<=today()),dates=new Set(history.map(h=>h.date)),plan=days.filter(schedule);
 const trained=days.filter(d=>dates.has(d)).length;
 if(plan.length)return {trained,rate:fmt(100*plan.filter(d=>dates.has(d)).length/plan.length)+'% of planned days'};
 return {trained,rate:days.length?fmt(Math.min(100,700*trained/(days.length*(prefs().weekly||3))))+'% of prorated goal':'Upcoming'}
}
function heatmap(year){
 const counts=new Map(countBy(state.history.map(h=>h.date)));
 return '<div class="heatScroll"><div class="heat">'+datesBetween(year+'-01-01',year+'-12-31').map((d,i)=>`<button aria-label="${d}, ${counts.get(d)||0} workouts" title="${d}" class="h${Math.min(3,counts.get(d)||0)}" ${i?'':'style="grid-row:'+((dow(d)-(prefs().start??1)+7)%7+1)+'"'} data-do="day:${d}"></button>`).join('')+'</div></div>'+note('Darker blue means more workouts. Select any day for details.')
}
let calendarDate='',calendarSpan='Month';
screens.calendar=()=>{
 const d=calendarDate||today(),start=prefs().start??1,w=week(d,start),month=d.slice(0,7)+'-01',end=shift(monthStep(d,1),-1),year=d.slice(0,4),monthView=calendarSpan==='Month';
 const {trained,rate}=consistency(month,end),h=state.history,allWeeks=uniq(h.map(x=>week(x.date,start))).sort().reverse();
 let streak=0,cursor=week(today(),start);
 if(!allWeeks.includes(cursor))cursor=shift(cursor,-7);
 for(const x of allWeeks){if(x!==cursor)break;streak++;cursor=shift(cursor,-7)}
 const table=datesBetween(monthView?week(month,start):w,monthView?shift(week(end,start),6):shift(w,6)).map(x=>{
 const n=h.filter(t=>t.date===x).length;
 return act('day:'+x,+x.slice(8)+(n?' •'+n:schedule(x)?' +':''),n?'soft':x===today()?'today':monthView&&x.slice(0,7)!==d.slice(0,7)?'dim':'')
 }).join('');
 panel('Training calendar',box(d.slice(0,7),flex(act('shift:-1','← Previous')+act('shift:1','Next →')+act('day:'+today(),'Today')+act('calSwitch',monthView?'Week view':'Month view'))+
 '<div class="weekGrid">'+daysNames.map((_,i)=>'<small>'+daysNames[(start+i)%7]+'</small>').join('')+table+'</div>'+note('• Completed workouts     + Planned training     Blank days are unscheduled recovery days.')+stats({'Month days trained':trained,'Month consistency':rate,'Active-week streak':streak}))+
 box('Activity · '+year,heatmap(year)),act('preferences','Schedule'))
};
Object.assign(commands,{
 shift:n=>{calendarDate=calendarSpan==='Month'?monthStep(calendarDate||today(),+n):shift(calendarDate||today(),+n*7);screens.calendar()},
 calSwitch:()=>{calendarSpan=calendarSpan==='Month'?'Week':'Month';screens.calendar()},
 day:d=>{
 const x=state.history.map((h,i)=>({...h,i})).filter(h=>h.date===d);
 modal(pretty(d),x.map(h=>box(h.title||'Workout',note(h.exercises.map(e=>e.name+' · '+e.sets.map(s=>showSet(s,h.unit)).join(' / ')).join(' • '))+act('detail:'+h.i,'Records, notes & muscles →','soft'))).join('')+planned(d).map(t=>act('dayPlan:'+t.id,'Start '+t.name,'wide')).join('')+(x.length?'':note(schedule(d)?'Training planned':'Unscheduled recovery day')))
 },
 dayPlan:id=>{closeDialog();start(id)}
});
function formatReport(kind,date){
 let start,end,prior;
 if(kind==='Weekly'){start=week(date,prefs().start);end=shift(start,6);prior=shift(start,-7)}
 else if(kind==='Monthly'){start=date.slice(0,7)+'-01';end=shift(monthStep(start,1),-1);prior=monthStep(start,-1)}
 else{start=date.slice(0,4)+'-01-01';end=date.slice(0,4)+'-12-31';prior=monthStep(start,-12)}
 if(end>today())end=today();
 const h=state.history,inside=h.filter(x=>x.date>=start&&x.date<=end),pastEnd=[shift(start,-1),shift(prior,dayNumber(end)-dayNumber(start))].sort()[0],old=h.filter(x=>x.date>=prior&&x.date<=pastEnd);
 const {table,global:t}=exposures(inside,start,end,unit()),previous=exposures(old,prior,pastEnd,unit()).global;
 const prs=records(h,unit(),state.profile).events.filter(x=>x.date>=start&&x.date<=end&&x.old!=null);
 const groups=all(areas).map(g=>[g.name,table[g.id]?.sets||0]).sort((a,b)=>b[1]-a[1]);
 const exercises=countBy(inside.flatMap(x=>x.exercises.filter(e=>work(e).length).map(e=>e.name)));
 const changes=[];
 for(const [name] of exercises){
   const e=lookup(name),m=e?.measure;
   for(const device of uniq(sessions(name,null,inside).map(x=>x.ex.device||''))){
     const series=sessions(name,device,h.filter(x=>x.date<=end));
     const vals=!m?strengthSeries(series,name,unit()):series.slice().reverse().map(r=>({date:r.date,v:best(r.sets.map(s=>s.r))}));
     const a=vals.filter(v=>v.date>=start);
     if(a.length>=2&&a[0].date!==a.at(-1).date&&a[0].v>0)changes.push({name:name+(device?' · '+device:''),pct:100*(a.at(-1).v/a[0].v-1),type:m?quantity({mode:m}):'estimated max'})
   }
 }
 changes.sort((a,b)=>b.pct-a.pct);
 const months=countBy(inside.map(h=>h.date.slice(0,7))),topChange=changes.find(x=>x.type==='estimated max'&&x.pct>0);
 const favorites=exercises.filter(([n])=>state.favorites?.includes(lookup(n)?.id));
 const summaries=[start+' – '+end,inside.length+' workouts · '+t.sets+' working sets · '+t.warm+' warm-ups',fmt(t.reps)+' reps · '+fmt(t.volume)+' '+unit()+' external volume',t.days.size+' active days · '+consistency(start,end).rate,prs.length+' records beaten',...(t.effort.length?['Average RPE '+fmt(mean(t.effort))]:[]),
 'Previous period · '+old.length+' workouts · '+previous.sets+' working sets · '+fmt(previous.volume)+' '+unit(),
 ...(exercises.length?['Most performed · '+exercises[0].join(' × ')]:[]),...(groups[0][1]?['Most direct sets · '+groups[0].join(' × '),'Fewest direct sets · '+groups.at(-1).join(' × ')]:[]),
 ...(topChange?['Largest estimated gain · '+topChange.name+' +'+fmt(topChange.pct)+'%']:[]),
 ...(kind==='Annual'&&months.length?['Most active days · '+countBy([...t.days].map(d=>d.slice(0,7)))[0].join(' × '),'Most consistent month · '+months.map(([m])=>[m,parseFloat(consistency(m+'-01',shift(monthStep(m+'-01',1),-1)).rate)]).sort((a,b)=>b[1]-a[1])[0][0]]:[]),
 ...(favorites.length?['Most used favorite · '+favorites[0][0]]:[])];
 const details=['Direct sets by group',...groups.map(g=>g.join(' · ')),'Exercise frequency',...exercises.map(x=>x.join(' × ')),'Performance changes',...changes.map(x=>x.name+' · '+x.type+' '+fmt(x.pct)+'%'),'Goals',...(state.goals||[]).map(g=>{const x=goalInfo(g,end);return x.label+' · '+x.summary}),'New records',...prs.map(x=>x.date+' · '+x.name+' · '+x.label+' · '+fmt(x.v))];
 return {title:kind==='Annual'?'Year in review · '+start.slice(0,4):kind+' report',summaries,details,inside,table,start}
}
function reportCanvas(title,lines){
 const c=document.createElement('canvas');c.width=1100;c.height=1500;const g=c.getContext('2d');g.fillStyle='#f4f6fb';g.fillRect(0,0,1100,1500);g.fillStyle='#243bea';g.fillRect(0,0,1100,250);
 g.fillStyle='white';g.font='bold 40px Arial';g.fillText('Setbook   /   TRAINING',70,92);g.font='bold 65px Arial';g.fillText(title,70,190,960);
 for(const [i,line] of lines.entries()){g.font=i===0?'bold 39px Arial':'34px Arial';g.fillStyle='#111939';g.fillText(line,65,345+60*i,970)}
 g.font='26px Arial';g.fillStyle='#57647c';g.fillText('Working sets exclude warm-ups. Regional exposures can overlap.',65,1440);
 return c
}
// Each page is a locally rendered JPEG in a PDF image object.
function pdfReport(title,lines){
 const pages=Math.ceil(lines.length/17),parts=[],offsets=[];let len=0;
 const push=s=>{const b=typeof s==='string'?new TextEncoder().encode(s):s;parts.push(b);len+=b.length};
 const obj=(id,s)=>{offsets[id]=len;push(id+' 0 obj\n'+s)};
 push('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
 obj(2,'<< /Type /Pages /Count '+pages+' /Kids ['+Array.from({length:pages},(_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>\nendobj\n');
 for(let i=0;i<pages;i++){
   const k=3+3*i,c=reportCanvas(title,lines.slice(i*17,i*17+17)),b=Uint8Array.from(atob(c.toDataURL('image/jpeg',.9).split(',')[1]),s=>s.charCodeAt(0));
   obj(k,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 550 750] /Resources << /XObject << /Im '+(k+1)+' 0 R >> >> /Contents '+(k+2)+' 0 R >>\nendobj\n');
   obj(k+1,'<< /Type /XObject /Subtype /Image /Width 1100 /Height 1500 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+b.length+' >>\nstream\n');push(b);push('\nendstream\nendobj\n');
   const op='q 550 0 0 750 0 0 cm /Im Do Q\n';
   obj(k+2,'<< /Length '+op.length+' >>\nstream\n'+op+'endstream\nendobj\n')
 }
 const pos=len;push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');for(const x of offsets.slice(1))push(String(x).padStart(10,'0')+' 00000 n \n');
 push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+pos+'\n%%EOF\n');return new Blob(parts,{type:'application/pdf'})
}
screens.reports=()=>{
 panel('Reports',box('Training period',cols(select('kind','Summary',['Weekly','Monthly','Annual'],'Monthly')+field('refDate','Date in period',today(),'date','max="'+today()+'"')))+'<div id="summaryReport"></div>');
 function update(){
 const date=val('refDate'),k=val('kind');if(!validDate(date)||date>today())return;
 const a=formatReport(k,date);
 if(!$('summaryReport').dataset.done){Usage.track('report_generated');$('summaryReport').dataset.done='1'}
 $('summaryReport').innerHTML='<div class="hero"><div class="label">Setbook · Share preview</div><strong>'+esc(a.title)+'</strong>'+a.summaries.map(note).join('')+'</div>'+flex(act('sendSummary','Share summary','primary')+act('imageSummary','PNG')+act('documentSummary','PDF')+act('dataSummary','CSV'))+note('Share and PNG include only the preview. PDF includes details. CSV contains the underlying sets. These exports are unencrypted.')+
 (k==='Annual'?box('Training year',heatmap(date.slice(0,4))):'')+box('Direct sets',bars(a.table))+box('Report details',a.details.map(note).join(''));
 commands.imageSummary=()=>reportCanvas(a.title,a.summaries).toBlob(b=>download('Setbook.png',b,'image/png'));
 commands.documentSummary=()=>download('Setbook.pdf',pdfReport(a.title,[...a.summaries,...a.details]),'application/pdf');
 commands.dataSummary=()=>download('Setbook-report.csv',csv(a.inside),'text/csv');
 commands.sendSummary=async()=>{const text=[a.title,...a.summaries].join('\n');try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);toast('Summary copied')}}catch(e){if(e.name!=='AbortError')toast('Use the PNG or PDF download.')}}
 }
 $('kind').onchange=$('refDate').onchange=update;update()
};

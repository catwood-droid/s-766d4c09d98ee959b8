'use strict';
const Guide=(()=>{
 const {groups:G,muscles:M,items,byId:E,shortNames,find,match,muscleText,references}=Library;
 const groups=Object.values(G),muscles=Object.values(M);
 const region=Object.fromEntries(groups.map(g=>[g.zone,g.id]));
 Object.assign(region,{trapezius:'back','lower-back':'back',obliques:'core',tibialis:'calves',hands:'forearms'});
 const colors=['#e33650','#ff8838','#f4ce35','#c9d1e1'],blue='#243bea';
 const label=k=>shortNames[k]||M[k].name;
 const h=(x,n=2)=>'<h'+n+'>'+esc(x)+'</h'+n+'>';
 const hint=x=>'<div class="label">'+esc(x)+'</div>';
 const btn=(a,x,c='',more='')=>'<button class="'+c+'" data-go="'+esc(a)+'" '+more+'>'+x+'</button>';
 const wrap=(x,c='')=>'<div class="box '+c+'">'+x+'</div>';
 const actions=(x)=>'<div class="gActions">'+x+'</div>';
 const facts=pairs=>'<dl>'+pairs.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>';
 const choices=ids=>actions(ids.map(i=>btn('muscle:'+i,esc(label(i)),'soft')).join(''));
 const favs=()=>Array.isArray(state.favorites)?state.favorites:[];
 const favorite=e=>!feature('favorites')?'':btn('fav:'+e.id,favs().includes(e.id)?'★':'☆','star','aria-pressed="'+favs().includes(e.id)+'" aria-label="Favorite '+esc(e.name)+'"');
 const deep=new Set('pn su inf tm sub ba ti rm rn ql mf pq sp vi hs gn gr so tp oi tv ip il ps ab pe dc'.split(' '));
 let current,stack=[];
 function reset(){stack=[];current={type:'home',view:'Front',zoom:1,q:'',group:''}}
 reset();
 function go(type,id,extra={}){
   current.scroll=scrollY;if($('filterBox'))current.expanded=$('filterBox').open;stack.push(current);current={type,id,q:'',filters:[],...extra};draw();scrollTo(0,0)
 }
 function back(){if(!stack.length)return;current=stack.pop();draw();scrollTo(0,current.scroll||0)}
 function refs(...keys){if(!feature('science'))return '';
   return '<details class="sources"><summary>Research &amp; References</summary><p>Moderate indicates some direct training evidence. Limited means findings are preliminary or indirect. Biomechanical notes describe anatomy and force direction. A higher EMG signal alone cannot establish greater muscle growth.</p>'+
   [...new Set([...keys,'base','ns','acsm','rom','emg'])].map(k=>{const [title,year,url]=references[k];return '<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+esc(title)+' · '+year+' ↗</a>'}).join('')+'</details>'
 }
 function body(view,selection,exercise,interactive=false){
   const front=view==='Front',roles=exercise?[exercise.primary,exercise.secondary,exercise.stable]:[];
   const paint=ids=>{
     if(exercise){const i=roles.findIndex(arr=>arr.some(k=>ids.includes(k)));return colors[i<0?3:i]}
     return selection&&ids.includes(selection)?blue:colors[3]
   };
   let artwork='';
   for(const [zone,paths] of Object.entries(Atlas[view])){
     const g=G[region[zone]],ids=muscles.filter(m=>m.zone===zone).map(m=>m.id);
     if(zone==='hands')ids.push('ff','fe','pg','sg','cr');
     if(zone==='deltoids')ids.splice(ids.indexOf(front?'dr':'da'),1);
     const heat=typeof selection==='object'&&selection!==null;
     const active=interactive&&g&&g.id===selection;
     let fill=interactive?(active?blue:g?'#aebedb':'#dce3ef'):paint(ids);
     if(heat&&g)fill=selection[g.id]||colors[3];
     if(!interactive&&zone==='chest'&&!['pn'].includes(selection)&&!exercise?.primary.includes('pn')){
       const grad='fibers'+view;
       const shades=['pc','pm','pl'].map(k=>paint([k]));
       artwork+='<defs><linearGradient id="'+grad+'" x2="0%" y2="100%">'+shades.map((c,i)=>'<stop offset="'+[0,33,74][i]+'%" stop-color="'+c+'"/><stop offset="'+[33,74,100][i]+'%" stop-color="'+c+'"/>').join('')+'</linearGradient></defs>';fill='url(#'+grad+')'
     }
     const attrs=interactive&&g?' tabindex="0" role="button" aria-label="'+esc(g.name)+'" aria-pressed="'+!!active+'" data-go="zone:'+g.id+'"'+(heat?' data-do="zone:'+g.id+'"':'')+'':'';
     artwork+='<g fill="'+fill+'"'+attrs+'>'+paths.map((d,i)=>{
       let sub;
       if(!interactive&&zone==='upper-back')sub=[1,5].includes(i)?['lu','ll']:['inf','tm','ta','rn','rm'];
       if(!interactive&&zone==='obliques')sub=[7,15].includes(i)?['oe','oi']:['sa','oe'];
       if(!interactive&&zone==='abs')sub=[3,7].includes(i)?['al','tv']:['au','tv'];
       return '<path '+(sub?'fill="'+paint(sub)+'" ':'')+'d="'+d+'"/>'
     }).join('')+'</g>';
   }
   return '<svg class="anatomy" viewBox="'+(front?0:724)+' 0 724 1448" role="'+(interactive?'group':'img')+'" aria-label="'+view+' muscle map">'+artwork+'</svg>'
 }
 function mini(k,e){
   const views=e?['Front','Back']:[(M[k].zone in Atlas.Front&&!['dr','tl','to','ti','sn','ce','tu','cm','cl','so'].includes(k))?'Front':'Back'];
   return '<div class="mini">'+views.map(v=>'<figure>'+body(v,k,e)+'<figcaption>'+v+'</figcaption></figure>').join('')+'</div>'
 }
 const icon=tool=>{
   const path=({'Cable':'M5 21V4h14v3M15 7h7m-4 0v8l-4 4m4-4 4 4','Kettlebell':'M8 8C3 -1 21 -1 16 8M6 20C-1 4 25 4 18 20z','Resistance band':'M4 17L16 4C20 0 24 4 20 8L8 21C4 25 0 21 4 17','Machine':'M4 20h16M8 20V5h9v8h-4M3 15h6','Bodyweight':'M12 3v2M5 7l7 3 7-3m-7 3v5l-5 6m5-6 5 6'})[tool==='No equipment'?'Bodyweight':tool]||'M3 9v6m4-10v14m10-14v14m4-10v6M3 12h18';
   return '<svg class="gear" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
 };
 function row(e){
   return '<div class="exrow">'+btn('exercise:'+e.id,icon(e.tools[0])+'<span>'+esc(e.name)+'<small>'+esc(e.tools[0])+' · '+esc(e.difficulty)+' · '+esc(e.kind)+'</small></span>','exlink')+favorite(e)+'</div>'
 }
 function related(id,g){
   const ids=id?[id]:g?G[g].ids:[];
   if(!ids.length)return items;
   const priority=e=>e.primary[0]===id?0:e.primary.some(k=>ids.includes(k))?1:id&&e.secondary.includes(id)?2:id&&e.stable.includes(id)?3:9;
   return items.filter(e=>priority(e)<9).sort((a,b)=>priority(a)-priority(b))
 }
 function groupPanel(g){
   const list=related('',g.id);
   return '<div class="selection">'+hint(g.subtitle)+h(g.name)+'<p>'+esc(g.training)+'</p>'+choices(g.ids)+btn('list:'+g.id,'View Exercises · '+list.length,'wide primary')+'</div>'
 }
 const field=q=>'<input type="search" id="guideSearch" value="'+esc(q)+'" placeholder="Try upper chest, VMO or dumbbells" aria-label="Search muscles and exercises">';
 function directory(){
   const {q,view,group,zoom}=current,g=G[group];
   if(q){
     const targets=muscles.filter(m=>match(muscleText(m),q)),hits=items.filter(e=>match(e.search,q));
     return wrap(h('Muscles · '+targets.length)+choices(targets.map(m=>m.id))+h('Exercises · '+hits.length)+hits.map(row).join('')+(!targets.length&&!hits.length?'<p>Try a different muscle, exercise or piece of equipment.</p>':''))
   }
   return '<div class="guideGrid">'+(feature('map')?wrap('<div class="bar">'+actions(['Front','Back'].map(v=>btn('view:'+v,v,view===v?'primary':'','aria-pressed="'+(view===v)+'"')).join(''))+btn('reset','Reset','link')+'</div>'+
   '<div class="mapArea"><div class="scrollMap"><div style="width:'+zoom*100+'%;height:'+zoom*100+'%">'+body(view,group,null,true)+'</div></div><div class="zoom">'+btn('plus','＋','','aria-label="Zoom in"')+btn('minus','−','','aria-label="Zoom out"')+'</div></div><div class="mapCaption" aria-live="polite">'+(g?esc(g.name)+' · '+g.ids.length+' areas':'Choose a region on the map')+'</div>','mapBox'):'')+
   '<div>'+(g?wrap(groupPanel(g)):'')+wrap(h('Muscle groups')+'<p>Explore '+muscles.length+' muscles, regions and functions.</p><div class="directory">'+groups.map(x=>btn('group:'+x.id,'<span>'+esc(x.name)+'<small>'+esc(x.subtitle)+'</small></span><b>'+(x.id===group?'−':'+')+'</b>',x.id===group?'soft':'','aria-expanded="'+(x.id===group)+'"')).join('')+'</div>')+'</div></div>'
 }
 function musclePage(m){
   const g=G[m.parent],list=related(m.id);
   return '<div class="guideGrid"><div>'+wrap(hint(g.name+' / '+(deep.has(m.id)?'Deep or partly covered':'Anatomy'))+h(m.name,1)+(feature('latin')?'<p>'+esc(m.latin)+'</p>':'')+'<div class="spot">'+(feature('illustrations')?mini(m.id):'')+'<div><b>'+esc(m.location)+'</b><p>'+esc(m.action)+'</p><small>Blue shows the approximate surface region'+(deep.has(m.id)?' over this deeper structure':'')+'.</small></div></div>'+btn('list::'+m.id,'View Exercises · '+list.length,'primary wide')+facts([['Also helps',m.assist],['Joints & structures',m.joints]])+h('Related areas',3)+choices(g.ids.filter(k=>k!==m.id)))+'</div><div>'+
   wrap(h('Exercises')+'<p>Direct work first, followed by assisting or stabilizing roles.</p>'+list.slice(0,4).map(row).join('')+btn('list::'+m.id,'All exercises →','link'))+
   wrap(h('Training considerations',3)+'<p>'+esc(g.training)+'</p>'+h('Common misconception',3)+'<p>'+esc(g.myth)+'</p>'+refs(g.ref))+'</div></div>'
 }
 function matchFilters(e){
   return filterGroups.every(([title,options,key])=>{
     const selected=current.filters.filter(x=>options.includes(x));
     return !selected.length||selected.some(x=>Array.isArray(e[key])?e[key].includes(x):e[key]===x)
   })
 }
 const options=k=>[...new Set(items.flatMap(e=>e[k]))];
 const filterGroups=[['Equipment',options('tools'),'tools'],['Exercise type',options('kind'),'kind'],['Sides',options('side'),'side'],['Movement',options('movement'),'movement'],['Experience',options('difficulty'),'difficulty'],['Emphasis',options('emphasis'),'emphasis']];
 function results(){
   const {id,muscle,q,only}=current;
   const list=related(muscle,id).filter(e=>(!only||favs().includes(e.id))&&matchFilters(e)&&match(e.search,q));
   return hint(countLabel(list.length,'exercise'))+(list.map(row).join('')||'<p>Try clearing a filter or star an exercise to save it here.</p>')
 }
 function listPage(){
   const {id,muscle,filters,only,q}=current;
   return wrap(h(muscle?label(muscle):id?G[id].name:'Exercise library',1)+field(q)+actions((!feature('favorites')?'':btn('only','★ Favorites',only?'soft':'','aria-pressed="'+!!only+'"'))+btn('clear','Clear filters','link'))+
   '<details '+(current.expanded?'open':'')+' id="filterBox"><summary>Filters · '+filters.length+'</summary><p>Choose any option within a row. Each selected row narrows the results.</p>'+
   filterGroups.map(([title,opts])=>hint(title)+actions(opts.map(x=>btn('filter:'+x,esc(x),filters.includes(x)?'primary':'','aria-pressed="'+filters.includes(x)+'"')).join(''))).join('')+'</details><div id="hits">'+results()+'</div>','gColumn')
 }
 function performance(e){if(!feature('previous'))return '';
   const u=state.draft.unit,history=[];
   for(const x of state.history){
     const ex=x.exercises.map(a=>({...a,sets:a.sets.filter(s=>!s.rig)})).filter(a=>a.sets.length&&find(a.name)===e&&(!machine(e)||(a.device||'')===apparatus(e)));
     if(ex.length)history.push({...x,exercises:ex.map(a=>({...a,name:e.name}))})
   }
   if(!history.length)return '';
   history.sort((a,b)=>a.date.localeCompare(b.date));
   const all=history.flatMap(x=>x.exercises.flatMap(a=>a.sets.map(s=>({s,x}))));
   const recent=all.at(-1),working=all.filter(a=>!a.s.warm),last=working.at(-1)||recent;
   const unit=last.s.w&&e.measure!=='assist'?u:quantity(last.s).toLowerCase(),metric=a=>a.s.w&&e.measure!=='assist'?a.s.w*toLb(a.x.unit)/toLb(u):a.s.r;
   const data=working.filter(a=>a.s.mode===last.s.mode);
   const points=new Map();
   for(const a of data)points.set(a.x.date,Math.max(points.get(a.x.date)||0,metric(a)));
   const y=[...points.values()],peak=y.reduce((a,b)=>Math.max(a,b),0);
   const est=!feature('max')||e.measure||machine(e)?null:estimate(history,e.name,today(),u).max;
   const coords=y.map((v,i)=>[(y.length===1?200:10+i*380/(y.length-1)),95-84*v/peak]);
   return wrap(hint('Your history')+h(e.name,3)+facts([['Last trained',pretty(recent.x.date)],['Last working set',working.length?showSet(last.s,last.x.unit):'Warm-ups only'],['Recorded sets',all.length],...(peak?[['Best '+(last.s.w&&e.measure!=='assist'?'load':unit),fmt(peak)+' '+unit]]:[]),...(est?[['90-day estimated 1RM',fmt(est)+' '+u]]:[])])+(feature('graphs')&&peak?'<details open><summary>Daily best · '+unit+'</summary><svg viewBox="0 0 400 106" role="img" aria-label="Best by training day in '+unit+'"><path d="M0 30H400M0 65H400M0 100H400" stroke="#e0e7f6"/><polyline stroke="#243bea" stroke-width="3" fill="none" points="'+coords.join(' ')+'"/>'+coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#243bea"/>').join('')+'</svg><small>'+[...points].map(([d,v])=>pretty(d)+' · '+fmt(v)).join(' / ')+'</small></details>':''),'performance')
 }
 function exists(e){return state.draft.exercises.some(a=>find(a.name)===e)}
 function add(e){
   if(exists(e)){toast('Already in this workout');return}
   const draft=state.draft.exercises;
   const original=state.edit===null&&JSON.stringify(draft)===JSON.stringify(fresh().exercises);
   if(original)draft[0]=lift(e.name);else draft.push(lift(e.name));
   Usage.beginWorkout();const saved=persist();if(saved)Usage.track('exercise_added');draw();toast(saved?e.name+' added to your workout':'Added in memory. Back up this session.')
 }
 function exercisePage(e){
   const g=G[e.group];
   const legend=[['Primary',e.primary],['Secondary',e.secondary],['Stabilizers',e.stable],['Other areas',[]]].map(([name,ids],i)=>!feature([null,"secondary","stability"][i])?"":
     '<div class="role"><i style="background:'+colors[i]+'"></i><div><b>'+name+'</b><br>'+ids.map(k=>btn('muscle:'+k,esc(label(k)),'link')).join(' ')+(i===1&&!ids.length?'<small>No other major target listed</small>':'')+'</div></div>').join('');
   const [grade,note,ref]=e.evidence;
   return '<div class="guideGrid"><div>'+wrap('<div class="bar">'+hint(g.name+' / '+e.movement)+favorite(e)+'</div>'+h(e.name,1)+'<p>'+esc(e.tools.join(' · '))+' · '+e.difficulty+'</p>'+
   (exists(e)?btn('workout','In workout · Open draft →','primary wide'):btn('add:'+e.id,'＋ Add to Workout','primary wide'))+act('labPick:'+e.id,'Analyze in Setbook Lab','soft wide')+(feature('illustrations')?mini(null,e):'')+'<div class="legend">'+legend+'</div><small>Colors show roles in approximate surface regions. Overlaps show the main role. Deep structures are listed by name. Colors do not measure activation.</small>')+performance(e)+'</div><div>'+
   (feature('instructions')?wrap(h('How to perform it')+'<ol>'+e.instructions.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><div class="tip">'+hint('Technique cue')+esc(e.cue)+'</div>'+facts([...(feature('mistakes')?[['Avoid',e.error]]:[]),['Safety',e.safety],['Movement',e.kind+' · '+e.side+' · '+e.movement],['Joint action',e.action],...(e.aliases.length?[['Also called',e.aliases.join(', ')]]:[])])):'')+
   (feature('science')?wrap(h('Targeting & evidence',3)+'<p><b>'+grade+'</b> · '+esc(note)+'</p><p>'+esc(g.myth)+'</p>'+refs(ref,g.ref)):'')+
   (feature('alternatives')?wrap(h('Alternatives',3)+e.alternatives.map(id=>row(E[id])).join('')):'')+'</div></div>'
 }
 function activity(){
   const end=dayNumber(today()),counts={},last={};
   for(const h of state.history){
     const age=end-dayNumber(h.date);if(age<0)continue;
     for(const ex of h.exercises){
       const e=find(ex.name),n=ex.sets.filter(s=>!s.warm).length;if(!e||!n)continue;
       for(const id of new Set(e.primary)){
         if(age<7)counts[id]=(counts[id]||0)+n;
         if(!last[id]||last[id]<h.date)last[id]=h.date
       }
     }
   }
   return wrap(h('Muscle activity',1)+'<p>Direct working sets over the last seven days. Each set counts once per listed primary region, so rows overlap. Warm-ups, secondary roles and unrecognized custom lifts are excluded. Last trained covers all dates.</p>'+groups.map(g=>'<details><summary>'+esc(g.name)+'</summary>'+g.ids.filter(k=>M[k].parent===g.id).map(k=>'<div class="bar statline">'+btn('muscle:'+k,esc(label(k)),'link')+'<small>'+countLabel(counts[k]||0,'set')+' · '+(last[k]?pretty(last[k]):'Never')+'</small></div>').join('')+'</details>').join(''),'gColumn')
 }
 function draw(){
   const root=$('guide'),c=current;
   let content='';
   if(c.type==='home'){
     content='<div class="bar title">'+h('Muscle Guide',1)+actions(btn('list','Exercises · '+items.length,'primary')+(feature('load')?btn('activity','Muscle activity'):''))+'</div>'+field(c.q)+'<div id="directory">'+directory()+'</div>'
   }else{
     const trail=c.type==='exercise'?G[E[c.id].group].name:c.type==='muscle'?G[M[c.id].parent].name:c.type==='activity'?'Activity':'Exercises';
     content=actions(btn('back','← Back')+btn('home','Muscle Guide','link')+'<small>/ '+esc(trail)+'</small>')+
      (c.type==='exercise'?exercisePage(E[c.id]):c.type==='muscle'?musclePage(M[c.id]):c.type==='list'?listPage():activity())
   }
   root.innerHTML=content;
   root.onclick=ev=>{
     const target=ev.target.closest('[data-go]');if(!target)return;
     const [a,id,muscle]=target.dataset.go.split(':');
     if(a==='activity'){goTab('load');return}
     if(a==='home'){reset();draw();scrollTo(0,0);return}
     if(a==='back')return back();
     if(a==='workout'){show('log');scrollTo(0,0);return}
     if(a==='add')return add(E[id]);
     if(a==='fav'){
       state.favorites=favs().includes(id)?favs().filter(x=>x!==id):[...favs(),id];persist();
       if(c.only)$('hits').innerHTML=results();else target.outerHTML=favorite(E[id]);return
     }
     if(['exercise','muscle','list','activity'].includes(a))return go(a,id,{muscle});
     if(a==='filter'||a==='only'||a==='clear'){
       c.expanded=$('filterBox').open;
       if(a==='filter')c.filters=c.filters.includes(id)?c.filters.filter(x=>x!==id):[...c.filters,id];
       if(a==='only')c.only=!c.only;
       if(a==='clear'){c.filters=[];c.q='';c.only=false}
       draw();return
     }
     if(a==='view'){c.view=id;c.zoom=1;c.group=''}
     if(a==='group'||a==='zone'){if(a==='zone')Usage.track('body_map_used');
       c.group=a==='group'&&c.group===id?'':id;
       if(a==='group'&&!(G[id].zone in Atlas[c.view]))c.view=c.view==='Front'?'Back':'Front'
     }
     if(a==='reset'){c.group='';c.zoom=1}
     if(a==='plus'||a==='minus')c.zoom=Math.min(3,Math.max(1,c.zoom+(a==='plus'?.5:-.5)));
     const old=root.querySelector('.scrollMap'),x=old.scrollLeft,y=old.scrollTop;
     $('directory').innerHTML=directory();
     const scroll=root.querySelector('.scrollMap');
     scroll.scrollLeft=a==='plus'||a==='minus'?(scroll.scrollWidth-scroll.clientWidth)/2:x;
     scroll.scrollTop=a==='plus'||a==='minus'?(scroll.scrollHeight-scroll.clientHeight)/2:y;
     if((a==='group'||a==='zone')&&c.group&&(innerWidth<810||a==='group'))root.querySelector('.selection').scrollIntoView({block:'nearest'})
   };
   root.onkeydown=ev=>{
     if(ev.target.tagName==='g'&&['Enter',' '].includes(ev.key)){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
   };
   if($('guideSearch'))$('guideSearch').oninput=ev=>{
     c.q=ev.target.value;
     if(c.type==='home')$('directory').innerHTML=directory();else $('hits').innerHTML=results()
   }
 }
 return {reset,draw,performance,body,browse:id=>go('list',G[id]?id:'',{muscle:M[id]?id:''}),open:id=>go('exercise',id)}
})();


'use strict';
// Run the tag only in the empty visit document. No app UI, inputs or private routes.
function setbookTag(){
 const id='G-XEH5CCFVB1',url='https://catwood-droid.github.io/s-766d4c09d98ee959b8/';
 window.dataLayer=[];window.gtag=tag;
 function tag(){window.dataLayer.push(arguments)}
 // Bind the dedicated port once, only to this frame's same-origin parent.
 let channel;
 window.addEventListener('message',e=>{
  if(channel||e.source!==parent||e.origin!==location.origin||e.data?.op!=='start'||!e.data.device||!e.ports?.[0])return;
  channel=e.ports[0];channel.onmessage=event=>receive(event.data);
  start(e.data)
 });
 function start(m){
   // In this frame only, observe the result of GA fetches without changing
   // their URL, method, payload, response or retry behavior.
   const fetchRequest=window.fetch;
   if(fetchRequest)window.fetch=function(input,...args){
    const result=fetchRequest.call(window,input,...args);
    try{
     const u=new URL(typeof input==='string'?input:input.url||input.href);
     if(u.protocol==='https:'&&/(^|\.)(google-analytics\.com|analytics\.google\.com)$/.test(u.hostname)&&u.pathname==='/g/collect'){
      result.then(r=>channel.postMessage(r.type==='opaque'?'opaque':r.ok?'response':'failed'),()=>channel.postMessage('failed')).catch(()=>{})
     }
    }catch{}
    return result
   };
   tag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
   tag('consent','update',{analytics_storage:'granted'});
   // Set each default before js as well as config. The stream can fire at initialization.
   for(const [key,value] of Object.entries({
    send_page_view:false,ads_data_redaction:true,allow_google_signals:false,allow_ad_personalization_signals:false,
    allow_enhanced_conversions:false,page_location:url,page_title:'Setbook',page_referrer:'',ignore_referrer:true,
    cookie_domain:'none',cookie_path:new URL(url).pathname,cookie_prefix:'sb23',...(m.device?{client_id:m.device}:{})
   }))tag('set',key,value);
   tag('js',new Date());
   tag('config',id,{...(m.device?{client_id:m.device}:{}),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
    page_location:url,page_title:'Setbook',page_referrer:'',cookie_update:false,ignore_referrer:true,allow_enhanced_conversions:false});
   const el=document.createElement('script');el.async=true;el.referrerPolicy='no-referrer';
   el.onload=()=>channel.postMessage('ready');el.onerror=()=>channel.postMessage('blocked');
   el.src='https://www.googletagmanager.com/gtag/js?id='+id;
   document.head.append(el)
 }
 function receive(m){
  if(m.op==='event'){
   tag('event',m.name,{...m.params,send_to:id});channel.postMessage({queued:m.name})
  }
  else if(m.op==='off'){window['ga-disable-'+id]=true;channel.close()}
 }
}
if(document.documentElement?.id==='setbook-visit'){
 if(window.parent!==window&&location.origin==='https://catwood-droid.github.io'&&location.pathname==='/s-766d4c09d98ee959b8/visit.html'&&!location.search&&!location.hash)setbookTag()
}else globalThis.SetbookUsage=(()=>{
 const events=new Set(('existing_account_seen logout backup_created backup_restored session_restored app_installed '+
 'workout_started workout_completed exercise_added template_created template_used equipment_calculator_used plate_calculator_used warmup_generator_used exercise_substitution_used '+

 'muscle_guide_opened body_map_used setbook_lab_opened lab_analysis_completed exercise_comparison_used progress_opened report_generated calendar_opened '+
 'customization_opened dashboard_edited navigation_customized settings_restored tutorial_started tutorial_complete tutorial_skipped tutorial_replayed '+
 'share_opened qr_viewed link_copied share_initiated template_share_initiated').split(' '));
 const pages={app:'Setbook',home:'Home',log:'Workout',insights:'Progress',guide:'Guide',lab:'Lab',settings:'Profile',past:'History',trends:'Graphs',reports:'Reports',records:'Records',goals:'Goals',calendar:'Calendar',share:'Share',templates:'Templates',load:'Load',power:'Standards'};
 const opens={guide:'muscle_guide_opened',lab:'setbook_lab_opened',insights:'progress_opened',calendar:'calendar_opened',share:'share_opened'};
 const consentKey='setbook:metrics:permission:v1';
 const restricted=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 function decision(){try{return localStorage.getItem(consentKey)}catch{return 'no'}}
 function remember(value){try{localStorage.setItem(consentKey,value)}catch{}}
 function identifier(){
  let id=localStorage.getItem(key);
  if(!/^\d{1,10}\.\d{10}$/.test(id)){id=crypto.getRandomValues(new Uint32Array(1))[0]+'.'+Math.floor(Date.now()/1000);localStorage.setItem(key,id)}
  return id
 }
 const key='setbook:metrics:device:v1',origin='https://catwood-droid.github.io',root='/s-766d4c09d98ee959b8/';
 let frame,ready=false,last='',queue=[],timer,source='',active=false,granted=false,landingSent=false;
 const policy='Google Analytics stays off until you allow it. Optional Google Analytics uses a random browser identifier, device information, approximate location derived from IP and generic feature events. Google receives the network request. No account identity, workout values, searches, ingredients, personal details or notes are included. Advertising signals are disabled. Change your choice in Profile at any time. Your encrypted account works either way.';
 function normalize(value,method){
  const a=value.reporting,valid=a?.version===1&&['new','existing','restored'].includes(a.cohort);
  value.reporting={version:1,cohort:method==='restore'?'restored':method==='new'?'new':valid?a.cohort:'existing',
   dispatch:method==='restore'?'excluded':valid&&a.counted?'dispatched':valid&&['pending','failed','excluded'].includes(a.dispatch)?a.dispatch:method==='new'||!valid||a.cohort==='existing'?'pending':'excluded',
   counted:valid&&a.counted===true,choice:method!=='restore'&&valid&&['yes','no'].includes(a.choice)?a.choice:null};
 }
 function params(name,v){
  if(name==='setbook_open'&&['cold_start','foreground_return'].includes(v))return {open_type:v};
  if(events.has(name))return {};
  if(name==='login'&&['password','pin'].includes(v))return {method:v};
  if(name==='sign_up'&&v==='local_account')return {method:v};
  if(name==='preset_selected'&&['Simple','Standard','Advanced','Nutrition Only','Workout Only','Custom'].includes(v))return {preset:v};
  if(name==='tutorial_step_completed'&&Number.isInteger(v)&&v>0&&v<=12)return {step_number:v};
  if(name==='page_view'&&typeof v==='string'&&Object.hasOwn(pages,v))return {page_title:'Setbook · '+pages[v],page_location:origin+root+v,page_referrer:''};
 }
 let port,connection='idle';
 const statusText={
  idle:'Inactive on this screen.',
  loading:'Connecting to Google Analytics…',
  ready:'Google’s tag loaded. Waiting for activity.',
  queued:'Event passed to Google’s tag. Network response unconfirmed.',
  response:'Google’s endpoint responded successfully. Check Realtime for reporting.',
  opaque:'Request completed. Browser privacy rules hide the response status.',
  failed:'Request failed or was blocked. Check your connection.',
  timeout:'No reply from the analytics frame. The app still works.',
  blocked:'Google’s tag could not load. It may be blocked or offline.',
  unavailable:'Connection unavailable in this browser.',
  local:'Reporting only runs on the official Setbook link.',
  off:'Off by choice.',
  restricted:'Off due to browser privacy settings.'
 };
 function describe(){
  if(restricted())return statusText.restricted;
  if(state?.reporting?.choice!=='yes'||decision()==='no')return statusText.off;
  if(navigator.onLine===false)return 'Offline. No connection to Google.';
  return statusText[connection]
 }
 function status(value){
  connection=value;
  const label=$('usageConnection');if(label)label.textContent=describe()
 }
 let cold=false,away=null,lastEvent='',lastTime='',pageSent=false,accountSent=false,inFlight=0;
 function send(m){
  try{if(!port)return false;port.postMessage(m);if(m.op==='event')inFlight++;return true}
  catch{status('unavailable');return false}
 }
 function opening(){
  if(!active||!session||session.demo||document.hidden)return;
  if(!cold){cold=true;track('setbook_open','cold_start')}
  else if(away!==null&&Date.now()-away>=30000)track('setbook_open','foreground_return');
  away=null
 }
 const hide=()=>{if(active&&session&&!session.demo)away??=Date.now()};
 document.addEventListener?.('visibilitychange',()=>document.hidden?hide():opening());
 window.addEventListener('pagehide',hide);
 window.addEventListener('pageshow',opening);
 window.addEventListener('online',()=>{if(session&&!session.demo&&!active&&state?.reporting?.choice==='yes'&&decision()!=='no'){launch();screen(page);opening()}});
 function diagnostic(){
  const rows=[['Measurement ID','G-XEH5CCFVB1'],['Account choice',state?.reporting?.choice||'Undecided'],['Browser',restricted()?'Restricted':decision()||'Undecided'],['Production URL',official()?'Yes':'No'],['Tag loaded',ready?'Yes':'Unconfirmed'],['Page view passed to tag',pageSent?'Yes':'No'],['Pending events',queue.length+inFlight],['Account event',state?.reporting?.dispatch||'Unknown'],['Last tag handoff',lastEvent||'None'],['Local time',lastTime||'—'],['Connection',describe()],['Google receipt','Unconfirmed']];
  return rows.map(([k,v])=>'<p>'+esc(k)+' · '+esc(v)+'</p>').join('')
 }
 const official=()=>location.origin===origin&&[root,root+'index.html'].includes(location.pathname);
 const debug=()=>{try{return sessionStorage.getItem('setbook:diagnostics')==='on'}catch{return false}};
 function dispatchState(value){
  const a=state?.reporting;if(!a||session?.demo||a.counted||a.dispatch==='excluded'||a.dispatch===value)return;
  const old=a.dispatch;a.dispatch=value;a.counted=value==='dispatched';
  if(!persist()){a.dispatch=old;a.counted=false}
 }
 function track(name,value){
  if(restricted()||navigator.onLine===false||!active||!granted||!session||session.demo||state.reporting?.choice!=='yes')return;
  const fields=params(name,value);if(!fields)return;
  const message={op:'event',name,params:fields};
  if(ready)send(message);else if(queue.length<64)queue.push(message)
 }
 function screen(id){
  if(!active||!granted)return;
  if(!Object.hasOwn(pages,id)){if(last)return;id='app'}
  if(last===id)return;
  last=id;track('page_view',id);if(opens[id])track(opens[id]);if(id==='share')track('qr_viewed')
 }
 function stop(clear=false,reason='idle'){
  if(['blocked','timeout','unavailable'].includes(reason)&&state?.reporting?.choice==='yes')dispatchState('failed');
  lastEvent=lastTime='';inFlight=0;pageSent=accountSent=false;away=null;landingSent=false;
  active=false;granted=false;ready=false;last='';queue=[];clearTimeout(timer);
  send({op:'off'});port?.close();port=null;frame?.remove();frame=null;status(reason);
  if(clear){
   try{localStorage.removeItem(key)}catch{}
   for(const k of ['sb23_ga','sb23_ga_XEH5CCFVB1'])try{document.cookie=k+'=; Max-Age=0; Path='+root+'; SameSite=Lax; Secure'}catch{}
  }
 }
 function launch(){
  if(active||session?.demo||restricted()||decision()==='no'||(session?state.reporting.choice!=='yes':decision()!=='yes')||navigator.onLine===false)return;
  if(!official()){status('local');return}
  try{
   const device=identifier();granted=true;
   frame=document.createElement('iframe');frame.title='Optional usage analytics';
   frame.setAttribute('aria-hidden','true');frame.setAttribute('credentialless','');frame.tabIndex=-1;
   frame.style.cssText='position:fixed;width:300px;height:150px;left:-450px;top:0;opacity:0;pointer-events:none;border:0';
   frame.referrerPolicy='no-referrer';frame.src='./visit.html';
   const owned=frame;
   frame.onload=()=>{
    if(owned!==frame||!active||port)return;
    try{
     const link=new MessageChannel();
     port=link.port1;
     port.onmessage=e=>{
      if(port!==link.port1||!active)return;
      if(e.data==='blocked'){stop(false,'blocked');return}
      if(e.data==='ready'&&!ready){ready=true;clearTimeout(timer);status('ready');flush();return}
      if(!ready)return;
      if(e.data?.queued){
       inFlight=Math.max(0,inFlight-1);lastEvent=e.data.queued;lastTime=new Date().toLocaleTimeString();
       if(lastEvent==='page_view')pageSent=true;
       if(accountSent&&['sign_up','existing_account_seen'].includes(lastEvent))dispatchState('dispatched');
       if(connection==='ready')status('queued')
      }
      if(['failed','opaque','response'].includes(e.data))status(e.data)
     };
     owned.contentWindow.postMessage({op:'start',device},location.origin,[link.port2])
    }catch{stop(false,'unavailable')}
   };
   active=true;status('loading');
   timer=setTimeout(()=>{if(!ready&&frame===owned)stop(false,'timeout')},15000);
   document.body.append(frame)
  }catch{stop(false,'unavailable')}
 }
 function flush(){
  const a=state?.reporting;
  for(const m of queue)send(m);queue=[];
  if(granted&&!accountSent&&a?.choice==='yes'&&!a.counted&&a.dispatch!=='excluded'&&a.cohort!=='restored'){
   accountSent=true;
   if(a.cohort==='existing')track('existing_account_seen');else track('sign_up','local_account')
  }
 }
 window.addEventListener('storage',e=>{if((e.key===key||e.key===null)&&!e.newValue||e.key===consentKey&&e.newValue==='no')stop()});
 window.addEventListener('appinstalled',()=>track('app_installed'));
 function entered(method){
  if(method==='pin'||method==='password')track('login',method);
  else if(method==='remembered')track('session_restored');
  else if(method==='restore')track('backup_restored')
 }
 function landing(){
  if(session||restricted()){if($('visitorPrivacy'))$('visitorPrivacy').hidden=true;return}
  const saved=decision();
  const banner=$('visitorPrivacy');
  banner.hidden=false;
  $('visitorChoices').hidden=!!saved;$('visitorManage').hidden=!saved;
  $('visitorManage').onclick=()=>{$('visitorChoices').hidden=false;$('visitorManage').hidden=true};
  for(const b of banner.querySelectorAll('[data-visitor]'))b.onclick=()=>{
   const v=b.dataset.visitor;
   remember(v);if(v==='no')stop(true);else visitorView();
   $('visitorChoices').hidden=true;$('visitorManage').hidden=false
  };
  if(saved==='yes')visitorView()
 }
 function visitorView(){
  launch();if(!active||landingSent)return;
  landingSent=true;
  const ev={op:'event',name:'page_view',params:{page_title:'Setbook',page_location:origin+root,page_referrer:''}};
  if(ready)send(ev);else queue.push(ev)
 }
 function attach(method){
  if(session.demo)return;
  source=method;
  const banner=$('usageBanner');
  let choice=state.reporting.choice;
  if(decision()==='no'||restricted())choice='no';
  if(!choice&&decision()==='yes'&&method!=='restore')choice='yes';
  if(choice!==state.reporting.choice){state.reporting.choice=choice;persist()}
  banner.hidden=!!choice;
  if(choice==='no')dispatchState('excluded');
  if(choice==='yes'){launch();if(ready)flush();entered(method);opening()}else{stop(choice==='no')}
 }
 function set(choice){
  if(!session||session.demo)return;
  const a=state.reporting,prior=a.choice;
  if(choice==='yes'&&restricted()){toast('Analytics blocked by browser privacy settings');return}
  if(choice==='no'){source='';remember('no');stop(true);dispatchState('excluded')}
  a.choice=choice;
  if(!persist()){a.choice=choice==='no'?'no':prior;toast('Could not save privacy preference. Check storage.');return}
  remember(choice);$('usageBanner').hidden=true;
  if(choice==='yes'&&(!active||prior!=='yes')){
   launch();
   if(!prior)entered(source);
   screen(page);opening()
  }
  if($('modal').open)closeDialog();
  toast(choice==='yes'?'Optional analytics allowed':'Optional analytics off')
 }
 function privacy(){
  modal('Privacy & analytics',(session.demo?'':'<p><strong>Connection · 2.5</strong><br><span role="status" id="usageConnection">'+esc(describe())+'</span></p>')+(debug()?'<details><summary>Local analytics diagnostics</summary>'+diagnostic()+'</details>':'')+note(policy)+note('Your browser remembers this choice. An account that declined stays off until you re-enable it. Restoring a backup asks again. Turning analytics off removes the local analytics identifier and stops future events. Earlier reports remain with Google.')+
    note('Setbook stores records locally. Searching packaged products sends the query or barcode to Open Food Facts. Backups and shared files go where you choose.')+
    '<p><a target="_blank" rel="noopener noreferrer" href="https://policies.google.com/privacy">Google privacy policy ↗</a></p>'+
    (session.demo?note('Analytics are off in the demo.'):note('Analytics · '+(state.reporting.choice==='yes'?'Allowed':'Off'))+flex(act('analyticsYes','Allow analytics','soft')+act('analyticsNo','No thanks / turn off','soft'))))
 }
 function beginWorkout(){
  if(!active||state.edit!=null||state.draft.startedUsage)return;
  state.draft.startedUsage=true;track('workout_started')
 }
 Object.assign(commands,{privacy,analyticsYes:()=>set('yes'),analyticsNo:()=>set('no')});
 return {diagnostic,normalize,landing,attach,track,screen,stop,beginWorkout,params,events}
})();


'use strict';
// Advanced consent on the public landing screen only. All private views use opt-in.
// Run the tag only in the empty visit document. No app UI, inputs or private routes.
function setbookTag(){
 const id='G-XEH5CCFVB1',url='https://catwood-droid.github.io/s-766d4c09d98ee959b8/';
 window.dataLayer=[];window.gtag=tag;
 function tag(){window.dataLayer.push(arguments)}
 let started=false;
 window.addEventListener('message',({source,origin,data:m})=>{
  if(source!==parent||origin!==location.origin||!m)return;
  if(m.op==='start'&&!started){
   started=true;
   tag('consent','default',{analytics_storage:m.device?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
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
   el.onload=()=>parent.postMessage('ready',location.origin);el.onerror=()=>parent.postMessage('blocked',location.origin);
   el.src='https://www.googletagmanager.com/gtag/js?id='+id;
   document.head.append(el)
   }else if(m.op==='grant'&&started){
   tag('set','client_id',m.device);tag('consent','update',{analytics_storage:'granted'})
  }else if(m.op==='event'&&started)tag('event',m.name,{...m.params,send_to:id});
  else if(m.op==='off'){window['ga-disable-'+id]=true;started=false}
 })
}
if(document.documentElement?.id==='setbook-visit'){
 if(window.parent!==window&&location.origin==='https://catwood-droid.github.io'&&location.pathname==='/s-766d4c09d98ee959b8/visit.html'&&!location.search&&!location.hash)setbookTag()
}else globalThis.SetbookUsage=(()=>{
 const events=new Set(('existing_account_seen logout backup_created backup_restored session_restored app_installed '+
 'workout_started workout_completed exercise_added template_created template_used plate_calculator_used warmup_generator_used exercise_substitution_used '+
 'nutrition_opened food_logged barcode_used custom_food_created recipe_created meal_plan_created grocery_list_generated '+
 'muscle_guide_opened body_map_used setbook_lab_opened lab_analysis_completed exercise_comparison_used progress_opened report_generated calendar_opened '+
 'customization_opened dashboard_edited navigation_customized settings_restored tutorial_started tutorial_completed tutorial_skipped tutorial_replayed '+
 'share_opened qr_viewed link_copied share_initiated template_share_initiated').split(' '));
 const pages={groceries:'Groceries',home:'Home',log:'Workout',nutrition:'Diary',planner:'Planner',recipes:'Recipes',foodStats:'Insights',insights:'Progress',guide:'Guide',lab:'Lab',settings:'Profile',past:'History',trends:'Graphs',reports:'Reports',records:'Records',goals:'Goals',calendar:'Calendar',share:'Share',templates:'Templates',load:'Load',power:'Standards'};
 const opens={nutrition:'nutrition_opened',guide:'muscle_guide_opened',lab:'setbook_lab_opened',insights:'progress_opened',calendar:'calendar_opened',share:'share_opened'};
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
 const policy='Before a choice, the public screen can send a cookieless page view to Google. Declining stops further requests. Optional Google Analytics uses a random browser identifier, device information, approximate location derived from IP and generic feature events. Google receives the network request. No account identity, workout values, searches, ingredients, personal details or notes are included. Advertising signals are disabled. Change your choice in Profile at any time. Your encrypted account works either way.';
 function normalize(value,method){
  const a=value.reporting,valid=a?.version===1&&['new','existing','restored'].includes(a.cohort);
  value.reporting={version:1,cohort:method==='new'?'new':valid?a.cohort:method==='restore'?'restored':'existing',
   counted:valid&&a.counted===true,choice:method!=='restore'&&valid&&['yes','no'].includes(a.choice)?a.choice:null};
 }
 function params(name,v){
  if(events.has(name))return {};
  if(name==='login'&&['password','pin'].includes(v))return {method:v};
  if(name==='sign_up'&&v==='local_account')return {method:v};
  if(name==='preset_selected'&&['Simple','Standard','Advanced','Nutrition Only','Workout Only','Custom'].includes(v))return {preset:v};
  if(name==='tutorial_step_completed'&&Number.isInteger(v)&&v>0&&v<=12)return {step_number:v};
  if(name==='page_view'&&typeof v==='string'&&Object.hasOwn(pages,v))return {page_title:'Setbook · '+pages[v],page_location:origin+root+v,page_referrer:''};
 }
 function send(m){try{frame?.contentWindow?.postMessage(m,location.origin)}catch{}}
 function track(name,value){
  if(!active||!granted||!session||session.demo||state.reporting?.choice!=='yes')return;
  const fields=params(name,value);if(!fields)return;
  const message={op:'event',name,params:fields};
  if(ready)send(message);else if(queue.length<64)queue.push(message)
 }
 function screen(id){
  if(!active||!granted||last===id||!Object.hasOwn(pages,id))return;
  last=id;track('page_view',id);if(opens[id])track(opens[id]);if(id==='share')track('qr_viewed')
 }
 function stop(clear=false){
  active=false;granted=false;ready=false;last='';queue=[];clearTimeout(timer);
  send({op:'off'});frame?.remove();frame=null;
  if(clear){
   try{localStorage.removeItem(key)}catch{}
   for(const k of ['sb23_ga','sb23_ga_XEH5CCFVB1'])try{document.cookie=k+'=; Max-Age=0; Path='+root+'; SameSite=Lax; Secure'}catch{}
  }
 }
 function launch(allow=true){
  if(session?.demo||restricted()||location.origin!==origin||![root,root+'index.html'].includes(location.pathname))return;
  try{
   if(active){
    if(allow&&!granted){granted=true;const m={op:'grant',device:identifier()};if(ready)send(m);else queue.unshift(m)}
    return
   }
   const device=allow?identifier():null;
   granted=allow;
   frame=document.createElement('iframe');frame.title='Optional usage analytics';
   frame.setAttribute('aria-hidden','true');frame.setAttribute('credentialless','');frame.tabIndex=-1;
   frame.style.cssText='position:fixed;width:300px;height:150px;left:-450px;top:0;opacity:0;pointer-events:none;border:0';
   frame.referrerPolicy='no-referrer';frame.src='./visit.html';
   frame.onload=()=>send({op:'start',device});active=true;
   document.body.append(frame);timer=setTimeout(()=>{if(!ready)stop()},12000)
  }catch{stop()}
 }
 window.addEventListener('message',e=>{
  if(!active||!frame||e.source!==frame.contentWindow||ready)return;
  if(e.data==='blocked'){stop();return}
  if(e.data!=='ready')return;
  ready=true;clearTimeout(timer);
  flush()
 });
 function flush(){
  const a=state?.reporting;
  while(queue.length&&queue[0].op==='grant')send(queue.shift());
  if(granted&&a&&a.choice==='yes'&&!a.counted&&source!=='restore'&&(a.cohort==='existing'||a.cohort==='new'&&source==='new')){
   a.counted=true;
   if(persist()){if(a.cohort==='existing')track('existing_account_seen');else track('sign_up','local_account')}
   else a.counted=false
  }
  for(const m of queue)send(m);queue=[]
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
   remember(v);if(v==='no')stop(true);else launch(true);
   $('visitorChoices').hidden=true;$('visitorManage').hidden=false
  };
  if(saved!=='no'&&!landingSent){
   launch(saved==='yes');
   if(active){landingSent=true;queue.push({op:'event',name:'page_view',params:{page_title:'Setbook',page_location:origin+root,page_referrer:''}})}
  }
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
  if(choice==='yes'){launch();if(ready)flush();entered(method)}else{if(method==='new'||choice==='no')source='';stop(choice==='no')}
 }
 function set(choice){
  if(!session||session.demo)return;
  const a=state.reporting,prior=a.choice;
  if(choice==='yes'&&restricted()){toast('Analytics blocked by browser privacy settings');return}
  if(choice==='no'){source='';remember('no');stop(true)}
  a.choice=choice;
  if(!persist()){a.choice=choice==='no'?'no':prior;toast('Could not save privacy preference. Check storage.');return}
  remember(choice);$('usageBanner').hidden=true;
  if(choice==='yes'&&(!active||prior!=='yes')){
   launch();
   if(!prior&&source==='restore')entered('restore');
   screen(page)
  }
  if($('modal').open)closeDialog();
  toast(choice==='yes'?'Optional analytics allowed':'Optional analytics off')
 }
 function privacy(){
  modal('Privacy & analytics',note(policy)+note('Your browser remembers this choice. An account that declined stays off until you re-enable it. Restoring a backup asks again. Turning analytics off removes the local analytics identifier and stops future events. Earlier reports remain with Google.')+
    note('Setbook stores records locally. Searching packaged products sends the query or barcode to Open Food Facts. Backups and shared files go where you choose.')+
    '<p><a target="_blank" rel="noopener noreferrer" href="https://policies.google.com/privacy">Google privacy policy ↗</a></p>'+
    (session.demo?note('Analytics are off in the demo.'):note('Analytics · '+(state.reporting.choice==='yes'?'Allowed':'Off'))+flex(act('analyticsYes','Allow analytics','soft')+act('analyticsNo','No thanks / turn off','soft'))))
 }
 function beginWorkout(){
  if(!active||state.edit!=null||state.draft.startedUsage)return;
  state.draft.startedUsage=true;track('workout_started')
 }
 Object.assign(commands,{privacy,analyticsYes:()=>set('yes'),analyticsNo:()=>set('no')});
 return {normalize,landing,attach,track,screen,stop,beginWorkout,params,events}
})();

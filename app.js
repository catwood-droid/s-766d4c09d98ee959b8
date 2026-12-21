'use strict';
// Content blockers may remove the entire optional analytics module.
const Usage=globalThis.SetbookUsage||(()=>{
 const noop=()=>{};
 commands.privacy=()=>modal('Privacy & analytics',note('Analytics unavailable. No usage information is being sent. Records stay in this browser. Optional packaged searches contact Open Food Facts.'));
 return {normalize(x,via){
   if(!x.reporting||typeof x.reporting!=='object'||x.reporting.version!==1)x.reporting={version:1,cohort:via==='new'?'new':via==='restore'?'restored':'existing',counted:false,choice:null};
   if(via==='restore'){x.reporting.choice=null;x.reporting.cohort='restored';x.reporting.dispatch='excluded'}
 },landing:noop,attach:noop,track:noop,screen:noop,stop:noop,beginWorkout:noop}
})();
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const countLabel=(n,noun)=>n+' '+noun+(n===1?'':'s');
const fmt=n=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:Number(state?.customization?.current?.precision??1)});
const today=()=>{const n=new Date();return new Date(+n-n.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const blank=mode=>mode?{w:unladen(mode)?0:null,r:null,warm:false,mode}:{w:null,r:null,warm:false};
const quantity=s=>lengthMode(s.mode)?'Meters':['time','hold'].includes(s.mode)?'Seconds':'Reps';
const setText=(s,u='')=>(s.warm?'W ':'')+(s.mode==='assist'?'Assist ':'')+(s.mode==='added'?'+':'')+(s.w||s.mode==='assist'?fmt(s.w)+(u?' '+u:'')+' × ':'')+s.r+({time:' s',hold:' s',distance:' m',meters:' m',reps:' reps',body:' reps',band:' reps'}[s.mode]||'');
const entryHint=e=>{
 const m=e.sets[0].mode;
 if(m==='time'||m==='reps')return 'No load needed · Log '+quantity(e.sets[0]).toLowerCase();
 return standard(e.name)?.db||Library.find(e.name)?.tools.includes('Dumbbell')?'Use one dumbbell’s weight':'Include the bar when applicable'
};
function lift(name){const e=lookup(name);return {name,...(e?{eid:e.id}:{}),...(machine(e)&&state&&gym()?{device:apparatus(e)}:{}),sets:[blank(e?.measure)]}}
const fresh=(unit='lb')=>({date:today(),unit,exercises:[{name:'Bench Press',sets:[blank()]}]});
const storageKey='setbook-v2';
let state=null,session=null,mode='login',busy=false;
function warn(message){$('warning').hidden=false;$('warning').textContent=message}
function emptyState(){return {profile:null,history:[],draft:fresh(),edit:null}}
function legacyState(){
  const raw=localStorage.getItem(storageKey);
  if(raw)return JSON.parse(raw);
  const old=JSON.parse(localStorage.getItem('setbook1')||'[]');
  const prev=emptyState();
  prev.history=old.map(e=>({date:e.day,unit:e.unit,exercises:[{name:e.lift,sets:e.sets.map(([w,r])=>({w,r,warm:false}))}]})).filter(validWorkout);
  return prev;
}
function accountValid(x){
  const d=x?.draft;
  return !!d&&Resistance.validStore(x.machines)&&(x.bodyProfile==null||BodyData.valid(x.bodyProfile))&&(!x.nutrition||Fuel.validate(x.nutrition))&&typeof d.date==='string'&&(d.date===''||validDate(d.date))&&['kg','lb'].includes(d.unit)&&
    validProfile(x.profile)&&Array.isArray(x.history)&&x.history.every(validWorkout)&&
    (x.edit===null||Number.isInteger(x.edit)&&x.edit>=0&&x.edit<x.history.length)&&
    Array.isArray(d.exercises)&&d.exercises.length>0&&d.exercises.every(e=>
      typeof e.name==='string'&&e.name.trim()&&Array.isArray(e.sets)&&e.sets.length>0&&
      e.sets.every(s=>Resistance.matches(s,d.unit)&&[s.w,s.r].every(n=>n===null||Number.isFinite(n))&&typeof s.warm==='boolean'));
}
function persist(){
  if(!session)return false;
  if(session.demo){$('saveStatus').textContent='Demo · temporary changes';return true}
  try{
    const json=JSON.stringify(state);
    if(localStorage.getItem(session.id)!==session.raw){
      warn('Another tab changed this account. Back up your current work, then sign in again.');
      $('saveStatus').textContent='Changes not saved';return false
    }
    if(json!==session.json){
      const raw=Vault.seal(json,session.key,session.salt);
      localStorage.setItem(session.id,raw);session.raw=raw;session.json=json
    }
    $('saveStatus').textContent=session.name+' · Saved on this device';
    $('warning').hidden=true;return true
  }catch{
    $('saveStatus').textContent='Changes not saved';
    warn('Storage unavailable or full. Make an encrypted backup before leaving.');return false
  }
}
function hasLegacy(){return !!(localStorage.getItem(storageKey)||localStorage.getItem('setbook1'))}

// Only a wrapped account key is kept in localStorage. The non-exportable
// wrapping key lives in IndexedDB, separate from exports and backups.
const Remember=(()=>{
 const marker='setbook:remember:1:'+location.pathname.replace(/index\.html$/,'');
 function keystore(action,key){
   return new Promise((resolve,reject)=>{
     const request=indexedDB.open(marker,1);
     request.onupgradeneeded=()=>request.result.createObjectStore('device');
     request.onerror=()=>reject(request.error);
     request.onsuccess=()=>{
       const db=request.result;
       try{
         const tx=db.transaction('device',action==='read'?'readonly':'readwrite');
         const table=tx.objectStore('device');
         const op=action==='read'?table.get('active'):action==='save'?table.put(key,'active'):table.delete('active');
         tx.oncomplete=()=>resolve(op.result);
         tx.onabort=()=>reject(tx.error);
       }catch(err){reject(err)}
       finally{db.close()}
     }
   })
 }
 const read=()=>localStorage.getItem(marker);
 function clear(){
   localStorage.removeItem(marker);
   keystore('clear').catch(()=>{});
 }
 async function save(name,secret,salt){
   const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const additionalData=new TextEncoder().encode(JSON.stringify([marker,name,salt]));
   const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData},key,secret);
   await keystore('save',key);
   const raw=JSON.stringify({name,salt,iv:[...iv],box:[...new Uint8Array(cipher)]});
   localStorage.setItem(marker,raw);
   return raw
 }
 async function restore(raw){
   const {name,salt,iv,box}=JSON.parse(raw);
   const key=await keystore('read');
   if(!key)throw Error('No device key');
   const additionalData=new TextEncoder().encode(JSON.stringify([marker,name,salt]));
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(iv),additionalData},key,new Uint8Array(box));
   return {name,salt,secret:new Uint8Array(bytes)}
 }
 return {marker,clear,save,read,restore};
})();

function setVisibility(button,visible){
  const field=$(button.getAttribute('aria-controls'));
  field.type=visible?'text':'password';
  button.textContent=visible?'Hide':'Show';
  button.setAttribute('aria-label',button.textContent+(field.id==='password'?' password':' confirm password'));
}
const revealButtons=document.querySelectorAll('.reveal');
for(const button of revealButtons)button.onclick=()=>setVisibility(button,$(button.getAttribute('aria-controls')).type==='password');
function concealPasswords(){for(const button of revealButtons)setVisibility(button,false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)concealPasswords()});
window.addEventListener('pagehide',concealPasswords);
$('account').addEventListener('reset',concealPasswords);
function chooseMode(next){
  if(busy)return;
  concealPasswords();
  mode=next;$('selectPin').hidden=true;$('chooseAccount').hidden=mode!=='login'||!Object.keys(localStorage).some(k=>k.startsWith(Vault.prefix));$('remember').checked=false;
  const create=mode==='new',restore=mode==='restore';
  $('welcome').textContent=create?'Create your account':restore?'Restore your workouts':'Welcome back';
  $('intro').textContent=create?'Track workouts and meals on this device.':restore?'Choose a backup and enter its original password. Pick an unused local username.':'Sign in to pick up where you left off.';
  $('password').value='';$('passwordAgain').value='';$('authError').textContent='';
  $('password').autocomplete=create?'new-password':'current-password';
  $('repeatLabel').hidden=!create;$('passwordAgain').required=create;
  $('restoreLabel').hidden=!restore;$('restoreFile').required=restore;
  $('legacy').hidden=!create||!hasLegacy();$('moveOld').checked=false;
  $('submitAuth').textContent=create?'Create account':restore?'Restore account':'Sign in';
  $('switchMode').textContent=create||restore?'Sign in instead':'Create account';
  $('restoreMode').hidden=restore;
}
$('switchMode').onclick=()=>chooseMode(mode==='login'?'new':'login');
$('restoreMode').onclick=()=>chooseMode('restore');
$('account').onsubmit=async ev=>{
  ev.preventDefault();
  concealPasswords();
  if(busy)return;
  const name=$('username').value.trim(),pass=$('password').value;
  const fail=s=>{$('authError').textContent=s};
  if(name.length<2)return fail('Use at least two characters for the username.');
  if(mode==='new'&&pass!==$('passwordAgain').value)return fail('The passwords do not match.');
  const id=Vault.id(name);
  const remember=$('remember').checked;
  const oldLabel=$('submitAuth').textContent;
  busy=true;$('submitAuth').disabled=true;$('submitAuth').textContent='Opening…';fail('');
  let secret;
  try{
    const raw=localStorage.getItem(id);
    if(mode==='login'&&!raw)return fail('No account with that name here. Check the app address or restore a backup.');
    if(mode!=='login'&&raw)return fail('That username already exists here. Sign in or use another name.');
    const move=mode==='new'&&$('moveOld').checked;
    const payload=mode==='new'?null:JSON.parse(mode==='restore'?await $('restoreFile').files[0].text():raw);
    const salt=payload?payload.salt:Vault.salt();
    secret=await Vault.derive(pass,salt);
    let value;
    if(mode==='new')value=move?legacyState():emptyState();
    else{
      try{value=JSON.parse(Vault.open(payload,secret))}
      catch{return fail('Incorrect password or damaged backup. Try again.')}
    }
    if(mode==='new'&&!move){value.onboarding={v:1,index:0};Customize.init(value,true)}
    const priorJson=raw?JSON.stringify(value):null;
    const via=mode==='restore'?'restore':mode==='new'&&!move?'new':'password';
    Usage.normalize(value,via);
    
    if(!accountValid(value))return fail('This account has an unsupported data format. Your original data is unchanged.');
    if(localStorage.getItem(id)!==raw)return fail('Account changed while signing in. Please try again.');
    const json=JSON.stringify(value),saved=raw||Vault.seal(json,secret,salt);
    if(!raw){
      localStorage.setItem(id,saved);
      if(Vault.open(JSON.parse(localStorage.getItem(id)),secret)!==json)throw Error('Storage check failed');
      if(move){
        if(localStorage.getItem(storageKey))localStorage.removeItem(storageKey);
        else localStorage.removeItem('setbook1');
      }
    }
    let remembered=null,deviceError=false;
    if(remember){
      try{remembered=await Remember.save(name,secret,salt)}
      catch{Remember.clear();deviceError=true}
    }else if(Remember.read())Remember.clear();
    await Pins.verified(id,salt,mode);
    openSession({id,name,key:secret,salt,raw:saved,json:priorJson??json,remembered},value,via);
    if(deviceError)toast('Signed in. This browser could not remember you.');
  }catch{
    fail('Could not open the account. Check browser storage and your backup file.');
  }finally{
    if(!session&&secret)secret.fill(0);
    busy=false;$('submitAuth').disabled=false;$('submitAuth').textContent=oldLabel
  }
};
function receivePlan(){
  if(!session||session.demo)return;
  if(location.hash.startsWith('#plan=')){const text=location.hash.slice(6);history.replaceState(null,'',location.pathname+location.search);importPlan(text)}
}
window.addEventListener('hashchange',receivePlan);
function openSession(active,value,via='pin'){
  if(!value.reporting||via==='pin'||via==='remembered')Usage.normalize(value,via);
  session=active;state=value;Customize.init(state);if(state.mealDraft)Nutrition.restoreDraft();Customize.appearanceFor(Customize.config());for(const x of state.custom||[])Library.addCustom(x);Pins.remember(active.name);
  if(state.edit===null&&state.draft.date!==today()&&state.draft.exercises.length===1&&
    JSON.stringify(state.draft.exercises)===JSON.stringify(fresh().exercises))state.draft.date=today();
  $('account').reset();$('remember').checked=false;
  $('gate').hidden=true;$('workspace').hidden=false;persist();Usage.attach(via);show(Customize.startup());receivePlan();if(!$('modal').open)Tutorial.resume()
  window.scrollTo(0,0);
}
function lockPage(explicit=false){
  if(!session)return;
  session.key.fill(0);session=null;state=null;
  $('workspace').hidden=true;
  const finish=()=>{Usage.stop();location.reload()};
  if(explicit)setTimeout(finish,100);else finish()
}
$('logout').onclick=()=>{
  if(session?.demo)return Guest.exit();
  const lock=()=>{
    try{if(session.remembered&&Remember.read()===session.remembered)Remember.clear()}
    catch{warn('Could not remove saved access. Check site storage before leaving.');return}
    Usage.track('logout');lockPage(true)
  };
  if(persist())lock();else ask('Sign out without saving?','Back up first to avoid losing unsaved changes.','Discard changes',lock)
};
function checkDeviceSession(){
  if(session?.remembered){
    try{if(Remember.read()!==session.remembered)lockPage()}
    catch{lockPage()}
  }
}
window.addEventListener('storage',ev=>{if(ev.key===Remember.marker||ev.key===null)checkDeviceSession()});
window.addEventListener('pageshow',checkDeviceSession);
async function startLogin(){
  try{
    const raw=Remember.read();
    if(raw){
      $('gate').hidden=true;busy=true;
      let secret;
      try{
        const device=await Remember.restore(raw);
        secret=device.secret;
        const {name,salt}=device,id=Vault.id(name);
        const saved=localStorage.getItem(id),payload=JSON.parse(saved);
        if(!payload||payload.salt!==salt||Remember.read()!==raw)throw Error('Expired');
        const json=Vault.open(payload,secret),value=JSON.parse(json);
        if(!accountValid(value))throw Error('Invalid data');
        openSession({id,name,key:secret,salt,raw:saved,json,remembered:raw},value,'remembered');
        return;
      }catch{
        if(Remember.read()===raw)Remember.clear();
      }finally{
        busy=false;
        if(!session){secret?.fill(0);$('gate').hidden=false}
      }
    }
    let exists=false;
    for(let i=0;i<localStorage.length;i++)if(localStorage.key(i).startsWith(Vault.prefix))exists=true;
    chooseMode(exists?'login':'new');if(!exists&&!hasLegacy())Tutorial.welcome();if(exists)await Pins.start();if(!session)Usage.landing();
    if(raw)$('authError').textContent='Saved access is unavailable. Sign in with your password.';
    if(!window.isSecureContext||!window.crypto?.subtle||!('indexedDB' in window)){
      $('remember').disabled=true;
      $('rememberNote').textContent='Remember me needs HTTPS and device storage. Use the live Setbook link.';
    }
  }catch{$('gate').hidden=false;$('authError').textContent='Allow local browser storage to use accounts.'}
}
let timer;
function toast(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3500)}
function modal(title,html){
  if($('modal').open)closeDialog();
  $('dialogTitle').textContent=title;$('body').innerHTML=html;$('error').textContent='';$('modal').showModal();$('modal').scrollTop=0;
}
const closeDialog=()=>{Nutrition.stop();$('modal').close();$('body').replaceChildren()};
$('modal').addEventListener('close',()=>{if(!$('modal').open){Nutrition.stop();$('body').replaceChildren()}});
$('close').onclick=closeDialog;
function ask(title,message,action,yes){
  modal(title,'<p>'+message+'</p><button class="primary wide" id="yes">'+action+'</button>');
  $('yes').onclick=()=>{closeDialog();yes()};
}
let page='home';
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{if(b.dataset.tab==='guide'&&page==='guide')Guide.reset();show(b.dataset.tab);scrollTo(0,0)};
$('setup').onclick=$('profile').onclick=()=>{
  const p=state.profile,u=state.draft.unit;
  modal('Your profile',`<form id="form"><label>Bodyweight (${u})<input required id="bw" type="number" inputmode="decimal" step="any" min="1" max="1000" value="${p?+(p.lb/toLb(u)).toFixed(4):''}"></label>
  <label>Age in years<input id="age" type="number" min="15" max="90" required inputmode="numeric" value="${p?.age??''}"></label>
  <label>Comparison group<select id="group" required><option value="">Choose standards</option><option value="0">Male</option><option value="1">Female</option></select></label>
  <p>For bench press, squat and deadlift comparisons against competitive lifters. You can log without a profile.</p>
  <button class="primary wide">Save profile</button></form><button class="link wide" id="profileSecurity">Security</button>${p?'<button class="wide link" id="forget">Remove profile</button>':''}`);
  $('profileSecurity').onclick=()=>{closeDialog();Pins.settings()};
  $('group').value=p?.group??'';
  function done(v){state.profile=v;persist();closeDialog();show(page)}
  $('form').onsubmit=e=>{e.preventDefault();done({lb:$('bw').valueAsNumber*toLb(u),age:$('age').valueAsNumber,group:+$('group').value})};
  if(p)$('forget').onclick=()=>done(null);
};
$('addLift').onclick=()=>picker(null);
$('sessionNotes').oninput=()=>{state.draft.notes=$('sessionNotes').value;persist()};
$('sessionName').oninput=()=>{state.draft.title=$('sessionName').value;persist()};
function ratingHtml(name,max,u){
  if(!feature('standards'))return '';
  if(!max)return '<small>Add a working set of 1–12 reps to estimate your max.</small>';
  const r=rate(name,max,state.profile,u);
  if(standard(name)?.lift==null)return '<small>Personal tracking · No competition comparison for this lift</small>';
  if(!r)return '<button class="link" onclick="document.getElementById(\'profile\').click()">Add profile for a rating →</button>';
  if(r.outside)return '<small>Too few competition results in your group to rate this lift.</small>';
  return `<div class="bar"><span class="badge">${r.label}</span><button type="button" class="hint" data-do="learn:standards" aria-label="About standards">ⓘ</button><small>${fmt(max*toLb(u)/state.profile.lb)}× bodyweight</small></div>
  <div class="meter">${r.targets.map((_,j)=>'<i class="'+(j<r.rank?'on':'')+'"></i>').join('')}</div>
  <small>${r.rank===5?'Highest tier reached':levels[r.rank+1]+' at '+fmt(r.targets[r.rank])+' '+u} · <a href="https://openpowerlifting.gitlab.io/opl-csv/" target="_blank" rel="noopener">OpenPowerlifting</a><br>Competition tier · ${fmt(r.n)} results · ${esc(r.group)}</small>`;
}
function refresh(only){
  persist();
  const d=state.draft,history=state.history.filter((_,i)=>i!==state.edit).concat(d);
  const ranks=[];
  d.exercises.forEach((e,i)=>{
    if(!feature('max')||only!=null&&only!==i&&!state.profile&&!eq(e.name,d.exercises[only].name))return;
    e.sets.forEach((s,j)=>$('m'+i+'-'+j).textContent=s.mode?(validSet(s)?'✓':'—'):fmt(setMax(s)));
    if(e.sets.some(s=>s.rig)){
      $('r'+i).innerHTML=note('Equipment loads are grouped by setup in Strength trends.');return
    }
    if(e.sets[0].mode){
      $('r'+i).innerHTML='<small>'+countLabel(e.sets.filter(validSet).length,'complete set')+' · Tracked without a max estimate</small>';return
    }
    const est=validDate(d.date)?estimate(history.map(h=>({...h,exercises:h.exercises.filter(a=>(a.device||'')===(e.device||''))})),e.name,d.date,d.unit):{max:null,count:0,days:0};
    const r=feature('standards')&&rate(e.name,est.max,state.profile,d.unit);
    if(r&&!r.outside&&e.sets.some(s=>setMax(s)!=null))ranks.push(r.rank);
    $('r'+i).innerHTML=`<div class="bar"><div><small>90-day estimated 1RM <button type="button" data-do="learn:max" class="hint" aria-label="About estimates">ⓘ</button></small><strong>${fmt(est.max)} ${d.unit}</strong></div>
      <small>${countLabel(est.count,'set')} · ${countLabel(est.days,'day')}</small></div><div style="margin-top:12px">${ratingHtml(e.name,est.max,d.unit)}</div>`;
  });
  $('stats').innerHTML=feature('volume')?summary(d,ranks):'';
}
function summary(h,ranks){
  const t=totals(h.exercises);
  return `<div class="hero"><div class="label" style="color:white">Working volume · ${h.unit} <button type="button" class="hint" data-do="learn:volume" aria-label="About volume">ⓘ</button></div><strong>${fmt(t.volume)} ${h.unit}</strong>
  <div class="grid"><div><small>Exercises</small><b>${h.exercises.length}</b></div><div><small>Sets</small><b>${t.sets}</b></div><div><small>Reps</small><b>${fmt(t.reps)}</b></div></div>
  ${h.exercises.some(e=>e.sets.some(s=>s.rig?.log==='force'))?'<small>Force entries excluded from mass volume</small>':''}
  ${ranks.length?'<p>Workout rating · '+average(ranks)+' ('+ranks.length+' rated)</p>':''}</div>`;
}
const average=ranks=>levels[Math.round(ranks.reduce((a,b)=>a+b,0)/ranks.length)];
$('date').onchange=()=>{state.draft.date=$('date').value;draw()};
$('unit').onchange=()=>{
  const d=state.draft,u=$('unit').value;

  changeUnit(u);show('log')
};
function reset(){state.draft=fresh(state.draft.unit);state.edit=null;show('log')}
$('clear').onclick=()=>ask('Discard draft?','Saved workouts will stay in your history.','Discard',reset);
$('save').onclick=()=>{
  const d=state.draft;
  if(!validDate(d.date)||d.date>today())return toast('Choose a date up to today.');
  for(const inp of $('cards').querySelectorAll('input')){
    if(!inp.checkValidity()){inp.focus();return toast('Check the load and enter a whole number of reps, seconds or meters.')}
  }
  if(!validWorkout(d))return toast('Check the exercise and set values.');
  if(state.edit==null)Usage.beginWorkout();
  delete d.startedUsage;
  if(state.edit==null)state.history.unshift(d);else state.history[state.edit]=d;
  const changed=state.edit!=null;reset();show('past');toast($('warning').hidden?(changed?'Changes saved':'Workout added to history'):'Not saved. Back up this session.');window.scrollTo(0,0);if(!changed&&$('warning').hidden)Usage.track('workout_completed');if(!changed&&feature('celebrate')&&$('warning').hidden)showCelebration(records(state.history,unit(),state.profile).events);
};

const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const empty='<div class="box"><h3>No saved workouts yet</h3><p>Save a workout or import a backup from History.</p></div>';
function past(){
  $('entries').innerHTML=state.history.map((h,i)=>({h,i})).sort((a,b)=>b.h.date.localeCompare(a.h.date)).map(({h,i})=>{
    const t=totals(h.exercises);
    return `<article class="box"><div class="bar"><h3>${pretty(h.date)}</h3>${feature('volume')?'<b>'+fmt(t.volume)+' '+h.unit+'</b>':''}</div>
    ${flex(act('detail:'+i,h.title||'Details')+act('fromHistory:'+i,'Save as template'))}<p>${countLabel(t.sets,'set')} · ${countLabel(t.reps,'rep')}</p>
    ${h.exercises.map((e,j)=>Machines.history(e,h.unit,i,j)).join('')}
    <div class="line"><button data-edit="${i}">Edit</button><button data-copy="${i}">Repeat</button><button class="link danger" data-delete="${i}">Delete</button></div></article>`;
  }).join('')||empty;
}
$('entries').onclick=ev=>{
  const a=ev.target.dataset,i=Number(a.edit??a.copy??a.delete);
  if(!Number.isInteger(i))return;
  if(a.delete!=null)return ask('Delete this workout?','This will recalculate your estimates.','Delete',()=>{
    state.history.splice(i,1);
    if(state.edit===i)state.edit=null;else if(state.edit>i)state.edit--;
    persist();past()
  });
  const start=()=>{
    state.draft=JSON.parse(JSON.stringify(state.history[i]));state.edit=a.edit==null?null:i;
    if(state.edit==null){state.draft.date=today();for(const ex of state.draft.exercises)for(const s of ex.sets)delete s.tested}
    show('log');window.scrollTo(0,0);
  };
  if(!emptyDraft()||state.draft.title||state.draft.notes)
    return ask('Replace current draft?','Unsaved changes will be lost.','Replace draft',start);
  start()
};
function download(name,content,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
function csv(history=state.history){
  const lines=['Date,Exercise,Unit,Set,Weight,Reps,Volume,Estimated 1RM,Warmup,Workout,Mode,Details'];
  history.forEach((h,id)=>h.exercises.forEach(e=>e.sets.forEach((s,i)=>{
    const safe=e.name.replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""');
    lines.push([h.date,'"'+safe+'"',h.unit,i+1,s.w,s.r,totals([{sets:[s]}]).volume,setMax(s)??'',+s.warm,id,s.mode||'',s.band||s.side||s.rpe!=null||s.rir!=null||s.tested||e.device||s.rig?encodeURIComponent(JSON.stringify([s.band,s.side,s.rpe,s.rir,s.tested,e.device,s.rig])):''].join(','));
  })));
  return lines.join('\r\n');
}
function importCsv(text){
  const [head,...lines]=text.trim().split(/\r?\n/),groups=new Map();
  if(!head.startsWith('Date,Exercise,Unit,Set,Weight,Reps,'))throw Error('Use a Setbook CSV with the original header.');
  for(const line of lines){
    const [date,name,unit,num,w,r,,,warm,id,measure,details]=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    if(!name||!num||!['','0','1',undefined].includes(warm))throw Error('Invalid CSV row.');
    const n=name.replace(/^"|"$/g,'').replaceAll('""','"').trim();
    const k=[date,unit,id].join('|');
    if(!groups.has(k))groups.set(k,{date,unit,exercises:[]});
    const g=groups.get(k);
    let e=+num===1?null:g.exercises.findLast(e=>key(e.name)===key(n));
    if(!e){e={name:n,sets:[]};g.exercises.push(e)}
    e.sets.push({w:+w,r:+r,warm:warm==='1',...(measure?{mode:measure}:{})});
    if(details){
     const [band,side,rpe,rir,tested,device,rig]=JSON.parse(decodeURIComponent(details)),s=e.sets.at(-1);
     if(typeof band==='string')s.band=band;
     if(['Left','Right'].includes(side))s.side=side;
     if(Number.isFinite(rpe))s.rpe=rpe;if(Number.isFinite(rir))s.rir=rir;
     if(tested===true&&s.r===1)s.tested=true;
     if(rig){if(!Resistance.valid(rig))throw Error('Invalid equipment data');s.rig=rig}
     if(typeof device==='string')e.device=device.slice(0,60)
    }
  }
  return [...groups.values()];
}
$('transfer').onclick=$('help').onclick=()=>{
  modal('Install & backup',`<p>On iPhone, open this address in Safari and choose Share → Add to Home Screen. Enable Open as Web App if offered, then tap Add. On Android, use Install app in Chrome. Open the installed app while online before training offline. Restore your backup inside the installed app.</p>
  <h3>Move your workouts</h3><p>Encrypted backups include your current draft, profile and history. Restore from the sign-in screen with your password.</p><button class="primary wide" id="encrypted">Save encrypted backup</button><p>JSON and CSV are unencrypted. JSON contains your profile and saved workouts. Both formats include equipment details on saved sets. Machine profiles require an encrypted backup.</p>
  <div class="line"><button id="backup">Back up JSON</button><button id="csv">Export CSV</button></div>
  <label>Import Setbook JSON or CSV<input id="file" type="file" accept=".json,.csv"></label>
  <p>New workouts merge into history. Identical saved workouts are skipped. A profile in a JSON backup replaces your profile after confirmation.</p><div id="confirmImport"></div>`);
  $('encrypted').onclick=()=>{
    const backup={...state,reporting:{...state.reporting,choice:null}};
    download('Setbook-'+today()+'.setbook',Vault.seal(JSON.stringify(backup),session.key,session.salt),'application/octet-stream');Usage.track('backup_created')
  };
  $('backup').onclick=()=>download('setbook.json',JSON.stringify({version:2,history:state.history,profile:state.profile}),'application/json');
  $('csv').onclick=()=>download('setbook.csv',csv(),'text/csv');
  $('file').onchange=async ev=>{
    $('confirmImport').replaceChildren();$('error').textContent='';
    const file=ev.target.files[0];if(!file)return;
    try{
      const data=await file.text();
      const pack=file.name.toLowerCase().endsWith('.csv')?{version:2,history:importCsv(data),profile:null}:JSON.parse(data);
      if(pack.version!==2||!Array.isArray(pack.history)||!pack.history.every(h=>validWorkout(h)&&h.date<=today())||!validProfile(pack.profile))throw Error('Invalid Setbook file or future date.');
      const fingerprint=h=>JSON.stringify([h.date,h.unit,h.exercises.map(e=>[e.name,e.sets.map(s=>[s.w,s.r,s.warm,s.mode,s.band,s.side,s.rpe,s.rir,e.device,s.rig])])]);
      const ids=new Set(state.history.map(fingerprint));
      const items=pack.history.filter(h=>!ids.has(fingerprint(h)));
      const b=document.createElement('button');b.className='primary wide';
      b.textContent='Import '+items.length+' workouts'+(pack.profile?' and profile':'');
      b.onclick=()=>{state.history=state.history.concat(items);if(pack.profile)state.profile=pack.profile;persist();closeDialog();show('past');toast('Import complete')};
      $('confirmImport').append(b)
    }catch(e){$('error').textContent='Could not import. Check the Setbook format and dates.'}
  }
};
$('introArt').innerHTML=trainingArt('intro');
Pins.init();Guest.init();
if(['#join','#sample'].includes(location.hash)){
 const route=location.hash;history.replaceState(null,'',location.pathname);
 if(route==='#sample')Guest.start();else{chooseMode('new');Usage.landing()}
}else startLogin();
if('serviceWorker' in navigator && location.protocol!=='file:' && window.isSecureContext)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>warn('Offline installation unavailable. You can keep using the online version.'));



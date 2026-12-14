'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const countLabel=(n,noun)=>n+' '+noun+(n===1?'':'s');
const fmt=n=>n==null?'—':n.toLocaleString('en-US',{maximumFractionDigits:1});
const today=()=>{const n=new Date();return new Date(+n-n.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const blank=mode=>mode?{w:['time','reps'].includes(mode)?0:null,r:null,warm:false,mode}:{w:null,r:null,warm:false};
const quantity=s=>s.mode==='distance'?'Meters':['time','hold'].includes(s.mode)?'Seconds':'Reps';
const setText=(s,u='')=>(s.warm?'W ':'')+(s.w?fmt(s.w)+(u?' '+u:'')+' × ':'')+s.r+({time:' s',hold:' s',distance:' m',reps:' reps'}[s.mode]||'');
const entryHint=e=>{
 const m=e.sets[0].mode;
 if(m==='time'||m==='reps')return 'No load needed · Log '+quantity(e.sets[0]).toLowerCase();
 return standard(e.name)?.db||Library.find(e.name)?.tools.includes('Dumbbell')?'Use one dumbbell’s weight':'Include the bar when applicable'
};
const lift=name=>({name,sets:[blank(Library.find(name)?.measure)]});
const fresh=(unit='lb')=>({date:today(),unit,exercises:[lift('Bench Press')]});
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
  return !!d&&typeof d.date==='string'&&(d.date===''||validDate(d.date))&&['kg','lb'].includes(d.unit)&&
    validProfile(x.profile)&&Array.isArray(x.history)&&x.history.every(validWorkout)&&
    (x.edit===null||Number.isInteger(x.edit)&&x.edit>=0&&x.edit<x.history.length)&&
    Array.isArray(d.exercises)&&d.exercises.length>0&&d.exercises.every(e=>
      typeof e.name==='string'&&e.name.trim()&&Array.isArray(e.sets)&&e.sets.length>0&&
      e.sets.every(s=>[s.w,s.r].every(n=>n===null||Number.isFinite(n))&&typeof s.warm==='boolean'));
}
function persist(){
  if(!session)return false;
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
  $('intro').textContent=create?'Keep your profile, workout history and unfinished sets together.':restore?'Choose a backup and enter its original password. Pick an unused local username.':'Sign in to pick up your last workout.';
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
    openSession({id,name,key:secret,salt,raw:saved,json,remembered},value);
    if(deviceError)toast('Signed in. This browser could not remember you.');
  }catch{
    fail('Could not open the account. Check browser storage and your backup file.');
  }finally{
    if(!session&&secret)secret.fill(0);
    busy=false;$('submitAuth').disabled=false;$('submitAuth').textContent=oldLabel
  }
};
function openSession(active,value){
  session=active;state=value;Pins.remember(active.name);
  if(state.edit===null&&state.draft.date!==today()&&state.draft.exercises.length===1&&
    JSON.stringify(state.draft.exercises)===JSON.stringify(fresh().exercises))state.draft.date=today();
  $('account').reset();$('remember').checked=false;
  $('gate').hidden=true;$('workspace').hidden=false;show('log');
  window.scrollTo(0,0);
}
function lockPage(){
  if(!session)return;
  session.key.fill(0);session=null;state=null;
  $('workspace').hidden=true;location.reload()
}
$('logout').onclick=()=>{
  const lock=()=>{
    try{if(session.remembered&&Remember.read()===session.remembered)Remember.clear()}
    catch{warn('Could not remove saved access. Check site storage before leaving.');return}
    lockPage()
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
        openSession({id,name,key:secret,salt,raw:saved,json,remembered:raw},value);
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
    chooseMode(exists?'login':'new');if(exists)await Pins.start();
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
  $('dialogTitle').textContent=title;$('body').innerHTML=html;$('error').textContent='';$('modal').showModal();
}
const closeDialog=()=>{$('modal').close();$('body').replaceChildren()};
$('modal').addEventListener('close',()=>{if(!$('modal').open)$('body').replaceChildren()});
$('close').onclick=closeDialog;
function ask(title,message,action,yes){
  modal(title,'<p>'+message+'</p><button class="primary wide" id="yes">'+action+'</button>');
  $('yes').onclick=()=>{closeDialog();yes()};
}
let page='log';
function show(tab){
  page=tab;
  document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  for(const t of ['log','past','trends','guide','share'])$(t).hidden=t!==tab;
  const p=state.profile;
  $('profile').textContent=p?fmt(p.lb/toLb(state.draft.unit))+' '+state.draft.unit+' · Age '+p.age:'Set up profile';
  if(tab==='share')sharePage();else if(tab==='guide')Guide.draw();else if(tab==='log')draw();else if(tab==='past')past();else trends();
}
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
function picker(i){
  modal(i==null?'Add exercise':'Change exercise','<button class="wide soft" id="browseMuscles">Browse by Muscle</button><input id="search" aria-label="Search exercises" placeholder="Search or type a custom lift" maxlength="80"><div id="choices"></div><button class="wide primary" id="custom" hidden>Add custom exercise</button>');
  $('browseMuscles').onclick=()=>{closeDialog();Guide.reset();show('guide');scrollTo(0,0)};
  const names=new Map([...catalog,...Library.items].map(x=>[key(x.name),x.name]));
  for(const h of state.history)for(const e of h.exercises)if(!names.has(key(e.name)))names.set(key(e.name),e.name);
  const d=state.draft;
  function choose(name){
    if(d.exercises.some((e,j)=>j!==i&&(key(e.name)===key(name)||Library.find(name)&&Library.find(name)===Library.find(e.name)))){$('error').textContent='Already in this workout. Add a set to that exercise.';return}
    if(i==null)d.exercises.push(lift(name));else {
      const ex=d.exercises[i],next=lift(name);
      if(ex.sets[0].mode!==next.sets[0].mode){
        if(ex.sets.some(s=>s.w||s.r!=null||s.warm)||ex.sets.length>1){$('error').textContent='These sets use different units. Add a separate exercise to keep your entries.';return}
        d.exercises[i]=next
      }else ex.name=name
    }
    closeDialog();draw();$('lift'+(i??d.exercises.length-1)).focus();
  }
  function search(){
    const q=key($('search').value);
    $('choices').replaceChildren();$('error').textContent='';
    for(const [id,name] of names)if(id.includes(q)){
      const b=document.createElement('button');b.textContent=name;b.onclick=()=>choose(name);$('choices').append(b);
    }
    $('custom').hidden=!q||names.has(q);
    $('custom').onclick=()=>choose($('search').value.trim());
  }
  $('search').oninput=search;search();$('search').focus();
}
$('addLift').onclick=()=>picker(null);
function draw(){
  const d=state.draft;
  $('pitch').hidden=!!state.profile;
  $('date').max=today();$('date').value=d.date;$('unit').value=d.unit;
  $('heading').textContent=state.edit==null?'New workout':'Edit workout';
  $('clear').textContent=state.edit==null?'Reset draft':'Cancel edit';
  $('save').textContent=state.edit==null?'Save workout':'Save changes';
  $('cards').innerHTML=d.exercises.map((e,i)=>`<article class="box">
  <div class="bar"><button class="lift" id="lift${i}" data-act="change">${esc(e.name)}</button>${d.exercises.length>1?'<button data-act="drop" class="link" aria-label="Remove exercise">×</button>':''}</div>
  <small class="sub">${entryHint(e)} · Tap a set number for warm-up</small>
  <div class="row label"><span>#</span><span>Load (${d.unit})</span><span>${quantity(e.sets[0])}</span><span>${e.sets[0].mode?"":"Est. 1RM"}</span></div>
  ${e.sets.map((s,j)=>`<div class="row" data-j="${j}">
    <button class="${s.warm?'warm':''}" data-act="warm" aria-pressed="${s.warm}" aria-label="Warm-up set ${j+1}">${s.warm?'W':j+1}</button>
    <input aria-label="Weight set ${j+1}" type="number" data-field="w" ${["time","reps"].includes(s.mode)?"disabled":""} step="any" min="0.000001" max="100000" inputmode="decimal" value="${s.w??''}" placeholder="–">
    <input aria-label="${quantity(s)} set ${j+1}" type="number" data-field="r" min="1" max="10000" inputmode="numeric" value="${s.r??''}" placeholder="–">
    <b id="m${i}-${j}"></b><button class="remove" data-act="remove" aria-label="Remove set ${j+1}">×</button></div>`).join('')}
  <div class="line setactions"><button class="soft" data-act="add">＋ Add set</button><button data-act="repeat">Repeat last</button></div>
  <div class="result" id="r${i}"></div></article>`).join('');
  Array.from($('cards').children).forEach((card,i)=>{
    const e=d.exercises[i];
    card.oninput=ev=>{
      const input=ev.target;
      if(!input.dataset.field)return;
      e.sets[input.closest('.row').dataset.j][input.dataset.field]=input.value===''?null:input.valueAsNumber;refresh();
    };
    card.onclick=ev=>{
      const act=ev.target.dataset.act,j=+(ev.target.closest('.row')?.dataset.j??0);
      if(!act)return;
      if(act==='change')return picker(i);
      if(act==='drop')return ask('Remove exercise?',esc(e.name)+' and its sets will leave the draft.','Remove',()=>{d.exercises.splice(i,1);draw()});
      if(act==='add')e.sets.push(blank(e.sets[0].mode));
      if(act==='repeat')e.sets.push({...e.sets.at(-1)});
      if(act==='remove'){e.sets.splice(j,1);if(!e.sets.length)e.sets.push(blank(e.sets[0]?.mode||Library.find(e.name)?.measure))}
      if(act==='warm')e.sets[j].warm=!e.sets[j].warm;
      draw();
      if(act==='add')$('cards').children[i].querySelector('[data-j="'+(e.sets.length-1)+'"] input:enabled').focus();
    };
  });
  refresh();
}
function ratingHtml(name,max,u){
  if(!max)return '<small>Add a working set of 1–12 reps to estimate your max.</small>';
  const r=rate(name,max,state.profile,u);
  if(standard(name)?.lift==null)return '<small>Personal tracking · No competition comparison for this lift</small>';
  if(!r)return '<button class="link" onclick="document.getElementById(\'profile\').click()">Add profile for a rating →</button>';
  if(r.outside)return '<small>Too few competition results in your group to rate this lift.</small>';
  return `<div class="bar"><span class="badge">${r.label}</span><small>${fmt(max*toLb(u)/state.profile.lb)}× bodyweight</small></div>
  <div class="meter">${r.targets.map((_,j)=>'<i class="'+(j<r.rank?'on':'')+'"></i>').join('')}</div>
  <small>${r.rank===5?'Highest tier reached':levels[r.rank+1]+' at '+fmt(r.targets[r.rank])+' '+u} · <a href="https://openpowerlifting.gitlab.io/opl-csv/" target="_blank" rel="noopener">OpenPowerlifting</a><br>Competition tier · ${fmt(r.n)} results · ${esc(r.group)}</small>`;
}
function refresh(){
  persist();
  const d=state.draft,history=state.history.filter((_,i)=>i!==state.edit).concat(d);
  const ranks=[];
  d.exercises.forEach((e,i)=>{
    e.sets.forEach((s,j)=>$('m'+i+'-'+j).textContent=fmt(setMax(s)));
    if(e.sets[0].mode){
      $('r'+i).innerHTML='<small>'+countLabel(e.sets.filter(validSet).length,'complete set')+' · Tracked without a max estimate</small>';return
    }
    const est=validDate(d.date)?estimate(history,e.name,d.date,d.unit):{max:null,count:0,days:0};
    const r=rate(e.name,est.max,state.profile,d.unit);
    if(r&&!r.outside&&e.sets.some(s=>setMax(s)!=null))ranks.push(r.rank);
    $('r'+i).innerHTML=`<div class="bar"><div><small>90-day estimated 1RM</small><strong>${fmt(est.max)} ${d.unit}</strong></div>
      <small>${countLabel(est.count,'set')} · ${countLabel(est.days,'day')}</small></div><div style="margin-top:12px">${ratingHtml(e.name,est.max,d.unit)}</div>`;
  });
  $('stats').innerHTML=summary(d,ranks);
}
function summary(h,ranks){
  const t=totals(h.exercises);
  return `<div class="hero"><div class="label" style="color:white">Workout volume · ${h.unit}</div><strong>${fmt(t.volume)} ${h.unit}</strong>
  <div class="grid"><div><small>Exercises</small><b>${h.exercises.length}</b></div><div><small>Sets</small><b>${t.sets}</b></div><div><small>Reps</small><b>${fmt(t.reps)}</b></div></div>
  ${ranks.length?'<p>Workout rating · '+average(ranks)+' ('+ranks.length+' rated)</p>':''}</div>`;
}
const average=ranks=>levels[Math.round(ranks.reduce((a,b)=>a+b,0)/ranks.length)];
$('date').onchange=()=>{state.draft.date=$('date').value;refresh()};
$('unit').onchange=()=>{
  const d=state.draft,u=$('unit').value;
  for(const e of d.exercises)for(const s of e.sets)if(s.w!=null)s.w=+(s.w*toLb(d.unit)/toLb(u)).toFixed(6);
  d.unit=u;show('log')
};
function reset(){state.draft=fresh(state.draft.unit);state.edit=null;show('log')}
$('clear').onclick=()=>ask('Discard draft?','Saved workouts will stay in your history.','Discard',reset);
$('save').onclick=()=>{
  const d=state.draft;
  if(!validDate(d.date)||d.date>today())return toast('Choose a date up to today.');
  for(const inp of $('cards').querySelectorAll('input')){
    if(!inp.value||!inp.checkValidity()){inp.focus();return toast('Check the load and enter a whole number of reps, seconds or meters.')}
  }
  if(!validWorkout(d))return toast('Check the exercise and set values.');
  if(state.edit==null)state.history.unshift(d);else state.history[state.edit]=d;
  const changed=state.edit!=null;reset();show('past');toast($('warning').hidden?(changed?'Changes saved':'Workout added to history'):'Not saved. Back up this session.');window.scrollTo(0,0);
};

const pretty=d=>new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const empty='<div class="box"><h3>No saved workouts yet</h3><p>Save a workout or import a backup from History.</p></div>';
function past(){
  $('entries').innerHTML=state.history.map((h,i)=>({h,i})).sort((a,b)=>b.h.date.localeCompare(a.h.date)).map(({h,i})=>{
    const t=totals(h.exercises);
    return `<article class="box"><div class="bar"><h3>${pretty(h.date)}</h3><b>${fmt(t.volume)} ${h.unit}</b></div>
    <p>${countLabel(t.sets,'set')} · ${countLabel(t.reps,'rep')}</p>
    ${h.exercises.map(e=>'<div class="statline"><b>'+esc(e.name)+'</b><br><small>'+e.sets.map(s=>setText(s)).join(' &nbsp; / &nbsp; ')+'</small></div>').join('')}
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
    if(state.edit==null)state.draft.date=today();
    show('log');window.scrollTo(0,0);
  };
  if(state.edit!=null||state.draft.exercises.length>1||state.draft.exercises[0].sets.some(s=>s.w!=null||s.r!=null))
    return ask('Replace current draft?','Unsaved changes will be lost.','Replace draft',start);
  start()
};
function trends(){
  const h=state.history,u=state.draft.unit;
  const names=[...new Map(h.flatMap(x=>x.exercises.map(e=>[key(e.name),e.name]))).values()];
  const sel=$('range'),last=sel.value;
  sel.replaceChildren(...names.map(n=>new Option(n,n)));sel.hidden=!names.length;
  if(names.includes(last))sel.value=last;
  if(!names.length){$('results').innerHTML=empty;return}
  const name=sel.value,dates=[...new Set(h.filter(x=>x.exercises.some(e=>key(e.name)===key(name)&&e.sets.some(setMax))).map(x=>x.date))].sort();
  const values=dates.map(d=>({d,...estimate(h,name,d,u)})).filter(x=>x.max);
  const current=estimate(h,name,today(),u);
  if(!values.length&&Library.find(name)?.measure){
    $('results').innerHTML=Guide.performance(Library.find(name));return
  }
  const previous=values.filter(v=>v.d<dates.at(-1)).at(-1);
  const change=previous&&current.max?100*(current.max/previous.max-1):null;
  const rows=names.map(n=>{const {max}=estimate(h,n,today(),u);return {n,max,r:rate(n,max,state.profile,u)}});
  const ranks=rows.filter(x=>x.r?.label).map(x=>x.r.rank);
  const max=values.reduce((m,x)=>Math.max(m,x.max),0),min=values.reduce((m,x)=>Math.min(m,x.max),max);
  const pts=values.map(({max:m,d})=>[values.length===1?250:12+476*(dayNumber(d)-dayNumber(values[0].d))/(dayNumber(values.at(-1).d)-dayNumber(values[0].d)),max===min?80:145-130*(m-min)/(max-min)]);
  $('results').innerHTML=`<div class="layout"><div class="box"><small>${esc(name)} · Current estimated 1RM</small><h1>${fmt(current.max)} ${u}</h1>
  <p>${countLabel(current.count,'working set')} across ${countLabel(current.days,'day')} in the past 90 days</p>
  ${change==null?'':'<p><b>'+(change>0?'+':'')+fmt(change)+'%</b> vs. your estimate on '+pretty(previous.d)+'</p>'}
  ${current.max?ratingHtml(name,current.max,u):'<p>No recent qualifying sets.</p>'}
  ${values.length?`<svg role="img" aria-label="Estimated max by training date, values listed below" viewBox="0 0 500 160" class="chart"><path d="M0 15H500 M0 80H500 M0 145H500" stroke="#dce2ef" stroke-dasharray="5 4"/><polyline points="${pts.join(' ')}" stroke="#243bea" fill="none" stroke-width="4"/>${pts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#243bea"/>').join('')}</svg>
  <div class="bar"><small>${pretty(values[0].d)}</small><small>Peak · ${fmt(max)} ${u}</small></div>
  <details><summary>View estimates by date</summary>${values.reverse().map(x=>'<p>'+pretty(x.d)+' · '+fmt(x.max)+' '+u+'</p>').join('')}</details>`:''}</div>
  <div><div class="hero"><small>Competition tiers · 90 days</small><strong>${ranks.length?average(ranks):'Unrated'}</strong><small>${ranks.length} of ${names.length} exercises rated · Saved workouts</small></div>
  <div class="box"><h3>All exercises</h3><p>Current estimates in ${u}</p>${rows.map(({n,max,r})=>'<div class="bar statline"><span>'+esc(n)+'</span><b>'+fmt(max)+'</b><small>'+(r?.label||'—')+'</small></div>').join('')}</div></div></div>`;
}
$('range').onchange=trends;
function download(name,content,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
function csv(){
  const lines=['Date,Exercise,Unit,Set,Weight,Reps,Volume,Estimated 1RM,Warmup,Workout,Mode'];
  state.history.forEach((h,id)=>h.exercises.forEach(e=>e.sets.forEach((s,i)=>{
    const safe=e.name.replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""');
    lines.push([h.date,'"'+safe+'"',h.unit,i+1,s.w,s.r,totals([{sets:[s]}]).volume,setMax(s)??'',+s.warm,id,s.mode||''].join(','));
  })));
  return lines.join('\r\n');
}
function importCsv(text){
  const [head,...lines]=text.trim().split(/\r?\n/),groups=new Map();
  if(!head.startsWith('Date,Exercise,Unit,Set,Weight,Reps,'))throw Error('Use a Setbook CSV with the original header.');
  for(const line of lines){
    const [date,name,unit,num,w,r,,,warm,id,measure]=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);
    if(!name||!num||!['','0','1',undefined].includes(warm))throw Error('Invalid CSV row.');
    const n=name.replace(/^"|"$/g,'').replaceAll('""','"').trim();
    const k=[date,unit,id].join('|');
    if(!groups.has(k))groups.set(k,{date,unit,exercises:[]});
    const g=groups.get(k);
    let e=g.exercises.find(e=>key(e.name)===key(n));
    if(!e){e={name:n,sets:[]};g.exercises.push(e)}
    e.sets.push({w:+w,r:+r,warm:warm==='1',...(measure?{mode:measure}:{})});
  }
  return [...groups.values()];
}
$('transfer').onclick=$('help').onclick=()=>{
  modal('Install & backup',`<p>On iPhone, open this address in Safari and choose Share → Add to Home Screen. Enable Open as Web App if offered, then tap Add. On Android, use Install app in Chrome. Open the installed app while online before training offline. Restore your backup inside the installed app.</p>
  <h3>Move your workouts</h3><p>Encrypted backups include your current draft, profile and history. Restore from the sign-in screen with your password.</p><button class="primary wide" id="encrypted">Save encrypted backup</button><p>JSON and CSV are unencrypted. JSON contains your profile and saved workouts. CSV contains saved sets only.</p>
  <div class="line"><button id="backup">Back up JSON</button><button id="csv">Export CSV</button></div>
  <label>Import Setbook JSON or CSV<input id="file" type="file" accept=".json,.csv"></label>
  <p>New workouts merge into history. Identical saved workouts are skipped. A profile in a JSON backup replaces your profile after confirmation.</p><div id="confirmImport"></div>`);
  $('encrypted').onclick=()=>download('Setbook-'+today()+'.setbook',Vault.seal(JSON.stringify(state),session.key,session.salt),'application/octet-stream');
  $('backup').onclick=()=>download('setbook.json',JSON.stringify({version:2,history:state.history,profile:state.profile}),'application/json');
  $('csv').onclick=()=>download('setbook.csv',csv(),'text/csv');
  $('file').onchange=async ev=>{
    $('confirmImport').replaceChildren();$('error').textContent='';
    const file=ev.target.files[0];if(!file)return;
    try{
      const data=await file.text();
      const pack=file.name.toLowerCase().endsWith('.csv')?{version:2,history:importCsv(data),profile:null}:JSON.parse(data);
      if(pack.version!==2||!Array.isArray(pack.history)||!pack.history.every(h=>validWorkout(h)&&h.date<=today())||!validProfile(pack.profile))throw Error('Invalid Setbook file or future date.');
      const fingerprint=h=>JSON.stringify([h.date,h.unit,h.exercises.map(e=>[e.name,e.sets.map(s=>[s.w,s.r,s.warm])])]);
      const ids=new Set(state.history.map(fingerprint));
      const items=pack.history.filter(h=>!ids.has(fingerprint(h)));
      const b=document.createElement('button');b.className='primary wide';
      b.textContent='Import '+items.length+' workouts'+(pack.profile?' and profile':'');
      b.onclick=()=>{state.history=state.history.concat(items);if(pack.profile)state.profile=pack.profile;persist();closeDialog();show('past');toast('Import complete')};
      $('confirmImport').append(b)
    }catch(e){$('error').textContent='Could not import. Check the Setbook format and dates.'}
  }
};
Pins.init();startLogin();
if('serviceWorker' in navigator && location.protocol!=='file:' && window.isSecureContext)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>warn('Offline installation unavailable. You can keep using the online version.'));

'use strict';
// One IndexedDB transaction per transition. Reserve a guess before asynchronous
// derivation so simultaneous tabs cannot consume the same attempt.
const Pins=(()=>{
 const last='setbook:last',supported=()=>window.isSecureContext&&window.crypto?.subtle&&'indexedDB' in window;
 let digits='',target='',checking=false,timer;
 function change(id,apply){
   return new Promise((resolve,reject)=>{
     const req=indexedDB.open('setbook-pin-v1',1);
     req.onupgradeneeded=()=>req.result.createObjectStore('accounts');
     req.onerror=()=>reject(req.error);
     req.onsuccess=()=>{
       const db=req.result,tx=db.transaction('accounts','readwrite'),store=tx.objectStore('accounts'),read=store.get(id);
       let value;
       read.onsuccess=()=>{
         const next=apply?apply(read.result):undefined;
         if(next===null)store.delete(id);else if(next!==undefined)store.put(next,id);
         value=next===undefined?read.result:next
       };
       tx.oncomplete=()=>resolve(value);
       tx.onabort=()=>reject(tx.error);db.close()
     }
   })
 }
 const aad=(id,salt)=>new TextEncoder().encode(JSON.stringify([id,salt]));
 async function protect(active,pin){
   const {id,salt,key}=active;
   const device=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12)),ps=Vault.salt(),k=await Vault.derive(pin,ps);
   try{
     const sealed=Vault.seal(JSON.stringify([...key]),k,ps);
     const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id,salt)},device,new TextEncoder().encode(sealed));
     return {device,iv,ps,box,salt,fails:0,until:0}
   }finally{k.fill(0)}
 }
 async function recover(id,r,pin){
   const sealed=await crypto.subtle.decrypt({name:'AES-GCM',iv:r.iv,additionalData:aad(id,r.salt)},r.device,r.box);
   const k=await Vault.derive(pin,r.ps);
   try{return new Uint8Array(JSON.parse(Vault.open(JSON.parse(new TextDecoder().decode(sealed)),k)))}finally{k.fill(0)}
 }
 function reset(id,salt){return change(id,r=>r?.salt===salt?{...r,fails:0,until:0}:undefined)}
 async function verified(id,salt,mode){
   try{if(supported()){if(mode==='login')await reset(id,salt);else await change(id,()=>null)}}catch{}
 }
 function accounts(){return Object.keys(localStorage).filter(k=>k.startsWith(Vault.prefix)).map(k=>k.slice(Vault.prefix.length))}
 function form(){
   clearTimeout(timer);digits='';$('pinView').hidden=true;$('loginForm').hidden=false;
   chooseMode('login');$('username').value=target;$('password').focus()
 }
 function dots(){
   $('dots').innerHTML=[0,1,2,3].map(i=>'<i class="'+(i<digits.length?'filled':'')+'"></i>').join('');
   $('dots').setAttribute('aria-label',digits.length+' digits entered')
 }
 function display(name,r){
   clearTimeout(timer);target=name;digits='';dots();
   $('loginForm').hidden=true;$('pinView').hidden=false;$('account').reset();
   $('pinName').textContent=name;$('pinChoices').hidden=true;$('pinPad').hidden=false;
   const blocked=r.fails>=5;
   function tick(){
     const sec=Math.ceil((r.until-Date.now())/1000);
     $('pinFeedback').textContent=blocked?'Five attempts used. Sign in with your password to unlock PIN access.':sec>0?'Incorrect PIN. Try again in '+sec+'s.':r.fails?'Incorrect PIN · '+(5-r.fails)+' attempts left':'Enter your four-digit PIN';
     $('pinPad').disabled=blocked||sec>0;
     if(!blocked&&sec>0)timer=setTimeout(tick,250)
   }
   tick()
 }
 async function select(name){
   if(checking||busy)return;
   target=name;
   try{
     const id=Vault.id(name),r=await change(id);
     if(r&&JSON.parse(localStorage.getItem(id))?.salt===r.salt){display(name,r);return}
   }catch{}
   form()
 }
 async function start(){
   try{
     const name=localStorage.getItem(last);
     if(!session&&supported()&&name&&localStorage.getItem(Vault.id(name)))await select(name)
   }catch{}
 }
 function remember(name){try{localStorage.setItem(last,name)}catch{}}
 async function input(d){
   if(checking||$('pinPad').disabled||$('pinPad').hidden||$('pinView').hidden||session)return;
   digits=d==='Backspace'?digits.slice(0,-1):digits+d;dots();
   if(digits.length!==4)return;
   checking=true;
   const id=Vault.id(target),attempt=digits;digits='';
   $('pinFeedback').textContent='Checking…';
   let secret,r,used=false;
   try{
     r=await change(id,rec=>{
       if(!rec||rec.fails>=5||rec.until>Date.now())return;
       used=true;
       return {...rec,fails:rec.fails+1,until:Date.now()+[1200,2500,5000,10000,0][rec.fails]}
     });
     if(!r)return form();
     if(!used)return display(target,r);
     secret=await recover(id,r,attempt);
     const raw=localStorage.getItem(id),payload=JSON.parse(raw),json=Vault.open(payload,secret),value=JSON.parse(json);
     if(!accountValid(value)||payload.salt!==r.salt)throw Error();
     const valid=await change(id,x=>x?.ps===r.ps&&x.fails===r.fails?{...x,fails:0,until:0}:undefined);
     if(!valid||valid.ps!==r.ps||valid.fails!==0)return form();
     openSession({id,name:target,key:secret,salt:r.salt,raw,json,remembered:null},value)
   }catch{
     if(!r)return form();
     display(target,r);
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('dots').animate([{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'translateX(0)'}],{duration:120,iterations:2})
   }finally{checking=false;if(!session)secret?.fill(0)}
 }
 function switchUser(){
   if(checking||busy)return;
   $("loginForm").hidden=true;$("pinView").hidden=false;$("account").reset();
   clearTimeout(timer);digits='';dots();$('pinName').textContent='Switch account';$('pinFeedback').textContent='Choose a local account';
   $('pinPad').hidden=true;$('pinChoices').hidden=false;
   $('pinChoices').replaceChildren();
   for(const n of accounts()){
     const b=document.createElement('button');b.className='wide';b.textContent=n;b.onclick=()=>select(n);$('pinChoices').append(b)
   }
   target=''
 }
 async function settings(){
   const a=session;
   let has=false,ok=supported();
   try{has=ok&&(await change(a.id))?.salt===a.salt}catch{ok=false}
   if(session!==a)return;
   modal('Security',`<p>Signed in as <b>${esc(a.name)}</b></p>
    <p>${ok?'A PIN unlocks this account only here. Use it on a trusted device. Five wrong entries require your password.':'PIN setup requires the HTTPS app and browser storage.'}</p>
    <p>Remember me opens the app automatically, skipping PIN entry. Setting a PIN turns automatic sign-in off. Sign out to stop automatic sign-in later.</p>
    ${ok?'<button class="primary wide" id="pinSetup">'+(has?'Change PIN':'Set Up PIN')+'</button>':''}
    ${has?'<button class="wide danger" id="pinDisable">Disable PIN</button>':''}
    <button class="wide link" id="securityLogout">Sign Out</button>`);
   $('securityLogout').onclick=()=>{closeDialog();$('logout').click()};
   if(ok)$('pinSetup').onclick=()=>edit(false,has);
   if(has)$('pinDisable').onclick=()=>edit(true,true)
 }
 function edit(disable,has){
   const a=session,title=disable?'Disable PIN':has?'Change PIN':'Set Up PIN';
   const field=(id,label)=>'<label>'+label+'<input id="'+id+'" type="password" autocomplete="off" inputmode="numeric" pattern="[0-9]{4}" required maxlength="4"></label>';
   modal(title,'<form id="pinForm"><label>Account password<input type="password" id="verifyPass" required autocomplete="current-password"></label>'+
     (disable?'':field('pinFirst','New four-digit PIN')+field('pinAgain','Confirm PIN'))+'<button class="primary wide">'+title+'</button></form>');
   $('pinForm').onsubmit=async ev=>{
     ev.preventDefault();const f=ev.currentTarget;
     const code=disable?'':$('pinFirst').value;
     if(!disable&&code!==$('pinAgain').value){$('error').textContent='PINs do not match.';return}
     f.querySelector('button').disabled=true;$('error').textContent='Verifying…';
     let k;
     try{
       k=await Vault.derive($('verifyPass').value,a.salt);
       if(!nacl.verify(k,a.key))throw Error('password');
       const record=disable?null:await protect(a,code);
       if(!$('modal').open||!f.isConnected||session!==a)return;
       await change(a.id,()=>record);
       if(a.remembered&&Remember.read()===a.remembered){a.remembered=null;Remember.clear()}
       remember(a.name);f.reset();closeDialog();toast(disable?'PIN disabled':has?'PIN changed':'PIN set up successfully')
     }catch(e){if(f.isConnected)$('error').textContent=e.message==='password'?'Incorrect account password.':'Could not change PIN. Check device storage.'}
     finally{k?.fill(0);f.querySelector('button').disabled=false}
   }
 }
 function init(){
   $('pinPad').innerHTML=['1','2','3','4','5','6','7','8','9','','0','Backspace'].map(d=>d?'<button data-digit="'+d+'" aria-label="'+d+'">'+(d==='Backspace'?'⌫':d)+'</button>':'<span></span>').join('');
   $('pinPad').onclick=e=>{if(e.target.dataset.digit)input(e.target.dataset.digit)};
   document.addEventListener('keydown',e=>{
     if(!session&&!$('pinView').hidden&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^(\d|Backspace)$/.test(e.key)){e.preventDefault();if(!e.repeat)input(e.key)}
   });
   $('pinPassword').onclick=()=>{if(!checking)form()};$('switchAccount').onclick=switchUser;
   $('security').onclick=settings;$('chooseAccount').onclick=switchUser;
   $('username').oninput=()=>{$('selectPin').hidden=true};
   $('username').onchange=async()=>{
     const name=$('username').value.trim();if(mode!=='login'||!name||!supported())return;
     try{const r=await change(Vault.id(name));if(r&&name===$('username').value.trim()&&mode==='login'&&!session){$('selectPin').hidden=false;$('selectPin').onclick=()=>select(name)}}catch{}
   }
 }
 return {init,start,verified,remember,settings,protect,recover};
})();


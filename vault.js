'use strict';
// Local accounts only. Optional device access wraps the account key separately in app.js.
function passwordKey(pass,bytes){
  return scrypt.syncScrypt(new TextEncoder().encode(pass),bytes,32768,8,3,32);
}
if(typeof importScripts==='function'){
  importScripts('./vendor.js');
  self.onmessage=({data})=>{const secret=passwordKey(data.pass,data.bytes);postMessage(secret,[secret.buffer])};
}
const Vault=(()=>{
 const enc=new TextEncoder(),dec=new TextDecoder();
 function b64(bytes){
   let s='';
   for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
   return btoa(s);
 }
 const bin=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
 const prefix='setbook:account:1:';
 const id=name=>prefix+name.toLowerCase().trim();
 function salt(){return b64(nacl.randomBytes(16))}
 async function derive(pass,s){
   const bytes=bin(s);
   if(bytes.length!==16)throw Error('Invalid account salt');
   if(typeof Worker!=='undefined' && location.protocol!=='file:'){
     let worker;
     try{
       worker=new Worker('./vault.js');
       return await new Promise((resolve,reject)=>{
         worker.onmessage=e=>resolve(e.data);worker.onerror=reject;
         worker.postMessage({pass,bytes});
       });
     }catch{/* File-only or restricted browsers use the same function inline. */}
     finally{worker?.terminate()}
   }
   return passwordKey(pass,bytes);
 }
 function seal(json,key,s){
   const nonce=nacl.randomBytes(24);
   const box=nacl.secretbox(enc.encode(json),nonce,key);
   return JSON.stringify({v:1,salt:s,nonce:b64(nonce),box:b64(box)});
 }
 function open(payload,key){
   const msg=nacl.secretbox.open(bin(payload.box),bin(payload.nonce),key);
   if(!msg||payload.v!==1)throw Error('Account could not be unlocked');
   return dec.decode(msg);
 }
 return {id,prefix,salt,derive,seal,open};
})();

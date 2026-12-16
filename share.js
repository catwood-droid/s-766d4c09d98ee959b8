'use strict';
const PUBLIC_APP='https://catwood-droid.github.io/s-766d4c09d98ee959b8/';
const shareText='Check out Setbook, a workout tracking app that helps you log your lifts, track your progress, and estimate your strength. Your workout data stays on your device.';
function sharePage(){
 const qr=qrcode(0,'Q');qr.addData(PUBLIC_APP);qr.make();
 const n=qr.getModuleCount(),step=32,size=(n+8)*step,c=$('codeImage');
 c.width=c.height=size;
 const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,size,size);g.fillStyle='black';
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))g.fillRect((j+4)*step,(i+4)*step,step,step);
 $('shareURL').value=PUBLIC_APP;
 const copy=async()=>{
   try{await navigator.clipboard.writeText(PUBLIC_APP);Usage.track('link_copied');toast('Link copied!')}
   catch{$('shareURL').select();toast(document.execCommand('copy')?'Link copied!':'Select the address and copy it.')}
 };
 $('copyLink').onclick=copy;
 $('shareApp').onclick=async()=>{
   if(!navigator.share)return copy();
   try{Usage.track('share_initiated');await navigator.share({title:'Setbook',text:shareText,url:PUBLIC_APP})}
   catch(err){if(err.name!=='AbortError')await copy()}
 };
 $('saveQR').onclick=()=>{
   let canvas=c;
   if($('branded').checked){
     canvas=document.createElement('canvas');canvas.width=size;canvas.height=size+280;
     const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,canvas.height);
     ctx.fillStyle='#243bea';ctx.font='bold 105px sans-serif';ctx.textAlign='center';ctx.fillText('Setbook',size/2,135);ctx.drawImage(c,0,165);
     ctx.fillStyle='#111939';ctx.font='46px sans-serif';ctx.fillText('Scan to start tracking your workouts',size/2,size+220)
   }
   const a=document.createElement('a');a.download='Setbook-QR-Code.png';a.href=canvas.toDataURL('image/png');a.click()
 }
}

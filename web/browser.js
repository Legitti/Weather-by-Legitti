'use strict';
const browserModels={auto:'',ecmwf:'ecmwf_ifs025',dwd:'icon_seamless',noaa:'gfs_seamless'};
function browserForecast({latitude,longitude},provider){
 const args=new URLSearchParams('__FIELDS__');
 args.set('latitude',latitude);args.set('longitude',longitude);
 if(browserModels[provider])args.set('models',browserModels[provider]);
 return fetch('https://api.open-meteo.com/v1/forecast?'+args,{cache:'no-store',signal:AbortSignal.timeout(18000)});
}
function downloadFile(file){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(file);link.download=file.name;
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function cardFile(encoded){
 return new File([Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))],'Weather-by-Legitti.png',{type:'image/png'});
}
let gpsRequest=0;
// Fulfill the WebView interface using browser APIs. No location or forecast proxy.
window.Solis={
 locate(){
  const id=++gpsRequest;
  if(!navigator.geolocation)return locationResult('unavailable');
  navigator.geolocation.getCurrentPosition(({coords})=>{
   if(id===gpsRequest)locationResult(coords.latitude,coords.longitude);
  },err=>{if(id===gpsRequest)locationResult(err.code===1?'denied':'unavailable')},
  {maximumAge:300000,timeout:15000});
 },
 cancel(){gpsRequest++},
 saveCard(encoded){downloadFile(cardFile(encoded));cardSaved('saved');return true},
 shareCard(encoded){
  const file=cardFile(encoded),payload={files:[file]};
  if(navigator.canShare?.(payload))navigator.share(payload).catch(err=>{if(err.name!=='AbortError')shareFailed()});
  else downloadFile(file);
  return true;
 },
 exportBackup(json){
  downloadFile(new File([json],'Weather-by-Legitti.json',{type:'application/json'}));
  backupResult('saved');
 },
 importBackup(){
  const picker=document.createElement('input');
  picker.type='file';picker.accept='.json,application/json';
  picker.oncancel=()=>backupResult('importCanceled');
  picker.onchange=()=>{
   const file=picker.files[0];
   if(!file||file.size>2e6)return backupResult('error');
   const reader=new FileReader();
   reader.onload=()=>backupResult('loaded',reader.result.split(',')[1]);
   reader.onerror=()=>backupResult('error');
   reader.readAsDataURL(file);
  };
  picker.click();
 },
 // Preserve Android widget metadata on a round trip through a JSON backup.
 sync(){},widgetStyle:()=>localStorage.webWidget||'{}',widgetMinutes:()=>Number(localStorage.webRate)||60,
 saveWidgetStyle(value){localStorage.webWidget=value;return true},
 setWidgetMinutes(value){localStorage.webRate=value;return true}
};
document.addEventListener('DOMContentLoaded',()=>{
 const refresh=$('#refreshWeb');
 refresh.innerHTML=icon('refresh',18);
 refresh.onclick=async()=>{
  refresh.disabled=true;
  const spin=motionAllowed()&&refresh.firstElementChild.animate([{transform:'rotate(0)'},{transform:'rotate(360deg)'}],{duration:720,iterations:Infinity});
  try{await refreshCurrent()}finally{if(spin)spin.cancel();refresh.disabled=false}
 };
 // Keep the Android updater hidden. Its GitHub mark is also used by share.js.
 const repo=$('#repoLink');
 const menus=[$('main > footer'),$('#options')].map(parent=>{
  const menu=document.createElement('nav');
  menu.className='webProject';
  for(const path of ['', '/releases', '/issues']){
   const link=document.createElement('a');
   link.href=repo.href+path;
   link.target='_blank';
   link.rel='noopener noreferrer';
   if(!path)link.append(repo.querySelector('svg').cloneNode(true),'GitHub');
   menu.append(link);
  }
  parent.insertBefore(menu,parent.querySelector('#providers'));
  return menu;
 });
 const label=()=>{
  const fi=lang==='fi';
  refresh.setAttribute('aria-label',fi?'Päivitä sää':'Refresh weather');
  for(const menu of menus){
   menu.setAttribute('aria-label',fi?'Weather GitHubissa':'Weather on GitHub');
   menu.children[1].textContent=fi?'Julkaisut':'Releases';
   menu.children[2].textContent=fi?'Vikailmoitukset':'Issues';
  }
 };
 label();new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#panel').hidden)closePanel()});
 document.addEventListener('wheel',e=>{
  const strip=e.target.closest('.scroll');
  if(!strip||e.ctrlKey||e.shiftKey||e.deltaX||!e.deltaY)return;
  const previous=strip.scrollLeft;
  strip.scrollLeft+=e.deltaY*(e.deltaMode===1?18:1);
  if(strip.scrollLeft!==previous)e.preventDefault();
 },{passive:false});
});
function desktopPaging(){
 const strip=document.querySelector('#forecast .scroll'),title=document.querySelector('.deck h2');
 if(!strip||!title||title.querySelector('.webPager'))return;
 const pager=document.createElement('span');
 pager.className='webPager';
 for(const direction of [-1,1]){
  const button=document.createElement('button');
  button.innerHTML=icon('down',12);
  button.setAttribute('aria-label',direction<0?(lang==='fi'?'Edelliset tunnit':'Previous hours'):(lang==='fi'?'Seuraavat tunnit':'Next hours'));
  button.onclick=()=>strip.scrollBy({left:direction*strip.clientWidth*.8,behavior:motionAllowed()?'smooth':'instant'});
  pager.append(button);
 }
 title.append(pager);
 function sync(){
  pager.firstChild.disabled=strip.scrollLeft<2;
  pager.lastChild.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2;
 }
 strip.addEventListener('scroll',sync,{passive:true});
 new ResizeObserver(sync).observe(strip);
 sync();
}
new MutationObserver(desktopPaging).observe(document.querySelector('#forecast'),{childList:true});
// Home Screen web apps may resume for days without a fresh navigation.
const browserRevision=document.currentScript.src.split('/').at(-2);
let lastVersionCheck=Date.now();
document.addEventListener('visibilitychange',async()=>{
 if(document.hidden||Date.now()-lastVersionCheck<900000||!$('#panel').hidden||loading)return;
 lastVersionCheck=Date.now();
 try{
  const result=await fetch('/version.json',{cache:'no-store'});
  const next=result.headers.get('X-Weather-Build');
  if(result.ok&&next&&next!==browserRevision&&$('#panel').hidden&&!loading)location.reload();
 }catch{} // Keep the existing forecast available while offline.
});

'use strict';
(()=>{
 const prompt=$('#releasePrompt'),check=$('#checkUpdate'),helpText=$('#updateHelp');
 const later=prompt.querySelector('button'),link=prompt.querySelector('#releasePage');
 const downloads=[$('#downloadApk'),$('#settingsApk')];
 let installing=false;
 const progressLabels={start:'Downloading…',verify:'Verifying Update…',permission:'Allow installs from Weather by Legitti to continue.',
  install:'Confirm installation in Android.',cancel:'Installation canceled.',denied:'Installation permission required.',
  error:'Update failed. Try again or use GitHub.',done:'Update installed.'};
 window.updateProgress=state=>{
  const percent=/^\d+$/.test(state);
  installing=percent||['start','verify','permission','install'].includes(state);
  for(const a of downloads)a.setAttribute('aria-disabled',String(installing));
  check.disabled=installing||checking;
  const label=percent?tr('Downloading…')+' '+state+'%':tr(progressLabels[state]||'');
  for(const el of document.querySelectorAll('.installState'))el.textContent=label;
 };
 for(const a of downloads)a.onclick=e=>{
  if(!window.Solis?.installUpdate)return;
  e.preventDefault();
  if(installing)return;
  updateProgress('start');
  try{if(!Solis.installUpdate(a.href))updateProgress('error')}catch{updateProgress('error')}
 };
 let message='',checking=false,lastFocus,resetTimer;
 function setDownload(tag,url){
  const prefix='https://github.com/Legitti/Weather-by-Legitti/releases/download/'+tag+'/';
  const valid=typeof url==='string'&&url.startsWith(prefix)&&/^[A-Za-z0-9][A-Za-z0-9._-]*[.]apk$/.test(url.slice(prefix.length));
  for(const a of downloads){
   a.hidden=!valid;
   if(valid)a.href=url;else a.removeAttribute('href');
  }
 }
 const help='Checks GitHub daily when the app is open.';
 window.updateLabels=()=>{
  $('#updates h2').innerHTML=tr('Check Updates')+'<small>v'+appVersion+'</small>';
  check.classList.toggle('checking',checking);
  check.setAttribute('aria-busy',String(checking));
  check.classList.toggle('result',!!message);
  check.innerHTML=(message?'':icon('refresh',17))+'<span>'+tr(checking?'Checking…':message||'Check Now')+'</span>';
  helpText.textContent=tr(help);
  for(const a of downloads)a.innerHTML=icon('low',15)+tr(window.Solis?.installUpdate?'Install Update':'Download APK');
  $('#releaseTitle').textContent=tr('Update available');
  later.textContent=tr('Later');
  link.textContent=tr('View on GitHub');
 };
 function dismiss(){
  prompt.hidden=true;
  $('main').inert=false;$('#panel').inert=false;
  lastFocus?.focus({preventScroll:true});
 }
 later.onclick=dismiss;
 link.onclick=dismiss;
 function show(tag){
  updateLabels();
  lastFocus=document.activeElement;
  prompt.querySelector('p').textContent='Weather by Legitti · v'+appVersion+' → '+tag;
  link.href='https://github.com/Legitti/Weather-by-Legitti/releases/tag/'+tag;
  $('main').inert=true;$('#panel').inert=true;
  prompt.hidden=false;
  transition(prompt.querySelector('article'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],155);
  later.focus({preventScroll:true});
 }
 function newer(tag){
  if(!/^v\d{1,6}(\.\d{1,6}){1,2}$/.test(tag))throw Error();
  const current=appVersion.split('-')[0].split('.').map(Number),next=tag.slice(1).split('.').map(Number);
  // Short release tags v2.5 and v2.7 correspond to the 2.50 and 2.70 betas.
  for(const parts of [current,next]){
   if(parts[0]===2&&[5,7].includes(parts[1]))parts[1]*=10;
  }
  for(let i=0;i<3;i++){
   const diff=(next[i]||0)-(current[i]||0);
   if(diff)return diff>0;
  }
  return appVersion.endsWith('-BETA');
 }
 async function run(manual=false){
  if(installing||checking||document.hidden||!prompt.hidden)return;
  if(!manual){
   if(!$('#panel').hidden||!$('#opening').hidden)return;
   const elapsed=Date.now()-Number(store.releaseChecked||0);
   if(elapsed>=0&&elapsed<86400000)return;
  }
  clearTimeout(resetTimer);
  updateProgress('');checking=true;check.disabled=true;message='';updateLabels();
  try{
   const [r]=await Promise.all([fetch('release',{cache:'no-store'}),manual&&motionAllowed()?delay(240):null]);
   if(!r.ok)throw Error();
   const {tag,apk}=await r.json();
   if(typeof tag!=='string')throw Error();
   const available=newer(tag);
   setDownload(tag,available?apk:null);
   if(manual&&!available)message='You’re up to date.';
   if(available&&!manual&&(!$('#panel').hidden||document.hidden))return;
   store.releaseChecked=Date.now();
   if(available)show(tag);
  }catch(e){
   if(manual)message='Couldn’t check for updates.';
   // Back off for an hour on network errors. Manual checks always bypass this.
   store.releaseChecked=Date.now()-23*3600000;
  }finally{
   checking=false;check.disabled=false;updateLabels();
   if(message){
    transition(check.querySelector('span'),[{opacity:0},{opacity:1}],120);
    resetTimer=setTimeout(()=>{message='';updateLabels()},3000);
   }
  }
 }
 check.onclick=()=>run(true);
 updateLabels();
 setTimeout(()=>run(),3500);
 document.addEventListener('visibilitychange',()=>run());
 setInterval(()=>run(),60000);
})();

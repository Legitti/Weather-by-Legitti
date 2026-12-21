'use strict';
(()=>{
 const prompt=$('#releasePrompt'),check=$('#checkUpdate'),status=$('#updates p');
 const later=prompt.querySelector('button'),link=prompt.querySelector('a');
 let message='',checking=false,lastFocus;
 const help='Checks GitHub daily when the app is open.';
 window.updateLabels=()=>{
  $('#updates h2').innerHTML=tr('App updates')+'<small>v'+appVersion+'</small>';
  check.classList.toggle('checking',checking);
  check.setAttribute('aria-busy',String(checking));
  check.innerHTML=icon('refresh',17)+'<span>'+tr(checking?'Checking…':'Check for updates')+'</span>';
  status.textContent=tr(checking?help:message||help);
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
  transition(prompt.querySelector('article'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],260);
  later.focus({preventScroll:true});
 }
 function newer(tag){
  if(!/^v\d{1,6}(\.\d{1,6}){1,2}$/.test(tag))throw Error();
  const current=appVersion.split('-')[0].split('.').map(Number),next=tag.slice(1).split('.').map(Number);
  for(let i=0;i<3;i++){
   const diff=(next[i]||0)-(current[i]||0);
   if(diff)return diff>0;
  }
  return appVersion.endsWith('-BETA');
 }
 async function run(manual=false){
  if(checking||document.hidden||!prompt.hidden)return;
  if(!manual){
   if(!$('#panel').hidden||!$('#opening').hidden)return;
   const elapsed=Date.now()-Number(store.releaseChecked||0);
   if(elapsed>=0&&elapsed<86400000)return;
  }
  checking=true;check.disabled=true;message='Checking…';updateLabels();
  try{
   const [r]=await Promise.all([fetch('release',{cache:'no-store'}),manual&&motionAllowed()?delay(650):null]);
   if(!r.ok)throw Error();
   const tag=(await r.text()).trim(),available=newer(tag);
   message=available?'Update available':'You’re up to date.';
   if(available&&!manual&&(!$('#panel').hidden||document.hidden))return;
   store.releaseChecked=Date.now();
   if(available)show(tag);
  }catch(e){
   message='Couldn’t check for updates.';
   // Back off for an hour on network errors. Manual checks always bypass this.
   store.releaseChecked=Date.now()-23*3600000;
  }finally{
   checking=false;check.disabled=false;updateLabels();
   if(manual)transition(status,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],250);
  }
 }
 check.onclick=()=>run(true);
 updateLabels();
 setTimeout(()=>run(),3500);
 document.addEventListener('visibilitychange',()=>run());
 setInterval(()=>run(),60000);
})();

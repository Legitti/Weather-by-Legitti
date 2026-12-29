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
  const kind=installing?'busy':state==='done'?'done':state==='cancel'?'info':'error';
  feedback('install',label,kind);
 };
 for(const a of downloads)a.onclick=e=>{
  if(!window.Solis?.installUpdate)return;
  e.preventDefault();
  if(installing)return;
  updateProgress('start');
  try{if(!Solis.installUpdate(a.href))updateProgress('error')}catch{updateProgress('error')}
 };
 let checking=false,lastFocus;
 function setDownload(tag,url){
  const prefix='https://github.com/Legitti/Weather-by-Legitti/releases/download/'+tag+'/';
  const valid=typeof url==='string'&&url.startsWith(prefix)&&/^[A-Za-z0-9][A-Za-z0-9._-]*[.]apk$/.test(url.slice(prefix.length));
  for(const a of downloads){
   a.hidden=!valid||(a===downloads[0]&&!prompt.hidden&&!viewingUpdate);
   if(valid)a.href=url;else a.removeAttribute('href');
  }
 }
 const help='Checks GitHub daily when the app is open.';
 function notesRow(button,label,version){
  button.innerHTML=icon('file-lines',18)+'<span></span><small></small>'+icon('down',13);
  button.querySelector('span').textContent=label;
  button.querySelector('small').textContent=version;
 }
 window.updateLabels=()=>{
  $('#updates h2').textContent=tr('Check Updates');
  check.classList.toggle('checking',checking);
  check.setAttribute('aria-busy',String(checking));
  check.innerHTML=icon('refresh',17)+'<span>'+tr(checking?'Checking…':'Check Now')+'</span>';
  helpText.textContent=tr(help);
  for(const a of downloads)a.innerHTML=icon('low',15)+tr(window.Solis?.installUpdate?'Install Update':'Download APK');
  notesRow(patch,tr('Patch Notes'),'v'+appVersion);
  availableNotes.hidden=!offer;
  if(offer)notesRow(availableNotes,lang==='fi'?'Uutta versiossa':'What’s New',offer.tag);
  if(!prompt.hidden)renderNotes();
 };
 function dismiss(){
  prompt.hidden=true;
  $('main').inert=false;$('#panel').inert=false;
  lastFocus?.focus({preventScroll:true});
 }
 later.onclick=dismiss;
 link.onclick=dismiss;
 const patch=$('#patchNotes'),changes=$('#changeList'),availableNotes=$('#newNotes');
 const bundled={
  "en": [
    "Sunrise / Sunset shows the next sunrise at night and sunset during the day. The home screen and widget show a gold horizon icon beside the local time. Screen readers also announce the event name.",
    "Choose Appearance → Home Screen Details or Widget Editor → Extra Information. Existing sunrise and sunset choices switch automatically. Hourly previews follow the selected hour.",
    "High / Low and Sunrise / Sunset now match the other tiles. The icon has more space beside the time. With four readings including sunrise or sunset, phones show two rows of two.",
    "Widget Editor has its own card in Settings. Patch Notes uses the white and gold wordmark, and close buttons have transparent backgrounds."
  ],
  "fi": [
    "Nousu / lasku näyttää yöllä seuraavan auringonnousun ja päivällä seuraavan auringonlaskun. Aloitusnäytössä ja pienoisohjelmassa näkyvät kultainen kuvake ja paikallinen kellonaika. Ruudunlukija kertoo myös tapahtuman nimen.",
    "Valitse Ulkoasu → Aloitusnäytön tiedot tai Pienoisohjelman muokkaus → Lisätiedot. Aiemmat valinnat vaihtuvat automaattisesti. Tuntiennusteen esikatselu seuraa valittua tuntia.",
    "Ylin / Alin ja Nousu / lasku ovat nyt samankokoisia kuin muut valintaruudut. Kuvakkeen ja kellonajan välissä on enemmän tilaa. Kun valitset nousun ja laskun lisäksi kolme muuta tietoa, ne näkyvät puhelimessa kahdella rivillä.",
    "Pienoisohjelman muokkaus on nyt omana korttinaan asetuksissa. Julkaisutiedoissa sovelluksen nimi näkyy valkoisella ja kullalla. Sulkemispainikkeiden tausta on läpinäkyvä."
  ]
};
 let offer=null,viewingUpdate=false;
 function extractNotes(body){
  if(typeof body!=='string')return [];
  const [english,finnish]=body.split(/^#{1,4}\s+Suomeksi\s*$/im);
  function clean(section){
   const lines=section.replace(/<[^>]*>/g,'').split(/\r?\n/).map(line=>line.trim())
    .filter(line=>line&&!/^(#|!|https?:|\[|\*\*\[|\*?\*?(?:APK )?SHA-?256|Full Changelog)/i.test(line));
   const bullets=lines.filter(line=>/^([-*•]|\d+\.)\s+/.test(line));
   return (bullets.length?bullets:lines).map(line=>line.replace(/^([-*•]|\d+\.)\s+/,'')
    .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|\x60/g,'').trim()).filter(Boolean);
  }
  if(lang==='fi'&&finnish){
   const translated=clean(finnish);
   if(translated.length)return translated;
  }
  return clean(english);
 }
 function renderNotes(){
  const tag=viewingUpdate?offer.tag:'v'+appVersion;
  $('#releaseTitle').textContent=tr(viewingUpdate?'Update available':'Patch Notes');
  $('#releaseBrand').hidden=viewingUpdate;
  $('#releaseTag').textContent=viewingUpdate?'v'+appVersion+'  →  '+tag:tag;
  $('#notesHeading').textContent=lang==='fi'?'Uutta tässä versiossa':"What’s New";
  const items=viewingUpdate?extractNotes(offer.notes):bundled[lang];
  if(!items.length)items.push(lang==='fi'?'Katso julkaisutiedot GitHubista.':'View the release on GitHub for details.');
  changes.replaceChildren(...items.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
  later.textContent=tr(viewingUpdate?'Later':'Close');
  const beta=tag.endsWith('-BETA');
  link.href='https://github.com/Legitti/Weather-by-Legitti'+(beta?'':'/releases/tag/'+tag);
  link.textContent=tr('View on GitHub');
  downloads[0].hidden=!viewingUpdate||!downloads[0].hasAttribute('href');
 }
 function show(updating){
  viewingUpdate=updating;
  renderNotes();
  lastFocus=document.activeElement;
  $('main').inert=true;$('#panel').inert=true;
  prompt.hidden=false;
  changes.scrollTop=0;prompt.querySelector('article').scrollTop=0;
  transition(prompt.querySelector('article'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],155);
  later.focus({preventScroll:true});
 }
 patch.onclick=()=>show(false);
 availableNotes.onclick=()=>show(true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!prompt.hidden)dismiss()});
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
  if(manual)feedback('check',tr('Checking…'),'busy');
  updateProgress('');checking=true;check.disabled=true;updateLabels();
  try{
   const [r]=await Promise.all([fetch('release',{cache:'no-store'}),manual&&motionAllowed()?delay(240):null]);
   if(!r.ok)throw Error();
   const {tag,apk,notes}=await r.json();
   if(typeof tag!=='string')throw Error();
   const available=newer(tag);
   offer=available?{tag,notes}:null;
   setDownload(tag,available?apk:null);
   if(manual)feedback('check',available?'':tr('You’re up to date.'));
   if(available&&!manual&&(!$('#panel').hidden||document.hidden))return;
   store.releaseChecked=Date.now();
   if(available&&prompt.hidden)show(true);
  }catch(e){
   if(manual)feedback('check',tr('Couldn’t check for updates.'),'error');
   // Back off for an hour on network errors. Manual checks always bypass this.
   store.releaseChecked=Date.now()-23*3600000;
  }finally{
   checking=false;check.disabled=false;updateLabels();
  }
 }
 check.onclick=()=>run(true);
 updateLabels();
 setTimeout(()=>run(),3500);
 document.addEventListener('visibilitychange',()=>run());
 setInterval(()=>run(),60000);
})();

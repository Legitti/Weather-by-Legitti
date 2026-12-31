'use strict';
(()=>{
 const pick=(en,fi)=>lang==='fi'?fi:en;
 const card=$('#backupCard details'),review=$('#backupReview');
 const places=$('#restorePlaces'),prefs=$('#restorePrefs'),apply=$('#applyBackup');
 const format='Weather by Legitti',covers=['Dynamic','Skyline','Black','Eclipse'];
 const choices={
  lang:['en','fi'],unit:['C','F'],clock:['24','12'],font:['comfort','systemfont','quicksand'],
  cover:[...covers,'Aurora'],source:Object.keys(sources),appMinutes:intervals.map(String),
  textSize:Array.from({length:9},(_,i)=>String(90+i*5))
 };
 for(const k of ['motion','weeklyDates','homeUnit','homeIcons','shareWeatherIcon','shareDayName','shareUnit','shareDate','shareWeeklyDates','shareTime','shareSource','shareIcons'])choices[k]=['on','off'];
 const keys=[...Object.keys(choices),'fieldOrder','mainFields','shareLayout'];
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 function check(ok){if(!ok)throw Error('Invalid backup')}
 function subset(values,allowed){
  check(Array.isArray(values)&&values.length<=allowed.length&&new Set(values).size===values.length&&values.every(v=>allowed.includes(v)));
  return values;
 }
 function locationData(p){
  check(object(p)&&Number.isFinite(p.latitude)&&Math.abs(p.latitude)<=90&&Number.isFinite(p.longitude)&&Math.abs(p.longitude)<=180);
  const out={latitude:p.latitude,longitude:p.longitude};
  for(const k of ['name','alias','admin1','admin2','admin3','admin4','country','timezone'])if(p[k]!=null){
   check(typeof p[k]==='string'&&p[k].length<=256&&!/[\x00-\x1f]/.test(p[k]));
   out[k]=p[k];
  }
  for(const k of ['device','isDefault'])if(p[k]===true)out[k]=true;
  check(out.name||out.alias||out.device||out.isDefault);
  return out;
 }
 function layout(s){
  if(s?.style==='Alpine')s={...s,style:'Skyline'};
  if(s?.hours===24)s={...s,hours:12};
  check(object(s)&&covers.includes(s.style)&&[0,6,12].includes(s.hours));
  const result={style:s.style,hours:s.hours,days:subset(s.days,[0,1,2,3,4,5,6]),fields:subset(s.fields,fieldKeys)};
  if(s.order)result.order=subset(s.order,fieldKeys);
  for(const k of ['main','name','localTime'])if(k in s){check(typeof s[k]==='boolean');result[k]=s[k]}
  return result;
 }
 function validate(doc){
  check(object(doc)&&doc.app===format&&doc.version===1&&Array.isArray(doc.locations)&&doc.locations.length<=12);
  const locations=doc.locations.map(locationData);
  check(new Set(locations.map(key)).size===locations.length&&locations.filter(p=>p.device).length<=1);
  const s=doc.settings,w=doc.widget;
  if(s?.source&&!Object.hasOwn(browserModels,s.source))s.source='auto';
  check(object(s)&&object(w)&&object(w.style)&&intervals.includes(w.minutes));
  const settings={},style={};
  for(const [k,allowed] of Object.entries(choices))if(k in s){
   check(allowed.includes(s[k]));settings[k]=k==='cover'&&s[k]==='Eclipse'?'Aurora':s[k];
  }
  for(const k of ['fieldOrder','mainFields'])if(k in s){
   check(typeof s[k]==='string');
   settings[k]=homeFields(subset(s[k]?s[k].split(','):[],[...fieldKeys,'solar'])).join(',');
  }
  if('shareLayout' in s)settings.shareLayout=layout(s.shareLayout);
  for(const [k,def] of Object.entries(window.widgetDefaults)){
   let v=Object.hasOwnProperty.call(w.style,k)?w.style[k]:def;
   if(k==='detail')v=window.widgetDetailValue(v);
   if(k==='background')check(['clear','smoke','black','gold'].includes(v));
   else if(k==='detail')check(['tomorrow','current','range','solar','feels','humidity','none'].includes(v));
   else check(typeof v===typeof def);
   style[k]=v;
  }
  return {app:format,version:1,locations,active:locationData(doc.active),settings,widget:{minutes:w.minutes,style}};
 }
 function widget(){
  return {minutes:Solis.widgetMinutes(),style:{...window.widgetDefaults,...JSON.parse(Solis.widgetStyle()||'{}')}};
 }
 function snapshot(){
  const settings={};
  for(const k of keys)if(store.getItem(k)!==null)settings[k]=k==='shareLayout'?JSON.parse(store[k]):store[k];
  return validate({app:format,version:1,locations:saved,active:place,settings,widget:widget()});
 }
 let pending;
 const include=$('#includeKeys'),restore=$('#restoreKeys'),pass=$('#backupPass'),confirm=$('#backupConfirm');
 const exportBtn=$('#backupExport'),importBtn=$('#backupImport');
 let locked='',ticket='',providers=[];
 const present=()=>['foreca','accu'].filter(hasKey);
 const names=ids=>ids.map(id=>sources[id][0]).join(' · ');
 function busy(on){
  exportBtn.disabled=importBtn.disabled=include.disabled=on;
  if(on)feedback('backup',pick('Working…','Käsitellään…'),'busy');
 }
 function keyUI(){
  const keys=present();
  $('#keyExport').hidden=!!locked||!!pending;
  include.disabled=!keys.length;
  $('#includeKeysText').textContent=pick('Include API Keys','Sisällytä API-avaimet');
  $('#backupPassword').hidden=!locked&&!include.checked;
  confirm.hidden=!!locked;
  pass.placeholder=pick('Backup password','Varmuuskopion salasana');
  confirm.placeholder=pick('Confirm password','Vahvista salasana');
  for(const input of [pass,confirm])input.setAttribute('aria-label',input.placeholder);
  $('#backupHelp').textContent=locked?pick('Enter the password to open this encrypted backup.','Avaa salattu varmuuskopio antamalla salasana.'):
   pending?pick('Backup loaded. Choose what to restore.','Varmuuskopio ladattu. Valitse palautettavat tiedot.'):
   include.checked?pick('Encrypt the entire file, including coordinates and saved keys.','Salaa koko tiedosto, myös koordinaatit ja tallennetut avaimet.')+' '+names(keys):
   pick('The JSON file contains unencrypted coordinates and settings. API keys are excluded.','JSON-tiedosto sisältää salaamattomat koordinaatit ja asetukset. API-avaimia ei tallenneta.')+
   (keys.length?'':pick(' No keys saved.',' Ei tallennettuja avaimia.'));
  $('#passwordHelp').textContent=locked?'':pick('Use at least 12 characters. A lost password cannot be recovered.','Vähintään 12 merkkiä. Kadonnutta salasanaa ei voi palauttaa.');
  exportBtn.innerHTML=locked?pick('Unlock','Avaa'):icon('low',14)+pick('Export','Vie');
  importBtn.innerHTML=locked?pick('Cancel','Peruuta'):icon('high',14)+pick('Import','Tuo');
 }
 include.onchange=()=>{pass.value=confirm.value='';dismissNotice('backup');keyUI()};
 function reset(){
  if(ticket)Solis.finishKeys(ticket,false);
  ticket=locked=pass.value=confirm.value='';providers=[];
  include.checked=restore.checked=false;
  pending=null;review.hidden=true;$('#backupButtons').hidden=false;dismissNotice('backup');
  busy(false);keyUI();
 }
 card.addEventListener('toggle',()=>{if(!card.open)reset()});
 new MutationObserver(()=>{if($('#panel').hidden)reset()}).observe($('#panel'),{attributes:true,attributeFilter:['hidden']});
 function fallback(){
  const id=pending.settings.source;
  return prefs.checked&&['accu','foreca'].includes(id)&&!hasKey(id)&&!(restore.checked&&providers.includes(id));
 }
 function warn(){
  apply.disabled=!places.checked&&!prefs.checked&&!restore.checked;
  $('#backupWarning').textContent=pick('Restore replaces the selected data on this device and reloads the app.','Palautus korvaa valitut tiedot tällä laitteella ja lataa sovelluksen uudelleen.')+
   (fallback()?pick(' Missing API key. Open-Meteo will be used.',' API-avain puuttuu. Käytetään Open-Meteota.'):'');
 }
 window.backupLabels=()=>{
  reset();
  $('#backupTitle').textContent=pick('Backup & Restore','Varmuuskopiointi ja palautus');
  $('#backupSub').textContent=pick('Locations · Settings','Sijainnit · Asetukset');
  $('#backupPrefs').textContent=pick('Settings','Asetukset');
  $('#cancelBackup').textContent=pick('Cancel','Peruuta');
  apply.textContent=pick('Restore','Palauta');
 };
 function error(){
  busy(false);keyUI();
  feedback('backup',pick('Could not process this file. Check the file and try again.','Tiedoston käsittely epäonnistui. Tarkista tiedosto ja yritä uudelleen.'),'error');
 }
 function canceled(importing){
  reset();
  feedback('backup',importing?pick('Import canceled.','Tuonti peruutettu.'):pick('Export canceled.','Vienti peruutettu.'),'info');
 }
 exportBtn.onclick=()=>{
  dismissNotice('backup');
  try{
   if(!locked&&!include.checked){busy(true);Solis.exportBackup(JSON.stringify(snapshot(),null,2));return}
   if(pass.value.length<12||(!locked&&pass.value!==confirm.value)){
    feedback('backup',pick('Enter at least 12 characters and check your password.','Anna vähintään 12 merkkiä ja tarkista salasana.'),'error');
    return;
   }
   busy(true);
   check(Solis.secureBackup(locked||JSON.stringify(snapshot()),pass.value,!!locked));
   pass.value=confirm.value='';
  }catch(e){busy(false);keyUI();error()}
 };
 importBtn.onclick=()=>{
  if(locked)return canceled(true);
  reset();
  try{busy(true);Solis.importBackup()}catch(e){error()}
 };
 $('#cancelBackup').onclick=()=>canceled(true);
 places.onchange=prefs.onchange=restore.onchange=warn;
 window.backupResult=(state,encoded)=>{
  if(state==='importCanceled'||state==='exportCanceled'||state==='cancel')return canceled(state!=='exportCanceled');
  if($('#panel').hidden||$('#options').hidden)openPanel('Settings');
  card.open=true;
  if(state==='locked'){
   busy(false);keyUI();
   feedback('backup',pick('Incorrect password or damaged backup.','Väärä salasana tai vioittunut varmuuskopio.'),'error');
   return;
  }
  reset();
  if(state==='saved')feedback('backup',pick('Backup saved.','Varmuuskopio tallennettu.'),'done');
  else if(state==='loaded'||state==='unlocked'){
   try{
    const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes),doc=JSON.parse(text);
    if(state==='loaded'&&doc.encrypted){
     return feedback('backup',pick('Open encrypted backups in the Android app.','Avaa salattu varmuuskopio Android-sovelluksessa.'),'error');
     locked=text;keyUI();
     feedback('backup',pick('Encrypted backup found. Enter your password.','Salattu varmuuskopio löytyi. Anna salasana.'),'info');
    }else{
     if(state==='unlocked'){
      ticket=doc.ticket;
      providers=subset(doc.providers,['foreca','accu']);
      check(ticket&&providers.length);
     }
     pending=validate(doc);
     $('#backupPlaces').textContent=pick('Saved locations','Tallennetut sijainnit')+' · '+pending.locations.length;
     $('#keysRow').hidden=!ticket;
     $('#keysText').textContent=pick('API Keys','API-avaimet')+' · '+names(providers);
     places.checked=prefs.checked=true;
     restore.checked=!!ticket;
     warn();keyUI();
     review.hidden=false;$('#backupButtons').hidden=true;
     feedback('backup',pick('Backup ready to review. Tap Restore to apply.','Varmuuskopio valmis tarkistettavaksi. Valitse Palauta.'));
    }
   }catch(e){reset();error()}
  }else error();
  requestAnimationFrame(()=>{
   const focus=locked?pass:pending?review:card;
   focus.scrollIntoView({block:'center',behavior:motionAllowed()?'smooth':'auto'});
  });
 };
 apply.onclick=()=>{
  if(!pending||apply.disabled)return;
  const previous=new Map();
  function write(k,v){
   previous.set(k,store.getItem(k));
   if(v==null)store.removeItem(k);else store.setItem(k,v);
  }
  let oldWidget,changed=false;
  try{
   if(places.checked){
    write('saved',JSON.stringify(pending.locations));
    write('place',JSON.stringify(pending.active));
   }
   if(prefs.checked){
    const s=pending.settings,w=pending.widget;
    oldWidget=widget();
    for(const k of keys)write(k,k==='shareLayout'?JSON.stringify(s[k]):k==='source'&&fallback()?'auto':s[k]);
    check(Solis.setWidgetMinutes(w.minutes));changed=true;
    check(Solis.saveWidgetStyle(JSON.stringify(w.style)));
   }
   if(ticket)check(Solis.finishKeys(ticket,restore.checked));
  }catch(e){
   for(const [k,v] of [...previous].reverse())if(v===null)store.removeItem(k);else store.setItem(k,v);
   if(changed){Solis.setWidgetMinutes(oldWidget.minutes);Solis.saveWidgetStyle(JSON.stringify(oldWidget.style))}
   feedback('backup',pick('Restore failed. Check your storage and try again.','Palautus epäonnistui. Tarkista tallennustila ja yritä uudelleen.'),'error');
   return;
  }
  ++seq;
  apply.disabled=true;
  try{sessionStorage.setItem('backupRestored','1')}catch{}
  window.location.reload();
 };
})();

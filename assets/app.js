'use strict';
const appVersion="__APP_VERSION__";
const $=s=>document.querySelector(s),store=localStorage;
if(store.cover==='Eclipse')store.cover='Aurora';
function icon(name,n=18){
 return `<svg width="${n}" height="${n}" fill="currentColor" aria-hidden="true"><use href="#fa-${name}"/></svg>`
}
function sky([label,k,intensity=2,marks=intensity],n=36){
 const fill=['sun','moon','storm'].includes(k)?'url(#sun)':'url(#cloud)';
 const wet=k==='rain'||k==='snow',mixed=label==='Sleet';
 let shapes=`<use href="#fa-${wet?'wet':k}" width="100" height="100"/>`;
 if(wet){
  const count=mixed?intensity+1:marks;
  for(let i=0;i<count;i++){
   const flake=k==='snow'&&(!mixed||i%2===1);
   const size=flake||count===3?28:25;
   const x=50-size/2+(count===2?34:31)*(i-(count-1)/2);
   shapes+=`<use href="#${flake?'fa-snow':'cloud-drop'}" x="${x}" y="68" width="${size}" height="${size}" fill="${intensity===3?'#F9B420':'url(#silver)'}"/>`;
  }
 }
 return `<svg role="img" aria-label="${tr(label)}" width="${n}" height="${n}" viewBox="0 0 100 100" fill="${fill}"><g transform="translate(11 11) scale(.78)">${shapes}</g></svg>`;
}
let saved=JSON.parse(store.saved||'[]'),place=JSON.parse(store.place||'null')||{isDefault:true,latitude:61.4978,longitude:23.7610};
let f=store.unit==='F',raw,data,last,seq=0,searchId=0;
const key=p=>p.latitude+','+p.longitude,deg=t=>t==null?'—':t+'°';
function precipitation(v){
 return {symbol:v.sky?.[1]==='snow'?'snow':'drop'};
}
// The daily maximum covers all precipitation types, including changes within the day.
function chanceLabel(day,hours){
 const types=new Set();
 for(const {sky:[label,kind]} of [day,...hours.filter(h=>h.time.startsWith(day.date))]){
  if(label==='Sleet'){types.add('Snow');types.add('Rain')}
  else if(kind==='snow')types.add('Snow');
  else if(label==='Freezing rain'||label==='Freezing drizzle')types.add(label);
  else if(kind==='rain'||kind==='storm')types.add('Rain');
 }
 if(types.size>1)return 'Wintry Mix Chance';
 if(types.has('Snow'))return 'Snow Chance';
 if(types.has('Freezing rain'))return 'Freezing Rain Chance';
 if(types.has('Freezing drizzle'))return 'Freezing Drizzle Chance';
 return 'Rain Chance';
}
const likelyPrecipitation=value=>Number.isFinite(value)&&value>=50;
function probability(v){
 const {symbol}=precipitation(v);
 const highlight=likelyPrecipitation(v.rain);
 return `<span class="rain ${symbol}${highlight?' likely':''}" >${icon(symbol,12)} ${v.rain==null?'—':v.rain+'%'}</span>`;
}
let chartId=0;
const date=(t,opts)=>new Date(t+'T12:00').toLocaleDateString(locale(),opts);
let use12Hour=store.clock==='12';
const expandedDate=day=>weekday(day,'long')+' '+fullDate(day).slice(0,5);
const fullDate=day=>day.split('-').reverse().join('.');
function updatedLabel(){
 const mins=Math.max(0,Math.floor((Date.now()-last)/60000));
 const [n,en,fi]=mins>=1440?[Math.floor(mins/1440),'day','pv']:
  mins>=60?[Math.floor(mins/60),'hour','t']:[mins,'min','min'];
 const ago=lang==='fi'?(n?n+' '+fi+' sitten':'juuri nyt'):
  (n?n+' '+en+(n===1?'':'s')+' ago':'just now');
 return tr('Last updated')+' '+ago;
}
function time(t,compact=false){
 if(!t)return '—';
 if(!use12Hour)return t.slice(11,16);
 const hour=Number(t.slice(11,13)),minutes=t.slice(14,16);
 return (hour%12||12)+(compact&&minutes==='00'?'':':'+minutes)+(hour<12?' AM':' PM');
}
const engine=fetch('solis.wasm').then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(m=>m.instance.exports).catch(()=>null);
async function parse(raw){
 const e=await engine,bytes=new TextEncoder().encode(raw);
 const ptr=e.reserve(bytes.length);new Uint8Array(e.memory.buffer,ptr,bytes.length).set(bytes);
 const len=e.forecast(+f),start=e.reserve(len);
 const result=JSON.parse(new TextDecoder().decode(new Uint8Array(e.memory.buffer,start,len)));
 if(!result)throw Error();
 const {timezone,utc_offset_seconds}=JSON.parse(raw);
 result.zone=timezone;
 result.offset=utc_offset_seconds;
 return result;
}
const showAmount=mm=>Number.isFinite(mm)&&mm>=(f ? .254 : .1);
function hourWidth(v){
 const wet=v.rain>=10||showAmount(v.precipMm);
 const windWidth=6+speed(v.wind).length*6.4;
 return Math.ceil(Math.max(wet?62:54,windWidth,use12Hour?60:0,f&&wet?66:0));
}
function precipitationTrend(list,widths=list.map(hourWidth)){
 let width=0;
 const points=list.map((v,i)=>{
  const x=width+widths[i]/2;
  width+=widths[i];
  const known=Number.isFinite(v.rain);
  const wet=known&&v.rain>=10;
  return {x,wet,known,y:wet?20-18*Math.min(1,v.rain/100):22,
   color:v.sky?.[0]==='Sleet'?'#BBE5FF':v.sky?.[1]==='snow'?'#FFFFFF':'#49B4FF'};
 });
 if(!points.some(p=>p.wet))return '';
 const id='wave'+(++chartId);
 const parts=[];
 // Fade to the baseline on dry hours and stop at the column edge for missing data.
 for(let i=0;i<points.length;){
  if(!points[i].wet){i++;continue}
  const start=i;
  while(points[i]?.wet)i++;
  const first=points[start],last=points[i-1];
  const edge=(p,neighbor,x)=>({...p,x:neighbor?.known?neighbor.x:x,y:neighbor?.known?22:p.y,wet:false});
  const band=[edge(first,points[start-1],first.x-widths[start]/2),
   ...points.slice(start,i),edge(last,points[i],last.x+widths[i-1]/2)];
  const left=band[0],right=band[band.length-1],key=id+'-'+start;
  const stops=band.map(p=>`<stop offset="${(p.x-left.x)/(right.x-left.x)}" stop-color="${p.color}" stop-opacity="${p.wet?1:0}"/>`).join('');
  let d=`M${left.x} ${left.y}`;
  for(let j=1;j<band.length;j++){
   const a=band[j-1],b=band[j],mid=(a.x+b.x)/2;
   d+=` C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;
  }
  parts.push(`<defs><linearGradient id="${key}" gradientUnits="userSpaceOnUse" x1="${left.x}" x2="${right.x}">${stops}</linearGradient></defs>
   <path d="${d} V26 H${left.x} Z" fill="url(#${key})" mask="url(#precipFade)"/>
   <path d="${d}" stroke="url(#${key})" stroke-width="1.8" fill="none"/>`);
 }
 return `<svg class="chart rain-chart" aria-hidden="true" width="${width}" height="26" viewBox="0 0 ${width} 26" preserveAspectRatio="none">${parts.join('')}</svg>`;
}
function fitHourly(area){
 const strip=area?.firstElementChild;
 if(!strip?.classList.contains('hours')||!area.clientWidth)return;
 const left=area.scrollLeft, right=left+area.clientWidth;
 let wave=false,amount=false;
 for(const hour of strip.children){
  if(!hour.classList.contains('hour'))break;
  const x=hour.offsetLeft;
  if(x>=right)break;
  if(x+hour.offsetWidth<=left)continue;
  wave ||= hour.hasAttribute('data-wave');
  amount ||= hour.hasAttribute('data-amount');
  if(wave&&amount)break;
 }
 strip.classList.toggle('dry',!wave);
 strip.classList.toggle('noAmount',!amount);
}
window.addEventListener('resize',()=>document.querySelectorAll('.scroll').forEach(fitHourly));
function hourlyPrecip(v){
 const mm=v.precipMm,known=Number.isFinite(mm);
 const value=f?mm/25.4:mm;
 const format=n=>n.toLocaleString(locale(),{maximumFractionDigits:f?2:1});
 const amount=!known?'—':showAmount(mm)?format(value)+(f?' in':' mm'):'';
 const chance=v.rain==null?'—':v.rain+'%';
 const amountLabel=amount?', '+tr('Hourly Amount')+' '+amount:'';
 return `<span class="hourPrecip" role="img" aria-label="${tr('Precipitation Chance')} ${chance}${amountLabel}">
  ${probability(v)}<span class="hourAmount${mm>0?' wet':''}">${amount}</span></span>`;
}
function hourly(list,current=false){
 const widths=list.map(hourWidth),chart=precipitationTrend(list,widths);
 const columns=list.map((v,i)=>{
  const now=current&&i===0;
  const index=now?-1:data.hours.indexOf(v);
  return `<button class="hour" style="--column:${widths[i]}px" ${v.rain>=10?'data-wave':''} ${showAmount(v.precipMm)?'data-amount':''} data-hour="${index}" aria-pressed="${index===previewIndex}"><span class="hourLabel${now?' nowBadge':''}">${now?tr('Now'):time(v.time,true)}</span>${sky(v.sky)}<b>${deg(v.temp)}</b>${hourlyPrecip(v)}<span class="hourWind" aria-label="${tr('Wind')} ${speed(v.wind)}">${speed(v.wind)}</span></button>`;
 }).join('');
 return `<div class="scrollFrame"><div class="scroll"><div class="hours${chart?'':' dry'}">${columns}${chart}</div></div><div class="scrollThumb" aria-hidden="true"></div></div>`;
}
function displayName(p){if(p.alias)return p.alias;if(p.isDefault)return lang==='fi'?'Oletussijainti':'Default location';return p.device?tr('My Location'):p.name}
const shortName=displayName;
// Keep the forecast independent of the Android launcher and canvas.
function syncWidget(){
 try{
  if(raw&&window.Solis)window.Solis.sync(shortName(place),place.latitude,place.longitude,lang==='fi',f,raw,last,source,use12Hour);
 }catch(error){console.warn('Widget update unavailable',error)}
}
function draw(){
 $('#share').hidden=false;
 if(!restoring)previewIndex=-1;
 const opening=!$('#opening').hidden;
 $('#opening').hidden=true;
 try{
  renderForecast();
 }catch(error){
  console.warn('Forecast view failed',error);
  // A plain text view keeps weather readable even if rich formatting fails.
  const box=$('#forecast');
  const current=document.createElement('article');
  current.className='simple';
  current.textContent=deg(data.temp)+' · '+tr(data.sky[0])+' · '+tr('Feels Like')+' '+deg(data.feels);
  box.replaceChildren(current);
  for(const [title,lines] of [
   ['Hourly Forecast',data.hours.slice(data.start,data.start+24).map(h=>time(h.time,true)+'   '+deg(h.temp)+'   '+(h.rain==null?'—':h.rain+'%')+'   '+speed(h.wind))],
   ['Weekly Forecast',data.days.map(d=>fullDate(d.date)+'   '+deg(d.min)+' / '+deg(d.max))]
  ]){
   const el=document.createElement('article');el.className='simple';
   el.textContent=tr(title)+'\n'+lines.join('\n');box.append(el);
  }
 }
 if(opening)transition($('#forecast'),[{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],230);
 try{landscape(previewModel())}catch(error){console.warn('Background unavailable',error)}
 syncWidget();
}
function weekday(day,width){
 const label=date(day,{weekday:width});
 return lang==='fi'?label.charAt(0).toLocaleUpperCase('fi-FI')+label.slice(1):label;
}
function speed(value){
 return Number.isFinite(value)?(f?value*2.236936292:value).toLocaleString(locale(),{maximumFractionDigits:1})+(f?' mph':' m/s'):'—';
}
function windFrom(degrees,speed){
 if(!Number.isFinite(degrees)||speed===0)return '—';
 const names=lang==='fi'?['Pohjoinen','Koillinen','Itä','Kaakko','Etelä','Lounas','Länsi','Luode']:
  ['North','Northeast','East','Southeast','South','Southwest','West','Northwest'];
 const angle=(Math.round(degrees)%360+360)%360;
 return names[Math.round(angle/45)%8]+' '+angle+'°';
}
// Use the location's wall clock, including when viewing a cached forecast.
function daylightGraph(day,model){
 const minutes=t=>t&&/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(t)?Number(t.slice(11,13))*60+Number(t.slice(14,16)):NaN;
 const rise=minutes(day.rise),set=minutes(day.set),now=minutes(model.time);
 let start=rise,end=set;
 if(!(rise>=0&&set>rise&&set<=1440)){
  // At high latitudes some providers return midnight or null for both events.
  const flags=model.hours.filter(h=>h.time.startsWith(day.date)).map(h=>h.daylight);
  if(flags.length<23||!flags.every(v=>v===1)&&!flags.every(v=>v===0))return '';
  start=0;end=flags[0]*1440;
 }
 const duration=end-start;
 const hours=Math.floor(duration/60),mins=duration%60;
 const length=hours+(lang==='fi'?' t ':' h ')+String(mins).padStart(2,'0')+' min';
 const x=m=>6+288*m/1440;
 const inside=now>=start&&now<end;
 const height=Math.min(45,duration/9);
 const y=m=>55-height*Math.sin(Math.PI*(m-start)/duration);
 const points=[];
 if(duration)for(let i=0;i<=64;i++){
  const m=start+duration*i/64;
  points.push(x(m).toFixed(2)+','+y(m).toFixed(2));
 }
 const arc=points.length?'M'+points.join(' L'):'';
 const ticks=[0,6,12,18,24];
 const labels=ticks.map(h=>time(day.date+'T'+String(h%24).padStart(2,'0')+':00',true));
 return `<small class="dayLength">${icon('sun',14)}${tr('Day Length')}</small><b class="dayDuration">${length}</b>
 <div class="daylight">
 <svg viewBox="0 0 300 67" aria-hidden="true">
 <defs><linearGradient id="sunlight" x2="0" y2="1"><stop stop-color="#F9B420" stop-opacity=".42"/><stop offset="1" stop-color="#F9B420" stop-opacity=".02"/></linearGradient></defs>
 <path d="M6 55H294" stroke="#ffffff36" stroke-linecap="round" stroke-width="2"/>
 ${ticks.map(h=>`<path d="M${x(h*60)} 51v9" stroke="#ffffff45"/>`).join('')}
 ${duration?`<path d="${arc}Z" fill="url(#sunlight)"/><path d="${arc}" stroke="currentColor" stroke-width="2.2" fill="none"/>
 <path d="M${x(start)} 55H${x(end)}" stroke="currentColor" stroke-opacity=".65"/>
 ${[start,end].map(m=>`<circle cx="${x(m)}" cy="55" r="3" fill="currentColor"/>`).join('')}`:''}
 ${Number.isFinite(now)?`<g transform="translate(${x(now)} ${inside?y(now):55})" fill="${inside?'currentColor':'#ddd'}"><circle r="7" opacity=".18"/><circle r="4" stroke="#080808" stroke-width="1.5"/></g>`:''}
 </svg><div class="dayAxis">${labels.map(t=>`<span>${t}</span>`).join('')}</div></div>`;
}
let previewIndex=-1;
function previewModel(){
 const hour=data.hours[previewIndex];
 if(!hour)return data;
 const day=data.days.find(d=>hour.time.startsWith(d.date));
 return {...hour,day:hour.daylight===1,days:[day||data.days[0]]};
}
const mainFields={
 range:['High / Low','high'],feels:['Feels Like','thermometer'],wind:['Wind Speed','wind'],
 rain:['Precipitation Chance','umbrella'],humidity:['Humidity','drop'],direction:['Wind Direction','compass'],
 gusts:['Wind Gusts','flag'],pressure:['Air Pressure','gauge-high'],clouds:['Cloud Cover','cloud'],
 rise:['Sunrise','high'],set:['Sunset','low'],localTime:['Local Time','clock']
};
function addReorderControls(row,name,at,count,onMove){
  const grip=document.createElement('button');
  grip.className='grip';
  grip.setAttribute('aria-label',tr('Reorder')+' · '+name);
  grip.setAttribute('aria-expanded','false');
  grip.innerHTML='<svg width="16" height="22" aria-hidden="true" fill="currentColor">'+
   [4,11,18].map(y=>`<circle cx="4" cy="${y}" r="1.8"/><circle cx="12" cy="${y}" r="1.8"/>`).join('')+'</svg>';
  grip.onclick=()=>{
   const prior=row.parentElement.querySelector('.showMoves');
   if(prior&&prior!==row){
    prior.classList.remove('showMoves');
    prior.querySelector('.grip').setAttribute('aria-expanded','false');
   }
   const open=row.classList.toggle('showMoves');
   grip.setAttribute('aria-expanded',open);
   if(open&&moveRow===row)for(const button of row.querySelectorAll('.move:enabled'))transition(button,[{opacity:0},{opacity:1}],125);
  };
  row.append(grip);
  let moveRow=row;
  if(row.classList.contains('location')){
   moveRow=document.createElement('div');
   moveRow.className='locationMoves';
   row.append(moveRow);
  }
  for(const delta of [-1,1]){
   const to=at+delta;
   // Build only valid location actions before the row can be expanded.
   if(moveRow!==row&&(to<0||to>=count))continue;
   const move=document.createElement('button');
   move.className='move';
   move.setAttribute('aria-label',tr(delta<0?'Move up':'Move down')+' · '+name);
   move.innerHTML=icon(delta<0?'high':'low',15);
   move.append(tr(delta<0?'Move up':'Move down'));
   move.disabled=to<0||to>=count;
   move.onclick=()=>onMove(to);
   moveRow.append(move);
  }
}
const fieldKeys=Object.keys(mainFields);
// Home has one movable solar reading. Shared cards still offer both times separately.
function homeFields(ids){
 return [...new Set(ids.map(id=>id==='rise'||id==='set'?'solar':id)
  .filter(id=>id==='solar'||fieldKeys.includes(id)))];
}
const homeKeys=homeFields(fieldKeys);
const defaults=['range','feels','wind'];
let selectedFields=new Set(store.mainFields===undefined?defaults:homeFields(store.mainFields.split(',')));
const fieldOrder=homeFields([...(store.fieldOrder||'').split(','),...homeKeys]);
function availableFields(){
 return locationClock()?fieldOrder:fieldOrder.filter(id=>id!=='localTime');
}
function selectedCount(){
 return availableFields().filter(id=>selectedFields.has(id)).length;
}
const cancelHomeDrag=sortableTiles($('#mainChoices'),$('#panel'),order=>{
 const list=$('#mainChoices');
 const nodes=new Map([...list.children].map(node=>[node.dataset.field,node]));
 // Preserve the slot of Local Time while the current location hides it.
 let next=0;
 fieldOrder.forEach((id,index)=>{if(nodes.has(id))fieldOrder[index]=order[next++]});
 store.fieldOrder=fieldOrder.join(',');
 list.replaceChildren(...order.map(id=>nodes.get(id)));
 saveMain();
});
function mainSummary(){
 $('#readingCount').textContent=selectedCount()+' / '+availableFields().length;
 const model=data&&previewModel();
 $('#readingPreview').innerHTML=model?mainReadings(model):'';
 const temp=model?.temp??(f?68:20),condition=model?.sky||['Clear','part'];
 $('#sampleWeather').innerHTML='<div>'+heroTemperature(temp)+'<small>'+tr(condition[0])+'</small></div>'+sky(condition,78);
}
function saveMain(){
 store.mainFields=[...selectedFields].join(',');
 mainSummary();
 const hero=$('.hero');
 if(hero&&data)hero.innerHTML=heroContent(previewModel());
}
function fieldTitle(id){
 if(id==='solar')return 'Sunrise / Sunset (Auto)';
 if(id==='rain'&&lang==='en')return data?chanceLabel(data.days[0],data.hours):'Rain Chance';
 return mainFields[id][0];
}
function mainControls(){
 const list=$('#mainChoices');
 cancelHomeDrag();
 $('#mainTitle').textContent=tr('Home Screen Details');
 $('#homeUnitRow span').textContent=tr('Show °C or °F');
 const unit=$('#homeUnit');
 unit.checked=store.homeUnit==='on';
 unit.onchange=()=>{
  store.homeUnit=unit.checked?'on':'off';
  saveMain();
 };
 $('#homeIconsRow span').textContent=tr('Show Icons');
 const icons=$('#homeIcons');
 icons.checked=store.homeIcons!=='off';
 icons.onchange=()=>{
  store.homeIcons=icons.checked?'on':'off';
  saveMain();
 };
 $('#detailsHelp').textContent=lang==='fi'?'Valitse napauttamalla. Järjestä pitämällä ruutua painettuna ja vetämällä.':'Tap to select. Hold and drag a tile to reorder.';
 mainSummary();
 list.replaceChildren(...availableFields().map(id=>{
   const label=lang==='fi'&&id==='rain'?'Saderiski':tr(fieldTitle(id));
   const item=document.createElement('div');item.className='readingOption';
   item.dataset.field=id;
   const row=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.id='main-'+id;
   input.checked=selectedFields.has(id);
   row.classList.toggle('picked',input.checked);
   input.onchange=()=>{
    if(input.checked)selectedFields.add(id);else selectedFields.delete(id);
    row.classList.toggle('picked',input.checked);
    saveMain();
   };
   if(id==='solar')input.setAttribute('aria-label',label);
   row.append(input,id==='solar'?label.replace(/ \(auto\)$/i,''):label);
   item.append(row);
   return item;
 }));
 function redraw(){
  const old=list.getBoundingClientRect().height;
  list.resizeEffect?.cancel();
  mainControls();
  list.resizeEffect=transition(list,[{height:old+'px',overflow:'hidden'},{height:list.scrollHeight+'px',overflow:'hidden'}],155);
  transition(list,[{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}]);
 }
 const reset=$('#resetMain');
 reset.textContent=tr('Restore Defaults');
 reset.onclick=()=>{
  fieldOrder.splice(0,fieldOrder.length,...homeKeys);delete store.fieldOrder;
  delete store.homeUnit;delete store.homeIcons;selectedFields=new Set(defaults);saveMain();redraw();
 };
}
function pressureText(value){
 return value==null?'—':f?(value/33.8638867).toLocaleString(locale(),{minimumFractionDigits:2,maximumFractionDigits:2})+' inHg':Math.round(value)+' hPa';
}
// Use a real instant, independent of forecast age and the selected preview hour.
function locationClock(model=data,location=place,now=new Date()){
 if(!model)return '';
 const zone=model.zone||location.timezone;
 if(zone){
  try{
   const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
   if(formatter.resolvedOptions().timeZone===Intl.DateTimeFormat().resolvedOptions().timeZone)return '';
   const parts=formatter.formatToParts(now);
   const get=k=>parts.find(p=>p.type===k).value;
   return time('2000-01-01T'+get('hour')+':'+get('minute'));
  }catch{ /* Older WebViews may not know a newly named zone. */ }
 }
 const offset=model.offset;
 if(!Number.isFinite(offset)||Math.abs(offset)>50400||offset===-now.getTimezoneOffset()*60)return '';
 return time(new Date(now.getTime()+offset*1000).toISOString());
}
// Solar timestamps are local to the forecast, including the next day's sunrise.
function forecastWallTime(now=new Date()){
 const zone=data.zone||place.timezone;
 if(zone)try{
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',
   day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now);
  const get=k=>parts.find(p=>p.type===k).value;
  return get('year')+'-'+get('month')+'-'+get('day')+'T'+get('hour')+':'+get('minute');
 }catch{}
 if(Number.isFinite(data.offset))return new Date(now.getTime()+data.offset*1000).toISOString().slice(0,16);
 return data.time;
}
function nextSun(model=data,now=new Date()){
 if(!data||!model)return null;
 const wall=model===data?forecastWallTime(now):model.time;
 let next=null;
 for(const day of data.days)for(const id of ['rise','set']){
  const stamp=day[id]?.slice(0,16);
  if(stamp?.length===16&&stamp>wall.slice(0,16)&&(!next||stamp<next.stamp))next={id,stamp};
 }
 return next;
}
const autoSun=()=>selectedFields.has('solar');
function tickLocationClock(){
 if(document.hidden||!data)return;
 const stamp=$('.lastRefresh');
 if(stamp)stamp.textContent=updatedLabel();
 if(previewIndex<0)landscape(data);
 if(!$('#panel').hidden&&!$('#appearanceBody').hidden&&!!$('#mainChoices [data-field="localTime"]')!==!!locationClock()){
  mainControls();
 }
 const hero=$('.hero .pair');
 if(autoSun()){
  const markup=mainReadings(previewModel());
  if(hero&&hero.innerHTML!==markup)hero.innerHTML=markup;
  if(!$('#panel').hidden&&!$('#appearanceBody').hidden)$('#readingPreview').innerHTML=markup;
 }
 window.tickWidgetSun?.();
 if(hero&&!autoSun()&&selectedFields.has('localTime')){
  const node=hero.querySelector('[data-field=localTime] .wallTime'),value=locationClock();
  if(node&&value){
   if(node.textContent!==value)node.textContent=value;
  }else if(node||value)hero.innerHTML=mainReadings(previewModel());
 }
 window.syncShareClock?.();
}
document.addEventListener('visibilitychange',tickLocationClock);
function scheduleClock(){
 setTimeout(()=>{scheduleClock();tickLocationClock()},60050-Date.now()%60000);
}
scheduleClock();
function forecastValues(model){
 const d=model.days[0],hour=model===data?data.hours[data.start]:model;
 return {
  range:()=>deg(d.max)+' / '+deg(d.min),
  feels:()=>deg(model.feels),
  wind:()=>speed(model.wind),rain:()=>hour?.rain==null?'—':hour.rain+'%',
  humidity:()=>model.humidity==null?'—':model.humidity+'%',
  direction:()=>windFrom(model.direction,model.wind),gusts:()=>speed(model.gusts),
  pressure:()=>pressureText(model.pressure),clouds:()=>model.clouds==null?'—':model.clouds+'%',
  rise:()=>time(d.rise),set:()=>time(d.set),localTime:()=>locationClock()
 };
}
function mainReadings(model){
 const readings=forecastValues(model),d=model.days[0];
 const showIcons=store.homeIcons!=='off';
 if(showIcons)readings.range=()=>`${icon('high',12)} ${deg(d.max)} &nbsp; ${icon('low',12)} ${deg(d.min)}`;
 readings.feels=()=>model.feels==null?'':tr('Feels Like')+' '+deg(model.feels);
 if(showIcons)readings.rain=()=>probability(model===data?data.hours[data.start]:model);
 return fieldOrder.map(id=>{
  if(!selectedFields.has(id))return '';
  if(id==='solar'){
   const event=nextSun(model);
   if(!event)return '';
   const rise=event.id==='rise',label=tr(rise?'Sunrise':'Sunset');
   const mark=icon(rise?'sunrise':'sunset',17),at=time(event.stamp);
   return `<span data-field="solar" role="img" aria-label="${label} ${at}">${mark}${at}</span>`;
  }
  const label=fieldTitle(id),symbol=mainFields[id][1];
  let value=readings[id]();
  if(!value)return '';
  if(id==='localTime')value=tr('Local Time')+' <span class="wallTime">'+value+'</span>';
  let prefix='';
  if(showIcons){
   if(!['range','rain'].includes(id))prefix=icon(symbol,15);
  }else if(['rain','humidity','clouds','gusts'].includes(id)){
   const caption=id==='rain'&&lang==='fi'?'Saderiski':todayLabel(label);
   prefix=`<span class="readingLabel">${caption}</span>`;
  }
  const cls=id==='wind'?'heroWind':id==='feels'?'apparent':'';
  return `<span class="${cls}" data-field="${id}" title="${tr(label)}">${prefix}${value}</span>`;
 }).join('');
}
function heroTemperature(temp){
 if(store.homeUnit!=='on'||temp==null)return deg(temp);
 return temp+'<span class="heroUnit">°'+(f?'F':'C')+'</span>';
}
function heroContent(model){
 const {sky:condition,temp}=model,d=model.days[0];
 return `<div class="forecastTime"><small class="weekday">${weekday(d.date,'long')}</small>${previewIndex<0?'':`<time>${time(model.time)}</time><button class="returnNow" id="backNow"><span>${icon('clock',12)} ${tr('Now')}</span></button>`}</div>
 <div><div class="big${store.homeUnit==='on'&&String(temp).length>=3?' longTemp':''}">${heroTemperature(temp)}</div><strong>${tr(condition[0])}</strong></div>${sky(condition,150)}
 <div class="pair">${mainReadings(model)}</div>`;
}
function crossfadeHour(hero,model){
 const stack=hero.parentElement;
 stack.querySelector('.pastHour')?.remove();
 const previous=motionAllowed()&&hero.animate?hero.cloneNode(true):null;
 hero.innerHTML=heroContent(model);
 if(!previous)return;
 previous.className='pastHour';
 previous.removeAttribute('aria-live');
 previous.setAttribute('aria-hidden','true');
 previous.inert=true;
 previous.querySelector('#backNow')?.removeAttribute('id');
 stack.append(previous);
 // Keep identical parts solid while the changed readings dissolve in place.
 let fadeOut;
 const timing={duration:145,easing:'ease-in-out',fill:'both'};
 for(const [i,part] of [...hero.children].entries()){
  const old=previous.children[i];
  if(old.isEqualNode(part)){
   old.style.visibility='hidden';
   continue;
  }
  fadeOut=old.animate([{opacity:1},{opacity:0}],timing);
  part.animate([{opacity:0},{opacity:1}],{...timing,fill:'backwards'});
 }
 if(fadeOut)fadeOut.onfinish=()=>previous.remove();
 else previous.remove();
}
$('#forecast').addEventListener('click',event=>{
 const target=event.target.closest('[data-hour],#backNow');
 if(!target)return;
 const index=Number(target.dataset.hour??-1);
 const next=index===previewIndex?-1:index;
 const modelChanged=previewIndex!==next;
 previewIndex=next;
 const model=previewModel(),hero=$('.hero');
 if(modelChanged){
  crossfadeHour(hero,model);
  document.querySelectorAll('[data-hour]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.hour)===next));
  try{landscape(model)}catch(error){console.warn('Background unavailable',error)}
 }
 const strip=$('.deck .scroll');
 if(next<0)strip.scrollLeft=0;
 else if(!strip.contains(target)){
  const match=strip.querySelector('[aria-pressed=true]');
  if(match)strip.scrollLeft=match.offsetLeft-(strip.clientWidth-match.offsetWidth)/2;
 }
 if(scrollY>16)window.scrollTo({top:0,behavior:motionAllowed()?'smooth':'auto'});
});
function detailLabel(key){
 if(lang!=='fi')return tr(key);
 return ({
  'Rain Chance':'Vesisade','Snow Chance':'Lumisade','Wintry Mix Chance':'Sekasade',
  'Freezing Drizzle Chance':'Jäätävä tihku','Freezing Rain Chance':'Jäätävä sade',
  'Precip. chance':'Sade','Peak UV Index':'UV-indeksi (max)','Humidity':'Kosteus'
 })[key]||tr(key);
}
function todayLabel(key){
 if(lang==='en'&&key==='Wintry Mix Chance')return 'Wintry Mix';
 return detailLabel(key);
}
function gridLabel(key){
 if(lang==='fi'&&(key==='Sunrise'||key==='Sunset')){
  return `<span><span class="solarPrefix">Auringon</span>${key==='Sunrise'?'nousu':'lasku'}</span>`;
 }
 return todayLabel(key);
}
function renderForecast(){
 const {days,hours,start,humidity,wind}=data,d=days[0];
 const low=Math.min(...days.map(v=>v.min)),range=Math.max(...days.map(v=>v.max))-low||1;
 $('#forecast').innerHTML=`<div class="heroStack"><div class="hero" aria-live="polite">${heroContent(previewModel())}</div></div>
 <div class="deck">${source==='accu'?'<a class="accuLogo" href="https://www.accuweather.com/"><img src="accuweather.png" alt="AccuWeather"></a>':''}<article><h2>${icon('clock')}${tr('Hourly Forecast')}<small>${source==='accu'?tr('Next 12 Hours'):tr('Next 24 Hours')}</small></h2>${hourly(hours.slice(start,start+24),true)}</article>
 <article><h2>${icon('calendar')}${source==='accu'?tr('5-Day Forecast'):tr('Weekly Forecast')}<small>${tr('Low / High')}</small></h2>${days.map((v,i)=>`<button class="row" aria-expanded="false"><span>${i?weekday(v.date,'short'):tr('Today')}${store.weeklyDates==='on'?'<small class="weeklyDate">'+v.date.slice(8,10)+'.'+v.date.slice(5,7)+'</small>':''}</span>${probability(v)}${sky(v.sky,32)}<b>${deg(v.min)}</b><span class="track"><i style="margin-left:${95*(v.min-low)/range}%;width:${5+95*(v.max-v.min)/range}%"></i></span><b>${deg(v.max)}</b>${icon('down',14)}</button><div hidden></div>`).join('')}</article>
 <article><h2 class="today-title">${icon('wind')}${tr("Today's Details")}</h2><div class="grid">${Object.entries({'Humidity':humidity==null?'—':humidity+'%','Wind Speed':speed(wind),'Peak UV Index':d.uv?.toLocaleString(locale())??'—',[chanceLabel(d,hours)]:d.rain==null?'—':d.rain+'%',
 'Wind Direction':windFrom(data.direction,wind),'Wind Gusts':speed(data.gusts),
 'Air Pressure':pressureText(data.pressure),
 'Cloud Cover':data.clouds==null?'—':data.clouds+'%',Sunrise:time(d.rise),Sunset:time(d.set)}).map(([k,v],i)=>`<div><small aria-label="${tr(k)}">${icon(['drop','wind','sun',precipitation(d).symbol==='snow'?'snow':'umbrella','compass','flag','gauge-high','cloud','high','low'][i],14)}${gridLabel(k)}</small>${v}</div>`).join('')}${daylightGraph(d,data)}</div></article>
 <footer><span class="lastRefresh">${updatedLabel()}</span>${source==='auto'||source==='accu'?'':`<div>${source==='foreca'?'<a href="https://www.foreca.com/">Powered by Foreca</a>':sourceName(source)}</div>`}</footer></div>`;

 fitHourly($('#forecast .scroll'));
 const rows=[...document.querySelectorAll('.row')];
 const openingDuration=expand=>expand?245:190;
 function toggleDay(btn,expand){
  const el=btn.nextElementSibling,v=days[rows.indexOf(btn)];
  const height=el.offsetHeight;
  const opacity=height?getComputedStyle(el).opacity:0;
  if(el.slide){el.slide.onfinish=null;el.slide.cancel()}
  btn.setAttribute('aria-expanded',expand);
  el.hidden=false;
  el.inert=!expand;
  const available=hours.filter(h=>h.time.startsWith(v.date));
  if(expand&&!el.firstChild)el.innerHTML=`<div class="detail"><b>${tr(v.sky[0])}</b><p>${expandedDate(v.date)}</p></div>${available.length?hourly(available):'<p class="unavailableHours">'+tr('No hourly data for this day.')+'</p>'}`;
  if(expand)fitHourly(el.querySelector('.scroll'));
  const target=expand?el.scrollHeight:0;
  el.slide=$('#panel').hidden&&!restoring?transition(el,[
   {height:height+'px',opacity},
   {height:target+'px',opacity:expand?1:0}
  ],openingDuration(expand)):null;
  if(el.slide)el.slide.onfinish=()=>{el.hidden=!expand;el.slide=null};
  else el.hidden=!expand;
 }
 for(const btn of rows)btn.onclick=()=>{
  const open=rows.find(row=>row.getAttribute('aria-expanded')==='true');
  if(open)toggleDay(open,false);
  if(btn!==open)toggleDay(btn,true);
 };
}
function heading(){
 $('#place').innerHTML=icon('pin')+'<span></span>'+icon('down',16);$('#place span').textContent=shortName(place);
 $('#celsius').setAttribute('aria-pressed',!f);
 $('#fahrenheit').setAttribute('aria-pressed',f);
}

const sources={
 auto:['Open-Meteo','Best match','Automaattinen'],
 accu:['AccuWeather','Personal API key','Henkilökohtainen API-avain'],
 foreca:['Foreca','Personal API key','Henkilökohtainen API-avain'],
 fmi:['FMI','Finnish Meteorological Institute','Pohjoismainen sääennuste'],
 ecmwf:['ECMWF','European IFS model','Euroopan IFS-malli'],
 dwd:['DWD','German ICON model','Saksan ICON-malli'],
 noaa:['NOAA','US GFS model','Yhdysvaltain GFS-malli']
};
let source=Object.keys(sources).includes(store.source)?store.source:'auto';
let pendingSource='';
function sourceName(id){return id==='fmi'&&lang==='fi'?'Ilmatieteenlaitos':sources[id][0]}
let keyProvider='foreca';
const hasKey=id=>id==='accu'?window.Solis?.hasAccuKey?.():window.Solis?.hasForecaKey?.();
const putKey=(id,key)=>id==='accu'?window.Solis?.saveAccuKey?.(key):window.Solis?.saveForecaKey?.(key);
function keyFields(id){
 keyProvider=id;
 const accu=id==='accu',label=tr(accu?'AccuWeather API key':'Foreca API key');
 $('#getKey').href=accu?'https://developer.accuweather.com/':'https://business.foreca.com/weather-api/free-weather-api';
 $('#getKey').textContent=tr(accu?'AccuWeather developer portal':'Get a free Foreca key');
 $('#keyHelp').textContent=tr(accu?'Requires a license covering this app and Core Weather access. 12 hours · 5 days · 4 requests per refresh.':'Noncommercial use. Your key stays on this device and is sent only to Foreca.');
 $('#apiKey').placeholder=label;
 $('#apiKey').setAttribute('aria-label',label);
 $('#removeKey').hidden=!hasKey(id);
}
function editKey(id){
 const box=$('#forecaSetup'),close=!box.hidden&&keyProvider===id;
 $('#apiKey').value='';
 keyFields(id);
 box.hidden=close;
 if(!close)box.scrollIntoView({block:'center'});
}
async function selectSource(id,force=false){
 if(pendingSource)return;
 const keyed=id==='foreca'||id==='accu';
 if(keyed&&!hasKey(id)){editKey(id);return}
 $('#forecaSetup').hidden=true;
 $('#apiKey').value='';
 if(id===source&&!force)return;
 pendingSource=id;
 feedback('source',tr('Updating ')+sourceName(id)+'…','busy');
 sourceControls();
 const previous=last;
 try{await load(place,false,false,id)}
 finally{
  pendingSource='';
  const sourceFailed=source!==id||(force&&last===previous);
  sourceControls();
  if(sourceFailed)feedback('source',tr(!keyed?'Source unavailable here. Kept your previous source.':
   id==='accu'?'Check your AccuWeather key, plan and connection.':'Check your Foreca key and connection.'),'error');
  else feedback('source',tr('Weather Source')+' · '+sourceName(source));
 }
}
function sourceControls(){
 $('#fmiCredit').textContent=lang==='fi'?'FMI · Avoin data':'FMI · Open data';
 $('#fmiCredit').hidden=source!=='fmi';
 keyFields(keyProvider);
 $('#useKey').innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>';
 $('#useKey').setAttribute('aria-label',tr('Use key'));
 for(const [id,button] of [['foreca',$('#manageKey')],['accu',$('#manageAccu')]]){
  button.hidden=!hasKey(id);
  button.disabled=!!pendingSource;
  button.innerHTML=icon('edit',13)+' '+sourceName(id);
  button.setAttribute('aria-label',tr('Manage key')+' · '+sourceName(id));
  button.onclick=()=>editKey(id);
 }
 $('#removeKey').textContent=tr('Remove key');
 $('#sourceTitle').textContent=tr('Weather Source');
 const picker=$('#sourcePicker');
 picker.disabled=!!pendingSource;
 picker.innerHTML=sourceName(source)+icon('down',12);
 picker.setAttribute('aria-label',tr('Weather Source')+' · '+sourceName(source));
 const help={fmi:tr('Nordic forecasts with Open-Meteo data.'),accu:tr('12 hours · 5 days · 4 requests per refresh.'),foreca:tr('Personal API key')};
 $('#sourceHelp').textContent=help[source]||sources[source][lang==='fi'?2:1]+(source==='auto'||source==='accu'?'':' · Open-Meteo');

}
$('#keyForm').onsubmit=async e=>{
 e.preventDefault();
 if(pendingSource)return;
 const key=$('#apiKey').value.trim(),id=keyProvider;
 $('#apiKey').value='';
 if(!key||!putKey(id,key)){
  feedback('source',tr('Invalid API key.'),'error');return;
 }
 await selectSource(id,true);
};
$('#removeKey').onclick=()=>{
 if(source===keyProvider||pendingSource){feedback('source',tr('Select another source before removing the key.'),'error');return}
 if(putKey(keyProvider,'')){
  $('#forecaSetup').hidden=true;
  $('#apiKey').value='';
  sourceControls();
 }
};
function cachedForecast(p){
 const entry=JSON.parse(store['cache'+key(p)]||'null');
 if(entry?.source==='accu'&&Date.now()-entry.last>14*86400000){store.removeItem('cache'+key(p));return null}
 return entry&&(entry.source||'auto')===source?entry:null;
}
let lastAttempt=0;
const notice=$('#refreshNotice');
// Only the action that owns the current notice may clear it.
let noticeTimer,noticeOwner,noticeDuration;
function dismissNotice(owner){
 if(owner!==noticeOwner)return;
 clearTimeout(noticeTimer);
 notice.hidden=true;
 notice.querySelector('span').textContent='';
 noticeOwner=null;
}
function timeNotice(){
 clearTimeout(noticeTimer);
 if(noticeDuration&&!notice.hidden&&!document.hidden)
  noticeTimer=setTimeout(dismissNotice,noticeDuration,noticeOwner);
}
document.addEventListener('visibilitychange',timeNotice);
function feedback(owner,message,kind='done'){
 if(!message)return dismissNotice(owner);
 const entering=notice.hidden||owner!==noticeOwner||kind!==notice.className;
 noticeOwner=owner;
 notice.className=kind;
 notice.querySelector('span').textContent=message;
 notice.hidden=false;
 if(entering)transition(notice,[{opacity:0,transform:'translate(-50%,8px)'},{opacity:1,transform:'translate(-50%,0)'}],150);
 noticeDuration=kind==='busy'?0:kind==='error'?Math.max(4500,message.length*65):owner==='weather'?1400:owner==='backup'?4500:2600;
 timeNotice();
}
let loading=false;
async function load(...args){
 const request=++seq;
 loading=true;
 try{return await loadForecast(request,...args)}
 finally{if(seq===request)loading=false}
}
async function loadForecast(id,p,save=false,manual=false,requested=source,replaceAlias=false){
 lastAttempt=Date.now();
 if(!await engine){statusMessage(()=>tr('Update Android System WebView and reopen Weather by Legitti to load forecasts.'));return}
 if(id!==seq)return;
 const notify=save;
 if(notify)feedback('weather',tr('Updating ')+displayName(p)+'…','busy');
 else dismissNotice('weather');
 if(!data)statusMessage(()=>'');
 let cache=false,entry,model;
 try{
 const res=await fetch('forecast?latitude='+p.latitude+'&longitude='+p.longitude+'&source='+requested,{cache:'no-store'});
 if(!res.ok)throw Error();
 entry={raw:await res.text(),last:Date.now(),source:requested};
 model=await parse(entry.raw);
 }catch(e){
 if(id!==seq)return;
 try{
 if(requested!==source)return;
 entry=cachedForecast(p);model=await parse(entry.raw);cache=true;
 }catch(e){
 if(id!==seq)return;
 const problem=()=>tr('Couldn’t update ')+displayName(p)+tr('. Check your connection and pull down to refresh or choose a city.');
 dismissNotice('weather');
 if(!data)statusMessage(problem);
 else if(!pendingSource)feedback('weather',problem(),'error');
 return
 }}
 if(id!==seq)return;
 if(!replaceAlias)p.alias=saved.find(item=>key(item)===key(p))?.alias??p.alias??'';
 source=requested;store.source=source;
 place=p;raw=entry.raw;data=model;last=entry.last;
 if(save){
  const at=saved.findIndex(v=>key(v)===key(p));
  if(at<0)saved=[p,...saved.filter(v=>!(p.device&&v.device))].slice(0,12);
  else saved[at]=p;
  if(p.device)saved=saved.filter(v=>!v.device||v===p);
  store.saved=JSON.stringify(saved);
 }
 store.place=JSON.stringify(p);
 for(const k of Object.keys(store))if(k.startsWith('cache')&&k!=='cache'+key(p)&&!saved.some(v=>k==='cache'+key(v)))store.removeItem(k);
 try{store['cache'+key(p)]=JSON.stringify(entry)}catch(e){}
 if(manual&&!cache)feedback('weather',tr('Weather information updated'));
 else dismissNotice('weather');
 statusMessage(()=>cache?tr('Offline'):'');
 heading();
 if(save){draw();enter($('#forecast'))}
 else redrawInPlace();
}
// Wait for a deliberate hold. Ordinary taps select a place and short swipes scroll.
const savedList=$('#saved'),locationPanel=$('#panel');
let drag=null;
function beginHold(target,x,y){
 const container=target.closest('#saved');
 if(drag||!container||(container===savedList&&(saved.length<2||$('#renameForm'))))return;
 const row=target.closest('.location');
 if(!row||!target.closest('.grip,.placeName'))return;
 const hold=drag={container,row,x,y,start:y};
 hold.timer=setTimeout(()=>{
  const list=[...container.querySelectorAll('.location')];
  if(!row.isConnected||!list.includes(row))return finishHold(false);
  const from=list.indexOf(row);
  const boxes=list.map(el=>el.getBoundingClientRect());
  Object.assign(hold,{list,boxes,from,to:from,scroll:locationPanel.scrollTop,
   top:$('#panel header').getBoundingClientRect().bottom});
  row.classList.add('lifting');
  container.classList.add('sorting');
  hold.frame=requestAnimationFrame(positionHeldRow);
 },340);
}
function positionHeldRow(now=performance.now()){
 const d=drag;
 if(!d?.list)return;
 const edge=d.y<d.top+40?d.y-d.top-40:Math.max(0,d.y-innerHeight+54);
 const dt=Math.max(0,Math.min(32,now-(d.lastFrame??now)));
 d.lastFrame=now;
 if(edge)locationPanel.scrollTop+=Math.max(-10,Math.min(10,edge*.22))*dt*.06;
 const box=d.boxes[d.from],last=d.boxes[d.boxes.length-1];
 const dy=Math.max(d.boxes[0].top-box.top,Math.min(last.bottom-box.bottom,
  d.y-d.start+locationPanel.scrollTop-d.scroll));
 d.row.style.transform='translateY('+dy+'px)';
 const top=box.top+dy,bottom=box.bottom+dy;
 let to=d.from;
 for(let i=0;i<d.boxes.length;i++){
  const r=d.boxes[i],mid=r.top+r.height/2;
  if(i<d.from&&top<mid){to=i;break}
  if(i>d.from&&bottom>mid)to=i;
 }
 if(to!==d.to){
  d.to=to;
  d.list.forEach((el,i)=>{
   if(i===d.from)return;
   const shift=i>=to&&i<d.from?box.height:i<=to&&i>d.from?-box.height:0;
   el.style.transform='translateY('+shift+'px)';
  });
 }
 d.frame=requestAnimationFrame(positionHeldRow);
}
function finishHold(commit){
 if(commit&&drag?.list){cancelAnimationFrame(drag.frame);positionHeldRow()}
 const d=drag;
 if(!d)return;
 drag=null;
 clearTimeout(d.timer);
 if(!d.list)return;
 cancelAnimationFrame(d.frame);
 d.container.classList.remove('sorting');
 d.row.classList.remove('lifting');
 d.list.forEach(el=>el.style.removeProperty('transform'));
 if(commit&&d.to!==d.from){
  saved.splice(d.to,0,saved.splice(d.from,1)[0]);
  store.saved=JSON.stringify(saved);
  rows(savedList,saved,true);
 }
 return true;
}
function moveHold(x,y){
 if(!drag)return;
 if(!drag.list&&Math.hypot(x-drag.x,y-drag.start)>9)return finishHold(false);
 drag.y=y;
}
{
const container=savedList;
container.addEventListener('touchstart',e=>{
 if(e.touches.length!==1){finishHold(false);return}
 const t=e.touches[0];
 beginHold(e.target,t.clientX,t.clientY);
},{passive:true});
container.addEventListener('touchmove',e=>{
 if(drag?.list&&e.cancelable)e.preventDefault();
 const t=e.touches[0];
 moveHold(t.clientX,t.clientY);
},{passive:false});
container.addEventListener('touchend',e=>{
 if(finishHold(true)&&e.cancelable)e.preventDefault();
},{passive:false});
container.addEventListener('touchcancel',()=>finishHold(false));
container.addEventListener('mousedown',e=>{
 if(e.button===0)beginHold(e.target,e.clientX,e.clientY);
});
}
window.addEventListener('mousemove',e=>moveHold(e.clientX,e.clientY));
window.addEventListener('mouseup',()=>{
 if(!finishHold(true))return;
 const suppress=e=>{e.preventDefault();e.stopImmediatePropagation()};
 window.addEventListener('click',suppress,true);
 setTimeout(()=>window.removeEventListener('click',suppress,true),0);
});
window.addEventListener('blur',()=>finishHold(false));
window.addEventListener('resize',()=>finishHold(false));
function rows(container,items,removable){
 if(removable)finishHold(false);
 container.innerHTML=removable&&items.length?'<h2>'+tr('Saved locations')+'</h2>':'';
 if(removable&&items.length>1){
  const hint=document.createElement('p');
  hint.textContent=tr('Hold and drag to reorder. Tap the handle for arrows.');
  container.append(hint);
 }
 for(const p of items){
 const row=document.createElement('div'),b=document.createElement('button'),sub=document.createElement('small');
 row.className='location';b.textContent=displayName(p);sub.textContent=p.device?(p.alias?tr('My Location'):''):[p.admin1,p.country].filter(Boolean).join(', ');
 if(!removable){
  const municipality=p.admin4||p.admin3||p.admin2;
  const region=[...new Set([municipality,p.admin1,p.country].filter(v=>v&&v!==p.name))];
  sub.textContent=region.join(' · ');
  if(region.length)b.append(sub);
  const coords=document.createElement('small');
  coords.className='coordinates';
  coords.textContent=[p.latitude,p.longitude].map((v,i)=>Math.abs(v).toFixed(4)+'° '+(i?(v<0?'W':'E'):(v<0?'S':'N'))).join('   ');
  b.append(coords);
 }else if(sub.textContent&&sub.textContent!==b.textContent)b.append(sub);
 if(key(p)===key(place))b.className='selected';
 b.classList.add('placeName');
 b.onclick=()=>{if($('#renameForm'))rows($('#saved'),saved,true);closePanel();scrollTo(0,0);load(p,true)};row.append(b);
 if(!removable){
  const pick=document.createElement('button');
  pick.className='mapResult';
  pick.setAttribute('aria-label',tr('Choose on Map')+' · '+displayName(p));
  pick.innerHTML=$('#pickMap svg').outerHTML;
  pick.onclick=()=>window.openWeatherMap(p);
  row.append(pick);
 }
 if(removable){
 if(items.length>1){
  const at=items.indexOf(p);
  addReorderControls(row,displayName(p),at,items.length,to=>{
    [saved[at],saved[to]]=[saved[to],saved[at]];
    store.saved=JSON.stringify(saved);
    rows(container,saved,true);
    const moved=container.querySelectorAll('.location')[to];
    moved.querySelector('.grip').click();
    moved.querySelector('.grip').focus({preventScroll:true});
    moved.scrollIntoView({block:'nearest'});
    transition(moved,[{backgroundColor:'#F9B42035'},{backgroundColor:'transparent'}],360);
  });
 }
 {
  const edit=document.createElement('button');edit.className='rename';
  edit.innerHTML=icon('edit',16);edit.setAttribute('aria-label',tr('Rename location'));
  edit.onclick=()=>editLocation(row,p);row.append(edit);
 }
 const del=document.createElement('button');del.innerHTML=icon('remove',15);del.setAttribute('aria-label',tr('Forget ')+displayName(p));
 del.onclick=()=>{saved=saved.filter(v=>key(v)!==key(p));store.saved=JSON.stringify(saved);store.removeItem('cache'+key(p));rows(container,saved,true)};row.append(del)}
 container.append(row);
 }
}
function editLocation(row,p){
 const editor=document.createElement('form');
 editor.id='renameForm';
 editor.innerHTML=`<label for="alias">${tr('Rename location')}</label>
 <input id="alias" maxlength="32" autocomplete="off" enterkeyhint="done">
 <small>${tr('Leave blank to restore the default name.')}</small>
 <div><button type="button">${tr('Cancel')}</button><button type="submit">${tr('Save')}</button></div>`;
 row.replaceWith(editor);enter(editor);
 const input=editor.querySelector('input');
 input.placeholder=p.device?tr('My Location'):p.name;input.value=p.alias||'';
 const finish=()=>rows($('#saved'),saved,true);
 editor.querySelector('button').onclick=finish;
 editor.onsubmit=e=>{
  e.preventDefault();
  p.alias=input.value.trim();
  store.saved=JSON.stringify(saved);
  if(key(place)===key(p)){
   place.alias=p.alias;store.place=JSON.stringify(place);heading();

   syncWidget();
  }
  finish();
 };
 input.focus();input.select();input.scrollIntoView({block:'nearest'});
}
let timer;
async function search(){
 const term=$('#query').value.trim(),box=$('#results'),id=++searchId;
 box.textContent='';dismissNotice('search');
 if(term.length<2){if(term)feedback('search',tr('Enter at least two characters.'),'info');return}
 feedback('search',tr('Searching…'),'busy');
 try{
 const r=await fetch('search?name='+encodeURIComponent(term)+'&count=8&language='+lang);
 const items=(await r.json()).results||[];
 if(id!==searchId)return;
 dismissNotice('search');rows(box,items,false);
 if(!items.length)feedback('search',tr('No matches. Try another spelling.'),'info');
 }catch(e){if(id===searchId)feedback('search',tr('Search unavailable. Try again.'),'error')}
}
const motionAllowed=()=>store.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function transition(el,frames,duration=150){
 if(!motionAllowed()||!el?.animate)return null;
 return el.animate(frames,{duration,easing:'cubic-bezier(.22,.75,.22,1)'});
}
function enter(el){
 return transition(el,[{transform:'translateY(6px)'},{transform:'translateY(0)'}],145);
}
function collapseSettings(){
 $('#forecaSetup').hidden=true;$('#apiKey').value='';
 for(const details of document.querySelectorAll('#settingsList details')){
  if(details.slide){
   details.slide.onfinish=null;
   details.slide.cancel();
   details.slide=null;
  }
  details.closing=false;
  details.open=false;
 }
 cancelHomeDrag();
}
function openPanel(page){
 const settings=page==='Settings',sharing=page==='Share Forecast',appearance=page==='Appearance';
 $('#appearanceBody').hidden=!appearance;
 $('#shareBody').hidden=!sharing;
 $('#verticalThumb').classList.remove('active');
 const panel=$('#panel');
 $('#options').hidden=!settings;$('#locationsBody').hidden=page!=='Locations';
 panel.dataset.page=page;
 $('#panel strong').textContent=tr(page);
 panelLabels();
 if(settings){collapseSettings();refreshControls();window.prepareWidgetEditor?.()}
 else if(appearance){sourceControls();appearanceControls();mainControls()}
 else if(!sharing){
  $('#query').value='';$('#results').textContent='';
  rows($('#saved'),saved,true);
 }
 document.body.style.overflow='hidden';
 panel.classList.toggle('sharing',sharing);
 panel.hidden=false;panel.scrollTop=0;
 if(sharing)$('#shareList').scrollTop=0;
 $('#panel header').classList.remove('scrolled');
 transition(panel,[{opacity:0},{opacity:1}],110);
 enter($('#panel section'));
}
function closePanel(){
 if($('#mapPicker').open){$('#mapPicker').close();return true}
 if($('#cardViewer').open){$('#zoomClose').click();return true}
 if(finishHold(false))return true;
 if(!$('#editor').hidden){window.closeWidgetEditor();return true}
 if(!$('#releasePrompt').hidden){$('#releasePrompt button').click();return true}
 if(rateTrigger){dismissRates();return true}
 const panel=$('#panel');
 if(panel.hidden)return false;
 if(panel.classList.contains('closing'))return true;
 if($('#renameForm')){rows($('#saved'),saved,true);return true}
 if($('#locate').disabled&&window.Solis)Solis.cancel();
 $('#locate').disabled=false;
 dismissNotice('gps');dismissNotice('search');
 clearTimeout(timer);searchId++;$('#query').blur();
 $('#verticalThumb').classList.remove('active');
 const finish=()=>{
  panel.hidden=true;panel.classList.remove('closing');
  collapseSettings();
  document.body.style.overflow='';setTimeout(refreshIfDue,0);
 };
 const exit=transition(panel,[{opacity:getComputedStyle(panel).opacity},{opacity:0}],110);
 if(exit){
  panel.classList.add('closing');
  transition($('#panel section'),[{transform:getComputedStyle($('#panel section')).transform},{transform:'translateY(5px)'}],110);
  exit.onfinish=exit.oncancel=finish;
 }else finish();
 return true;
}
$('#query').oninput=()=>{clearTimeout(timer);searchId++;timer=setTimeout(search,350)};
$('#locationsBody form').onsubmit=e=>{e.preventDefault();clearTimeout(timer);search();$('#query').blur()};
$('#find').innerHTML=icon('search');
$('#appearance').innerHTML=icon('pen-to-square',19);
$('#appearance').onclick=()=>openPanel('Appearance');
$('#settings').innerHTML=icon('gear');
$('#settings').onclick=()=>openPanel('Settings');
$('#place').onclick=()=>openPanel('Locations');
$('#close').innerHTML=icon('close');
$('#close').onclick=closePanel;
function refreshCurrent(){
 if(!loading&&!pendingSource)return load(place,false,true);
}
function updateClockButtons(){
 $('#clock24').setAttribute('aria-pressed',!use12Hour);
 $('#clock12').setAttribute('aria-pressed',use12Hour);
}
function chooseClock(twelve){
 if(use12Hour===twelve)return;
 use12Hour=twelve;
 store.clock=twelve?'12':'24';
 updateClockButtons();
 $('#status').textContent=statusText();
 if(data)redrawInPlace();
}
$('#clock24').onclick=()=>chooseClock(false);
$('#clock12').onclick=()=>chooseClock(true);
updateClockButtons();
async function chooseUnit(fahrenheit){
 if(f===fahrenheit)return;
 f=fahrenheit;store.unit=f?'F':'C';heading();
 if(raw){data=await parse(raw);redrawInPlace()}
}
$('#celsius').onclick=()=>chooseUnit(false);
$('#fahrenheit').onclick=()=>chooseUnit(true);
document.onkeydown=e=>{if(e.key==='Escape')closePanel()};
const intervals=[15,30,60,120,180,360,0];
let appMinutes=intervals.includes(Number(store.appMinutes))?Number(store.appMinutes):15;
function refreshIfDue(){
 if(appMinutes&&!document.hidden&&!pendingSource&&$('#panel').hidden&&Date.now()-Math.max(lastAttempt,last||0)>=appMinutes*60000)load(place);
}
document.addEventListener('visibilitychange',refreshIfDue);
setInterval(refreshIfDue,30000);
let textSize=Number(store.textSize)||100;
function applyTextSize(n){
 textSize=Math.max(90,Math.min(130,Math.round(n/5)*5));
 store.textSize=textSize;
 document.documentElement.style.setProperty('--text',textSize/100);
 document.documentElement.classList.toggle('largeText',textSize>110);
 $('#accessCard small').textContent=tr('Text Size')+' · '+textSize+'%';
 $('#sizeNow').value=textSize+'%';
 $('#fontSize').value=textSize;
 $('#fontSize').setAttribute('aria-valuetext',textSize+'%');
 $('#smaller').disabled=textSize===90;
 $('#larger').disabled=textSize===130;
}
$('#fontSize').oninput=e=>applyTextSize(Number(e.target.value));
$('#larger').onclick=()=>applyTextSize(textSize+5);
$('#smaller').onclick=()=>applyTextSize(textSize-5);
$('#normalSize').onclick=()=>applyTextSize(100);
applyTextSize(textSize);
function previewCover(name,animate=false){
 const scene=$('#sampleSky');
 $('#homeSample').classList.toggle('citySample',name==='Skyline');
 scene.parentElement.classList.toggle('dynamicSample',name==='Dynamic');
 scene.style.backgroundImage=name==='Black'?'none':'url(cover-'+name+'.webp)';
 if(animate)transition(scene,[{opacity:.3},{opacity:1}],180);
}
function appearanceControls(){
 const cover=store.cover||'Dynamic';
 previewCover(cover);
 $('#coverTitle').textContent=tr('Home Cover');
 $('#weeklyLabel').textContent=tr('Show Weekly Dates');
 $('#weeklyDates').checked=store.weeklyDates==='on';
 $('#coverChoices').replaceChildren(...['Dynamic','Aurora','Skyline','Black'].map(name=>{
  const b=document.createElement('button');
  b.dataset.cover=name;
  b.innerHTML='<span class="coverScene" aria-hidden="true">'+
   (name==='Black'?'':'<img alt="" src="cover-'+name+'.webp">')+'</span>'+
   '<span class="coverName">'+tr(name)+'</span>';
  b.setAttribute('aria-pressed',name===cover);
  b.onclick=()=>{
   if(b.getAttribute('aria-pressed')==='true')return;
   store.cover=name;
   for(const el of b.parentNode.children)el.setAttribute('aria-pressed',el===b);
   previewCover(name,true);
   if(data)landscape(previewModel());
  };
  return b;
 }));
}
$('#weeklyDates').onchange=e=>{
 store.weeklyDates=e.target.checked?'on':'off';
 if(data)redrawInPlace();
};
function refreshControls(){
 window.backupLabels?.();
 $('#accessTitle').textContent=tr('Accessibility');
 $('#sizeLabel span').textContent=tr('Text Size');
 $('#normalSize').textContent=tr('Default Size')+' · 100%';
 $('#smaller').setAttribute('aria-label',tr('Decrease text size'));
 $('#larger').setAttribute('aria-label',tr('Increase text size'));
 applyTextSize(textSize);
 sourceControls();
 $('#autoTitle').textContent=tr('Refresh Intervals');
 $('#appTitle').textContent=tr('App');
 $('#widgetTitle').textContent=tr('Widget');
 $('#motionTitle').textContent=tr('Weather Animations');
 $('#motionHelp').textContent=tr('Motion also follows your device’s reduced motion setting.');
 $('#motion').checked=store.motion!=='off';
 $('#rateHelp').textContent=tr('The app checks while open. Android may delay widget updates to save battery. Refreshing the app also updates the widget.');
 dismissNotice('rate');
 showInterval($('#appRate'),appMinutes);
 showInterval($('#widgetRate'),window.Solis?.widgetMinutes?.()??60);
}
const rateMenu=$('#rateMenu');
for(const [id,symbol] of [['accessCard','gear'],['intervalCard','refresh'],['backupCard','clock-rotate-left']]){
 const details=$('#'+id+' details'),summary=details.querySelector('summary');
 summary.insertAdjacentHTML('afterbegin',icon(symbol,17));
 summary.insertAdjacentHTML('beforeend',icon('down',15));
 summary.addEventListener('click',event=>{
  event.preventDefault();
  const opening=!details.open||details.closing;
  for(const other of document.querySelectorAll('#settingsList details[open]')){
   if(other!==details&&!other.contains(details)&&!details.contains(other)&&!other.closing)animateFold(other,false);
  }
  animateFold(details,opening);
 });
}
function animateFold(details,opening){
 const body=details.querySelector('.foldBody');
 const height=details.open?body.getBoundingClientRect().height:0;
 if(details.slide){details.slide.onfinish=null;details.slide.cancel()}
 details.closing=!opening;
 details.open=true;
 if(!opening)dismissRates(false);
 const end=opening?body.scrollHeight:0;
 const finish=()=>{
  details.slide=null;details.closing=false;
  details.open=opening;
  if(!opening||$('#panel').hidden)return;
  const panel=$('#panel'),rect=details.getBoundingClientRect();
  const top=$('#panel header').getBoundingClientRect().bottom+12;
  const bottom=panel.clientHeight-16;
  if(rect.top<top||rect.bottom>bottom){
   panel.scrollBy({top:Math.min(rect.top-top,rect.bottom-bottom),behavior:motionAllowed()?'smooth':'auto'});
  }
 };
 details.slide=transition(body,[
  {height:height+'px',opacity:height?1:0,overflow:'hidden'},
  {height:end+'px',opacity:opening?1:0,overflow:'hidden'}
 ],opening?165:130);
 if(details.slide)details.slide.onfinish=finish;else finish();
}
let rateTrigger=null,rateScrollTop=0;
const intervalLabel=m=>m===0?tr('Manual'):m<60?m+' min':m/60+' h';
function showInterval(button,minutes){
 button.value=minutes;
 $('#intervalCard summary small').textContent=['app','widget'].map(id=>$('#'+id+'Title').textContent+' '+intervalLabel(Number($('#'+id+'Rate').value))).join(' · ');
 button.innerHTML=intervalLabel(minutes)+icon('down',12);
 button.setAttribute('aria-label',tr(button.id==='appRate'?'App':'Widget')+' · '+intervalLabel(minutes));
}
function dismissRates(restore=true){
 if(!rateTrigger)return;
 rateTrigger.setAttribute('aria-expanded','false');
 rateMenu.hidden=true;
 if(restore)rateTrigger.focus({preventScroll:true});
 rateTrigger=null;
}
function saveInterval(minutes){
 const button=rateTrigger;
 dismissRates();
 dismissNotice('rate');
 if(button.id==='appRate'){
  appMinutes=minutes;
  store.appMinutes=minutes;
 }else if(!window.Solis?.setWidgetMinutes?.(minutes)){
  feedback('rate',tr('Could not save this interval. Try again.'),'error');
  return;
 }
 showInterval(button,minutes);
}
function openRates(button){
 if(rateTrigger===button)return dismissRates();
 dismissRates(false);
 rateTrigger=button;
 rateScrollTop=$('#panel').scrollTop;
 button.setAttribute('aria-expanded','true');
 const provider=button.id==='sourcePicker';
 const values=provider?Object.keys(sources):intervals;
 const current=provider?source:Number(button.value);
 rateMenu.classList.toggle('providers',provider);
 rateMenu.setAttribute('aria-labelledby',provider?'sourceTitle':button.id==='appRate'?'appTitle':'widgetTitle');
 rateMenu.replaceChildren(...values.map(value=>{
  const item=document.createElement('button');
  item.setAttribute('role','menuitemradio');
  item.setAttribute('aria-checked',value===current);
  item.tabIndex=-1;
  item.textContent=provider?sourceName(value):intervalLabel(value);
  if(provider){
   item.dataset.source=value;
   item.onclick=()=>{dismissRates();selectSource(value)};
  }else item.onclick=()=>saveInterval(value);
  return item;
 }));
 const rect=button.getBoundingClientRect();
 const above=rect.top>innerHeight-rect.bottom;
 const space=above?rect.top:innerHeight-rect.bottom;
 Object.assign(rateMenu.style,{
  right:Math.max(8,innerWidth-rect.right)+'px',
  maxHeight:(space-16)+'px',
  top:above?'auto':rect.bottom+6+'px',
  bottom:above?innerHeight-rect.top+6+'px':'auto',
  transformOrigin:above?'bottom right':'top right'
 });
 rateMenu.hidden=false;
 const selected=rateMenu.querySelector('[aria-checked=true]');
 selected.focus({preventScroll:true});
 rateMenu.scrollTop=selected.offsetTop-(rateMenu.clientHeight-selected.offsetHeight)/2;
 transition(rateMenu,[{opacity:0,transform:'scale(.975)'},{opacity:1,transform:'none'}],130);
}
for(const button of document.querySelectorAll('.rateButton')){
 button.onclick=()=>openRates(button);
 button.onkeydown=e=>{
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openRates(button)}
 };
}
rateMenu.onkeydown=e=>{
 const items=[...rateMenu.children],i=items.indexOf(e.target);
 if(e.key==='Tab'){dismissRates();return}
 const next={ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
 if(next!==undefined){e.preventDefault();items[next].focus()}
};
document.addEventListener('pointerdown',e=>{
 if(rateTrigger&&!rateMenu.contains(e.target)&&!rateTrigger.parentElement.contains(e.target))dismissRates(false);
});
$('#panel').addEventListener('scroll',e=>{
 if(e.currentTarget.scrollTop!==rateScrollTop)dismissRates(false);
 $('#panel header').classList.toggle('scrolled',e.currentTarget.scrollTop>2);
},{passive:true});
window.addEventListener('resize',()=>dismissRates());
function applyMotionPreference(){
 document.documentElement.classList.toggle('still',store.motion==='off');
}
applyMotionPreference();
$('#motion').onchange=e=>{store.motion=e.target.checked?'on':'off';applyMotionPreference();refreshSky()};
$('#options').addEventListener('change',e=>{
 if(e.target.matches('select'))transition(e.target,[{backgroundColor:'#F9B42040'},{backgroundColor:'#101010'}],350);
});
async function startForecast(){
 try{
  const entry=cachedForecast(place);
  if(entry){
   const id=++seq,model=await parse(entry.raw);
   if(id!==seq)return;
   last=entry.last;raw=entry.raw;data=model;
   statusMessage(()=>'');
   draw();
   if(appMinutes&&Date.now()-last>=appMinutes*60000)load(place);
   return;
  }
 }catch(e){ /* Ignore invalid cached data. */ }
 return load(place);
}
let restoring=false;
function redrawInPlace(){
 const y=window.scrollY;
 const expanded=Array.from(document.querySelectorAll('.row'),b=>b.getAttribute('aria-expanded')==='true');
 const offsets=Array.from(document.querySelectorAll('.scroll'),el=>el.scrollLeft);
 restoring=true;
 try{
  draw();
  document.querySelectorAll('.row').forEach((b,i)=>{if(expanded[i])b.click()});
  document.querySelectorAll('.scroll').forEach((el,i)=>el.scrollLeft=offsets[i]||0);
  if(window.scrollY!==y)window.scrollTo(0,y);
 }finally{restoring=false}
}
function switchLanguage(next){
 lang=next;store.lang=lang;
 panelLabels();refreshControls();
 localize();heading();
 if(data)redrawInPlace();
}
let switching=false;
$('#english').onclick=()=>chooseLanguage('en');
$('#finnish').onclick=()=>chooseLanguage('fi');
function chooseLanguage(next){
 if(lang!==next)fadePreference(()=>switchLanguage(next));
}
function changeFont(next){
 if(store.font!==next)fadePreference(()=>chooseFont(next));
}
async function fadePreference(apply){
 if(switching)return;
 const panel=$('#panel section');
 if(!motionAllowed()||!panel.animate){apply();return}
 switching=true;
 try{
  const fade=panel.animate([{opacity:1},{opacity:.2}],{duration:65,easing:'ease-in',fill:'forwards'});
  try{await fade.finished}catch(e){}
  fade.cancel();
  apply();
  const reveal=panel.animate([{opacity:.2},{opacity:1}],{duration:115,easing:'ease-out'});
  try{await reveal.finished}catch(e){}
 }finally{switching=false}
}
function chooseFont(value){
 store.font=value;
 document.documentElement.classList.toggle('comfort',value==='comfort');
 document.documentElement.classList.toggle('quicksand',value==='quicksand');
 for(const id of ['systemfont','comfort','quicksand']){
  $('#'+id).setAttribute('aria-pressed',id===value);
 }
 window.Solis?.widgetQuicksand?.(value==='quicksand');
}
function labelWidgetButton(){
 $('#editWidget').innerHTML=icon('edit',17)+tr('Widget Editor')+icon('down',15);
}
function panelLabels(){
 $('#clockLabel').textContent=tr('Time Format');
 $('#fontlabel').textContent=tr('Font');
 $('#unitlabel').textContent=tr('Units');
 $('#celsius').textContent=tr('Metric')+' · °C';
 $('#fahrenheit').textContent=tr('Imperial')+' · °F';
 window.updateLabels?.();
 labelWidgetButton();
 $('#systemfont').textContent=tr('Device');
 $('#pickMap span').textContent=tr('Choose on Map');
 $('#locate').innerHTML=icon('pin')+tr('Use my location');
 $('#locinfo').textContent=tr('Saves your approximate location once. No background tracking.');
}
$('#systemfont').onclick=()=>changeFont('systemfont');
$('#comfort').onclick=()=>changeFont('comfort');
$('#quicksand').onclick=()=>changeFont('quicksand');
$('#locate').onclick=()=>{
 $('#locate').disabled=true;
 feedback('gps',tr('Finding your location…'),'busy');
 if(window.Solis)Solis.locate();else locationResult('unavailable');
};
function locationResult(lat,lon){
 if($('#panel').hidden||!$('#locate').disabled)return;
 $('#locate').disabled=false;
 if(!Number.isFinite(lat)||!Number.isFinite(lon)){
  feedback('gps',tr(lat==='denied'?'Location permission denied. Allow it in Android settings or search for a city.':'Location unavailable. Turn on location services or search for a city.'),'error');
  return;
 }
 const next={device:true,latitude:lat,longitude:lon};
 if($('#renameForm'))rows($('#saved'),saved,true);
 closePanel();scrollTo(0,0);
 load(next,true);
}
// Earlier builds wrote the old default at every launch.
if(!store.fontDefault230){store.fontDefault230='1';store.font='comfort'}
chooseFont(['systemfont','quicksand'].includes(store.font)?store.font:'comfort');
localize();heading();
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function boot(){
 const fonts=store.font!=='systemfont'?
  Promise.all([400,700].map(w=>document.fonts.load(w+' 16px '+(store.font==='quicksand'?'Quicksand':'Comfortaa')))).catch(()=>{}):document.fonts.ready;
 const ready=Promise.race([fonts,delay(800)]);
 const weather=startForecast();
 if(motionAllowed())await Promise.all([ready,delay(180),Promise.race([weather,delay(850)])]);
 document.body.classList.remove('booting');
 transition($('main'),[{opacity:0},{opacity:1}],200);
 if(sessionStorage.getItem('backupRestored')){
  sessionStorage.removeItem('backupRestored');
  feedback('backup',lang==='fi'?'Varmuuskopio palautettu.':'Backup restored.');
 }
}
boot().catch(()=>document.body.classList.remove('booting'));

// Keep native touch scrolling. Only paint the indicator while scrolling.
document.addEventListener('scroll',event=>{
 if(event.target.id==='editorList')return;
 const area=event.target===document?document.scrollingElement:event.target;
 const horizontal=area.classList.contains('scroll');
 if(horizontal)fitHourly(area);
 if(!horizontal&&(area!==$('#panel')||$('#locationsBody').hidden))return;
 const thumb=horizontal?area.nextElementSibling:$('#verticalThumb');
 const visible=horizontal?area.clientWidth:area.clientHeight;
 const total=horizontal?area.scrollWidth:area.scrollHeight;
 if(!thumb||total<=visible)return;
 const inset=horizontal?18:6,track=visible-inset*2;
 const length=Math.min(track,Math.max(28,track*visible/total));
 const fraction=(horizontal?area.scrollLeft:area.scrollTop)/(total-visible);
 const offset=inset+(track-length)*Math.min(1,Math.max(0,fraction));
 thumb.style[horizontal?'width':'height']=length+'px';
 thumb.style.transform='translate'+(horizontal?'X':'Y')+'('+offset+'px)';
 thumb.classList.add('active');
 clearTimeout(thumb.fadeTimer);
 thumb.fadeTimer=setTimeout(()=>thumb.classList.remove('active'),850);
},{capture:true,passive:true});

document.addEventListener('contextmenu',e=>{if(!e.target.matches('input[type=password]'))e.preventDefault()});
document.addEventListener('selectstart',e=>{if(!e.target.matches('input[type=password]'))e.preventDefault()});
const topBar=$('main>header');
function updateGlass(){
 topBar.classList.toggle('scrolled',window.scrollY>2);
}
window.addEventListener('scroll',updateGlass,{passive:true});
window.addEventListener('pageshow',updateGlass);
updateGlass();

// Horizontal chart gestures belong to the chart, even at its edges.
let swipe;
const surface=$('main');
surface.addEventListener('touchstart',event=>{
 swipe=null;
 if(saved.length<2||event.touches.length!==1||event.target.closest('.scroll,header,a,input')||!$('#panel').hidden)return;
 const t=event.touches[0];
 if(t.clientX<22||t.clientX>innerWidth-22)return;
 swipe={x:t.clientX,y:t.clientY,scroll:scrollY};
},{passive:true});
surface.addEventListener('touchcancel',()=>swipe=null);
surface.addEventListener('touchend',event=>{
 const start=swipe;swipe=null;
 if(!start||event.touches.length||pendingSource||Math.abs(scrollY-start.scroll)>12)return;
 const t=event.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
 if(Math.abs(dx)<55||Math.abs(dx)<1.7*Math.abs(dy))return;
 const i=saved.findIndex(p=>key(p)===key(place));
 const next=i<0?(dx<0?0:saved.length-1):(i+(dx<0?1:-1)+saved.length)%saved.length;
 if(event.cancelable)event.preventDefault();
 scrollTo(0,0);
 load(saved[next],true);
},{passive:false});

// Lock only deliberate downward motion at the top. Horizontal gestures stay native.
(()=>{
 const pill=$('#pullRefresh'),label=pill.querySelector('span'),ring=pill.querySelector('circle');
 const threshold=88;
 let gesture=null,busy=false;
 const atTop=()=>scrollY<=0&&$('#panel').hidden&&$('#releasePrompt').hidden&&!document.hidden;
 const readings=[$('#status'),$('#forecast'),$('main > footer')];
 let frame=0,lastFrame=0,target=0,distance=0;
 function phase(next){
  if(pill.dataset.phase===next)return;
  const previous=pill.dataset.phase;
  pill.dataset.phase=next;
  label.textContent=tr(next==='busy'?'Refreshing…':next==='ready'?'Release to refresh':'Pull to refresh');
  if(previous)transition(label,[{opacity:.45},{opacity:1}],130);
 }
 function position(offset){
  for(const el of readings)el.style.transform=offset?'translateY('+offset+'px)':'';
 }
 function paint(progress){
  pill.style.setProperty('--progress',progress);
  ring.style.strokeDashoffset=100*(1-progress);
 }
 function follow(now){
  // Time-based smoothing gives 60 Hz and 120 Hz displays the same response.
  const dt=Math.max(1,now-lastFrame);
  lastFrame=now;
  distance+=(target-distance)*(1-Math.exp(-dt/24));
  if(Math.abs(target-distance)<.1)distance=target;
  const progress=Math.min(1,distance/threshold);
  // Match the slopes on both sides of the release point, then resist overpull.
  const extra=Math.max(0,distance-threshold);
  position(54*progress+18*(1-Math.exp(-extra*3/threshold)));
  paint(progress);
  frame=distance===target?0:requestAnimationFrame(follow);
 }
 function stopTracking(){
  cancelAnimationFrame(frame);
  frame=0;
  gesture=null;
  surface.classList.remove('pulling');
 }
 function clear(){
  stopTracking();
  surface.classList.remove('pullVisible');
  position(0);
  pill.dataset.phase='';
 }
 surface.addEventListener('touchstart',e=>{
  if(gesture)clear();
  if(e.touches.length!==1||busy||loading||pendingSource||!atTop()||
     e.target.closest('header,a,input,.returnNow')||!$('#opening').hidden)return;
  const t=e.touches[0];
  gesture={x:t.clientX,y:t.clientY,locked:false,ready:false};
 },{passive:true});
 surface.addEventListener('touchmove',e=>{
  if(!gesture)return;
  if(!atTop()||loading||e.touches.length!==1||!e.cancelable)return clear();
  const t=e.touches[0],dy=t.clientY-gesture.y,dx=Math.abs(t.clientX-gesture.x);
  if(!gesture.locked){
   if(Math.max(dx,Math.abs(dy))<5)return;
   if(dy<=1.35*dx){gesture=null;return}
   gesture.locked=true;
   swipe=null;
   gesture.motion=motionAllowed();
   distance=0;
   lastFrame=performance.now();
   label.dataset.longest=tr('Release to refresh');
   paint(gesture.motion?0:1);
   surface.classList.add('pulling','pullVisible');
  }
  e.preventDefault();
  target=Math.max(0,dy);
  gesture.ready=dy>=threshold;
  phase(gesture.ready?'ready':'pull');
  if(!gesture.motion){
   position(54);
   ring.style.strokeDashoffset=100*(1-Math.min(1,target/threshold));
  }else if(!frame)frame=requestAnimationFrame(follow);
 },{passive:false});
 surface.addEventListener('touchend',async e=>{
  if(!gesture?.locked){gesture=null;return}
  if(e.cancelable)e.preventDefault();
  if(!gesture.ready||e.touches.length||loading||!atTop())return clear();
  stopTracking();
  busy=true;
  phase('busy');
  position(54);
  paint(1);
  try{await refreshCurrent()}finally{busy=false;clear()}
 },{passive:false});
 surface.addEventListener('touchcancel',()=>{if(gesture)clear()});
 function interrupt(){
  if((gesture||busy)&&!atTop())clear();
 }
 window.addEventListener('scroll',interrupt,{passive:true});
 document.addEventListener('visibilitychange',interrupt);
 const observer=new MutationObserver(interrupt);
 for(const el of [$('#panel'),$('#releasePrompt')])observer.observe(el,{attributes:true,attributeFilter:['hidden']});
})();

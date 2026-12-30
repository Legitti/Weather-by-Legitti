'use strict';
(()=>{
 const cardFont=()=>store.font==='quicksand'?'Quicksand':'Comfortaa';
 const preview=$('#cardPreview'),send=$('#sendCard'),message=$('#shareAction p');
 const gold='#F9B420',muted='#c4c4ca',white='#fafafa';
 const save=$('#saveCard'),saveText=$('#saveCard span');
 let session,revision=0,saving=false;
 function saveLabel(){
  save.disabled=send.disabled||saving;
  saveText.textContent=tr('Save Image');
 }
 window.cardSaved=status=>{
  saving=false;
  saveLabel();
  dismissNotice('image');
  if(status==='cancel')return;
  if(status==='error'){
   feedback('image',tr('Could not save the image. Check available storage and try again.'),'error');
   return;
  }
  feedback('image',tr('Saved'));
 };
 save.onclick=()=>{
  if(save.disabled||send.disabled||saving)return;
  message.textContent='';
  saving=true;saveLabel();feedback('image',tr('Saving…'),'busy');
  try{
   if(!window.Solis?.saveCard(preview.src.split(',')[1]))window.cardSaved('error');
  }catch{window.cardSaved('error')}
 };
 const artwork=new Map();
 // Reuse the bundled weather symbols and gradients without loading remote images.
 function weatherIcon(condition){
  const key=JSON.stringify([lang,condition]);
  if(!artwork.has(key)){
   const svg=sky(condition,384).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
    .replace('<g ',document.querySelector('#sun').parentNode.outerHTML+'<g ');
   const image=new Image();
   const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
   artwork.set(key,new Promise((resolve,reject)=>{
    image.onload=()=>resolve(image);
    image.onerror=()=>{artwork.delete(key);reject(Error('Weather symbol'))};
    image.src=url;
   }).finally(()=>URL.revokeObjectURL(url)));
  }
  return artwork.get(key);
 }
 const styles=['Dynamic','Skyline','Black','Eclipse'];
 function paintCard(ctx,s,main,height,thumbnail=false){
  // The same renderer supplies thumbnails, the full preview and the exported PNG.
  ctx.beginPath();
  const radius=s.style==='Black'?12:22;
  if(ctx.roundRect)ctx.roundRect(.5,.5,359,height-1,radius);else ctx.rect(.5,.5,359,height-1);
  ctx.clip();
  ctx.fillStyle=s.style==='Dynamic'?'#050506':'#000';
  ctx.fillRect(0,0,360,height);
  if(s.style==='Dynamic'){
   if(main)ctx.drawImage(s.scene,0,0,360,270);
   const haze=ctx.createLinearGradient(0,0,0,main?248:135);
   haze.addColorStop(0,'#00000099');haze.addColorStop(.52,'#00000033');haze.addColorStop(1,'#050506');
   ctx.fillStyle=haze;ctx.fillRect(0,0,360,main?270:135);
   const glow=ctx.createRadialGradient(284,116,2,284,116,155);
   glow.addColorStop(0,'#F9B42025');glow.addColorStop(1,'#F9B42000');
   ctx.fillStyle=glow;ctx.fillRect(0,0,360,275);
   ctx.strokeStyle='#F9B42099';ctx.lineWidth=1.7;ctx.stroke();
   return;
  }
  if(s.style==='Black'){
   ctx.fillStyle=gold;ctx.fillRect(0,17,4,43);
   return;
  }
  ctx.save();
  if(s.style==='Eclipse'){
   // An off-center limb behind the forecast, with a dark foreground for the readings.
   const cx=352,cy=main?268:177,r=main?181:106;
   const corona=ctx.createRadialGradient(cx,cy,r-1,cx,cy,r+94);
   for(const [at,color] of [[0,'#ffe5ab'],[.022,'#f9b420b0'],[.13,'#ed890958'],[.47,'#d5801222'],[1,'#f9b42000']])
    corona.addColorStop(at,color);
   ctx.fillStyle=corona;
   ctx.fillRect(0,0,360,height);
   ctx.fillStyle='#ffedcd99';
   for(let i=1;i<72;i++){
    const x=i*137%360,y=(i*i*17%149)+8;
    if(Math.hypot(x-cx,y-cy)<r+6||x<170)continue;
    ctx.beginPath();ctx.arc(x,y,.23+i%4*.13,0,Math.PI*2);ctx.fill();
   }
   ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);
   ctx.fillStyle='#040303';ctx.fill();
   ctx.lineWidth=1.15;ctx.strokeStyle='#ffdc8a';ctx.stroke();
   const fade=ctx.createLinearGradient(0,0,0,main?214:130);
   fade.addColorStop(0,'#0009');fade.addColorStop(.38,'#0000');
   fade.addColorStop(.66,'#0000');fade.addColorStop(1,'#000');
   ctx.fillStyle=fade;ctx.fillRect(0,0,360,height);
  }else{
   drawTampere(ctx,s.model,thumbnail?183:main?245:179);
  }
  ctx.restore();
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(.5,.5,359,height-1,radius);else ctx.rect(.5,.5,359,height-1);
  ctx.strokeStyle='#F9B42088';ctx.lineWidth=1.5;ctx.stroke();
 }
 function styleChoices(){
  $('#styleTitle').textContent=tr('Card Background');
  $('#cardStyles').replaceChildren(...styles.map(style=>{
   const button=chip(tr(style),style===session.style,()=>{
    session.style=style;
    for(const b of $('#cardStyles').children)b.setAttribute('aria-pressed',b===button);
   });
   const sample=document.createElement('canvas');
   sample.width=360;sample.height=218;sample.setAttribute('aria-hidden','true');
   const ctx=sample.getContext('2d');
   paintCard(ctx,{style,scene:session.scene,model:session.model},true,218,true);
   ctx.fillStyle='#fff';ctx.font='700 75px sans-serif';ctx.fillText(deg(session.model.temp),30,style==='Skyline'?88:136,157);
   ctx.fillStyle=gold;ctx.fillRect(33,style==='Skyline'?104:161,80,7);
   button.prepend(sample);
   return button;
  }));
 }
 const measure=document.createElement('canvas').getContext('2d');
 function detailRows(s,fields){
  const icons=$('#includeIcons').checked;
  const items=fields.map(([label,value,id])=>{
   const symbols=[];
   function add(key,size,left=0){
    const symbol=$('#fa-'+key),box=symbol.viewBox.baseVal;
    const scale=size/Math.max(box.width,box.height);
    symbols.push({symbol,box,scale,left});
    return left+box.width*scale+5;
   }
   let offset=0;
   if(icons){
    if(id==='rise'||id==='set'){
     add('sun',13);
     offset=add(id==='rise'?'high':'low',10,14);
    }else{
     const key=id==='high'||id==='low'?id:id==='rain'?
      precipitation(s.model===s.data?s.data.hours[s.data.start]:s.model).symbol:mainFields[id][1];
     offset=add(key,14);
    }
   }
   measure.font='500 10px '+cardFont()+', sans-serif';
   const title=measure.measureText(label).width;
   measure.font='700 13px '+cardFont()+', sans-serif';
   const min=Math.ceil(Math.max(title,offset+measure.measureText(value).width))+10;
   return {label,value,symbols,offset,min};
  });
  // Choose the fewest rows, then balance their counts without changing field order.
  const best=[{cost:0,rows:[]}];
  for(let end=1;end<=items.length;end++){
   let total=0;
   for(let n=1;n<=Math.min(4,end);n++){
    total+=items[end-n].min;
    if(total>318&&n>1)break;
    const prior=best[end-n],cost=prior.cost+100+n*n;
    if(best[end]&&best[end].cost<cost)continue;
    const row=items.slice(end-n,end);
    // Keep equal columns where possible and give wider values extra room.
    let remaining=318;
    const widest=[...row].sort((a,b)=>b.min-a.min);
    const widths=new Map();
    widest.forEach((item,i)=>{
     const width=Math.min(remaining,Math.max(item.min,remaining/(n-i)));
     widths.set(item,width);
     remaining-=width;
    });
    best[end]={cost,rows:[...prior.rows,row.map(item=>({...item,width:widths.get(item)}))]};
   }
  }
  return best[items.length].rows;
 }
 // The first layout and the PNG must agree before fonts and icons finish loading.
 function cardLayout(s,hours,days,main){
  const {model}=s;
  const fields=[];
  for(const field of s.fields){
   const id=field[2];
   if(!s.selected.has(id))continue;
   if(id==='range'){
    fields.push([tr('High'),deg(model.days[0].max),'high'],[tr('Low'),deg(model.days[0].min),'low']);
   }else fields.push(field);
  }
  const rows=main?detailRows(s,fields):[];
  const hero=main?(fields.length?149:151)+rows.length*36:0;
  const strip=hours.length?42+Math.ceil(hours.length/6)*93:0;
  const week=days.length?44+days.length*43:0;
  const panorama=s.style==='Skyline'?(main?75:146):0;
  const emptyHeader=!$('#includeDayName').checked&&!$('#includeName').checked&&!$('#includeDate').checked&&
   !($('#includeLocalTime').checked&&s.local)&&s.start===s.data.start&&
   !(!main&&$('#includeUnit').checked&&!$('#includeSource').checked);
  const trim=emptyHeader&&!panorama?44:0;
  const height=72+panorama+hero+strip+week+44-trim;
  return {rows,hero,strip,week,height,panorama,trim};
 }
 function picture(s,hours,days,main,name,showSource,showIcon){
  const {model}=s;
  const showWeeklyDates=$('#includeWeeklyDates').checked;
  const showDate=$('#includeDate').checked,showTime=$('#includeTime').checked;
  const {rows,hero,strip,week,height,panorama}=s.layout;
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=height*3;
  const ctx=canvas.getContext('2d');
  ctx.scale(3,3);
  function text(value,x,y,size,color=white,align='left',width=310,weight=500){
   ctx.font=weight+' '+size+'px '+cardFont()+', sans-serif';
   ctx.fillStyle=color;ctx.textAlign=align;
   ctx.fillText(String(value),x,y,width);
  }
  function line(y){
   const divider=ctx.createLinearGradient(16,0,344,0);
   divider.addColorStop(0,'#F9B42000');
   divider.addColorStop(.5,'#F9B42088');
   divider.addColorStop(1,'#F9B42000');
   ctx.fillStyle=divider;ctx.fillRect(16,y,328,.7);
  }
  function mark(condition,x,y,size){
   ctx.save();
   if(s.style==='Eclipse'&&size>100){
    if(condition[1]==='sun'){
     ctx.fillStyle='#070503';ctx.beginPath();ctx.arc(x,y,size*.22,0,Math.PI*2);ctx.fill();
    }
    ctx.shadowColor='#000c';ctx.shadowBlur=22;ctx.shadowOffsetY=6;
   }
   ctx.drawImage(s.icons.get(condition),x-size/2,y-size/2,size,size);
   ctx.restore();
  }
  function chance(v,x,y){
   const wet=likelyPrecipitation(v.rain);
   const label=v.rain==null?'—':v.rain+'%';
   ctx.font=(wet?700:500)+' 11px '+cardFont()+', sans-serif';
   const symbol=document.getElementById('fa-'+precipitation(v).symbol);
   const box=symbol.viewBox.baseVal;
   ctx.save();
   ctx.translate(x-ctx.measureText(label).width/2-9,y-9);
   ctx.scale(9/box.width,9/box.height);
   ctx.fillStyle=wet?gold:muted;
   ctx.fill(new Path2D(symbol.querySelector('path').getAttribute('d')));
   ctx.restore();
   text(label,x+5,y,11,white,'center',39,wet?700:500);
  }
  paintCard(ctx,s,main,height);
  const local=$('#includeLocalTime').checked?s.local:'';
  const selectedHour=s.start!==s.data.start;
  const stamp=selectedHour?model.time.slice(0,10):s.data.days[0].date;
  const clock=selectedHour?time(model.time):'';
  const dayName=weekday(stamp,'long');
  const suffix=$('#includeUnit').checked?(f?'F':'C'):'';
  const unit=suffix?'°'+suffix:'';
  // Reserve the right edge for the calendar so switching days keeps it aligned.
  const showDay=$('#includeDayName').checked;
  const baseline=local||(showDay&&name)||(!showDay&&name&&clock)?37:46;
  const date=fullDate(stamp);
  const face=size=>'700 '+size+'px '+cardFont()+', sans-serif';
  function headerIcon(id,x,cy,size){
   const symbol=$('#fa-'+id),scale=size/symbol.viewBox.baseVal.height;
   ctx.save();
   ctx.translate(x,cy-size/2);
   ctx.scale(scale,scale);
   ctx.fillStyle=gold;
   ctx.fill(new Path2D(symbol.querySelector('path').getAttribute('d')));
   ctx.restore();
  }
  const cy=baseline-9;
  let right=337;
  if(unit&&!main&&!showSource){
   text(unit,right,cy+5,13,muted,'right',26,700);
   right-=32;
  }
  // Reserve the same badge width in both states so the weekday and hour stay fixed.
  ctx.font=face(13);
  const width=Math.ceil(ctx.measureText(date).width)+43;
  const badgeLeft=right-width;
  if(showDate){
   const left=badgeLeft;
   ctx.beginPath();
   ctx.arc(left+15,cy,15,Math.PI/2,Math.PI*1.5);
   ctx.arc(right-15,cy,15,-Math.PI/2,Math.PI/2);
   ctx.closePath();
   ctx.fillStyle='#F9B42012';ctx.fill();
   ctx.strokeStyle='#F9B42077';ctx.lineWidth=.8;ctx.stroke();
   headerIcon('calendar',left+11,cy,14);
   text(date,right-11,cy+5,13,gold,'right',width-42,700);
  }
  if(showDay||showDate)right=badgeLeft-12;
  ctx.font=face(12);
  const clockWidth=clock?Math.ceil(ctx.measureText(clock).width)+18:0;
  const available=right-22-(clock?clockWidth+9:0);
  let daySize=name||local?25:28;
  ctx.font=face(daySize);
  while(daySize>15&&ctx.measureText(dayName).width>available)ctx.font=face(--daySize);
  const dayWidth=Math.min(available,ctx.measureText(dayName).width);
  if(showDay)text(dayName,22,cy+daySize*.36,daySize,white,'left',available,700);
  if(clock){
   const x=showDay?22+dayWidth+9:23,clockY=!showDay&&name?55:cy;
   headerIcon('clock',x,clockY,13);
   text(clock,x+18,clockY+4.5,12,white,'left',clockWidth-18,700);
  }
  let localWidth=0;
  if(local){
   if(s.style==='Eclipse'){
    const band=ctx.createLinearGradient(0,39,0,72);
    band.addColorStop(0,'#0000');band.addColorStop(.4,'#000b');band.addColorStop(.7,'#000b');band.addColorStop(1,'#0000');
    ctx.fillStyle=band;ctx.fillRect(2,39,356,33);
   }
   const label=tr('Local Time')+'  ';
   ctx.font=face(13);
   const width=ctx.measureText(local).width;
   text(local,337,60,13,white,'right',width,700);
   ctx.font=face(11);
   localWidth=width+ctx.measureText(label).width+14;
   text(label,337-width,60,11,gold,'right',125,700);
  }
  if(name){
   const x=showDay?40:46,width=showDay?297-localWidth:right-x;
   headerIcon('pin',23,showDay?55:cy,showDay?14:20);
   let size=showDay?14:24;
   ctx.font=face(size);
   while(size>16&&ctx.measureText(s.name).width>width)ctx.font=face(--size);
   const chars=Array.from(s.name);
   let title=s.name;
   if(ctx.measureText(title).width>width){
    while(chars.length&&ctx.measureText(chars.join('')+'…').width>width)chars.pop();
    title=chars.join('')+'…';
   }
   text(title,x,showDay?60:cy+size*.36,size,showDay?'#dedede':white,'left',width,700);
  }
  ctx.translate(0,-s.layout.trim);
  let y=72+panorama;
  if(main){
   const align=showIcon?'left':'center';
   text(deg(model.temp)+(model.temp!=null?suffix:''),showIcon?20:180,panorama?130:155,panorama?52:60,white,align,showIcon?182:310,500);
   if(showIcon){
    if(panorama)mark(model.sky,227,111,85);
    else mark(model.sky,271,131,144);
   }
   text(tr(model.sky[0]),showIcon?23:180,panorama?159:197,panorama?16:19,white,align,panorama&&showIcon?234:310,700);
   rows.forEach((row,index)=>{
    const top=223+panorama+index*36;
    let x=23;
    for(const {label,value,width,symbols,offset} of row){
     text(label,x,top,10,muted,'left',width-9);
     for(const {symbol,box,scale,left} of symbols){
      ctx.save();
      ctx.fillStyle=gold;
      ctx.translate(x+left,top+12-box.height*scale/2);
      ctx.scale(scale,scale);
      ctx.fill(new Path2D(symbol.querySelector('path').getAttribute('d')),'evenodd');
      ctx.restore();
     }
     text(value,x+offset,top+17,13,white,'left',width-9-offset,700);
     x+=width;
    }
   });
   y+=hero;
  }
  if(hours.length){
   line(y);
   text(tr('Hourly Forecast'),23,y+24,14,gold,'left',208,700);
   text(hours.length+' '+(lang==='fi'?'h':'hr'),337,y+24,11,muted,'right');
   hours.forEach((v,i)=>{
    const x=49+i%6*52.4,top=y+46+Math.floor(i/6)*93;
    const offset=s.start+i-s.data.start;
    const label=offset===0?tr('Now'):showTime?time(v.time,true):'+'+offset+' h';
    text(label,x,top,10,muted,'center',48);
    mark(v.sky,x,top+21,36);
    text(deg(v.temp),x,top+50,14,white,'center',48,700);
    chance(v,x,top+67);
   });
   y+=strip;
  }
  if(days.length){
   line(y);
   text(tr('Weekly Forecast'),23,y+24,14,gold,'left',192,700);
   text(tr('Low'),216,y+24,11,muted,'right');
   text(tr('High'),337,y+24,11,muted,'right');
   // A shared scale lets the reader compare the position and span of each day.
   const valid=d=>Number.isFinite(d.min)&&Number.isFinite(d.max)&&d.min<=d.max;
   const scaleDays=(days.length===1?s.data.days:days).filter(valid);
   const cold=Math.min(...scaleDays.map(d=>d.min)),warm=Math.max(...scaleDays.map(d=>d.max));
   const position=t=>warm===cold?259:228+62*(t-cold)/(warm-cold);
   function rangeBar(day,cy){
    if(!valid(day))return;
    const start=position(day.min),end=position(day.max);
    ctx.save();
    ctx.lineCap='round';
    ctx.lineWidth=4;
    ctx.strokeStyle='#303034';
    ctx.beginPath();ctx.moveTo(228,cy);ctx.lineTo(290,cy);ctx.stroke();
    if(start===end){
     ctx.fillStyle=gold;
     ctx.beginPath();ctx.arc(start,cy,2.5,0,Math.PI*2);ctx.fill();
    }else{
     ctx.strokeStyle=gold;
     ctx.beginPath();ctx.moveTo(start,cy);ctx.lineTo(end,cy);ctx.stroke();
    }
    ctx.restore();
   }
   days.forEach((v,i)=>{
    const top=y+54+i*43;
    if(showWeeklyDates){
     text(weekday(v.date,'short'),23,top-1,13,white,'left',70,700);
     text(fullDate(v.date).slice(0,5),23,top+13,10,muted);
    }else text(weekday(v.date,'short'),23,top+5,16,white,'left',70,700);
    mark(v.sky,94,top,39);
    chance(v,143,top+4);
    text(deg(v.min),216,top+5,14,muted,'right',41);
    rangeBar(v,top);
    text(deg(v.max),337,top+5,15,white,'right',37,700);
   });
   y+=week;
  }
  line(y);
  ctx.font='700 12px '+cardFont()+', sans-serif';
  const weatherWidth=ctx.measureText('Weather ').width;
  const brandWidth=weatherWidth+ctx.measureText('by Legitti').width;
  const logo=$('#repoLink svg'),box=logo.viewBox.baseVal;
  const start=showSource?23:(360-brandWidth-21)/2;
  ctx.save();
  ctx.translate(start,y+11);
  ctx.scale(15/box.width,15/box.height);
  ctx.fillStyle='#FFFFFF';
  ctx.fill(new Path2D(logo.querySelector('path').getAttribute('d')));
  ctx.restore();
  const left=start+21;
  text('Weather',left,y+24,12,'#FFFFFF','left',166,700);
  text('by Legitti',left+weatherWidth,y+24,12,gold,'left',166,700);
  if(s.accu){
   ctx.drawImage(s.accu,337-112-(!main&&unit?27:0),y+9,112,16);
   if(!main&&unit)text(unit,337,y+24,10,muted,'right',24);
  }else if(showSource)text(s.source+(!main&&unit?'  ·  '+unit:''),337,y+24,10,muted,'right',140);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
   if(!blob)return reject(Error('PNG'));
   const reader=new FileReader();
   reader.onload=()=>resolve(reader.result);
   reader.onerror=reject;
   reader.readAsDataURL(blob);
  },'image/png'));
 }
 window.shareFailed=()=>{feedback('image',tr('Unable to share the image.'),'error')};
 // Decode first so only the newest, complete PNG enters the transition.
 // An empty canvas supplies intrinsic dimensions without loading an image.
 const space=document.createElement('canvas');
 space.id='cardSpace';
 space.setAttribute('aria-hidden','true');
 space.hidden=true;
 preview.before(space);
 let previousCard,previewMotion,listMotion;
 function clearPreviewMotion(){
  previousCard?.remove();previousCard=null;
  previewMotion?.cancel();listMotion?.cancel();
 }
 function displayCard(uri){
  const smooth=motionAllowed()&&preview.animate;
  const old=smooth&&!preview.hidden?preview.getBoundingClientRect():null;
  const listTop=list.getBoundingClientRect().top;
  clearPreviewMotion();
  if(old&&old.width){
   const bounds=$('#shareBody').getBoundingClientRect();
   const copy=previousCard=new Image();
   copy.className='previousCard';copy.alt='';copy.src=preview.src;
   Object.assign(copy.style,{left:old.left-bounds.left+'px',top:old.top-bounds.top+'px',
    width:old.width+'px',height:old.height+'px'});
   $('#shareBody').append(copy);
   const fade=transition(copy,[{opacity:1},{opacity:0}],145);
   if(fade)fade.onfinish=()=>copy.remove();else copy.remove();
  }
  preview.src=uri;preview.hidden=false;space.hidden=true;
  if(!smooth)return;
  if(!old){
   previewMotion=transition(preview,[{opacity:0},{opacity:1}],160);
   return;
  }
  const next=preview.getBoundingClientRect();
  const start=next.width?Math.min(1.05,Math.max(.94,old.width/next.width)):.97;
  previewMotion=transition(preview,[
   {opacity:0,transform:'scale('+start+')'},{opacity:1,transform:'scale(1)'}
  ],165);
  const delta=listTop-list.getBoundingClientRect().top;
  if(Math.abs(delta)>1)listMotion=transition(list,[
   {transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}
  ],170);
 }
 async function refresh(){
  const s=session,token=++revision;
  const main=$('#includeMain').checked,name=$('#includeName').checked,showSource=$('#includeSource').checked;
  $('#weatherIconRow').hidden=!main;
  const showIcon=main&&$('#includeWeatherIcon').checked;
  $('#shareDetails').hidden=!main;
  if(main)syncDetails();
  store.shareLayout=JSON.stringify({name,main,style:s.style,localTime:$("#includeLocalTime").checked,hours:s.hours,days:[...s.days],order:s.fields.map(field=>field[2]),fields:[...s.selected]});
  const days=s.data.days.filter((_,i)=>s.days.has(i));
  const hours=s.data.hours.slice(s.start,s.start+s.hours);
  send.disabled=true;saveLabel();message.textContent='';
  $('#allDays').textContent=tr(days.length?'Clear Days':'All Days');
  if(!main&&!days.length&&!hours.length){
   clearPreviewMotion();space.hidden=true;preview.hidden=true;message.textContent=tr('Select a forecast or a day.');return;
  }
  const fontsReady=document.fonts.check('700 13px '+cardFont())&&document.fonts.check('500 10px '+cardFont());
  s.layout=cardLayout(s,hours,days,main);
  if(preview.hidden){
   space.width=1080;
   space.height=s.layout.height*3;
   space.hidden=false;
  }
  try{
   await Promise.all([s.accu?.decode(),document.fonts.load('700 18px '+cardFont()),document.fonts.load('500 14px '+cardFont()),
    ...[...(showIcon?[s.model]:[]),...hours,...days].map(async v=>s.icons.set(v.sky,await weatherIcon(v.sky)))]);
   if(token!==revision)return;
   if(!fontsReady)s.layout=cardLayout(s,hours,days,main);
   const uri=await picture(s,hours,days,main,name,showSource,showIcon);
   if(token!==revision)return;
   const ready=new Image();
   ready.src=uri;
   if(ready.decode)await ready.decode();
   if(token!==revision)return;
   displayCard(uri);send.disabled=false;saveLabel();
  }catch(error){if(token===revision){space.hidden=true;preview.hidden=true;shareFailed();console.error(error)}}
 }
 function chip(label,active,select){
  const button=document.createElement('button');
  button.textContent=label;button.setAttribute('aria-pressed',active);
  button.onclick=()=>{
   select();refresh();
   transition(button,[{transform:'scale(.96)'},{transform:'scale(1)'}],135);
  };
  return button;
 }
 function updateDays(){
  $('#shareDays').replaceChildren(...session.data.days.map((d,i)=>{
   const button=chip(weekday(d.date,'short'),session.days.has(i),()=>{
    if(session.days.has(i))session.days.delete(i);else session.days.add(i);
    button.setAttribute('aria-pressed',session.days.has(i));
   });
   const date=document.createElement('small');date.textContent=fullDate(d.date).slice(0,5);
   button.append(date);return button;
  }));
 }
 $('#allDays').onclick=()=>{
  session.days=session.days.size?new Set():new Set(session.data.days.map((_,i)=>i));
  for(const [i,button] of [...$('#shareDays').children].entries()){
   button.setAttribute('aria-pressed',session.days.has(i));
  }
  refresh();
 };
 const list=$('#shareList');
 function edges(){
  list.classList.toggle('hasAbove',list.scrollTop>2);
  list.classList.toggle('hasBelow',list.scrollHeight-list.clientHeight-list.scrollTop>2);
 }
 list.addEventListener('scroll',edges,{passive:true});
 if(window.ResizeObserver){
  const observer=new ResizeObserver(edges);
  for(const node of [list,$('.shareSheet')])observer.observe(node);
 }
 $('#shareDetails').ontoggle=()=>{
  if($('#shareDetails').open&&!$('#panel').hidden){
   transition($('#shareFields'),[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],160);
   const offset=$('#shareDetails').getBoundingClientRect().top-list.getBoundingClientRect().top;
   list.scrollBy({top:offset-32,behavior:motionAllowed()?'smooth':'auto'});
  }
 };
 const shareLabels={
  WeatherIcon:'Weather Icon',DayName:'Show Day Name',Unit:'Show °C or °F',Date:'Show Date',WeeklyDates:'Weekly Dates',Time:'Show Clock Times',
  Source:'Weather Provider',Icons:'Show Icons'
 };
 const shareOptions=Object.keys(shareLabels);
 // Preserve the old shared date preference once, then save each switch separately.
 if(store.shareWeeklyDates===undefined)store.shareWeeklyDates=store.shareDate||'on';
 for(const key of shareOptions){
  const input=$('#include'+key);
  input.onchange=()=>{
   store['share'+key]=input.checked?'on':'off';
   refresh();
  };
 }
 $('#includeName').onchange=$('#includeMain').onchange=refresh;
 function syncDetails(){
  let count=0;
  for(const button of $('#shareFields').children){
   const id=button.dataset.field;
   const active=session.selected.has(id);
   button.setAttribute('aria-pressed',active);
   if(active)count++;
  }
  $('#shareDetails summary small').textContent=count+' '+tr('selected');
 }
 const tiles=$('#shareFields');
 function reorderTiles(order){
  const byId=new Map(session.fields.map(field=>[field[2],field]));
  session.fields=[...new Set([...order,...byId.keys()])].filter(id=>byId.has(id)).map(id=>byId.get(id));
  const buttons=new Map([...tiles.children].map(b=>[b.dataset.field,b]));
  tiles.replaceChildren(...session.fields.map(field=>buttons.get(field[2])));
  refresh();
 }
 const finishDrag=sortableTiles(tiles,list,reorderTiles);
 function cardFields(ids){
  return [...ids].flatMap(id=>id==='solar'?['rise','set']:[id]);
 }
 function setupDetails(){
  const details=$('#shareDetails');
  details.open=false;
  details.querySelector('b').textContent=tr('Weather Details');
  $('#tileHint').textContent=lang==='fi'?'Järjestä pitämällä ruutua painettuna ja vetämällä.':'Hold and drag a tile to reorder.';
  $('#resetShareFields').textContent=tr('Use Home Screen Details');
  $('#resetShareFields').onclick=()=>{
   session.selected=new Set(cardFields(selectedFields));
   $('#includeLocalTime').checked=selectedFields.has('localTime');
   reorderTiles(cardFields(fieldOrder));
  };
  $('#shareFields').replaceChildren(...session.fields.map(([label,value,id])=>{
   const button=chip(label,session.selected.has(id),()=>{
    if(session.selected.has(id))session.selected.delete(id);
    else session.selected.add(id);
   });
   button.dataset.field=id;
   const reading=document.createElement('small');
   if(id==='range'){
    const day=session.model.days[0];
    reading.insertAdjacentHTML('beforeend',icon('high',12));
    reading.append(' '+deg(day.max)+'  ');
    reading.insertAdjacentHTML('beforeend',icon('low',12));
    reading.append(' '+deg(day.min));
   }else reading.textContent=value;
   button.append(reading);
   return button;
  }));
 }
 $('#share').onclick=()=>{
  if(!data)return;
  const model=previewModel(),scene=document.createElement('canvas');
  scene.width=1080;scene.height=810;
  scene.getContext('2d').drawImage(document.querySelector('canvas'),0,0,1080,810);
  const values=forecastValues(model);
  const fields=cardFields(fieldOrder).filter(id=>id!=='localTime').map(id=>[
   id==='rain'?detailLabel(chanceLabel(model.days[0],data.hours)):tr(fieldTitle(id)),
   values[id](),id
  ]);
  let saved={};
  try{saved=JSON.parse(store.shareLayout||'{}')||{}}catch{}
  if(Array.isArray(saved.order)){
   const order=[...new Set([...saved.order,...cardFields(fieldOrder)])];
   fields.sort((a,b)=>order.indexOf(a[2])-order.indexOf(b[2]));
  }
  if(saved.style==='Alpine')saved.style='Skyline';
  const selected=[...document.querySelectorAll('.deck .row')].findIndex(b=>b.getAttribute('aria-expanded')==='true');
  session={data,model,scene,fields,place,local:locationClock(),style:styles.includes(saved.style)?saved.style:'Dynamic',selected:new Set(Array.isArray(saved.fields)?saved.fields:cardFields(selectedFields)),name:shortName(place),source:sourceName(source),icons:new Map(),
   hours:saved.hours===24?12:[6,12].includes(saved.hours)?saved.hours:0,start:previewIndex<0?data.start:previewIndex,days:new Set(Array.isArray(saved.days)?saved.days.filter(i=>data.days[i]):selected<0?[]:[selected])};
  styleChoices();
  $('#localTimeRow').hidden=!session.local;
  $('#localTimeTitle').textContent=tr('Local Time');
  const hint=document.createElement('small');
  hint.textContent=tr('Only in another time zone');
  $('#localTimeTitle').append(hint);
  $('#includeLocalTime').checked=saved.localTime??selectedFields.has('localTime');
  $('#includeLocalTime').onchange=refresh;
  $('#includeMain').checked=saved.main!==false;
  $('#includeName').checked=saved.name!==false;
  for(const key of shareOptions){
   $('#include'+key).checked=store['share'+key]!=='off';
   $('#share'+key+'Title').textContent=tr(shareLabels[key]);
  }
  $('#includeSource').disabled=source==='accu';
  if(source==='accu'){
   $('#includeSource').checked=true;
   session.accu=new Image();
   session.accu.src='accuweather.png';
  }
  const sample=document.createElement('small');
  sample.textContent=fullDate(data.days[0].date).slice(0,5);
  $('#shareWeeklyDatesTitle').append(sample);
  $('#shareNameTitle').textContent=tr('Show Location');
  $('#shareMainTitle').textContent=tr('Main Forecast');
  $('#shareHoursTitle').textContent=tr('Hourly Forecast');
  $('#shareDaysTitle').textContent=tr('Choose Days');
  $('#shareHours').replaceChildren(...[0,6,12].map(n=>chip(tr(n?n+' Hours':'Off'),n===session.hours,()=>{
   session.hours=n;
   [...$('#shareHours').children].forEach((el,i)=>el.setAttribute('aria-pressed',n===[0,6,12][i]));
  })));
  updateDays();
  setupDetails();preview.alt=tr('Forecast image');preview.hidden=true;
  send.replaceChildren($('#share svg').cloneNode(true),tr('Share'));
  openPanel('Share Forecast');refresh();
 };
 window.syncShareClock=()=>{
  if(!session||$('#panel').hidden)return;
  const local=locationClock(session.data,session.place);
  if(session.local===local)return;
  session.local=local;
  $('#localTimeRow').hidden=!local;
  if($('#includeLocalTime').checked)refresh();
 };
 send.onclick=()=>{
  if(send.disabled)return;
  try{if(!window.Solis?.shareCard(preview.src.split(',')[1]))shareFailed()}catch{shareFailed()}
 };
 new MutationObserver(()=>{
  if($('#panel').hidden&&session){
   finishDrag();revision++;clearPreviewMotion();space.hidden=true;session=null;artwork.clear();preview.removeAttribute('src');preview.hidden=true;
  }
 }).observe($('#panel'),{attributes:true,attributeFilter:['hidden']});
})();

// Zoom the exported image independently of the WebView and the editor layout.
;(()=>{
 const viewer=$('#cardViewer'),area=$('#zoomArea'),image=area.querySelector('img');
 const preview=$('#cardPreview'),fit=$('#zoomFit'),plus=$('#zoomIn'),minus=$('#zoomOut'),close=$('#zoomClose');
 const points=new Map();
 let width,height,scale,x,y,lastTap,tap,animation;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 function render(smooth=false){
  const limitX=Math.max(0,(width*scale-area.clientWidth)/2);
  const limitY=Math.max(0,(height*scale-area.clientHeight)/2);
  x=clamp(x,-limitX,limitX);y=clamp(y,-limitY,limitY);
  const left=(area.clientWidth-width*scale)/2+x,top=(area.clientHeight-height*scale)/2+y;
  const transform='translate('+left+'px,'+top+'px) scale('+scale+')';
  const from=smooth?getComputedStyle(image).transform:null;
  animation?.cancel();
  image.style.transform=transform;
  if(smooth)animation=transition(image,[{transform:from},{transform}],210);
  fit.textContent=Math.round(scale*100)+'%';
  fit.setAttribute('aria-label',tr('Fit image')+' · '+fit.textContent);
  plus.disabled=scale>=4;minus.disabled=scale<=1;
 }
 function layout(){
  if(!viewer.open||!image.naturalWidth)return;
  const ratio=Math.min((area.clientWidth-16)/image.naturalWidth,(area.clientHeight-12)/image.naturalHeight);
  width=image.naturalWidth*ratio;height=image.naturalHeight*ratio;
  image.style.width=width+'px';image.style.height=height+'px';
  scale=Math.min(2,Math.max(1,(area.clientWidth-16)/width));
  x=0;y=Math.max(0,(height*scale-area.clientHeight)/2);
  render();
 }
 function zoom(target,focusX=0,focusY=0){
  const next=clamp(target,1,4);
  x=focusX+(x-focusX)*next/scale;y=focusY+(y-focusY)*next/scale;
  scale=next;render(true);
 }
 plus.onclick=()=>zoom(scale*1.5);
 minus.onclick=()=>zoom(scale/1.5);
 fit.onclick=()=>zoom(1);
 function thumbnailTransform(){
  const rect=preview.getBoundingClientRect(),box=area.getBoundingClientRect();
  return 'translate('+(rect.left-box.left)+'px,'+(rect.top-box.top)+'px) scale('+rect.width/width+')';
 }
 close.onclick=()=>{
  if(!viewer.open||viewer.classList.contains('exiting'))return;
  if(!motionAllowed()||!width||!image.animate){viewer.close();return}
  viewer.classList.add('exiting');
  const current=getComputedStyle(image).transform;
  animation?.cancel();
  const shrink=transition(image,[{transform:current},{transform:thumbnailTransform()}],155);
  transition(viewer,[{opacity:1},{opacity:0}],155);
  shrink.onfinish=()=>viewer.close();
 };
 viewer.oncancel=e=>{e.preventDefault();close.click()};
 close.innerHTML=icon('close',18);
 preview.onclick=()=>{
  if(viewer.open||$('#sendCard').disabled||!preview.src)return;
  viewer.setAttribute('aria-label',tr('Forecast image'));
  image.alt=tr('Forecast image');
  for(const [button,label] of [[plus,'Zoom in'],[minus,'Zoom out'],[close,'Close']])button.setAttribute('aria-label',tr(label));
  function reveal(){
   image.onload=null;
   if(!viewer.open||viewer.classList.contains('exiting'))return;
   layout();
   animation=transition(image,[{transform:thumbnailTransform()},{transform:image.style.transform}],220);
   transition(viewer,[{opacity:0},{opacity:1}],160);
   transition($('#zoomControls'),[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],210);
  }
  image.onload=reveal;
  image.src=preview.src;
  viewer.showModal();
  if(image.complete&&image.naturalWidth)reveal();
  close.focus({preventScroll:true});

 };
 preview.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();preview.click()}
 };
 viewer.onclose=()=>{
  viewer.classList.remove('exiting');
  animation?.cancel();image.onload=null;
  points.clear();tap=lastTap=null;image.removeAttribute('src');
  preview.focus({preventScroll:true});
 };
 window.addEventListener('resize',layout);
 function gesture(){
  const [a,b=a]=points.values();
  return {x:(a.x+b.x-area.clientWidth)/2,y:(a.y+b.y-area.clientHeight)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 area.onpointerdown=e=>{
  if(e.button!==0||points.size>=2||viewer.classList.contains('exiting'))return;
  if(animation?.playState==='running'){
   const rect=image.getBoundingClientRect();
   scale=rect.width/width;
   x=rect.left+(rect.width-area.clientWidth)/2;
   y=rect.top+(rect.height-area.clientHeight)/2;
   render();
  }
  area.setPointerCapture(e.pointerId);
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  tap=points.size===1?{x:e.clientX,y:e.clientY}:null;
  if(!tap)lastTap=null;
 };
 area.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  const before=gesture();
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const after=gesture();
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>6)tap=null;
  const next=before.d?clamp(scale*after.d/before.d,1,4):scale;
  x=after.x+(x-before.x)*next/scale;y=after.y+(y-before.y)*next/scale;
  scale=next;render();
 };
 area.onpointerup=e=>{
  if(!points.delete(e.pointerId)||!tap)return;
  if(lastTap&&e.timeStamp-lastTap.time<320&&Math.hypot(tap.x-lastTap.x,tap.y-lastTap.y)<32){
   zoom(scale>1.05?1:2,tap.x-area.clientWidth/2,tap.y-area.clientHeight/2);lastTap=null;
  }else lastTap={...tap,time:e.timeStamp};
  tap=null;
 };
 area.onpointercancel=e=>{points.delete(e.pointerId);tap=lastTap=null};
})();

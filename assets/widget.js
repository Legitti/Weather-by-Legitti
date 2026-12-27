'use strict';
(()=>{
 const editor=$('#editor'),sample=$('#widgetSample'),controls=$('#widgetControls');
 const defaults={background:'clear',detail:'tomorrow',gold:false,unit:false,location:true,symbol:true,accentIcons:false,wind:false};
 window.widgetDefaults=Object.freeze({...defaults});
 let draft,savedStyle,controlsLanguage,preparedData,preparedLang,tomorrow,compactTomorrow;
 // Read native preferences and compute the outlook once, outside the normal tap path.
 function prepare(){
  if(!savedStyle){
   savedStyle={...defaults};
   try{Object.assign(savedStyle,JSON.parse(window.Solis.widgetStyle()))}catch(e){}
  }
  if(controlsLanguage!==lang)buildControls();
  if(data&&(preparedData!==data||preparedLang!==lang)){
   const daily=JSON.parse(raw).daily;
   tomorrow=window.Solis?.tomorrowText?.(daily.weather_code[1]??-1,daily.precipitation_probability_max?.[1]??-1,lang==='fi')||tr('Tomorrow');
   compactTomorrow=window.Solis?.compactTomorrow?.(daily.weather_code[1]??-1,daily.precipitation_probability_max?.[1]??-1,lang==='fi')||tr(data.days[1].sky[0]);
   preparedData=data;preparedLang=lang;
  }
 }
 let warmup;
 window.prepareWidgetEditor=()=>{
  clearTimeout(warmup);
  warmup=setTimeout(()=>{
   if(!$('#panel').hidden&&!$('#options').hidden&&editor.hidden)prepare();
  },260);
 };
 const choices=[
  ['background','Background',[['clear','Clear'],['smoke','Smoked'],['black','Black'],['gold','Gold Border']]],
  ['gold','Temperature Color',[[false,'White'],[true,'Number Only']]],
  ['detail','Extra Information',[['tomorrow','Tomorrow'],['current','Conditions'],['range','High and low'],['sunrise','Sunrise'],['sunset','Sunset'],
   ['solar','Sunrise & Sunset'],['feels','Feels Like'],['humidity','Humidity'],['none','Hidden']]]
 ];
 const switches=[['symbol','Weather Icon'],['location','Location'],['wind','Wind Speed'],['accentIcons','Icons'],['unit','Show °C or °F']];
 function detail(){
  if(!data)return '—';
  if(draft.detail==='current')return tr(data.sky[0]);
  if(draft.detail==='range')return '↑ '+deg(data.days[0].max)+'  ↓ '+deg(data.days[0].min);
  const day=data.days[0];
  switch(draft.detail){
   case 'sunrise':return (draft.accentIcons?'↑ ':tr('Sunrise')+' ')+time(day.rise);
   case 'sunset':return (draft.accentIcons?'↓ ':tr('Sunset')+' ')+time(day.set);
   case 'solar':return '↑ '+time(day.rise)+'\n↓ '+time(day.set);
   case 'feels':return tr('Feels Like')+' '+deg(data.feels);
   case 'humidity':return (draft.accentIcons?'':tr('Humidity')+' ')+(data.humidity==null?'—':data.humidity+'%');
  }
  return tomorrow;
 }
 const detailSymbols={tomorrow:'calendar',current:'cloud',range:'thermometer',feels:'thermometer',
  sunrise:'sun',sunset:'sun',solar:'sun',humidity:'drop'};
 function addLine(text,symbol,cls=''){
  const line=document.createElement('div'),label=document.createElement('span');
  line.className=cls;
  if(draft.accentIcons&&symbol)line.innerHTML=icon(symbol,13);
  if(['sunrise','sunset','solar'].includes(draft.detail)&&!cls){
   for(const part of text.split(/([↑↓])/)){
    if(part==='↑'||part==='↓'){
     const arrow=document.createElement('span');
     arrow.style.color='var(--gold)';arrow.textContent=part;label.append(arrow);
    }else label.append(part);
   }
  }else label.textContent=text;
  line.append(label);
  sample.querySelector('.extra').append(line);
 }
 const wall=$('#sampleWallpaper'),handle=$('#sampleGrip'),frame=$('#sampleFrame');
 let cols=4,rows=1,dragSize;
 function fitSample(){
  if(editor.hidden)return;
  const w=cols*82-8,h=rows*78-6;
  const scale=Math.min(1.05,(wall.clientWidth-34)/w,Math.max(80,Math.min(innerHeight*.30,innerHeight<501?innerHeight-245:280))/h);
  frame.style.width=w*scale+'px';frame.style.height=h*scale+'px';
  sample.style.width=w+'px';sample.style.height=h+'px';sample.style.transform='scale('+scale+')';
  wall.style.height=Math.round(h*scale+34)+'px';
  const narrow=w<220,tall=narrow&&h>=195;
  sample.classList.toggle('stacked',tall);
  sample.classList.toggle('compactSample',narrow&&!tall);
  sample.classList.toggle('wideSample',!narrow&&h>=85);
  const outlook=sample.querySelector('.tomorrowLine');
  if(outlook){
   const inline=w>=280;
   sample.classList.toggle('inlineTomorrow',inline);
   outlook.querySelector('span').textContent=inline?tr('Tomorrow')+': '+(compactTomorrow||'—'):tr('Tomorrow');
   outlook.style.display=inline||draft.accentIcons?'':'none';
   outlook.nextElementSibling.hidden=inline;
   outlook.style.fontSize='';
   if(inline){
    const text=outlook.querySelector('span');
    const space=outlook.clientWidth-(draft.accentIcons?17:0);
    const size=parseFloat(getComputedStyle(text).fontSize);
    if(text.scrollWidth>space){
     outlook.style.fontSize='10px';
     if(text.scrollWidth>space)text.textContent=lang==='fi'?'Huom. '+(compactTomorrow||'—').toLowerCase():'Tmrw: '+(compactTomorrow||'—');
     outlook.style.fontSize=Math.min(size,Math.max(10,Math.floor(10*space/text.scrollWidth)))+'px';
    }
   }
  }
  $('#sampleSize').textContent=cols+' × '+rows;
  $('#sampleHint').textContent=narrow&&!tall?(lang==='fi'?'Lisätiedot eivät mahdu tähän kokoon.':'Extra details hidden at this size.'):
   (lang==='fi'?'Esikatselu · Vedä kulmasta':'Preview · Drag the corner to resize');
  for(const button of $('#sampleNote').querySelectorAll('button')){
   const width=button.dataset.axis==='x',next=(width?cols:rows)+Number(button.value);
   button.disabled=width?next<2||next>5:next<1||next>4;
   button.setAttribute('aria-label',(width?(lang==='fi'?'Leveys':'Width'):(lang==='fi'?'Korkeus':'Height'))+(button.value==='1'?' +':' −'));
  }
  handle.setAttribute('aria-label',lang==='fi'?'Muuta esikatselun kokoa':'Resize preview');
 }
 function resizeSample(x,y){
  cols=Math.max(2,Math.min(5,x));rows=Math.max(1,Math.min(4,y));fitSample();
 }
 for(const button of $('#sampleNote').querySelectorAll('button')){
  button.onclick=()=>resizeSample(cols+(button.dataset.axis==='x'?+button.value:0),rows+(button.dataset.axis==='y'?+button.value:0));
 }
 handle.onpointerdown=e=>{
  if(dragSize)return;
  handle.setPointerCapture(e.pointerId);
  dragSize={id:e.pointerId,x:e.clientX,y:e.clientY,cols,rows};
  wall.classList.add('sizing');
 };
 handle.onpointermove=e=>{
  if(dragSize?.id!==e.pointerId)return;
  resizeSample(dragSize.cols+Math.round((e.clientX-dragSize.x)/36),dragSize.rows+Math.round((e.clientY-dragSize.y)/55));
 };
 handle.onlostpointercapture=()=>{dragSize=null;wall.classList.remove('sizing')};
 handle.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){
   e.preventDefault();
   resizeSample(cols+(e.key==='ArrowRight')-(e.key==='ArrowLeft'),rows+(e.key==='ArrowDown')-(e.key==='ArrowUp'));
  }
 };
 handle.onclick=e=>{if(!e.detail)resizeSample(4,1)};
 window.addEventListener('resize',fitSample);
 function preview(){
  sample.className=draft.background;
  sample.classList.toggle('accentIcons',draft.accentIcons);
  sample.innerHTML=(draft.symbol?sky(data?.sky||['Cloudy','cloud'],62):'')+
   '<div><b></b>'+(draft.location?'<small>'+icon('pin',11)+'<span></span></small>':'')+'</div>'+
   (draft.detail!=='none'||draft.wind||source==='accu'?'<div class="extra"></div>':'');
  const temp=sample.querySelector('b');
  temp.textContent=deg(data?.temp)+(draft.unit&&data?(f?'F':'C'):'');
  temp.style.color=draft.gold?'var(--gold)':'white';
  if(draft.gold&&data?.temp!=null){
   const suffix=document.createElement('span');
   suffix.style.color='white';suffix.textContent='°'+(draft.unit?(f?'F':'C'):'');
   temp.replaceChildren(String(data.temp),suffix);
  }
  if(draft.location)sample.querySelector('small span').textContent=shortName(place);
  if(draft.detail==='tomorrow'){
   addLine(tr('Tomorrow'),'calendar','tomorrowLine');
   addLine((draft.accentIcons?compactTomorrow:tomorrow)||'—',null);
  }else if(draft.accentIcons&&draft.detail==='solar'){
   for(const text of detail().split('\n'))addLine(text,'sun');
  }else if(draft.detail!=='none'){
   const condition={sun:'sun',moon:'moon',rain:'drop',snow:'snow',storm:'storm'};
   const symbol=draft.detail==='current'?condition[data?.sky[1]]||'cloud':detailSymbols[draft.detail];
   addLine(detail(),symbol);
  }
  if(draft.wind)addLine((draft.accentIcons?'':tr('Wind')+' ')+speed(data?.wind),'wind','windLine');
  if(source==='accu')sample.querySelector('.extra').insertAdjacentHTML('beforeend',
   '<a href="https://www.accuweather.com/"><img width="74" src="accuweather.png" alt="AccuWeather"></a>');
  fitSample();
  dismissNotice('widget');
 }
 function updateDropdown(){
  const menu=$('#widgetDetail');
  menu.open=false;
  menu.querySelector('span').textContent=menu.querySelector('[aria-pressed=true]').textContent;
 }
 function drawControls(){
  for(const [key,,values] of choices){
   for(const [value] of values){
    const button=controls.querySelector('[data-option="'+key+'-'+value+'"]');
    button.setAttribute('aria-pressed',draft[key]===value);
   }
  }
  updateDropdown();
  for(const [key] of switches)$('#show-'+key).checked=draft[key];
  preview();
 }
 function buildControls(){
  controlsLanguage=lang;
  controls.replaceChildren();
  for(const [key,title,values] of choices){
   const group=document.createElement('div');
   group.className='styleGroup';
   group.setAttribute('role','group');
   group.setAttribute('aria-label',tr(title));
   group.innerHTML='<strong>'+tr(title)+'</strong><div></div>';
   const row=group.lastChild;
   if(key==='gold')row.className='tempPalette';
   if(key==='detail'){
    const menu=document.createElement('details');
    menu.id='widgetDetail';
    menu.innerHTML='<summary><span></span>'+icon('down',15)+'</summary>';
    menu.append(row);
    group.append(menu);
    menu.ontoggle=()=>{
     if(!menu.open)return;
     transition(row,[{opacity:0},{opacity:1}],120);
     group.scrollIntoView({block:'start',behavior:motionAllowed()?'smooth':'auto'});
    };
   }
   for(const [value,name] of values){
    const button=document.createElement('button');
    button.dataset.option=key+'-'+value;
    button.textContent=tr(name);
    button.onclick=()=>{
     draft[key]=value;
     for(const other of row.children)other.setAttribute('aria-pressed',other===button);
     if(key==='detail'){
      updateDropdown();
      $('#widgetDetail summary').focus({preventScroll:true});
     }
     preview();
    };
    row.append(button);
   }
   controls.append(group);
  }
  for(const [key,title] of switches){
   const label=document.createElement('label');
   label.textContent=tr(title);
   const input=document.createElement('input');
   input.type='checkbox';input.setAttribute('role','switch');input.id='show-'+key;
   input.onchange=()=>{draft[key]=input.checked;preview()};
   label.append(input);controls.append(label);
  }
 }
 function close(){
  const panel=$('#panel');
  panel.inert=false;
  panel.hidden=false;
  collapseSettings();
  $('#widgetDetail').open=false;
  editor.hidden=true;
  $('#editWidget').focus({preventScroll:true});
 }
 window.closeWidgetEditor=close;
 $('#exitWidget').onclick=close;
 $('#resetWidget').onclick=()=>{draft={...defaults};drawControls();transition(sample,[{opacity:.5},{opacity:1}],130)};
 $('#saveWidget').onclick=()=>{
  try{
   if(!window.Solis?.saveWidgetStyle?.(JSON.stringify(draft)))throw Error();
  }catch(e){feedback('widget',tr('Could not save widget settings.'),'error');return}
  savedStyle={...draft};
  close();
  feedback('widget',tr('Widget updated'));
 };
 $('#editWidget').onclick=()=>{
  if($('#panel').classList.contains('closing'))return;
  clearTimeout(warmup);
  prepare();
  draft={...savedStyle};
  $('#editorTitle').textContent=tr('Widget Editor');
  $('#resetWidget').textContent=tr('Reset');
  $('#saveWidget').textContent=tr('Apply to all widgets');
  $('#exitWidget').innerHTML=icon('close');
  $('#exitWidget').setAttribute('aria-label',tr('Close'));
  drawControls();
  collapseSettings();
  $('#panel').inert=true;
  editor.hidden=false;fitSample();
  $('#editorList').scrollTop=0;
  $('#editor section').scrollTop=0;
  $('#exitWidget').focus({preventScroll:true});
  transition($('#editor section'),[{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],140);
 };
})();

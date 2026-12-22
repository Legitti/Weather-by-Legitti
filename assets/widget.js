'use strict';
(()=>{
 const editor=$('#editor'),sample=$('#widgetSample'),controls=$('#widgetControls');
 const defaults={background:'clear',detail:'tomorrow',gold:false,unit:false,location:true,symbol:true,accentIcons:false,wind:false};
 let draft,confirmation,savedStyle,controlsLanguage,preparedData,preparedLang,tomorrow;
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
  ['gold','Temperature Color',[[false,'White'],[true,'Gold']]],
  ['detail','Extra Information',[['tomorrow','Tomorrow'],['current','Conditions'],['range','High and low'],['sunrise','Sunrise'],['sunset','Sunset'],
   ['solar','Sunrise & Sunset'],['feels','Feels Like'],['humidity','Humidity'],['none','Hidden']]]
 ];
 const switches=[['symbol','Weather Icon'],['location','Location'],['wind','Wind Speed'],['accentIcons','Accent Icons'],['unit','Show °C or °F']];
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
  label.textContent=text;
  line.append(label);
  sample.querySelector('.extra').append(line);
 }
 function preview(){
  sample.className=draft.background;
  sample.classList.toggle('accentIcons',draft.accentIcons);
  sample.innerHTML=(draft.symbol?sky(data?.sky||['Cloudy','cloud'],62):'')+
   '<div><b></b>'+(draft.location?'<small>'+icon('pin',11)+'<span></span></small>':'')+'</div>'+
   (draft.detail!=='none'||draft.wind?'<div class="extra"></div>':'');
  const temp=sample.querySelector('b');
  temp.textContent=deg(data?.temp)+(draft.unit&&data?(f?'F':'C'):'');
  temp.style.color=draft.gold?'var(--gold)':'white';
  if(draft.location)sample.querySelector('span').textContent=shortName(place);
  if(draft.detail!=='none')addLine(detail(),detailSymbols[draft.detail]);
  if(draft.wind)addLine((draft.accentIcons?'':tr('Wind')+' ')+speed(data?.wind),'wind','windLine');
  $('#editorError').textContent='';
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
  }catch(e){$('#editorError').textContent=tr('Could not save widget settings.');return}
  savedStyle={...draft};
  close();
  const button=$('#editWidget');
  clearTimeout(confirmation);
  button.textContent=tr('Widget updated');
  confirmation=setTimeout(labelWidgetButton,1500);
 };
 $('#editWidget').onclick=()=>{
  if($('#panel').classList.contains('closing'))return;
  clearTimeout(warmup);
  prepare();
  draft={...savedStyle};
  $('#editorTitle').textContent=tr('Widget Settings');
  $('#sampleNote').textContent=tr('4 × 1 preview · Narrow widgets may hide extra information.');
  $('#resetWidget').textContent=tr('Reset');
  $('#saveWidget').textContent=tr('Apply to all widgets');
  $('#exitWidget').innerHTML=icon('close');
  $('#exitWidget').setAttribute('aria-label',tr('Close'));
  drawControls();
  collapseSettings();
  $('#panel').inert=true;
  editor.hidden=false;
  $('#editorList').scrollTop=0;
  $('#editor section').scrollTop=0;
  $('#exitWidget').focus({preventScroll:true});
  transition($('#editor section'),[{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],140);
 };
})();

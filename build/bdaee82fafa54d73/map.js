'use strict';
(()=>{
 const dialog=$('#mapPicker'),view=$('#mapView'),input=$('#mapName'),save=$('#mapSave');
 const error=$('#mapError'),pin=$('#mapPin');
 let map,tiles,origin,resize,loading,session=0;
 function library(){
  if(window.L)return Promise.resolve(window.L);
  if(!loading)loading=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.onload=()=>resolve(window.L);
   script.onerror=()=>{loading=null;script.remove();reject(Error('Map library'))};
   script.src='/build/bdaee82fafa54d73/leaflet.js';
   document.head.append(script);
  });
  return loading;
 }
 function point(){
  const center=map.getCenter().wrap();
  return {latitude:+center.lat.toFixed(5),longitude:+center.lng.toFixed(5)};
 }
 function coordinates(){
  const {latitude,longitude}=point();
  const axis=(v,a,b)=>Math.abs(v).toFixed(5)+'° '+(v<0?b:a);
  $('#mapCoords').textContent=axis(latitude,'N','S')+'  ·  '+axis(longitude,'E','W');
  $('#mapPlus').disabled=map.getZoom()>=map.getMaxZoom();
  $('#mapMinus').disabled=map.getZoom()<=map.getMinZoom();
 }
 function checkCenter(){
  // Wait for the tile beneath the pin, even if an adjacent tile has loaded.
  const rect=view.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  const tile=[...view.querySelectorAll('img.leaflet-tile')].reverse().find(el=>{
   const box=el.getBoundingClientRect();
   return box.left<=x&&box.right>x&&box.top<=y&&box.bottom>y;
  });
  const ready=tile?.complete&&tile.naturalWidth>0;
  save.disabled=!ready;
  error.hidden=ready||!tile?.complete;
 }
 function reset(){
  map.setView([Math.max(-85,Math.min(85,origin.latitude)),origin.longitude],12,{animate:false,reset:true});
 }
 function dispose(){
  resize?.disconnect();
  map?.remove();
  map=null;tiles=null;
 }
 async function start(){
  const token=++session;
  dispose();
  error.hidden=true;save.disabled=true;
  try{
   const L=await library();
   if(!dialog.open||token!==session)return;
   map=L.map(view,{trackResize:false,zoomControl:false,attributionControl:false,minZoom:2,maxZoom:19,
    zoomAnimation:motionAllowed(),fadeAnimation:motionAllowed(),inertia:motionAllowed(),
    maxBounds:[[-85.0511,-Infinity],[85.0511,Infinity]],maxBoundsViscosity:1});
   map.on('move',coordinates);
   map.on('movestart',()=>{save.disabled=true;error.hidden=true;pin.classList.add('moving')});
   map.on('moveend',()=>{pin.classList.remove('moving');coordinates();checkCenter()});
   map.on('click',e=>map.setView(e.latlng,map.getZoom(),{animate:false,reset:true}));
   reset();
   tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
    maxZoom:19,updateWhenIdle:true,keepBuffer:1
   });
   const check=()=>requestAnimationFrame(()=>{
    if(token===session&&dialog.open)checkCenter();
   });
   tiles.on('tileload tileerror load',check).addTo(map);
   map.on('moveend',check);
   let width=view.clientWidth,height=view.clientHeight;
   resize=new ResizeObserver(()=>{
    if(token!==session||!map||!dialog.open||(width===view.clientWidth&&height===view.clientHeight))return;
    width=view.clientWidth;height=view.clientHeight;
    // Leaflet normally rounds a resized center to whole pixels. Retain the selected coordinates.
    const center=map.getCenter();
    map.invalidateSize({animate:false,pan:false});
    map.setView(center,map.getZoom(),{animate:false,reset:true});
   });
   resize.observe(view);
   coordinates();
  }catch(e){if(token===session)error.hidden=false}
 }
 window.openWeatherMap=p=>{
  if(dialog.open||$('#locate').disabled)return;
  origin=p;
  input.value='';
  input.placeholder=tr('Name this location');
  input.setAttribute('aria-label',input.placeholder);
  const title=tr('Choose on Map');
  $('#mapTitle').textContent=title;
  view.setAttribute('aria-label',title);
  $('#mapHint').textContent=tr('Tap or drag the map to position the pin.');
  $('#mapClose').innerHTML=icon('close');
  $('#mapClose').setAttribute('aria-label',tr('Close'));
  $('#mapReset').setAttribute('aria-label',tr('Return to starting point'));
  $('#mapPlus').setAttribute('aria-label',tr('Zoom in'));
  $('#mapMinus').setAttribute('aria-label',tr('Zoom out'));
  $('#mapRetry').textContent=tr('Retry Map');
  error.querySelector('span').textContent=tr('Map unavailable. Check your connection.');
  pin.innerHTML=icon('pin',39);
  save.textContent=tr('Save Location');
  dialog.showModal();
  transition(dialog,[{opacity:0},{opacity:1}],145);
  start();
 };
 $('#pickMap').onclick=()=>window.openWeatherMap(place);
 $('#mapClose').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(!dialog.open){session++;dispose();pin.classList.remove('moving')}};
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close()}});
 $('#mapPlus').onclick=()=>map?.zoomIn();
 $('#mapMinus').onclick=()=>map?.zoomOut();
 $('#mapReset').onclick=()=>{if(map)reset()};
 $('#mapRetry').onclick=()=>{
  if(!tiles)return start();
  error.hidden=true;
  tiles.redraw();
 };
 $('#mapForm').onsubmit=e=>{
  e.preventDefault();
  if(!map||save.disabled||!dialog.open)return;
  const coords=point();
  const existing=saved.find(item=>key(item)===key(coords));
  const label=input.value.trim();
  const base=tr('Map location');
  let fallback=base,n=1;
  while(saved.some(item=>displayName(item)===fallback))fallback=base+' '+(++n);
  const nearSearch=origin!==place&&map.getCenter().distanceTo([origin.latitude,origin.longitude])<5000;
  const next=existing?{...existing}:{...coords,name:nearSearch?displayName(origin):fallback};
  if(label)next.alias=label;
  dialog.close();
  if($('#renameForm'))rows($('#saved'),saved,true);
  closePanel();scrollTo(0,0);
  load(next,true,false,source,!!label);
 };
})();

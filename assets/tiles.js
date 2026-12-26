'use strict';
// A tap selects, a short hold lifts a tile. Leave ordinary swipes to the scroll view.
function sortableTiles(tiles,list,reorderTiles){
 let drag=null,blockTap=false;
 function finishDrag(commit=false){
  if(!drag)return;
  const d=drag;
  drag=null;
  clearTimeout(d.timer);
  cancelAnimationFrame(d.frame);
  if(!d.active)return;
  blockTap=true;
  tiles.classList.remove('dragging');
  for(const node of d.nodes)node.style.transform='';
  d.button.classList.remove('lifted');
  if(commit&&d.to!==d.from){
   const order=d.nodes.map(node=>node.dataset.field);
   order.splice(d.to,0,...order.splice(d.from,1));
   reorderTiles(order);
  }
 }
 function updateDrag(){
  const d=drag;
  const bounds=list.getBoundingClientRect();
  const edge=Math.min(48,bounds.height/5);
  const speed=Math.max(-12,Math.min(12,(d.y-Math.max(bounds.top+edge,Math.min(bounds.bottom-edge,d.y)))*.32));
  if(speed)list.scrollTop+=speed;
  const dx=d.x-d.startX,dy=d.y-d.startY+list.scrollTop-d.scroll;
  const origin=d.boxes[d.from];
  let nearest=Infinity,to=d.from;
  d.boxes.forEach((box,i)=>{
   const distance=Math.hypot(box.x-origin.x-dx,box.y-origin.y-dy);
   if(distance<nearest){nearest=distance;to=i}
  });
  if(to!==d.to){
   d.to=to;
   const order=d.nodes.slice();
   order.splice(to,0,...order.splice(d.from,1));
   order.forEach((node,i)=>{
    if(node===d.button)return;
    const start=d.boxes[d.nodes.indexOf(node)],end=d.boxes[i];
    node.style.transform='translate('+(end.x-start.x)+'px,'+(end.y-start.y)+'px)';
   });
  }
  d.button.style.transform='translate('+dx+'px,'+dy+'px)';
  d.frame=requestAnimationFrame(updateDrag);
 }
 function startDrag(target,point,touch){
  finishDrag();
  blockTap=false;
  const button=target.closest('[data-field]');
  if(!button)return;
  const nodes=[...tiles.children],from=nodes.indexOf(button);
  const d=drag={button,nodes,from,to:from,touch,startX:point.clientX,startY:point.clientY,x:point.clientX,y:point.clientY,scroll:list.scrollTop};
  function lift(){
   if(Math.abs(list.scrollTop-d.scroll)>3)return finishDrag();
   d.active=true;
   d.boxes=nodes.map(node=>node.getBoundingClientRect());
   tiles.classList.add('dragging');
   button.classList.add('lifted');
   updateDrag();
  }
  d.timer=setTimeout(lift,300);
  d.lift=lift;
 }
 function moveDrag(point,event){
  const d=drag;
  d.x=point.clientX;d.y=point.clientY;
  if(!d.active&&Math.hypot(d.x-d.startX,d.y-d.startY)>7){
   if(d.touch)return finishDrag();
   clearTimeout(d.timer);d.lift();
  }
  if(d.active&&event.cancelable)event.preventDefault();
 }
 tiles.addEventListener('touchstart',e=>{
  if(e.touches.length!==1)return finishDrag();
  startDrag(e.target,e.touches[0],true);
 },{passive:true});
 tiles.addEventListener('touchmove',e=>{
  if(drag?.touch)moveDrag(e.touches[0],e);
 },{passive:false});
 tiles.addEventListener('touchend',e=>{
  if(drag?.active&&e.cancelable)e.preventDefault();
  finishDrag(true);
 },{passive:false});
 tiles.addEventListener('touchcancel',()=>finishDrag());
 tiles.oncontextmenu=e=>e.preventDefault();
 tiles.onmousedown=e=>{if(e.button===0&&!drag)startDrag(e.target,e,false)};
 window.addEventListener('mousemove',e=>{if(drag&&!drag.touch)moveDrag(e,e)});
 window.addEventListener('mouseup',()=>{if(drag&&!drag.touch)finishDrag(true)});
 window.addEventListener('blur',()=>finishDrag());
 tiles.addEventListener('click',e=>{
  if(blockTap&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
  blockTap=false;
 },true);
 tiles.onkeydown=e=>{
  if(e.key==='Escape')return finishDrag();
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-2,ArrowDown:2}[e.key];
  if(!delta||drag)return;
  e.preventDefault();
  const nodes=[...tiles.children];
  const order=nodes.map(n=>n.dataset.field),from=nodes.indexOf(e.target.closest('[data-field]'));
  const columns=nodes.filter(n=>n.offsetTop===nodes[0].offsetTop).length;
  const to=from+(Math.abs(delta)===2?Math.sign(delta)*columns:delta);
  if(to<0||to>=order.length)return;
  order.splice(to,0,...order.splice(from,1));
  reorderTiles(order);
  e.target.focus();
 };
 return ()=>finishDrag();
}

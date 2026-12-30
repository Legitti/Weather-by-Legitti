'use strict';
// All timestamps below are wall-clock times in the forecast location.
function skyLight(model){
 // Only the live forecast follows the clock. Preview hours keep their own local date.
 const stamp=model===data?forecastWallTime():model.time;
 const minutes=t=>t?+t.slice(11,13)*60 + +t.slice(14,16):NaN;
 const daily=model.days.find(d=>d.date===stamp.slice(0,10))||model.days[0];
 const now=minutes(stamp),rise=minutes(daily.rise),set=minutes(daily.set);
 const valid=v=>Number.isFinite(v)&&v>=0&&v<1440;
 const known=valid(now)&&valid(rise)&&valid(set)&&rise!==set;
 const cycle=v=>(v+1440)%1440;
 const daylight=known?cycle(now-rise)<cycle(set-rise):!!model.day;
 const span=daylight?cycle(set-rise):cycle(rise-set);
 const arc=known?cycle(now-(daylight?rise:set))/span:.5;
 const nearest=Math.min(arc,1-arc)*span;
 const atRise=daylight?arc<.5:arc>=.5;
 const warm=known?Math.max(0,1-nearest/60):0;
 const phase=warm?(atRise?'dawn':'dusk'):daylight?'day':'night';
 const light=daylight?(.7+.3*Math.sin(Math.PI*arc))*(1-warm)+.5*warm:.5*warm;
 const x=daylight?630+380*arc:1010-380*arc;
 return {phase,light,warm,x,daylight,arc};
}
// Keep the particle clock and intensity continuous across rapid hour changes.
const weatherFlow={time:0,rain:0,snow:0};
let redrawSkyOnly;
function landscape(model){
 const c=document.querySelector('canvas');
 const {phase,light,warm,x,daylight,arc}=skyLight(model);
 let kind=model.sky[1];
 if(['sun','moon'].includes(kind))kind=daylight?'sun':'moon';
 if(['part','night'].includes(kind))kind=daylight?'part':'night';
 const amount=model.sky[2]||2;
 const cover=localStorage.cover||"Dynamic";
 document.documentElement.classList.toggle("cityHome",cover==="Skyline");
 document.documentElement.classList.toggle('dynamicHome',cover==='Dynamic');
 const lighting=cover==='Black'?[]:[phase,Math.round(light*80),Math.round(warm*60),Math.round(x/4)];
 const scene=[cover,...lighting,kind,amount,model.sky[0]].join('/');
 if(c.dataset.scene===scene)return;
 let previousSky=null;
 if(c.dataset.scene&&localStorage.motion!=='off'&&!reduced.matches){
  // Exclude the moving particles from the outgoing image.
  redrawSkyOnly?.();
  previousSky=layer();
  previousSky.getContext('2d').drawImage(c,0,0);
 }
 c.dataset.scene=scene;
 c.width=1200;c.height=900;
 function layer(){
  const surface=document.createElement('canvas');
  surface.width=1200;surface.height=900;
  return surface;
 }
 const base=layer(),clouds=layer();
 let g=base.getContext('2d');
 const gold='249,180,32',ice='211,224,237',blue='73,180,255';
 const cloudiness=({sun:0,moon:0,night:.35,part:.35,fog:.6,storm:1})[kind]??.84;
 const rain=kind==='rain'||kind==='storm',snow=kind==='snow',fog=kind==='fog';
 let seed=127;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const rgba=(rgb,a)=>'rgba('+rgb+','+a+')';
 function glow(cx,cy,w,h,rgb,opacity){
  g.save();g.translate(cx,cy);g.scale(w,h);
  const grad=g.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,rgba(rgb,opacity));grad.addColorStop(.5,rgba(rgb,opacity*.37));grad.addColorStop(1,rgba(rgb,0));
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
 }
 function dot(px,py,r,opacity){
  g.fillStyle=rgba('255,255,255',opacity);g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fill();
 }
 // Keep the text side dark and concentrate the light behind the weather symbol.
 glow(880,350,770,470,rain?blue:ice,(.035+light*.13)*(.6+cloudiness*.4));
 glow(x,490-185*light*(1-warm),540,390,gold,(.13+.28*light)*(1-cloudiness*.85));
 glow(x,510,865,165,gold,(.13*light+.66*warm)*(1-cloudiness*.62));
 if(warm)glow(x,505,395,56,gold,warm*.85);
 const stars=(1-light)*(1-cloudiness),points=[];
 for(let i=0;i<190*stars;i++){
  const px=rand()*1200,py=rand()*495,r=.6+rand()*1.7;
  points.push({x:px,y:py,r,phase:rand()*6.28,speed:1+rand()*2,alpha:stars*(.35+.65*rand())});
 }
 g=clouds.getContext('2d');
 if(cloudiness){
  for(let i=0;i<4;i++){
   const y=95+i*85+rand()*40,px=540+rand()*190;
   for(let j=0;j<12;j++){
    const dx=j*65-360;
    glow(px+dx,y+Math.sin(j*.7+i)*27+rand()*16,140+rand()*130,35+rand()*54,ice,(.04+.04*light)*cloudiness);
   }
   glow(px,y-28,660,96,'0,0,0',.87*cloudiness);
  }
 }
 g=layer().getContext('2d');
 // Reset the random stream so the same five ridgelines persist across all conditions.
 seed=127;
 for(let j=0;j<5;j++){
  g.beginPath();g.moveTo(0,900);
  let walk=0;
  for(let px=0;px<=1200;px+=2){
   walk=walk*.965+(rand()-.5)*8;
   const py=535+j*47+Math.sin(px/135+j*2)*45+Math.cos(px/57+j)*17+walk-100*Math.pow(px/1200,4);
   g.lineTo(px,py);
  }
  g.lineTo(1200,900);
  const v=Math.round([24,16,9,4,0][j]*(1+.75*light));
  g.fillStyle='rgb('+[v,v,v].join(',')+')';g.fill();
  if(j<3){
   g.save();g.clip();glow(x,470,610,175,gold,warm*.26/(j+1));g.restore();
   if(snow){g.strokeStyle=rgba(ice,.55/(j+1));g.lineWidth=5-j;g.stroke()}
   if(fog||snow||rain)glow(795,550+j*38,1100,65,ice,fog?.39:snow?.14:.05);
  }
 }
 // Bake the expensive ridges once. Only the sky layers and particles move.
 const mountains=g.canvas;
 // Alternate covers are rasterized once per forecast, behind the same moving weather.
 let coverImage;
 if(cover!=='Dynamic'){
  coverImage=layer();
  const ctx=coverImage.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,1200,900);
  ctx.scale(1200/360,1200/360);
  if(cover==='Skyline'){
   drawTampere(ctx,model,170,false,true);
   // Keep the text side dark and leave the tower against open sky.
   const veil=ctx.createLinearGradient(0,0,295,0);
   veil.addColorStop(0,'#000c');veil.addColorStop(.55,'#0006');veil.addColorStop(1,'#0000');
   ctx.fillStyle=veil;ctx.fillRect(0,0,360,270);
   const water=ctx.createLinearGradient(0,156,0,205);
   water.addColorStop(0,'#0000');water.addColorStop(.5,'#0008');water.addColorStop(1,'#000');
   ctx.fillStyle=water;ctx.fillRect(0,156,360,114);
  }else if(cover==='Aurora'){
   ctx.resetTransform();
   drawAurora(coverImage,{arc,day:daylight,cover:cloudiness,light,warmth:warm,phase,
    wet:rain||snow,fog,wind:Number(model.wind)||0});
   const veil=ctx.createLinearGradient(0,0,0,900);
   veil.addColorStop(0,'#0006');veil.addColorStop(.55,'#0002');veil.addColorStop(1,'#000');
   ctx.fillStyle=veil;ctx.fillRect(0,0,1200,900);
  }
 }
 g=c.getContext('2d');
 const mixed=model.sky[0]==='Sleet';
 const density=[0,.3,.62,1][amount];
 const targets={rain:rain?density:mixed?.32:0,snow:snow?density:0};
 const initial={rain:weatherFlow.rain,snow:weatherFlow.snow};
 const startClock=weatherFlow.time;
 const drops=Array.from({length:210},()=>{
  const depth=rand();
  return {x:rand()*1200,y:rand()*740,depth,phase:rand()*6.28,threshold:rand()*.84};
 });
 function ease(f){f=Math.min(1,f);return f*f*(3-2*f)}
 const shade=g.createLinearGradient(0,0,660,0);
 shade.addColorStop(0,'#0009');shade.addColorStop(1,'#0000');
 function paintSky(t,still){
  g.clearRect(0,0,1200,900);
  if(coverImage)g.drawImage(coverImage,0,0);
  else paintMountains(t,still);
  crossfade(t,still);
 }
 function paintMountains(t,still){
  g.drawImage(base,0,0);
  const wave=Math.sin(t*.38);
  glow(x+wave*60,480-150*light,430,200,gold,(.08+.05*wave)*(1-cloudiness));
  for(const star of points){
   const pulse=.6+.4*Math.sin(star.phase+star.speed*t);
   dot(star.x,star.y,star.r,star.alpha*pulse);
   if(star.r>2.1)glow(star.x,star.y,13,11,ice,.32*pulse*stars);
  }
  if(cloudiness){
   const drift=(t*(rain?24:11))%1200;
   g.drawImage(clouds,drift,0);g.drawImage(clouds,drift-1200,0);
  }
  // A quiet sky uses layered haze and backlit ridges instead of frozen particles.
  if(still&&(rain||snow)){
   const tint=snow?ice:blue;
   const strength=model.sky[0]==='Drizzle'?.55:1;
   glow(925,360,600,300,tint,(snow?.24:.17)*strength);
   glow(715,510,820,85,tint,.22*strength);
   for(let i=0;i<5;i++){
    glow(500+i*160,430+32*Math.sin(i*2),290,95,ice,.085*strength);
   }
   if(kind==='storm')glow(615,300,340,185,ice,.23);
  }
  if(!still&&kind==='storm'){
   // An infrequent local glow, with a slow fade and no full-screen flash.
   const pulse=Math.pow((1+Math.cos(t*.69))/2,14);
   g.globalAlpha=pulse;
   glow(630,305,290,245,ice,.23);
   g.strokeStyle=rgba(ice,.7);g.lineWidth=2.8;
   g.beginPath();g.moveTo(692,123);
   for(const [a,b] of [[636,210],[650,209],[586,318],[620,303],[549,470]])g.lineTo(a,b);
   g.stroke();g.globalAlpha=1;
  }
  g.drawImage(mountains,0,0);
  if(fog)for(let i=0;i<6;i++){
   glow(665+330*Math.sin(t*.17+i*3),330+i*42+12*Math.sin(t*.31+i),780,44,ice,.17);
  }
 }
 function crossfade(t,still){
  if(still)previousSky=null;
  if(previousSky){
   const blend=ease(t/.48);
   if(blend===1)previousSky=null;
   else{
    g.globalAlpha=1-blend;
    g.drawImage(previousSky,0,0);
    g.globalAlpha=1;
   }
  }
 }
 let lastTime=0;
 redrawSkyOnly=()=>paintSky(lastTime,false);
 function paint(t,still=false){
  lastTime=t;
  paintSky(t,still);
  const clock=weatherFlow.time=startClock+t;
  for(const type of ['rain','snow']){
   const target=targets[type],from=initial[type];
   const level=weatherFlow[type]=still?0:from+(target-from)*ease(t/(target>from?1.25:.65));
   if(!level||still)continue;
   const flake=type==='snow';
   g.lineCap='round';
   for(const p of drops){
    if(level<=p.threshold)continue;
    const speed=flake?44+p.depth*95:500*(1+p.depth);
    const y=(p.y+clock*speed)%740-50;
    const wind=flake?14*clock+23*Math.sin(p.phase+clock*.92):-.3*clock*speed;
    const px=((p.x+wind)%1200+1200)%1200;
    const fade=Math.min(1,Math.max(0,(670-y)/125))*ease((level-p.threshold)/.16);
    const a=fade*(.22+.61*p.depth);
    if(flake)dot(px,y,1.3+p.depth*3.5,a);
    else{
     const length=speed*.045;
     g.strokeStyle=rgba(blue,a*.86);g.lineWidth=1.1+p.depth*1.7;
     g.beginPath();g.moveTo(px,y);g.lineTo(px-length*.3,y+length);g.stroke();
    }
   }
  }
  g.fillStyle=shade;g.fillRect(0,0,1200,900);
 }
 animateSky(paint,rain?30:snow?24:12);
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let stopSky=()=>{},refreshSky=()=>{};
function animateSky(paint,fps){
 stopSky();
 let frame=0,previous=0,elapsed=0,wasStill;
 function step(now){
  if(now-previous>=1000/(elapsed<1.7?60:fps)-1){
   if(previous)elapsed+=Math.min(.1,(now-previous)/1000);
   previous=now;paint(elapsed);
  }
  frame=requestAnimationFrame(step);
 }
 function resume(){
  cancelAnimationFrame(frame);previous=0;
  const still=localStorage.motion==="off"||reduced.matches;
  if(still!==wasStill){
   paint(still?0:elapsed,still);
   wasStill=still;
  }
  if(!still&&!document.hidden&&document.querySelector('#panel').hidden)
   frame=requestAnimationFrame(step);
 }
 const observer=new MutationObserver(resume);
 observer.observe(document.querySelector('#panel'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',resume);
 reduced.addListener(resume);
 stopSky=()=>{
  observer.disconnect();cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',resume);reduced.removeListener(resume);
 };
 refreshSky=resume;resume();
}

// Northern lake cover adapted from New Tab by Legitti.
function drawAurora(sky,state){
 const {arc,day,cover,light,warmth,phase,wet,fog}=state;
 const clamp=v=>Math.min(1,Math.max(0,v));
 const shore=document.createElement('canvas');
 shore.width=sky.width;shore.height=sky.height;
 const w=sky.width,h=sky.height,horizon=Math.floor(.713*h);
 let seed=57013;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let ctx=sky.getContext('2d');
 function gradient(top,bottom,colors){
  const g=ctx.createLinearGradient(0,top,0,bottom);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
 }
 const overcast=clamp(cover*.85+((wet||fog) ? .25 : 0));
 const night=[[1,3,13],[5,18,42],[19,58,79],[63,110,118]];
 const noon=[[6,24,49],[19,71,107],[88,155,182],[238,218,170]];
 const dusk=phase==='dawn'?[[8,7,31],[62,50,94],[215,119,128],[255,205,142]]:[[8,8,28],[49,45,91],[190,88,87],[255,176,77]];
 const colors=night.map((row,i)=>{
  const rgb=row.map((v,j)=>v+(noon[i][j]-v)*light);
  const c=rgb.map((v,j)=>v+(dusk[i][j]-v)*warmth);
  const gray=c[1]*(wet ? .62 : .87);
  return 'rgb('+c.map((v,j)=>Math.round(v+(gray*[.78,.92,1.08][j]-v)*overcast)).join(',')+')';
 });
 ctx.fillStyle=gradient(0,horizon,colors);ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#e2f6ff';
 for(let i=0;i<950;i++){
  const x=rand()*w,y=rand()*horizon,r=(.35+rand()**5*1.65)*h/940;
  ctx.globalAlpha=(1-light)*(1-cover)*rand()*(1-y/horizon);
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 // Overlapping light curtains appear as the sky darkens.
 ctx.globalCompositeOperation='lighter';
 const strength=(1-light)*(1-warmth)*(1-overcast)**2;
 for(let k=0;k<3&&strength>.01;k++){
  const ribbon=gradient(-h*.33,0,['#00000000','#7651e519','#4194b73d','#2df5b292','#37f9bd00']);
  const step=Math.max(1,Math.floor(w/1600));
  for(let x=0;x<w;x+=step){
   const u=x/w,t=u*8+arc*4+k*.76;
   const y=h*(.24+k*.082+.095*Math.sin(t)+.031*Math.sin(t*2.7)+.008*Math.sin(t*5));
   ctx.globalAlpha=strength*(.32+.17*rand()+.17*Math.sin(32*t)+.12*Math.cos(8*t));
   ctx.save();ctx.translate(x,y);ctx.transform(1,0,.24-u*.5,1,0,0);
   ctx.fillStyle=ribbon;ctx.fillRect(0,-h*.33,step+.35,h*.33);ctx.restore();
  }
 }
 ctx.globalCompositeOperation='source-over';
 const x=w*(.12+.76*arc),y=h*(.58-.43*Math.sin(Math.PI*arc)),radius=Math.min(h,w)*.032;
 ctx.globalAlpha=(1-overcast)**2*(.12+.88*clamp((Math.abs(arc-.5)-.08)*5));
 const halo=ctx.createRadialGradient(x,y,0,x,y,h*.27);
 halo.addColorStop(0,day?'#ffd780cc':'#b4e5ff83');halo.addColorStop(1,'#ffffff00');
 ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
 ctx.fillStyle=day?'#fff2be':'#d7eaff';ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=1;
 ctx=shore.getContext('2d');
 function spruce(x,y,size){
  if(size>h*.1){
   ctx.fillRect(x-size*.009,y-size*.94,size*.018,size*.94);
   ctx.beginPath();
   for(let j=0;j<68;j++){
    const f=j/68,top=y-size*(1-f*.91),length=size*(.005+f*.115)*(.52+rand()*.65);
    for(const dir of [-1,1]){
     ctx.moveTo(x,top);
     for(let q=1;q<=9;q++){
      const v=q/9;
      ctx.lineTo(x+dir*length*v,top+length*(.55*v+(q%2 ? .18 : 0)+rand()*.13));
     }
     ctx.lineTo(x,top+size*.045);ctx.closePath();
    }
   }
   ctx.fill();return;
  }
  ctx.beginPath();ctx.moveTo(x,y-size);
  for(let side of [-1,1]){
   for(let j=0;j<7;j++){
    const i=side<0?j:6-j;
    const a=x+side*size*(.04+i*.018)*(.7+.4*rand()),b=y-size*(.74-i*.12);
    if(side>0)ctx.lineTo(x+(a-x)*.45,b);
    ctx.lineTo(a,b);
    if(side<0)ctx.lineTo(x+(a-x)*.45,b);
   }
   if(side<0)ctx.lineTo(x,y);
  }
  ctx.fill();
 }
 for(let layer=0;layer<4;layer++){
  ctx.fillStyle=['#13294177','#0c1c30b0','#081321ed','#03080e'][layer];
  for(let i=0;i<w;i+=2){
   const u=i/w,edge=Math.abs(2*u-1)**2;
   const rise=(3-layer)*(.022+.014*Math.sin(13*u+layer*2)+.005*Math.cos(45*u))+.061*edge;
   const top=horizon-h*rise;
   ctx.fillRect(i,top,2,horizon-top);
   if(layer>0)spruce(i,top+2,h*(.003+(.006+.019*edge)*rand())*layer);
  }
 }
 // Mirror the shoreline in broken strips, with wind controlling the ripples.
 const reflection=document.createElement('canvas');reflection.width=w;reflection.height=Math.ceil(h*.64);
 const mirror=reflection.getContext('2d');const crop=horizon-reflection.height;
 mirror.drawImage(sky,0,-crop);mirror.drawImage(shore,0,-crop);
 for(let i=0;i<h-horizon;i++){
  const depth=i/(h-horizon),dx=(rand()-.5)*(2+depth*35)*(1+state.wind/8);
  ctx.drawImage(reflection,0,Math.max(0,reflection.height-1-i*2.2),w,1,dx-Math.abs(dx),horizon+i,w+2*Math.abs(dx),1);
 }
 reflection.width=0;
 ctx.fillStyle=gradient(horizon,h,['#02111b55','#010912ad','#000']);ctx.fillRect(0,horizon,w,h-horizon);
 for(let i=0;i<650;i++){
  const v=rand(),u=rand();
  ctx.globalAlpha=(1-v)*rand()*.22;
  ctx.fillStyle=Math.abs(u-x/w)<.04?'#ffde98':'#9bc7dc';
  ctx.fillRect(w*u,horizon+(h-horizon)*v,rand()*w*.023,1);
 }
 ctx.globalAlpha=1;ctx.fillStyle='#010305';
 for(let i=0;i<85;i++){
  const u=rand()**2*.17;
  spruce((rand()<.5?u:1-u)*w,h*1.06,h*(.1+.63*rand())*(1-u*5));
 }
 const veil=ctx.createRadialGradient(w*.5,h*.47,0,w*.5,h*.47,w*.51);
 veil.addColorStop(0,'#0009');veil.addColorStop(.64,'#0004');veil.addColorStop(1,'#0000');
 ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
 sky.getContext('2d').drawImage(shore,0,0);shore.width=0;
}

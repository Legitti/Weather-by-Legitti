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
 return {phase,light,warm,x,daylight};
}
// Keep the particle clock and intensity continuous across rapid hour changes.
const weatherFlow={time:0,rain:0,snow:0};
let redrawSkyOnly;
function landscape(model){
 const c=document.querySelector('canvas');
 const {phase,light,warm,x,daylight}=skyLight(model);
 let kind=model.sky[1];
 if(['sun','moon'].includes(kind))kind=daylight?'sun':'moon';
 if(['part','night'].includes(kind))kind=daylight?'part':'night';
 const amount=model.sky[2]||2;
 const cover=localStorage.cover||"Dynamic";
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
   drawTampere(ctx,model,206,false);
   const veil=ctx.createLinearGradient(0,90,0,260);
   veil.addColorStop(0,'#0005');veil.addColorStop(.58,'#0007');veil.addColorStop(1,'#0002');
   ctx.fillStyle=veil;ctx.fillRect(0,0,360,270);
  }else if(cover==='Eclipse'){
   ctx.save();ctx.globalAlpha=.35+.55*light+.10*warm;
   const halo=ctx.createRadialGradient(350,265,186,350,265,300);
   for(const [at,color] of [[0,'#ffdd8e'],[.02,'#F9B420aa'],[.19,'#ec921333'],[1,'#0000']])halo.addColorStop(at,color);
   ctx.beginPath();ctx.rect(0,0,360,270);ctx.arc(350,265,186,0,2*Math.PI);
   ctx.fillStyle=halo;ctx.fill('evenodd');
   const fade=ctx.createLinearGradient(0,155,0,270);
   fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
   ctx.fillStyle=fade;ctx.fillRect(0,0,360,270);ctx.restore();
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

// A 360-unit waterfront panorama. Everything is drawn locally at the PNG scale.
function drawTampere(ctx,model,horizon,particles=true,home=false){
 const [,kind,strength=2]=model.sky;
 const wet=['snow','rain','storm'].includes(kind);
 const cloudy=wet||['cloud','fog'].includes(kind);
 const {phase,light:level,warm,daylight}=skyLight(model);
 const night=!daylight,dusk=warm>0;
 const dark=cloudy?['#090f19','#18202d','#384252']:['#070e22','#192942','#494961'];
 const bright=cloudy?['#253443','#617991','#b4c3ce']:['#1b436b','#609bcc','#f4d8a6'];
 const twilight=phase==='dawn'?['#28213b','#985c78','#ffbb77']:['#211b32','#854455','#ffa34e'];
 const channel=(color,k)=>parseInt(color.slice(k,k+2),16);
 const sky=dark.map((base,i)=>{
  const amount=warm*(cloudy ? .58 : 1);
  const rgb=[1,3,5].map(k=>{
   const ambient=channel(base,k)*(1-level)+channel(bright[i],k)*level;
   return Math.round(ambient*(1-amount)+channel(twilight[i],k)*amount);
  });
  return 'rgb('+rgb.join(',')+')';
 });
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const path=(d,c)=>{ctx.fillStyle=c;ctx.fill(new Path2D(d))};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 let seed=127;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 ctx.save();
 ctx.translate(0,horizon);
 const gradient=ctx.createLinearGradient(0,-horizon,0,0);
 gradient.addColorStop(0,'#000');gradient.addColorStop(home?.18:.38,'#06070c');
 gradient.addColorStop(home?.36:.64,sky[0]);gradient.addColorStop(home?.68:.84,sky[1]);gradient.addColorStop(1,sky[2]);
 rect(0,-horizon,360,horizon,gradient);
 if(warm){
  const x=phase==='dawn'?42:310;
  const glow=ctx.createRadialGradient(x,0,0,x,0,132);
  glow.addColorStop(0,'rgba(255,172,78,'+warm*.55+')');glow.addColorStop(1,'#ff994400');
  rect(0,-horizon,360,horizon,glow);
 }
 if(night&&!cloudy)for(let i=0;i<60;i++){
  const x=rand()*360,y=-40-rand()*102;
  if(x<176&&y<-72)continue;
  dot(x,y,.15+rand()*.36,'#dbe9ff91');
 }
 if(cloudy)for(let i=0;i<28;i++){
  const cx=rand()*360,cy=-32-rand()*57;
  ctx.beginPath();ctx.ellipse(cx,cy,20+rand()*67,rand()*6,0,0,Math.PI*2);
  ctx.fillStyle='#bdcad00c';ctx.fill();
 }
 // Distant ridge and apartment blocks.
 path('M0 -34 Q58 -41 125 -18 Q192 -12 255 -26 T360 -31 V0 H0Z','#10132966');
 for(let i=0;i<360;i+=6)rect(i,-9-rand()*19,7,30,'#17152277');
 const ink='#0b0b12',light='#ffbd60';
 function block(x,w,h,color=ink){
  rect(x,-h,w,h,color);
  for(let i=x+2;i<x+w-2;i+=3.8)for(let j=4;j<h-1;j+=4)
   rect(i,-j,1.35,2,rand()<(.53-.38*level)?light:'#ffffff16');
 }
 // Finlayson mill roofs and tapered brick chimneys.
 for(const [a,h] of [[24,60],[59,72],[84,49]]){
  ctx.save();ctx.translate(a,-h);
  path('M-3 72 L-1.6 0 H1.6 L3 72Z','#251617');
  rect(-2.2,0,4.4,2,ink);rect(-1.6,3,.7,h-8,'#da885a88');
  ctx.restore();
 }
 for(let a=-4;a<108;a+=16){
  block(a,16,22,'#25191a');
  path(`M${a} -22 l8 -5 8 5Z`,'#100e13');
 }
 // Cathedral spires and the stepped silhouette of Hotel Torni.
 path('M167 0V-21L173 -39L177 -23H183V-34L188 -55L193 -34V-23H197L201 -37L206 -21V0Z',ink);
 rect(187,-33,2,6,light);
 block(225,19,44);block(229,15,49);rect(225,-44,2,35,'#c7985555');
 // Näsinneula observation tower with an antenna and illuminated viewing decks.
 ctx.save();ctx.translate(home?306:290,0);
 if(home)ctx.scale(1,.91);
 path('M-3 0L-1.5 -77H1.5L3 0Z',ink);
 rect(-.55,-111,1.1,37,ink);dot(0,-111,1,'#ffbb44');
 rect(-1.4,-93,2.8,13,ink);
 path('M-6 -83H6L10 -78V-71L3 -66H-3L-10 -71V-78Z',ink);
 for(const y of [-78,-74])rect(-9,y,18,1,light);
 for(let a=-8;a<=8;a+=4)rect(a,-79,.6,7,ink);
 rect(-5,-63,10,2,ink);ctx.restore();
 // The distant riverbank shows through the arches. Keep foreground
 // buildings out of the channel and embed both ends in the quay.
 for(let a=0;a<360;a+=13)if(a<92||a>=182)block(a,14,6+rand()*8);
 rect(0,0,360,46,'#06070a');
 const bridge=new Path2D('M88 1V-8Q137 -14 188 -8V1H176 C174 -9 157 -9 155 1H151 C149 -11 129 -11 127 1H123 C121 -9 104 -9 102 1Z');
 ctx.fillStyle=ink;ctx.fill(bridge);
 ctx.strokeStyle='#ab815c88';ctx.lineWidth=.65;
 ctx.stroke(new Path2D('M89 -8Q137 -14 187 -8'));
 for(const x of [100,113,126,139,152,165,178]){
  const y=-11+Math.pow((x-138)/50,2)*3;
  rect(x,y-2.7,.55,3,ink);
  if(night||dusk){
   const lamp=ctx.createRadialGradient(x,y-3,0,x,y-3,3.8);
   lamp.addColorStop(0,'#ffc06155');lamp.addColorStop(1,'#ffb04000');
   rect(x-4,y-7,8,8,lamp);
  }
  dot(x,y-3,.65,night||dusk?light:'#c8ab81');
 }
 rect(82,-3,20,4,ink);rect(176,-3,20,4,ink);
 // Reflect the actual shoreline in rippled strips at both preview and export scales.
 const scale=ctx.canvas.width/360;
 for(let row=0;row<64;row++){
  const y=row*.625,shift=(rand()-.5)*(2+y*.38);
  ctx.globalAlpha=(1-y/40)*(.23+rand()*.42);
  ctx.drawImage(ctx.canvas,0,(horizon-1-y*2)*scale,360*scale,scale,shift,y,360,.68);
 }
 for(let i=0;i<240;i++){
  const y=rand()*35;
  ctx.globalAlpha=(1-y/35)*rand()*.52;
  rect(rand()*360,y,1+rand()*6,.35+rand()*.4,'#acc8ed88');
 }
 ctx.globalAlpha=1;
 const fade=ctx.createLinearGradient(0,4,0,44);
 fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');rect(0,4,360,42,fade);
 if(wet&&particles)for(let i=0;i<55*strength;i++){
  const a=rand()*360,b=-95+rand()*107;
  if(kind==='snow')dot(a,b,rand()*.95,'#ffffffaa');
  else path(`M${a} ${b}l-1.5 5h.5Z`,'#e3efff52');
 }
 ctx.restore();
}

// The disk is baked on black for additive blending. Only the stars
// that separate from the disk during approach need individual positions.
function flightGrains(random,compact){
 const spread=()=>random()+random()+random()-1.5;
 const brush=color=>{
  const tile=solarCanvas(48,48),c=tile.getContext('2d');
  const tint=c.createRadialGradient(24,24,0,24,24,24);
  tint.addColorStop(0,color);tint.addColorStop(.32,color+'70');tint.addColorStop(1,color+'00');
  c.fillStyle=tint;c.fillRect(0,0,48,48);
  return tile;
 };
 const grains=[],dust=['#8aabff','#ffd8af','#f98da9','#667def','#190e27'].map(brush);
 for(let i=0;i<(compact?350:700);i++){
  const r=.036+.86*random()**1.25;
  const a=(i%2)*Math.PI-3.8*Math.log(r+.17)+.10*Math.sin(23*r)+
   (i%7===0?1.15:0)+spread()*.26;
  const ink=r<.23?1:i%11===0?2:i%3===0?3:0;
  grains.push({x:r*Math.cos(a),y:r*Math.sin(a),ink,depth:(i%79)/79});
 }
 return {grains,dust};
}

// The star field is projected around the vanishing point. Differential
// rotation bends the trails more strongly near the gravitational lens.
function flightSky(ctx,w,h,compact){
 let seed=59137;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const stars=Array.from({length:compact?420:780},()=>({
  angle:random()*Math.PI*2,depth:random(),weight:.35+random()**2,blue:random()>.32
 }));
 const reach=Math.hypot(w,h),size=Math.min(w,h);
 let texture,visibleAt;
 function glow(x,y,r,color,strength=1){
  if(r<=0||strength<=0)return;
  ctx.save();ctx.globalAlpha*=strength;
  const light=ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);light.addColorStop(.17,color+'91');
  light.addColorStop(.48,color+'2a');light.addColorStop(1,color+'00');
  ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 }
 function galaxy(x,y,r,tilt,spin,aspect,dive=0){

  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.globalCompositeOperation='lighter';
  ctx.scale(1,aspect);
  glow(0,0,r*.97,'#92446c',.44);
  ctx.save();ctx.rotate(spin);
  ctx.globalAlpha*=.82;
  // Never stall ignition for network or decoding. Fade in a late disk.
  if(flightBackdrop?.ready){
   const now=performance.now();
   visibleAt??=now;
   ctx.save();ctx.globalAlpha*=Math.min(1,(now-visibleAt)/90);
   ctx.drawImage(flightBackdrop.image,-r,-r,2*r,2*r);
   ctx.restore();
  }
  // Resolve the disk into individual stars at different distances. Nearby
  // grains overtake the camera while the core stays fixed on the new Sun.
  if(dive>0){
   texture??=flightGrains(random,compact);
   const opacity=ctx.globalAlpha*Math.min(1,dive*7);
   for(const grain of texture.grains){
    const depth=1-dive*(.32+grain.depth*1.39);
    if(depth<.06)continue;
    const x=grain.x*r/depth,y=grain.y*r/depth;
    if(x*x+y*y>reach*reach)continue;
    const radius=Math.min(32,(1.4+grain.depth*3.2)/depth);
    ctx.globalAlpha=opacity*Math.min(1,depth*4);
    ctx.drawImage(texture.dust[grain.ink],x-radius,y-radius,2*radius,2*radius);
    ctx.fillStyle=grain.ink===1?'#ffe4b2':'#d3eaff';
    ctx.fillRect(x,y,radius*.29,radius*.29);
   }
  }
  ctx.restore();
  glow(0,0,.39*r,'#ffaa55',.64);
  ctx.scale(1,1/Math.sqrt(aspect));
  glow(0,0,.21*r,'#ffbe93',.78);glow(0,0,.071*r,'#fff4d7');
  ctx.scale(1,.065);glow(0,0,.38*r,'#ffdfb2',.63);
  ctx.restore();
 }
 // Travel at constant screen speed from ignition to the lower corners.
 // The bright rim and the refracted trails follow the same ellipse.
 const rim=.89,waveAspect=.88,stretchY=1/(waveAspect*waveAspect)-1;
 const waveRadius=(y,phase)=>size*.063+Math.hypot(w/2,(h-y)/waveAspect)*phase/rim;
 const waveOpacity=phase=>1-phase*phase*(3-2*phase);
 function field(cx,cy,travel,warp,twist,phase){
  const outbound=phase!==undefined;
  const front=outbound&&phase<1?waveRadius(cy,phase)*rim:0;
  const refraction=front?warp*waveOpacity(phase):0;
  const strength=ctx.globalAlpha;
  const stretch=1-warp*(outbound?.68:.42);
  const far=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))/stretch+3;
  const left=-cx-8,right=w-cx+8,top=-cy-8,bottom=h-cy+8;
  ctx.save();ctx.translate(cx,cy);
  for(const star of stars){
   const z=(star.depth+travel+1)%1,r=z*z*reach;
   if(r>far)continue;
   const arc=twist/(1+8*(r/size)**2),a=star.angle+arc;
   const dx=Math.cos(a),dy=Math.sin(a);
   const d=star.weight*(.55+z);
   const alpha=strength*Math.min(1,(.24+z)*star.weight*Math.min(1,z*9));
   if(warp<.025){
    const x=dx*r,y=dy*r;
    if(x<left||x>right||y<top||y>bottom)continue;
    ctx.globalAlpha=alpha;
    ctx.fillStyle=star.blue?'#b7d7ff':'#ffe4c7';
    ctx.fillRect(x,y,d,d);continue;
   }
   const lens=warp*size*.085*Math.exp(-r/size*3);
   // Refract starlight at the moving front. The outer limb compresses
   // approaching rays, then releases them as long streaks behind the ship.
   const delta=front?(r*Math.sqrt(1+stretchY*dy*dy)-front)/(.16*front):0;
   const pulse=front?refraction*Math.exp(-delta*delta):0;
   const end=r*(1+.13*pulse)+lens,tail=stretch*r+lens;
   const bend=arc*.72*warp+pulse*dx*.13;
   const x0=dx*end,y0=dy*end,x1=dx*(tail+end)/2-dy*end*bend*.28,y1=dy*(tail+end)/2+dx*end*bend*.28;
   const x2=Math.cos(a+bend)*tail,y2=Math.sin(a+bend)*tail;
   // A quadratic stays inside its control triangle, including curved trails
   // with both endpoints outside. The margin covers the widest glow.
   if((x0<left&&x1<left&&x2<left)||(x0>right&&x1>right&&x2>right)||
      (y0<top&&y1<top&&y2<top)||(y0>bottom&&y1>bottom&&y2>bottom))continue;
   ctx.globalAlpha=alpha;
   ctx.strokeStyle=star.blue?'#b7d7ff':'#ffe4c7';
   ctx.lineWidth=d;ctx.beginPath();ctx.moveTo(x0,y0);
   ctx.quadraticCurveTo(x1,y1,x2,y2);
   ctx.stroke();
   if(outbound&&star.weight>1.04){
    ctx.globalAlpha*=warp*.18;
    ctx.lineWidth=d*4;ctx.strokeStyle=star.blue?'#408bff':'#ff8158';ctx.stroke();
   }
  }
  ctx.restore();
 }
 // A pressure front moves out through the star field at ignition. Split
 // the bright rim into warm and cool edges, then let it pass the camera.
 function impulse(x,y,boost,phase){
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha=boost;
  glow(0,0,size*.68,'#436dff',.48);
  if(phase<1){
   const r=waveRadius(y,phase);
   const wave=ctx.createRadialGradient(0,0,0,0,0,r);
   for(const [at,color] of [[0,'#10285900'],[.60,'#4171e90b'],[.83,'#719fff3d'],
    [.88,'#b1f4ffa1'],[rim,'#fff5d9c4'],[.904,'#ff879940'],[1,'#ffc9be00']])wave.addColorStop(at,color);
   ctx.save();ctx.scale(1,waveAspect);ctx.globalAlpha*=waveOpacity(phase);
   ctx.fillStyle=wave;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
  }
  ctx.scale(1,.025);glow(0,0,size*.68,'#83bfff',.86);
  ctx.restore();
 }
 let drawSun;
 function lens(...args){
  drawSun??=solarLens(compact);
  drawSun(ctx,...args);
 }
 // Follow continuous logarithmic arcs through the exit. The tangent at
 // each end matches the next section, so the rays never fold across the core.
 const trails=stars.slice(0,compact?156:276);
 const groups=Array.from({length:8},()=>[]);
 function passage(x,y,u){
  const power=Math.sin(Math.PI*u)**2;
  if(power<.001)return;
  const warm=Math.min(1,Math.max(0,(u-.3)/.48));
  ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
  glow(0,0,size*.98,'#294cad',power*(.58-.33*warm));
  glow(0,0,size*.42,'#78beff',power*(.66-.46*warm));
  glow(0,0,size*.29,'#ffab68',warm*power*.66);
  for(const group of groups)group.length=0;
  for(const star of trails){
   const z=(star.depth+u*.77)%1;
   const strength=star.weight*Math.sin(z*Math.PI);
   if(strength<.06)continue;
   star.z=z;
   groups[(star.blue?0:4)+Math.min(3,Math.floor(strength*3.2))].push(star);
  }
  ctx.lineCap='round';
  for(let i=0;i<groups.length;i++){
   const light=i%4;
   ctx.beginPath();
   for(const star of groups[i]){
    const z=star.z,r=size*.038+reach*.73*z*z;
    const a=star.angle+u*.87-1.04*Math.log(r/size);
    const sweep=(.21+.26*power)*(1.15-.64*z);
    const end=r*(1+sweep),b=a-1.04*Math.log(1+sweep);
    const x0=r*Math.cos(a),y0=r*Math.sin(a),x1=end*Math.cos(b),y1=end*Math.sin(b);
    const d=sweep/3,e=d/(1+sweep);
    ctx.moveTo(x0,y0);
    ctx.bezierCurveTo(x0+d*(x0+1.04*y0),y0+d*(y0-1.04*x0),
     x1-e*(x1+1.04*y1),y1-e*(y1-1.04*x1),x1,y1);
   }
   ctx.strokeStyle=i<4?'#91c8ff':'#ffba85';
   ctx.lineWidth=.62+light*.31;
   ctx.globalAlpha=power*(.14+.16*light);
   ctx.stroke();
   ctx.lineWidth*=4.5;ctx.globalAlpha*=.14;ctx.stroke();
  }
  ctx.restore();
 }
 // Hot gas crosses in front of the shadow. Behind it, lensing lifts
 // the far side of the disk into two unequal arcs.
 function blackHole(x,y,r,time,alignment){
  if(r<.4)return;
  const strength=ctx.globalAlpha;
  const disk=()=>{ctx.translate(x,y);ctx.rotate(-.28+.06*Math.sin(time*2));ctx.scale(r,r)};
  ctx.save();disk();
  ctx.globalCompositeOperation='lighter';
  ctx.save();ctx.scale(1,.39);glow(0,0,4.8,'#da4112',.75);ctx.restore();
  glow(0,0,2.3,'#ff5823',.43);
  function ring(rx,ry,width,color,alpha,start=0,end=2*Math.PI){
   ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,start,end);
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.globalAlpha=alpha*strength;ctx.stroke();
  }
  // Doppler asymmetry and thin filaments in the bent far side.
  for(let i=0;i<66;i++){
   const k=i/66,f=(1-k)**2*(.64+.36*Math.sin(i*21+time*3));
   const rx=1.05+k*2.36,ry=1.02+k*.83;
   const head=Math.PI+(i*2.39+time*1.6/rx)%Math.PI;
   ring(rx,ry,.043,'#fe6020',f*.36,Math.PI,2*Math.PI);
   ring(rx,ry,.036,'#ffbb62',f*.56,head,Math.min(2*Math.PI,head+.71));
   ring(1.02+k*.86,1.02+k*.22,.023,'#fa4f20',f*.42,0,Math.PI);
  }
  if(alignment){
   ctx.restore();ctx.save();
   ctx.globalAlpha=strength*alignment.alpha;
   lens(x,y,alignment.sun,alignment.x,alignment.y,r*1.27,.51);
   disk();
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=strength;
  ctx.fillStyle='#020106';ctx.beginPath();ctx.arc(0,0,1.01,0,Math.PI*2);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  ring(1,1,.046,'#ff741c',.8);ring(1,1,.014,'#fff6c5',1);
  ctx.scale(1,.145);
  for(let i=0;i<96;i++){
   const k=i/96,rad=1.02+3.1*k,bright=(1-k)**2*(.72+.27*Math.cos(49*k+time*3));
   const drift=.023*Math.sin(i*2.31+time*2);
   const a=i*4.3-time*4/Math.pow(rad,1.5);
   const color=k<.16?'#ffcd82':k<.43?'#ff6e29':'#ff4816';
   ring(rad,rad+drift,.069,color,bright*.37,0,Math.PI);
   ring(rad,rad+drift,.048,'#ffcc8a',bright*.19,Math.PI*.55,Math.PI);
   // The shadow occludes the far half of the equatorial disk.
   const phase=(a+8*Math.PI)%(2*Math.PI);
   if(phase<Math.PI)ring(rad,rad,.042,color,bright*.63,phase,Math.min(Math.PI,phase+1.52));
  }
  ctx.globalAlpha=strength;glow(-1.32,.42,1.72,'#ffb04b',.86);
  glow(-1.45,.22,.95,'#fff4de',.77);
  ctx.restore();
 }
 return {glow,galaxy,field,blackHole,lens,passage,impulse};
}

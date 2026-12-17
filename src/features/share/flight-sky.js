// Build the stellar disk once per journey. The arms follow a logarithmic
// spiral, with small clusters, dark lanes and a much warmer central bulge.
function flightDisk(random,compact){
 const n=compact?560:840,layer=solarCanvas(n,n),g=layer.getContext('2d');
 const spread=()=>random()+random()+random()-1.5;
 const brush=color=>{
  const tile=solarCanvas(48,48),c=tile.getContext('2d');
  const tint=c.createRadialGradient(24,24,0,24,24,24);
  tint.addColorStop(0,color);tint.addColorStop(.32,color+'70');tint.addColorStop(1,color+'00');
  c.fillStyle=tint;c.fillRect(0,0,48,48);
  return tile;
 };
 const dust=['#8aabff','#ffd8af','#f98da9','#667def','#190e27'].map(brush);
 g.translate(n/2,n/2);g.scale(n/2,n/2);
 for(let pass=0;pass<3;pass++){
  g.globalCompositeOperation=pass===1?'source-over':'lighter';
  const count=[2100,1050,3500][pass];
  for(let i=0;i<count;i++){
   const r=.036+.86*random()**1.25;
   const a=(i%2)*Math.PI-3.8*Math.log(r+.17)+.10*Math.sin(23*r)+
    (i%7===0?1.15:0)+(pass===1?.21:0)+spread()*[.53,.15,.26][pass];
   const x=r*Math.cos(a),y=r*Math.sin(a);
   const extent=(.15+.85*random())*[.15,.082,.039][pass];
   const ink=pass===1?4:r<.23?1:i%11===0?2:i%3===0?3:0;
   g.globalAlpha=(1-r*r)*[.049,.42,.23][pass]*Math.min(1,.14+2*r);
   g.drawImage(dust[ink],x-extent,y-extent,2*extent,2*extent);
   if(pass!==2)continue;
   g.globalAlpha=(1-r*r)*(.11+random()*.72)*Math.min(1,.08+2.8*r);
   g.fillStyle=ink===1?'#ffe2be':ink===2?'#ffb3cf':'#bfdcff';
   for(let j=0;j<5;j++){
    const d=(.26+random()**5*1.65)*2/n;
    g.fillRect(x+spread()*.06,y+spread()*.06,d,d);
   }
  }
 }
 return layer;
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
 let texture;
 function glow(x,y,r,color,strength=1){
  if(r<=0||strength<=0)return;
  ctx.save();ctx.globalAlpha*=strength;
  const light=ctx.createRadialGradient(x,y,0,x,y,r);
  light.addColorStop(0,color);light.addColorStop(.17,color+'91');
  light.addColorStop(.48,color+'2a');light.addColorStop(1,color+'00');
  ctx.fillStyle=light;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();
 }
 function galaxy(x,y,r,tilt,spin,aspect,mirror){
  texture??=flightDisk(random,compact);
  ctx.save();ctx.translate(x,y);ctx.rotate(tilt);ctx.globalCompositeOperation='lighter';
  ctx.scale(1,aspect);
  glow(0,0,r*.97,mirror?'#405cc2':'#92446c',.44);
  ctx.save();ctx.scale(mirror?-1:1,1);ctx.rotate(spin);
  ctx.globalAlpha*=.82;ctx.drawImage(texture,-r,-r,2*r,2*r);
  ctx.restore();
  glow(0,0,.39*r,'#ffaa55',.64);
  ctx.scale(1,1/Math.sqrt(aspect));
  glow(0,0,.21*r,'#ffbe93',.78);glow(0,0,.071*r,'#fff4d7');
  ctx.scale(1,.065);glow(0,0,.38*r,'#ffdfb2',.63);
  ctx.restore();
 }
 function field(cx,cy,travel,warp,twist){
  const strength=ctx.globalAlpha;
  ctx.save();ctx.translate(cx,cy);
  for(const star of stars){
   const z=(star.depth+travel)%1,r=z*z*reach;
   const arc=twist/(1+8*(r/size)**2),a=star.angle+arc;
   const lens=warp*size*.085*Math.exp(-r/size*3);
   const end=r+lens,tail=(1-warp*.42)*r+lens;
   const bend=arc*.72*warp;
   const dx=Math.cos(a),dy=Math.sin(a);
   ctx.globalAlpha=strength*Math.min(1,(.24+z)*star.weight*Math.min(1,z*9));
   ctx.fillStyle=ctx.strokeStyle=star.blue?'#b7d7ff':'#ffe4c7';
   const d=star.weight*(.55+z);
   if(warp<.025){ctx.fillRect(dx*r,dy*r,d,d);continue}
   ctx.lineWidth=d;ctx.beginPath();ctx.moveTo(dx*end,dy*end);
   ctx.quadraticCurveTo(dx*(tail+end)/2-dy*end*bend*.28,dy*(tail+end)/2+dx*end*bend*.28,
    Math.cos(a+bend)*tail,Math.sin(a+bend)*tail);
   ctx.stroke();
  }
  ctx.restore();
 }
 // Hot gas crosses in front of the shadow. Behind it, lensing lifts
 // the far side of the disk into two unequal arcs.
 function blackHole(x,y,r,time){
  if(r<.4)return;
  const strength=ctx.globalAlpha;
  ctx.save();ctx.translate(x,y);ctx.rotate(-.28);ctx.scale(r,r);
  ctx.globalCompositeOperation='lighter';
  ctx.save();ctx.scale(1,.39);glow(0,0,4.8,'#da4112',.75);ctx.restore();
  glow(0,0,2.3,'#ff5823',.76);
  function ring(rx,ry,width,color,alpha,start=0,end=2*Math.PI){
   ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,start,end);
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.globalAlpha=alpha*strength;ctx.stroke();
  }
  for(let i=0;i<42;i++){
   const k=i/42,f=(1-k)**2*(.6+.4*Math.sin(i*21+time*4));
   ring(1.05+k*1.25,1.04+k*.54,.065,'#ff8128',f*.79,Math.PI,2*Math.PI);
   ring(1.02+k*.68,1.02+k*.19,.036,'#fa4f20',f*.51,0,Math.PI);
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  ctx.fillStyle='#020106';ctx.beginPath();ctx.arc(0,0,1.01,0,Math.PI*2);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  ring(1,1,.046,'#ff741c',.8);ring(1,1,.014,'#fff6c5',1);
  ctx.scale(1,.17);
  for(let i=0;i<96;i++){
   const k=i/96,rad=1.02+2.9*k,bright=(1-k)**2;
   const a=i*4.3-time*4/Math.pow(rad,1.5);
   const color=k<.16?'#ffcd82':k<.43?'#ff6e29':'#ff4816';
   ring(rad,rad,.075,color,bright*.36,0,Math.PI);
   // The shadow occludes the far half of the equatorial disk.
   const phase=(a+8*Math.PI)%(2*Math.PI);
   if(phase<Math.PI)ring(rad,rad,.042,color,bright*.63,phase,Math.min(Math.PI,phase+1.52));
  }
  ctx.globalAlpha=strength;glow(-1.32,.42,1.62,'#ffb04b',.82);
  ctx.restore();
 }
 return {glow,galaxy,field,blackHole};
}

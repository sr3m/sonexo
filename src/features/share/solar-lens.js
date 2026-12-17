// Inverse point-mass lens equation in the image plane. Sample only the
// locally painted solar layers, never album artwork or the visible screen.
function solarLens(compact){
 const side=compact?192:320;
 const texture=solarCanvas(256,256),source=texture.getContext('2d',{willReadFrequently:true});
 const sprite=solarCanvas(side,side),pen=sprite.getContext('2d');
 const frame=pen.createImageData(side,side),out=frame.data;
 let pixels,hasSurface=false,blocked=false;
 function sample(){
  if(hasSurface||blocked)return;
  if(solarLayers){
   source.clearRect(0,0,256,256);
   for(const layer of [solarLayers[0],solarLayers.at(-1)])source.drawImage(layer,0,0,256,256);
   hasSurface=true;
  }else if(!pixels){
   // The worker may still be preparing the Sun when a visitor goes back.
   const sun=source.createRadialGradient(122,118,0,128,128,96);
   sun.addColorStop(0,'#ffffdc');sun.addColorStop(.67,'#ffb228');sun.addColorStop(1,'#ff5a1200');
   source.fillStyle=sun;source.fillRect(0,0,256,256);
  }else return;
  try{pixels=source.getImageData(0,0,256,256).data}catch{blocked=true}
 }
 return function draw(ctx,x,y,r,dx,dy,einstein,twist){
  if(r<1||ctx.globalAlpha<.005)return;
  sample();
  if(blocked||einstein<.1){
   const half=r*128/73;
   ctx.drawImage(texture,x+dx-half,y+dy-half,half*2,half*2);
   return;
  }
  const extent=einstein+Math.hypot(dx,dy)+1.77*r,step=extent*2/side;
  const mass=einstein*einstein,scale=73/r;
  out.fill(0);
  // Map both the primary and inverted images onto the same photosphere.
  // The source moves behind the lens and the two arcs join at alignment.
  for(let j=0,k=0;j<side;j++){
   const v=(j+.5)*step-extent;
   for(let i=0;i<side;i++,k+=4){
    const u=(i+.5)*step-extent;
    const d=u*u+v*v+.001,bend=1-mass/d;
    const a=twist*mass/(mass+d);
    const f=bend*scale/(1+.5*a*a);
    const sx=Math.floor(128+(u-a*v)*f-dx*scale);
    if(sx<0||sx>=256)continue;
    const sy=Math.floor(128+(v+a*u)*f-dy*scale);
    if(sy<0||sy>=256)continue;
    const offset=(sy*256+sx)*4;
    if(!pixels[offset+3])continue;
    // A cooler receding limb and a brighter approaching limb.
    const shift=mass/(d+mass)*u/extent;
    out[k]=pixels[offset];out[k+1]=pixels[offset+1]*(1-shift*.84);
    out[k+2]=pixels[offset+2]-shift*145;out[k+3]=pixels[offset+3];
   }
  }
  pen.putImageData(frame,0,0);
  ctx.drawImage(sprite,x-extent,y-extent,2*extent,2*extent);
 };
}

// Generate the two shared sprites offline with node scripts/planet-textures.mjs.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

let seed=3718;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const tau=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
function save(name,data,width,height,quality,alphaQuality){
 return sharp(data,{raw:{width,height,channels:4}}).webp({quality,alphaQuality,effort:6})
  .toFile(fileURLToPath(new URL('../src/assets/'+name+'.webp',import.meta.url)));
}

// A sheet of 32 small clusters. Interleaving them along the projected
// guide keeps pinpoints round even when the disk is nearly edge-on.
const tile=128,width=tile*8,height=tile*4,pixels=Buffer.alloc(width*height*4);
function star(x,y,strength,radius){
 const color=random()<.24?[255,214,174]:random()<.55?[163,199,255]:[238,241,255];
 const flare=radius>.91;
 const reach=Math.ceil(radius*(flare?7:4));
 for(let j=Math.floor(y)-reach;j<=y+reach;j++)for(let i=Math.floor(x)-reach;i<=x+reach;i++){
  if(i<0||j<0||i>=width||j>=height)continue;
  const dx=(i-x)/radius,dy=(j-y)/radius,d=dx*dx+dy*dy;
  let light=Math.exp(-1.4*d)+.16*Math.exp(-.12*d);
  if(flare)light+=.48*Math.exp(-.4*Math.sqrt(d)-Math.abs(dx*dy));
  const a=clamp(light*strength);
  if(a<.009)continue;
  const k=(i+width*j)*4,old=pixels[k+3]/255*(1-a),alpha=old+a;
  for(let c=0;c<3;c++)pixels[k+c]=(pixels[k+c]*old+color[c]*a)/alpha;
  pixels[k+3]=Math.round(255*alpha);
 }
}
for(let t=0;t<32;t++){
 const count=50+random()*60;
 for(let i=0;i<count;i++){
  const angle=tau*random(),r=.41*Math.sqrt(1-random()**.49);
  const x=t%8+.5+r*Math.cos(angle),y=Math.floor(t/8)+.5+r*Math.sin(angle);
  const light=random()**4;
  star(x*tile,y*tile,(.32+1.08*light)*(1-.58*r),
   .46+.46*random()+.42*light);
 }
}
await save('planet-dust',pixels,width,height,76,73);

// A shared 3 × 2 sheet of six rocks. Shade the normals of eroded, cratered
// height fields with a warm key light and a cooler, much fainter rim.
const field=Float32Array.from({length:65536},()=>random()-.5);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),k=i+256*j;
 const dx=x-i,dy=y-j,a=dx*dx*(3-2*dx),b=dy*dy*(3-2*dy);
 return ((1-a)*field[k&65535]+a*field[(k+1)&65535])*(1-b)+
  ((1-a)*field[(k+256)&65535]+a*field[(k+257)&65535])*b;
}
const side=96,rocks=new Uint8ClampedArray(side*side*6*4);
for(let n=0;n<6;n++){
 const offset=n*37,squeeze=.64+.29*random();
 const pits=Array.from({length:22},()=>({x:random()*1.6-.8,y:random()*1.6-.8,r:.055+random()**3*.21}));
 function height(x,y){
  const u=x+offset,v=y/squeeze;
  const outline=1-x*x-v*v+.43*noise(3*u,3*v)+.21*noise(5*u,5*v)+.1*noise(11*u,11*v);
  if(outline<=0)return 0;
  let h=.76*Math.sqrt(outline);
  for(let f=2;f<64;f*=2)h+=.47*noise(f*u,f*y)/f;
  for(const pit of pits){
   const d=((x-pit.x)**2+(y-pit.y)**2)/(pit.r*pit.r);
   if(d<1.6)h+=pit.r*(.19*Math.exp(-12*(d-.86)**2)-.57*clamp(1-d));
  }
  return Math.max(0,h);
 }
 const step=2.46/side;
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){
  const x=(i-side/2)*step,y=(j-side/2)*step,h=height(x,y);
  if(!h)continue;
  const a=(height(x-step,y)-height(x+step,y))/(2*step);
  const b=(height(x,y-step)-height(x,y+step))/(2*step);
  const length=Math.hypot(a,b,1);
  const diffuse=clamp((.46-.56*a-.7*b)/length)*clamp(.64-.43*x-.67*y);
  const rim=clamp((.94*a-.33*b-.24)/length)**2;
  const k=4*(i+(n%3)*side+(j+Math.floor(n/3)*side)*side*3);
  const albedo=.72+.4*random(),tint=10*(n%3-1);
  rocks[k]=albedo*(29+(219+tint)*diffuse+86*rim);
  rocks[k+1]=albedo*(33+200*diffuse+122*rim);
  rocks[k+2]=albedo*(47+(194-tint)*diffuse+166*rim);
  rocks[k+3]=255;
 }
}
await save('asteroids',rocks,side*3,side*2,86,92);

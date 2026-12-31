// Generate the two shared sprites offline with node scripts/planet-textures.mjs.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

let seed=3033072942;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const clamp=x=>Math.min(1,Math.max(0,x));
function save(name,data,width,height,quality,alphaQuality){
 return sharp(data,{raw:{width,height,channels:4}}).webp({quality,alphaQuality,effort:6})
  .toFile(fileURLToPath(new URL('../src/assets/'+name+'.webp',import.meta.url)));
}

// Four single pinpoints with tight cores. The map animates each grain
// independently and draws the sprite at the display's pixel density.
const colors=[[237,244,255],[159,202,255],[254,216,169],[200,188,248]];
const tile=32,width=tile*colors.length,pixels=Buffer.alloc(width*tile*4);
for(const [t,color] of colors.entries()){
 for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
  const r2=((x+.5-tile/2)**2+(y+.5-tile/2)**2)/(tile/2)**2;
  const k=4*(x+tile*t+y*width);
  pixels.set(color,k);
  pixels[k+3]=Math.round(255*clamp(1.21*Math.exp(-29*r2)+.14*Math.exp(-5*r2)));
 }
}
await save('planet-dust',pixels,width,tile,94,100);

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

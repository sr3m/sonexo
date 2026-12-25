// Bake the two transparent Discover textures offline with node scripts/orbit-dust.mjs.
import sharp from 'sharp';
import {dustColors,dustField} from '../src/features/account/orbit-dust.js';
import {fileURLToPath} from 'node:url';

for(const side of [384,640]){
 const image=new Float32Array(side*side*4);
 function paint(x,y,color,alpha){
  if(x<0||y<0||x>=side||y>=side)return;
  const p=(x+y*side)*4;
  for(let c=0;c<3;c++)image[p+c]+=(color[c]-image[p+c])*alpha;
  image[p+3]+=(1-image[p+3])*alpha;
 }
 for(const {r,a,size,ink,opacity} of dustField(side)){
  const x=(.5+r*Math.cos(a))*side,y=(.5+r*Math.sin(a))*side;
  const color=dustColors[ink];
  if(ink<3){
   const radius=size;
   for(let j=Math.floor(y-radius);j<y+radius;j++){
    for(let k=Math.floor(x-radius);k<x+radius;k++){
     const d=Math.hypot(k+.5-x,j+.5-y)/radius;
     if(d<1)paint(k,j,color,opacity*(d<.42?1-.6*d/.42:.4*(1-d)/.58));
    }
   }
   continue;
  }
  for(let j=Math.floor(y);j<y+size;j++){
   for(let k=Math.floor(x);k<x+size;k++){
    const w=Math.min(k+1,x+size)-Math.max(k,x);
    const h=Math.min(j+1,y+size)-Math.max(j,y);
    paint(k,j,color,opacity*w*h);
   }
  }
 }
 // Convert premultiplied channels to straight RGBA for WebP.
 const rgba=Buffer.alloc(image.length);
 for(let p=0;p<image.length;p+=4){
  const alpha=image[p+3];
  if(!alpha)continue;
  for(let c=0;c<3;c++)rgba[p+c]=Math.round(image[p+c]/alpha);
  rgba[p+3]=Math.min(255,2*Math.round(alpha*127.5));
 }
 await sharp(rgba,{raw:{width:side,height:side,channels:4}})
  .webp({quality:68,alphaQuality:100,effort:6})
  .toFile(fileURLToPath(new URL('../src/assets/orbit-dust-'+side+'.webp',import.meta.url)));
}

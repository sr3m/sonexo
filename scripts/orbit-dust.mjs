// Bake the two transparent Discover textures offline with node scripts/orbit-dust.mjs.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

for(const side of [384,640]){
 const image=new Float32Array(side*side*4);
 let seed=2145;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const angle=(i,r)=>i%4*Math.PI/2+.64+.39*(5+(r/.43-1)/.115);
 function paint(x,y,color,alpha){
  if(x<0||y<0||x>=side||y>=side)return;
  const p=(x+y*side)*4;
  for(let c=0;c<3;c++)image[p+c]+=(color[c]-image[p+c])*alpha;
  image[p+3]+=(1-image[p+3])*alpha;
 }
 const clouds=[[255,178,118],[200,166,246],[121,181,255]];
 for(let i=0;i<720;i++){
  const r=.045+.405*random(),a=angle(i,r)+(random()+random()-1)*.60;
  const radius=Math.min(.49-r,.014+.094*random()**2)*side;
  const color=clouds[r<.096?0:r<.24||random()<.20?1:2];
  const opacity=.045+.07*random();
  const x=(.5+r*Math.cos(a))*side,y=(.5+r*Math.sin(a))*side;
  for(let j=Math.floor(y-radius);j<y+radius;j++){
   for(let k=Math.floor(x-radius);k<x+radius;k++){
    const d=Math.hypot(k+.5-x,j+.5-y)/radius;
    if(d<1)paint(k,j,color,opacity*(d<.42?1-.6*d/.42:.4*(1-d)/.58));
   }
  }
 }
 const stars=[[179,214,255],[215,201,255],[255,228,185]];
 for(let i=0;i<(side===384?1050:2100);i++){
  const r=.04+.46*random(),a=angle(i,r)+.72*(random()+random()-1);
  const x=(.5+r*Math.cos(a))*side,y=(.5+r*Math.sin(a))*side;
  const size=(.65+random()**3*1.15)*side/(side===384?448:704);
  const opacity=(.18+random()*.62)*Math.min(1,(.5-r)*10);
  for(let j=Math.floor(y);j<y+size;j++){
   for(let k=Math.floor(x);k<x+size;k++){
    const w=Math.min(k+1,x+size)-Math.max(k,x);
    const h=Math.min(j+1,y+size)-Math.max(j,y);
    paint(k,j,stars[i%3],opacity*w*h);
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

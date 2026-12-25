// Bake one alpha mask for all map themes with node scripts/map-dust.mjs.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';

const width=1600,height=1000;
let seed=82319;
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const grid=Float32Array.from({length:65536},()=>random()-.5);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y),k=(i+j*256)&65535;
 const a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
 return ((1-u)*grid[k]+u*grid[(k+1)&65535])*(1-v)+
        ((1-u)*grid[(k+256)&65535]+u*grid[(k+257)&65535])*v;
}
function turbulence(x,y,octaves=7){
 let n=0,weight=1;
 for(let i=0;i<octaves;i++){
  n+=weight*noise(x,y);
  const next=x*1.66-y*1.22;
  y=y*1.66+x*1.22;
  x=next;
  weight*=.56;
 }
 return n;
}

// Warp two diffuse lanes around a clear area for the center cover and its labels.
const density=new Float32Array(width*height);
for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++,k++){
 const x=i/width-.5,y=j/height-.5;
 const warp=turbulence(4*x+19,3*y+4);
 const grain=turbulence(12*x+warp,8*y-warp);
 const offset=y-.79*x+.14*warp+.045*grain+.05*Math.sin(8*x+1);
 const lane=offset<0?-offset-.43:offset-.47;
 const cloud=Math.exp(-23*lane*lane);
 const thread=Math.exp(-65*Math.abs(lane+.075*grain));
 const light=turbulence(6*x+8+grain*.4,5*y+27+warp*.3);
 const rim=Math.min(1,Math.max(0,(x*x+y*y-.037)*8));
 const glow=(offset<0?.125:.09)*cloud+.13*thread;
 density[k]=rim*Math.min(.47,glow*Math.exp(1.65*light+.85*grain));
}

// Vary the size and density of the dust without adding a live particle system.
for(let i=0;i<5700;i++){
 const x=3+Math.floor(random()*(width-6)),y=3+Math.floor(random()*(height-6));
 const p=y*width+x;
 if(random()>.12+4*density[p])continue;
 const size=random()**4,r=.56+.62*size,power=.18+.6*size+random()*.22;
 for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
  const d=(dx*dx+dy*dy)/(r*r);
  density[p+dy*width+dx]+=power*(.9*Math.exp(-d*1.35)+.1*Math.exp(-d*.19));
 }
}

// Quantize only the mask. The browser supplies the color at display time.
const rgba=Buffer.alloc(width*height*4);
for(let i=0;i<density.length;i++)rgba[i*4+3]=Math.min(255,6*Math.round(42.5*density[i]));
await sharp(rgba,{raw:{width,height,channels:4}}).webp({lossless:true,effort:6})
 .toFile(fileURLToPath(new URL('../src/assets/map-dust.webp',import.meta.url)));

// Omit fine noise from the moving wisps and spread the grains into soft
// halos here so the browser can composite each arc without a blur filter.
const w=480,h=168,streams=Buffer.alloc(w*h*3*4);
for(let band=0;band<3;band++){
 const alpha=new Float32Array(w*h);
 const spine=x=>h*(.48+.12*Math.sin(5*x+band*2)+.06*Math.sin(11*x+band));
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const x=i/w,y=(j-spine(x))/h;
  const curl=y+.105*turbulence(5*x,3*y+band*6,4);
  const grain=turbulence(8*x+27,5*y+band*5,4);
  const rim=Math.sin(Math.PI*x)*Math.sin(Math.PI*j/h);
  alpha[j*w+i]=rim*Math.min(.20,Math.exp(grain*1.6)*(
   .065*Math.exp(-17*curl*curl)+.03*Math.exp(-90*(curl+.05*grain)**2)));
 }
 for(let i=0;i<190;i++){
  const t=(random()+random())/2;
  const x=Math.round(t*w),y=Math.round(spine(t)+h*(random()+random()-1)*.44);
  if(x<10||x>=w-10||y<10||y>=h-10)continue;
  const size=1.4+1.4*random()**4,power=.055+.14*random();
  for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){
   const d=(dx*dx+dy*dy)/(size*size);
   alpha[(y+dy)*w+x+dx]+=power*(Math.exp(-d)+.2*Math.exp(-d*.24));
  }
 }
 for(let i=0;i<alpha.length;i++)streams[4*(band*w*h+i)+3]=Math.min(255,4*Math.round(alpha[i]*64));
}
await sharp(streams,{raw:{width:w,height:h*3,channels:4}}).webp({lossless:true,effort:6})
 .toFile(fileURLToPath(new URL('../src/assets/dust-streams.webp',import.meta.url)));

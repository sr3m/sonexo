// Offline artwork for shared orbit cards. Run with node scripts/orbit-sky.mjs.
// The dialog and the public JPEG reuse the same small static background.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
const width=1200,height=760;
let seed=681253;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const values=Float32Array.from({length:65536},()=>random()-.5);
function noise(x,y){
 const i=Math.floor(x),j=Math.floor(y);
 const a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);
 const n=(i+256*j)&65535;
 return ((1-u)*values[n]+u*values[(n+1)&65535])*(1-v)+
  ((1-u)*values[(n+256)&65535]+u*values[(n+257)&65535])*v;
}
function cloud(x,y){
 let acc=0,w=1;
 for(let i=0;i<8;i++){
  acc+=w*noise(x,y);
  const tx=x*1.61-y*1.3;
  y=y*1.61+x*1.3;x=tx;w*=.62;
 }
 return acc;
}
const rgb=new Float32Array(width*height*3);
for(let y=0,k=0;y<height;y++)for(let x=0;x<width;x++){
 const u=(x-600)/540,v=(y-380)/540;
 const a=u*.922-v*.39,b=u*.39+v*.922;
 const d=Math.sqrt(a*a+b*b*2.74);
 const n=cloud(3*a+97,5*b+41),dust=cloud(8*a+n,12*b-n);
 const arm=Math.atan2(1.65*b,a)+2.55*d+.38*n;
 const lane=Math.abs(Math.sin(arm));
 const mist=Math.exp(-lane*lane*5.6-1.25*(d-.72)**2);
 const wisp=Math.exp(-14*Math.abs(lane-.23+n*.33+dust*.23));
 const strength=(.24+mist*.95+wisp*.52)*Math.exp(1.65*n+dust*.88)*Math.exp(-d*d*.6);
 const warm=.5+.5*Math.cos(arm-1.1+2.7*d+n);
 const red=Math.exp(-d*d*4.8)*1.2+warm*warm*strength;
 const blue=(1-.83*warm)*strength;
 const haze=Math.exp(-48*(b+.05*n)**2)*Math.exp(-a*a*1.6);
 rgb[k++]=3+red*68+blue*25+haze*65;
 rgb[k++]=5+red*19+blue*54+haze*25;
 rgb[k++]=15+red*24+blue*121+haze*19;
}
function light(x,y,power,r,flare){
 const n=3*Math.ceil(r)+(flare?12:0),warm=random();
 for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
  if(x+i<0||x+i>=width||y+j<0||y+j>=height)continue;
  const k=((y+j)*width+x+i)*3,d=(i*i+j*j)/(r*r);
  let l=power*(Math.exp(-d*2)+.12*Math.exp(-d*.18));
  if(flare)l+=power*(.28*Math.exp(-Math.abs(i)*1.65-Math.abs(j)*.28)+.48*Math.exp(-Math.abs(j)*1.4-Math.abs(i)*.16));
  rgb[k]+=l*(.62+.62*warm);rgb[k+1]+=l*.89;rgb[k+2]+=l*(1.5-.8*warm);
 }
}
for(let i=0;i<10500;i++){
 const r=random()**5;
 light(Math.floor(random()*width),Math.floor(random()*height),16+110*r,.44+r*.89,false);
}
for(let i=0;i<66;i++){
 light(Math.floor(random()*width),Math.floor(random()*height),90+152*random(),1+random()*2,i%3===0);
}
const buffer=Buffer.from(rgb.map(v=>255*(1-Math.exp(-v/255))));
await sharp(buffer,{raw:{width,height,channels:3}}).webp({quality:87}).toFile(fileURLToPath(new URL('../src/assets/orbit-sky.webp',import.meta.url)));

import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {galaxyCurve,galaxyLayout} from '../src/features/library/galaxy-layout.js';
import {orbitCardPoints,orbitCardLines,orbitCardSatellites} from '../src/features/share/orbit-data.js';
import {catalogTrack} from './galaxy-page.js';

const nebula=readFileSync(new URL('../src/assets/nebula-soft.webp',import.meta.url));
const orbitSky=readFileSync(new URL('../src/assets/orbit-sky.webp',import.meta.url));
// Static composite of the same corona and photosphere painted by paintSun.
const sun=readFileSync(new URL('../src/assets/orbit-sun.png',import.meta.url)).toString('base64');
const limit=2*1024*1024;
async function cover(url,fetchImage,side=300){
 if(!url)return;
 // Only bundled catalog URLs or validated Apple thumbnails. Never follow redirects.
 const response=await fetchImage(url,{redirect:'error',signal:AbortSignal.timeout(2400)});
 if(!response.ok||Number(response.headers.get('content-length'))>limit){
  await response.body?.cancel();
  return;
 }
 const chunks=[];
 let bytes=0;
 for await(const chunk of response.body){
  if((bytes+=chunk.length)>limit)return;
  chunks.push(chunk);
 }
 const raw=Buffer.concat(chunks);
 const kind=raw.toString('hex',0,4);
 if(!kind.startsWith('ffd8ff')&&kind!=='89504e47'&&kind!=='52494646')return;
 return sharp(raw,{limitInputPixels:16000000}).resize(side,side).jpeg({quality:88}).toBuffer();
}

export async function galaxyImage(data,card,fetchImage=fetch){
 // Bound image requests independently from the size of a shared library.
 const orbit=!!data.orbit;
 const layout=orbit?orbitCardPoints(data):null;
 const music=orbit?[...data.orbit,...data.albums]:null;
 const tracks=orbit?layout.map(([index])=>music[index]):[data[0],...data[1].map(e=>e[0])];
 const edges=orbit?[]:data[1];
 const {points,lead}=orbit?{points:layout.map(([,x,y])=>[x,y]),lead:-1}:galaxyLayout(data,card);
 const color=orbit?'#ff8626':card?.color||'#fa2848';
 const requests=new Map();
 const planets=tracks.map(track=>{
  const url=track[5]?'https://'+track[5].replace(/\/\d+x\d+bb\.(jpg|png|webp)$/i,'/300x300bb.$1'):catalogTrack(track)?.cover;
  if(!requests.has(url))requests.set(url,cover(url,fetchImage).catch(()=>null));
  return requests.get(url);
 });
 const {moons,guides}=orbitCardSatellites(layout||[]);
 // Reuse planet requests. A large orbit cannot start a fetch per moon.
 const thumbnails=new Map();
 let budget=8;
 for(const {id} of moons){
  if(!id||thumbnails.has(id))continue;
  const url=catalogTrack([id,''])?.cover;
  if(!url)continue;
  if(!requests.has(url)){
   if(!budget)continue;
   budget--;
   requests.set(url,cover(url,fetchImage,56).catch(()=>null));
  }
  thumbnails.set(id,requests.get(url));
 }
 const images=await Promise.all(planets);
 const svg=[`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="760" viewBox="0 0 240 152">
 <defs>
  <radialGradient id="shade"><stop stop-color="#11122b" stop-opacity=".23"/><stop offset="1" stop-color="#04050a" stop-opacity=".79"/></radialGradient>
  <radialGradient id="glow"><stop offset=".6" stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
 </defs>
 ${orbit?'':'<rect width="240" height="152" fill="url(#shade)"/>'}
`];
 if(!orbit)svg.push('<ellipse cx="120" cy="76" rx="97" ry="54" stroke="#fff" stroke-opacity=".2" stroke-dasharray="3 4" fill="none"/>');
 if(!orbit)for(let i=0;i<130;i++)svg.push(`<circle cx="${i*73%240}" cy="${(i*43+i*i)%152}" r="${.18+i%4*.08}" fill="#dae9ff" opacity=".55"/>`);
 edges.forEach((edge,i)=>{
  if(edge[5])svg.push(`<path d="${galaxyCurve(points[0],points[i+1])}" stroke="${lead===i+1?'#ffd372':color}" stroke-width="${lead===i+1?4:2.5}" fill="none"/>`);
 });
 // Draw the center last, as in the panel when two covers overlap.
 if(orbit){
  svg.push(`<defs>
   <radialGradient id="halo"><stop stop-color="#ffef96"/><stop offset=".28" stop-color="#ff8616" stop-opacity=".62"/><stop offset="1" stop-color="#f34808" stop-opacity="0"/></radialGradient>
   <radialGradient id="bloom"><stop offset=".47" stop-color="#76beff" stop-opacity=".68"/><stop offset="1" stop-color="#296aec" stop-opacity="0"/></radialGradient>
   <radialGradient id="limb" cx=".48" cy=".48" r=".53"><stop offset=".55" stop-color="#000220" stop-opacity="0"/><stop offset=".9" stop-color="#010118" stop-opacity=".32"/><stop offset="1" stop-color="#97daff" stop-opacity=".46"/></radialGradient>
   <linearGradient id="rim" x2=".6" y2="1"><stop stop-color="#fff9db"/><stop offset=".48" stop-color="#9bceff"/><stop offset="1" stop-color="#4261a1"/></linearGradient>
   <radialGradient id="flare"><stop stop-color="#fffddd"/><stop offset="1" stop-color="#ff8442" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="120" cy="76" r="66" fill="url(#halo)"/>
  <ellipse cx="120" cy="76" rx="85" ry="1.24" opacity=".68" fill="url(#flare)" transform="rotate(-8 120 76)"/>
  <g fill="none" stroke="#ff9548" stroke-opacity=".18" stroke-width="1.6">${orbitCardLines(layout)}</g>
  <g fill="none" stroke="#ffda92" stroke-opacity=".89" stroke-width=".38">${orbitCardLines(layout)}</g>`);
  for(const [,x,y,r] of layout){
   svg.push(`<circle cx="${x}" cy="${y}" r="${r*1.95}" fill="url(#bloom)"/>`);
  }
  svg.push(guides);
 }
 const order=orbit?[...tracks.keys()]:[...edges.map((_,j)=>j+1),0];
 for(const i of order){
  const center=!orbit&&!i;
  const [x,y]=points[i],r=orbit?layout[i][3]:center?27.6:i===lead?18:14.4;
  const img=images[i],hue=((tracks[i][1]||tracks[i][3]||tracks[i][0]).codePointAt(0)*27+i*59)%360;
  if(center)svg.push(`<circle cx="${x}" cy="${y}" r="42" fill="url(#glow)"/>`);
  svg.push(`<circle cx="${x}" cy="${y}" r="${r+.45}" fill="#090913" stroke="${center?color:i===lead?'#ffcc60':'#545461'}" stroke-width="${center||i===lead?1.2:.55}"/>`);
  if(img){
   svg.push(`<clipPath id="c${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
    <image x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" clip-path="url(#c${i})" xlink:href="data:image/jpeg;base64,${img.toString('base64')}"/>`);
  }else{
   svg.push(`<linearGradient id="p${i}" x2="1" y2="1"><stop stop-color="hsl(${hue},58%,61%)"/><stop offset="1" stop-color="hsl(${(hue+90)%360},58%,22%)"/></linearGradient>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#p${i})"/>`);
  }
  if(orbit)svg.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#limb)" stroke="url(#rim)" stroke-width=".54"/>`);
 }
 if(moons.length){
  svg.push('<defs><radialGradient id="pearl" cx=".32" cy=".26" r=".8"><stop stop-color="#fff7de"/><stop offset=".42" stop-color="#8bb7e5"/><stop offset="1" stop-color="#182c54"/></radialGradient>',
   '<clipPath id="moon"><circle r="1"/></clipPath>');
  const loaded=new Set();
  for(const [id,promise] of thumbnails){
   const image=await promise;
   if(!image)continue;
   loaded.add(id);
   svg.push(`<image id="m${id}" x="-1" y="-1" width="2" height="2" xlink:href="data:image/jpeg;base64,${image.toString('base64')}"/>`);
  }
  svg.push('</defs>');
  for(const {id,x,y,r,best} of moons){
   const rim=best?'#ffd063':'#bbdfff';
   svg.push(`<g transform="translate(${x} ${y}) scale(${r})"><circle r="1.97" fill="url(#bloom)"/><circle r="1.16" fill="#071123"/>`,
    loaded.has(id)?`<use xlink:href="#m${id}" clip-path="url(#moon)"/>`:'<circle r="1" fill="url(#pearl)"/>',
    `<circle r="1" stroke="${rim}" fill="none" stroke-width=".15"/></g>`);
  }
 }
 if(orbit)svg.push(`<image x="85" y="41" width="70" height="70" xlink:href="data:image/png;base64,${sun}"/>`);
 svg.push('</svg>');
 const jpeg=await sharp(orbit?orbitSky:nebula).resize(1200,760).flatten({background:'#0c0d16'})
  .composite([{input:Buffer.from(svg.join(''))}]).jpeg({quality:orbit?90:86}).toBuffer();
 return {jpeg,complete:images.every(Boolean)};
}

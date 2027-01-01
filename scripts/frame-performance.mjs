// Measure real automatic map draws, including stalls, with local artwork.
// Run on an idle machine with a 60 Hz or faster display. No production requests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,webkit} from 'playwright';
import {transformSync} from 'esbuild';
import {compile} from '../build.mjs';

const zoom=process.argv.includes('--zoom');
const files=compile({minify:!zoom}),origin='http://localhost';
const large=process.argv.includes('--large'),personal=large||zoom||process.argv.includes('--personal');
const albums=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url)));
const saved=personal?Array.from({length:large?Math.max(...albums.map(a=>a.tracks.length)):1},(_,i)=>
 albums.filter(a=>a.tracks[i]).map(a=>({a:a.url.split('/').pop(),t:a.tracks[i]}))).flat().slice(0,large?160:8):null;
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
// Only the local fixture impersonates a provider. The actual camera, its
// startup ramp, elapsed playback time and projection budget stay intact.
if(zoom){
 function playback(){
  let provider;
  Object.assign(youtubePlayback,{
   play(v,callbacks){provider=callbacks;callbacks.playing()},
   prepare(){return true},cancelPreparation(){},stop(){}
  });
  window.beginZoom=flat=>{
   automaticVideo.set(true);
   if(explorer3d.enabled===flat)$('explore3d').click();
   $('centerLoop').click();
   provider.progress(.42,180);
   $('saved').click();
   window.pauseZoom=()=>provider.pause();
  };
 }
 const minify=source=>transformSync(source,{minify:true,target:'esnext'}).code;
 files['assets/sonexo.js']=minify(files['assets/sonexo.js'].replace(/\}\)\(\);\s*$/,()=>';('+playback.toString()+')();\n})();'));
 files['assets/orbit-flight.js']=minify(files['assets/orbit-flight.js'].replace('scene.children[1].style.opacity=',
  'window.flightDraws.push(performance.now());scene.children[1].style.opacity='));
}
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',json:'application/json'};
const devices=[
 ['Desktop',1440,900,2,2],
 ['Phone',390,844,3,3],
 ['Tablet',820,1180,2,3],
 ['Wide',2056,1128,2,1]
];
function report(name,phase,draws){
 assert.ok(draws.length>1,phase+' did not draw');
 const gaps=draws.slice(1).map((t,i)=>t-draws[i]).sort((a,b)=>a-b);
 const fps=1000*gaps.length/(draws.at(-1)-draws[0]);
 const round=n=>+n.toFixed(1);
 console.log(name,phase,JSON.stringify({fps:round(fps),p95:round(gaps[Math.ceil(.95*gaps.length)-1]),
  max:round(gaps.at(-1)),over20ms:gaps.filter(d=>d>20).length,stalls:gaps.filter(d=>d>50).length}));
 if(fps<50)process.exitCode=1;
}
async function measure(browser,[name,width,height,deviceScaleFactor,rate]){
 const touch=width<1000;
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:touch,hasTouch:touch,
  reducedMotion:'no-preference',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 if(browser.browserType()===chromium){
  const session=await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate',{rate});
 }
 await page.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url()),key=url.pathname.slice(1)||'index.html';
  if(url.origin===origin&&Object.hasOwn(files,key))return route.fulfill({body:files[key],contentType:types[key.split('.').pop()]});
  if(req.resourceType()==='image')return route.fulfill({body:files['assets/sonexo-512.png'],contentType:'image/png'});
  return route.abort();
 });
 await page.addInitScript(saved=>{
  let seed=4137;
  Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  window.draws=[];window.flightDraws=[];window.scales=[];
  if(saved){
   localStorage.setItem('sonexo.v1.saved',JSON.stringify(saved));
   return;
  }
  // The map clears its surface once per projection. A timer or a browser
  // callback without a draw must never count as an animated frame.
  const proto=CanvasRenderingContext2D.prototype,clear=proto.clearRect;
  proto.clearRect=function(...args){
   if(this.canvas.className==='orbitSurfaceLayer')window.draws.push(performance.now());
   return clear.apply(this,args);
  };
 },saved);
 await page.goto(origin+'/#ejemplo=blinding-lights');
 if(personal){
  await page.waitForFunction(()=>!!document.querySelector('#saved').onclick);
  if(zoom){
   await page.waitForFunction(()=>window.beginZoom&&document.querySelector('#centerLoop'));
   await page.evaluate(flat=>window.beginZoom(flat),process.argv.includes('--flat'));
  }else await page.locator('#saved').evaluate(el=>el.click());
  await page.waitForFunction(()=>document.querySelector('#orbitSky')?.scene&&!document.querySelector('#orbitFlight'));
  assert.equal(await page.locator('#orbitSky').evaluate(sky=>sky.scene.songCount),large?160:8);
  // My Orbit uses the DOM. Only count a newly projected scene with a
  // different orbit time, excluding relayouts when a panel opens.
  await page.locator('#orbitSky').evaluate(sky=>{
   let scene=sky.scene;
   Object.defineProperty(sky,'scene',{configurable:true,get:()=>scene,set(next){
    if(next&&next.time!==scene?.time){
     window.draws.push(performance.now());
     if(window.beginZoom)window.scales.push(next.zoom);
    }
    scene=next;
   }});
  });
 }
 if(zoom){
  const label=[browser.browserType().name(),name,large?160:8,process.argv.includes('--flat')?'2D':'3D'].join(' ');
  report(label,'flight',await page.evaluate(()=>window.flightDraws));
  // The phone opens farther. Stop just above the normal overview cutoff
  // so that pause can also verify that the nearest moons come back.
  const ranges=[[1,.93],[.93,.8],[.8,.68]];
  if(width<=680)ranges.push([.68,.60]);
  await page.waitForFunction(target=>document.querySelector('#orbitSky').scene.zoom<target,ranges.at(-1)[1],{timeout:35000});
  const {draws,scales}=await page.evaluate(async()=>{
   const sky=document.querySelector('#orbitSky');
   if(!sky.scene.zooming||document.querySelector('.moonSlot:not(:has(.orbitNext,.sounding))'))
    throw Error('Secondary moons remained during expansion');
   if(sky.scene.batch){
    const dots=sky.querySelector('.planetDots'),path=dots.firstElementChild;
    const finger={bubbles:true,pointerType:'touch',pointerId:87,button:0};
    path.dispatchEvent(new PointerEvent('pointerdown',{...finger,buttons:1}));
    await new Promise(requestAnimationFrame);
    if(!dots.pointsList.length||!path.getAttribute('d'))throw Error('Planet disappeared during a tap');
    path.dispatchEvent(new PointerEvent('pointerup',finger));
   }
   window.pauseZoom();
   return {draws:window.draws,scales:window.scales};
  });
  for(const [from,to] of ranges){
   report(label,from+' → '+to,draws.filter((_,i)=>scales[i]<=from&&scales[i]>=to));
  }
  await page.waitForFunction(()=>!document.querySelector('#orbitSky').scene.zooming&&
   document.querySelector('.moonSlot:not([data-layer])')&&!document.querySelector('#orbitPlanets.batching'));
  await page.close();
  assert.deepEqual(errors,[]);
  return;
 }
 await page.waitForFunction(()=>window.draws.length>1,null,{timeout:12000});
 const planet=page.locator(personal?'#orbitPlanets > .orbitSong':'#plane .band .node').first();
 const position=()=>planet.evaluate(node=>{
  const {x,y}=node.getBoundingClientRect();
  return [x,y];
 });
 for(const panel of [false,true]){
  const before=await position();
  const start=await page.evaluate(()=>[performance.now(),window.draws.length]);
  if(panel)await page.locator('#mobileMore').evaluate(el=>el.click());
  await page.waitForTimeout(panel?3500:6000);
  const sample=await page.evaluate(([from,i])=>{
   const to=performance.now(),points=window.draws.slice(i),sheet=document.querySelector('.orbitSurfaceLayer');
   const intervals=points.map((t,j)=>t-window.draws[i+j-1]).sort((a,b)=>a-b);
   return {fps:+(points.length*1000/(to-from)).toFixed(1),p95:+intervals[Math.ceil(.95*points.length)-1]?.toFixed(1),
    stalls:intervals.filter(n=>n>50).length,mp:sheet?+(sheet.width*sheet.height/1e6).toFixed(2):undefined,
    effects:document.querySelector('main').dataset.effects||'off',panel:!!document.querySelector('#panel [data-action=customization]')};
  },start);
  console.log(browser.browserType().name(),name,large?'My Orbit 160':personal?'My Orbit':'Galaxy',panel?'menu':'map',JSON.stringify(sample));
  assert.equal(sample.panel,panel);
  assert.notDeepEqual(await position(),before,'The planet stopped moving');
  assert.ok(sample.fps>0&&Number.isFinite(sample.p95));
  if(sample.fps<=55)process.exitCode=1;
 }
 if(large){
  await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.batch&&document.querySelector('.planetDots').pointsList?.length);
  await page.locator('#cross').evaluate(el=>el.click());
  await page.waitForFunction(()=>!document.querySelector('#orbitSky').scene.batch&&
   !document.querySelector('.planetDots').pointsList.length&&document.querySelector('.orbitMarker')?.getClientRects().length);
 }
 await page.close();
 assert.deepEqual(errors,[]);
}
for(const engine of [chromium,webkit]){
 if(process.argv.includes('--chromium')&&engine!==chromium)continue;
 if(process.argv.includes('--webkit')&&engine!==webkit)continue;
 const browser=await engine.launch();
 try{
  for(const device of devices){
   if(process.argv.includes('--wide')&&device[0]!=='Wide')continue;
   if(process.argv.includes('--phone')&&device[0]!=='Phone')continue;
   await measure(browser,device);
  }
 }finally{await browser.close()}
}

// Measure real automatic map draws, including stalls, with local artwork.
// Run on an idle machine with a 60 Hz or faster display. No production requests.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,webkit} from 'playwright';
import {compile} from '../build.mjs';

const files=compile({minify:true}),origin='http://localhost';
const large=process.argv.includes('--large'),personal=large||process.argv.includes('--personal');
const albums=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url)));
const saved=personal?Array.from({length:large?Math.max(...albums.map(a=>a.tracks.length)):1},(_,i)=>
 albums.filter(a=>a.tracks[i]).map(a=>({a:a.url.split('/').pop(),t:a.tracks[i]}))).flat().slice(0,large?160:8):null;
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',png:'image/png',svg:'image/svg+xml',json:'application/json'};
const devices=[
 ['Desktop',1440,900,2,2],
 ['Phone',390,844,3,3],
 ['Tablet',820,1180,2,3],
 ['Wide',2056,1128,2,1]
];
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
  window.draws=[];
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
  await page.locator('#saved').evaluate(el=>el.click());
  await page.waitForFunction(()=>document.querySelector('#orbitSky')?.scene&&!document.querySelector('#orbitFlight'));
  assert.equal(await page.locator('#orbitSky').evaluate(sky=>sky.scene.songCount),large?160:8);
  // My Orbit uses the DOM. Only count a newly projected scene with a
  // different orbit time, excluding relayouts when a panel opens.
  await page.locator('#orbitSky').evaluate(sky=>{
   let scene=sky.scene;
   Object.defineProperty(sky,'scene',{configurable:true,get:()=>scene,set(next){
    if(next&&next.time!==scene?.time)window.draws.push(performance.now());
    scene=next;
   }});
  });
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
   await measure(browser,device);
  }
 }finally{await browser.close()}
}

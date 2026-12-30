// Local regression check. No requests reach production, providers or Speed Insights.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {gzipSync} from 'node:zlib';
import {setTimeout as wait} from 'node:timers/promises';
import {compile} from '../build.mjs';

const files=compile({minify:true});
const budgets={fcp:650,lcp:1250,cls:.025,interaction:160};
const desktopBudgets={fcp:500,lcp:1000,cls:.01,interaction:128};
const devices=[
 {name:'Desktop',viewport:{width:1440,height:900},touch:false},
 {name:'Mobile',viewport:{width:390,height:844},touch:true},
 {name:'Tablet',viewport:{width:820,height:1180},touch:true}
];
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',json:'application/json'};
const origin='http://localhost';
const browser=await chromium.launch();
const transfer=new Map();
async function measure({viewport,touch},rotating){
  const page=await browser.newPage({
   viewport,deviceScaleFactor:2,isMobile:touch,hasTouch:touch
  });
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const session=await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate',{rate:touch?3:2});
  await page.route('**/*',async route=>{
   const request=route.request(),url=new URL(request.url());
   const key=url.pathname.slice(1)||'index.html';
   if(url.origin===origin&&Object.hasOwn(files,key)){
    const body=files[key];
    // Per-resource latency and transfer estimate for a cold cache at 8 Mbps.
    if(!transfer.has(key))transfer.set(key,gzipSync(body).length/1000);
    await wait(70+transfer.get(key));
    return route.fulfill({body,contentType:types[key.split('.').pop()]||'application/octet-stream'});
   }
   if(request.resourceType()==='image'){
    await wait(180);
    return route.fulfill({body:files['assets/sonexo-512.png'],contentType:'image/png'});
   }
   return route.abort();
  });
  await page.addInitScript(()=>{
   let seed=4137;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const metrics=window.metrics={fcp:null,lcp:null,cls:0,interaction:null};
   const observe=(type,fn)=>new PerformanceObserver(list=>list.getEntries().forEach(fn))
    .observe({type,buffered:true,durationThreshold:16});
   observe('paint',e=>{if(e.name==='first-contentful-paint')metrics.fcp=e.startTime});
   observe('largest-contentful-paint',e=>{metrics.lcp=e.startTime});
   let first=0,last=0,score=0;
   observe('layout-shift',e=>{
    if(e.hadRecentInput)return;
    if(!score||e.startTime-last>=1000||e.startTime-first>=5000){
     first=e.startTime;score=0;
    }
    last=e.startTime;
    score+=e.value;
    metrics.cls=Math.max(metrics.cls,score);
   });
   observe('first-input',e=>{metrics.interaction=Math.max(metrics.interaction,e.duration)});
   observe('event',e=>{
    if(e.interactionId)metrics.interaction=Math.max(metrics.interaction,e.duration);
   });
  });
  await page.goto(origin+'/');
  await page.locator('.center .art img.ready').first().waitFor({timeout:5000});
  if(rotating){
   await page.locator('.orbitSurfaceLayer').waitFor({timeout:10000});
   await wait(4800);
  }else await wait(900);
  if(touch)await page.locator('#mobileSearch').tap({timeout:3000});
  else await page.keyboard.press('/');
  await page.locator('#matches .result').first().waitFor({timeout:3000});
  await page.locator('#query').pressSequentially('rock',{delay:120});
  await wait(350);
  await page.keyboard.press('Escape');
  if(!touch)await page.locator('#explore3d').click({timeout:3000});
  await wait(350);
  // Include a real song change and the next paint, with no live provider.
  const center=page.locator('.center .label strong').first();
  const previous=await center.textContent();
  if(touch)await page.locator('#home').tap({timeout:3000});
  else await page.locator('#home').click({timeout:3000});
  await page.waitForFunction(title=>{
   const next=document.querySelector('.center .label strong')?.textContent;
   return next&&next!==title&&document.querySelector('.center .art img.ready:not(.previousCover)');
  },previous,{timeout:5000});
  await wait(350);
  const metrics=await page.evaluate(()=>window.metrics);
  await page.close();
  assert.deepEqual(errors,[]);
  for(const name of Object.keys(budgets))assert.ok(Number.isFinite(metrics[name]),'Missing '+name);
  return metrics;
}
try{
 const runs=4;
 console.log('Local Chromium budgets (ms except CLS)',{desktop:desktopBudgets,touch:budgets});
 for(const device of devices){
  const samples=[];
  for(let i=0;i<runs;i++){
   const rotating=i%2===1;
   const sample=await measure(device,rotating);
   console.log(device.name,rotating?'rotating':'startup',sample);
   samples.push(sample);
  }
  const result={};
  for(const [name,max] of Object.entries(device.touch?budgets:desktopBudgets)){
   const values=samples.map(row=>row[name]).sort((a,b)=>a-b);
   const p75=values[Math.ceil(.75*runs)-1];
   result[name]=p75;
   if(p75>max){
    console.error(name+' local p75 '+p75+' exceeds '+max);
    process.exitCode=1;
   }
  }
  console.log(device.name,'local P75',result);
 }
}finally{await browser.close()}

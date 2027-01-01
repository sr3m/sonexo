// Check actual CSS and Web Animations clocks in a local production build.
// The fixture never connects to a provider or to a Sonexo account.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium,firefox,webkit} from 'playwright';
import {compile} from '../build.mjs';

const files=compile({minify:true}),origin='https://www.sonexo.app';
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',json:'application/json',png:'image/png'};
const albums=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url)));
const songs=Array.from({length:Math.max(...albums.map(a=>a.tracks.length))},(_,i)=>
 albums.filter(a=>a.tracks[i]).map(a=>({a:a.url.split('/').pop(),t:a.tracks[i]}))).flat();

async function check(browser,width,height,touch,count=8){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:touch?2:1,
  isMobile:touch,hasTouch:touch,reducedMotion:'no-preference',serviceWorkers:'block'});
 page.setDefaultTimeout(8000);
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url()),key=url.pathname.slice(1)||'index.html';
  if(url.origin===origin&&Object.hasOwn(files,key))return route.fulfill({body:files[key],contentType:types[key.split('.').pop()]});
  return route.abort();
 });
 await page.addInitScript(saved=>{
  localStorage.setItem('sonexo.v1.saved',JSON.stringify(saved));
  if(saved.length===8)localStorage.setItem('sonexo.v1.theme','"carina"');
 },songs.slice(0,count));
 await page.goto(origin+'/#ejemplo=blinding-lights');
 await page.waitForFunction(()=>!!document.querySelector('#saved').onclick);
 if(count===8){
  const palettes=await page.evaluate(async()=>{
   const root=document.documentElement,initial=root.dataset.theme;
   const sheet=document.querySelector('.starSheet');
   const layers=()=>[sheet.width,sheet.height,document.querySelectorAll('.sky img[src],.galacticMist img[src]').length];
   const colors=[],sizes=[layers()];
   for(const theme of ['trifid','classic','neon','carina']){
    root.dataset.theme=theme;
    await Promise.resolve();
    const dust=getComputedStyle(document.querySelector('main'),'::before');
    colors.push(dust.backgroundImage.split('linear-gradient')[0]);
    sizes.push(layers());
   }
   root.dataset.theme=initial;
   return {initial,colors,sizes};
  });
  assert.equal(palettes.initial,'carina');
  assert.deepEqual(palettes.sizes.slice(0,2),[[0,0,0],[0,0,0]]);
  assert.ok(palettes.sizes.slice(2).every(([w,h,n])=>w>0&&h===w*.6&&n===2));
  assert.ok(palettes.colors.every(colors=>colors.includes('radial-gradient')));
  assert.equal(new Set(palettes.colors).size,4,'Each theme needs its own dust accents');
 }
 const press=selector=>page.locator(selector).first().evaluate(el=>el.click());
 const cover=covered=>page.evaluate(covered=>document.dispatchEvent(
  new CustomEvent('sonexo:ios:display',{detail:{covered,saving:false}})),covered);
 const interrupt=()=>page.dispatchEvent('#orbitSun','pointerdown',{pointerType:'touch',pointerId:77,buttons:1});
 const pointer={pointerType:touch?'touch':'mouse',pointerId:91};
 const checkDust=async (parent,state='running')=>{
  const streams=await page.evaluate(()=>Array.from(document.querySelectorAll('.dustStream'))
   .filter(el=>el.getClientRects().length).map(el=>{
    const style=getComputedStyle(el),grains=el.matches('.front')?getComputedStyle(el,'::after'):null;
    return {host:el.parentElement.id,z:Number(style.zIndex),state:style.animationPlayState,
     period:parseFloat(style.animationDuration),density:Number(style.getPropertyValue('--density')),
     transparent:style.pointerEvents==='none'&&el.getAttribute('aria-hidden')==='true',
     grains:grains&&{state:grains.animationPlayState,period:parseFloat(grains.animationDuration)}};
   }));
  if(!parent)return assert.equal(streams.length,0);
  assert.ok(streams.length<=9);
  assert.equal(new Set(streams.map(s=>s.z)).size,3);
  assert.ok(streams.every(s=>s.period>=150&&s.density>0&&s.density<=.3&&(!s.grains||s.grains.period>=40)));
  assert.deepEqual(streams.filter(s=>s.host!==parent||!s.transparent||s.state!==state||s.grains&&s.grains.state!==state),[]);
 };
 const skyMotion=()=>page.evaluate(()=>{
  const styles=[getComputedStyle(document.querySelector('main'),'::before')];
  for(const selector of ['.twinkle','.shootingStar','.orbitDust']){
   const layer=document.querySelector(selector);
   if(layer)styles.push(getComputedStyle(layer));
  }
  return styles.map(style=>[style.animationName,style.animationPlayState,style.display]);
 });
 const sample=selector=>page.evaluate(selector=>{
  const sun=document.querySelector('#orbitSun');
  const {width,height}=sun.getBoundingClientRect();
  const layers=[...sun.querySelectorAll('canvas')];
  if(selector)layers.push(document.querySelector(selector));
  return {width,height,clocks:layers.map(layer=>{
   const animation=layer.getAnimations()[0];
   return [animation?.playState,animation?.currentTime];
  })};
 },selector);
 async function advancing(selector){
  const a=await sample(selector);
  assert.equal(a.clocks.length,selector?7:6);
  assert.ok(a.width>0&&Math.abs(a.width-a.height)<1,'Sun must stay round and visible');
  await page.waitForFunction(({selector,clocks})=>{
   const layers=[...document.querySelectorAll('#orbitSun canvas')];
   if(selector)layers.push(document.querySelector(selector));
   return layers.every((layer,i)=>{
    const animation=layer.getAnimations()[0];
    return animation?.playState==='running'&&animation.currentTime>clocks[i][1]+80;
   });
  },{selector,clocks:a.clocks});
 }
 async function holdVolume(selector){
  // Exercise the actual player events without opening a media session.
  const slider=page.locator('#volumeLevel');
  await slider.dispatchEvent('pointerdown',{...pointer,buttons:1});
  await slider.dispatchEvent('input');
  await advancing(selector);
  await slider.dispatchEvent('pointerup',pointer);
 }
 if(!touch&&count<=8)await press('#explore3d');
 await checkDust('plane');
 await page.dispatchEvent('#stage','gesturestart');
 await checkDust('plane','paused');
 assert.equal(await page.locator('#stage').evaluate(el=>el.matches('.gesturing')),true);
 await cover(true);await cover(false);
 assert.equal(await page.locator('#stage').evaluate(el=>el.matches('.gesturing,.quickMap')),false);
 await press('#saved');
 await page.locator('#orbitSun canvas:nth-child(6)').waitFor({state:'attached'});
 await page.waitForFunction(()=>!document.querySelector('#orbitFlight'));
 await advancing();
 if(count===160){
  const dots=page.locator('#orbitWires .orbitDots');
  const parent=await dots.evaluate(el=>{
   const points=el.pointsList;
   if(!points?.length||!el.getAttribute('d')||points.some(p=>p.row.best))return null;
   return points[0].row.parent;
  });
  assert.ok(Number.isInteger(parent),'Secondary moons must be selectable at normal zoom');
  const host=page.locator('#orbitPlanets > [data-point="'+parent+'"]');
  const finger={pointerType:'touch',pointerId:78};
  await host.dispatchEvent('pointerdown',{...finger,buttons:1});
  await page.waitForFunction(i=>document.querySelector('#orbitPlanets > [data-point="'+i+'"]')?.moons?.slots.size>1,parent);
  assert.ok(await dots.evaluate((el,i)=>!el.pointsList.some(p=>p.row.parent===i),parent));
  await host.dispatchEvent('pointerup',finger);
  await page.waitForFunction(i=>document.querySelector('.orbitDots').pointsList.some(p=>p.row.parent===i),parent);
 }
 // Zoom the whole Sun without resizing the six textures or shifting the rays.
 const sunGeometry=()=>page.locator('#orbitSun').evaluate(sun=>{
  const layers=[...sun.querySelectorAll('canvas')];
  const disk=sun.getBoundingClientRect(),corona=layers[0].getBoundingClientRect();
  return {sizes:layers.map(c=>[c.offsetWidth,c.offsetHeight]),diameter:disk.width,
   offset:Math.hypot(corona.x+corona.width/2-disk.x-disk.width/2,corona.y+corona.height/2-disk.y-disk.height/2),
   scale:corona.width/disk.width};
 });
 const initial=await sunGeometry();
 await press('#in');
 await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.zoom>1);
 if(count===160){
  await page.waitForFunction(()=>!document.querySelector('.orbitMarker')&&document.querySelector('.orbitMoons .moonSlot:not([data-layer])'));
  assert.ok(await page.locator('#orbitWires .orbitDots').evaluate(el=>!el.getAttribute('d')&&!el.pointsList.length));
 }
 const closer=await sunGeometry();
 assert.ok(closer.diameter>initial.diameter);
 assert.deepEqual(closer.sizes,initial.sizes);
 for(const view of [initial,closer]){
  assert.ok(view.offset<.1);
  assert.ok(Math.abs(view.scale-512/292)<.002,'Corona and disk must scale together');
 }
 await press('#orbitSun');
 await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.zoom===1);
 // Sample the pinch before its wheel timeout. The projection omits the
 // hidden moons as well as their hit targets, then restores both on release.
 const pinch=await page.locator('#orbitSky').evaluate(async sky=>{
  const r=sky.getBoundingClientRect();
  sky.dispatchEvent(new WheelEvent('wheel',{ctrlKey:true,deltaY:14,cancelable:true,
   clientX:r.left+r.width/2,clientY:r.top+r.height/2}));
  await new Promise(requestAnimationFrame);
  return {active:sky.scene.zooming,out:sky.scene.zoom<1,
   moons:sky.querySelectorAll('.moonSlot:not([data-layer])').length,
   localDots:sky.querySelector('.orbitDots').pointsList?.some(p=>!p.row.layer)??false};
 });
 assert.deepEqual(pinch,{active:true,out:true,moons:0,localDots:false});
 await page.waitForFunction(()=>!document.querySelector('#orbitSky').scene.zooming&&
  document.querySelector('.moonSlot:not([data-layer])'));
 await press('#orbitSun');
 await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.zoom===1);
 if(count===2){
  // Straddle the former 5:4 breakpoint inside the available sky.
  const planet=page.locator('#orbitPlanets > button').first();
  const threshold=await page.locator('#orbitSky').evaluate(el=>Math.floor(innerHeight-el.clientHeight+el.clientWidth/1.25));
  const position=async height=>{
   await page.setViewportSize({width,height});
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
   return planet.boundingBox();
  };
  const a=await position(threshold+1),b=await position(threshold);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<5,'A one-pixel resize displaced a planet');
  await page.setViewportSize({width,height});
 }
 // Simulate a restored but empty backing store. The same canvas and clock
 // must survive the asynchronous repaint.
 const surface=await page.locator('#orbitSun canvas:last-child').elementHandle();
 await surface.evaluate(canvas=>{
  canvas.width=canvas.width;
  canvas.dispatchEvent(new Event('contextrestored'));
 });
 await page.waitForFunction(canvas=>canvas.isConnected&&
  canvas.getContext('2d').getImageData(256,256,1,1).data[3]===255,surface);
 await press('#orbitDiscover');
 await page.waitForFunction(()=>document.querySelector('#orbitWorld').getAnimations().length>0);
 await advancing('#orbitWorld');
 await holdVolume('#orbitWorld');
 await checkDust('orbitWorld');
 const ambient=await skyMotion();
 assert.deepEqual(ambient.map(([name])=>name),['skyDrift','twinkle','meteorFlight','dustDrift']);
 assert.ok(ambient.every(([,state,display])=>state==='running'&&display!=='none'));
 const moving=await page.evaluate(async()=>{
  const dust=document.querySelector('.orbitDust'),stars=document.querySelectorAll('.twinkle');
  const sky=()=>getComputedStyle(document.querySelector('main'),'::before').transform;
  const light=()=>Array.from(stars,star=>getComputedStyle(star).opacity);
  const stream=document.querySelector('#orbitWorld > .dustStream.front');
  const cloud=()=>getComputedStyle(stream).transform,grains=()=>getComputedStyle(stream,'::after').transform;
  const start=cloud(),inside=grains();
  const mask=sky(),projection=getComputedStyle(dust).transform,opacity=light();
  await new Promise(resolve=>setTimeout(resolve,180));
  const center=el=>{
   const r=el.getBoundingClientRect();
   return [r.x+r.width/2,r.y+r.height/2];
  };
  const [x,y]=center(dust),[sx,sy]=center(document.querySelector('#orbitSun'));
  return {clouds:sky()!==mask,dust:getComputedStyle(dust).transform!==projection,
   streams:cloud()!==start&&grains()!==inside,
   twinkle:new Set(opacity).size>1&&light().some((value,i)=>value!==opacity[i]),
   centered:Math.hypot(x-sx,y-sy)<1};
 });
 assert.deepEqual(moving,{clouds:true,dust:true,streams:true,twinkle:true,centered:true});
 if(count>8){
  const planets=page.locator('#orbitPlanets > button');
  const marker=await page.locator('#orbitPlanets > .orbitMarker').first().elementHandle();
  assert.equal(await planets.count(),count);
  assert.ok(await marker.evaluate(el=>el.getAttribute('aria-label')&&!el.children.length));
  // Sample the gesture in the next frame, before the wheel timeout.
  const batched=await page.evaluate(async()=>{
   const sky=document.querySelector('#orbitSky');
   sky.dispatchEvent(new WheelEvent('wheel',{altKey:true,deltaX:5,cancelable:true}));
   await new Promise(requestAnimationFrame);
   return document.querySelector('.planetDots').pointsList.length;
  });
  assert.ok(batched>count/2);
  await page.waitForFunction(()=>!document.querySelector('#orbitPlanets.batching'));
  assert.equal(await planets.count(),count);
  assert.equal(await page.locator('.planetDots').evaluate(el=>el.pointsList.length),0);
  await page.keyboard.press('Tab');
  await marker.focus();
  await page.waitForFunction(el=>el===document.activeElement&&el.querySelector('.art'),marker);
  await page.focus('#orbitSun');
  await press('#orbitDiscover');
  await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.zoom===1&&document.querySelector('.orbitMoons .moonSlot:not([data-layer])'));
  assert.ok(await page.locator('#orbitPlanets > .orbitMarker').count());
  // Use a projected point that actually receives clicks, outside the
  // covers and toolbar. The selected song must agree with the visible dot.
  const selected=await page.locator('#orbitWires .orbitDots').evaluate(el=>{
   const matrix=el.getScreenCTM();
   for(const {x,y,row} of el.pointsList){
    const p=new DOMPoint(x,y).matrixTransform(matrix);
    const target=document.elementFromPoint(p.x,p.y);
    if(target!==el)continue;
    target.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:p.x,clientY:p.y}));
    return row.key;
   }
  });
  assert.ok(selected);
  assert.equal(await page.locator('#orbitSingle').evaluate(el=>el.orbitItem.key),selected);
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(browser.browserType().name(),count,'song overview OK');
  return;
 }
 if(count===8){
  // The overview keeps branch centers but drops moons and their hit targets.
  const systems=page.locator('.orbitMoons:has(.moonSlot:not([data-layer]))');
  const planet=page.locator('#orbitPlanets > button').first();
  assert.ok(await page.locator('#orbitSky').evaluate(el=>el.scene.zoom<=.36));
  assert.ok(await page.locator('.orbitMoons .systemCenter').count());
  assert.equal(await systems.count(),0);
  assert.equal(await page.locator('.orbitMoons .satellite').count(),0);
  assert.equal(await page.locator('.orbitMoons .orbitEllipse:visible').count(),0);
  assert.ok(await page.locator('#orbitWires .orbitDots').evaluate(el=>!el.getAttribute('d')&&!el.pointsList?.length));
  const finger={pointerType:'touch',pointerId:78};
  if(touch)await planet.dispatchEvent('pointerdown',{...finger,buttons:1});
  else{
   await page.focus('#orbitSun');
   await page.keyboard.press('Tab');
  }
  await systems.first().waitFor({state:'attached'});
  assert.equal(await systems.count(),1);
  assert.ok(await systems.locator('> .orbitEllipse').isVisible());
  if(touch)await planet.dispatchEvent('pointerup',finger);
  else await page.keyboard.press('Shift+Tab');
  await systems.first().waitFor({state:'detached'});
  await press('#orbitDiscover');
  await systems.nth(1).waitFor({state:'attached'});
  assert.equal(await page.locator('#orbitSky').evaluate(el=>el.scene.zoom),1);
  const running=()=>page.locator('main').evaluate(el=>el.classList.contains('orbitMoving'));
  assert.ok(await running(),'Returning from Discover should resume the camera immediately');
  const time=await page.locator('#orbitSky').evaluate(el=>el.scene.time);
  for(const selector of ['#volumeButton','#volumeLevel','#orbitWorld','#in','#fit']){
   await page.dispatchEvent(selector,'pointerdown',{...pointer,buttons:1});
   assert.ok(await running(),selector+' held');
   await page.dispatchEvent(selector,'pointerup',pointer);
   await press(selector);
   assert.ok(await running(),selector+' clicked');
  }
  await page.waitForFunction(t=>document.querySelector('#orbitSky').scene.time>t,time,{timeout:2000});
  await press('#orbitSun');
  assert.ok(!await running(),'Selecting the Sun should pause the camera');
  await press('#orbitDiscover');
  await systems.first().waitFor({state:'detached'});
  await advancing('#orbitWorld');
 }
 await interrupt();
 await cover(true);
 await page.waitForFunction(()=>document.querySelector('main.backgrounded'));
 assert.ok((await sample('#orbitWorld')).clocks.every(([state])=>state==='paused'));
 assert.ok((await skyMotion()).every(([,state])=>state==='paused'));
 await checkDust('orbitWorld','paused');
 await cover(false);
 await advancing('#orbitWorld');
 assert.deepEqual(await skyMotion(),ambient);
 await interrupt();
 await page.setViewportSize({width:height,height:width});
 await advancing('#orbitWorld');

 // Seek to maximum drift after panning. The world must turn around the Sun.
 await page.dispatchEvent('#orbitSky','wheel',{deltaX:90,deltaY:20,shiftKey:true});
 await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.x===-90);
 const error=await page.evaluate(()=>{
  const world=document.querySelector('#orbitWorld'),turn=world.getAnimations()[0];
  turn.currentTime=10000;
  const sun=document.querySelector('#orbitSun').getBoundingClientRect();
  const sky=document.querySelector('#orbitSky').getBoundingClientRect();
  return Math.hypot(sun.x+sun.width/2-sky.x-sky.width/2+90,sun.y+sun.height/2-sky.y-sky.height/2+20);
 });
 assert.ok(error<1,'Sun moved '+error+' px during drift');
 await press('#orbitPlanets > button');
 await advancing('#orbitSystem .moonSlot');
 await page.waitForFunction(()=>!document.querySelector('main.orbitGesture'));
 await checkDust('orbitSystem');
 assert.ok(await page.locator('#orbitSystem').evaluate(system=>{
  const order=selector=>Number(getComputedStyle(system.querySelector(selector)).zIndex);
  return order('.back')<0&&order('.middle')<order('.systemCover')&&
   order('.systemCover')<order('.front')&&order('.front')<order('#systemPlay');
 }));
 await page.setViewportSize({width,height});
 await advancing('#orbitSystem .moonSlot');
 await holdVolume('#orbitSystem .moonSlot');
 if(!touch){
  // Hover reveals actions. A press holds the target while crossing to Play.
  const moon=page.locator('#orbitSystem .moonSlot').first();
  const play=moon.locator('.moonPlay');
  await page.waitForFunction(()=>!document.querySelector('#orbitSystem').getAnimations().length);
  const box=await moon.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  assert.ok(await moon.evaluate(el=>el.matches(':hover')&&el.getAnimations()[0].playState==='running'));
  await page.mouse.down();
  await page.waitForFunction(()=>document.querySelector('#orbitSystem .moonSlot').getAnimations()[0].playState==='paused');
  await advancing(); // The Sun keeps moving.
  const target=await play.boundingBox();
  await page.mouse.move(target.x+target.width/2,target.y+target.height/2,{steps:12});
  assert.ok(await play.evaluate(el=>el.matches(':hover')&&el.getAttribute('aria-label').includes(el.previousElementSibling.title)));
  assert.equal(await moon.evaluate(el=>el.getAnimations()[0].playState),'paused');
  await page.mouse.up();
  assert.ok(await page.locator('#backdrop').isHidden());
  await page.mouse.move(1,1);
  await advancing('#orbitSystem .moonSlot');
  await page.keyboard.press('Tab');
  await play.focus();
  assert.equal(await moon.evaluate(el=>el.getAnimations()[0].playState),'paused');
  await page.focus('#orbitSun');
  await advancing('#orbitSystem .moonSlot');
 }
 await page.evaluate(()=>{
  for(let i=0;i<10;i++)document.querySelector('#out').click();
 });
 await page.waitForFunction(()=>document.querySelectorAll('#orbitSystem .moonSlot').length>6);
 const moons=await page.locator('#orbitSystem .moonSlot').elementHandles();
 assert.equal(await page.locator('#orbitSystem .moonPlay').count(),moons.length);
 await page.setViewportSize({width,height:height-1});
 await advancing('#orbitSystem .moonSlot');
 assert.ok(await page.evaluate(moons=>moons.every(el=>el.isConnected),moons),'Resize replaced moons');

 const before=(await sample()).clocks;
 await press('#songs');
 const after=(await sample()).clocks;
 // Firefox can round a restored currentTime down by one 0.02 ms clock tick.
 const tolerance=browser.browserType().name()==='firefox' ? .021 : 0;
 assert.ok(after.every(([,time],i)=>time+tolerance>=before[i][1]),'Refreshing the song list rewound the Sun');
 await advancing();
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>!document.querySelector('main.flowing'));
 assert.ok((await sample()).clocks.every(([state])=>!state));
 assert.ok((await skyMotion()).every(([name])=>name==='none'));
 await checkDust(null);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.waitForFunction(()=>document.querySelector('main.flowing'));
 await advancing();
 if(count===2){
  await page.waitForFunction(()=>document.querySelector('#orbitSky').scene.time>.05);
  const previous=await page.locator('#orbitSky').evaluate(el=>el.scene.time);
  await cover(true);await cover(false);
  await page.waitForFunction(time=>document.querySelector('#orbitSky').scene.time>time+.1,previous,{timeout:2000});
 }
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(browser.browserType().name(),width+'×'+height,touch?'touch':'desktop','OK');
}

for(const [engine,sizes] of [
 [firefox,[[1280,800,false]]],
 [webkit,[[1032,1376,true],[820,961,true,2],[390,844,true],[390,844,true,160]]],
 [chromium,[[412,915,true],[1440,900,false],[1440,900,false,160]]]
]){
 // Firefox also asks macOS for the user's profile directory, even when
 // Playwright supplies a fresh profile. Keep it inside this test run.
 const home=engine===firefox&&process.platform==='darwin'?mkdtempSync(join(tmpdir(),'sonexo-orbit-')):null;
 let browser;
 try{
  if(home){
   // macOS protects these directories against cleanup if it creates them.
   mkdirSync(join(home,'Library','Application Support'),{recursive:true});
   mkdirSync(join(home,'Downloads'));
  }
  browser=await engine.launch(home?{env:{...process.env,HOME:home,CFFIXED_USER_HOME:home}}:{});
  for(const size of sizes)await check(browser,...size);
 }finally{
  await browser?.close();
  if(home)rmSync(home,{recursive:true,force:true,maxRetries:5});
 }
}

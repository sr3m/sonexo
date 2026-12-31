// Check the actual lazy module and CSS on a controlled browser clock.
// Use npm run perf for real timing. All requests here use local fixtures.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium,webkit} from 'playwright';
import {compile} from '../build.mjs';

const files=compile({minify:true}),origin='http://localhost';
const albums=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url)));
const saved=albums.slice(0,6).map(a=>({a:a.url.split('/').pop(),t:a.tracks[0]}));
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',json:'application/json',png:'image/png'};
async function check(browser,width,height){
 const touch=width<680,errors=[],requests=[];
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:touch?3:2,hasTouch:touch,isMobile:touch,
  serviceWorkers:'block',locale:'es-DO',reducedMotion:'no-preference'});
 page.setDefaultTimeout(4500);
 await page.addInitScript(rows=>localStorage.setItem('sonexo.v1.saved',JSON.stringify(rows)),saved);
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('**/*',route=>{
  const req=route.request(),url=new URL(req.url()),key=url.pathname.slice(1)||'index.html';
  if(url.origin===origin&&Object.hasOwn(files,key)){
   if(/planet-|asteroids/.test(key))requests.push(key);
   return route.fulfill({body:files[key],contentType:types[key.split('.').pop()]});
  }
  if(req.resourceType()==='image')return route.fulfill({body:files['assets/sonexo-512.png'],contentType:'image/png'});
  return route.abort();
 });
 await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 const advance=ms=>page.clock.runFor(ms);
 const active=()=>page.evaluate(()=>document.querySelector('main').dataset.effects||'');
 async function open(reload=false){
  requests.length=0;
  if(reload)await page.reload();
  else await page.goto(origin+'/#ejemplo=blinding-lights');
  await advance(520);
  await page.locator('#plane.songMap .center .art').first().waitFor({state:'attached'});
  assert.equal(await active(),'');
  assert.deepEqual(requests,[]);
 }
 const press=selector=>page.locator(selector).first().evaluate(btn=>btn.click());
 await open();
 await advance(1800);
 await page.locator('main[data-effects=planetGlow]').waitFor();
 assert.deepEqual(requests,['assets/planet-effects.js']);
 const glow=selector=>page.locator(selector).first().evaluate(el=>getComputedStyle(el,'::after').backgroundImage);
 assert.match(await glow('#plane .center .coverlink > .art'),/radial-gradient/);
 assert.match(await glow('#plane .band .coverlink > .art'),/radial-gradient/);
 assert.doesNotMatch(await glow('#player .art'),/radial-gradient/);
 const colors=await page.evaluate(async()=>{
  const rim=selector=>getComputedStyle(document.querySelector(selector),'::after').getPropertyValue('--rim').trim();
  const center='#plane .center .coverlink > .art',best='#plane .band .best .coverlink > .art';
  const other='#plane .band .node:not(.best) .coverlink > .art';
  const root=document.documentElement;
  const values=[rim(center),rim(best)];
  root.dataset.theme='neon';
  values.push(rim(center),rim(best));
  root.dataset.theme='classic';
  // Replace the opaque provider fixture with a readable, solid green cover.
  const img=document.querySelector(other+' img');
  const sample=document.createElement('canvas');
  sample.width=sample.height=16;
  const ctx=sample.getContext('2d');
  ctx.fillStyle='#009944';ctx.fillRect(0,0,16,16);
  const loaded=new Promise(resolve=>img.addEventListener('load',resolve,{once:true}));
  img.src=sample.toDataURL();
  await loaded;
  return [...values,rim(other).replaceAll(' ','')];
 });
 assert.deepEqual(colors,['#fa2848','#ffcc60','#44d9ff','#ffcc60','rgb(28,246,125)']);
 const loaded=page.waitForResponse(res=>res.url().includes('planet-dust.webp'));
 await advance(1900);
 await (await loaded).finished();
 await advance(160);
 assert.equal(await active(),'planetGlow particles');
 const dust=page.locator('#plane > .planetDust');
 await dust.waitFor();
 assert.equal(await dust.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 assert.ok(await dust.evaluate(el=>Math.abs(el.width-el.clientWidth*devicePixelRatio)<=2));
 await advance(1900);
 assert.equal(await active(),'planetGlow particles asteroids');
 assert.equal(await page.locator('.asteroidField i:visible').count(),touch?3:6);
 assert.deepEqual(requests,['assets/planet-effects.js','assets/planet-dust.webp','assets/asteroids.webp']);
 const rockState=()=>page.locator('.asteroidPair i').first().evaluate(el=>getComputedStyle(el).animationPlayState);
 const position=()=>page.locator('#plane .band .node').first().evaluate(el=>el.getBoundingClientRect().x);
 const pointer={pointerId:47,pointerType:touch?'touch':'mouse',buttons:1};
 await press('#mobileMore');
 const beforeMenu=await position();
 await advance(450);
 assert.notEqual(await position(),beforeMenu,'The galaxy stopped behind More options');
 assert.equal(await rockState(),'running');
 if(await page.locator('#panel [data-action=tune]').count())await press('#panel [data-action=tune]');
 else{await press('#cross');await press('#tune')}
 const slider=page.locator('#panel input[data-w]').first();
 const beforeAdjust=await position();
 await slider.dispatchEvent('pointerdown',pointer);
 await slider.dispatchEvent('input');
 await advance(500);
 assert.notEqual(await position(),beforeAdjust,'The affinity slider took control of the camera');
 await slider.dispatchEvent('pointerup',{...pointer,buttons:0});
 await press('#cross');
 await press('#mobileSearch');
 await page.locator('#results').waitFor({state:'visible'});
 const searching=await position();
 await advance(350);
 assert.notEqual(await position(),searching,'Opening search stopped the map');
 await press('#cancelFind');
 const planet=page.locator('#plane .band .coverlink').first();
 await planet.dispatchEvent('pointerdown',pointer);
 assert.equal(await rockState(),'paused');
 assert.equal(await page.locator('main.orbitMoving').count(),0);
 await planet.dispatchEvent('pointercancel',{...pointer,buttons:0});
 assert.equal(await rockState(),'running');
 // Inspect the composited animation at contact. No wait for a random pass.
 const encounter=await page.locator('.asteroidPair').evaluate(el=>{
  const rocks=Array.from(el.querySelectorAll('i')),debris=el.querySelector('span');
  const chip=debris.getAnimations()[0],impact=chip.effect.getTiming().delay;
  const clocks=rocks.map(r=>r.getAnimations()[0]);
  const distance=ms=>{
   for(const a of clocks){a.pause();a.currentTime=impact+ms}
   chip.pause();chip.currentTime=impact+ms;
   const [a,b]=rocks.map(r=>r.getBoundingClientRect());
   return [Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2),
    Number(getComputedStyle(debris).opacity)];
  };
  const result={before:distance(-750),hit:distance(0),burst:distance(100),after:distance(1700)};
  for(const a of clocks)a.finish();
  return result;
 });
 assert.ok(encounter.hit[0]<encounter.before[0]&&encounter.hit[0]<encounter.after[0]);
 assert.equal(encounter.before[1],0);
 assert.ok(encounter.burst[1]>.6);
 assert.equal(encounter.after[1],0);
 await page.waitForFunction(()=>document.querySelector('.asteroidPair')?.style.getPropertyValue('--start')==='0s');
 assert.equal(await page.locator('.asteroidField i:visible').count(),touch?3:6);
 if(touch){
  await press('#saved');
  await advance(2300);
  const field=page.locator('#orbitSky > .planetDust');
  await field.waitFor();
  assert.ok(await field.evaluate(el=>el.clientWidth===el.parentElement.clientWidth));
  await press('#orbitPlanets > .orbitSong');
  await advance(1200);
  await page.locator('#orbitSystem .systemCover').waitFor();
  const pixels=()=>field.evaluate(el=>el.toDataURL().slice(0,60000));
  const before=await pixels();
  await advance(500);
  assert.ok(await pixels()!==before,'Particles stopped while the moons were moving');
  assert.equal(await page.locator('.planetDust').count(),1);
 }else{
  await press('#explore3d');
  await advance(400);
  assert.equal(await dust.count(),1);
  assert.match(await glow('#plane .center .coverlink > .art'),/radial-gradient/);
 }
 await press('#mobileMore');
 await press('#panel [data-action=customization]');
 await page.locator('.mapEffects').waitFor();
 await advance(500);
 assert.equal(await rockState(),'running');
 if(touch){
  assert.equal(await page.locator('#orbitSystem .moonSlot').first().evaluate(el=>el.getAnimations()[0].playState),'running');
  assert.equal(await page.locator('#orbitSun canvas').first().evaluate(el=>el.getAnimations()[0].playState),'running');
 }
 assert.equal(await page.locator('.mapEffects').evaluate(el=>el.scrollWidth<=el.clientWidth),true);
 for(const key of ['particles','planetGlow','asteroids']){
  await press('[data-look='+key+'][data-pick=off]');
  assert.ok(!(await active()).includes(key));
 }
 assert.equal(await page.locator('.planetDust').count(),0);
 assert.equal(await page.locator('.asteroidField').count(),0);
 await open(true);
 await advance(6500);
 assert.equal(await active(),'');
 assert.deepEqual(requests,[]);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(browser.browserType().name(),width+'×'+height,'passed');
}
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  await check(browser,1440,900);
  await check(browser,390,844);
 }finally{await browser.close()}
}

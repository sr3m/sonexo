// Run with node scripts/panel-playback.mjs. All requests stay inside Playwright.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {compile} from '../build.mjs';

const files=compile({minify:true});
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
const origin='http://localhost';
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',
 png:'image/png',webp:'image/webp',json:'application/json'};
const cues=Array.from({length:12},(_,i)=>({time:i*10,text:'Test line '+i}));
async function routeLocal(route){
 const url=new URL(route.request().url()),key=url.pathname.slice(1)||'index.html';
 if(url.origin!==origin)return route.abort();
 if(key==='api/lyrics')return route.fulfill({json:{cues,lyrics:cues.map(c=>c.text).join('\n'),
  instrumental:false,source:'https://lrclib.net/api/get/1'}});
 if(!Object.hasOwn(files,key))return route.abort();
 return route.fulfill({body:files[key],contentType:types[key.split('.').at(-1)]||'application/octet-stream'});
}

async function check(browser,width,height,touch){
 const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,
  serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(5000);
 await page.context().route('**/*',routeLocal);
 await page.addInitScript(()=>{
  window.video={time:11,plays:0,pauses:0};
  window.YT={Player:class{
   constructor(frame,{events}){
    window.video.firstFrame??=frame;
    window.video.playing=()=>events.onStateChange({target:this,data:1});
    queueMicrotask(()=>events.onReady({target:this}));
   }
   getCurrentTime(){return window.video.time}
   getDuration(){return 240}
   seekTo(time){window.video.time=time}
   playVideo(){window.video.plays++;window.video.playing()}
   pauseVideo(){window.video.pauses++}
   destroy(){}
  }};
 });
 await page.goto(origin+'/#ejemplo=blinding-lights');
 await page.evaluate(()=>document.getElementById('playYouTube').click());
 await page.locator('#toggleAudio').waitFor();
 await page.locator('#playerLyrics').click();
 const line=page.locator('#lyricLines > [aria-current]');
 await line.waitFor();
 assert.equal(await line.textContent(),cues[1].text);

 // Choose a different line without seeking or replacing the player. Advance
 // past the simulated clock's interpolation window before checking the result.
 const align=page.locator('#alignLyrics');
 if(!touch&&height<=500){
  const [reader,bar,video]=await Promise.all(['#lyricDock','#player','#youtubeDock'].map(id=>page.locator(id).boundingBox()));
  assert(bar.x+bar.width<=reader.x,'The low desktop window leaves the lyrics controls clear');
  assert(video.y>=bar.y&&video.y+video.height<=bar.y+bar.height,'The video stays in the player');
 }
 assert(await align.isHidden());
 const choice=page.locator('#lyricLines > [role=button]').nth(2);
 if(touch)await choice.tap();
 else await choice.press('Enter');
 assert.equal(await choice.getAttribute('aria-pressed'),'true');
 assert.equal(await line.textContent(),cues[1].text);
 await page.evaluate(()=>{window.video.time=12;window.video.playing()});
 await align.click();
 assert.equal(await line.textContent(),cues[2].text);
 await page.evaluate(()=>{window.video.time=13;window.video.playing()});
 await page.locator('#playerLyrics').click();
 await page.locator('#playerLyrics').click();
 await page.locator('#restoreLyrics').waitFor();
 assert.equal(await line.textContent(),cues[2].text);
 await page.locator('#restoreLyrics').click();
 assert.equal(await line.textContent(),cues[1].text);
 assert.equal(await page.locator('#lyricLines > [aria-pressed=true]').count(),0);

 async function verify(index,panelOpen=true){
  // Let the normal playback clock update the verse before simulating a late PLAYING event.
  await page.evaluate(time=>{window.video.time=time},cues[index].time+1);
  await page.waitForFunction(text=>document.querySelector('#lyricLines > [aria-current]')?.textContent===text,cues[index].text);
  const state=await page.evaluate(async()=>{
   window.video.playing();
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   const get=selector=>document.querySelector(selector);
   const box=selector=>get(selector).getBoundingClientRect();
   const bar=box('#player').width?box('#player'):box('#transportDock');
   const frame=box('#youtubeFrame iframe'),reader=box('#lyricDock'),panel=box('#panel');
   const targets=['#toggleAudio','#youtubeFrame iframe','#closeLyrics','#lyricLines > [aria-current]'];
   if(!get('#backdrop').hidden)targets.push('#cross','#panelTitle','#details');
   const covered=targets.filter(selector=>{
    const rect=box(selector);
    return !get(selector).contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
   });
   const overlaps=rect=>rect.left<panel.right&&rect.right>panel.left&&rect.top<panel.bottom&&rect.bottom>panel.top;
   const center=rect=>rect.left+rect.width/2;
   return {covered,above:reader.bottom<=bar.top&&Math.abs(center(reader)-center(bar))<2,
    overlap:[reader,frame,bar].some(overlaps),
    docked:frame.left>=bar.left&&frame.top>=bar.top&&frame.right<=bar.right&&frame.bottom<=bar.bottom,
    same:window.video.firstFrame===get('#youtubeFrame iframe'),plays:window.video.plays,pauses:window.video.pauses};
  });
  const size=page.viewportSize();
  const label=browser.browserType().name()+' '+size.width+'×'+size.height+' step '+index;
  assert.deepEqual(state.covered,[],label);
  assert.equal(await page.locator('#panel').isVisible(),panelOpen,label);
  if(panelOpen){
   assert.equal(await page.locator('#panel').getAttribute('aria-modal'),'false',label);
   assert.ok(state.above,label+' lyrics above player');
   assert.ok(!state.overlap,label+' room for panel');
  }
  if(panelOpen||size.width>=1280)assert.ok(state.docked,label+' docked video');
  assert.ok(state.same,label+' same iframe');
  assert.equal(state.plays,1,label+' single start');
  assert.equal(state.pauses,0,label+' uninterrupted playback');
 }
 await page.locator('#mobileMore').click();
 await verify(2);
 await page.locator('#panel [data-action="customization"]').click();
 await page.locator('#panel [data-look="theme"]').first().waitFor();
 await page.setViewportSize(touch?{width:height,height:width}:{width:1280,height:720});
 await verify(3);
 await page.locator('#panelBack').click();
 await verify(4);
 await page.keyboard.press('Escape');
 await verify(5,false);
 // Rebuild the player and the reader. A new clock sample must follow
 // the saved offset, including the next line, after a full page reload.
 await choice.click();
 await align.click();
 await page.locator('#playerLyrics').click();
 await page.reload();
 if(!await page.locator('#toggleAudio').isVisible())
  await page.evaluate(()=>document.getElementById('playYouTube').click());
 await page.locator('#toggleAudio').waitFor();
 await page.locator('#playerLyrics').click();
 await page.locator('#restoreLyrics').waitFor();
 for(const [time,index] of [[53,2],[63,3]]){
  await page.evaluate(t=>{window.video.time=t;window.video.playing()},time);
  await page.waitForFunction(text=>document.querySelector('#lyricLines > [aria-current]')?.textContent===text,cues[index].text);
 }
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(browser.browserType().name(),width,height,'passed');
}
// Keep the preview pending until we have measured the layout. Both
// providers fail locally and no audio or video is requested from them.
async function checkUnavailable(browser,width,height){
 const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,
  serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6000);
 await page.context().route('**/*',routeLocal);
 await page.addInitScript(()=>{
  let fail;
  const pending=new Promise(resolve=>{fail=resolve});
  Object.defineProperty(HTMLAudioElement.prototype,'src',{writable:true,value:''});
  HTMLAudioElement.prototype.play=async function(){
   window.failPreview=fail;
   await pending;
   throw new DOMException('Unavailable','NotSupportedError');
  };
 });
 await page.goto(origin+'/#ejemplo=blinding-lights');
 await page.locator('#playYouTube').evaluate(el=>el.click());
 await page.waitForFunction(()=>window.failPreview!==undefined);
 const boxes=()=>page.evaluate(()=>['main','#player','#playerArt','#toggleAudio'].map(selector=>{
  const {x,y,width,height}=document.querySelector(selector).getBoundingClientRect();
  return [x,y,width,height];
 }));
 const before=await boxes();
 await page.evaluate(()=>window.failPreview());
 await page.locator('#youtubeFrame.videoChoices button').first().waitFor();
 assert.deepEqual(await boxes(),before,'Alternatives shifted the stage or controls');
 const tray=await page.locator('#youtubeDock').boundingBox();
 assert.ok(tray.y>=0&&tray.y+tray.height<=before[1][1]);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(browser.browserType().name(),width,height,'unavailable sources passed');
}
// Delay the first import until the user has gone back. The downloaded
// module must stay cached without replacing the panel they returned to.
async function checkComparison(browser){
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,
  serviceWorkers:'block',reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6000);
 const gate=Promise.withResolvers();
 let requests=0;
 await page.route('**/*',async route=>{
  if(new URL(route.request().url()).pathname==='/assets/compare.js'){
   requests++;
   await gate.promise;
  }
  return routeLocal(route);
 });
 await page.goto(origin+'/#ejemplo=blinding-lights');
 await page.locator('#mobileMore').click();
 const open=page.locator('#panel [data-action="compare"]');
 await open.waitFor();
 assert.equal(requests,0);
 await open.click();
 await page.locator('#details [role="status"]').waitFor();
 await page.locator('#panelBack').click();
 const loaded=page.waitForResponse(r=>new URL(r.url()).pathname==='/assets/compare.js');
 gate.resolve();
 await loaded;
 await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
 await open.click();
 const choose=()=>page.locator('.choices [data-num]').first().click();
 const report=page.locator('#pairReport .scoreCard');
 await choose();
 await report.waitFor();
 await page.locator('#composition summary').click();
 await page.locator('#saveParts').click();
 assert.match(await page.locator('#partsStatus').textContent(),/Affinity updated|Afinidad actualizada/);
 await page.locator('#pairAlbums').click();
 await choose();
 await report.waitFor();
 await page.locator('#panelBack').click();
 await open.waitFor();
 assert.equal(requests,1);
 assert.deepEqual(errors,[]);
 await page.close();
 console.log(browser.browserType().name(),'on-demand comparison passed');
}
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  await checkComparison(browser);
  await check(browser,2035,1128,false);
  await check(browser,844,390,false);
  await check(browser,820,1180,true);
  await check(browser,390,844,true);
  await checkUnavailable(browser,390,844);
  await checkUnavailable(browser,320,568);
 }finally{await browser.close()}
}

// Local playback fixture. The real map, player, animation and queue run in
// the browser. All images come from the build and all provider calls are blocked.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {compile} from '../build.mjs';

const origin='http://localhost',files=compile();
const mime={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',
 webp:'image/webp',png:'image/png',json:'application/json'};
const engine=process.argv.includes('--webkit')?webkit:chromium;
const layouts=[{width:390,height:844},{width:1440,height:900}];

// This function is injected only into the in-memory test bundle.
function fixture(){
 let provider,prepared,delay=false,paints=0;
 const plays=[],paint=paintLiquid;
 paintLiquid=(...args)=>{paints++;paint(...args)};
 Object.assign(youtubePlayback,{
  play(v,callbacks){provider=callbacks;plays.push(v.id);if(!delay)callbacks.playing()},
  prepare(v){prepared=v.id;return true},cancelPreparation(){prepared=null},stop(){provider=null}
 });
 function highlighted(id){
  const stars=nodes.querySelectorAll('.node.best .winner'),wires=$('wires').querySelectorAll('.wire.best');
  return stars.length===1&&wires.length===1&&
   graph.records[+stars[0].closest('.node').dataset.i].v.id===id&&
   graph.records[+wires[0].dataset.line].v.id===id&&graph.records[graph.loopIndex]?.v.id===id;
 }
 window.fixture={
  start(space){
   stopSample();
   automaticVideo.set(true);
   const title='Blinding Lights';
   go(item(albums.find(a=>a.tracks.includes(title)),title),true,null,false,null,true);
   if(explorer3d.enabled!==space)$('explore3d').click();
   // Exercise a skipped top match as well as the ordinary first choice.
   const best=graph.records[graph.leaders[0]].v;
   if(space)rememberRecording(best);
   $('centerLoop').click();
   provider.progress(176/180,180);
   if(space&&loopCandidate()?.id===best.id)throw Error('Loop repeated the previous listen');
  },
  moving:()=>idleOrbit.moving,
  fromOrbit(explore,manual){
   stopSample();plays.length=0;
   const track=title=>item({id:'fixture-'+title,title,artist:'Sleep Token',year:2023,
    tracks:[title],profileGenres:['hard rock'],tags:['hard rock','guitarras']},title);
   const [root,gold,orbit]=(explore?['Take Me Back To Eden','Chokehold','Rain']:
    ['The Summoning','Are You Really Okay?','Take Me Back To Eden']).map(track);
   const rows=(a,b)=>[a,b].map((v,i)=>({...match(root,v),score:23-i,linked:true}));
   if(!explore)go(root,true,null,false,null,true,rows(gold,orbit));
   saved=[root,orbit];
   myOrbit.open('songs');
   $('orbitLoop').click();
   provider.progress(.6,180);
   $('peekNext').click();
   if(prepared!==orbit.id||$('nextSongTitle').textContent!==orbit.title)
    throw Error('The personal route did not start in My Orbit');
   addAlbum(gold.a);addAlbum(orbit.a);
   if(explore)$('playerExplore').click();
   else myOrbit.close();
   if(plays.length!==1||plays[0]!==root.id||cur.id!==root.id||playbackFraction!==.6||
      !highlighted(gold.id)||prepared!==gold.id||$('nextSongTitle').textContent!==gold.title||
      $('nextSongOrigin').textContent!=='Affinity Loop'||!$('nextAudio').title.includes(gold.title))
    throw Error('Leaving My Orbit did not transfer playback to the gold line');
   // The provider is still loading when the old map publishes a different ranking.
   delay=true;
   if(manual)$('nextAudio').click();
   else provider.ended();
   if(plane.classList.contains('loopFading')&&getComputedStyle(graph.centerEl.querySelector('.focus-actions')).visibility!=='hidden')
    throw Error('The previous song controls flashed while waiting for the new track');
   active=rows(orbit,gold);draw(false);
   if(!highlighted(gold.id)||plays[1]!==gold.id||currentSample.id!==gold.id)
    throw Error('The gold line changed before the requested song started');
   delay=false;provider.playing();
   if(cur.id!==gold.id)throw Error('The map did not follow confirmed playback');
   $('prevAudio').click();
   const next=loopCandidate();
   if(!next||next.id===gold.id||!highlighted(next.id))throw Error('Missing new route after Previous');
   $('nextAudio').click();
   if(plays.at(-1)!==next.id||cur.id!==next.id)throw Error('Forward history overrode the gold line');
   $('peekNext').click();
   myOrbit.open('songs');
   if(!$('nextSongInfo').hidden||!$('peekNext').hidden)throw Error('Map suggestion remained open in My Orbit');
  },
  transition(){
   const choice=loopCandidate(),next=choice.id,intervals=[];
   $('peekNext').click();
   if(!highlighted(next)||prepared!==next||
      $('nextSongTitle').textContent!==choice.title||$('nextSongArtist').textContent!==choice.artist||
      !$('nextSongAffinity').textContent.includes(mapPercent(graph.records[graph.leader],cur)+'%'))
    throw Error('Loop, the gold star, Up next and video preparation disagree');
   $('peekNext').click();
   if(!explorer3d.enabled){
    const matrix=el=>new DOMMatrix(getComputedStyle(el).transform);
    const product=matrix(nodes).multiply(matrix(graph.centerEl.querySelector('.unit')));
    if(Math.max(Math.abs(1-product.a),Math.abs(product.b),Math.abs(product.c),Math.abs(1-product.d))>.0001)
     throw Error('The cover and camera transforms do not cancel');
   }
   const start=performance.now();
   let previous,reported=-Infinity,visible=0,handoff;
   let contracting=false,centered=false,expanding=false;
   paints=0;
   return new Promise(resolve=>{
    function tick(now){
     const elapsed=performance.now()-start;
     if(elapsed<3150){
      if(elapsed-reported>=220){
       provider.progress((176.85+elapsed/1000)/180,180);
       reported=elapsed;
      }
      if(previous&&elapsed>=150)intervals.push(now-previous);
      if(liquidPair&&!liquidPair.layer.hidden)visible++;
      if(!contracting&&elapsed>1100&&elapsed<2450){
       const peers=graph.bands[0].filter(i=>i!==graph.loopIndex).map(i=>graph.records[i].el);
       const radii=peers.map(el=>Number(el.querySelector('.unit').style.scale));
       contracting=radii.every(r=>r>0&&r<1)&&Math.max(...radii)-Math.min(...radii)>.08&&
        peers.every(el=>el.style.translate);
      }
     }else if(handoff==null){
      const before=performance.now();
      provider.progress(1,180);
      provider.ended();
      handoff=Math.round(performance.now()-before);
     }
     if(graph.loopReveal){
      const {scale,flow}=graph.loopReveal;
      const band=graph.mounted.get(0).group.style;
      centered||=scale===0&&flow===0&&band.scale==='0';
      expanding||=centered&&scale>0&&scale<1&&flow===0&&band.scale===$('wires').style.scale;
     }
     previous=now;
     if(elapsed<3750)return requestAnimationFrame(tick);
     intervals.sort((a,b)=>a-b);
     resolve({visible,paints,contracting,centered,expanding,callbacks:intervals.length,
      p95Interval:Math.round(intervals[Math.floor(.95*intervals.length)]),
      over25ms:intervals.filter(d=>d>25).length,handoff,
      landed:plays.length===2&&plays[1]===next&&cur.id===next&&currentSample.id===next,
      cleared:!document.querySelector('.liquidPair,.loopFading')&&!$('wires').style.opacity});
    }
    requestAnimationFrame(tick);
   });
  }
 };
}
files['index.html']=files['index.html'].replace(/<link rel="preconnect"[^>]*>/g,'');
files['assets/sonexo.js']=files['assets/sonexo.js'].replace(/\}\)\(\);\s*$/,()=>';('+fixture.toString()+')();\n})();');
const browser=await engine.launch();
try{
 for(const viewport of layouts)for(const space of [false,true]){
  const mobile=viewport.width<681;
  const page=await browser.newPage({viewport,deviceScaleFactor:2,isMobile:mobile,hasTouch:mobile,
   reducedMotion:'no-preference',serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const session=engine===chromium?await page.context().newCDPSession(page):null;
  if(session){
   await session.send('Performance.enable');
   await session.send('Emulation.setCPUThrottlingRate',{rate:mobile?3:2});
  }
  const metrics=async()=>Object.fromEntries((await session.send('Performance.getMetrics')).metrics.map(e=>[e.name,e.value]));
  await page.addInitScript(()=>{
   let seed=4137;
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  });
  await page.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url()),key=url.pathname.slice(1)||'index.html';
   if(url.origin===origin&&Object.hasOwn(files,key))
    return route.fulfill({body:files[key],contentType:mime[key.split('.').pop()]||'application/octet-stream'});
   if(req.resourceType()==='image')return route.fulfill({body:files['assets/sonexo-512.png'],contentType:'image/png'});
   return route.abort();
  });
  await page.goto(origin+'/#ejemplo=blinding-lights');
  await page.waitForFunction(()=>!!window.fixture);
  await page.evaluate(space=>window.fixture.start(space),space);
  await page.waitForFunction(()=>window.fixture.moving(),null,{timeout:10000});
  await page.waitForTimeout(1500);
  const before=session&&await metrics();
  const result=await page.evaluate(()=>window.fixture.transition());
  if(session){
   const after=await metrics();
   for(const key of ['LayoutDuration','RecalcStyleDuration','TaskDuration'])
    result[key]=Math.round((after[key]-before[key])*1000);
  }
  console.log(engine.name(),viewport.width,space?'3D':'2D',result);
  assert.ok(result.contracting&&result.centered&&result.expanding);
  await page.waitForFunction(()=>!document.querySelector('#plane.loopReveal'),null,{timeout:5000});
  assert.ok(await page.evaluate(()=>[...document.querySelectorAll('#wires,#nodes .band')].every(el=>!el.style.scale&&!el.style.translate)));
  await page.evaluate(([explore,manual])=>window.fixture.fromOrbit(explore,manual),[space,mobile]);
  assert.deepEqual(errors,[]);
  assert.ok(result.visible>0&&result.paints>0&&result.landed&&result.cleared);
  await page.close();
 }
}finally{await browser.close()}

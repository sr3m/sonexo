import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/features/share/orbit-flight.js',import.meta.url),'utf8');
const skySource=readFileSync(new URL('../src/features/share/flight-sky.js',import.meta.url),'utf8');
function fixture({enabled=true,saving=false,hidden=false,launch=false,enter=false,exit=false}={}){
 const classes=new Set(),events=new Map(),calls=[],crossings=[],jets=[],bursts=[],disks=[];
 const classList={add:name=>classes.add(name),contains:name=>classes.has(name),
  remove:(...names)=>names.forEach(name=>classes.delete(name))};
 const style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};
 const hooks={addEventListener:(name,f)=>events.set(name,f),removeEventListener:name=>events.delete(name)};
 const button={style:{},focus(){}};
 let draws=0;
 const ctx={translate(){},rotate(){},fill(){},beginPath(){},arc(){},ellipse(){},moveTo(){},lineTo(){},bezierCurveTo(){},quadraticCurveTo(){},createLinearGradient(x,y,u,v){if(y===0&&x===0&&v>0)jets.push(v);return {addColorStop(){}}},scale(){},clearRect(){},fillRect(){},save(){},restore(){}};
 const scene={setAttribute(){},children:[{}, {style:{set opacity(value){draws++}}}],firstChild:{getContext:()=>ctx},lastChild:button,
  showModal(){calls.push('open')},close(){calls.push('closed')},remove(){}};
 const document={...hooks,body:{classList,append(){}},hidden,createElement:()=>scene};
 let frame,waiting=true;
 const point={getBoundingClientRect:()=>({width:42,height:42,left:30,top:100}),style:{},querySelector:()=>waiting};
 const stage={classList,style:{...style}};
 const nodes={stage,nodes:{querySelector:()=>point,querySelectorAll:()=>[point]},orbitSun:point,orbitWorld:{classList,style},orbitPlanets:{querySelectorAll:()=>[point]},orbitClose:button};
 const env={document,window:hooks,$:key=>nodes[key],Path2D:class{},myOrbit:{active:!launch&&!enter,openHome(){this.active=true;calls.push('origin')}},tr:es=>es,ic:()=>'',
  innerWidth:390,innerHeight:844,devicePixelRatio:2,motion:{enabled,saving,lightweight:true},
  flightSky:()=>({glow(){},impulse(x,y,power,phase){bursts.push({x,y,power,phase})},field(){},galaxy(x,y,r,tilt,spin){disks.push({x,y,r,spin})},passage(x,y,u){crossings.push({x,y,u})},lens(){},blackHole(){calls.push('hole')}}),
  requestAnimationFrame:f=>{frame=f},cancelAnimationFrame:()=>{frame=null}};
 const run=Function(...Object.keys(env),source+';return orbitFlight')(...Object.values(env));
 run(()=>{env.myOrbit.active=!exit;calls.push(exit?'map':launch?'destination':'home')},enter?'enter':exit?'exit':launch?'visit':'return');
 let time=0;
 function advance(to){
  while(frame&&time<to){
   frame(time);
   time+=1000/60;
  }
 }
 return {nodes,stage,events,scene,draws:()=>draws,calls,classes,crossings,jets,bursts,disks,step:t=>frame(t),advance,loaded(){waiting=false},style};
}

test('Compact flight follows the display refresh rate and honors data saver',()=>{
 for(const hz of [60,90,120,144])for(const saving of [false,true]){
  const trip=fixture({enter:true,saving});
  for(let i=0;i<hz;i++)trip.step(i*1000/hz);
  assert.equal(trip.draws(),saving?30:hz);
 }
});

test('The ignition halo expands evenly and fades before either destination mounts',()=>{
 const sky=Function(skySource+';return flightSky')();
 for(const enter of [true,false])for(const hz of [30,60,120]){
  const trip=fixture({enter,launch:!enter,saving:hz===30});
  const frames=[],stack=[];
  const ctx={
   globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
   translate(){},scale(){},
   createRadialGradient(x,y,inner,cx,cy,r){
    return {addColorStop(at){if(at===.89)this.rim=r*at}};
   },
   fillRect(){
    if(this.fillStyle.rim)frames.push({r:this.fillStyle.rim,alpha:this.globalAlpha});
   }
  };
  const {impulse}=sky(ctx,390,844,true);
  const destination=enter?'home':'destination';
  for(let i=0;i<2*hz;i++){
   trip.step(i*1000/hz);
   const burst=trip.bursts.at(-1);
   if(!burst)continue;
   const {x,y,power,phase}=burst;
   if(phase===1)break;
   assert.ok(!trip.calls.includes(destination));
   impulse(x,y,power,phase);
  }
  assert.ok(trip.calls.includes(destination));
  assert.ok(frames.length>=hz*.4);
  const step=frames[1].r-frames[0].r;
  assert.ok(step>0&&frames.at(-1).r>844*.715);
  for(let i=1;i<frames.length;i++)assert.ok(Math.abs(frames[i].r-frames[i-1].r-step)<.01);
  assert.ok(frames[0].alpha<.06&&frames.at(-1).alpha<.02);
  assert.ok(frames.some(frame=>frame.alpha>.4));
 }
});

test('Return switches collections once at the horizon and reveals covers when ready',()=>{
 const trip=fixture();
 trip.step(0);trip.step(1100);
 assert.deepEqual(trip.calls,['open','hole','hole']);
 trip.step(2600);trip.step(3700);
 assert.equal(trip.style['--flight-focus'],'0');
 trip.loaded();trip.step(3800);trip.step(4100);
 assert.ok(+trip.style['--flight-focus']>0&&+trip.style['--flight-focus']<1);
 trip.step(4470);
 assert.deepEqual(trip.calls.slice(3),['home','closed']);
 assert.equal(trip.events.size+trip.classes.size,0);
});
test('Slow artwork cannot strand the listener in the arrival dialog',()=>{
 const trip=fixture();
 for(const t of [0,2700,3600,4400,5100])trip.step(t);
 assert.deepEqual(trip.calls.slice(-2),['home','closed']);
});
test('Skip, Escape, resizing and backgrounding complete the return on either side of the horizon',()=>{
 for(const t of [400,3000])for(const action of ['skip','cancel','resize','visibilitychange']){
  const trip=fixture();
  trip.step(0);trip.step(t);
  if(action==='skip')trip.scene.lastChild.onclick();
  else if(action==='cancel')trip.scene.oncancel({preventDefault(){}});
  else trip.events.get(action)();
  assert.deepEqual(trip.calls.slice(-2),['home','closed']);
  assert.equal(trip.calls.filter(v=>v==='home').length,1);
  assert.equal(trip.classes.size+trip.events.size,0);
 }
});
test('Reduced motion and hidden tabs go straight home without drawing a scene',()=>{
 for(const config of [{enabled:false},{hidden:true}])assert.deepEqual(fixture(config).calls,['home']);
});

test('Outbound travel launches from the personal map before handing off to the shared map once',()=>{
 const trip=fixture({launch:true});
 trip.step(0);trip.step(900);
 assert.deepEqual(trip.calls,['origin','open']);
 assert.ok(+trip.style.scale<1);
 trip.step(1700);trip.step(2800);trip.step(3750);
 assert.deepEqual(trip.calls,['origin','open','destination']);
 trip.scene.lastChild.onclick();
 assert.deepEqual(trip.calls,['origin','open','destination','closed']);
});
test('Skipping during launch and disabling motion still open the requested orbit',()=>{
 const trip=fixture({launch:true});
 trip.scene.lastChild.onclick();
 assert.deepEqual(trip.calls,['origin','open','destination','closed']);
 assert.deepEqual(fixture({launch:true,enabled:false}).calls,['destination']);
});

const solarSource=readFileSync(new URL('../src/features/share/solar-lens.js',import.meta.url),'utf8');
function solarFixture(compact,blocked=false){
 let reads=0,frame;
 const texture=new Uint8ClampedArray(256*256*4);
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  if(Math.hypot(x-128,y-128)<73)texture[(y*256+x)*4+3]=255;
 }
 const ctx={
  clearRect(){},drawImage(){},
  getImageData(){reads++;if(blocked)throw Error('readback disabled');return {data:texture}},
  createImageData(side){return {side,data:new Uint8ClampedArray(side*side*4)}},
  putImageData(image){frame=image}
 };
 const run=Function('solarCanvas','solarLayers',solarSource+';return solarLens')(
  ()=>({getContext:()=>ctx}),[{},{}])(compact);
 return {
  render:(dx,einstein)=>run(ctx,0,0,12,dx,0,einstein,0),
  reads:()=>reads,
  opacity(x){
   const half=frame.side/2;
   return frame.data[(half*frame.side+half+Math.round(x*half))*4+3];
  }
 };
}

test('An aligned light source forms an annulus and the source texture is read only once',()=>{
 for(const compact of [true,false]){
  const lens=solarFixture(compact);
  lens.render(0,36);
  assert.equal(lens.opacity(0),0);
  assert.equal(lens.opacity(.63),255);
  assert.equal(lens.opacity(-.63),255);
  assert.equal(lens.opacity(.95),0);
  lens.render(20,36);
  assert.equal(lens.opacity(.6),255);
  assert.equal(lens.opacity(-.6),0);
  lens.render(0,0);
  assert.equal(lens.reads(),1);
 }
});
test('A browser blocking canvas reads can still reveal the destination Sun',()=>{
 const lens=solarFixture(true,true);
 lens.render(10,21);lens.render(2,15);lens.render(0,0);
 assert.equal(lens.reads(),1);
});

test('The star field crosses the library swap without resetting its center or phase',()=>{
 const trip=fixture();
 for(const t of [0,2440,2460,2480])trip.step(t);
 const [a,b,c]=trip.crossings;
 assert.ok(a.u<b.u&&b.u<c.u&&c.u-a.u<.026);
 assert.ok(Math.hypot(c.x-a.x,c.y-a.y)<1.5);
 assert.equal(trip.calls.filter(v=>v==='home').length,1);
});

test('Boost travels along the line of sight with three independent plumes and a stable galaxy',()=>{
 const trip=fixture({launch:true});
 trip.step(0);
 trip.step(1340);
 trip.step(1440);
 assert.equal(trip.bursts.length,2);
 assert.ok(trip.bursts[1].phase>trip.bursts[0].phase);
 for(const [i,{x,y,power}] of trip.bursts.entries()){
  assert.equal(x,195);
  assert.equal(power,1);
  assert.equal(x,trip.disks[i].x);
  assert.equal(y,trip.disks[i].y);
 }
 assert.equal(trip.jets.length,18);
 for(const i of [0,3,6])assert.notEqual(trip.jets[i],trip.jets[9+i]);
 trip.step(1950);
 trip.step(2380);
 assert.equal(new Set(trip.disks.map(d=>d.spin)).size,1);
 assert.ok(trip.disks.at(-1).r>trip.disks[0].r*2);
});

test('The departure clears the center to the lower left before ignition',()=>{
 const trip=fixture({launch:true});
 trip.step(0);trip.step(460);
 const [x,y]=trip.style.translate.split(' ').map(parseFloat);
 assert.ok(x<0&&y>0);
 assert.equal(trip.jets.length,0);
 trip.step(790);
 assert.equal(trip.style.opacity,'0');
 assert.equal(trip.jets.length,9);
 trip.step(795);
 assert.equal(trip.jets.length,18);
 trip.step(810);
 assert.equal(trip.jets.length,27);
});

test('A failed flight download still opens the visit. Reduced motion never loads the renderer',async()=>{
 const source=readFileSync(new URL('../src/features/share/flight-loader.js',import.meta.url),'utf8');
 let downloads=0,arrivals=0;
 const motion={enabled:false};
 const loader=Function('motion','document','loadFlight',source+';return {prepareFlight,orbitFlight}')(
  motion,{hidden:false},async()=>{downloads++;throw Error('offline')});
 await loader.prepareFlight();loader.orbitFlight(()=>arrivals++);
 assert.equal(downloads,0);
 motion.enabled=true;
 await loader.prepareFlight();loader.orbitFlight(()=>arrivals++);
 assert.equal(downloads,1);assert.equal(arrivals,2);
});

test('Map launch moves the stage aside, fires the ship and lands without waiting on artwork',()=>{
 const trip=fixture({enter:true});
 trip.advance(450);
 assert.ok(trip.jets.length>0);
 assert.match(trip.stage.style.translate,/^-/);
 trip.advance(780);
 assert.deepEqual(trip.calls,['open']);
 trip.advance(900);
 assert.deepEqual(trip.calls,['open','home']);
 assert(!trip.stage.style.scale&&!trip.stage.style.translate&&!trip.stage.style.opacity);
 trip.nodes.orbitSky={scene:{arrival:{sun:{x:195,y:400,r:34},points:[{x:75,y:340,r:12}]}}};
 trip.nodes.orbitSun.getBoundingClientRect=()=>assert.fail('The projected arrival should not force layout');
 trip.advance(1720);
 assert.ok(trip.classes.has('flightArrived'));
 assert.equal(trip.style['--flight-focus'],undefined);
 trip.advance(2190);
 assert.deepEqual(trip.calls,['open','home','closed']);
 assert.equal(trip.events.size+trip.classes.size,0);
});
test('One missed launch frame cannot skip the halo or leap straight to the Sun',()=>{
 const trip=fixture({enter:true});
 for(let t=0;t<=800;t+=16)trip.step(t);
 const phase=trip.bursts.at(-1).phase;
 trip.step(950);
 const step=trip.bursts.at(-1).phase-phase;
 assert.ok(step>0&&step<.05);
 assert.deepEqual(trip.calls,['open']);
 for(let t=966;t<=2350&&!trip.calls.includes('closed');t+=16)trip.step(t);
 assert.deepEqual(trip.calls,['open','home','closed']);
});
test('A quick callback after a late launch frame keeps the ship moving evenly',()=>{
 const trip=fixture({enter:true});
 for(let t=0;t<=560;t+=16)trip.step(t);
 const phase=()=>trip.bursts.at(-1).phase;
 const before=phase();
 trip.step(628);
 const after=phase();
 trip.step(631);
 const ratio=(phase()-after)/(after-before);
 assert.ok(ratio>.65&&ratio<1.1);
});
test('The black hole resolves into the existing music map and clears its focus effect',()=>{
 const trip=fixture({exit:true});
 trip.step(0);trip.step(540);
 assert.deepEqual(trip.calls,['open','hole','hole']);
 trip.step(1480);trip.step(1920);
 const focus=+trip.stage.style['--flight-focus'];
 assert(focus>0&&focus<1);
 trip.step(2050);trip.step(2520);
 assert.deepEqual(trip.calls.slice(-2),['map','closed']);
 assert.equal(trip.stage.style['--flight-focus'],undefined);
 assert.equal(trip.events.size+trip.classes.size,0);
});
test('Local travel handles interruptions exactly once before and after switching maps',()=>{
 for(const [route,goal] of [['enter','home'],['exit','map']]){
  for(const config of [{enabled:false},{hidden:true}])
   assert.deepEqual(fixture({...config,[route]:true}).calls,[goal]);
  for(const t of [350,1600])for(const action of ['skip','cancel','resize','visibilitychange']){
   const trip=fixture({[route]:true});
   trip.advance(t);
   if(action==='skip')trip.scene.lastChild.onclick();
   else if(action==='cancel')trip.scene.oncancel({preventDefault(){}});
   else trip.events.get(action)();
   assert.deepEqual(trip.calls.slice(-2),[goal,'closed']);
   assert.equal(trip.calls.filter(v=>v===goal).length,1);
   assert(!trip.stage.style.scale&&!trip.stage.style.translate&&!trip.stage.style.opacity);
   assert.equal(trip.classes.size+trip.events.size,0);
  }
 }
});

test('The outward disk loads independently, once, and is absent on a return-only trip',async()=>{
 const code=readFileSync(new URL('../src/features/share/flight-loader.js',import.meta.url),'utf8');
 const images=[];
 class Picture{constructor(){images.push(this)}}
 const api=Function('motion','document','Image','loadFlight',code+';return {prepareFlight,disk:()=>flightBackdrop}')(
  {enabled:true},{hidden:false},Picture,async()=>({}));
 await api.prepareFlight(450,false);
 assert.equal(images.length,0);
 await api.prepareFlight();
 assert.equal(api.disk().ready,false);
 images[0].naturalWidth=704;
 await images[0].onload();
 assert.equal(api.disk().ready,true);
 await api.prepareFlight();
 assert.equal(images.length,1);
});

test('Launch and dive draw through missing and late disk artwork without rebuilding the spiral',()=>{
 const disk={image:{},ready:false};
 let tiles=0,draws=0;
 const ctx={globalAlpha:1,save(){},restore(){},scale(){},translate(){},rotate(){},
  createRadialGradient(){return {addColorStop(){}}},fillRect(){},
  drawImage(image){if(image===disk.image)draws++}};
 const sky=Function('flightBackdrop','solarCanvas',skySource+';return flightSky')(disk,()=>{
  tiles++;return {getContext:()=>ctx};
 })(ctx,390,844,true);
 sky.galaxy(195,240,100,0,0,.5);
 assert.equal(tiles+draws,0);
 disk.ready=true;
 for(const dive of [0,.1,.6])sky.galaxy(195,240,100,0,0,.5,dive);
 assert.equal(draws,3);
 assert.equal(tiles,5);
});

test('A star field skips distant trails while retaining visible points and curves',()=>{
 const sky=Function(skySource+';return flightSky')();
 let strokes=0,points=0;
 const ctx={globalAlpha:1,save(){},restore(){},translate(){},beginPath(){},moveTo(){},
  quadraticCurveTo(){},stroke(){strokes++},fillRect(){points++}};
 const {field}=sky(ctx,390,844,true);
 field(195,422,.25,0,0,0);
 field(195,422,.25,.55,.3,.6);
 assert(points>0&&points<420);
 assert(strokes>0);
 const visible=[points,strokes];
 field(-5000,-5000,.25,0,0,0);
 field(-5000,-5000,.25,.55,.3,.6);
 assert.deepEqual([points,strokes],visible);
});

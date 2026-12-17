import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/features/share/orbit-flight.js',import.meta.url),'utf8');
function fixture({enabled=true,hidden=false,launch=false}={}){
 const classes=new Set(),events=new Map(),calls=[];
 const classList={add:name=>classes.add(name),contains:name=>classes.has(name),
  remove:(...names)=>names.forEach(name=>classes.delete(name))};
 const style={setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}};
 const hooks={addEventListener:(name,f)=>events.set(name,f),removeEventListener:name=>events.delete(name)};
 const button={style:{},focus(){}};
 const ctx={translate(){},rotate(){},fill(){},beginPath(){},arc(){},createLinearGradient(){return {addColorStop(){}}},scale(){},clearRect(){},fillRect(){},save(){},restore(){}};
 const scene={setAttribute(){},children:[{}, {style:{}}],firstChild:{getContext:()=>ctx},lastChild:button,
  showModal(){calls.push('open')},close(){calls.push('closed')},remove(){}};
 const document={...hooks,body:{classList,append(){}},hidden,createElement:()=>scene};
 let frame,waiting=true;
 const point={getBoundingClientRect:()=>({width:42,height:42,left:30,top:100}),style:{},querySelector:()=>waiting};
 const nodes={orbitSun:point,orbitWorld:{classList,style},orbitPlanets:{querySelectorAll:()=>[point]},orbitClose:button};
 const env={document,window:hooks,$:key=>nodes[key],Path2D:class{},myOrbit:{active:!launch,openHome(){this.active=true;calls.push('origin')}},tr:es=>es,ic:()=>'',
  innerWidth:390,innerHeight:844,devicePixelRatio:2,motion:{enabled},
  flightSky:()=>({glow(){},field(){},galaxy(){},blackHole(){calls.push('hole')}}),
  requestAnimationFrame:f=>{frame=f},cancelAnimationFrame:()=>{frame=null}};
 const run=Function(...Object.keys(env),source+';return orbitFlight')(...Object.values(env));
 run(()=>calls.push(launch?'destination':'home'),!launch);
 return {events,scene,calls,classes,step:t=>frame(t),loaded(){waiting=false},style};
}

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

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';
const code=readFileSync(new URL('../src/features/map/lyric-affinity.js',import.meta.url),'utf8');
function fixture(lyrics=20){
 const timers=new Set(),calls=[],draws=[];
 const rows=Array.from({length:8},(_,i)=>({v:{id:i,t:'Song '+i}}));
 let revision=0;
 const env={
  document:{hidden:false},navigator:{},nodes:{contains:()=>false},overlay:{hidden:true},results:{hidden:true},
  cur:{id:9,t:'Root'},active:rows,graph:{},mode:'style',weights:{lyrics},affinityLanguage:'any',
  setTimeout:f=>{timers.add(f);return f},clearTimeout:f=>timers.delete(f),renderId:0,
  quickMap:false,mapFrame:0,floatingVideo:{interacting:false},stage:{classList:{contains:()=>false}},$:()=>({hidden:true}),duringMix:()=>false,
  visibleDepth:3,mapSelection:()=>null,trail:[],at:0,keepOrigin:(_,x)=>x,mapMatches:()=>[...rows].reverse(),
  lyricRevision:()=>revision,allowsSong:()=>true,
  getLyrics:async(v,dead)=>{assert(!dead());calls.push(v.id);revision++;return {instrumental:false}},
  draw:(...args)=>{draws.push(args);schedule()}
 };
 const schedule=Function('env','with(env){'+code+';return scheduleLyricAffinity}')(env);
 const tick=async()=>{const [f]=timers;assert(f);timers.delete(f);await f()};
 return {schedule,tick,calls,draws,env,timers};
}
test('Una sola tanda por selección, tres vecinos habituales u ocho si se prioriza la letra',async()=>{
 for(const weight of [20,100]){
  const {schedule,tick,calls,draws,env,timers}=fixture(weight);
  schedule();schedule();await tick();
  assert.deepEqual(calls,weight===20?[9,0,1,2]:[9,0,1,2,3,4,5,6,7]);
  env.quickMap=true;await tick();assert.equal(draws.length,0);
  env.quickMap=false;await tick();assert.deepEqual(draws,[[false,3]]);
  assert.equal(env.active[0].v.id,7);assert.equal(timers.size,0);
 }
});
test('Cambiar de canción, ahorro de datos o desactivar letra evitan trabajo de red',async()=>{
 const f=fixture();f.schedule();f.env.renderId++;await f.tick();assert.deepEqual(f.calls,[]);
 const g=fixture();g.env.navigator.connection={saveData:true};g.schedule();assert(!g.timers.size);
 const h=fixture(0);h.schedule();assert(!h.timers.size);
});
test('La letra recibida durante un arrastre actualiza el mapa una sola vez al soltar la ventana',async()=>{
 const {schedule,env,tick,draws,timers}=fixture();
 env.floatingVideo.interacting=true;
 schedule.changed(env.cur);
 await tick();await tick();
 assert.equal(draws.length,0);
 env.floatingVideo.interacting=false;
 await tick();
 assert.deepEqual(draws,[[false,3]]);
 assert.equal(timers.size,0);
});
test('La afinidad no sondea la vista oculta y al volver solo actualiza la selección vigente',async()=>{
 const f=fixture();
 f.schedule();
 f.env.document.hidden=true;f.schedule.visibility(true);
 assert.equal(f.timers.size,0);
 f.env.document.hidden=false;f.schedule.visibility(false);
 await f.tick();
 assert.equal(f.calls.length,4);
 f.env.quickMap=true;await f.tick();
 f.env.document.hidden=true;f.schedule.visibility(true);
 f.schedule.changed(f.env.cur);
 assert.equal(f.timers.size,0);
 f.env.document.hidden=false;f.env.quickMap=false;f.schedule.visibility(false);
 assert.equal(f.timers.size,1);
 await f.tick();
 assert.deepEqual(f.draws,[[false,3]]);
 assert.equal(f.timers.size,0);
});
test('Los resultados manuales solo actualizan la selección vigente, una vez cerrado el lector',async()=>{
 const f=fixture();f.schedule.changed({id:-1});assert(!f.timers.size);
 f.env.overlay.hidden=false;f.schedule.changed(f.env.cur);await f.tick();assert(!f.draws.length);
 f.env.overlay.hidden=true;await f.tick();assert.deepEqual(f.draws,[[false,3]]);
 assert.equal(f.timers.size,0);
});

test('El catálogo y la letra se publican juntos, en cualquier orden, incluso tras una hoja de iOS',async()=>{
 for(const discoveryFirst of [false,true]){
  const {env,schedule,tick,timers,draws}=fixture();
  env.active=env.active.slice(0,4);
  env.active[0].linked=true;
  env.motion={backgrounded:false};
  const expanded=env.mapMatches();
  schedule();
  const finish=schedule.discovery();
  if(discoveryFirst)finish(expanded);
  await tick();
  if(!discoveryFirst){
   assert.equal(timers.size,0);
   finish(expanded);
  }
  assert.equal(draws.length,0);
  env.motion.backgrounded=true;schedule.visibility(true);
  assert.equal(timers.size,0);
  env.motion.backgrounded=false;schedule.visibility(false);
  await tick();
  assert.deepEqual(draws,[[false,3]]);
  assert.equal(env.active.length,8);
  assert.equal(timers.size,0);
 }
});

test('Una respuesta de una vista anterior no sustituye el nuevo centro ni su clasificación',async()=>{
 const {env,schedule,tick,timers,draws}=fixture(100);
 const first=Promise.withResolvers();
 env.getLyrics=async()=>first.promise;
 schedule();
 const batch=tick();
 env.renderId++;env.cur={id:42,t:'New'};env.active=[];
 first.resolve({instrumental:false});
 await batch;
 assert.equal(draws.length,0);
 assert.equal(timers.size,0);
});

// Cliente, perfiles, mapa y cola reales. Los vocabularios artificiales
// comparten cada vez más palabras para hacer cambiar al líder intermedio.
const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
const integration=[...engineFiles,'data/related-releases.js','features/map/origin.js',
 'features/player/next-in-loop.js','features/player/affinity-loop.js',
 'services/lyrics.js','features/map/lyric-affinity.js'].map(read).join('\n');
function liveMap(manual){
 const timers=new Set(),samples=[],draws=[],synced=[],cancelled=[];
 const common=[20,0,1,6,11,15,18,20,0];
 const env={
  SEED:JSON.parse(read('data/catalog.json')),localStorage:{getItem:()=>null},matchMedia:()=>({matches:false}),
  location:{hostname:'localhost'},delay:async()=>{},document:{hidden:false},navigator:{},
  nodes:{contains:()=>false},overlay:{hidden:true},results:{hidden:true},quickMap:false,mapFrame:0,
  floatingVideo:{interacting:false},stage:{classList:{contains:()=>false}},$:()=>({hidden:true}),
  mapSelection:()=>null,duringMix:()=>false,streaming:null,preparedVideo:null,
  setTimeout:f=>{timers.add(f);return f},clearTimeout:f=>timers.delete(f),
  cancelPreviewPlan:()=>cancelled.push(true),syncPlayer:()=>synced.push(app.snapshot()),
  fetch:async()=>{
   const n=common[samples.length];
   samples.push(app.snapshot());
   const lyrics=[...'abcdefghijklmnopqrst'].map((c,i)=>(i<n?'comun':'ajeno')+c).join(' ');
   return Response.json({lyrics,instrumental:false,source:'https://lrclib.net/api/get/1'});
  },
  manual,draws
 };
 const app=spanishModule(...Object.keys(env),integration+`
  indexRelatedReleases();
  Object.assign(weights,{style:35,genre:40,tempo:15,lyrics:100,era:10,chords:10,progression:20,structure:10});
  const cur=item(albums.find(a=>a.tracks.includes('Blinding Lights')),'Blinding Lights');
  const trail=[{}],at=0,mode='style',visibleDepth=0;
  let renderId=1,graph,active=mapMatches(cur),position=0,queue,queueId;
  function project(){
   graph=chartRoot(phoneGeometry(390,530,active.length,true),cur,active,390,530);
   initLayers(graph);
   scheduleLyricAffinity();
  }
  function snapshot(){
   return [graph.records[graph.leaders[0]].v.t,loopCandidate().t,lyricRevision()];
  }
  const currentSample=cur;
  function draw(){project();draws.push(snapshot());syncMapPlayer()}
  project();
  startLoop(cur);
  if(manual)queuedNext=active[1].v;
  const previewPlan={id:loopCandidate().id};
  return {snapshot,project,leave:()=>renderId++};
 `)(...Object.values(env));
 const tick=async()=>{const [fn]=timers;assert(fn);timers.delete(fn);await fn()};
 return {...app,timers,samples,draws,synced,cancelled,tick};
}

test('Nueve respuestas dejan la estrella y Loop intactos hasta la revisión final y respetan la cola manual',async()=>{
 for(const manual of [false,true]){
  const app=liveMap(manual),initial=app.snapshot();
  await app.tick();
  assert.equal(app.samples.length,9);
  assert(app.samples.every(row=>row.join()===initial.join()));
  app.project(); // Cambio de tamaño antes de mostrar los resultados.
  assert.deepEqual(app.snapshot(),initial);
  assert.deepEqual(app.draws,[]);
  assert.deepEqual(app.synced,[]);
  await app.tick();
  const final=app.snapshot();
  assert.notEqual(final[0],initial[0]);
  assert.equal(final[0],'Sober II (Melodrama)');
  assert.equal(final[1],manual?initial[1]:final[0]);
  assert.equal(final[2],initial[2]+1);
  assert.deepEqual(app.draws,[final]);
  assert.deepEqual(app.synced,[final]);
  assert.equal(app.cancelled.length,manual?0:1);
  assert.equal(app.timers.size,0);
 }
});

test('Salir después de las consultas descarta los perfiles que aún no se mostraron',async()=>{
 const app=liveMap(false),initial=app.snapshot();
 await app.tick();
 app.leave();
 await app.tick();
 assert.deepEqual(app.snapshot(),initial);
 assert.deepEqual(app.draws,[]);
 assert.deepEqual(app.synced,[]);
});

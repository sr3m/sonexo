import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const code=[...engineFiles,'services/itunes.js','services/catalog.js','data/related-releases.js',
 'data/seasonal.js','data/chart-artists.js','data/chart-global.js','features/charts/global.js',
 'features/map/origin.js','features/map/discovery.js','features/search/network-search.js'].map(read).join('\n');

function session(directory=()=>[]){
 const timers=new Set(),queries=[],draws=[];
 const env={SEED:JSON.parse(read('data/catalog.json')),matchMedia:()=>({matches:false}),
  localStorage:{getItem:()=>null},rememberSample(){},document:{},myOrbit:{},location:{hostname:'localhost'},
  navigator:{onLine:true},overlay:{hidden:true},results:{hidden:true},quickMap:false,mapFrame:0,
  stage:{classList:{contains:()=>false}},nodes:{contains:()=>false},duringMix:()=>false,
  setTimeout(f){timers.add(f);return f},clearTimeout:f=>timers.delete(f),listen(){},
  draw:(...args)=>draws.push(args),async fetch(path){
   const url=new URL(path,'https://sonexo.app/');
   assert.deepEqual([...url.searchParams.keys()],['genre']);
   const tag=url.searchParams.get('genre');
   queries.push(tag);
   return Response.json({tag,results:await directory(tag)});
  }};
 const api=spanishModule(...Object.keys(env),code+`
  indexRelatedReleases();
  let trail=[],at=0,cur,active,mode='style',renderId=0,graph={},visibleDepth=2;
  function select(v,{other=true,language='any',origin,selection}={}){
   affinityOtherArtist=other;affinityLanguage=language;cur=v;renderId++;
   trail[0]={v,origin,selection};active=keepOrigin(v,mapMatches(v),origin);
   scheduleSongDiscovery();
   return active;
  }
  return {select,rows:()=>active,scheduleSongDiscovery,artistWindow,match,allowsSong,affinityKey,primaryArtistKey,
   song:title=>item(albums.find(a=>a.tracks.includes(title)),title),
   store:x=>item(fromStore(x),x.trackName),album:addAlbum,item};
 `)(...Object.values(env));
 function tick(){
  const fn=timers.values().next().value;
  assert.ok(fn);timers.delete(fn);return fn();
 }
 return {...api,env,queries,draws,timers,tick};
}
function entry(n,genre='Jazz'){
 return {kind:'song',source:'apple',collectionId:10000+n,trackId:20000+n,artistName:'Artist '+n,
  collectionName:'Edition '+n,trackName:'Track '+n,primaryGenreName:genre};
}
const batch=genre=>Array.from({length:14},(_,i)=>entry(i+1,genre));

test('El catálogo de género completa ocho artistas sin repetir origen, versiones ni escuchas recientes',async()=>{
 const app=session(()=>[entry(0),{...entry(15),trackName:'Track 0 (Live)'},...batch('Jazz')]);
 const seed=app.store(entry(0)),origin=app.store(entry(16));
 app.artistWindow.add('artist 1');
 const before=app.select(seed,{origin});
 assert.ok(before.length<5);
 app.scheduleSongDiscovery();
 assert.equal(app.timers.size,1);
 await app.tick();
 assert.deepEqual(app.queries,['jazz']);
 const rows=app.rows();
 assert.equal(rows.length,8);
 assert.equal(rows.find(m=>m.origin).v,origin);
 assert.equal(new Set([seed,...rows.map(m=>m.v)].map(app.affinityKey)).size,9);
 assert.equal(new Set(rows.map(m=>app.primaryArtistKey(m.v))).size,8);
 assert(!rows.some(m=>m.v.artist==='Artist 1'));
 for(const row of rows){
  assert(row.linked&&app.allowsSong(seed,row.v));
  assert.equal(row.score,app.match(seed,row.v).score);
 }
 assert.deepEqual(app.draws,[[false,2]]);
 app.scheduleSongDiscovery();
 assert.equal(app.timers.size,0);
});

test('En metal se buscan artistas compatibles aunque la edición esté catalogada como rock',async()=>{
 const app=session(()=>batch('Metal')),v=app.song('Heroine');
 assert.equal(app.select(v).length,4);
 await app.tick();
 assert.deepEqual(app.queries,['metal']);
 assert.equal(app.rows().length,8);
 assert(app.rows().every(row=>row.linked&&app.allowsSong(v,row.v)));
 assert(app.rows().some(row=>row.genreFamily&&!row.starEligible));
});

test('Si un subgénero está vacío se intenta su familia musical inmediata',async()=>{
 const app=session(tag=>tag==='bachata'?batch('Bachata'):[]);
 const v=app.store(entry(0,'Romantic bachata'));
 const before=app.select(v);
 assert(before.length<8);
 await app.tick();
 assert.deepEqual(app.queries,['romantic bachata','bachata']);
 assert.equal(app.rows().length,8);
});

test('No se amplían selecciones manuales ni se hacen consultas de fondo sin red o con ahorro de datos',async()=>{
 for(const offline of [true,false]){
  const app=session(()=>batch('Jazz')),seed=app.store(entry(0));
  app.select(seed,{selection:{}});
  assert.equal(app.timers.size,0);
  if(offline)app.env.navigator.onLine=false;
  else app.env.navigator.connection={saveData:true};
  app.select(seed);
  await app.tick();
  assert.deepEqual(app.queries,[]);
  assert.equal(app.rows().length,0);
 }
});

test('El idioma estricto no admite canciones sin idioma conocido y un fallo conserva el mapa',async()=>{
 for(const fail of [true,false]){
  const app=session(()=>{if(fail)throw Error('offline');return batch('Jazz')});
  const seed=app.store(entry(0)),valid=app.store(entry(17));
  valid.a.trackLanguages={'track 17':'es'};
  const before=app.select(seed,{language:'es'});
  assert.equal(before.length,1);
  await app.tick();
  assert.deepEqual(app.queries,['jazz']);
  assert.equal(app.rows(),before);
  assert.equal(app.draws.length,0);
 }
});

test('Una respuesta tardía respeta el cambio de canción y los paneles abiertos',async()=>{
 for(const leave of [true,false]){
  const pending=Promise.withResolvers(),app=session(()=>pending.promise);
  const before=app.select(app.store(entry(0)));
  const job=app.tick();
  await Promise.resolve();
  assert.deepEqual(app.queries,['jazz']);
  app.env.overlay.hidden=false;
  const expected=leave?app.select(app.song('Yellow'),{other:false}):before;
  pending.resolve(batch('Jazz'));
  await job;
  assert.equal(app.rows(),expected);
  assert.equal(app.draws.length,0);
  app.env.overlay.hidden=true;
  if(!leave){
   await app.tick();
   assert.equal(app.rows().length,8);
   assert.equal(app.draws.length,1);
  }
 }
});

test('Una recopilación puede aportar varios artistas con títulos distintos aunque sea el disco del centro',()=>{
 const app=session();
 const album=app.album({id:'mix',artist:'Various Artists',title:'Mix',tracks:['A','B','C','D'],
  tags:[],storeGenre:'Jazz',artists:{a:'First',b:'Second',c:'Third',d:'First'}});
 const rows=app.select(app.item(album,'A'));
 assert.deepEqual(rows.map(m=>m.v.artist).sort(),['Second','Third']);
});

test('Sin otros discos se aprovechan las canciones válidas de la misma edición',()=>{
 const app=session();
 const album=app.album({id:'only',artist:'One',title:'Only',tags:[],storeGenre:'Jazz',
  tracks:['Intro','Center','Center (Live)','A','B','C','D','E','F','G','H','Outro']});
 const rows=app.select(app.item(album,'Center'),{other:false});
 assert.deepEqual(rows.map(m=>m.v.t).sort(),[...'ABCDEFGH']);
});

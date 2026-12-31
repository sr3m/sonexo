import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const code=[...engineFiles,'data/related-releases.js','features/map/render.js',
 'features/player/next-in-loop.js','features/player/affinity-loop.js','features/player/loop-motion.js'].map(read).join('\n');
function session(){
 const storage=new Map();
 const env={SEED:JSON.parse(read('data/catalog.json')),matchMedia:()=>({matches:false}),
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},cap:s=>s,limit:(x,a,b)=>Math.min(b,Math.max(a,x))};
 return spanishModule(...Object.keys(env),code+`
  indexRelatedReleases();
  const songs=albums.flatMap(a=>a.tracks.filter(t=>t&&!interlude(t)).map(t=>branchItem(a,t)));
  let graph,cur,position,queue,queueId,currentSample,scans=0;
  const document={hidden:false},motion={enabled:false},visibleDepth=0,streaming={},mode='style';
  const previewPlan=null,preparedVideo='',playbackFraction=0;
  function planNextVideo(){}
  const buttons={},$=id=>buttons[id]??={setAttribute(){},querySelector(){return null}};
  function ic(){return ''}
  function refreshMotion(){}
  function credit(){}
  function notify(){}
  function syncPlayer(){loopMotion.sync()}
  function isRunning(){return true}
  function playAt(i){position=i;currentSample=queue[i]}
  const catalog=related;
  related=(v,n)=>{scans++;return catalog(v,n)};
  function map(root,rows,height=510){
   cur=root;
   graph=chartRoot(phoneGeometry(390,height,rows.length),root,rows,390,height);
   initLayers(graph);
   graph.lyricsRevision=lyricRevision();
   return graph;
  }
  return {songs,weights,item,map,match,related,branchDetails,registerLyrics,refreshDirectMatches,
   hear:rememberRecording,loopProjection,filter:on=>affinityOtherArtist=on,
   play(v){currentSample=v;queue=[v];position=0;rememberRecording(v)},
   preview:()=>nextInLoop(cur,recentRecordings(),loopUnavailable,loopDirect(cur),true),
   toggle:()=>toggleLoop(cur),advance(){advanceAudio();return currentSample},
   nextInLoop,keyOf,loopCandidate,startLoop,loopVisited,loopUnavailable,scans:()=>scans};
 `)(...Object.values(env));
}

test('Sleepyhead · apagar y reactivar conserva la clasificación original y reproduce la pista anticipada',()=>{
 for(const reason of ['available','heard','origin','artist']){
  const app=session();
  // Perfiles de prueba para dos lanzamientos externos, sin consultar proveedores.
  const track=(t,artist)=>app.item({id:t,title:t,artist,tracks:[t],year:2024,
   tags:['alternative rock','guitarras'],profileGenres:['rock alternativo']},t);
  const root=track('Sleepyhead','Jutes'),best=track('Takes Two','Jutes'),other=track('Eternal Summer','The Strokes');
  const rows=[other,best].map(v=>app.match(root,v));
  assert(rows[1].score>rows[0].score);
  if(reason==='origin')rows[1].origin=true;
  if(reason==='heard')app.hear(best);
  if(reason==='artist')app.filter(true);
  const net=app.map(root,rows);
  app.play(root);
  const expected=reason==='available'?best:other;
  const highest=()=>net.records[net.leaders[0]].v;
  const label=()=>app.branchDetails(net,net.leaders[0]).affinity;
  const original=label();
  for(let i=0;i<3;i++){
   assert.equal(highest(),best);
   assert.equal(app.preview(),expected);
   assert.equal(app.loopVisited.size,0);
   app.toggle();
   assert.equal(app.loopCandidate(),expected);
   assert.equal(net.records[net.leader].v,expected);
   assert.equal(highest(),best);
   assert.equal(label(),original);
   if(i<2){app.toggle();assert.equal(net.records[net.leader].v,best)}
  }
  assert.equal(app.advance(),expected);
  assert.equal(app.scans(),0);
 }
});

test("What I've Done · la estrella y el salto eligen la misma edición de Numb aunque haya una versión anterior",()=>{
 const app=session();
 const track=(title,artist)=>app.item({id:title,title,artist,tracks:[title],tags:['hard rock']},title);
 const root=track("What I've Done",'LINKIN PARK'),heard=track('Is It Really You?','Sleep Token & Loathe');
 const next=track('Numb','LINKIN PARK'),live=track('Numb (Live)','LINKIN PARK');
 assert.equal(app.keyOf(next),app.keyOf(live));
 const rows=[heard,live,next].map((v,i)=>({...app.match(root,v),score:[21,14,18.48][i],linked:true}));
 const net=app.map(root,rows);
 app.hear(heard);app.play(root);app.toggle();
 assert.equal(net.records[net.leaders[0]].v,heard);
 assert.equal(net.records[net.leader].v,next);
 assert.equal(net.loopIndex,net.leader);
 assert.equal(app.branchDetails(net,net.leader).affinity,'77% de afinidad');
 assert.equal(app.advance(),next);
});

test('El relevo del catálogo cabe junto al origen incluso con dos espacios y conserva la selección original',()=>{
 const app=session(),root=app.songs.find(v=>v.t==='MERCURIO');
 const [best,...rest]=app.related(root,24);
 const [second,third,other]=rest.filter(m=>m.score<best.score);
 const rows=Object.freeze([second,{...third,origin:true},best].map(m=>Object.freeze(m)));
 const net=app.map(root,rows);
 assert.equal(net.records[net.leaders[0]].v,best.v);
 app.play(root);app.hear(best.v);app.hear(second.v);
 const scans=app.scans();
 assert.equal(app.preview(),undefined);
 assert.equal(app.scans(),scans);
 const projection=app.loopProjection(net,rows,other.v,3);
 assert.equal(projection.length,3);
 assert.equal(projection.at(-1).v,other.v);
 assert(projection.some(row=>row.origin));
 const shown=app.map(root,projection);
 assert.equal(shown.records[shown.leaders[0]].v,best.v);
 assert.equal(rows[0].v,second.v);
 const tiny=app.map(root,rows,230);
 const compact=app.loopProjection(tiny,rows,other.v,2);
 assert.deepEqual(compact.map(m=>m.v),[third.v,other.v]);
 assert.equal(tiny.records[tiny.leaders[0]].v,best.v);
 const stronger=app.loopProjection(app.map(root,rows.slice(0,2)),rows,best.v,2);
 assert.deepEqual(stronger.map(m=>m.v),[third.v,best.v]);
});

test('Make Them Cry · si termina antes del redibujo, Loop reproduce la estrella visible de Don Toliver',()=>{
 for(const startEarly of [true,false]){
  const app=session(),root=app.songs.find(v=>v.t==='Make Them Cry');
  // Dos fichas externas simuladas. La segunda pasa al primer puesto al
  // comparar vocabularios, mientras la actualización del mapa sigue pendiente.
  const track=(t,artist,year,tags)=>app.item({id:t,title:t,artist,year,tags,
   profileGenres:['hip hop','rap'],tracks:[t]},t);
  const e85=track('E85','Don Toliver',2026,['bajo','ritmo urbano']);
  const drake=track('Madiba Riddim','Drake',2017,['bajo','ritmo urbano','piano']);
  const net=app.map(root,[drake,e85].map(v=>app.match(root,v)));
  const star=()=>net.records[net.leaders[0]].v;
  assert.equal(star(),e85);
  if(startEarly){app.startLoop(root);assert.equal(app.loopCandidate(),e85)}
  app.registerLyrics(root,'shared alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo');
  app.registerLyrics(e85,'shared lima mike november oscar papa quebec romeo sierra tango uniform victor');
  assert(app.match(root,drake).score>app.match(root,e85).score);
  assert.equal(star(),e85);
  assert.equal(app.preview(),e85);
  if(!startEarly)app.startLoop(root);
  assert.equal(app.loopCandidate(),star());
  assert.equal(app.advance(),e85);
  assert.equal(app.scans(),0);
 }
});

test('Heroine · Loop cambia del 42 % al 82 % cuando el mapa publica la nueva estrella sin recorrer el catálogo',()=>{
 const app=session();
 Object.assign(app.weights,{style:35,genre:40,tempo:15,lyrics:100,era:10,chords:10,progression:20,structure:10});
 const get=title=>app.songs.find(v=>v.t===title);
 const root=get('Heroine'),yellow=get('Yellowjacket (feat. Sam Carter)'),hurt=get('Hurt You');
 const rows=[yellow,hurt].map(v=>Object.freeze(app.match(root,v)));
 const net=app.map(root,rows);
 app.startLoop(root);
 assert.equal(app.loopCandidate(),yellow);
 assert.equal(net.leaders[0],0);
 // Vocabularios sintéticos, con una sola palabra en común.
 app.registerLyrics(root,'shared alpha bravo charlie delta echo foxtrot golf hotel india juliet kilo');
 app.registerLyrics(yellow,'shared lima mike november oscar papa quebec romeo sierra tango uniform victor');
 assert.equal(app.match(root,yellow,true).percent,42);
 assert.equal(app.match(root,hurt,true).percent,82);
 assert.equal(app.loopCandidate(),yellow);
 assert.equal(app.nextInLoop(root,new Set(),new Set(),rows),hurt);
 const sizes=net.records.map(row=>row.s);
 assert(app.refreshDirectMatches(net,root));
 assert.equal(net.leaders[0],1);
 assert.equal(app.loopCandidate(),hurt);
 assert.equal(net.records[0].assessed,4);
 assert.equal(net.records[1].assessed,3);
 assert.equal(app.branchDetails(net,0).affinity,'42% de afinidad');
 assert.equal(app.branchDetails(net,1).affinity,'82% de afinidad');
 assert.equal(app.refreshDirectMatches(net,yellow),false);
 assert.deepEqual(net.records.map(row=>row.s),sizes);
 assert.equal(app.map(root,rows,230).leaders[0],1);
 assert.equal(rows[0].score,rows[1].score);
 app.loopVisited.add(app.keyOf(hurt));
 assert.equal(app.loopCandidate(),yellow);
 assert.equal(net.leaders[0],1);
 assert.equal(app.scans(),0);
});

test('Catálogo ampliado · estrella y bucle siguen la puntuación máxima tanto en móvil como con ocho portadas',()=>{
 const app=session(),empty=new Set();
 let cases=0;
 for(const root of app.songs){
  const rows=app.related(root);
  if(!rows.length)continue;
  const top=Math.max(...rows.map(m=>m.score));
  assert.equal(rows[0].score,top,root.title);
  for(const height of [230,650]){
   const net=app.map(root,rows,height);
   const star=net.records[net.leaders[0]];
   assert.equal(star.score,top,root.title);
   const calls=app.scans();
   const next=app.nextInLoop(root,empty,empty,net.records);
   assert.equal(next,star.v,root.title);
   if(net.records.length>1){
    const heard=new Set([app.keyOf(next)]);
    const other=app.nextInLoop(root,heard,empty,net.records);
    const available=net.records.filter(r=>!heard.has(app.keyOf(r.v)));
    assert.equal(app.match(root,other).score,Math.max(...available.map(m=>m.score)),root.title);
   }
   assert.equal(app.scans(),calls,root.title);
  }
  cases++;
 }
 assert(cases>=500);
});

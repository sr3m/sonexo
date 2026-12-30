import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';

const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const seed=read('data/catalog.json');
const boot=spanishModule('SEED','matchMedia','profileSession','localStorage','sessionStorage',[
 ...engineFiles.map(read),read('features/library/galaxies.js'),
 read('core/orbit.js').replace('export function','function'),
 'return {saved,recent,byId,related,orbitRanking,orbitEntry,galaxies,keyOf}'
].join('\n'));

function start(saved,recent,signedIn=false){
 const writes=[];
 const storage=(prefix,values)=>({
  getItem:key=>key.startsWith(prefix)?JSON.stringify(values[key.slice(prefix.length)]):null,
  setItem:key=>writes.push(key)
 });
 const profile=signedIn?{
  name:'listener',prefix:()=>'sonexo.user.listener.',sync:key=>key==='saved',
  value:()=>saved,set:key=>writes.push(key)
 }:undefined;
 const app=boot(JSON.parse(seed),()=>({matches:false}),profile,
  storage('sonexo.v1.',signedIn?{}:{saved,recent}),storage('sonexo.user.listener.',{recent}));
 assert.deepEqual(writes,[]);
 return app;
}

for(const signedIn of [false,true]){
 test('Una pista importada de SoundCloud conserva su marcador sin enlaces externos '+(signedIn?'en el perfil':'como invitado'),()=>{
  const extra={id:'sc-293',origin:'soundcloud',complete:true,artist:'Grupo',title:'Luz',year:2020,
   tags:['Pop'],tracks:['Luz'],url:'https://soundcloud.com/grupo/luz',cover:'https://i1.sndcdn.com/cover.jpg'};
  const row={a:extra.id,t:'Luz',extra},original=structuredClone(row);
  const {saved,recent,galaxies}=start([row],[row],signedIn);
  assert.deepEqual(row,original);
  assert.equal(saved[0].a,recent[0].a);
  assert.equal(saved[0].a.origin,'shared');
  assert.equal(saved[0].a.url,'');
  assert.equal(saved[0].a.cover,'');
  const track=['sc-293','Luz','Grupo','Luz',2020,'',0,['pop']];
  assert.equal(galaxies.decodeTrack(track).id,saved[0].id);
  const visitor=start([],[]).galaxies.decodeTrack(track);
  assert.equal(visitor.title,'Luz');
  assert.equal(visitor.artist,'Grupo');
  assert.equal(visitor.a.origin,'shared');
  assert.equal(visitor.a.url,'');
 });
 test('Un registro dañado no bloquea el inicio '+(signedIn?'del perfil':'del invitado'),()=>{
  const local={a:'1440838039',t:'Nangs'};
  const extra={id:'701',title:'Disco',artist:'Grupo',tags:['Pop'],tracks:['Uno','Dos']};
  const single={a:extra.id,t:'Uno',extra};
  const saved=[null,local,{a:'702',t:'Otra',extra},{...single,extra:{...extra,tags:[null]}},
   {...single,extra:{...extra,tracks:{}}},
   {...single,extra:{...extra,origin:'apple',year:2020,releaseDates:{uno:{toString:null}}}},
   single,{a:extra.id,t:'Dos'},false];
  const original=structuredClone(saved);
  const app=start(saved,[null,{a:local.a,t:7},{a:local.a}],signedIn);
  assert.deepEqual(app.saved.map(v=>v.t),['Nangs','Uno','Dos']);
  assert.equal(app.recent[0].title,'Currents');
  assert.equal(app.recent.length,1);
  assert.equal(app.byId.has('702'),false);
  assert.equal(app.saved[1].a,app.saved[2].a);
  assert.deepEqual(app.saved[1].a.tags,['pop']);
  assert.ok(app.related(app.saved[0]).length);
  app.saved[1].a.tracks.push('Tres');
  assert.deepEqual(saved,original);
  assert.deepEqual(start({},[local],signedIn).recent.map(v=>v.t),['Nangs']);
  assert.deepEqual(start([local],'incompleto',signedIn).saved.map(v=>v.t),['Nangs']);
 });
}

test('Los índices de una biblioteca grande conservan el orden de los corazones, los créditos y los ID',()=>{
 const {orbitRanking,orbitEntry,galaxies,keyOf}=start([],[]);
 const tracks=Array.from({length:80},(_,i)=>[String(8000+i),'Pista '+i,'Artista','Disco',2020,'',9000+i,[]]);
 tracks[2][6]=0;
 tracks.push(['1440838039','Nangs']);
 const marked=tracks.map(track=>galaxies.decodeTrack(track));
 const entries=tracks.map((track,i)=>({key:keyOf(marked[i]),track,liked:false,plays:i,searches:0}));
 // Aun si hay una coincidencia exacta sin corazón, gana el primer corazón
 // por crédito o ID. Un ID ausente (0) nunca identifica una grabación.
 entries.push(
  {key:'crédito',track:[...tracks[0].slice(0,6),0,[]],liked:true},
  {key:'edición',track:['300','Otra','Otra voz','Disco',2020,'',9000,[]],liked:true},
  {key:'álbum',track:['400','Nueva','Solista','Disco',2020,'',9001,[]],liked:true}
 );
 const expected=marked.map(v=>orbitEntry(entries,keyOf(v),galaxies.encodeTrack(v)).key);
 let reads=0;
 const counted=entries.map(row=>({...row,get track(){reads++;return row.track}}));
 const rows=orbitRanking(counted,[...marked,marked[1]]);
 const actual=new Map(rows.filter(row=>row.bookmark).map(row=>[row.bookmark,row.key]));
 assert.deepEqual(marked.map(v=>actual.get(v)),expected);
 assert.deepEqual(expected.slice(0,2),['crédito','álbum']);
 assert.equal(expected[2],keyOf(marked[2]));
 assert.ok(reads<entries.length*5,'Las fichas se leen por lote y no por cada marcador');
});

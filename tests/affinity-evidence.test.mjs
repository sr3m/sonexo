import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {engineFiles} from '../build.mjs';
import {localizedModule} from './localized-module.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const source=[...engineFiles,'services/itunes.js','data/chart-global.js','features/player/next-in-loop.js',
 'features/compare/composition.js','features/compare/compare.js'].map(read).join('\n');
function session(){
 const locale={language:'es'};
 const env={SEED:JSON.parse(read('data/catalog.json')),matchMedia:()=>({matches:false}),
  localStorage:{getItem:()=>null},rememberSample(){},$:()=>({}),esc:s=>s,cap:s=>s};
 const api=localizedModule(locale,...Object.keys(env),source+`
  return {item,match,weights,qualifies,prepareSong,songScore,linkedScore,fromStore,chartSnapshot,
   rankNeighbors,related,comparisonReport,nextInLoop,affinityKey,addAlbum};`)(...Object.values(env));
 let i=0;
 function track(genre,bpm,extra={}){
  const id='test-'+(++i);
  const a={id,title:id,artist:id,tracks:[id],tags:[],profileGenres:[genre].flat(),...extra};
  return {...api.item(a,id),bpm};
 }
 function store(genre,artist='artist-'+i){
  const x={kind:'song',trackName:'Song '+(++i),collectionId:600+i,collectionName:'Album '+i,
   artistName:artist,primaryGenreName:genre,releaseDate:'2020-01-02'};
  return api.item(api.fromStore(x),x.trackName);
 }
 function check(a,b){
  const m=api.match(a,b,true);
  assert.deepEqual(m.values,api.match(b,a,true).values);
  assert.equal(api.linkedScore(a,b),m.linked?m.score:0);
  assert.equal(api.songScore(api.prepareSong(b),api.prepareSong(a)),m.linked?m.score:0);
  return m;
 }
 return {...api,...env,track,store,check,locale};
}

test('Una categoría y sus estilos derivados no dan dos votos ni una estrella de catálogo',()=>{
 const {store,check,weights,comparisonReport,locale}=session();
 const a=store('Pop'),b=store('Pop');
 const m=check(a,b);
 assert(m.linked&&m.inferredStyle&&!m.starEligible&&!m.catalogOnly);
 assert.deepEqual(m.criteria,['genre','era']);
 assert.equal(m.values.style,.45);
 assert(!m.reasons.includes('synth pop'));
 assert.match(comparisonReport(a,b),/Estilo estimado a partir del género/);
 const pulse=check({...a,bpm:100},{...b,bpm:101});
 assert(pulse.starEligible);
 assert.deepEqual(pulse.criteria,['genre','tempo','era']);
 const x=store('Jazz'),y=store('Classical');
 assert(!check(x,y).linked);
 weights.genre=0;
 assert(check(x,y).linked);
 locale.language='en';
 assert.match(comparisonReport(a,b),/Style estimated from genre/);
});

test('Los alias se cuentan una vez y los parentescos directos reciben crédito parcial',()=>{
 const {track,check,comparisonReport,locale}=session();
 for(const [es,en] of [['rock alternativo','Alternative Rock'],['electrónica','Electronic'],
  ['reguetón','Reggaeton'],['hip hop','Hip-Hop/Rap'],['R&B','R&B/Soul']]){
  const row=check(track([es,en]),track(en));
  assert.equal(row.values.genre,1);
  assert.deepEqual(row.genre,[es]);
 }
 const a=track('K-pop'),b=track('Pop'),m=check(a,b);
 assert.equal(m.values.genre,.5);
 assert(m.linked&&!m.starEligible&&m.genreFamily);
 assert.deepEqual(m.genre,[]);
 assert.match(comparisonReport(a,b),/Género y subgénero/);
 locale.language='en';
 assert.match(comparisonReport(a,b),/Genre and subgenre/);
 assert(!check(a,track('J-pop')).linked);
 assert(!check(track('Pop'),track('Dream pop')).linked);
 assert(!check(track(['salsa','Latin']),track(['bachata','Música latina'])).linked);
 assert(!check(track('Latin'),track('Pop latino')).linked);
 assert(!check(track('Rock'),track('Metal')).linked);
});

test('El doble tempo necesita respaldo activo, no sustituye al pulso directo ni aparece en medianas',()=>{
 const {track,check,weights,comparisonReport,locale}=session();
 const a=track('Rock',86),b=track('Rock',172);
 const exact=check(a,b);
 assert.equal(exact.values.tempo,.5);
 assert(exact.doublePulse&&exact.criteria.includes('tempo'));
 assert(exact.reasons.includes('pulso a doble tempo'));
 assert.match(comparisonReport(a,b),/86 y 172 BPM · Pulso a doble tempo/);
 locale.language='en';
 assert.match(comparisonReport(a,b),/Half-time or double-time pulse/);
 const near=check(a,track('Rock',175)),direct=check(a,track('Rock',96));
 assert(direct.values.tempo>exact.values.tempo&&near.values.tempo<exact.values.tempo);
 assert(near.criteria.includes('tempo'));
 assert(!check(a,track('Rock',179)).criteria.includes('tempo'));
 assert.equal(check(a,track('Rock',0)).values.tempo,null);
 assert.equal(check(a,track('Rock',Infinity)).values.tempo,null);
 assert(!check({...a,t:''},{...b,t:''}).doublePulse);
 assert(!check(a,track('Jazz',172)).linked);
 weights.genre=0;
 const unsupported=check(a,b);
 assert(!unsupported.doublePulse&&!unsupported.linked);
 assert.equal(unsupported.values.tempo,Math.exp(-86/15));
});

test('El cruce de ficha y etiquetas editoriales es parcial y cuenta una sola vez',()=>{
 const {track,check}=session();
 const a=track('rock',0,{tags:['ambiente']}),b=track('jazz',0,{tags:['percusión caribeña']});
 a.profile=['percusión caribeña'];
 const m=check(a,b);
 assert(m.linked&&!m.starEligible);
 assert.deepEqual(m.criteria,['style']);
 assert.equal(m.values.style,.65*.9);
 assert.deepEqual(m.reasons,['percusión caribeña']);
 assert(check(a,{...b,profile:a.profile}).criteria.includes('style'));
});

test('Los empates con pocos datos son reproducibles y varían con la referencia',()=>{
 const {SEED,item,related,rankNeighbors,affinityKey,nextInLoop}=session();
 const album=SEED.find(a=>a.artist==='Drake'),first=new Set();
 for(const t of album.tracks){
  const v=item(album,t),rows=related(v);
  assert.deepEqual(rows.slice(0,3),rankNeighbors(v,3));
  assert.equal(new Set(rows.map(m=>affinityKey(m.v))).size,rows.length);
  assert(rows.every(m=>!m.starEligible&&!/\b(intro|outro|skit|interlude)\b/i.test(m.v.t)));
  assert.equal(nextInLoop(v,new Set(),new Set(),rows),rows[0].v);
  first.add(rows[0].v.t);
 }
 assert(first.size>1);
});

test('El bucle omite interludios externos y conserva otros discos para la siguiente ronda',()=>{
 const {track,addAlbum,item,rankNeighbors,nextInLoop,weights}=session();
 for(const key in weights)weights[key]=key==='genre'?100:0;
 const seed=track('grupo de prueba');
 const release=(id,artist,genres,tracks)=>addAlbum({id,title:id,artist,profileGenres:genres,tracks,tags:[]});
 const genre=['grupo de prueba'];
 const original=release('a','Uno',genre,['Pista A','Pista B','Pausa (Interlude)']);
 const other=release('b','Uno',[...genre,'otra categoría'],['Otra edición']);
 for(let i=0;i<6;i++)release('x'+i,'Grupo '+i,genre,['Tema '+i]);
 const ranked=rankNeighbors(seed,20);
 assert.equal(ranked.length,9);
 assert.deepEqual(ranked.slice(0,8),rankNeighbors(seed,8));
 assert.equal(ranked.at(-1).v.a,other);
 assert(!ranked.some(m=>m.v.t.includes('Interlude')));
 const fake={v:item(original,original.tracks[2]),score:24,linked:true,starEligible:true,criteria:['style','genre']};
 assert.equal(nextInLoop(seed,new Set(),new Set(),[fake,...ranked]),ranked[0].v);
});

test('El listado global no genera estrellas a partir de una sola categoría de tienda',()=>{
 const {chartSnapshot,item,fromStore,related}=session();
 const seeds=chartSnapshot.tracks.filter(r=>r.song).map(({song})=>item(fromStore(song),song.trackName));
 const rows=seeds.flatMap(v=>related(v));
 assert(rows.some(r=>r.inferredStyle));
 for(const row of rows)if(row.inferredStyle){
  assert(!row.catalogOnly);
  if(row.criteria.includes('genre'))assert(!row.criteria.includes('style'));
 }
});

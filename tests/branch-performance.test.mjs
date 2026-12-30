import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';

const read=name=>readFileSync(new URL('../src/'+name,import.meta.url),'utf8');
const engine=Function('SEED','matchMedia','limit','innerHeight',engineFiles.map(read).join('\n')+
 '\nreturn {item,match,weights,linkedScore,branchItem,branchOptions,keyOf,expandPool,branchChoices,SEED,prepareSong,songScore,allowsSong,registerLyrics,rankNeighbors,related,neighborsCache,setFilter:v=>affinityLanguage=v}');
const create=()=>engine(JSON.parse(read('data/catalog.json')),()=>({matches:true}),
 (x,a,b)=>Math.max(a,Math.min(b,x)),844);

test('La puntuación rápida coincide con cada vínculo completo, incluso al aislar un criterio',()=>{
 const {SEED,item,weights,match,linkedScore}=create();
 const rows=SEED.flatMap(a=>[item(a),item(a,a.tracks[0]),item(a,a.tracks[1])]);
 const origins=[rows[0],rows[1],rows[28],rows.at(-1)];
 for(const criterion of [null,...Object.keys(weights)]){
  if(criterion)for(const k in weights)weights[k]=k===criterion?100:0;
  for(const v of origins)for(const w of rows){
   const m=match(v,w);
   assert.equal(linkedScore(v,w),m.linked?m.score:0);
  }
 }
});

test('Se conservan las siete mejores alternativas sin ordenar todo el catálogo ni alterar empates',()=>{
 const {SEED,item,match,branchOptions,expandPool,branchChoices}=create();
 const root=item(SEED[0],SEED[0].tracks[6]),origin={v:root};
 const net={root,shown:new Map(),links:new Map()};
 const pool=expandPool(net,1);
 const expected=pool.songs.filter(({v})=>v.a!==root.a)
  .map(({v,key})=>({key,m:match(root,v)})).filter(({m})=>m.linked)
  .map(({key,m})=>({key,rank:120+Math.min(18,m.score)})).sort((a,b)=>b.rank-a.rank);
 assert(expected.length>30);
 assert.equal(branchChoices,7);
 for(const count of [5,9,11,19]){
  const capacity=count-1+branchChoices;
  const selected=branchOptions(net,origin,pool,1,capacity).map(({key,rank})=>({key,rank}));
  assert.deepEqual(selected,expected.slice(0,capacity));
  const taken=new Set(expected.slice(0,count-1).map(t=>t.key));
  const eligible=list=>list.filter(t=>!taken.has(t.key)).slice(0,branchChoices);
  assert.deepEqual(eligible(selected),eligible(expected));
 }
});

test('La caché de pistas externas se reutiliza y se renueva al recibir créditos o metadatos',()=>{
 const {branchItem,keyOf}=create();
 const a={id:'demo',title:'Álbum',artist:'Uno',tracks:['Prueba'],tags:['rock']};
 const v=branchItem(a,'Prueba');
 assert.equal(branchItem(a,'Prueba'),v);
 a.artists={prueba:'Dos'};
 const credited=branchItem(a,'Prueba');
 assert.equal(credited.artist,'Dos');
 assert.notEqual(keyOf(credited),keyOf(v));
 a.tags=['pop'];
 assert.notEqual(branchItem(a,'Prueba'),credited);
 const album=branchItem(a,'');
 a.tracks.push('Otra');
 assert.notEqual(branchItem(a,''),album);
});

test('Las tandas de afinidad conservan letras, filtros, estrellas y explicaciones al cambiar preferencias',()=>{
 const {SEED,item,match,weights,rankNeighbors,songScore,allowsSong,prepareSong,registerLyrics,setFilter}=create();
 const tracks=SEED.flatMap(a=>a.tracks.slice(0,3).map(t=>item(a,t)));
 const root=tracks[1];
 for(const filter of ['any','es','en','same','es-en']){
  setFilter(filter);
  if(filter==='es'){
   for(const song of tracks.slice(0,6))registerLyrics(song,'La luna y el sol llenan de luz mis días y mis noches de amor');
  }
  for(const genre of [0,69,70,100]){
   weights.genre=genre;
   const left=prepareSong(root);
   for(const v of tracks){
    const right=prepareSong(v),m=match(root,v),score=m.linked?m.score:0;
    assert.equal(songScore(left,right),allowsSong(root,v)?score:0);
    assert.equal(songScore(left,right,false),score);
   }
   for(const row of rankNeighbors(root,8))assert.deepEqual(row,match(root,row.v));
  }
 }
});

test('La clasificación mantiene el filtro de género al pasar de 69 a 70',()=>{
 const {SEED,item,match,weights,rankNeighbors}=create();
 const candidate=item(SEED[0],SEED[0].tracks[0]);
 const root=item({id:'demo',title:'Demo',artist:'Prueba',tags:[],tracks:['Inicio'],
  tempos:[candidate.bpm],storeGenres:{inicio:'Metal'}},'Inicio');
 for(const distinct of [false,true]){
  const pick=()=>rankNeighbors(root,8,v=>v===candidate,distinct);
  weights.genre=69;
  assert.deepEqual(pick(),[match(root,candidate)]);
  weights.genre=70;
  assert.deepEqual(pick(),[]);
 }
});

test('El mapa prepara el origen una vez y recoge las letras nuevas en la siguiente clasificación',()=>{
 const {SEED,item,match,weights,rankNeighbors,registerLyrics}=create();
 let reads=0;
 const root=item({id:'demo',title:'Demo',artist:'Prueba',tags:[],tracks:['Inicio'],
  get year(){reads++;return 2020}},'Inicio');
 const [a,b]=[SEED[0],SEED[2]].map(album=>item(album,album.tracks[0]));
 for(const k in weights)weights[k]=k==='lyrics'?100:0;
 const sky='Estrellas brillantes sobre montañas lejanas cubiertas de nieve',
  city='Autobuses veloces recorren avenidas entre edificios enormes';
 registerLyrics(a,sky);
 registerLyrics(b,city);
 for(const [text,expected] of [[sky,a],[city,b]]){
  registerLyrics(root,text);
  for(const distinct of [false,true]){
   reads=0;
   const rows=rankNeighbors(root,8,null,distinct);
   // Una lectura al clasificar y otra por cada explicación completa.
   assert.ok(reads<=1+rows.length);
   assert.deepEqual(rows,[match(root,expected)]);
  }
 }
});

test('La búsqueda compacta respeta los créditos actualizados y el índice conserva la primera edición',()=>{
 const {searchLocal,addAlbum,catalogAlbum}=Function('SEED',read('core/catalog.js')+read('features/search/local.js')+
  ';return {searchLocal,addAlbum,catalogAlbum}')(JSON.parse(read('data/catalog.json')));
 const first={id:'abc',title:'Luz del Día',artist:'Dúo Solar',tags:['pop'],tracks:['Amanecer Azul','Cielo']};
 addAlbum(first);
 addAlbum({...first,id:'def',title:'Luz del dia'});
 assert.equal(catalogAlbum('duo solar','LUZ DEL DÍA'),first);
 const titles=q=>searchLocal(q,[first]).map(v=>v.title);
 assert.deepEqual(titles('amanecerazulduosolar'),['Amanecer Azul']);
 assert.deepEqual(titles('duosolaramanecerazul'),['Amanecer Azul']);
 assert.deepEqual(titles('duosolaramanecerazu'),[]);
 first.artists={'amanecer azul':'Alma Mía'};
 assert.deepEqual(titles('AlmaMíaAmanecerAzul'),['Amanecer Azul']);
 assert.deepEqual(titles('amanecerazulduosolar'),[]);
 assert.deepEqual(titles('amanecer de alma mía'),['Amanecer Azul']);
});

test('La portada calcula ocho fichas y amplía la caché sin cambiar el orden',()=>{
 const {SEED,item,rankNeighbors,related,neighborsCache}=create();
 const v=item(SEED[0],SEED[0].tracks[0]);
 const expected=rankNeighbors(v,SEED.length);
 assert(expected.length>8);
 const first=related(v);
 const entry=()=>neighborsCache.values().next().value;
 assert.deepEqual(first,expected.slice(0,8));
 assert.equal(entry().rows.length,8);
 const before=entry();
 first.pop();
 assert.deepEqual(related(v,5),expected.slice(0,5));
 assert.equal(entry(),before);
 assert.deepEqual(related(v,100),expected);
 assert.deepEqual(related(v),expected.slice(0,8));
 const full=entry();
 assert.deepEqual(related(v,100),expected);
 assert.equal(entry(),full);
});

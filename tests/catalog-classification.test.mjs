import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {localizedModule} from './localized-module.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const code=[...engineFiles,'services/itunes.js','data/related-releases.js','data/seasonal.js',
 'data/chart-artists.js','data/chart-global.js','features/charts/global.js'].map(read).join('\n');
function catalog(language='en'){
 return localizedModule({language},'SEED','matchMedia','rememberSample','localStorage',code+'\n'+
  read('core/orbit.js').replace('export function','function')+`
  indexRelatedReleases();
  for(const a of seasonalTracks){
   a.topicTrack=a.tracks[0];
   chartAlbums.set(chartKey({title:a.topicTrack,artist:a.artist}),addAlbum(a));
  }
  for(const a of chartArtists)addAlbum(a);
  for(const row of chartSnapshot.tracks)chartTrack(row);
  return {albums,tracks:albums.flatMap(a=>a.tracks.map(t=>item(a,t))),clean,item,fromStore,
   musicNetwork,genreNetwork,orbitGroups,musicalGenres,affinityGenre,storeStyles};
 `)(JSON.parse(read('data/catalog.json')),()=>({matches:false}),()=>{},{getItem:()=>null});
}
const groups=(net,v)=>net.list.filter(n=>n.tracks.includes(v)).map(n=>n.key);

test('Cada pista incluida conserva la categoría de Apple en el mapa y en Mi Órbita',()=>{
 const {tracks,clean,genreNetwork,orbitGroups,affinityGenre}=catalog();
 const net=genreNetwork(tracks,new Map()),orbit=orbitGroups('genres',tracks.map(v=>({v,score:1})));
 assert.ok(tracks.length>=582);
 for(const v of tracks){
  const category=v.a.storeGenres?.[clean(v.t)]||v.a.storeGenre;
  const message=v.artist+' — '+v.t+' / '+category;
  assert.ok(category,message);
  const keys=groups(net,v);
  assert.ok(keys.includes(affinityGenre(category)),message);
  assert.deepEqual(orbit.filter(g=>g.members.some(row=>row.v===v)).map(g=>g.key).sort(),keys.sort(),message);
 }
});

test('Las 30 pistas de The Weeknd abren R&B en ambos idiomas sin saltar a Rock por New wave',()=>{
 for(const language of ['en','es']){
  const {tracks,genreNetwork,musicNetwork}=catalog(language);
  const songs=tracks.filter(v=>v.artist==='The Weeknd'),net=musicNetwork('genres');
  assert.equal(songs.length,30);
  for(const v of songs){
   assert.equal(v.a.storeGenre,'R&B/Soul');
   assert.deepEqual(groups(net,v),['r b'],v.t);
   assert.equal(genreNetwork([v],new Map(),v).focus.name,'R&B',v.t);
  }
  for(const v of tracks.filter(v=>['Dua Lipa','Lady Gaga','Tame Impala'].includes(v.artist))){
   assert.ok(!groups(net,v).includes('r b'),v.t);
  }
 }
});

test('Las etiquetas de estilo, la caché y otras ediciones no cambian el género de una pista de Apple',()=>{
 const {fromStore,item,musicNetwork,musicalGenres,storeStyles}=catalog();
 const row={kind:'song',artistName:'Artist',collectionName:'Compilation',collectionId:12345,
  trackName:'Moon',primaryGenreName:'R&B/Soul'};
 const album=fromStore(row);
 album.trackGenres={moon:['Rock']};
 const v=item(album,'Moon');
 assert.deepEqual(musicalGenres(album,v.t),['r&b/soul']);
 assert.deepEqual(groups(musicNetwork('genres',v),v),['r b']);
 for(const label of ['Alternative R&B','Rhythm and blues','RnB']){
  assert.ok(storeStyles(label).includes('r&b'),label);
  assert.ok(!storeStyles(label).includes('rock alternativo'),label);
 }
 fromStore({...row,trackName:'Afterglow',primaryGenreName:'Rock'});
 const other=item(album,'Afterglow');
 assert.deepEqual(groups(musicNetwork('genres',other),other),['rock']);
 assert.deepEqual(groups(musicNetwork('genres',v),v),['r b']);
 const update={...row,artistName:'The Weeknd',collectionName:'Dawn FM',trackName:'Gasoline',primaryGenreName:'Dance'};
 const disc=fromStore({...update,collectionId:12346}),gasoline=item(disc,'Gasoline');
 assert.equal(musicNetwork('genres',gasoline).focus.name,'R&B');
 fromStore({...update,collectionId:Number(disc.id)});
 assert.deepEqual(groups(musicNetwork('genres',gasoline),gasoline),['dance']);
 assert.deepEqual(musicalGenres(disc,gasoline.t),['dance']);
 assert.equal(musicNetwork('genres',item(disc,'Out of Time')).focus.name,'R&B');
 const another=fromStore({...row,artistName:'The Weeknd',collectionId:999999,primaryGenreName:'Rock'});
 assert.equal(musicNetwork('genres',item(another,row.trackName)).focus.name,'Rock');
});

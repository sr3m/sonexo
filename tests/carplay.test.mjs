import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';

const source=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
const create=spanishModule('SEED','matchMedia','document','window',[
 'const profileSession={orbit:[]},myOrbit={},samples=new Map(),localStorage={getItem:()=>null};',
 'let graph,currentSample=null,queue=[],queueId="",position=-1,queuedNext=null;',
 'let serviceRequest=0,sampleRequest=0,loadingSample=false,streaming=null;',
 'const audio={paused:true,pause(){this.paused=true}};',
 'function stopSample(){++sampleRequest;loadingSample=false;streaming=currentSample=null}',
 ...engineFiles.map(source),source('features/library/galaxies.js'),
 source('core/orbit.js').replace('export function','function'),source('features/map/carplay.js'),
 `return {SEED,item,samples,profileSession,myOrbit,saved,audio,
  provider(value,loading=false){streaming=value;loadingSample=loading},
  handoff(){
   document.dispatchEvent(new Event('sonexo:ios:carplay:playing'));
   return {serviceRequest,sampleRequest};
  },
  entry(v,fields){return {key:keyOf(v),track:galaxies.encodeTrack(v),...fields}},
  map(root,neighbors=[],options={}){
   graph={root,records:neighbors.map(v=>({depth:0,v})),...options};
  },
  play(tracks,index,id='',next=null){
   queue=tracks;position=index;currentSample=queue[index];queueId=id;queuedNext=next;
  }
 };`
].join('\n'));
function setup(native=true){
 const document=new EventTarget();
 const window=native?{webkit:{messageHandlers:{carPlayData:{}}}}:{};
 const env=create(JSON.parse(source('data/catalog.json')),()=>({matches:false}),document,window);
 const songs=env.SEED.flatMap(a=>a.tracks.map(t=>env.item(a,t)));
 function snapshot(){
  const detail={};
  document.dispatchEvent(new CustomEvent('sonexo:ios:carplay',{detail}));
  return detail.snapshot;
 }
 return {...env,songs,snapshot};
}
const titles=rows=>rows.map(row=>row.title);

test('Only a native request reads the current map, personal ranking and remaining queue',()=>{
 assert.equal(setup(false).snapshot(),undefined);
 const app=setup(),[a,b,c,d,e]=app.songs;
 assert.deepEqual(app.snapshot(),{map:[],orbit:[],queue:[]});
 app.map(a,[],{records:[{depth:0,v:b},{depth:1,v:c},{depth:0,v:a}]});
 app.profileSession.name='private';
 app.profileSession.orbit=[
  app.entry(a,{liked:true}),app.entry(b,{plays:20,searches:100}),app.entry(c,{plays:21})
 ];
 app.saved.push(d);
 app.play([e,d,c],1);
 app.samples.set(a.id,{url:'https://private',appleId:'12345'});
 const state=app.snapshot();
 assert.deepEqual(titles(state.map),[a.t,b.t]);
 assert.deepEqual(titles(state.orbit),[c.t,a.t,d.t]);
 assert.deepEqual(titles(state.queue),[d.t,c.t]);
 assert.deepEqual(state.map[0],{title:a.t,artist:a.artist,album:a.a.title,storeID:'12345'});
 assert.equal(state.map[1].storeID,null);
 assert.doesNotMatch(JSON.stringify(state),/private|http|plays|searches|liked|cover|bookmark/);
 app.play([e,d,c],1,'loop',a);
 assert.deepEqual(titles(app.snapshot().queue),[d.t,a.t]);
});

test('Album maps alternate neighbors, discs follow track order, and atlas nodes expose songs',()=>{
 const {map,snapshot,SEED,item,songs:[a,b,c]}=setup();
 const first=item(SEED[0]),second=item(SEED[1]);
 map(first,[second]);
 assert.deepEqual(titles(snapshot().map).slice(0,4),[a.t,second.a.tracks[0],b.t,second.a.tracks[1]]);
 map(first,[second],{disc:true});
 assert.deepEqual(titles(snapshot().map),first.a.tracks);
 const node={tracks:[a,b]},root={node,t:''};
 map(root,[{node:{tracks:[a,c]},t:''}],{atlas:{node}});
 assert.deepEqual(titles(snapshot().map),[a.t,b.t,c.t]);
 map(root,[c,b],{artistTree:true,atlas:{node}});
 assert.deepEqual(titles(snapshot().map),[c.t,b.t]);
});

test('A borrowed orbit cannot become the personal ranking, map or queue',()=>{
 const {map,snapshot,myOrbit,saved,play,songs:[a,b,c]}=setup();
 saved.push(a);
 map(b,[c]);
 play([b,c],0,'orbit:path:yt7');
 myOrbit.visiting=true;
 const state=snapshot();
 assert.deepEqual(titles(state.orbit),[a.t]);
 assert.deepEqual(state.map,[]);
 assert.deepEqual(state.queue,[]);
 myOrbit.visiting=false;
 assert.deepEqual(snapshot().queue,[]);
});

test('A native start cancels pending autoplay and pauses active media without toggling it',()=>{
 const app=setup();
 assert.deepEqual(setup(false).handoff(),{serviceRequest:0,sampleRequest:0});
 assert.deepEqual(app.handoff(),{serviceRequest:1,sampleRequest:1});
 app.play(app.songs.slice(0,2),0);
 app.audio.paused=false;
 app.handoff();
 app.handoff();
 assert.equal(app.audio.paused,true);
 let pauses=0;
 const provider={pause(){pauses++}};
 app.provider(provider);
 assert.deepEqual(app.handoff(),{serviceRequest:4,sampleRequest:1});
 assert.equal(pauses,1);
 assert.equal(app.snapshot().queue.length,2);
 app.provider(provider,true);
 assert.deepEqual(app.handoff(),{serviceRequest:5,sampleRequest:2});
 assert.deepEqual(app.snapshot().queue,[]);
});

test('Each list is bounded, track IDs stay decimal and private or invalid labels are excluded',()=>{
 const {map,snapshot,saved,play,songs,item}=setup();
 saved.push(...songs.slice(0,60));
 map(songs[0],songs.slice(1,60));
 play(songs,4);
 for(const list of Object.values(snapshot()))assert.equal(list.length,40);
 const album={id:'456',title:'https://private',artist:'Band',storeIds:{one:789,two:'1e3'}};
 map(item(album,'One'),['Two','a'.repeat(201),'a\nb','https://private'].map(t=>item(album,t)));
 assert.deepEqual(snapshot().map,[
  {title:'One',artist:'Band',album:null,storeID:'789'},
  {title:'Two',artist:'Band',album:null,storeID:null}
 ]);
});

import {strict as assert} from 'node:assert';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {compile} from '../build.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const runStart=Function('document','location','localStorage','navigator','performance','Math','fetch',
 compile({minify:true})['assets/profile-start.js']);
const runSession=Function('document','location','localStorage','sessionStorage','window','fetch',
 'return (async()=>{'+read('features/account/session')+';return profileSession})()');

function startup({index=0,path='/',type='navigate',saved={},navigator={},response,claimed=false}={}){
 const links=[],script={claimed},requests=[];
 const storage={getItem:k=>saved[k],removeItem:k=>delete saved[k]};
 const events={addEventListener(){}};
 const document={...events,currentScript:script,getElementById:()=>script,
  createElement:()=>({}),head:{append:link=>links.push(link)}};
 const location=new URL(path,'https://localhost');
 const fetch=async(url,init)=>{requests.push([url,JSON.parse(init.body)]);return response};
 const session=()=>runSession(document,location,storage,storage,events,fetch);
 const start=()=>runStart(document,location,storage,navigator,{getEntriesByType:()=>[{type}]},
  {floor:Math.floor,random:()=>(index+.5)/50},fetch);
 return {start,script,session,links,requests,saved};
}

test('Each of the 50 guest choices preloads just its public cover with no referrer',()=>{
 const {chartSnapshot,seasonalTracks}=Function(read('data/seasonal')+read('data/chart-global')+
  '\nreturn {chartSnapshot,seasonalTracks}')();
 for(const [index,row] of chartSnapshot.tracks.entries()){
  const {start,script,links,requests}=startup({index});
  start();
  const expected=row.song?.artworkUrl100.replace('100x100bb','400x400bb')||
   seasonalTracks.find(a=>a.artist===row.artist).cover;
  assert.equal(script.chartIndex,index);
  assert.deepEqual(links,[{rel:'preload',as:'image',fetchPriority:'high',href:expected,referrerPolicy:'no-referrer'}]);
  assert.deepEqual(requests,[]);
 }
});

test('No guest cover is guessed on reload, shared links, TV, saved rotation or constrained connections',()=>{
 for(const opts of [{path:'/tv'},{path:'/g123456789012'},{path:'/#ejemplo=bachata'},{path:'/?code=test'},
  {type:'reload'},{type:'back_forward'},{claimed:true},{navigator:{connection:{saveData:true}}},
  {navigator:{onLine:false}},{saved:{'sonexo.v1.chart':'{}'}},{saved:{'sonexo.v1.chartRotation':'["song"]'}}]){
  const {start,links,requests}=startup(opts);
  start();
  assert.deepEqual([links,requests],[[],[]]);
 }
});

test('Session startup performs one read in either script order, including a rejected session',async()=>{
 for(const early of [false,true])for(const expired of [false,true]){
  const data={name:'listener',preferences:{},orbitIds:[],orbit:[]};
  const response=expired?new Response(null,{status:401}):Response.json(data);
  const {start,session,requests,links,saved,script}=startup({saved:{'sonexo.session':'1'},response});
  if(early){
   start();await script.pending;
   if(!expired)assert.equal(response.bodyUsed,true);
  }
  const profile=await session();
  if(!early)start();
  assert.equal(profile.name,expired?undefined:'listener');
  assert.equal(saved['sonexo.session'],expired?undefined:'1');
  assert.deepEqual(requests,[['/api/profile',{action:'read'}]]);
  assert.deepEqual(links,[]);
  assert.equal(script.pending,undefined);
 }
});

test('A failed autoplay preview never opens an audio device. A tap still prepares it synchronously',async()=>{
 let opened=0;
 class Context {
  constructor(){opened++}
  sampleRate=48000;
  state='running';
  audioWorklet={addModule:async()=>{}};
  close(){return Promise.resolve()}
 }
 const activation={isActive:false};
 const meter=Function('navigator','AudioContext','AudioWorkletNode','loudnessUrl','uniformVolume','setTimeout',
  read('features/player/preview-meter')+';return previewMeter')(
   {userActivation:activation},Context,class {},'/local.js',
   {record:()=>1,settings:()=>({factor:1,target:-14})},()=>0);
 const el={volume:1,removeAttribute(){}},song={id:'track'};
 meter.prepare(el,song);
 const late=el.onloadeddata;
 meter.release(el);
 late();
 assert.equal(opened,0);
 meter.prepare(el,song);
 activation.isActive=true;
 meter.resume();
 assert.equal(opened,1);
 el.onloadeddata();
 meter.release(el);
 assert.equal(opened,1);
});

test('Late optional modules never replace a newer panel. A failed load can be retried',async()=>{
 const nodes={},opened=[];
 const api=Function('$','tr','loadHelp','SEED','youtubePicks','anchor',
  'let panelVersion=0;function showPanel(){return ++panelVersion}\n'+read('shared/panel-loader')+
  ';return {help,close:()=>panelVersion++}')(id=>nodes[id]??={},es=>es,load,[],[],()=>{});
 const slow=Promise.withResolvers();
 let calls=0;
 async function load(){
  calls++;
  if(calls===1)return slow.promise;
  if(calls===2)throw Error('offline');
  return {default:()=>opened.push('ready')};
 }
 const pending=api.help();
 api.close();
 slow.resolve({default:()=>opened.push('stale')});
 await pending;
 await api.help();
 assert.match(nodes.details.innerHTML,/role="alert"/);
 await nodes.retryPanel.onclick();
 assert.deepEqual(opened,['ready']);
});

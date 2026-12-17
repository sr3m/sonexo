import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galaxyHandler} from '../server/galaxy-links.js';
import {validSharedOrbit} from '../src/features/share/orbit-data.js';

const track=['1499385848','Blinding Lights'];
const album=['19468976',''];
const orbit={view:'songs',orbit:[track],albums:[album]};
const records=new Map();
const handler=galaxyHandler({load:id=>records.get(id),create:(id,json)=>records.set(id,json)},
 ()=>'<html><head><title>Sonexo</title></head></html>');
async function call(body,query={}){
 const res={setHeader(k,v){this[k]=v},end(data){this.body=data}};
 await handler({method:body?'POST':'GET',headers:{'content-type':'application/json'},query,body},res);
 if(res['Content-Type'].startsWith('application/json'))res.json=JSON.parse(res.body);
 return res;
}
test('Public orbits survive reload, including album-only views, without profile data',async()=>{
 for(const data of [orbit,{...orbit,view:'albums',orbit:[]}]){
  const {id}=(await call(data)).json;
  assert.match(id,/^g[\w-]{12}$/);
  assert.equal((await call(data)).json.id,id);
  assert.deepEqual((await call(null,{id})).json,{data});
  const page=await call(null,{page:id});
  assert.match(page.body,/Shared Orbit · Sonexo/);
  assert.deepEqual(JSON.parse(page.body.match(/data-code="[^"]+">(.*?)<\/script>/s)[1]),data);
 }
});
test('Orbit validation rejects private fields, wrong tabs, unknown catalog references and mixed types',async()=>{
 for(const extra of [{name:'friend'},{plays:21},{view:'history'},{orbit:[]},{orbit:[album]},
  {albums:[track]},{orbit:[['unknown','song']]},{albums:[['unknown','']]},
  {orbit:[[...track,{liked:true}]]},{orbit:Array(500).fill(track)},
  {orbit:[['a','T','A','B',0,'example.org/private',1,[]]]}]){
  assert.equal((await call({...orbit,...extra})).statusCode,400);
 }
});
test('The orbit preview accepts bounded music metadata and escapes embedded titles',async()=>{
 const song=['99','</script><b>','Artist','Record',2024,'',0,['pop']];
 const {id}=(await call({view:'artists',orbit:[song],albums:[]})).json;
 const page=await call(null,{page:id});
 assert.ok(!page.body.includes('</script><b>'));
 const image=await call(null,{image:id});
 assert.equal(image['Content-Type'],'image/jpeg');
 assert.equal(image.body.readUInt16BE(),0xffd8);
});
test('Only the public music selection reaches the visitor, in order, without auto-saving',()=>{
 const source=readFileSync(new URL('../src/features/share/orbit-share.js',import.meta.url),'utf8');
 const events=[];
 const share=Function('galaxies','myOrbit','go','orbitFlight','currentSample',source+';return orbitShare')(
  {decodeTrack:t=>t},{open:(...args)=>events.push(args)},song=>events.push(song),()=>events.push('flight'),null);
 assert.ok(validSharedOrbit(orbit,()=>true));
 share.visit(orbit,'g123456789012');
 assert.deepEqual(events,[track,['songs',null,{songs:[track],albums:[album],source:'orbit',id:'g123456789012'}],'flight']);
});

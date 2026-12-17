import test,{beforeEach} from 'node:test';
import sharp from 'sharp';
import {galaxyImage} from '../server/galaxy-image.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {galaxyHandler} from '../server/galaxy-links.js';
import {validSharedOrbit} from '../src/features/share/orbit-data.js';

const track=['1499385848','Blinding Lights'];
const album=['19468976',''];
const orbit={view:'songs',orbit:[track],albums:[album]};
let handler;
beforeEach(()=>{
 const records=new Map();
 handler=galaxyHandler({load:id=>records.get(id),create:(id,json)=>records.set(id,json)},
  ()=>'<html><head><title>Sonexo</title></head></html>');
});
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
  {decodeTrack:t=>t},{open:(...args)=>events.push(args)},song=>events.push(song),(arrive,returning)=>{events.push(['flight',returning]);arrive()},null);
 assert.ok(validSharedOrbit(orbit,()=>true));
 share.visit(orbit,'g123456789012');
 assert.deepEqual(events,[track,['flight',false],['songs',null,{songs:[track],albums:[album],source:'orbit',id:'g123456789012',card:{alias:undefined,points:undefined}}]]);
});
test('The public label and captured arrangement determine the URL, HTML, Open Graph and Twitter cards',async()=>{
 const data={...orbit,alias:"Luna O’Neill",points:[[0,180,56,12]]};
 const {id}=(await call(data)).json;
 const {body}=await call(null,{page:id});
 assert.match(body,/<title>Luna O’Neill's Orbit<\/title>/);
 for(const network of ['og','twitter']){
  assert.ok(body.includes(network+':title" content="Luna O’Neill\'s Orbit"'));
  assert.ok(body.includes(network+':image" content="https://www.sonexo.app/'+id+'/preview.jpg"'));
 }
 assert.deepEqual((await call(null,{id})).json.data,data);
 assert.notEqual((await call({...data,alias:'Sol'})).json.id,id);
 assert.notEqual((await call({...data,points:[[0,192,56,11]]})).json.id,id);
});
test('Public snapshots cannot smuggle markup, private IDs or unbounded positions',()=>{
 for(const alias of ['',null,'Google · 123456','test@example.com','<img>','" onload=','a'.repeat(33),'a\nB','a\u202e']){
  assert.equal(validSharedOrbit({...orbit,alias},()=>true),false);
 }
 for(const points of [null,[],[[0,32,29,6,'cookie']],[[1,20,222,12]],[[0,2,2,15]],[[2,99,44,12]],[[0,41,32,10],[0,120,32,8]]]){
  assert.equal(validSharedOrbit({...orbit,points},()=>true),false);
 }
});
test('A snapshot renders the captured album away from the default position and retains the Sun',async()=>{
 const data={...orbit,view:'albums',points:[[1,42,96,11]]};
 const fetched=[];
 const art=await sharp({create:{width:32,height:32,channels:3,background:'#00e4ff'}}).png().toBuffer();
 const {jpeg,complete}=await galaxyImage(data,null,async url=>{fetched.push(url);return new Response(art)});
 assert.ok(complete);
 assert.equal(fetched.length,1);
 const {data:pixels,info}=await sharp(jpeg).raw().toBuffer({resolveWithObject:true});
 assert.deepEqual([info.width,info.height],[1200,760]);
 const offset=(96*5*1200+42*5)*3;
 assert.ok(pixels[offset]<10&&pixels[offset+1]>210&&pixels[offset+2]>240);
 const sun=(76*5*1200+120*5)*3;
 assert.ok(pixels[sun]>245&&pixels[sun+1]>120);
});
test('Moon rings preserve the captured phase and reuse artwork without adding bookmarks',async()=>{
 const ring=[0,72,90,[track[0],track[0],album[0],'']];
 const data={...orbit,alias:'Luna',points:[[0,55,60,10,ring]]};
 const {id}=(await call(data)).json;
 assert.deepEqual((await call(null,{id})).json.data,data);
 const art=await sharp({create:{width:32,height:32,channels:3,background:'#00e4ff'}}).png().toBuffer();
 const fetched=[];
 const {jpeg}=await galaxyImage(data,null,async url=>{fetched.push(url);return new Response(art)});
 assert.equal(fetched.length,2);
 const pixels=await sharp(jpeg).raw().toBuffer();
 // First moon at the bottom of the ellipse, second on the left.
 for(const [x,y] of [[55,76],[34,60],[55,44]]){
  const offset=(y*5*1200+x*5)*3;
  assert.ok(pixels[offset]<15&&pixels[offset+1]>210&&pixels[offset+2]>235);
 }
});
test('Orbit links reject arbitrary moon artwork, malformed ellipses and more than eight moons',async()=>{
 for(const ring of [[91,80,0,['']],[0,0,90,['']],[0,72,360,['']],[0,72,0,[]],
  [0,72,0,Array(9).fill('')],[0,72,0,['https://example.com/x']],[0,72,0,['123456789']]]){
  assert.equal((await call({...orbit,points:[[0,55,60,10,ring]]})).statusCode,400);
 }
});

test('Moon markers survive link storage and change the JPEG without new artwork requests',async()=>{
 const {orbitCardMoons}=await import('../src/features/share/orbit-data.js');
 const data={...orbit,points:[[0,42,96,11,5]]};
 assert.equal(validSharedOrbit(data,()=>true),true);
 for(const n of [-1,7,1.2,'3'])assert.equal(validSharedOrbit({...orbit,points:[[0,42,96,11,n]]},()=>true),false);
 assert.equal(orbitCardMoons(data.points).match(/<circle/g).length,5);
 assert.equal(orbitCardMoons([[0,42,96,11]]),'');
 const {id}=(await call(data)).json;
 assert.ok(id);
 let requests=0;
 const fetchImage=async()=>{requests++;return new Response(null,{status:404})};
 const before=await galaxyImage({...orbit,points:[[0,42,96,11]]},null,fetchImage);
 const count=requests;
 const after=await galaxyImage(data,null,fetchImage);
 assert.equal(requests,2*count);
 assert.ok(!before.jpeg.equals(after.jpeg));
});

test('Shared URLs stay inside Sonexo and newer visits supersede pending responses',async()=>{
 const source=readFileSync(new URL('../src/features/library/galaxies.js',import.meta.url),'utf8');
 const events=[],pending=[];
 const env={
  location:{origin:'https://www.sonexo.app',pathname:'/'},
  document:{getElementById:()=>null},history:{replaceState:(_,__,path)=>events.push(path)},
  overlay:{hidden:true},results:{hidden:true},query:{value:''},renderId:9,sampleRequest:10,
  myOrbit:{active:true},validSharedOrbit:()=>true,prepareFlight:async()=>{},
  orbitShare:{visit:(_,id)=>events.push(id)},
  fetch:url=>new Promise(resolve=>pending.push(()=>resolve({ok:true,json:async()=>({data:orbit})})))
 };
 const g=Function(...Object.keys(env),source+';return galaxies')(...Object.values(env));
 const a='g123456789012',b='g-123456789_a';
 assert.equal(g.linkCode('https://sonexo.app/'+a+'?via=share'),a);
 assert.equal(g.linkCode('https://www.sonexo.app/'+b),b);
 for(const prefix of ['https://example.org/','https://sonexo.app.evil.example/','https://user@sonexo.app/','https://sonexo.app/api/']){
  assert.equal(g.linkCode(prefix+a),undefined);
 }
 const first=g.fromShortLink(a),second=g.fromShortLink(b);
 pending[1]();assert.ok(await second);pending[0]();assert.equal(await first,false);
 assert.deepEqual(events,['/'+b,b]);
});

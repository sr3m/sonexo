import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes,createHash} from 'node:crypto';
import {desktopHandler} from '../server/desktop.js';
import {musicSnapshot} from '../server/desktop-music.js';

const opaque=()=>randomBytes(32).toString('base64url');
const host='www.sonexo.app',origin='https://'+host;
function setup(){
  const buckets=new Map(),session=opaque();
  const data={provider:'google',name:'<user>',sessions:[{id:session}],secret:'private',
    orbit:[{track:['a','Song'],liked:true,plays:19,key:'private'}],
    preferences:{saved:[{a:'a',t:'Song'},{a:'b',t:''}],playlists:[{title:'Road',tracks:[['a','Song']],secret:'private'}]}};
  const handler=desktopHandler({throttle:()=>false,readSession:req=>({id:'user',session:req.headers.cookie}),
    validSession:(row,s)=>row.sessions.some(r=>r.id===s),load:async()=>({data}),
    bucket:async k=>({rows:structuredClone(buckets.get(k)||[]),save:async rows=>buckets.set(k,structuredClone(rows))})});
  async function call(path,body,headers={}){
    const res={headers:{},setHeader(k,v){this.headers[k]=v},end(b){this.body=b}};
    await handler({url:'/api/desktop/'+path,method:body===undefined?'GET':'POST',body,
      headers:{host,origin,cookie:session,'content-type':'application/x-www-form-urlencoded',...headers}},res);
    return res;
  }
  const code_verifier=opaque(),state=opaque(),redirect_uri='http://127.0.0.1:48128/sonexo',client_id='sonexo-native';
  const query=new URLSearchParams({redirect_uri,state,client_id,response_type:'code',scope:'orbit.read',
    code_challenge_method:'S256',code_challenge:createHash('sha256').update(code_verifier).digest('base64url')});
  async function start(){
    const page=await call('authorize?'+query);
    assert.equal(page.statusCode,200);
    assert.ok(page.body.includes('&lt;user&gt;'));
    return {csrf:page.body.match(/name="csrf" value="([^"]+)"/)[1],decision:'allow'};
  }
  async function link(){
    const consent=await start();
    const back=await call('authorize',consent);
    assert.equal(back.statusCode,303);
    const params=new URL(back.headers.Location).searchParams;
    assert.equal(params.get('state'),state);
    const form={redirect_uri,client_id,code_verifier,code:params.get('code'),grant_type:'authorization_code'};
    assert.equal((await call('token',{...form,code_verifier:opaque()})).statusCode,401);
    const ticket=JSON.parse((await call('token',form)).body);
    assert.equal(ticket.expires_in,900);
    const headers={authorization:'Bearer '+ticket.access_token,cookie:''};
    return {headers,form,consent,read:()=>call('orbit',undefined,headers)};
  }
  return {call,start,link,query,data,buckets};
}
test('v1 discovery, preview, live updates and disconnect',async()=>{
  const {call,link,data}=setup();
  assert.deepEqual(JSON.parse((await call('config')).body),{version:1,client_id:'sonexo-native',scope:'orbit.read',pkce:'S256'});
  const {read,headers,consent}=await link();
  assert.equal((await call('authorize',consent)).statusCode,401);
  const result=await read();
  assert.ok(!result.body.includes('private'));
  const {music,account}=JSON.parse(result.body);
  assert.equal(account.length,43);
  assert.deepEqual(music,{version:1,orbit:[{track:['a','Song'],plays:19,searches:0,liked:true}],
    saved:[['a','Song']],albums:[['b','']],playlists:[{title:'Road',tracks:[['a','Song']]}]});
  data.orbit[0].plays++;
  assert.equal(JSON.parse((await read()).body).music.orbit[0].plays,20);
  assert.equal((await call('revoke','',headers)).statusCode,204);
  assert.equal((await read()).statusCode,401);
});
test('consent is bound to origin and session, denial and callback restrictions',async()=>{
  const {call,start,query,data}=setup();
  const form=await start();
  assert.equal((await call('authorize',form,{origin:'https://example.org'})).statusCode,403);
  data.sessions.push({id:'other'});
  assert.equal((await call('authorize',form,{cookie:'other'})).statusCode,403);
  const denied=await call('authorize',{...form,decision:'deny'});
  assert.match(denied.headers.Location,/error=access_denied/);
  assert.equal((await call('authorize',form)).statusCode,401);
  query.set('redirect_uri','https://example.org/sonexo');
  assert.equal((await call('authorize?'+query)).statusCode,400);
});
for(const reason of ['logout','unlink','expiry','replay'])test(reason+' stops access',async()=>{
  const {call,link,data,buckets}=setup();
  const {read,form}=await link();
  if(reason==='logout')data.sessions=[];
  if(reason==='unlink')delete data.provider;
  if(reason==='expiry')for(const rows of buckets.values())rows[0].until=0;
  if(reason==='replay')assert.equal((await call('token',form)).statusCode,401);
  assert.equal((await read()).statusCode,401);
});
test('external bookmarks omit private fields and restrict artwork',()=>{
  const extra={artist:'Ana',title:'Album',cover:'https://example.org/private',tracks:['Song'],year:2026};
  assert.deepEqual(musicSnapshot({preferences:{saved:[{a:'1',extra}]}}).albums,[['1','Song','Ana','Album',2026,'',0,[]]]);
  assert.throws(()=>musicSnapshot({orbit:[{track:['1',{secret:true}]}]}));
  assert.throws(()=>musicSnapshot({orbit:Array(5001)}));
});

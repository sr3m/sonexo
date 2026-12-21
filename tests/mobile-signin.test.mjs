import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash,randomBytes} from 'node:crypto';
import {Readable} from 'node:stream';
import {generateKeyPair,SignJWT} from 'jose';
import {identityService} from '../server/identity.js';
import {identityCallback,profileHandler} from '../server/profiles.js';

const host='www.sonexo.app',origin='https://'+host,google='https://accounts.google.com';
const json='application/json',form='application/x-www-form-urlencoded; charset=UTF-8';
const key=await generateKeyPair('RS256');
const verifier=()=>randomBytes(32).toString('base64url');
const challenge=value=>createHash('sha256').update(value).digest('base64url');
const mobileURL=/^sonexo-auth:\/\/login#([a-f0-9]{64}\.[a-f0-9]{64})$/;

function setup(){
 const rows=new Map();
 let revision=0;
 const store={
  async load(id){return structuredClone(rows.get(id))},
  async write(id,data,etag){
   if(rows.get(id)?.etag!==etag)throw Error('already exists');
   rows.set(id,{data:structuredClone(data),etag:String(++revision)});
  }
 };
 const service=identityService({
  env:{SONEXO_GOOGLE_CLIENT_ID:'client',SONEXO_GITHUB_CLIENT_ID:'gh',SONEXO_GITHUB_CLIENT_SECRET:'mock'},
  publicKeys:{google:key.publicKey},
  fetchToken:async url=>Response.json(url.endsWith('/user')?{id:100}:{access_token:'mock',token_type:'bearer',scope:''})
 });
 const callback=identityCallback(store,false,service),profile=profileHandler(store,false,service);
 async function send(body,{cookie='',headers={},url='',stream=false}={}){
  const req=stream?Readable.from([Buffer.from(body)]):{body};
  req.method=body==null?'GET':'POST';
  req.url=url||'/api/profile';
  req.headers={host,origin,cookie,'content-type':json,...headers};
  const res={setHeader(k,v){this[k]=v},end(data){if(data)this.body=JSON.parse(data)}};
  await (url?callback:profile)(req,res);
  const cookies=[res['Set-Cookie']].flat().filter(Boolean);
  res.session=cookies.find(s=>s.startsWith('__Host-sonexo='))?.split(';')[0];
  res.flow=cookies.find(s=>s.startsWith('__Host-sonexo-flow='))?.split(';')[0];
  return res;
 }
 async function begin(provider,proof=verifier()){
  const mobile=proof?challenge(proof):undefined;
  const {body,flow,'Set-Cookie':cookie}=await send({action:'authorize',provider,mobile});
  const state=body.url&&new URL(body.url).searchParams.get('state');
  const url='/api/auth?state='+state+'&code=test';
  return {proof,mobile,cookie:flow,attributes:cookie,url,body};
 }
 const redeem=(code,proof,headers)=>send({action:'mobileRedeem',code,verifier:proof},{headers});
 return {send,rows,begin,redeem};
}

async function credential(nonce){
 return new SignJWT({nonce}).setProtectedHeader({alg:'RS256'}).setSubject('opaque-google-id')
  .setIssuer(google).setAudience('client').setIssuedAt().setExpirationTime('1m').sign(key.privateKey);
}

test('App code is bound to the verified GitHub flow, site and verifier, and can be redeemed only once',async()=>{
 const {send,begin,redeem,rows}=setup();
 const flow=await begin('github');
 assert.match(flow.attributes,/SameSite=Lax/);
 const response=await send(null,flow);
 assert.equal(response.statusCode,303);
 assert.equal(response['Cache-Control'],'private, no-store');
 assert.equal(response.session,undefined);
 const [code]=mobileURL.exec(response.Location).slice(1);
 const [id,token]=code.split('.');
 const row=rows.get(id).data;
 assert.deepEqual(row.sessions,[]);
 for(const privateValue of [token,flow.proof])assert.ok(!JSON.stringify(row).includes(privateValue));
 for(const invalid of [
  await redeem(code,verifier()),
  await redeem(code,flow.proof,{origin:'https://sonexo.app',host:'sonexo.app'}),
  await redeem(id+'.'+'0'.repeat(64),flow.proof)
 ]){
  assert.equal(invalid.statusCode,401);
  assert.equal(invalid.session,undefined);
 }
 assert.equal((await redeem(code,flow.proof,{origin:'https://other.test'})).statusCode,403);
 assert.equal((await redeem(code,flow.proof,{['sec-fetch-site']:'cross-site'})).statusCode,403);
 assert.equal((await redeem('not-a-code',flow.proof)).statusCode,400);
 assert.equal((await redeem(code,flow.proof+'x')).statusCode,400);
 const replies=await Promise.all([redeem(code,flow.proof),redeem(code,flow.proof)]);
 assert.deepEqual(replies.map(r=>r.statusCode).sort(),[200,401]);
 const success=replies.find(r=>r.statusCode===200);
 assert.deepEqual(success.body,{ok:true});
 assert.match(success['Set-Cookie'],/^__Host-sonexo=.*; Path=\/; HttpOnly; SameSite=Lax; Max-Age=\d+; Secure$/);
 assert.equal((await redeem(code,flow.proof)).statusCode,401);
 assert.equal(rows.get(id).data.sessions.length,1);
 const profile=await send({action:'read'},{cookie:success.session});
 assert.equal(profile.body.provider,'github');
 assert.equal(profile.body.mobileCodes,undefined);
});

test('Malformed requests, linking, deletion, cancellation or a mismatched flow never create a mobile login',async()=>{
 const {send,begin,rows}=setup();
 const valid=challenge(verifier());
 for(const options of [{mobile:null},{mobile:''},{mobile:[valid]},{mobile:'a'.repeat(42)},{mobile:valid+'='},
                       {mobile:valid,link:true},{mobile:valid,remove:true}]){
  assert.equal((await send({action:'authorize',provider:'github',...options})).statusCode,400);
 }
 const flow=await begin('github');
 for(const change of [
  {url:flow.url+'&error=access_denied'},
  {cookie:flow.cookie.replace(flow.mobile,challenge(verifier()))},
  {cookie:flow.cookie.replace('.login.','.delete.')},
  {cookie:''},
  {headers:{host:'sonexo.app',origin:'https://sonexo.app'}}
 ]){
  const reply=await send(null,{...flow,...change});
  assert.match(reply.Location,/#(?:signin=)?error$/);
  assert.equal(reply.session,undefined);
 }
 assert.equal(rows.size,0);
});

test('Google mobile form checks both CSRF tokens and the signed nonce for raw and parsed POST bodies',async()=>{
 const {send,begin,rows,redeem}=setup();
 const flow=await begin('google'),web=await begin('google',null);
 assert.match(flow.attributes,/HttpOnly; SameSite=None; Max-Age=600; Secure/);
 assert.match(web.attributes,/HttpOnly; SameSite=Lax/);
 const csrf='double-submit',body={credential:await credential(flow.body.nonce),g_csrf_token:csrf};
 const options={url:'/api/auth',cookie:flow.cookie+'; g_csrf_token='+csrf,headers:{origin:google,'content-type':form}};
 for(const bad of [
  await send(body,{...options,cookie:flow.cookie}),
  await send({...body,g_csrf_token:'other'},options),
  await send({...body,credential:await credential(web.body.nonce)},{...options,cookie:web.cookie+'; g_csrf_token='+csrf}),
  await send(new URLSearchParams(body)+'&g_csrf_token=other',options),
  await send(body,{...options,headers:{origin:'https://other.test','content-type':form}}),
  await send(body,{...options,headers:{origin:google,'content-type':json}})
 ])assert.equal(bad.statusCode,403);
 const wrong=await send({...body,credential:await credential(web.body.nonce)},options);
 assert.equal(wrong.Location,'sonexo-auth://login#error');
 assert.equal(rows.size,0);
 for(const stream of [false,true]){
  const login=await begin('google');
  const data={...body,credential:await credential(login.body.nonce)};
  const response=await send(stream?String(new URLSearchParams(data)):data,
   {...options,cookie:login.cookie+'; g_csrf_token='+csrf,stream});
  assert.equal(response.statusCode,303);
  assert.equal(response.session,undefined);
  const code=mobileURL.exec(response.Location)[1];
  assert.equal((await redeem(code,login.proof)).statusCode,200);
 }
 assert.equal(rows.size,1);
});

test('A linked Google popup opens the original profile without signing the browser out or duplicating saved music',async()=>{
 const {send,begin,rows,redeem}=setup();
 const browser=await send(null,await begin('github',null));
 assert.equal(browser.Location,'/#signin=ok');
 const cookie=browser.session;
 const {name}= (await send({action:'read'},{cookie})).body;
 await send({action:'update',name,revision:0,changes:{saved:['favorite']}},{cookie});
 const link=await send({action:'authorize',provider:'google',link:true,name},{cookie});
 const linked=await send({credential:await credential(link.body.nonce)},{url:'/api/auth',cookie:cookie+'; '+link.flow});
 assert.deepEqual(linked.body,{result:'linked'});
 const google=await begin('google');
 const response=await send({credential:await credential(google.body.nonce)},{url:'/api/auth',cookie:cookie+'; '+google.cookie});
 assert.equal(response.session,undefined);
 assert.equal(response.body.result,'ok');
 const code=mobileURL.exec(response.body.callback)[1];
 const original=await send({action:'read'},{cookie});
 assert.equal(original.body.mobileCodes,undefined);
 const app=await redeem(code,google.proof);
 assert.equal(rows.size,2);
 for(const session of [cookie,app.session]){
  const {body}=await send({action:'read'},{cookie:session});
  assert.equal(body.name,name);
  assert.equal(body.googleLinked,true);
  assert.deepEqual(body.preferences.saved,['favorite']);
 }
});

test('Unclaimed codes are bounded and expire without starting a session',async()=>{
 const {send,begin,rows,redeem}=setup();
 const grants=[];
 for(let i=0;i<5;i++){
  const flow=await begin('github');
  const code=mobileURL.exec((await send(null,flow)).Location)[1];
  grants.push([code,flow.proof]);
 }
 const row=rows.values().next().value.data;
 assert.equal(row.mobileCodes.length,4);
 assert.equal((await redeem(...grants[0])).statusCode,401);
 const last=row.mobileCodes.at(-1);
 assert.ok(last.expires>Date.now()&&last.expires<=Date.now()+90000);
 last.expires=Date.now()-1;
 assert.equal((await redeem(...grants.at(-1))).statusCode,401);
 assert.deepEqual(row.sessions,[]);
});

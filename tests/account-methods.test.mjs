import {test} from 'node:test';
import assert from 'node:assert/strict';
import {profileHandler,identityCallback} from '../server/profiles.js';
import {identityService} from '../server/identity.js';

const host='www.sonexo.app',origin='https://'+host,password='a-long-test-password';
function setup(){
 const users=new Map();
 let version=0;
 const store={
  async load(id){return structuredClone(users.get(id))},
  async write(id,data,etag){
   if(users.get(id)?.etag!==etag)throw Error('already exists');
   users.set(id,{data:structuredClone(data),etag:String(++version)});
  },
  async remove(id,etag){assert.equal(users.get(id).etag,etag);users.delete(id)}
 };
 const service=identityService({
  env:{SONEXO_GITHUB_CLIENT_ID:'test',SONEXO_GITHUB_CLIENT_SECRET:'secret',SONEXO_GOOGLE_CLIENT_ID:'test'},
  fetchToken:async url=>Response.json(url.endsWith('/user')?{id:123}:{access_token:'mock',token_type:'bearer',scope:''})
 });
 const finish=service.finish;
 let google;
 service.finish=async(...args)=>google||finish(...args);
 const begin=service.begin;
 let flow;
 service.begin=(...args)=>flow=begin(...args);
 const callback=identityCallback(store,false,service),profile=profileHandler(store,false,service);
 async function call(body,cookie='',url=''){
  const res={setHeader(k,v){this[k]=v},end(data){if(data)this.body=JSON.parse(data)}};
  await (url?callback:profile)({url,method:url?'GET':'POST',body,
   headers:{host,origin,cookie,'content-type':'application/json'}},res);
  const cookies=[res['Set-Cookie']].flat().filter(Boolean);
  return {...res,session:cookies.find(s=>s.startsWith('__Host-sonexo='))?.split(';')[0]};
 }
 async function external(provider,session='',opts={}){
  const start=await call({action:'authorize',provider,...opts},session);
  if(start.statusCode!==200)return start;
  google=provider==='google'?{provider,subject:'test',action:opts.link?'link':'login',linkKey:flow.linkKey}:null;
  const state=start.body.url?new URL(start.body.url).searchParams.get('state'):'mock';
  return call(null,flow.cookie.split(';')[0]+'; '+session,'/api/auth?code=sample&state='+state);
 }
 const read=async session=>(await call({action:'read'},session)).body;
 return {call,external,read,users};
}

test('GitHub owner can add local and Google sign-in without splitting the library',async()=>{
 const {call,external,read,users}=setup();
 const {session}=await external('github');
 const {name,batchKey}=await read(session);
 const add={action:'linkLocal',name:'music_fan',password,batchKey};
 assert.equal((await call({...add,batchKey:'wrong'},session)).statusCode,401);
 assert.equal((await call({action:'update',name,revision:0,changes:{saved:['track']}},session)).statusCode,200);
 assert.equal((await call(add,session)).statusCode,200);
 assert.equal((await call({...add,name:'other'},session)).statusCode,409);
 const login={action:'login',name:'Music_Fan',password};
 assert.equal((await call({...login,password:'another-password'})).statusCode,401);
 assert.equal((await call({...login,action:'register'})).statusCode,409);
 const local=(await call(login)).session;
 assert.equal((await external('google',local,{name,link:true})).statusCode,401);
 assert.equal((await external('google',session,{name,link:true})).Location,'/#signin=linked');
 for(const cookie of [session,local,(await external('google')).session]){
  const row=await read(cookie);
  assert.equal(row.name,name);
  assert.equal(row.localUsername,'music_fan');
  assert.equal(row.googleLinked,true);
  assert.deepEqual(row.preferences.saved,['track']);
  assert.doesNotMatch(JSON.stringify(row),/verifier|salt|password/);
 }
 assert.equal((await external('github',session,{remove:true})).Location,'/#signin=deleted');
 assert.equal(users.size,0);
 assert.equal((await call(login)).statusCode,401);
});

test('Local and Google profiles can add GitHub while existing owners remain separate',async()=>{
 for(const primary of ['local','google']){
  const {external,call,read}=setup();
  const local=await call({action:'register',name:'sonexo_'+primary,password});
  const google=await external('google');
  const owner=primary==='local'?local:google,other=owner===google?local:google;
  const {name,batchKey}=await read(owner.session);
  const opts={name,password,link:true};
  if(primary==='local')assert.equal((await external('github',owner.session,{...opts,password:'other-password'})).statusCode,401);
  else assert.equal((await call({action:'linkLocal',name:'sonexo_google',password,batchKey},owner.session)).statusCode,409);
  assert.equal((await external('github',owner.session,opts)).Location,'/#signin=linked');
  const target=await read((await external('github')).session);
  assert.equal(target.name,name);
  assert.equal(target.githubLinked,true);
  assert.equal((await external('github',other.session,{...opts,name:(await read(other.session)).name})).Location,'/#signin=conflict');
  assert.equal((await read(other.session)).githubLinked,undefined);
 }
});

test('Expired primary sessions and stale tabs cannot add sign-in methods',async()=>{
 const {external,call,users,read}=setup();
 const {session}=await external('github');
 const {name,batchKey}=await read(session);
 const next=(await external('github')).session;
 const add={action:'linkLocal',name:'sample_name',batchKey,password};
 assert.equal((await call(add,next)).statusCode,401);
 users.values().next().value.data.sessions[0].expires-=601000;
 assert.equal((await call(add,session)).statusCode,401);
 assert.equal((await external('google',session,{name,link:true})).statusCode,401);
 assert.equal(users.size,1);
});

test('Sign-in panel shows both optional methods for a GitHub owner in Spanish and English',async()=>{
 const {readFileSync}=await import('node:fs');
 const source=readFileSync(new URL('../src/features/account/profile.js',import.meta.url),'utf8');
 for(const language of [0,1]){
  const parts=[];
  const box={isConnected:true,append(el){parts.push(el.innerHTML)}};
  const document={createElement(){return {setAttribute(){},querySelector(){return this}}}};
  const session={provider:'github',githubLinked:true,providers:async()=>({providers:['google','github']})};
  const render=Function('profileSession','document','$','tr','ic','esc',source+';return accountMethods')(
   session,document,()=>box,(...terms)=>terms[language],()=>'',x=>x);
  await render();
  assert.equal(parts.length,3);
  assert.match(parts[1],/autocomplete="new-password"/);
  assert.match(parts[2],language?/Link Google account/:/Vincular cuenta de Google/);
  parts.length=0;
  session.localUsername='my_songs';
  session.googleLinked=true;
  await render();
  assert.equal(parts.length,3);
  assert.match(parts.join(' '),/GitHub.*my_songs.*Google/);
  assert.doesNotMatch(parts.join(' '),/<form/);
 }
});

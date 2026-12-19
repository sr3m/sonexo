// Run with npm run dev:account in a separate terminal. No production requests.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {compile} from '../build.mjs';
const files=compile({minify:true});
const production='https://www.sonexo.app',local='http://127.0.0.1:3219';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const context=await browser.newContext({locale:'es-DO',viewport:{width:390,height:844}});
  context.setDefaultTimeout(7000);
  let signedIn=false;
  const row={name:'test-account',revision:2,preferences:{language:'en',playlists:[]},orbit:[],batchKey:'private',spotifyPlayback:{linked:true}};
  const actions=[],errors=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await context.route('**/*',async route=>{
   const req=route.request(),{origin,pathname}=new URL(req.url());
   if(origin===local){
    if(pathname.startsWith('/api/'))return route.fulfill({json:{results:[]}});
    return route.continue();
   }
   if(origin!==production)return route.abort();
   if(pathname==='/api/profile'){
    assert.equal(req.headers().origin,production);
    const body=req.postDataJSON();
    actions.push(body.action);
    if(!signedIn||body.batchKey&&body.batchKey!==row.batchKey)return route.fulfill({status:401,json:{}});
    if(body.action==='read')return route.fulfill({json:row});
    assert.equal(body.batchKey,row.batchKey);
    assert.equal(body.name,row.name);
    if(body.action==='update'){
     assert.equal(body.revision,row.revision);
     Object.assign(row.preferences,body.changes);
     return route.fulfill({json:{revision:++row.revision}});
    }
    assert.equal(body.action,'orbit');
    row.orbit.push(...body.events);
    return route.fulfill({json:{orbit:row.orbit}});
   }
   if(pathname==='/local-account')return route.fulfill({contentType:'text/html',body:files['local-account.html']});
   if(pathname==='/account-connect.js')return route.fulfill({contentType:'text/javascript',body:files['account-connect.js']});
   return route.abort();
  });
  const portal=await context.newPage();
  await portal.goto(production+'/local-account');
  await portal.getByText('Comprobar sesión',{exact:true}).click({trial:true});
  signedIn=true;
  await portal.click('#action');
  const [page]=await Promise.all([portal.waitForEvent('popup'),portal.getByText('Abrir versión local').click()]);
  await portal.getByText('Autorizar sincronización').waitFor();
  assert.deepEqual(actions,['read','read']);
  await portal.click('#action');
  await page.waitForFunction(()=>!!document.getElementById('mobileMore').onclick);
  async function request(action,params){
   return page.evaluate(async ([action,params])=>{
    try{return await document.getElementById('profileStart').connection.request(action,params)}
    catch(e){return e.status}
   },[action,params]);
  }
  const view=await request('read');
  assert.equal(view.name,row.name);
  assert.notEqual(view.batchKey,row.batchKey);
  assert.equal(view.spotifyPlayback,undefined);
  assert.deepEqual(view.preferences,{playlists:[]});
  const count=actions.length;
  for(const action of ['delete','linkLocal','spotifyToken','authorize','register','login'])
   assert.equal(await request(action),403);
  assert.equal(await request('orbit',{events:[{kind:'clear'}]}),403);
  assert.equal(await request('update',{revision:2,changes:{theme:'neon'}}),403);
  assert.equal(actions.length,count);
  await request('update',{revision:2,changes:{playlists:[{id:'example',title:'Test list',tracks:[]}]}});
  assert.equal(row.preferences.playlists[0].title,'Test list');
  await request('orbit',{events:[{kind:'play',id:'dummy'}]});
  assert.equal(row.orbit[0].kind,'play');
  row.orbit=[];
  await page.reload();
  await page.waitForFunction(()=>!!document.getElementById('mobileMore').onclick);
  await page.click('#mobileMore');
  await page.click('#openProfile');
  await page.getByText('Test list',{exact:true}).waitFor();
  assert.equal(await page.locator('#removeProfile').count(),0);
  await page.click('[data-remove-list]');
  await Promise.all([page.waitForEvent('domcontentloaded'),page.click('#syncNow')]);
  await page.waitForFunction(()=>!!document.getElementById('mobileMore').onclick);
  assert.deepEqual(row.preferences.playlists,[]);
  row.batchKey='changed';
  assert.equal(await request('read'),401);
  await page.waitForURL(local+'/?disconnected');
  await page.locator('dialog[open]').waitFor();
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK',actions);
 }finally{await browser.close()}
}

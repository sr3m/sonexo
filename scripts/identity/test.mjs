// Exercise the real preview with npm run dev:production running. Mock the website.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {compile} from '../../build.mjs';
const files=compile({minify:true});
const live='https://www.sonexo.app',local='http://127.0.0.1:3200';
for(const engine of [chromium,webkit]){
 const browser=await engine.launch();
 try{
  const context=await browser.newContext({locale:'es-DO',viewport:{width:390,height:844}});
  context.setDefaultTimeout(8000);
  let name='';
  const requests=[],errors=[],messages=[];
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  await context.route('**/*',route=>{
   const req=route.request(),{origin,pathname}=new URL(req.url());
   if(origin===live&&pathname==='/api/profile'){
    requests.push([origin,req.headers().origin,req.postDataJSON()]);
    return route.fulfill(name?{json:{name,preferences:{saved:['private']},batchKey:'do-not-send',orbit:[{}]}}:{status:401,json:{}});
   }
   if(origin===live){
    const key=pathname==='/'?'index.html':pathname.slice(1)+(pathname.includes('.')?'':'.html');
    if(Object.hasOwn(files,key))return route.fulfill({contentType:key.endsWith('.js')?'text/javascript':key.endsWith('.css')?'text/css':'text/html',body:files[key]});
   }
   if(origin===local){
    if(['/api/profile','/api/auth'].includes(pathname))requests.push([origin,pathname]);
    if(pathname.startsWith('/api/'))return route.fulfill({json:{results:[]}});
    return route.continue();
   }
   return route.abort();
  });
  const page=await context.newPage();
  await page.exposeFunction('capture',value=>messages.push(value));
  await page.addInitScript(()=>window.addEventListener('message',e=>{
   if(e.origin==='https://www.sonexo.app')window.capture(e.data);
  }));
  await page.goto(local+'/#profile',{waitUntil:'domcontentloaded'});
  const profile=async()=>{await page.click('#mobileMore');await page.click('#openProfile')};
  await page.locator('#confirmName').waitFor();
  assert.equal(await page.locator('input[type=password]').count(),0);
  const [popup]=await Promise.all([page.waitForEvent('popup'),page.click('#confirmName')]);
  await popup.locator('#login').waitFor();
  assert.equal(await popup.getAttribute('#login','href'),'/#profile');
  assert.equal(messages.length,0);
  name='Test_A';
  await popup.click('#action');
  await popup.getByText('Nombre de perfil · Test_A').waitFor();
  name='Test_B';
  await popup.click('#action');
  await popup.getByText('Nombre de perfil · Test_B').waitFor();
  assert.equal(messages.length,0);
  await Promise.all([page.waitForEvent('domcontentloaded'),popup.click('#action')]);
  assert.equal(messages.length,1);
  assert.deepEqual(Object.keys(messages[0]).sort(),['name','nonce']);
  assert.equal(messages[0].name,name);
  await profile();
  await page.getByText('Test_B',{exact:true}).waitFor();
  assert.equal(await page.locator('#removeProfile,#syncNow,#googleAccount').count(),0);
  assert.equal(await page.locator('[data-open-list]').count(),0);
  await page.click('#openOrbit');
  await page.locator('#orbitSearch').waitFor();
  await page.reload();
  await page.getByRole('button',{name:'Volver al mapa',exact:true}).first().click();
  await profile();
  await Promise.all([page.waitForEvent('domcontentloaded'),page.click('#logout')]);
  await profile();
  await page.locator('#confirmName').waitFor();
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('sonexo.preview.name')),null);
  assert.deepEqual(requests,Array.from({length:4},()=>[live,live,{action:'displayName'}]));
  assert.deepEqual(errors,[]);
  console.log(engine.name(),'OK');
 }finally{await browser.close()}
}

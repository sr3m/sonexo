import assert from 'node:assert/strict';
import {test} from 'node:test';
import {withMobileSignIn} from '../server/mobile-signin.js';

const challenge='X'.repeat(43);
function visit(query,method='GET',redirect=false){
 const res={setHeader(k,v){this[k]=v},end(body){this.body=body}};
 const identity={providers:()=>['google','github'],googleRedirect:()=>redirect};
 const handler=withMobileSignIn(()=>{res.callback=true},identity);
 handler({method,url:'/api/auth'+query},res);
 return res;
}

test('Only an explicit app login request opens the provider picker',()=>{
 for(const query of ['','?code=sample&state=test','?error=access_denied']){
  assert.equal(visit(query).callback,true);
 }
 assert.equal(visit('?mobile='+challenge,'POST').callback,true);
 for(const query of ['?mobile=','?mobile=a','?mobile='+challenge+'%3C','?mobile='+challenge+'&state=test',
     '?mobile='+challenge+'&mobile='+challenge,'?mobile='+challenge+'&next=https://example.org']){
  assert.equal(visit(query).statusCode,400);
 }
});

test('The provider page is private, localized and restricted to configured providers',()=>{
 const page=visit('?mobile='+challenge+'&lang=es');
 assert.equal(page.statusCode,200);
 assert.equal(page['Cache-Control'],'private, no-store');
 assert.equal(page['X-Frame-Options'],'DENY');
 const nonce=page.body.match(/<script nonce="([^"]+)"/)[1];
 assert.ok(page['Content-Security-Policy'].includes("script-src 'nonce-"+nonce+"'"));
 assert.match(page.body,/Entrar en Sonexo/);
 assert.match(page.body,/Continuar con GitHub/);
 assert.match(page.body,/id="googleSignIn"/);
 assert.match(page.body,/ux_mode:'redirect'/);
 assert.doesNotMatch(page.body,/data-provider="apple"/);
 assert.ok(!page.body.includes(challenge));
 const en=visit('?mobile='+challenge+'&lang=en','GET',true);
 assert.ok(!en.body.includes(nonce));
 assert.match(en.body,/Continue with Google/);
 assert.doesNotMatch(en.body,/id="googleSignIn"/);
});

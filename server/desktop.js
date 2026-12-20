import {randomBytes,createHash} from 'node:crypto';
import {musicSnapshot} from './desktop-music.js';

const host='www.sonexo.app',client='sonexo-native',scope='orbit.read';
const hash=s=>createHash('sha256').update(s).digest('base64url');
const opaque=s=>typeof s==='string'&&s.length===43&&Buffer.from(s,'base64url').toString('base64url')===s;
const key=s=>Buffer.from(s,'base64url').subarray(0,1).toString('hex');
// Keep a single random shard byte through consent, redemption and revocation.
// Each transition replaces the shard conditionally. A lost race fails closed.
function issue(previous){
  const bytes=randomBytes(32);
  if(previous)bytes[0]=Buffer.from(previous,'base64url')[0];
  return bytes.toString('base64url');
}
function requireThat(ok,status=400){if(!ok)throw Object.assign(Error(),{statusCodeDesktop:status})}
function fields(form,names){
  requireThat(form.size===names.length&&names.every(k=>form.has(k)));
  return Object.fromEntries(form);
}
async function formData(req){
  requireThat(/^application\/x-www-form-urlencoded(?:;|$)/i.test(req.headers['content-type']||''));
  let body=req.body;
  if(body==null){
    body='';
    for await(const chunk of req){body+=chunk;requireThat(Buffer.byteLength(body)<=4096)}
  }
  if(Buffer.isBuffer(body))body=body.toString();
  if(typeof body==='object')requireThat(Object.values(body).every(v=>typeof v==='string'));
  const data=new URLSearchParams(body);
  requireThat(data.toString().length<=4096);
  return data;
}
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function desktopHandler(db){
  return async(req,res)=>{
    const h=req.headers,post=req.method==='POST';
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','strict-origin');
    res.setHeader('X-Frame-Options','DENY');
    res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; style-src 'unsafe-inline'; form-action 'self' http://127.0.0.1:*");
    function send(status,data){
      res.statusCode=status;
      if(data!=null)res.setHeader('Content-Type','application/json');
      res.end(data==null?undefined:JSON.stringify(data));
    }
    function page(status,content){
      res.statusCode=status;
      res.setHeader('Content-Type','text/html; charset=utf-8');
      res.end(`<!doctype html><html lang="es"><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Sonexo Native</title><style>body{background:#10101c;color:white;font:18px/1.55 system-ui;max-width:28em;margin:12vh auto;padding:24px}button,a{color:#ffcd62}button{padding:12px 20px;border:1px solid;border-radius:32px;background:none;font:inherit;margin:6px}button:last-child{background:#ffcd62;color:#111}</style>
        <strong>SONEXO</strong><h1>Vincular Sonexo Native</h1>${content}</html>`);
    }
    async function profile({id,session}){
      if(!id||!session)return;
      const row=(await db.load(id))?.data;
      if(row?.sessions?.some(s=>hash('binding:'+s.id)===session&&db.validSession(row,s.id))&&(row.provider==='google'||row.googleLink))return row;
    }
    try{
      requireThat(h.host===host,421);
      requireThat(req.url.length<=4200,414);
      const url=new URL(req.url,'https://'+host);
      requireThat(!url.username&&!url.password&&url.origin==='https://'+host,400);
      const route=url.pathname.match(/^\/api\/desktop\/(config|authorize|token|orbit|revoke)$/)?.[1];
      requireThat(route,404);
      requireThat(!url.search||route==='authorize'&&!post,400);
      requireThat(req.method==='GET'||post,405);
      requireThat(!db.throttle('desktop:'+(h['x-vercel-forwarded-for']||req.socket?.remoteAddress),60),429);
      if(route==='config'&&!post)return send(200,{version:1,client_id:client,scope,pkce:'S256'});
      let value,form,auth,owner;
      if(route==='authorize'){
        if(post)requireThat(h.origin==='https://'+host,403);
        auth=db.readSession(req,false);
        if(auth.session)auth.session=hash('binding:'+auth.session);
        owner=await profile(auth);
        if(!owner)return page(401,'<p>Abre <a href="/" target="_blank" rel="noopener">Sonexo</a> e inicia sesión con Google o vincula Google en Mi perfil. Luego vuelve a esta pestaña y recarga la página.</p>');
        requireThat(!db.throttle('desktop-account:'+auth.id,20),429);
        if(!post){
          form=fields(url.searchParams,['client_id','scope','response_type','redirect_uri','state','code_challenge_method','code_challenge']);
          const port=Number(/^http:\/\/127\.0\.0\.1:([1-9]\d{3,4})\/sonexo$/.exec(form.redirect_uri)?.[1]);
          requireThat(port>=1024&&port<=65535&&form.client_id===client&&form.scope===scope&&
            form.response_type==='code'&&form.code_challenge_method==='S256'&&opaque(form.state)&&opaque(form.code_challenge));
          value=issue();
        }else{
          form=fields(await formData(req),['csrf','decision']);
          requireThat(['allow','deny'].includes(form.decision));
          value=form.csrf;
        }
      }else if(route==='token'&&post){
        form=fields(await formData(req),['client_id','grant_type','redirect_uri','code','code_verifier']);
        requireThat(form.client_id===client&&form.grant_type==='authorization_code'&&opaque(form.code_verifier));
        value=form.code;
      }else{
        requireThat(route==='orbit'&&!post||route==='revoke'&&post,405);
        value=/^Bearer ([\w-]{43})$/.exec(h.authorization||'')?.[1];
      }
      requireThat(opaque(value),401);
      const bucket=await db.bucket(key(value));
      const rows=bucket.rows.filter(x=>x.until>Date.now());
      const digest=hash(value);
      if(route==='authorize'&&!post){
        requireThat(rows.length<256,429);
        rows.push({...auth,csrf:digest,state:form.state,callback:form.redirect_uri,
          challenge:form.code_challenge,until:Date.now()+120000});
        await bucket.save(rows);
        return page(200,`<p>Cuenta <b>${escape(owner.name)}</b></p>
          <p>Durante 15 minutos, la aplicación de escritorio podrá leer tu órbita, Me gusta, recuentos de reproducciones y búsquedas, canciones, álbumes y listas. Las copias importadas se conservarán en el equipo.</p>
          <p>Solo continúa si abriste la aplicación de escritorio de confianza en este equipo. La web no puede verificar quién compiló la aplicación.</p>
          <p>Si tu versión muestra un código, comprueba que coincida con <strong>${form.code_challenge.slice(0,10)}</strong>. Si es diferente, cancela.</p>
          <form method="post" action="/api/desktop/authorize"><input type="hidden" name="csrf" value="${value}">
          <button name="decision" value="deny">Cancelar</button><button name="decision" value="allow">Permitir lectura</button></form>`);
      }
      const field=route==='authorize'?'csrf':route==='token'?'code':'token';
      const row=rows.find(x=>x[field]===digest);
      const remove=()=>bucket.save(rows.filter(x=>x!==row));
      if(route==='revoke'){requireThat(!Number(h['content-length'])&&!h['transfer-encoding']&&!req.body);if(row)await remove();return send(204)}
      requireThat(row,401);
      if(route==='authorize'){
        requireThat(auth.id===row.id&&auth.session===row.session,403);
        const back=new URL(row.callback);
        back.searchParams.set('state',row.state);
        if(form.decision==='allow'){
          const code=issue(value);
          delete row.csrf;
          delete row.state;
          row.code=hash(code);
          row.until=Date.now()+60000;
          await bucket.save(rows);
          back.searchParams.set('code',code);
        }else{
          await remove();
          back.searchParams.set('error','access_denied');
        }
        res.setHeader('Location',back.href);
        return send(303);
      }
      const account=await profile(row);
      requireThat(account,401);
      if(route==='token'){
        if(row.token){await remove();return send(401)}
        requireThat(form.redirect_uri===row.callback&&hash(form.code_verifier)===row.challenge,401);
        const token=issue(value);
        row.token=hash(token);
        row.until=Date.now()+900000;
        await bucket.save(rows);
        return send(200,{token_type:'Bearer',access_token:token,scope,expires_in:900});
      }
      let music;
      try{music=musicSnapshot(account)}catch{return send(422)}
      return send(200,{account:hash('desktop-v1:'+row.id),music});
    }catch(error){return send(error.statusCodeDesktop||503)}
  };
}

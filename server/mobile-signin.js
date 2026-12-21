import {randomBytes} from 'node:crypto';
import {identityService} from './identity.js';

// ASWebAuthenticationSession has its own cookies. Let the provider authenticate
// there, while the app alone retains the verifier for the final exchange.
export function withMobileSignIn(callback,identity=identityService()){
  return (req,res)=>{
    const params=new URL(req.url||'/', 'https://www.sonexo.app').searchParams;
    if(req.method!=='GET'||!params.has('mobile'))return callback(req,res);
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','strict-origin');
    res.setHeader('X-Frame-Options','DENY');
    if(!/^[A-Za-z0-9_-]{43}$/.test(params.get('mobile'))||
       params.getAll('mobile').length!==1||[...params.keys()].some(k=>k!=='lang'&&k!=='mobile')){
      res.statusCode=400;
      return res.end();
    }
    const nonce=randomBytes(18).toString('base64');
    res.setHeader('Content-Security-Policy',[
      "default-src 'none'", "frame-ancestors 'none'", "base-uri 'none'",
      "img-src 'self' data: https://*.googleusercontent.com",
      "connect-src 'self' https://accounts.google.com/gsi/",
      "frame-src https://accounts.google.com/gsi/",
      "style-src 'unsafe-inline' https://accounts.google.com/gsi/style",
      "script-src 'nonce-"+nonce+"' https://accounts.google.com/gsi/client"
    ].join('; '));
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.statusCode=200;
    res.end(page(params.get('lang')==='en',identity.providers(),identity.googleRedirect(),nonce));
  };
}

function page(english,providers,redirect,nonce){
  const tr=(es,en)=>english?en:es;
  const labels={google:'Google',github:'GitHub',apple:'Apple'};
  const buttons=providers.filter(key=>Object.hasOwn(labels,key)).map(key=>{
    if(key==='google'&&!redirect)return '<div id="googleSignIn" aria-live="polite">'+tr('Cargando Google…','Loading Google…')+'</div>';
    return '<button type="button" data-provider="'+key+'">'+tr('Continuar con ','Continue with ')+labels[key]+'</button>';
  }).join('');
  return `<!doctype html>
<html lang="${tr('es','en')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${tr('Iniciar sesión','Sign in')} · Sonexo</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;background:radial-gradient(ellipse at top,#321521,transparent 64%),#09090e;color:#fff;font:17px/1.45 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;text-align:center;color-scheme:dark}
main{width:min(340px,100%);padding:32px 20px}
img{display:block;margin:auto;border-radius:23%}
h1{font-size:26px;line-height:1.15;letter-spacing:-.8px;margin:18px 0 12px}
p{color:#c7c5cd;font-size:15px;margin:0 auto 26px}
section{display:grid;gap:14px;justify-items:center}
#googleSignIn{min-height:40px;font-size:15px;display:grid;align-items:center;color-scheme:normal}
button{width:100%;min-height:44px;border:1px solid #ffffff40;background:#ffffff10;color:#fff;font:600 15px system-ui;border-radius:24px;padding:10px;cursor:pointer}
button:disabled{opacity:.6}
button:focus-visible{outline:3px solid #ff6b7a;outline-offset:4px}
#message{color:#ff9fa8;font-size:14px;margin:14px auto}
#retry{background:none;color:#ff9fa8;border:none}
</style></head>
<body><main>
<img alt="Sonexo" width="70" height="70" src="/apple-touch-icon.png">
<h1>${tr('Entrar en Sonexo','Sign in to Sonexo')}</h1>
<p>${tr('Elige la cuenta que usas en la web para ver tus canciones, galaxias y playlists en la app.',
  'Choose the account you use on the web to see your songs, galaxies and playlists in the app.')}</p>
<section>${buttons}</section>
<div id="message" role="status"></div>
<button id="retry" hidden>${tr('Reintentar','Try again')}</button>
</main>
<script nonce="${nonce}">
const mobile=new URL(location.href).searchParams.get('mobile');
const message=document.getElementById('message');
const retry=document.getElementById('retry');
retry.onclick=()=>location.reload();
function failed(){
  message.textContent='${tr('No se pudo conectar. Vuelve a intentarlo.','Could not connect. Please try again.')}';
  retry.hidden=false;
}
if(!document.querySelector('section').children.length)failed();
async function begin(provider){
  const res=await fetch('/api/profile',{method:'POST',credentials:'same-origin',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'authorize',provider,mobile}),
    signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error();
  return res.json();
}
const googleSlot=document.getElementById('googleSignIn');
async function googleButton(){
  const sdk=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.onload=resolve;
    script.onerror=reject;
    document.head.appendChild(script);
    setTimeout(reject,15000);
  });
  const [{clientId,nonce}]=await Promise.all([googleFlow,sdk]);
  if(!clientId||!nonce)throw Error();
  google.accounts.id.initialize({client_id:clientId,nonce,ux_mode:'redirect',login_uri:location.origin+'/api/auth',auto_select:false});
  googleSlot.replaceChildren();
  google.accounts.id.renderButton(googleSlot,{theme:'filled_black',size:'large',shape:'pill',text:'continue_with',
    locale:document.documentElement.lang,width:Math.min(300,document.querySelector('section').clientWidth)});
}
// The initial Google button and a redirect provider share the short-lived
// flow cookie. Finish setting it before a different provider replaces it.
const googleFlow=googleSlot?begin('google'):null;
if(googleSlot)googleButton().catch(()=>{googleSlot.remove();failed()});
const buttons=document.querySelectorAll('[data-provider]');
for(const button of buttons)button.onclick=async()=>{
  for(const b of buttons)b.disabled=true;
  googleSlot?.remove();
  try{
    if(googleFlow)await googleFlow.catch(()=>{});
    const provider=button.dataset.provider;
    const {url}=await begin(provider);
    const endpoint={github:'https://github.com/login/oauth/authorize',apple:'https://appleid.apple.com/auth/authorize',
      google:'https://accounts.google.com/o/oauth2/v2/auth'}[provider];
    if(!url||url.split('?')[0]!==endpoint)throw Error();
    location.replace(url);
  }catch{failed()}
};
</script></body></html>`;
}

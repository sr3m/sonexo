// This page runs only on the canonical site. The local tab gets a MessagePort,
// never a production cookie, a session key, or an arbitrary HTTP proxy.
(()=>{
 const local='http://127.0.0.1:3219';
 const $=id=>document.getElementById(id);
 const tr=(es,en)=>navigator.language.startsWith('es')?es:en;
 const status=$('status'),button=$('action');
 document.documentElement.lang=tr('es','en');
 document.title=document.querySelector('h1').textContent=tr('Tu cuenta en la versión local','Your account in local development');
 $('login').textContent=tr('Abrir Sonexo para iniciar sesión','Open Sonexo to sign in');
 $('info').textContent=tr('Ejecuta npm run dev:account en tu Mac. Solo autoriza código de confianza. Los cambios en playlists, galaxias, guardados, Me gusta y actividad de Mi Órbita se aplicarán a tu cuenta real.',
  'Run npm run dev:account on your Mac. Only approve trusted code. Changes to playlists, galaxies, bookmarks, likes and My Orbit activity will affect your real account.');
 $('note').textContent=tr('Mantén esta página abierta mientras trabajas. Cierra la conexión aquí al terminar.',
  'Keep this page open while you work. Disconnect here when finished.');
 if(location.origin!=='https://www.sonexo.app'||window.top!==window.self){
  status.textContent=tr('Abre esta página en www.sonexo.app.','Open this page on www.sonexo.app.');return;
 }
 const keys=['saved','galaxies','playlists','lastMix'];
 const pick=p=>Object.fromEntries(keys.filter(k=>Object.hasOwn(p,k)).map(k=>[k,p[k]]));
 let tab,instance,session,port,timer,localKey,expires;
 function show(message,label,action){
  status.textContent=message;
  button.hidden=!action;
  button.textContent=label||'';
  button.onclick=action||null;
 }
 async function api(body){
  const response=await fetch('/api/profile',{method:'POST',credentials:'same-origin',redirect:'error',
   headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(11000)});
  if(!response.ok)throw response.status;
  return response.json();
 }
 async function identify(){
  show(tr('Consultando tu sesión…','Checking your session…'));
  try{
   const {name,batchKey}=await api({action:'read'});
   if(!name||!batchKey)throw 503;
   session={name,batchKey};
   localKey=crypto.randomUUID();
   show(tr('Cuenta · ','Account · ')+name+' → '+local,tr('Abrir versión local','Open local version'),openLocal);
  }catch(err){
   show(err===401?tr('Inicia sesión en Sonexo en este navegador. Luego vuelve aquí y pulsa Comprobar sesión.',
    'Sign in to Sonexo in this browser, then come back and check your session.'):
    tr('No se pudo consultar tu sesión.','Could not check your session.'),tr('Comprobar sesión','Check session'),identify);
  }
 }
 function openLocal(){
  tab=window.open(local,'_blank');
  if(!tab)return show(tr('Permite abrir otra pestaña.','Allow another tab to open.'),tr('Reintentar','Retry'),openLocal);
  show(tr('Esperando al servidor local…','Waiting for the local server…'));
  timer=setTimeout(()=>stop(tr('Comprueba que npm run dev:account esté activo.','Check that npm run dev:account is running.')),30000);
 }
 function stop(reason){
  clearTimeout(timer);
  port?.postMessage({closed:true});port?.close();
  tab=instance=session=port=null;
  show(reason,tr('Volver a conectar','Reconnect'),identify);
 }
 const closed=()=>stop(tr('Conexión cerrada.','Disconnected.'));
 window.addEventListener('pagehide',closed);
 window.addEventListener('message',event=>{
  if(!tab||event.source!==tab||event.origin!==local||event.data?.type!=='sonexo-local'||!event.ports[0])return;
  const id=event.data.instance;
  if(typeof id!=='string'||!/^([a-f0-9]{8})-([a-f0-9-]{27})$/.test(id))return;
  if(instance&&instance!==id)return closed();
  port?.close();
  port=event.ports[0];
  if(instance)return connect();
  clearTimeout(timer);
  timer=setTimeout(closed,120000);
  show(tr('Comprueba que tu terminal muestre el mismo código','Check for the same code in your terminal')+
   ' · '+id.slice(0,6)+' · '+session.name,tr('Autorizar sincronización','Allow sync'),()=>{
    instance=id;
    clearTimeout(timer);
    expires=Date.now()+8*3600000;
    timer=setTimeout(closed,8*3600000);
    connect();
   });
 });
 function connect(){
  if(!session||tab.closed)return closed();
  const channel=port;
  const {name,batchKey}=session;
  show(tr('Sincronización activa · ','Sync active · ')+name,tr('Desconectar','Disconnect'),closed);
  channel.onmessage=async({data})=>{
   if(channel!==port)return;
   if(Date.now()>=expires||tab.closed)return closed();
   const {id,action,revision,changes,events}=data||{};
   if(action==='disconnect')return closed();
   if(!Number.isSafeInteger(id))return;
   try{
    let result;
    if(action==='read'){
     const row=await api({action,name,batchKey});
     if(row.name!==name||row.batchKey!==batchKey)throw 401;
     result={name,batchKey:localKey,revision:row.revision,preferences:pick(row.preferences),orbit:row.orbit||[],orbitIds:row.orbitIds||[]};
    }else if(action==='update'&&Number.isSafeInteger(revision)&&changes&&
     Object.keys(changes).length&&Object.keys(changes).every(k=>keys.includes(k))){
     result=await api({action,name,batchKey,revision,changes:pick(changes)});
    }else if(action==='orbit'&&Array.isArray(events)&&events.length&&events.length<=16&&
     events.every(e=>['play','like','search'].includes(e?.kind))){
     result=await api({action,name,batchKey,events});
    }else throw 403;
    if(channel===port)channel.postMessage({id,result});
   }catch(err){
    if(channel!==port)return;
    if(err===401)return closed();
    channel.postMessage({id,status:Number.isInteger(err)?err:503});
   }
  };
  channel.postMessage({ready:true});
 }
 identify();
})();

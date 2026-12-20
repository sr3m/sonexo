// Compiled only for the loopback preview. A display name is never a credential.
const profileSession=(()=>{
 const site='https://www.sonexo.app',key='sonexo.preview.',row={orbit:[]};
 let name;
 try{
  name=sessionStorage.getItem(key+'name');
  if(name)row.orbit=JSON.parse(sessionStorage.getItem(key+'orbit')||'[]');
 }catch{}
 function end(){
  for(const k of Object.keys(sessionStorage))if(k.startsWith(key))sessionStorage.removeItem(k);
  name=null;
  location.reload();
 }
 function record(data){
  if(!name||!applyOrbit(row,{...data,id:crypto.randomUUID()}))return false;
  try{sessionStorage.setItem(key+'orbit',JSON.stringify(row.orbit));return true}catch{return false}
 }
 function open(like){
  const label=tr('Iniciar sesión en Sonexo','Sign in on Sonexo');
  showPanel(tr('Mi perfil','My profile'),'account','<div class="libraryPanel"><h3>'+tr('Sesión local','Local session')+'</h3><p>'+
   tr('Confirma tu nombre en www.sonexo.app. La biblioteca y Mi Órbita empiezan vacías y se guardan en esta pestaña hasta cerrar la sesión local.',
    'Confirm your name on www.sonexo.app. Your library and My Orbit start empty and stay in this tab until you end the local session.')+
   '</p><button class="primary" id="confirmName">'+label+'</button><small role="status" id="authMsg"></small></div>');
  const button=$('confirmName'),msg=$('authMsg');
  button.onclick=()=>{
   const nonce=crypto.randomUUID();
   const popup=window.open(site+'/confirm-name#'+nonce,'_blank');
   if(!popup){msg.textContent=tr('Permite abrir otra pestaña.','Allow another tab to open.');return}
   button.disabled=true;
   msg.textContent=tr('Esperando tu confirmación…','Waiting for confirmation…');
   const expires=Date.now()+300000;
   function stop(){
    window.removeEventListener('message',receive);
    clearInterval(timer);
    button.disabled=false;msg.textContent='';
   }
   function receive(e){
    if(e.origin!==site||e.source!==popup||e.data?.nonce!==nonce||!button.isConnected||
     Date.now()>=expires||typeof e.data.name!=='string'||!e.data.name||e.data.name.length>64)return;
    stop();
    try{
     sessionStorage.setItem(key+'name',e.data.name);
     myOrbit.beforeLogin(like);
     location.reload();
    }catch{msg.textContent=tr('Activa el almacenamiento de esta pestaña.','Allow storage for this tab.')}
   }
   const timer=setInterval(()=>{
    if(popup.closed||!button.isConnected||Date.now()>=expires)stop();
   },1000);
   window.addEventListener('message',receive);
  };
 }
 return {preview:true,open,end,record,get name(){return name},get orbit(){return row.orbit},
  prefix:()=>key,sync:()=>true,flush:async()=>true,
  value:k=>JSON.parse(sessionStorage.getItem(key+'data.'+k)),
  set:(k,v)=>sessionStorage.setItem(key+'data.'+k,JSON.stringify(v))};
})();

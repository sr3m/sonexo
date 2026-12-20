(()=>{
 const local='http://127.0.0.1:3200',nonce=location.hash.slice(1);
 const tr=(es,en)=>navigator.language.startsWith('es')?es:en;
 const status=document.getElementById('status'),button=document.getElementById('action'),login=document.getElementById('login');
 document.documentElement.lang=tr('es','en');
 document.title=document.querySelector('h1').textContent=tr('Confirmar nombre','Confirm name');
 document.getElementById('info').textContent=tr(
  'Solo enviaremos una vez tu nombre de perfil a '+local+'. Tu biblioteca, Mi Órbita y tu sesión de Sonexo quedan fuera de la vista local.',
  'Only your profile name will be sent once to '+local+'. Your library, My Orbit and Sonexo session stay separate from the local preview.');
 if(location.origin!=='https://www.sonexo.app'||top!==self||!window.opener||!/^[a-f0-9-]{36}$/.test(nonce)){
  status.textContent=tr('Abre esta página desde Mi perfil en la versión local.','Open this page from My profile in the local preview.');return;
 }
 const recipient=window.opener;
 const expires=Date.now()+300000;
 function expired(){
  status.textContent=tr('Vuelve a iniciar sesión desde la versión local.','Start again from the local preview.');
  login.hidden=button.hidden=true;
 }
 setTimeout(expired,300000);
 async function check(expected){
  button.hidden=login.hidden=true;
  status.textContent=tr('Comprobando tu sesión…','Checking your session…');
  try{
   const response=await fetch('/api/profile',{method:'POST',credentials:'same-origin',redirect:'error',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'displayName'}),signal:AbortSignal.timeout(10000)});
   if(!response.ok)throw response.status;
   const {name}=await response.json();
   if(typeof name!=='string'||!name)throw Error();
   if(recipient.closed||Date.now()>=expires)return expired();
   if(name===expected){
    recipient.postMessage({nonce,name},local);
    status.textContent=tr('Vuelve a la pestaña local.','Return to the local tab.');
    window.close();return;
   }
   status.textContent=tr('Nombre de perfil · ','Profile name · ')+name;
   button.textContent=tr('Confirmar y volver','Confirm and return');
   button.onclick=()=>check(name);
  }catch(error){
   login.hidden=error!==401;
   login.textContent=tr('Iniciar sesión en Sonexo','Sign in to Sonexo');
   status.textContent=error===401?tr('Inicia sesión en Sonexo y vuelve aquí para confirmar tu nombre.',
    'Sign in to Sonexo, then return here to confirm your name.'):tr('No se pudo comprobar la sesión.','Could not check your session.');
   button.textContent=tr('Comprobar sesión','Check session');
   button.onclick=()=>check();
  }
  button.hidden=false;
 }
 check();
})();

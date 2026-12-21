function accountEntry(){
 return '<button class="profileEntry" id="openProfile">'+ic('account')+'<span><b>'+
  esc(profileSession.name||tr('Mi perfil','My profile'))+'</b><small>'+
  (profileSession.preview?tr('Sesión local · Sin sincronización','Local session · No sync'):profileSession.name?tr('Canciones, galaxias y playlists','Songs, galaxies and playlists'):tr('Iniciar sesión o crear cuenta','Sign in or create account'))+
  '</small></span>'+ic('next')+'</button>';
}

function profileFailure(status,action){
 const google=action==='google';
 if(status>=500)return google?
  tr('El servicio de cuentas de Sonexo no está disponible. Vuelve a abrir tu perfil más tarde.',
   'Sonexo accounts are temporarily unavailable. Reopen your profile later to try again.'):
  tr('El servicio de cuentas de Sonexo no está disponible. Inténtalo más tarde.',
   'Sonexo accounts are temporarily unavailable. Try again later.');
 if(status===429)return google?tr('Espera un minuto y vuelve a abrir tu perfil.','Wait a minute and reopen your profile.'):
  tr('Espera un minuto antes de reintentar.','Wait a minute before retrying.');
 if(status===409)return action==='register'?tr('Ese usuario ya existe.','Username already taken.'):
  tr('Tu perfil cambió. Recarga la página antes de volver a intentarlo.','Your profile changed. Reload the page before trying again.');
 if(status===401)return google?
  tr('No se pudo confirmar tu cuenta de Google. Vuelve a abrir tu perfil e inténtalo de nuevo.',
   'Could not verify your Google account. Reopen your profile and try again.'):
  tr('Revisa el usuario y la contraseña.','Check your username and password.');
 if(google)return tr('Revisa tu conexión y vuelve a abrir tu perfil.','Check your connection and reopen your profile.');
 return tr('No se pudo completar. Verifica la conexión y vuelve a intentar.','Could not complete this action. Check your connection and try again.');
}

async function signInOptions(like){
 const host=$('signInOptions');
 host.addEventListener('sonexo:mobile:signin',()=>myOrbit.beforeLogin(like),{once:true});
 try{
  const {providers,googleRedirect}=await profileSession.providers();
  if(!host.isConnected||host.dataset?.iosSignIn==='1')return;
  for(const provider of providers){
   if(provider==='google'&&!googleRedirect){
    const slot=document.createElement('div');
    slot.className='googleSignIn';host.append(slot);
    profileSession.authorize(provider,{host:slot,onConfirm:()=>myOrbit.beforeLogin(like)}).catch(err=>{
     slot.textContent=err.status>=500?profileFailure(err.status,'google'):tr('Google no está disponible en este navegador.','Google is unavailable in this browser.');
    });
    continue;
   }
   const button=document.createElement('button');
   button.className='providerSignIn '+provider;
   button.textContent=tr('Continuar con ','Continue with ')+({github:'GitHub',apple:'Apple',google:'Google'})[provider];
   button.onclick=()=>{myOrbit.beforeLogin(like);authorizeProfile(provider,button)};
   host.append(button);
  }
 }catch{} // El formulario local sigue disponible.
}
async function authorizeProfile(provider,button,remove=false){
 button.disabled=true;
 try{
  const host=button.parentElement;
  await profileSession.authorize(provider,{remove,host});
 }
 catch(err){
  button.disabled=false;
  $('authMsg').textContent=err.status>=500?profileFailure(err.status):tr('No se pudo iniciar la conexión. Vuelve a intentarlo.','Could not connect. Try again.');
 }
}
async function accountMethods(){
 const box=$('googleAccount');
 const primary=profileSession.provider;
 const labels={google:'Google',github:'GitHub',apple:'Apple'};
 const confirmAgain=tr('Vuelve a entrar con ','Sign in again with ')+labels[primary]+tr(' y reintenta en los próximos 10 minutos.',' and try again within 10 minutes.');
 function linked(label){
  const item=document.createElement('p');
  item.className='googleLinked';
  item.setAttribute('role','status');
  item.innerHTML=ic('ok')+esc(label);
  box.append(item);
 }
 function section(label,html){
  const details=document.createElement('details');
  details.innerHTML='<summary>'+esc(label)+'</summary><form>'+html+'</form><small role="status"></small>';
  box.append(details);
  const form=details.querySelector('form');
  return {form,msg:details.querySelector('small'),button:form.querySelector('button')};
 }
 function failure(err){
  if(err.status===401)return primary?confirmAgain:tr('Verifica tu contraseña.','Check your password.');
  if(err.status===429)return tr('Espera un minuto antes de reintentar.','Wait a minute before retrying.');
  if(err.status===409)return tr('Ese acceso ya está en uso. Los perfiles se mantienen separados.','That sign-in is already in use. Profiles remain separate.');
  return tr('No se pudo vincular. Inténtalo de nuevo.','Could not link. Try again.');
 }
 box.innerHTML='<h3>'+tr('Métodos de acceso','Sign-in methods')+'</h3><p>'+tr('Todos abren la misma biblioteca y Mi Órbita.','All open the same library and My Orbit.')+'</p>';
 if(primary)linked(labels[primary]+tr(' · Principal',' · Primary'));
 const username=primary?profileSession.localUsername:profileSession.name;
 if(username)linked(tr('Usuario · ','Username · ')+username);
 if(primary!=='google'&&profileSession.googleLinked)linked('Google');
 if(primary!=='github'&&profileSession.githubLinked)linked('GitHub');
 if(!username){
  const {form,msg,button}=section(tr('Añadir usuario y contraseña','Add username and password'),
   '<label>'+tr('Nuevo usuario de Sonexo','New Sonexo username')+
   '<input required name="username" autocomplete="username" pattern="[a-zA-Z0-9_\\-]{3,32}" minlength="3" maxlength="32"></label>'+
   '<label>'+tr('Contraseña · 12 caracteres como mínimo','Password · At least 12 characters')+
   '<input required type="password" name="password" autocomplete="new-password" minlength="12" maxlength="128"></label>'+
   '<label>'+tr('Repite la contraseña','Repeat password')+
   '<input required type="password" name="repeat" autocomplete="new-password" minlength="12" maxlength="128"></label>'+
   '<button class="chip" type="submit">'+tr('Añadir acceso','Add sign-in')+'</button>');
  form.onsubmit=async e=>{
   e.preventDefault();
   if(button.disabled)return;
   const {username,password,repeat}=form.elements;
   if(password.value!==repeat.value){msg.textContent=tr('Las contraseñas no coinciden.','Passwords do not match.');return}
   button.disabled=true;
   try{
    await profileSession.linkLocal(username.value,password.value);
    if(box.isConnected)accountMethods();
   }catch(err){msg.textContent=failure(err);button.disabled=false}
  };
 }
 let providers;
 try{({providers}=await profileSession.providers())}catch{return}
 if(!box.isConnected)return;
 for(const kind of ['google','github']){
  if(!providers.includes(kind)||profileSession[kind+'Linked'])continue;
  const {form,msg,button}=section(tr('Vincular cuenta de ','Link ')+labels[kind]+tr('',' account'),
   (primary?'':'<label>'+tr('Confirma tu contraseña de Sonexo','Confirm your Sonexo password')+
    '<input name="password" required type="password" autocomplete="current-password" minlength="12" maxlength="128"></label>')+
   '<button type="submit" class="chip">'+tr('Continuar','Continue')+'</button>');
  form.onsubmit=async e=>{
   e.preventDefault();
   if(button.disabled)return;
   button.disabled=true;
   const slot=document.createElement('div');
   slot.className='googleSignIn';
   form.after(slot);
   const password=form.elements.password?.value;
   form.reset();
   msg.textContent=tr('Un momento…','One moment…');
   function failed(err){
    slot.remove();form.hidden=false;button.disabled=false;
    msg.textContent=failure(err);
   }
   try{
    await profileSession.authorize(kind,{host:slot,link:true,password,onLinked:accountMethods,onError:failed});
    form.hidden=true;
    msg.textContent=tr('Elige la cuenta que quieres vincular.','Choose the account you want to link.');
   }catch(err){failed(err)}
  };
 }
}
function profilePanel(register=false,like=null){
 const user=profileSession.name;
 if(user)return libraryPanel();
 if(profileSession.preview)return profileSession.open(like);
 const heading=register?tr('Crear cuenta','Create account'):tr('Iniciar sesión','Sign in');
 const action=register?'register':'login';
 showPanel(tr('Mi perfil','My profile'),'account','<div class="libraryPanel">'+
  '<h3>'+heading+'</h3><p>'+tr('Guarda tus galaxias, playlists, favoritos y ajustes de Sonexo para abrirlos en otro dispositivo.',
   'Save your galaxies, playlists, favorites and Sonexo settings across devices.')+'</p>'+
  '<p>'+tr('Mi Órbita usa tus Me gusta y el número de veces que eliges o escuchas cada canción. Puedes borrar los recuentos desde tu perfil.',
    'My Orbit uses likes and counts how often you select search results or play songs. You can clear counts in your profile.')+'</p>'+
  (like?'<b>'+ic('heart')+' '+esc(like.title)+' · '+esc(like.artist)+'</b>':'')+
  '<a href="/privacidad" class="smallLink" target="_blank" rel="noopener">'+tr('Privacidad de Sonexo','Sonexo privacy')+'</a>'+
  '<div id="signInOptions"></div>'+
  '<form id="authForm"><label>'+tr('Usuario','Username')+
  '<input required name="username" autocomplete="username" autocapitalize="none" spellcheck="false" pattern="[a-zA-Z0-9_\\-]{3,32}" minlength="3" maxlength="32"></label>'+
  '<label>'+tr('Contraseña','Password')+'<input required type="password" name="password" autocomplete="'+(register?'new':'current')+'-password" minlength="12" maxlength="128"></label>'+
  (register?'<small>'+tr('Usa entre 3 y 32 letras sin acentos, números, guion o guion bajo. Elige una contraseña de al menos 12 caracteres y guárdala. No hay recuperación por correo.',
   'Use 3–32 letters, numbers, dashes or underscores. Keep your password of at least 12 characters safe. Email recovery is unavailable.')+'</small>':'')+
  '<button class="primary" type="submit">'+heading+'</button></form><small id="authMsg" role="status"></small>'+
  '<button class="chip" id="switchAuth">'+(register?tr('Ya tengo cuenta','I have an account'):tr('Crear cuenta','Create account'))+'</button>'+
  '<button class="smallLink" id="localLibrary">'+tr('Mis guardados en este dispositivo','Saved on this device')+'</button>'+
  (!register&&(saved.length||galaxyCards.records().length)?galaxyCards.overview():'')+'</div>',{key:profilePanel,reopen:()=>profilePanel(register,like)});
 const failure=profileSession.signIn==='unavailable'?503:profileSession.issue;
 if(failure)$('authMsg').textContent=profileFailure(failure);
 signInOptions(like);
 galaxyCards.bind(()=>profilePanel(register,like));
 $('switchAuth').onclick=()=>profilePanel(!register,like);
 $('localLibrary').onclick=()=>libraryPanel();
 $('authForm').onsubmit=e=>{
  e.preventDefault();
  const form=e.currentTarget;
  myOrbit.beforeLogin(like);
  submitProfile(action,{name:form.elements.username.value,password:form.elements.password.value},form.querySelector('button'));
 };
}
async function submitProfile(action,params,button){
 const msg=$('authMsg');
 button.disabled=true;
 msg.textContent=tr('Un momento…','One moment…');
 try{await profileSession.change(action,params)}
 catch(e){
  button.disabled=false;
  msg.textContent=profileFailure(e.status,action);
 }
}

// El historial de escuchas se alimenta de PLAYING, nunca de la navegación.
// La lista cronológica permanece en la pestaña. Mi Órbita usa contadores separados.
function rememberListen(v){
 if(!v?.t)return;
 const history=read('heard');
 const single=galaxies.encodeTrack(v);
 if(!galaxies.validTrack(single))return;
 const key=keyOf(v);
 if(history.at(-1)?.key===key)return;
 save('heard',[...history.slice(-49),{key,track:single}]);
}
function libraryPanel(){
 const user=profileSession.name;
 const lists=read('playlists');
 const heard=read('heard').filter(e=>galaxies.validTrack(e.track));
 const entries=lists.map(({title,tracks},i)=>
  '<div class="libraryRow"><button data-open-list="'+i+'">'+ic('mix')+
  '<span><b>'+esc(title)+'</b><small>'+mixCount(tracks.length)+
  '</small></span></button><button class="icon" aria-label="'+tr('Quitar ','Remove ')+esc(title)+'" data-remove-list="'+i+'">'+ic('x')+'</button></div>').join('');
 const local=user&&profileSession.preview;
 const account=local?'<div class="libraryRow"><b>'+esc(user)+'</b><small>'+tr('Solo en esta pestaña · Sin sincronización','This tab only · Sync off')+'</small></div>':user?'<div class="libraryRow"><b>'+esc(user)+'</b><small id="syncNote" role="status"></small><button class="smallLink" id="syncNow">'+tr('Sincronizar','Sync')+'</button></div><div id="googleAccount"></div>':accountEntry();
 const details=local?'<button class="chip" id="logout">'+tr('Cerrar sesión local','End local session')+'</button>':user?'<button class="chip" id="logout">'+tr('Cerrar sesión','Sign out')+'</button>'+
  '<details><summary>'+tr('Eliminar cuenta','Delete account')+'</summary>'+
  (profileSession.provider?'<form id="removeProfile"><p>'+tr('Confirma tu identidad para eliminar definitivamente la cuenta y sus datos.','Confirm your identity to permanently delete your account and data.')+'</p>':
  '<form id="removeProfile"><label>'+tr('Para borrar tus datos de forma permanente, confirma tu contraseña.','Confirm your password to permanently delete your data.')+
  '<input name="password" required type="password" autocomplete="current-password" minlength="12" maxlength="128"></label>')+
  '<button class="chip" type="submit">'+tr('Eliminar mi cuenta y mis datos','Delete my account and data')+'</button></form></details><small id="authMsg" role="status"></small>':'';
 showPanel(tr('Mi biblioteca','My library'),'bookmark','<div class="libraryPanel">'+account+
  (user?'<button class="profileEntry" id="profileMusic">'+ic('music')+'<span><b>'+tr('Servicios de música','Music services')+
   '</b><small>'+(profileSession.spotifyPlayback?.linked?tr('Spotify vinculado · ','Linked Spotify · ')+esc(profileSession.spotifyPlayback.label):
    profileSession.spotifyPlayback?tr('Vincular Spotify · Premium','Link Spotify · Premium'):tr('Gestionar reproducción','Manage playback'))+
   '</small></span>'+ic('next')+'</button>':'')+
  (user?'<button class="profileEntry orbitEntry" id="openOrbit">'+ic('myOrbit')+'<span><b>'+tr('Mi Órbita','My Orbit')+'</b><small>'+
   tr('Tus Me gusta, guardados y canciones frecuentes','Liked, saved and frequently played songs')+'</small></span>'+ic('next')+'</button>'+
   '<details><summary>'+tr('Actividad de Mi Órbita','My Orbit activity')+'</summary><p>'+
   tr('Las canciones que guardas o marcas con Me gusta entran de inmediato. Las demás aparecen al escucharlas 21 veces. Borrar los recuentos conserva tus Me gusta y guardados.',
   'Songs you save or like appear right away. Other songs appear on their 21st play. Clearing counts keeps your likes and saved songs.')+'</p>'+
   '<button class="chip" id="clearOrbit">'+tr('Borrar recuentos','Clear counts')+'</button></details>':'')+
  galaxyCards.songs()+galaxyCards.maps(false,true)+
  '<h3>'+tr('Mis playlists','My playlists')+'</h3>'+
  '<button class="chip" id="importPlaylist">'+ic('youtube')+tr('Importar playlist de YouTube','Import YouTube playlist')+'</button>'+entries+
  '<form id="makeHistory"><label>'+tr('Crear con mis últimas escuchas','Create from recently played')+
  '<input name="title" required maxlength="80" value="'+tr('Mi recorrido','My journey')+' '+(lists.length+1)+'"></label>'+
  '<label>'+tr('Canciones recientes','Recent songs')+'<select name="count">'+[5,10,20,50].map(n=>
   '<option value="'+n+'" '+(n===10?'selected':'')+'>'+tr('Últimas ','Last ')+n+'</option>').join('')+'</select></label>'+
  '<small>'+tr('Canciones disponibles','Songs available')+' · '+new Set(heard.map(e=>e.key)).size+'</small>'+
  '<button type="submit" class="primary" '+(!heard.length?'disabled':'')+'>'+ic('mix')+tr('Crear playlist','Create playlist')+'</button></form>'+
  '<button class="chip" id="goSaved">'+ic('bookmark')+tr('Canciones y álbumes guardados','Saved songs and albums')+'</button>'+details+'</div>',{reopen:libraryPanel});
 $('importPlaylist').onclick=()=>showPlaylistImport();
 if(user){
  if(profileSession.signIn==='unavailable')$('authMsg').textContent=profileFailure(503);
  if(!local)accountMethods();
  $('profileMusic').onclick=accountPanel;
  $('openOrbit').onclick=myOrbit.enter;
  $('clearOrbit').onclick=()=>{
   if(confirm(tr('¿Borrar todos los recuentos de búsquedas y reproducciones de Mi Órbita?','Clear all My Orbit search and play counts?'))){
    profileSession.record({kind:'clear'});myOrbit.refresh();libraryPanel();
   }
  };
  if(!local){
   profileSession.status();
   $('syncNow').onclick=async()=>{await profileSession.flush();profileSession.status()};
  }
  $('logout').onclick=local?profileSession.end:e=>submitProfile('logout',{},e.currentTarget);
  if(!local)$('removeProfile').onsubmit=e=>{
   e.preventDefault();
   if(profileSession.provider)return authorizeProfile(profileSession.provider,e.currentTarget.querySelector('button'),true);
   submitProfile('delete',{password:e.currentTarget.elements.password.value},e.currentTarget.querySelector('button'));
  };
 }else $('openProfile').onclick=()=>profilePanel();
 $('goSaved').onclick=()=>collection('saved');
 const showList=list=>showMix({title:list.title,collectionId:list.id,tracks:list.tracks.map(galaxies.decodeTrack)});
 $('makeHistory').onsubmit=e=>{
  e.preventDefault();
  const fields=e.currentTarget.elements;
  const recent=new Map();
  for(const {key,track} of heard){
   recent.delete(key);recent.set(key,track);
  }
  const tracks=[...recent.values()].slice(-Number(fields.count.value));
  if(!tracks.length)return;
  const list={id:crypto.randomUUID(),title:fields.title.value.trim()||tr('Mi recorrido','My journey'),tracks};
  if(save('playlists',[list,...lists]))showList(list);
  else notify(tr('No se pudo guardar la playlist.','Could not save the playlist.'));
 };
 galaxyCards.bind(libraryPanel);
 for(const el of panel.querySelectorAll('[data-open-list]'))el.onclick=()=>showList(lists[+el.dataset.openList]);
 for(const el of panel.querySelectorAll('[data-remove-list]'))el.onclick=()=>{
  save('playlists',lists.filter((_,i)=>i!==+el.dataset.removeList));libraryPanel();
 };
}

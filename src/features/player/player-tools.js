// La barra sigue la pista que suena. En reposo usa la selección del mapa.
const playerTools=(()=>{
 const player=$('player'),start=$('playerStart'),bookmark=$('playerSave');
 const explore=$('playerExplore');
 const track=()=>currentSample||(!graph?.atlas&&cur);
 start.onclick=()=>playSample(track());
 explore.onclick=()=>{
  if(!currentSample?.t)return;
  const rect=$('playerArt').getBoundingClientRect();
  myOrbit.exploreSong(currentSample,rect.width?rect:null);
 };
 function syncExplore(){
  const v=currentSample;
  const centered=$('orbit').hidden&&!graph?.atlas&&cur?.t&&v?.t&&(cur.id===v.id||keyOf(cur)===keyOf(v));
  explore.hidden=!v?.t||!!centered;
  if(explore.hidden)return;
  explore.title=tr('Explorar','Explore')+' · '+v.title;
  explore.setAttribute('aria-label',explore.title);
 }
 $('playerAlbum').onclick=()=>openRecord(track());
 const share=$('playerShare'),shareBubble=$('shareBubble');
 const picker=$('sourcePicker'),sources=$('musicServices');
 const mobile=matchMedia('(max-width:680px), (max-height:500px)');
 let nativePlayer=false;
 function syncShareMode(){
  hideShare();
  const compact=mobile.matches||nativePlayer;
  share.setAttribute('aria-controls',compact?'panel':'shareBubble');
  if(compact)share.removeAttribute('aria-expanded');
  else share.setAttribute('aria-expanded','false');
 }
 // The iOS wrapper announces itself when it reveals the web map, even on a wide iPad.
 document.addEventListener('sonexo:ios:display',()=>{
  nativePlayer=true;syncShareMode();
 },{once:true});
 function placeMenu(menu,trigger,hide){
  const rect=trigger.getBoundingClientRect();
  if(!rect.width)return hide();
  menu.firstElementChild.style.maxHeight=Math.max(44,rect.top-32)+'px';
  anchorBubble(menu,rect);
 }
 function placeShare(){placeMenu(shareBubble,share,hideShare)}
 function hideShare(focus=false){
  if(shareBubble.hidden)return;
  shareBubble.hidden=true;
  shareBubble.replaceChildren();
  share.setAttribute('aria-expanded','false');
  window.removeEventListener('resize',placeShare);
  if(focus)share.focus({preventScroll:true});
 }
 function showShare(body){
  if(!overlay.hidden)dismiss();
  shareBubble.innerHTML=body;
  shareBubble.hidden=false;
  share.setAttribute('aria-expanded','true');
  window.addEventListener('resize',placeShare);
  placeShare();
  shareBubble.querySelector('button')?.focus({preventScroll:true});
  return shareBubble;
 }
 function shareSong(v=track(),map){
  if(!v?.t)return;
  const callout=mobile.matches||nativePlayer||v.id!==track()?.id?null:{show:showShare,hide:hideShare,restore:shareSong};
  galaxies.panelView(v,null,{map,callout});
 }
 share.onclick=()=>{
  if(!shareBubble.hidden)return hideShare(true);
  shareSong();
 };
 function closeSources(focus=false){
  picker.setAttribute('aria-expanded','false');
  if(focus)picker.focus({preventScroll:true});
 }
 function sourcesOpen(){return picker.getAttribute('aria-expanded')==='true'}
 picker.onclick=()=>{
  if(sourcesOpen())return closeSources(true);
  hideBubble();close();
  picker.setAttribute('aria-expanded','true');
  const selected=sources.querySelector('[aria-current=true]')||$('playYouTube');
  selected.focus({preventScroll:true});
 };
 const more=$('playerMore'),options=$('playerOptions');
 // Keep the original controls, including their listeners and live ARIA state.
 const slots=[];
 function arrangeActions(){
  closeSources();
  hideOptions();
  syncShareMode();
  for(const [action,slot] of slots.splice(0))slot.replaceWith(action);
  const secondary=['playerAlbum','playerCast'];
  if(mobile.matches){
   secondary.unshift('playerLyrics');
   secondary.push('listenMore','storeLink');
  }
  for(const id of secondary){
   const action=$(id),slot=document.createComment(id);
   action.before(slot);
   slots.push([action,slot]);
   options.firstElementChild.append(action);
  }
 }
 function hideOptions(focus=false){
  if(options.hidden)return;
  options.hidden=true;
  more.setAttribute('aria-expanded','false');
  window.removeEventListener('resize',placeOptions);
  if(focus)more.focus({preventScroll:true});
 }
 function placeOptions(){placeMenu(options,more,hideOptions)}
 more.onclick=()=>{
  if(!options.hidden)return hideOptions(true);
  hideBubble();closeSources();close();nextSongPeek.close();
  more.setAttribute('aria-expanded','true');
  options.hidden=false;
  placeOptions();
  window.addEventListener('resize',placeOptions);
  options.querySelector('button:not([hidden]):enabled')?.focus({preventScroll:true});
 };
 // Restore focus before the action opens a panel.
 options.addEventListener('click',e=>{
  if(e.target.closest('button,a'))hideOptions(true);
 },true);
 mobile.addEventListener('change',arrangeActions);
 arrangeActions();
 // YouTube procesa el toque en captura. No cancelar el evento original.
 document.addEventListener('click',e=>{
  if(sourcesOpen()&&sources.contains(e.target))closeSources(true);
 },true);
 function syncPicker(v){
  if(player.hidden||picker.dataset.track!==v?.id){closeSources();hideOptions();hideShare()}
  if(!v)return;
  picker.dataset.track=v.id;
  const current=sources.querySelector('[aria-current=true]');
  const service=({playYouTube:'youtube',playApple:'apple',playSpotify:'spotify',playSoundCloud:'soundcloud'})[current?.id]||idleSource();
  if(picker.dataset.service!==service){
   picker.dataset.service=service;
   picker.innerHTML=ic(service==='apple'?'appleMusic':service);
  }
  picker.title=tr('Cambiar fuente','Change source')+' · '+names[service];
  picker.setAttribute('aria-label',picker.title);
  sources.setAttribute('aria-label',tr('Fuentes de audio','Audio sources'));
 }
 const bubble=$('saveBubble');
 let savingTrack;
 function placeBubble(){
  const rect=bookmark.getBoundingClientRect();
  if(!rect.width)return hideBubble();
  anchorBubble(bubble,rect);
 }
 function anchorBubble(bubble,rect){
  const center=rect.left+rect.width/2;
  const left=limit(center-bubble.offsetWidth+30,8,innerWidth-bubble.offsetWidth-8);
  bubble.style.left=left+'px';
  bubble.style.bottom=(innerHeight-rect.top+9)+'px';
  bubble.style.setProperty('--tip',(center-left)+'px');
 }
 function hideBubble(focus=false){
  if(bubble.hidden)return;
  bubble.hidden=true;savingTrack=null;
  bubble.replaceChildren();
  bookmark.setAttribute('aria-expanded','false');
  window.removeEventListener('resize',placeBubble);
  if(focus)bookmark.focus({preventScroll:true});
 }
 bookmark.onclick=()=>{
  if(!bubble.hidden)return hideBubble(true);
  const song=track();
  if(!song?.t)return;
  savingTrack=song;
  const root=galaxies.visibleRoot(song);
  const label=isSaved(song)?tr('Quitar de guardados','Remove from saved'):tr('Guardar canción','Save song');
  const galaxy=tr('Guardar galaxia','Save galaxy');
  const option=(icon,text,v)=>'<button>'+ic(icon)+'<span><b>'+text+'</b><small>'+esc(v.title+' · '+v.artist)+'</small></span></button>';
  bubble.setAttribute('aria-label',bookmark.title);
  bubble.innerHTML=option('music',label,song)+option('sparkles',galaxy,root);
  const [single,group]=bubble.children;
  single.onclick=()=>{hideBubble(true);toggleSave(song)};
  group.onclick=()=>{
   const map=galaxies.draft(root);
   if(!map)return notify(tr('No se pudo preparar este mapa.','Could not prepare this map.'));
   const action=map.existing?tr('Actualizar galaxia','Update galaxy'):galaxy;
   bubble.innerHTML='<form><label>'+tr('Nombre de la galaxia','Galaxy name')+
    '<input maxlength="80" value="'+esc(map.suggested)+'"></label><button>'+ic('sparkles')+action+'</button></form>';
   const form=bubble.firstElementChild,[input,submit]=form.elements;
   form.onsubmit=async event=>{
    event.preventDefault();
    if(submit.disabled)return;
    submit.disabled=true;
    const name=input.value.trim()||map.suggested;
    const ok=await map.store(name);
    if(ok&&form.isConnected)hideBubble(true);
    submit.disabled=false;
    notify(ok?tr('Galaxia guardada · ','Galaxy saved · ')+name:tr('No se pudo guardar.','Could not save.'));
   };
   placeBubble();input.focus({preventScroll:true});input.select();
  };
  bookmark.setAttribute('aria-expanded','true');
  bubble.hidden=false;placeBubble();
  window.addEventListener('resize',placeBubble);
  single.focus({preventScroll:true});
 };
 function syncSave(){
  const v=track();
  if(!v?.t)return;
  const saved=isSaved(v);
  bookmark.setAttribute('aria-pressed',String(saved));
  bookmark.title=saved?tr('Canción guardada · Opciones de guardado','Song saved · Save options'):tr('Guardar canción o galaxia','Save song or galaxy');
  bookmark.setAttribute('aria-label',bookmark.title);
 }

 const button=$('volumeButton'),panel=$('volumePanel'),level=$('volumeLevel');
 const value=$('volumeValue'),mute=$('muteAudio'),hint=$('volumeHint');
 let output,request,revision=0,previous,verify,changing=false,locked=false;
 function close(focus=false){
  panel.hidden=true;
  button.setAttribute('aria-expanded','false');
  if(focus)button.focus({preventScroll:true});
 }
 function render(n){
  const supported=Number.isFinite(n)&&!locked;
  level.hidden=mute.hidden=value.hidden=!supported;
  hint.hidden=supported;
  if(!supported){
   hint.textContent=tr('Usa los botones de volumen del dispositivo.','Use your device’s volume buttons.');
   button.innerHTML=ic('volume');
   return;
  }
  const percent=Math.round(limit(n,0,1)*100);
  if(percent)previous=percent;
  const icon=ic(percent?'volume':'muted');
  button.innerHTML=mute.innerHTML=icon;
  mute.title=percent?tr('Silenciar','Mute'):tr('Activar sonido','Unmute');
  mute.setAttribute('aria-label',mute.title);
  level.value=percent;
  value.textContent=percent+'%';
  level.setAttribute('aria-valuetext',value.textContent);
 }
 async function readLevel(focus=false){
  const stamp=++revision;
  let n;
  try{n=await output?.getVolume?.()}catch{}
  if(stamp!==revision)return;
  render(uniformVolume.display(output,n));
  if(focus&&!panel.hidden&&!level.hidden)level.focus({preventScroll:true});
 }
 async function adjust(n){
  const stamp=++revision;
  clearTimeout(verify);
  changing=true;
  render(n);
  // El iframe confirma el valor al recibir su siguiente mensaje. Ignorar
  // lecturas anteriores mientras se está arrastrando el control.
  try{
   const ok=await uniformVolume.adjust(output,n);
   if(stamp!==revision)return;
   if(!ok)throw Error();
   verify=setTimeout(async()=>{
    let actual;
    try{actual=await output.getVolume()}catch{}
    if(stamp!==revision)return;
    changing=false;
    actual=uniformVolume.display(output,actual);
    locked=!Number.isFinite(actual)||Math.abs(actual-n)>.025;
    render(actual);
   },450);
  }catch{
   if(stamp===revision){locked=true;changing=false;render()}
  }
 }
 function volumeChanged(n){
  if(output===streaming&&!changing&&!locked&&Number.isFinite(n))render(uniformVolume.display(output,n));
 }
 level.oninput=()=>adjust(Number(level.value)/100);
 mute.onclick=()=>adjust(Number(level.value)?0:(previous||50)/100);
 button.onclick=()=>{
  if(!panel.hidden)return close(true);
  panel.hidden=false;
  button.setAttribute('aria-expanded','true');
  if(!changing)readLevel(true);
 };
 function outside(e){
  if(!shareBubble.hidden&&!shareBubble.contains(e.target)&&!share.contains(e.target))hideShare();
  if(!options.hidden&&!options.contains(e.target)&&!more.contains(e.target))hideOptions();
  if(!$('nextSongInfo').hidden&&!$('peekNext').contains(e.target))nextSongPeek.close();
  if(sourcesOpen()&&!sources.contains(e.target)&&!picker.contains(e.target))closeSources();
  if(!bubble.hidden&&!bubble.contains(e.target)&&!bookmark.contains(e.target))hideBubble();
  if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target))close();
 }
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside,true);
 document.addEventListener('keydown',e=>{
  if(!shareBubble.hidden&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();hideShare(true);return;
  }
  if(!options.hidden&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();hideOptions(true);return;
  }
  if(!$('nextSongInfo').hidden&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();nextSongPeek.close();return;
  }
  if(sourcesOpen()&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();closeSources(true);return;
  }
  if(!bubble.hidden&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();hideBubble(true);return;
  }
  if(!panel.hidden&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();close(true);
  }
 },true);
 function sync(){
  const v=track();
  const song=!!v?.t;
  const matchesCenter=song&&!graph?.atlas&&cur?.id===v.id;
  player.classList.toggle('matchesCenter',matchesCenter);
  syncExplore();
  syncPicker(v);
  if(savingTrack&&savingTrack.id!==v?.id)hideBubble();
  $('songActions').hidden=!song;
  start.hidden=!song||!!currentSample||loadingSample;
  player.classList.toggle('withSong',song);
  if(!start.hidden){
   showPlayer(v.title,v.a);
   const credit=v.artist+' · '+names[idleSource()];
   setPlayerNote(credit,credit,v.artist,v.artist);
   start.setAttribute('aria-label',tr('Reproducir ','Play ')+v.title+' · '+v.artist);
  }
  if(song){
   $('playerAlbum').hidden=v.a.origin==='kworb';
   syncSave();
  }
  if(!shareBubble.hidden)placeShare();
  const next=currentSample&&!loadingSample&&!awaitingVideo&&!fullProblem&&!previewRetry?(streaming||loopMotion):null;
  button.disabled=!next;
  if(next!==output||request!==sampleRequest){
   close();clearTimeout(verify);changing=false;revision++;
   output=next;request=sampleRequest;locked=false;previous=null;
   if(next)readLevel();
  }else if(!panel.hidden&&!changing)readLevel();
 }
 return {sync,syncExplore,syncSave,volumeChanged};
})();

// Probar ambos lados sin medir el DOM. Si los dos están ocupados,
// quietLabel deja el nombre disponible al enfocar o tocar el planeta.
function orbitGenreLabels(candidates,covers,h,panY){
 for(const {x,y,r,slot,above,half} of candidates){
  let hidden=true,side=above;
  for(const up of [above,!above]){
   const cy=y+(up?-1:1)*(r+14);
   if(Math.abs(cy+panY)>h/2-11||
      covers.some(c=>Math.abs(c.y-cy)<c.r+11&&Math.abs(c.x-x)<(c.half||c.r)+half))continue;
   covers.push({x,y:cy,r:11,half});
   hidden=false;side=up;break;
  }
  slot.classList.toggle('quietLabel',hidden);
  slot.classList.toggle('above',side);
 }
}

const myOrbit=(()=>{
 const root=$('orbit'),home=$('saved'),heart=$('playerHeart');
 let kind,ranked=[],groups=[],links=null,yaw=0,pitch=0,zoom=1,panX=0,panY=0,frame=0,lastPlay,previousFocus;
 let time=0,cameraTime=0,shear=0,width=0,height=0,hovered=null;
 let radii=[],bonds=[],highlight=-1,highlightMoon=null,visibleSongs=0,windowTimer;
 let following=null,previewFrame=false,gestureTimer,pinching=false;
 let system=null,lastOpener,lens,drift;
 const tiltState={},pointers=new Map();
 const discover=$('orbitDiscover');
 const active=()=>!root.hidden;
 const playingTrack=()=>currentSample||(!graph?.atlas&&cur);
 let playlist=null,playlistNumber=0;
 const visiting=()=>playlist?.source==='orbit';
 const sharedTitle=()=>tr('Órbita compartida','Shared orbit');
 const title=()=>visiting()?sharedTitle():playlist?.source==='sonexo'?tr('Mezcla de Sonexo','Sonexo mix'):playlist?.source==='publicRadio'?tr('Radio de YouTube','YouTube radio'):playlist?.source==='youtubeMix'?'YouTube Mix':playlist?'YouTube':tr('Mi Órbita','My Orbit');
 const sunTitle=()=>visiting()?tr('Visita','Visiting'):playlist&&playlist.source!=='playlist'?tr('Mezcla','Mix'):playlist?'Playlist':tr('Tú','You');
 const sunLabel=()=>visiting()?sharedTitle():playlist?tr('Centrar playlist','Center playlist'):tr('Tu sol · Centrar','Your sun · Center');
 const entry=v=>v?.t&&orbitEntry(profileSession.orbit,keyOf(v),galaxies.encodeTrack(v));
 const liked=v=>!!entry(v)?.liked;
 const label=(v,on=liked(v))=>on?tr('Quitar Me gusta','Unlike'):tr('Me gusta','Like');
 const counts=(plays,searches)=>visiting()?sharedTitle():playlist?tr('De la playlist','From playlist'):plays+(plays===1?tr(' escucha',' play'):tr(' escuchas',' plays'))+
  ' · '+searches+(searches===1?tr(' búsqueda',' search'):tr(' búsquedas',' searches'));
 const button=(id,glyph,name,text='')=>'<button id="'+id+'" title="'+esc(name)+'" aria-label="'+esc(name)+'">'+ic(glyph)+text+'</button>';
 const modeLabel=path=>path?tr('Ruta de afinidad','Affinity path'):playlist?tr('En orden','In order'):tr('Por afinidad','By affinity');
 const pendingKey='sonexo.orbit.intent';
 function record(v,kind,like){
  if(!profileSession.name||!v?.t)return false;
  const track=galaxies.encodeTrack(v);
  if(!galaxies.validTrack(track))return false;
  return profileSession.record({key:keyOf(v),track,kind,liked:like});
 }
 function played(v,request,restored){
  if(!v?.t||lastPlay===request)return;
  lastPlay=request;
  if(restored)return;
  const recorded=record(v,'play');
  if(!active()){if(recorded)sync();return}
  const row=entry(v),key=row?.key||keyOf(v);
  // Una escucha de una sugerencia no altera el ranking hasta su entrada
  // en Mi Órbita. Conservar su ventana de recomendaciones mientras suena.
  if(recorded&&(row?.plays>=21||ranked.some(r=>r.key===key)))refresh();
  if(!pointers.size&&!system){
   clearTimeout(windowTimer);
   following={key,zoom,panX,panY,start:performance.now()};
   schedule();
  }
 }
 function toggle(v){
  if(!v?.t)return;
  if(!profileSession.name){
   profilePanel(false,v);return;
  }
  const on=!liked(v);
  if(!record(v,'like',on))return notify(tr('No se pudo guardar esta canción.','Could not save this song.'));
  refresh();
  notify(on?tr('Me gusta · Mi Órbita','Liked · My Orbit'):tr('Me gusta eliminado','Like removed'));
 }
 function beforeLogin(song){
  try{
   if(song?.t||active())sessionStorage.setItem(pendingKey,JSON.stringify({track:song?.t?galaxies.encodeTrack(song):null,time:Date.now(),kind:active()?kind:null}));
   else sessionStorage.removeItem(pendingKey);
  }catch{}
 }
 // El navegador guarda una sola vista al salir, sin escribir durante el giro.
 function snapshot(){
  const details=$('details');
  return {kind,zoom,panX,panY,width,height,yaw,pitch,shear,time,cameraTime,
   root:cur?.t&&!graph?.atlas&&!graph?.disc?galaxies.encodeTrack(cur):undefined,
   phase:tiltState.phase,face:tiltState.face,
   system:systemPosition(),
   centers:links?.systems&&Array.from(links.systems.keys(),i=>groups[i].key),
   list:!!details?.querySelector('.orbitList'),detail:$('orbitSingle')?.orbitItem?.key,
   scroll:details?.scrollTop};
 }
 function ready(view){
  if(profileSession.signIn==='linked'||profileSession.signIn==='conflict'){
   if(profileSession.name)libraryPanel();
   if(profileSession.signIn==='conflict')notify(tr('Esa cuenta ya pertenece a otro perfil.','That account already belongs to another profile.'));
  }
  if(profileSession.signIn==='error')notify(tr('No se pudo confirmar tu identidad. Inténtalo de nuevo.','Could not verify your identity. Try again.'));
  if(profileSession.signIn==='deleted')notify(tr('Cuenta eliminada','Account deleted'));
  try{
   const intent=JSON.parse(sessionStorage.getItem(pendingKey));
   sessionStorage.removeItem(pendingKey);
   if(profileSession.name&&intent&&Date.now()-intent.time<600000){
    if(intent.track&&galaxies.validTrack(intent.track)){
     const v=galaxies.decodeTrack(intent.track);
     if(!liked(v))toggle(v);
    }
    open(intent.kind);
    return;
   }
  }catch{}
  if(view){
   open(view.kind,view);
   if(view.list===true&&groups.length)kind==='songs'?list():groupList();
   else if(kind==='songs'&&typeof view.detail==='string'){
    const row=system?.outer?.find(row=>row.key===view.detail);
    const target=orbitPlaybackTarget(view.detail,groups,links?.arms);
    if(row)detail(row);
    else if(target)detail(target.spot?.row||groups[target.index]);
   }
   if(Number.isFinite(view.scroll)&&$('details'))$('details').scrollTop=view.scroll;
  }
 }
 const tabName=()=>kind==='albums'?tr('Álbumes','Albums'):kind==='songs'?tr('Canciones','Songs'):groupTitle(kind);
 function showTab(){
  for(const id of orbitTabs){
   $(id).setAttribute('aria-pressed',String(id===kind));
   if(groupKinds.includes(id)){
    $(id).title=groupTitle(id);$(id).setAttribute('aria-label',$(id).title);
   }
  }
  $('mobileMapLabel').textContent=tabName();
 }
 function selectTab(id){
  clearSystem();kind=id;links=null;center();
  showTab();refresh();
 }
 // El mapa y el reproductor pueden mostrar grabaciones diferentes.
 let revealed,hideTimer;
 function hideHeart(){
  clearTimeout(hideTimer);
  revealed?.classList.remove('showHeart');revealed=null;
 }
 function coverHeart(host,v,id,on){
  if(!host)return;
  let el=host.querySelector('.coverHeart');
  if(!v?.t){el?.remove();return}
  if(!el){
   el=document.createElement('button');el.className='icon heart coverHeart';el.id=id;
   el.innerHTML=ic('heart');
   el.onpointerdown=e=>e.stopPropagation();
   el.onclick=e=>{e.stopPropagation();cancelClick();toggle(el.song);hideHeart()};
   host.append(el);
  }
  el.song=v;
  playerAttr(el,'aria-pressed',String(on));
  playerAttr(el,'aria-label',label(v,on)+' · '+v.title);
 }
 document.addEventListener('click',e=>{
  const host=e.target.closest('#playerArt,.node.center .coverlink')?.closest('#playerArt,.unit');
  if(e.target.closest('.coverHeart'))return;
  if(!host||!host.querySelector('.coverHeart')||e.target.closest('.label')||!e.detail)return hideHeart();
  if(host===revealed)return hideHeart();
  hideHeart();revealed=host;host.classList.add('showHeart');
  hideTimer=setTimeout(hideHeart,4200);
  if(!host.matches('#playerArt')){cancelClick();e.stopPropagation()}
 },true);
 let loopFrom,loopTo;
 function markRoute(wires){
  // Al salir de una luna se ilumina también el lazo entre los planetas.
  let from=loopFrom,to=loopTo;
  if(to&&links?.systems)for(const [i,{near,outer}] of links.systems){
   for(const list of [near,outer])for(const row of list){
    if(row.key===loopFrom)from=groups[i].key;
    if(row.key===loopTo)to=groups[i].key;
   }
  }
  for(const link of wires?.connections||[]){
   const {i,j,wire}=link;
   const on=!!to&&((groups[i].key===from&&groups[j].key===to)||
    (groups[i].key===to&&groups[j].key===from));
   link.playing=on;
   wire?.classList.toggle('orbitPlayingLink',on);
  }
 }
 function syncPoint(node){
  if(node.orbitItem.layer&&(node.orbitItem.key===loopFrom||node.orbitItem.key===loopTo))revealCover(node);
  const selected=orbitSounding(node.orbitItem,loopFrom);
  if(selected&&node.mini)orbitMoonLabel(node);
  node.classList.toggle('sounding',selected);
  node.classList.toggle('orbitNext',orbitSounding(node.orbitItem,loopTo));
  // La selección se conserva en pausa. Solo la pista que suena emite luz.
  const track=selected&&camera.playing?currentSample:null;
  if(node.playButton)syncPlayButton(node.playButton,!!track,node.title);
  if((node.nowPlaying?.track??null)===track)return;
  if(!track){
   node.nowPlaying.remove();
   node.nowPlaying=null;
   node.removeAttribute('aria-current');
   node.setAttribute('aria-label',node.orbitLabel);
   return;
  }
  if(!node.nowPlaying){
   node.orbitLabel=node.getAttribute('aria-label');
   const tag=node.nowPlaying=document.createElement('span');
   tag.className='orbitNow';
   tag.setAttribute('aria-hidden','true');
   tag.innerHTML='<span class="orbitMeter"><i></i><i></i><i></i><i></i></span><b></b><small></small>';
   node.append(tag);
   node.setAttribute('aria-current','true');
  }
  node.nowPlaying.track=track;
  node.nowPlaying.querySelector('b').textContent=track.title;
  node.nowPlaying.querySelector('small').textContent=track.artist;
  const song=track.title+' · '+track.artist;
  node.setAttribute('aria-label',tr('Reproduciendo','Now playing')+' · '+song+(node.orbitItem.members?' · '+node.orbitItem.name:''));
 }
 function sync(){
  playerTools.syncExplore();
  // La barra y el mapa suelen compartir canción. Resolver su estado
  // una vez por sincronización, incluso con una biblioteca grande.
  const v=playingTrack(),row=entry(v),on=!!row?.liked,center=graph?.atlas?null:cur;
  coverHeart($('playerArt'),v,'artHeart',on);
  coverHeart(graph?.centerEl?.querySelector('.unit'),center,'mapHeart',center===v?on:liked(center));
  playerProp(heart,'hidden',!v?.t);
  if(v?.t){
   playerAttr(heart,'aria-pressed',String(on));
   playerLabel(heart,label(v,on)+' · '+v.title);
  }
  if(!active())return;
  showTab();
  const now=currentSample?.t&&(row?.key||keyOf(currentSample));
  if(following&&following.key!==now)following=null;
  if(following){
   if(!camera.playing)following.start=null;
   else if(following.start===null){
    // Reanudar desde el encuadre detenido, aunque la canción haya girado.
    following={key:now,zoom,panX,panY,start:performance.now()};
    schedule();
   }
  }
  const personal=loopOn&&!!personalLoop;
  const loop=$('orbitLoop');
  if(loop){
   loop.setAttribute('aria-pressed',String(personal));
   loop.title=(personal?tr('Desactivar','Disable'):tr('Activar','Enable'))+' Affinity Loop · '+title();
   loop.setAttribute('aria-label',loop.title);
  }
  const next=personal&&loopSeed?.id===currentSample?.id&&loopCandidate();
  const to=next&&(entry(next)?.key||keyOf(next));
  const changed=loopFrom!==now||loopTo!==to;
  if(changed)schedule();
  loopFrom=now;
  loopTo=to;
  const wires=$('orbitWires'),playing=camera.playing?currentSample:null;
  if(changed||wires&&wires.playingTrack!==playing){
   if(wires)wires.playingTrack=playing;
   markRoute(wires);
   for(const node of root.querySelectorAll('[data-point]'))syncPoint(node);
  }
  if(system)syncSystemPlay();
  for(const [id,mode] of [['orbitPlay','rank'],['orbitShuffle','path']]){
   const el=$(id);
   if(!el)continue;
   const on=queueId===queueName(mode);
   const icon=on&&isRunning()?'pause':mode==='rank'?'play':'affinityPath';
   el.setAttribute('aria-pressed',String(on&&isRunning()));
   const path=mode==='path';
   const name=path||playlist?modeLabel(path):tr('Reproducir por afinidad','Play by affinity');
   const action=icon==='pause'?tr('Pausar','Pause')+' · '+modeLabel(path):name;
   el.setAttribute('aria-label',action);
   el.title=action+' · '+(path?tr('Empieza al azar y sigue con canciones afines a la anterior','Start at random and follow connections between songs'):
    playlist?tr('Reproducir en orden','Play in playlist order'):tr('Empieza al azar y da prioridad a tus favoritas','Start at random and prioritize your favorites'));
   if(el.dataset.icon!==icon){el.dataset.icon=icon;el.firstElementChild.outerHTML=ic(icon)}
  }
 }
 heart.onclick=()=>toggle(playingTrack());
 const back=$('orbitReturn');
 let originView;
 function exploreSong(v,start=null){
  if(!v?.t)return;
  // Capturar la cámara antes de que go cierre la órbita. El regreso
  // muestra el mapa sin volver a abrir la ficha que inició la visita.
  if(active())originView={...snapshot(),playlist};
  const canReturn=!!originView||orbitRanking(profileSession.orbit,saved).some(row=>keyOf(row.v)===keyOf(v));
  go(v,true,start,false,null,true);
  back.innerHTML=ic('prev')+(originView?.playlist?.source==='orbit'?tr('Volver a la órbita compartida','Back to shared orbit'):tr('Volver a Mi Órbita','Back to My Orbit'));
  back.hidden=!canReturn;
  if(canReturn)back.focus({preventScroll:true});
 }
 function openHome(){
  open(!saved.some(v=>v.t)&&saved.length&&!profileSession.orbit.some(row=>row.liked||row.plays>=21)?'albums':'songs');
 }
 function ownOrbit(){
  if($('orbitFlight'))return;
  dismiss();
  orbitFlight(()=>{
   close(false);
   openHome();
  });
 }
 // Only explicit entries fly. Restores, playlists and shared visits already
 // have a destination and must never trigger a second trip.
 let preparing=false;
 async function mapFlight(leaving){
  if(preparing||$('orbitFlight'))return;
  const arrive=leaving?close:()=>open();
  if(!motion.enabled||document.hidden)return arrive();
  dismiss();closeSearch(true);query.blur();
  preparing=true;
  const initial=renderId,sky=$('orbitSky');
  try{
   await prepareFlight(450,!leaving);
   // Ignore a late download after navigation, another trip or a new search.
   if(active()!==leaving||$('orbitFlight')||$('orbitSky')!==sky||renderId!==initial||
      !overlay.hidden||!results.hidden||query.value)return;
   orbitFlight(arrive,leaving?'exit':'enter');
  }finally{preparing=false}
 }
 function enter(){
  if(active())return visiting()?ownOrbit():dismiss();
  return mapFlight(false);
 }
 function leave(){
  if(visiting())return ownOrbit();
  if(playlist)return close();
  return mapFlight(true);
 }
 home.onclick=()=>{
  if(visiting())return ownOrbit();
  if(originView?.playlist?.source==='orbit')return enter();
  return back.onclick();
 };
 back.onclick=()=>{
  if(active())return leave();
  if(back.hidden)return enter();
  open(originView?.kind||'songs',originView);
 };
 function importPlaylist(songs,source='playlist'){
  if(active())close(false);
  open('songs',null,{songs,source,id:++playlistNumber});
 }
 const queueName=mode=>'orbit:'+mode+(playlist?':yt'+playlist.id:'');
 function open(preferred,view,source=null){
  if(active())return visiting()&&preferred?.type==='click'?ownOrbit():dismiss();
  playlist=source||view?.playlist||null;
  if(visiting()&&view&&location.pathname==='/')history.replaceState(null,'','/'+playlist.id);
  originView=null;
  back.hidden=true;
  kind=orbitTabs.includes(preferred)?preferred:orbitTabs.find(id=>$(id).getAttribute('aria-pressed')==='true')||'songs';
  dismiss();closeSearch(true);query.blur();
  previousFocus=document.activeElement===back||$('orbitFlight')?home:document.activeElement;
  root.hidden=false;app.classList.add('orbitMode');
  home.setAttribute('aria-expanded','true');
  $('stage').inert=true;
  $('zoomVal').title=tr('Restablecer zoom','Reset zoom');
  center();
  if(view){
   // layout ajusta el desplazamiento si el reproductor cambió el área útil.
   ({zoom,panX,panY,width,height,yaw,pitch,shear,time,cameraTime}=view);
   if(Number.isFinite(view.phase)&&Number.isFinite(view.face)){
    tiltState.phase=view.phase;tiltState.face=view.face;
   }
  }
  refresh(view,true);idleOrbit.setPersonal(camera);
  if(loopOn){syncLoop();nextSongPeek.sync()}
  for(const el of [app,$('player'),$('transportDock'),$('youtubeDock')])observer.observe(el);
 }
 function close(restoreMap=true){
  if(!active())return;
  if(visiting()&&location.pathname==='/'+playlist.id)history.replaceState(null,'','/');
  playlist=null;
  finishGesture();
  observer.disconnect();clearTimeout(windowTimer);cancelAnimationFrame(frame);frame=0;pointers.clear();hovered=null;
  clearDrift();
  detachSun();
  root.hidden=true;root.replaceChildren();app.classList.remove('orbitMode','orbitSideControls');
  app.style.removeProperty('--orbit-floor');
  discover.hidden=true;$('out').disabled=false;syncMapZoom();playerTools.syncExplore();
  home.setAttribute('aria-expanded','false');$('stage').inert=false;
  ranked=[];groups=[];links=null;radii=[];bonds=[];highlight=-1;highlightMoon=null;syncMapTabs(graph?.disc);idleOrbit.setPersonal(null);
  clearSystem();following=loopFrom=loopTo=null;
  // Al navegar a otra vista, el destino actualiza su propio mapa.
  if(loopOn&&restoreMap)syncMapPlayer();
  explorer3d.restoreBackground();
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
 }
 function play(path){
  const id=queueName(path?'path':'rank');
  if(queueId===id&&currentSample)return toggleAudio();
  const songs=playlist&&!path?playlist.songs.slice():orbitQueue(ranked,path,lastOpener);
  if(songs.length)lastOpener=keyOf(songs[0]);
  playQueue(songs,id);
 }
 function songRoute(activate=false){
  if(!ranked.length)return;
  if(kind!=='songs'&&activate)selectTab('songs');
  if(kind!=='songs')return;
  // La misma ventana de recomendaciones sirve para el dibujo y la cola.
  if(!links)loadSystems(groups.slice(0,orbitWindowSize).map((_,i)=>i));
  return links.route??=orbitLoopRoute(groups,bonds,links.systems);
 }
 function refresh(view,opening=false){
  if(!active())return sync();
  clearDrift();
  const selected=systemPosition()||view?.system;
  clearSystem();
  const focus=root.contains(document.activeElement)?document.activeElement.id:'';
  hovered=null;
  ranked=playlist?playlist.songs.map(v=>({v,key:keyOf(v),score:3,plays:0,searches:0,liked:liked(v),imported:true})):
   orbitRanking(profileSession.orbit,saved);
  groups=orbitGroups(kind,ranked,playlist?playlist.albums||[]:saved);
  if(visiting()&&!groups.length){
   kind=ranked.length?'songs':'albums';
   groups=orbitGroups(kind,ranked,playlist.albums);
  }
  root.classList.toggle('visiting',visiting());
  links=null;
  const total=groups.length;
  radii=kind==='songs'?orbitRadii(groups):[];
  bonds=!radii.length?[]:opening&&!view&&$('orbitFlight')?null:orbitBonds(groups);
  highlight=-1;highlightMoon=null;
  const login=button('orbitLogin','account',tr('Iniciar sesión','Sign in'),tr('Iniciar sesión','Sign in'));
  const empty=kind==='songs'?tr('Guarda una canción, dale Me gusta o escúchala 21 veces para verla en tu órbita.','Save a song, like it or play it 21 times to see it in your orbit.'):
   tr('Guarda música para empezar a explorar esta vista.','Save music to start exploring this view.');
  const returnLabel=tr('Regresar a Mi Órbita','Back to My Orbit');
  const sunTime=solarLayers?.[0].getAnimations?.()[0]?.currentTime;
  root.innerHTML='<div class="orbitBar" role="group" aria-label="'+title()+'"><div class="orbitTitle"><h2>'+title()+'</h2><small>'+tabName()+' · '+total+'</small></div>'+
   (ranked.length?'<div class="orbitModes">'+button('orbitPlay','play',modeLabel(false),modeLabel(false))+
   button('orbitShuffle','affinityPath',modeLabel(true),modeLabel(true))+
   button('orbitLoop','infinity','Affinity Loop · '+title())+'</div>':'')+
   (total?button('orbitList','list',tr('Ver lista','View list')+' · '+tabName())+
    button('orbitStory','share',visiting()?tr('Compartir órbita','Share orbit'):tr('Compartir Mi Órbita','Share My Orbit')):'')+
   button('orbitClose',visiting()?'prev':'x',visiting()?returnLabel:tr('Volver al mapa','Back to map'),visiting()?'<span>'+returnLabel+'</span>':'')+'</div>'+
   '<div id="orbitSky"><div id="orbitWorld"><svg id="orbitWires" aria-hidden="true"></svg>'+
   '<button id="orbitSun" aria-label="'+sunLabel()+'"><span></span><b>'+sunTitle()+'</b></button>'+
   '<div id="orbitPlanets" data-depth="1"></div></div></div>'+
   (total?'':
    '<div class="orbitEmpty"><p>'+(profileSession.name?empty:tr('Inicia sesión para crear tu órbita con tus Me gusta y tus canciones más escuchadas.','Sign in to build your orbit from your likes and most played songs.'))+
    '</p><div>'+(profileSession.name?button('orbitSearch','search',tr('Buscar música','Find music'),tr('Buscar música','Find music')):login)+'</div></div>');
  $('orbitClose').onclick=leave;
  $('orbitSun').onclick=reset;
  paintSun($('orbitSun').firstChild,sunTime);
  if(ranked.length){
   $('orbitPlay').onclick=()=>play(false);
   $('orbitShuffle').onclick=()=>play(true);
   $('orbitLoop').onclick=()=>toggleLoop(currentSample||cur);
  }
  discover.hidden=!total;
  if(total){
   dustStreams($('orbitWorld'));
   $('orbitList').onclick=()=>kind==='songs'?list():groupList();
   $('orbitStory').setAttribute('aria-haspopup','dialog');
   $('orbitStory').onclick=()=>{
    const story=()=>storyData.orbit(kind,groups,ranked,links?.systems,bonds,currentSample);
    if(playlist&&!visiting())return storyShare.open(story());
    orbitShare.panelView(kind,ranked,visiting()?playlist.albums:saved.filter(v=>!v.t),story,playlist?.id,playlist?.card);
   };
  }else if(profileSession.name)$('orbitSearch').onclick=()=>{close();openMusicSearch()};
  else $('orbitLogin').onclick=()=>profilePanel();
  if(kind==='songs'&&total&&Array.isArray(view?.centers)){
   const indices=new Map(groups.map((g,i)=>[g.key,i]));
   const visible=view.centers.slice(0,orbitWindowSize).map(key=>indices.get(key)).filter(i=>i!==undefined);
   if(visible.length)loadSystems([...new Set(visible)]);
  }
  gestures($('orbitSky'));
  // Enfocar la barra antes de crear las lunas para no obligar al navegador
  // a medir todas las portadas durante el mismo clic de apertura.
  // During a flight the dialog owns focus. The initial ResizeObserver
  // notification measures the new map after the browser lays it out.
  if(!opening||view||!$('orbitFlight')){
   if(opening)$('orbitClose').focus({preventScroll:true});
   measure();
  }
  if(kind==='songs'&&selected&&Number.isFinite(selected.angle)){
   const index=groups.findIndex(row=>row.key===selected.key);
   if(index>=0){
    if(!links?.systems.has(index))loadSystems([index,...(links?.systems.keys()||[])].slice(0,orbitWindowSize));
    openSystem(index,selected.angle,selected.scale);
   }
  }
  sync();
  if(!opening)idleOrbit.sync();
  if(focus)$(focus)?.focus({preventScroll:true});
 }
 discover.onclick=()=>{
  if(system)return zoomSystem(system.scale<.92?1:system.minimum);
  scale(zoom<=.8?1:kind==='songs'?Math.min(.36,1.42/outerRadius()):Math.min(.6,1.48/outerRadius()));
 };
 function saveLabel(v){
  return isSaved(v)?tr('Quitar marcador','Remove bookmark'):tr('Guardar en Mi Órbita','Save to My Orbit');
 }
 function saveButton(v,i){
  if(!visiting())return '';
  const name=saveLabel(v);
  return '<button class="icon visitSave" data-visit-save="'+i+'" title="'+name+'" aria-label="'+esc(name+' · '+v.title)+'" aria-pressed="'+isSaved(v)+'">'+ic('bookmark')+'</button>';
 }
 function bindSaves(rows,reopen){
  for(const el of panel.querySelectorAll('[data-visit-save]'))el.onclick=()=>{
   const scroll=$('details').scrollTop,index=+el.dataset.visitSave;
   toggleSave(rows[index].v);
   reopen();
   $('details').scrollTop=scroll;
   panel.querySelector('[data-visit-save="'+index+'"]')?.focus({preventScroll:true});
  };
 }
 function groupList(){
  const rows=groups.map((g,i)=>'<div class="libraryRow"><button data-group="'+i+'">'+
    (kind==='artists'?picture(g.v.a,g.name):g.entity?ic(kind,g.entity.key):picture(g.v.a))+'<span><b>'+esc(g.name)+'</b><small>'+
    (kind==='albums'?esc(g.v.artist):mixCount(g.members.length))+'</small></span>'+ic('next')+'</button>'+(kind==='albums'?saveButton(g.v,i):'')+'</div>').join('');
  showPanel(title()+' · '+tabName(),'myOrbit','<div class="libraryPanel orbitList">'+rows+'</div>');
  const snapshot=groups;
  bindSaves(snapshot,groupList);
  for(const el of panel.querySelectorAll('[data-group]'))el.onclick=()=>explore(snapshot[+el.dataset.group]);
 }
 function explore(row){
  if(kind==='songs'){
   if(!row.from&&openSystem(groups.indexOf(row)))return;
   return detail(row);
  }
  const current=kind;
  dismiss();close(false);
  if(current==='albums')return go(row.v);
  enterNetwork(current,row.entity.key,0,current==='artists',row.v);
 }
 function list(){
  const rows=ranked.map(({v,plays,searches,liked,bookmark},i)=>
   '<div class="libraryRow"><button data-orbit-play="'+i+'">'+picture(v.a)+'<span><b>'+(i+1)+'. '+esc(v.title)+'</b><small>'+esc(v.artist)+'</small><small>'+
   (visiting()?saveLabel(v):(bookmark?tr('Guardada · ','Saved · '):'')+counts(plays,searches))+'</small></span>'+ic('play')+'</button>'+
   (visiting()?saveButton(v,i):'<button class="icon heart" data-orbit-like="'+i+'" aria-label="'+esc(label(v)+' · '+v.title)+'" aria-pressed="'+liked+'">'+ic('heart')+'</button>')+'</div>').join('');
  showPanel(title(),'myOrbit','<div class="libraryPanel orbitList">'+rows+'</div>');
  const snapshot=ranked;
  bindSaves(snapshot,list);
  for(const el of panel.querySelectorAll('[data-orbit-play]'))el.onclick=()=>{
   dismiss();playQueue(snapshot.map(r=>r.v),'orbit:list:'+crypto.randomUUID(),+el.dataset.orbitPlay);
  };
  for(const el of panel.querySelectorAll('[data-orbit-like]'))el.onclick=()=>{
   const scroll=$('details').scrollTop;
   toggle(snapshot[+el.dataset.orbitLike].v);
   if(!ranked.length)return dismiss();
   list();$('details').scrollTop=scroll;
  };
 }
 function detail(row){
  const {v,plays,searches}=row;
  showPanel(title(),'myOrbit','<div class="libraryPanel"><div class="galaxySong">'+picture(v.a)+
   '<span><b>'+esc(v.title)+'</b><small>'+esc(v.artist)+'</small></span></div><p>'+
   (row.from?esc(connectionLabel(row))+' · '+Math.round(100*row.score/24)+'%':counts(plays,searches))+'</p>'+
   button('orbitSingle','play',tr('Reproducir','Play'),tr('Reproducir','Play'))+
   (visiting()?button('visitBookmark','bookmark',saveLabel(v),saveLabel(v)):'')+
   button('orbitLike','heart',label(v),label(v))+button('orbitMap','map',tr('Explorar canción','Explore song'),tr('Explorar canción','Explore song'))+'</div>');
  for(const el of panel.querySelectorAll('.libraryPanel button'))el.className='chip';
  $('orbitSingle').className='primary';
  $('orbitSingle').orbitItem=row;
  $('orbitSingle').onclick=()=>{dismiss();playSample(v)};
  if(visiting())$('visitBookmark').onclick=()=>{dismiss();toggleSave(v)};
  $('orbitLike').classList.add('heart');
  $('orbitLike').setAttribute('aria-pressed',String(liked(v)));
  $('orbitLike').onclick=()=>{dismiss();toggle(v)};
  $('orbitMap').onclick=()=>exploreSong(v);
 }
 const moonPeriod=18000;
 function systemPosition(){
  if(!system)return null;
  const elapsed=system.animations[0]?.currentTime||0;
  return {key:system.key,scale:system.scale,angle:system.angle-2*Math.PI*(elapsed%moonPeriod)/moonPeriod};
 }
 function clearSystem(){
  if(!system)return;
  for(const animation of system.animations)animation.cancel();
  system=null;
 }
 function openSystem(index,angle,scale=1){
  if(!links&&index>=0&&preparingGroups===groups){
   const indices=groups.slice(0,orbitWindowSize).map((_,i)=>i);
   if(index>=orbitWindowSize)indices[indices.length-1]=index;
   loadSystems(indices);
  }
  const moons=links?.systems?.get(index)?.near;
  if(!moons?.length)return false;
  clearTimeout(windowTimer);
  clearDrift();
  following=hovered=null;
  const row=groups[index],{v}=row,sun=$('orbitSun');
  const view=document.createElement('div');
  view.id='orbitSystem';
  view.innerHTML='<svg aria-hidden="true"><path/></svg><div class="orbitEllipse"></div>'+
   '<button class="systemCover" aria-label="'+esc(v.title+' · '+v.artist)+'">'+picture(v.a)+'</button>'+
   button('systemExplore','map',tr('Explorar canción','Explore song')+' · '+v.title)+
   '<button id="systemPlay"></button>'+
   (visiting()?button('systemSave','bookmark',saveLabel(v)+' · '+v.title):'')+
   '<div class="systemInfo"><b>'+esc(v.title)+'</b><span>'+esc(v.artist)+'</span><small>'+counts(row.plays,row.searches)+'</small></div>';
  const cover=view.querySelector('.systemCover');
  cover.onclick=()=>detail(row);
  view.querySelector('#systemExplore').onclick=()=>exploreSong(v,cover.getBoundingClientRect());
  view.querySelector('#systemPlay').onclick=()=>playSample(v);
  if(visiting()){
   const save=view.querySelector('#systemSave');
   save.setAttribute('aria-pressed',String(isSaved(v)));
   save.onclick=()=>toggleSave(v);
  }
  const slots=moons.map(systemMoon);
  view.append(...slots);
  dustStreams(view);
  $('orbitPlanets').append(view);
  loadArt(view);
  system={key:row.key,index,view,slots,angle,animations:[],rings:[],scale:Number.isFinite(scale)?scale:1};
  if(motion.enabled&&angle===undefined){
   view.animate([{scale:.65,opacity:0},{scale:1,opacity:1}],{duration:360,easing:'ease-out'});
  }
  $('orbitWorld').classList.add('singleSystem');
  $('orbitWorld').style.removeProperty('translate');
  $('orbitWorld').style.transform='none';
  sun.classList.remove('innerLabel');
  sun.lastElementChild.innerHTML=ic('prev')+title();
  sun.setAttribute('aria-label',visiting()?tr('Volver a la órbita compartida','Back to shared orbit'):tr('Volver a Mi Órbita','Return to My Orbit'));
  sun.onclick=leaveSystem;
  syncSystemPlay();
  layoutSystem();
  sun.focus({preventScroll:true});
  activity();
  return true;
 }
 function syncPlayButton(play,pause,name){
  const icon=pause?'pause':'play';
  if(play.dataset.icon===icon)return;
  play.dataset.icon=icon;
  play.innerHTML=ic(icon);
  play.setAttribute('aria-label',(pause?tr('Pausar','Pause'):tr('Reproducir','Play'))+' · '+name);
  return true;
 }
 function syncSystemPlay(){
  const row=groups[system.index],pause=loopFrom===row.key&&camera.playing;
  if(syncPlayButton($('systemPlay'),pause,row.name))system.view.querySelector('.systemCover').toggleAttribute('data-playing',pause);
 }
 function systemMoon(row,i){
  const slot=moonSlot({row,local:true},i),moon=slot.moon;
  const play=moon.playButton=document.createElement('button');
  play.className='moonPlay';
  play.orbitItem=row;
  syncPlayButton(play,!!moon.nowPlaying,moon.title);
  moon.after(play);
  return slot;
 }
 function leaveSystem(){
  const {index,view}=system,sun=$('orbitSun');
  clearSystem();hovered=null;
  view.remove();
  $('orbitWorld').classList.remove('singleSystem','stacked','compact');
  $('orbitSky').classList.remove('systemScroll','shortSystem');
  $('orbitWorld').style.removeProperty('--system-height');
  sun.style.removeProperty('transform');
  sun.lastElementChild.textContent=sunTitle();
  sun.setAttribute('aria-label',sunLabel());
  sun.onclick=reset;
  measure();
  ($('orbitPlanets').mounted.get(index)||sun).focus({preventScroll:true});
  idleOrbit.sync();
 }
 function zoomSystem(next){
  if(!Number.isFinite(next))return;
  system.scale=limit(next,system.minimum,1);
  schedule();
 }
 function layoutSystem(){
  const {width:w,height:h}=$('orbitSky').getBoundingClientRect();
  if(system.width===w&&system.height===h&&system.drawn===system.scale)return;
  if(!w||!h)return;
  const resized=system.width!==w||system.height!==h;
  system.width=w;system.height=h;
  const {view,slots,animations}=system,world=$('orbitWorld'),sun=$('orbitSun');
  const shape=orbitSystemLayout(w,h);
  const {stacked,compact,rx,ry,x,y,sx,sy,path}=shape;
  // El sistema individual conserva las lunas y amplía solo las afinidades
  // directas de su canción, sin reconstruir los brazos del mapa general.
  const {index,rings}=system;
  system.outer??=orbitSongSystems(groups,[index],{previous:links.systems}).get(index).outer;
  const layers=orbitSystemLayers(system.outer.length,rx,system.scale);
  // Solo cambia la distribución de lunas al cruzar un límite de capacidad.
  // Para el resto de tamaños basta con actualizar las elipses en su fase actual.
  if(resized&&rings.some((ring,i)=>ring.end!==layers[i]?.end)){
   for(const ring of rings.splice(0))ring.remove();
   for(const animation of animations.splice(slots.length))animation.cancel();
  }
  system.minimum=layers.at(-1)?.target??.70;
  const scale=system.drawn=system.scale=limit(system.scale,system.minimum,1);
  const size=shape.size*scale;
  syncZoom(scale,scale<.92,1,system.minimum);
  // Abrir con el lazo entre dos lunas, sin reiniciar el giro al redimensionar.
  if(system.angle===undefined){
   const crossing=stacked?-2.15:Math.PI+.4,step=2*Math.PI/slots.length;
   system.angle=crossing-(Math.floor((crossing+.5)/step)+.5)*step;
  }
  world.classList.toggle('stacked',stacked);
  world.classList.toggle('compact',compact);
  $('orbitSky').classList.toggle('shortSystem',!compact&&h<390);
  $('orbitSky').classList.toggle('systemScroll',h<shape.h);
  world.style.setProperty('--system-height',shape.h+'px');
  sizeSun(sun,shape.sun);
  sun.style.transform='translate('+sx+'px,'+sy+'px)';
  view.style.transform='translate('+x+'px,'+y+'px)';
  view.style.setProperty('--planet',size+'px');
  view.style.setProperty('--rx',rx+'px');
  view.style.setProperty('--ry',ry+'px');
  // El reloj del compositor da la fase de las lunas sin medir el DOM.
  view.dustView={w,h:shape.h,planets(){
   const bodies=[{x,y,r:size/2},{x:sx,y:sy,r:shape.sun/2}];
   const start=systemPosition().angle;
   slots.forEach((slot,i)=>{
    const angle=start+i*2*Math.PI/slots.length;
    bodies.push({x:x+rx*scale*Math.cos(angle),y:y+ry*scale*Math.sin(angle),
     r:size*(slot.moon.orbitItem.best ? .25 : .225)});
   });
   return bodies;
  }};
  motion.refreshParticles?.();
  view.querySelector('path').setAttribute('d',path);
  function position(slot,i,radius,angle){
   const frames=orbitMoonFrames(rx*radius,ry*radius,angle);
   if(animations[i])animations[i].effect.setKeyframes(frames);
   else{
    const animation=slot.animate(frames,{duration:moonPeriod,iterations:Infinity});
    animation.pause();
    animation.currentTime=animations[0]?.currentTime||0;
    animations.push(animation);
   }
  }
  view.querySelector('.orbitEllipse').style.transform='scale('+scale+')';
  slots.forEach((slot,i)=>{
   slot.style.width=(size*(slot.moon.orbitItem.best ? .5:.45))+'px';
   position(slot,i,scale,system.angle+i*2*Math.PI/slots.length);
  });
  // Solo las elipses visibles consumen animaciones del compositor.
  let count=slots.length,visible=0;
  for(const {start,end,opacity,radius,level} of layers){
   if(!opacity)break;
   visible++;
   const ring=rings[level-1]??=document.createElement('div');
   if(!ring.isConnected){
    ring.end=end;
    ring.innerHTML='<div class="orbitEllipse"></div>';
    for(let j=start;j<end;j++)ring.append(systemMoon(system.outer[j],slots.length+j));
    view.append(ring);
   }
   ring.style.opacity=opacity;
   ring.firstChild.style.transform='scale('+radius/rx+')';
   for(let j=start;j<end;j++){
    const slot=ring.children[j-start+1];
    slot.style.width=Math.max(12,shape.size*.235)+'px';
    position(slot,count++,radius/rx,system.angle+level*.4+(j-start)*2*Math.PI/(end-start));
   }
  }
  for(const ring of rings.splice(visible))ring.remove();
  for(const animation of animations.splice(count))animation.cancel();
  // En horizontal, abrir con el planeta y sus controles dentro del área visible.
  if(resized&&compact&&h<shape.h)$('orbitSky').scrollTop=(shape.h-h)/2;
  idleOrbit.sync();
 }
 function measure(){
  if(!active())return;
  const rect=app.getBoundingClientRect();
  // Sin canciones, el aviso junto al sol no necesita una fila de zoom.
  const minSpace=!groups.length&&innerWidth>=480&&innerHeight<=500?90:135;
  let floor=rect.bottom,margin=Infinity;
  for(const el of [$('player'),$('transportDock'),$('youtubeDock')]){
   if(el.hidden||el.classList.contains('detached')||el.classList.contains('floating'))continue;
   const r=el.getBoundingClientRect();
   if(r.width&&r.left<rect.left+rect.width*.75&&r.bottom>=rect.bottom-90&&r.top>rect.top+minSpace){
    floor=Math.min(floor,r.top);
    margin=Math.min(margin,r.left-rect.left,rect.right-r.right);
   }
  }
  // Al restaurar una lista, el panel desplaza la barra sin cambiar el mapa.
  if(overlay.hidden)app.classList.toggle('orbitSideControls',floor<rect.bottom&&margin>=324);
  app.style.setProperty('--orbit-floor',Math.max(0,rect.bottom-floor)+'px');
  // Let the flight paint between mounting the toolbar and laying out planets.
  if($('orbitFlight')&&!$('orbitSky').scene&&!system)return schedule();
  if(frame)cancelAnimationFrame(frame);
  layout();
 }
 const observer=new ResizeObserver(measure);
 function songLinks(indices,previous){
  const systems=orbitSongSystems(groups,indices,{discover:true,previous});
  return linkArms(systems);
 }
 function linkArms(systems){
  const arms=orbitArms(systems,groups.length);
  let depth=0;
  for(const {outer} of systems.values())depth=Math.max(depth,outer.at(-1)?.layer||0);
  return {arms,systems,depth};
 }
 let preparingGroups;
 function prepareSystems(indices){
  if(preparingGroups===groups)return;
  const source=preparingGroups=groups;
  function* prepare(){
   if(!bonds)bonds=yield* orbitBondSteps(source);
   return yield* orbitSystemSteps(source,indices,{discover:true});
  }
  const steps=prepare();
  function advance(){
   if(source!==groups||links||!active()){
    if(preparingGroups===source)preparingGroups=null;
    return;
   }
   const until=performance.now()+2;
   let result;
   do{result=steps.next()}while(!result.done&&performance.now()<until);
   if(!result.done)return requestAnimationFrame(advance);
   preparingGroups=null;
   loadSystems(indices,linkArms(result.value));
   schedule();
  }
  requestAnimationFrame(advance);
 }
 function loadSystems(indices,snapshot=songLinks(indices,links?.systems)){
  // A skip or a queue request can finish before the staged flight work.
  bonds??=orbitBonds(groups);
  links=snapshot;
  const dead=()=>!active()||links!==snapshot;
  expandOrbitCatalog(groups,snapshot.systems,dead).then(changed=>{
   if(!changed||dead())return;
   if(playlist)bonds=orbitBonds(groups);
   links=songLinks(indices,snapshot.systems);
   // Si la órbita aún no tenía otra canción, incorporar las sugerencias
   // recién recibidas sin sustituir una pista que ya se anunció.
   if(personalLoop&&!loopCandidate()){
    personalLoop=songRoute();
    sync();loopMotion.sync();
   }
   schedule();
  });
 }
 function updateWindow(slots){
  // El arrastre mueve las portadas existentes. Recalcular recomendaciones
  // solo al terminar el gesto, no por cada fotograma del giro automático.
  const snapshot=links;
  clearTimeout(windowTimer);
  windowTimer=setTimeout(()=>{
   if(!active()||snapshot!==links||pointers.size||$('orbitSky').scene?.zooming)return;
   const indices=orbitWindow(slots,panX,panY,width,height,highlight);
   if(indices.some(i=>!links.systems.has(i))){
    loadSystems(indices);schedule();
   }
  },160);
 }
 function connectionLabel(row){
  return (row.best?tr('Mayor afinidad con ','Best match for '):tr('Afín a ','Similar to '))+row.from.name;
 }
 // Defer image requests during entry, without repeating the projection for
 // each batch. Discard work for a tab that was closed or a recycled marker.
 const pendingArt=[];
 function loadOrbitArt(el){
  if(!document.body.classList.contains('flightEntering'))return loadArt(el,1);
  pendingArt.push(el);
  if(pendingArt.length===1)requestAnimationFrame(flushArt);
 }
 function flushArt(){
  for(const el of pendingArt.splice(0,8))if(el.isConnected&&!el.marker)loadArt(el,1);
  if(pendingArt.length)requestAnimationFrame(flushArt);
 }
 // Mantener el botón, el nombre accesible y el foco al cambiar de escala.
 // Los planetas reducidos no necesitan una imagen ni rótulos invisibles.
 function planetCover(el,marker){
  const row=el.orbitItem;
  el.classList.toggle('orbitMarker',marker);
  el.paint=null;
  if(marker){
   el.markerX=el.markerY=null;
   if(el.marker===false){
    el.replaceChildren();
    el.style.removeProperty('opacity');
   }
  }else{
   const artist=!row.entity&&(!row.from||kind==='songs')?'<small>'+esc(row.v.artist)+'</small>':'';
   el.insertAdjacentHTML('afterbegin',(kind==='artists'?picture(row.v.a,row.name):row.entity?ic(kind,row.entity.key):picture(row.v.a))+'<span class="orbitLabel">'+esc(row.name)+artist+'</span>');
   if(kind==='artists'||!row.entity)loadOrbitArt(el);
  }
  el.marker=marker;
 }
 function pointButton(row,i,extra='',mini=false,marker=false){
  const el=document.createElement('button');
  el.dataset.point=i;
  el.title=row.name+' · '+(row.entity?tabName():row.v.artist);
  el.setAttribute('aria-label',el.title+(row.from&&kind==='songs'?' · '+connectionLabel(row):''));
  el.className=(row.entity?'orbitEntity '+kind:'orbitSong')+extra;
  el.orbitItem=row;
  el.mini=mini;
  if(mini){
   if(!row.layer){el.innerHTML=picture(row.v.a,null,true);loadOrbitArt(el)}
  }else planetCover(el,marker);
  if(row.best){
   el.classList.add('best');
   el.insertAdjacentHTML('beforeend','<span class="winner'+(row.starEligible?'':' relativeMatch')+'" aria-hidden="true">'+ic('star')+'</span>');
  }
  syncPoint(el);
  return el;
 }
 // Los discos difusos no crean imágenes ni piden miniaturas. Conservar
 // la portada una vez revelada evita recargarla en cada vuelta.
 function revealCover(el){
  if(el.hasCover)return;
  el.hasCover=true;
  el.insertAdjacentHTML('afterbegin',picture(el.orbitItem.v.a,null,true));
  loadArt(el,1);
 }
 function focusDiscovery(slot,spot,opening){
  const moon=slot.moon,blur=orbitDefocus(spot,zoom);
  // Separar los umbrales para evitar parpadeo al cruzar el plano focal.
  const soft=blur>=(moon.soft ? .44:.56);
  if(soft!==moon.soft){
   moon.soft=soft;
   moon.classList.toggle('bokeh',soft);
   if(!soft)revealCover(moon);
  }
  focusCover(moon,moon.paint??={},opening||soft||motion.limited?0:blur);
 }
 function moonSlot({row,local,layer},i){
  const slot=document.createElement('div');
  slot.className='moonSlot';
  if(!local){
   slot.dataset.layer=layer;
   if(row.satellite){
    slot.classList.add('satellite');
   }else{
    slot.classList.add('systemCenter');
    slot.guide=document.createElement('span');
    slot.guide.className='orbitEllipse';
    slot.append(slot.guide);
   }
  }
  const moon=slot.moon=pointButton(row,row.parent+'-'+i,' orbitMoon quietLabel',true);
  if(!local){
   const palette=palettes[row.v.a.i??(i+row.parent)%palettes.length];
   const [a,b]=palette.split(' ');
   moon.style.setProperty('--tint','#'+a);
   moon.style.setProperty('--rim','#'+b);
  }
  const like=document.createElement('button');
  slot.orbitItem=like.orbitItem=row;
  like.className='heart moonHeart';
  like.setAttribute('aria-label',label(row.v)+' · '+moon.title);
  slot.append(moon,like);
  return slot;
 }
 // Un juego de controles por vista, incluso al añadir o retirar lunas.
 // Mantener los botones en el orden de tabulación y medir solo al entrar.
 function placeMoonActions(slot){
  const box=slot.getBoundingClientRect(),sky=$('orbitSky').getBoundingClientRect();
  const half=Math.min(94,innerWidth*.25);
  // Abrir hacia fuera de la elipse si queda sitio entre la luna y el Sol.
  const space=slot.moon.playButton?78:40;
  let left=box.right+space>innerWidth;
  if(!left&&slot.moon.playButton&&box.left+box.width/2<system.view.getBoundingClientRect().left){
   const sun=$('orbitSun');
   left=box.left-space>Math.max(0,sun.getBoundingClientRect().right,sun.lastElementChild.getBoundingClientRect().right);
  }
  const like=slot.lastElementChild;
  if(!like.firstChild)like.innerHTML=ic('heart');
  orbitMoonLabel(slot.moon);
  if(slot.orbitItem.layer)revealCover(slot.moon);
  slot.classList.toggle('heartLeft',left);
  slot.classList.toggle('labelAbove',box.bottom+60>Math.min(innerHeight,sky.bottom));
  slot.style.setProperty('--label-shift',limit(0,half-box.x,innerWidth-half-box.right)+'px');
 }
 root.addEventListener('pointerover',e=>{
  const slot=e.target.closest('.moonSlot');
  if(slot&&!(e.relatedTarget instanceof Node&&slot.contains(e.relatedTarget)))placeMoonActions(slot);
 });
 root.addEventListener('click',e=>{
  const point=e.target.closest('button[data-point],button.moonHeart,button.moonPlay');
  if(!point)return;
  if(point.hasAttribute('data-point'))return explore(point.orbitItem);
  const {v}=point.orbitItem;
  e.stopPropagation();cancelClick();
  if(point.classList.contains('moonPlay'))return playSample(v);
  toggle(v);
  if(!e.detail&&!point.isConnected){
   const key=entry(v)?.key,index=groups.findIndex(g=>g.key===key);
   (root.querySelector('[data-point="'+index+'"]')||$('orbitDiscover'))?.focus({preventScroll:true});
  }
 });
 // Proyectar también los centros fuera de pantalla. Sus lunas y la
 // cámara de reproducción usan las mismas coordenadas en 2D y en 3D.
 function projectSystem(arm,point,size,scene){
  const {parent}=arm[0].row;
  const near=links.systems.get(parent).near.length;
  const plane=satellitePlane(parent,point.angle+yaw,pitch);
  const radius=size*(groups.length<=3?1.31:1.13);
  const turn=.8+parent*2.4-time*(.39+.04*(parent%4));
  const minMoon=(scene.compact?10:groups.length>8?11:14)*(1-(scene.small?.45:.2)*scene.unfold);
  const diameter=limit(size*.46,minMoon,52);
  const count=scene.unfold?arm.length:near;
  const inspecting=parent===highlight;
  let showGuide=false;
  for(let i=0;i<count;i++){
   const spot=arm[i];
   const {row,local,layer,index,via}=spot;
   // No proyectar lunas invisibles ni dejar coordenadas del encuadre anterior.
   if(!orbitMoonVisible(spot,scene,inspecting,loopFrom,loopTo)){
    spot.point=undefined;
    continue;
   }
   if(local){
    showGuide=true;
    spot.point=orbitMoonPoint(point,plane,radius,turn,index,near,spot.point);
    spot.width=diameter*(row.best?1.15:1)*(1+.21*spot.point.z);
   }else if(!scene.bands[layer]?.alpha)continue;
   else if(row.satellite){
    via.showGuide=true;
    spot.point=orbitMoonPoint(via.point,via.plane,via.width*1.2,via.turn,index,via.moons,spot.point);
    spot.width=Math.max(scene.compact?5:7,via.width*.45)*(1+.16*spot.point.z);
   }else{
    spot.showGuide=false;
    const movement=planetMotion(time,index+layer*7,0,Math.max(12,spot.count),cameraTime);
    const distance=(scene.inner+scene.step*(layer-1+spot.jitter))*movement.radius;
    spot.point=spiralPoint(scene.phase+spot.angle,movement.turn,distance,scene.rx,scene.ry,scene.projection,layer);
    const id=parent+index*7+layer*3;
    spot.plane=satellitePlane(id,spot.point.angle+yaw,pitch);
    spot.turn=id*2.4-time*(.34+.035*(id%5));
    const min=scene.compact?9:scene.small?12:15;
    spot.width=Math.max(min,scene.unit*zoom*(.46-.032*layer)*spot.point.gain);
   }
  }
  return {plane,radius,diameter,count,turn,showGuide};
 }
 // En WebKit cambiar el atributo hidden de cada elipse durante el
 // recorrido encarece el zoom. Cambiar solo su estilo al cruzar el umbral.
 function showMoonGuide(guide,visible){
  if(guide.shown===visible)return;
  guide.shown=visible;
  guide.style.display=visible?'':'none';
 }
 function drawSystem(el,arm,point,size,scene){
  const {parent}=arm[0].row;
  const {view,unfold,compact}=scene;
  const {plane,radius,diameter,count,turn,showGuide}=scene.tracking?.arm===arm?scene.tracking:projectSystem(arm,point,size,scene);
  let ring=el.moons;
  if(!ring){
   ring=el.moons=document.createElement('div');
   ring.className='orbitMoons';
   ring.guide=document.createElement('span');
   ring.guide.className='orbitEllipse';
   ring.append(ring.guide);
   ring.arm=arm;
   ring.slots=new Map();
   el.after(ring);
  }
  ring.plane=plane;
  ring.turn=turn;
  const z=+el.style.zIndex;
  showMoonGuide(ring.guide,showGuide);
  let labelGap=7;
  if(showGuide){
   const inset=-Math.round(radius*10)/10;
   if(inset!==ring.inset){ring.inset=inset;ring.guide.style.inset=inset+'px'}
   ring.guide.style.transform='translate('+point.x+'px,'+point.y+'px) rotate('+plane.angle+'rad) scaleY('+plane.ratio+')';
   const extent=radius*Math.hypot(plane.sin,plane.ratio*plane.cos);
   labelGap=Math.max(7,Math.round(extent+(diameter-size)/2+8));
  }
  if(labelGap!==ring.gap){ring.gap=labelGap;el.style.setProperty('--label-gap',labelGap+'px')}
  const inspecting=(unfold>0||scene.crowded||scene.zooming)&&parent===highlight;
  const fade=highlight>=0&&!inspecting?1-.46*unfold:1;
  // Al volver de Descubrir, retirar las lunas exteriores una sola vez.
  if(ring.count>count)for(const [i,slot] of ring.slots){
   if(i>=count){slot.remove();ring.slots.delete(i)}
  }
  ring.count=count;
  for(let i=0;i<count;i++){
   const spot=arm[i];
   const {row,local,layer,via}=spot;
   const band=scene.bands[layer];
   const opacity=local?1:band?.alpha||0;
   let slot=ring.slots.get(i);
   if(!opacity||!spot.point){
    if(slot){slot.remove();ring.slots.delete(i)}
    continue;
   }
   const {x,y,depth}=spot.point;
   const trace=loopTo&&(row.key===loopTo||row.key===loopFrom);
   const center=!local&&!row.satellite;
   if(center){
    spot.path=spiralLink(via?.point||point,spot.point);
    if(row.score>=12)band.strong+=spot.path;
    else band.faint+=spot.path;
    if(inspecting&&!highlightMoon)scene.focus+=spot.path;
   }
   if(trace||inspecting&&row.key===highlightMoon){
    let path=center?'':connection(via?.point||point,spot.point,null,view);
    for(let s=center?spot:via;s;s=s.via)path+=s.path;
    if(trace)scene.trace+=path;
    if(inspecting&&row.key===highlightMoon)scene.focus+=path;
   }
   if(x<view.left-36||x>view.right+36||y<view.top-36||y>view.bottom+36){
    if(slot){slot.remove();ring.slots.delete(i)}
    continue;
   }
   if(spot!==scene.target&&orbitAsDot(spot,zoom,scene.lean,inspecting,loopFrom,loopTo,scene.moonDetail===1||scene.crowded&&local,scene.zooming)&&
      (!slot||!slot.contains(scene.activeElement))){
    if(slot){slot.remove();ring.slots.delete(i)}
    scene.dots.push({x,y,row});
    scene.dotPath+='M'+x.toFixed(pathDigits-1)+' '+y.toFixed(pathDigits-1)+'h.01';
    continue;
   }
   if(!slot){
    // Dar prioridad a la pista que suena y a la mejor afinidad de cada
    // planeta. Las demás se incorporan por tandas sin bloquear los gestos.
    const priority=trace||row.key===loopFrom||spot===scene.target;
    if(!priority&&(!row.best||scene.restoring)&&scene.remaining<=0){scene.pending=true;continue}
    scene.remaining--;
    slot=moonSlot(spot,i);ring.slots.set(i,slot);
    if(scene.restoring&&motion.enabled&&!priority)slot.classList.add('reappearing');
    ring.append(slot);
   }
   visibleSongs++;
   if(!local)focusDiscovery(slot,spot,scene.opening);
   const width=row.key===loopFrom?Math.max(spot.width,compact?28:38):spot.width;
   if(slot.moon.nowPlaying){
    slot.classList.toggle('labelAbove',y+panY+width/2+62>view.h/2);
    const half=scene.labelHalf;
    slot.style.setProperty('--label-shift',Math.round(limit(0,view.left+half-x,view.right-half-x))+'px');
   }
   if(scene.labels){
    const cover={x,y,r:width/2,slot};
    scene.covers.push(cover);
    if(center&&!slot.moon.soft)scene.candidates.push({...cover,r:width*1.25});
    else if(slot.caption){slot.caption=false;slot.classList.remove('caption')}
   }
   if(!slot.diameter||Math.abs(width-slot.diameter)>.1*slot.diameter){
    slot.diameter=width;
    slot.style.width=width.toFixed(2)+'px';
   }
   // El giro de la elipse y la escala de una luna suelen cambiar mucho
   // menos que su posición. Comparar con el último dibujo, sin acumular error.
   if(center)showMoonGuide(slot.guide,spot.showGuide);
   if(center&&spot.showGuide){
    const {angle,ratio}=spot.plane;
    if(slot.angle==null||(Math.abs(angle-slot.angle)+Math.abs(ratio-slot.ratio))*width>.06){
     slot.angle=angle;slot.ratio=ratio;
     slot.guide.style.transform='rotate('+angle+'rad) scaleY('+ratio+')';
    }
   }
   const scale=width/slot.diameter;
   if(slot.x==null||Math.abs(x-slot.x)+Math.abs(y-slot.y)+Math.abs(scale-slot.scale)*slot.diameter>.08){
    slot.x=x;slot.y=y;slot.scale=scale;
    slot.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) translate(-50%,-50%) scale('+scale.toFixed(3)+')';
   }
   const light=local&&!inspecting&&!trace&&row.key!==loopFrom&&spot!==scene.target&&row!==scene.activeElement?.orbitItem?scene.moonLight:1;
   const alpha=Math.round(opacity*light*fade*(1+Math.min(0,depth)*.34)*100);
   const order=local?(row.best?72:z+(depth>=0?1:-1)):center?24+Math.round(6*depth):32;
   if(slot.alpha!==alpha){slot.alpha=alpha;slot.style.opacity=alpha/100}
   if(slot.order!==order){slot.order=order;slot.style.zIndex=order}
  }
  return labelGap;
 }
 // En Canciones bastan los lazos y las elipses locales. Las otras vistas
 // mantienen sus cuatro referencias orbitales, con una sola curva común.
 function guides(wires,projection,rx,ry,outer,samples=32){
  if(!wires.children.length){
   const lanes=radii.length?[]:[.86,1.2,1.59,outer];
   wires.style.setProperty('--line-alpha',Math.max(.32,Math.min(1,12/(radii.length||4))));
   wires.innerHTML=(lanes.length?'<defs><path id="orbitGuide" vector-effect="non-scaling-stroke"/></defs>':'')+
    lanes.map((r,i)=>'<use class="orbitTrack" href="#orbitGuide" transform="scale('+r+')" opacity="'+[.4,.35,.24,.14][i]+'"/>').join('')+
    '<g class="orbitBonds"></g><path class="sunLink"/><path class="outerLink"/>'+
    (radii.length?'<g class="branchLinks"><path/><path class="strong"/></g>'.repeat(orbitLayersCount):'')+
    '<g class="planetDots"><path/><path class="liked"/></g><path class="orbitDots"/><path class="branchFocus"/><path class="orbitPlayingLink"/>';
   const dots=wires.dots=wires.querySelector('.orbitDots');
   wires.markers=wires.querySelector('.planetDots');
   dots.onclick=wires.markers.onclick=e=>{
    // Invertir también la rotación animada y la escala del pellizco.
    const layer=e.currentTarget,matrix=layer.getScreenCTM();
    if(!matrix)return;
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse());
    const row=orbitNearestDot(layer.pointsList,x,y);
    if(row)explore(row);
   };
   wires.peers=wires.querySelector('.orbitBonds');
   wires.sun=wires.querySelector('.sunLink');
   wires.outer=wires.querySelector('.outerLink');
   wires.bands=wires.querySelectorAll('.branchLinks');
   wires.focusPath=wires.querySelector('.branchFocus');
   wires.trace=wires.querySelector('.orbitPlayingLink');
  }
  if(radii.length)return;
  // En álbumes, artistas y géneros giran las portadas aunque la cámara
  // esté quieta. La guía solo depende de la proyección y de su detalle.
  const guide=$('orbitGuide');
  const pose=projection.onDisk?[3,rx,ry,samples,pathDigits,width,height,yaw,pitch,shear]:
   [2,rx,ry,samples,pathDigits,...projection];
  if(guide.pose&&pose.every((v,i)=>v===guide.pose[i]))return;
  guide.pose=pose;
  const points=[];
  for(let i=0;i<samples;i++)points.push(orbitProject(i*2*Math.PI/samples,1,rx,ry,projection));
  const mid=(a,b)=>((a.x+b.x)/2).toFixed(pathDigits)+' '+((a.y+b.y)/2).toFixed(pathDigits);
  let path='M'+mid(points.at(-1),points[0])+' Q';
  points.forEach((p,i)=>{path+=coordinatePair(p)+' '+mid(p,points[(i+1)%points.length])+' '});
  setOrbitPath(guide,path+'Z');
 }
 let pathDigits=1;
 const coordinatePair=p=>p.x.toFixed(pathDigits)+' '+p.y.toFixed(pathDigits);
 function spiralLink(a,b,peer=false,mix=1){
  const [p,q]=orbitHandles(a,b,peer,mix);
  return 'M'+coordinatePair(a)+' C'+coordinatePair(p)+' '+coordinatePair(q)+' '+coordinatePair(b);
 }
 function setOrbitPath(path,d){
  // Las tandas de portadas y las bandas vacías mantienen el mismo trazado.
  if(path.orbitD===d)return;
  path.orbitD=d;
  path.setAttribute('d',d);
 }
 function drawBonds(wires,slots){
  const inspecting=highlight>=0;
  if(wires.focusIndex!==highlight){
   wires.focusIndex=highlight;
   wires.classList.toggle('inspecting',inspecting);
   const pairs=inspecting?orbitBonds(groups,highlight):bonds;
   wires.peers.replaceChildren();
   wires.connections=pairs.map(({i,j,score})=>({i,j,score}));
   markRoute(wires);
  }
  for(const link of wires.connections){
   const {i,j,score,playing}=link;
   if(!inspecting&&!playing&&(slots[i].distant||slots[j].distant)){
    if(link.wire){link.wire.remove();link.wire=null}
    continue;
   }
   if(!link.wire){
    const wire=link.wire=document.createElementNS('http://www.w3.org/2000/svg','path');
    wire.setAttribute('data-between',i+' '+j);
    wire.setAttribute('opacity',orbitBondOpacity(score,inspecting));
    wire.classList.toggle('orbitPlayingLink',playing);
    wires.peers.append(wire);
   }
   setOrbitPath(link.wire,spiralLink(slots[i],slots[j],true));
  }
 }
 function connection(a,b,projection,view){
  const controls=projection?.curve?projection.curve(a,b,{}).map(coordinatePair).join(' '):
   flatArc(view,a,b,false).map(n=>n.toFixed(pathDigits)).join(' ');
  return 'M'+coordinatePair(a)+' C'+controls+' '+coordinatePair(b);
 }
 // Dos trazos por capa bastan para toda la red. Al volver a la vista
 // cercana vaciarlos una sola vez, sin repintarlos en cada giro del sol.
 function drawBranches(wires,scene){
  // En colecciones grandes también hay lunas agrupadas en la vista inicial.
  // Vaciar tanto el trazo como el índice de selección al acercarse.
  if(scene.dots.length||wires.dots.pointsList?.length){
   wires.dots.pointsList=scene.dots;
   wires.dots.style.opacity=scene.zooming?1:scene.moonLight;
   setOrbitPath(wires.dots,scene.dotPath);
  }
  if(scene.markers.length||wires.markers.pointsList?.length){
   wires.markers.pointsList=scene.markers;
   setOrbitPath(wires.markers.firstElementChild,scene.markerPath);
   setOrbitPath(wires.markers.lastElementChild,scene.likedPath);
  }
  if(!scene.unfold&&!wires.expanded)return;
  wires.expanded=!!scene.unfold;
  wires.bands.forEach((g,i)=>{
   const {alpha,strong,faint}=scene.bands[i]||{alpha:0,strong:'',faint:''};
   setOrbitPath(g.firstElementChild,faint);
   setOrbitPath(g.lastElementChild,strong);
   g.style.strokeOpacity=alpha*(1-.09*i)*(highlight>=0?.48:1);
  });
  setOrbitPath(wires.focusPath,scene.focus);
  wires.focusPath.style.opacity=scene.unfold;
 }
 function clearDrift(){
  if(!drift)return;
  for(const layer of drift)layer.cancel();
  drift=null;
 }
 function moveWorld(sky,world){
  const ratio=zoom/sky.scene.zoom;
  // CSS aplica translate antes del rotate animado. El eje sigue al Sol
  // incluso después de desplazar el mapa fuera del centro de la ventana.
  world.style.translate=panX+'px '+panY+'px';
  world.style.transform=ratio===1?'none':'scale('+ratio+')';
  if(sky.scene.dustBodies){
   sky.scene.dustX=panX;sky.scene.dustY=panY;sky.scene.dustScale=ratio;
  }
  if(motion.enabled)motion.move(panX,panY);
  projectOrbitDust(sky.dust,sky.scene,panX,panY,ratio);
 }
 function layout(automatic=false,preview=false){
  frame=0;
  if(!active())return;
  if(system)return layoutSystem();
  const sky=$('orbitSky'),world=$('orbitWorld'),planets=$('orbitPlanets');
  // Las lunas se montan con 36 px de margen. Dentro de esa franja se
  // puede mover el conjunto sin recalcular los brazos ni medir el visor.
  if(preview&&sky.scene&&pinching===sky.scene.zooming&&(zoom===sky.scene.zoom?
   Math.abs(panX-sky.scene.x)<=24&&Math.abs(panY-sky.scene.y)<=24:
   app.classList.contains('orbitGesture')&&orbitPreviewFits(sky.scene,zoom,panX,panY,innerWidth,innerHeight))){
   if(sky.scene.overview||sky.scene.opening)syncZoom(zoom,zoom<=.8,maxMagnification(),minimum());
   moveWorld(sky,world);
   return;
  }
  const rect=sky.getBoundingClientRect(),{width:w,height:h}=rect,small=w<600;
  const screenWidth=innerWidth,screenHeight=innerHeight;
  const sidePanel=automatic&&app.inert&&groups.length>2*orbitWindowSize?panel.getBoundingClientRect():null;
  if(!w||!h)return;
  if(width&&height&&(w!==width||h!==height)){
   panX*=w/width;panY*=h/height;
   if(tiltState.phase!=null)pitch+=initialTilt(height)-initialTilt(h);
  }
  width=w;height=h;
  zoom=limit(zoom,minimum(),maxMagnification());
  const compact=h<270,density=limit(Math.sqrt(8/(radii.length||1)),.76,1);
  const unit=limit(Math.min(w,h)*.185,compact?40:50,142)*density;
  const songs=kind==='songs'&&groups.length>0;
  const flying=songs&&!!$('orbitFlight');
  if(songs&&!links){
   const indices=groups.slice(0,orbitWindowSize).map((_,i)=>i);
   if(flying||preparingGroups===groups)prepareSystems(indices);
   else loadSystems(indices);
  }
  const tracking=following&&following.start!==null&&camera.playing;
  const target=tracking&&orbitPlaybackTarget(following.key,groups,links?.arms);
  let blend=1;
  if(target){
   const elapsed=motion.enabled&&!motion.backgrounded?performance.now()-following.start:Infinity;
   if(!following.centered){
    ({zoom,blend}=orbitPlaybackFrame(following,target.spot,elapsed,compact,maxMagnification()));
    following.centered=blend===1;
    lens=null;
   }
  }else if(tracking)following=null;
  const far=zoom<=.8;
  const unfold=songs?orbitReveal(zoom,.91,.74):0;
  const detail=automatic?motion.orbitDetail:null;
  pathDigits=detail?.digits??1;
  // Project every change of angle. While the musical zoom opens the arms,
  // spend the frame on planets and the active route instead of satellites.
  const moonLight=songs&&lens?.moving&&camera.playing?orbitReveal(zoom/Math.max(1,lens.base),.92,.93):1;
  // Pressing a moving dot stops the clock. Keep its hit target in place
  // until release so the click still reaches the song under the pointer.
  const keepDots=pointers.size>0&&!!sky.scene?.zooming;
  const zooming=songs&&(blend<1||pinching||moonLight===0||keepDots);
  const lean=zooming||(detail?.lite??(small||motion.lightweight||motion.limited||screenWidth*screenHeight*devicePixelRatio**2>2200000));
  const opening=lean&&unfold>0&&!far;
  const space=explorer3d.enabled;
  // Keep the star field and moving wisps. The additional spiral can span
  // several screens in 3D. Bring it back at the settled camera pose.
  if(songs)orbitAtmosphere(sky,planets,zoom,motion,lean,space?world:null,zooming&&!pinching);
  if(!songs&&far&&groups.length&&!links)links=orbitDiscover(kind,groups);
  const extra=!songs&&far&&links?links.slice(0,compact?4:8):[];
  const rows=extra.length?groups.concat(extra):groups;
  const count=Math.min(8,groups.length);
  // Girar dos planetas de vertical a horizontal sin saltar de cuadrante
  // al redimensionar una ventana de iPad o mover el divisor de pantalla.
  const widePair=songs&&count<=2?orbitReveal(w/h,1.1,1.4):0;
  const vertical=-Math.PI/2+(songs&&count>2?.04:.23);
  const phase=vertical+widePair*(-.17*orbitReveal(h,240,300)-vertical);
  const spread=songs?(groups.length>8?.09:.16):0;
  const fit=groups.length>8?Math.max(.72,1.31/outerPoint(groups.length-1)):1;
  const baseRadius=small?.267:.28;
  const rx=w*(songs?baseRadius+widePair*(.258-baseRadius):small?.28:.32)*fit;
  const ry=compact?Math.min(h*.29,Math.max(4,h/2-25)):h*(songs?.294:h<400?.255:.29)*fit;
  const outer=outerRadius(),projection=space?orbitDisk(w,h,yaw,pitch,shear):flatOrbitMatrix(w,h,orbitPhase(cameraTime));
  const sun=$('orbitSun'),diameter=unit*zoom;
  sizeSun(sun,diameter);
  // Dejar espacio para el margen y la línea de texto bajo el sol.
  sun.classList.toggle('innerLabel',h<diameter+60);
  const mounted=planets.mounted??=new Map();
  const origin={x:0,y:0},wires=$('orbitWires');
  if(groups.length)guides(wires,projection,rx*zoom,ry*zoom,outer,detail?.samples);
  const lights=motion.limited?1:lean||opening||songs&&far?3:5;
  const songCount=songs?groups.length:0,moonDetail=zooming?0:orbitMoonDetail(zoom,songCount);
  // Repartir los haces entre las portadas que conservan el lazo con el sol.
  const coverLimit=songs?orbitCoverLimit(zoom,songCount,small,zooming):groups.length;
  const crowded=(!far||zooming)&&songCount>coverLimit;
  const lightCount=Math.min(coverLimit,lights);
  let sunLinks='',outerLinks='';
  const expansion=orbitReveal(zoom,.76,.39);
  const inner=2.04+limit((groups.length-8)/24,0,1)*.5;
  const edge=3.54+expansion*.55;
  const step=(edge-inner)/Math.max(1,(links?.depth||1)-1);
  const bands=unfold?Array.from({length:orbitLayersCount},(_,i)=>({
   alpha:orbitBandLight(zoom,i,unfold),
   strong:'',faint:''
  })):[];
  const labels=songs&&!zooming&&unfold===1&&w>=720&&h>=390,genres=kind==='genres';
  // Los puntos lejanos comparten dos trazos durante un gesto o mientras
  // un panel bloquea los controles. Las portadas siguen girando.
  const batch=groups.length>coverLimit&&(zooming||app.classList.contains('orbitGesture')||crowded&&automatic&&app.inert);
  planets.classList.toggle('batching',batch);
  planets.classList.toggle('crowded',crowded);
  const arriving=document.body.classList.contains('flightEntering');
  const restoring=!zooming&&(sky.scene?.zooming||sky.scene?.restoring);
  const scene={lean,opening,zooming,moonLight,moonDetail,crowded,target:target?.spot,activeElement:document.activeElement,dots:[],dotPath:'',
   restoring,remaining:flying||restoring?16:motion.lightweight?36:60,
   projection,rx:rx*zoom/fit,ry:Math.max(ry/fit,54)*zoom,phase,unfold,unit,small,compact,inner,step,bands,
   markers:[],markerPath:'',likedPath:'',
   // En Géneros, reservar también los 28 px que ocupa el nombre bajo el sol.
   labels,labelHalf:Math.min(108,screenWidth*.3),favorites:[],candidates:[],
   covers:[genres?{x:0,y:14,r:diameter/2+14,half:diameter/2}:{x:0,y:0,r:diameter/2+22}],focus:'',trace:''};
  visibleSongs=0;
  planets.classList.toggle('captions',labels);
  planets.classList.toggle('opening',opening);
  planets.classList.toggle('zooming',zooming);
  planets.classList.toggle('galactic',!!songs&&far);
  const withArtists=!far&&w>=720&&h>=410&&groups.length<=8;
  planets.classList.toggle('withArtists',withArtists);
  function sizeOf(i,point){
   const factor=songs?(groups.length<=3?.58:.49-.055*Math.min(1,i/8)):i>=groups.length?.57:.65-.15*Math.min(1,i/8);
   const baseSize=compact?21:groups.length>8?25:31;
   const minSize=songs?baseSize*(1-(small?.54:.40)*unfold):compact&&far?22:small?29:32;
   return limit(unit*factor*zoom*point.gain,minSize,136);
  }
  const slots=rows.map((row,i)=>{
   const remote=i>=groups.length;
   const angle=phase+(remote?(i-groups.length+.38)*2*Math.PI/extra.length:
    songs?orbitBearing(i,groups.length):i<count?i*2*Math.PI/count:i*2.399963);
   const ring=radii[i]??(i<count ? .85+.35*i/Math.max(1,count-1):outerPoint(i));
   const radius=remote?outer:orbitLane(ring,spread)*(1+unfold*.13);
   const depth=remote?1:Math.floor(Math.sqrt(i/8));
   const onTrack=i<radii.length;
   const movement=planetMotion(time,i,onTrack?0:depth,remote?extra.length:count,cameraTime);
   return onTrack?spiralPoint(angle,movement.turn,radius*fit,scene.rx,ry*zoom/fit,projection):
    orbitProject(angle+movement.turn,radius*movement.radius,rx*zoom,ry*zoom,projection,depth);
  });
  // Proyectar antes de recortar la ventana. Así la cámara también puede
  // alcanzar una canción que todavía no tiene una portada en el DOM.
  if(target){
   const {index,spot}=target;
   let point=slots[index];
   if(spot){
    const arm=links.arms.get(index);
    scene.tracking={arm,...projectSystem(arm,point,sizeOf(index,point),scene)};
    if(spot.local||scene.bands[spot.layer]?.alpha)point=spot.point;
   }
   panX=following.panX*(1-blend)-point.x*blend;
   panY=following.panY*(1-blend)-point.y*blend;
   if(blend<1)schedule();
  }
  const view=scene.view=orbitViewport(rect,panX,panY,screenWidth,screenHeight);
  const panelEdge=crowded&&!unfold?orbitPanelEdge(sidePanel,view.right,screenWidth,screenHeight):Infinity;
  const covered=panelEdge+Math.max(100,unit*zoom+24);
  // No interrumpir una transición a la pista activa ni el viaje de zoom
  // musical iniciado en la vista cercana.
  const overview=songs&&far&&(!tracking||following.centered)&&(!lens||lens.base<=.8);
  sky.scene={x:panX,y:panY,zoom,overview,opening,zooming,songCount,moonDetail,batch,time,yaw,pitch,shear,inner,step,depth:links?.depth,edge,phase,rx:scene.rx,ry:scene.ry,projection,view};
  const arrival=arriving?{sun:{x:-view.left,y:-view.top,r:diameter/2},points:[]}:null;
  if(arrival)sky.scene.arrival=arrival;
  // Solo las portadas visibles influyen en el campo disperso. Las ramas
  // lejanas no aumentan el coste por partícula al abrir una órbita grande.
  if(groups.length)sky.scene.dustBodies=[{x:0,y:0,r:diameter/2}];
  if(!automatic)motion.refreshParticles?.();
  moveWorld(sky,world);
  if(motion.enabled&&(!automatic||camera.playing))motion.orient(yaw,pitch,zoom);
  rows.forEach((row,i)=>{
   const remote=i>=groups.length,onTrack=i<radii.length,point=slots[i];
   const px=point.x,py=point.y;
   const arm=songs&&links?.arms.get(i);
   const priority=i===highlight||i===target?.index||row.key===loopFrom||row.key===loopTo||row===scene.activeElement?.orbitItem;
   const margin=arm?.length?Math.max(220,Math.max(scene.rx,scene.ry)*5*unfold):crowded&&!priority?Math.max(40,unit*zoom*.42+20):140;
   const outsideMargin=i!==target?.index&&(px<view.left-margin||px>view.right+margin||py<view.top-margin||py>view.bottom+margin);
   let el=mounted.get(i);
   let marker=songs&&i>=coverLimit&&!arm&&!priority;
   // Al volver a acercar, repartir también la recuperación de portadas
   // entre cuadros. Una canción seleccionada nunca espera a la tanda.
   if(!outsideMargin&&!marker&&el?.marker&&!arm&&!priority){
    if(scene.remaining>0)scene.remaining--;
    else{marker=true;scene.pending=true}
   }
   // Conservar la proyección para navegación y seguimiento. Una marca
   // lejana solo actualiza su posición, sin curvas ni efectos de portada.
   let path;
   if(marker||outsideMargin&&songCount>orbitWindowSize*4&&!priority){
    point.distant=true;
   }else{
    // En mapas pequeños, mantener incluso las curvas que cruzan la
    // ventana aunque su portada quede fuera.
    path=onTrack?spiralLink(spiralOrigin(point,scene.rx,ry*zoom/fit,projection),point):
     connection(slots[row.parent]||origin,point,projection,view);
    if(remote)outerLinks+=path;
    else sunLinks+=path;
   }
   if(outsideMargin)return;
   if(!el){
    el=pointButton(row,i,remote?' outerSong':'',false,marker);
    if(songs&&row.liked)el.classList.add('liked');
    planets.append(el);mounted.set(i,el);
   }else if(el.marker!==marker)planetCover(el,marker);
   el.visible=true;
   if(el.moons&&el.moons.arm!==arm){el.moons.remove();el.moons=null;el.style.removeProperty('--label-gap')}
   if(marker){
    if(el.light){el.light.remove();el.light=null}
    const x=Math.round(px),y=Math.round(py);
    if(batch){
     if(px>panelEdge+8)return;
     const dot='M'+x+' '+y+'h.01';
     if(row.liked)scene.likedPath+=dot;
     else scene.markerPath+=dot;
     scene.markers.push({x:px,y:py,row});
     return;
    }
    if(el.markerX!==x||el.markerY!==y){
     el.markerX=x;el.markerY=y;
     el.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%)';
    }
    return;
   }
   const beam=Math.floor(i*lightCount/coverLimit);
   if(i<coverLimit&&motion.enabled&&i===Math.ceil((beam+1)*coverLimit/lightCount)-1){
    if(!el.light){
     const light=el.light=document.createElement('i');
     light.className='signalLight goldenLight';
     light.style.animationDuration=(3.2+beam%3*.45)+'s';
     light.style.animationDelay=(-.95-beam*1.31)+'s';
     world.append(light);
    }
    if(el.light.route!==path){
     el.light.route=path;
     el.light.style.offsetPath='path("'+path+'")';
    }
   }else if(el.light){el.light.remove();el.light=null}
   const size=sizeOf(i,point);
   if(arrival&&arrival.points.length<48&&px>view.left-size/2&&px<view.right+size/2&&py>view.top-size/2&&py<view.bottom+size/2){
    arrival.points.push({x:px-view.left,y:py-view.top,r:size/2});
   }
   if(sky.scene.dustBodies?.length<25)sky.scene.dustBodies.push({x:px,y:py,r:size/2});
   if(labels||genres)scene.covers.push({x:px,y:py,r:size/2});
   // Conservar la proyección y los enlaces. Solo omitir la escritura si
   // el sistema anterior y el actual quedan enteros detrás del panel.
   if(px>covered&&el.paint?.x>covered&&!priority) return;
   const paint=el.paint??={},diameter=size.toFixed(1);
   if(paint.diameter!==diameter&&(!automatic||!paint.diameter||Math.abs(size-paint.diameter)>.24)){
    paint.diameter=diameter;el.style.setProperty('--orbit-size',diameter+'px');
   }
   const blur=opening?0:space?coverDefocus(point.depth,px,py,(unit*zoom+size)/2):(zoom<.5 ? .4:0);
   focusCover(el,paint,blur);
   // Comparar con el último dibujo, no con la proyección anterior. Así
   // incluso las portadas lentas avanzan sin acumular desfase.
   const subtle=automatic&&crowded&&!priority;
   if(!subtle||paint.x==null||Math.abs(px-paint.x)+Math.abs(py-paint.y)>(i<orbitWindowSize?.16:.45)){
    paint.x=px;paint.y=py;
    el.style.transform='translate('+px.toFixed(2)+'px,'+py.toFixed(2)+'px) translate(-50%,-50%)';
   }
   const order=Math.round(40+30*point.depth),alpha=Math.round(100+38*Math.min(0,point.depth));
   if(paint.order!==order){paint.order=order;el.style.zIndex=order}
   if(paint.alpha!==alpha){paint.alpha=alpha;el.style.opacity=alpha/100}
   const labelGap=arm?.length?drawSystem(el,arm,point,size,scene):7;
   const hideTitle=far?songs||!remote:!row.entity&&(size<(songs?28:34)||i>=8&&zoom<1.1);
   if(subtle&&hideTitle&&!el.nowPlaying&&el.classList.contains('quietLabel'))return;
   // Acercar el título al área libre cuando la portada pasa por debajo
   // de la barra o el reproductor, sin mover la portada de su trayectoria.
   const pad=el.nowPlaying?scene.labelHalf:Math.min(78,w/8)+6,y=py+panY;
   const shift=Math.round(limit(limit(0,view.left+pad-px,view.right-pad-px),-pad,pad));
   if(paint.shift!==shift){paint.shift=shift;el.style.setProperty('--label-shift',shift+'px')}
   const outside=px<view.left||px>view.right||py<view.top||py>view.bottom;
   const room=h/2-size/2-labelGap-(el.nowPlaying?50:withArtists?43:21);
   const above=Math.abs(y)>room?y>0:py<0&&(arm||compact||Math.abs(px)<rx*zoom*.75);
   if(genres&&!hideTitle&&!outside){
    // Estimar los nombres cortos sin superar el ancho máximo de .orbitLabel.
    const half=Math.min(78,screenWidth/8,row.name.length*6+2)+2;
    scene.candidates.push({x:px+shift,y:py,r:size/2,slot:el,above,half});
    return;
   }
   el.classList.toggle('quietLabel',hideTitle||outside);
   el.classList.toggle('above',above);
   if(labels&&row.liked)scene.favorites.push({x:px,y:py,r:size/2+labelGap-7,slot:el,above});
  });
  if(scene.pending){
   if(restoring)sky.scene.restoring=true;
   schedule();
  }
  if(genres)orbitGenreLabels(scene.candidates,scene.covers,h,panY);
  if(labels&&!scene.pending)orbitCaptions(scene.favorites.concat(scene.candidates),scene.covers,view,panY);
  if(!scene.pending&&songs&&links&&!flying&&!zooming&&groups.length>orbitWindowSize&&!pointers.size&&!automatic&&!target?.spot&&blend===1)updateWindow(slots);
  if(groups.length){
   setOrbitPath(wires.sun,sunLinks);
   setOrbitPath(wires.outer,outerLinks);
   drawBranches(wires,scene);
   setOrbitPath(wires.trace,scene.trace);
   if(radii.length&&bonds)drawBonds(wires,slots);
  }
  for(const [i,el] of mounted){
   if(el.visible){el.visible=false;continue}
   el.light?.remove();el.moons?.remove();el.remove();mounted.delete(i);
  }
  syncZoom(zoom,far,maxMagnification(),minimum());
  if(overview&&!drift){
   drift=orbitDrift(world);
   idleOrbit.sync();
  }else if(!overview&&drift){
   clearDrift();
   idleOrbit.sync();
  }
 }
 function syncZoom(value,far,upper,lower){
  const percentage=Math.round(value*100)+'%',action=far?tr('Volver','Return'):tr('Descubrir','Discover');
  if($('zoomVal').textContent!==percentage)$('zoomVal').textContent=percentage;
  if(discover.textContent!==action){
   discover.innerHTML=ic(far?'restore':'sparkles')+'<span>'+action+'</span>';
   discover.title=far?tr('Volver a Mi Órbita','Return to My Orbit'):tr('Descubrir afinidades','Discover similar music');
   discover.setAttribute('aria-label',discover.title);
  }
  const max=value>=upper-1e-5,min=value<=lower+1e-5;
  if($('in').disabled!==max)$('in').disabled=max;
  if($('out').disabled!==min)$('out').disabled=min;
 }
 function outerPoint(i){return 1.58+.36*Math.max(0,Math.sqrt(i)-Math.sqrt(8))}
 function outerRadius(){return outerPoint(groups.length)+.68}
 function rotating(){return explorer3d.enabled&&$('rotateMap').getAttribute('aria-pressed')==='true'}
 function schedule(preview=false){
  if(!active())return;
  // Un giro, zoom o cambio de selección en el mismo cuadro siempre gana.
  if(frame){if(!preview)previewFrame=false;return}
  previewFrame=preview;
  frame=requestAnimationFrame(()=>layout(false,previewFrame));
 }
 function minimum(){return Math.min(.33,2/Math.sqrt(groups.length||1))}
 function scale(next,x=0,y=0){
  if(!Number.isFinite(next))return;
  if(system)return zoomSystem(next);
  following=lens=null;
  next=limit(next,minimum(),maxMagnification());
  const ratio=next/zoom;
  if(ratio!==1&&app.classList.contains('orbitGesture'))pinching=true;
  panX=x+(panX-x)*ratio;panY=y+(panY-y)*ratio;
  zoom=next;schedule(app.classList.contains('orbitGesture'));
 }
 function step(direction){
  const value=system?.scale??zoom;
  scale(layerScale(0,zoomStepLevel(direction,levelFor(value),value)));
 }
 function center(restart=true){
  following=lens=null;
  if(restart)time=cameraTime=0;
  panX=panY=yaw=pitch=shear=0;tiltState.phase=null;zoom=1;
 }
 function reset(){if(system)leaveSystem();center(false);schedule()}
 // El reloj del mapa se ocupa de la rampa, el tempo y el presupuesto de
 // dibujo. Esta cámara conserva su fase sin tocar la red que quedó detrás.
 const camera={
  get moonAnimations(){return system?.animations||drift},
  get count(){return groups.length+visibleSongs},
  get playing(){return !!currentSample&&isRunning()},
  get canMove(){
   return groups.length&&!app.classList.contains('orbitGesture')&&
    !document.activeElement?.matches('#orbitPlanets button:focus-visible');
  },
  settle(){
   if(!lens?.moving)return;
   lens.moving=0;
   if(!system&&zoom<.93*Math.max(1,lens.base))schedule();
  },
  advance(seconds,playing,dt,amount,duration){
   // Acelerar solo el giro. El zoom y la inclinación conservan el reloj musical.
   time+=seconds*1.75;
   // A short gap between playback reports is not a reason to remount
   // every moon. Pausing or holding a planet still restores them at once.
   if(lens?.moving)lens.moving=playing?Math.max(0,lens.moving-dt):0;
   if(!playing)return;
   if(amount!=null&&(!following||following.centered)){
    if(lens?.track!==currentSample)lens={track:currentSample,base:zoom};
    const next=personalOrbitZoom(lens.base,zoom,dt,amount,duration,width<=680,minimum());
    if(zoom!==next)lens.moving=.35;
    zoom=next;
   }
   const before=orbitPhase(cameraTime);
   cameraTime+=seconds;
   if(!explorer3d.enabled)return;
   const [turn,,slope]=orbitWaves(orbitPhase(cameraTime),before);
   const base=initialTilt(height);
   yaw=(yaw+turn)%(2*Math.PI);
   pitch=advanceTilt(tiltState,base+pitch,seconds*.6)-base;
   shear=limit(shear+slope,-.22,.22);
  },
  draw(){if(!frame)layout(true)}
 };
 function activity(){if(active())idleOrbit.activity()}
 // Pausar la deriva decorativa solo durante la manipulación de la cámara.
 // Al terminar, ajustar los rótulos y las portadas junto a los bordes.
 function finishGesture(){
  clearTimeout(gestureTimer);
  pinching=false;
  app.classList.remove('orbitGesture');
  const scene=$('orbitSky')?.scene;
  if(scene&&(scene.batch||scene.zooming||scene.x!==panX||scene.y!==panY||scene.zoom!==zoom))schedule();
 }
 function movingCamera(){
  if(!app.classList.contains('orbitGesture'))app.classList.add('orbitGesture');
  clearTimeout(gestureTimer);
  if(!pointers.size)gestureTimer=setTimeout(finishGesture,130);
 }
 function inspect(point){
  if(system)return;
  const i=point?.orbitItem?.parent??Number(point?.dataset.point);
  const next=i>=0&&i<radii.length?i:-1;
  const moon=point?.orbitItem?.from?point.orbitItem.key:null;
  if(highlight!==next||highlightMoon!==moon){highlight=next;highlightMoon=moon;schedule()}
 }
 function holdPoint(point){
  if(hovered===point)return;
  hovered=point;
  inspect(point);
 }
 root.addEventListener('focusin',e=>{
  const slot=e.target.closest('.moonSlot');
  if(slot)placeMoonActions(slot);
  if(e.target.matches(':focus-visible'))inspect(e.target);
  if(active())idleOrbit.sync();
 });
 root.addEventListener('focusout',()=>queueMicrotask(()=>{
  if(root.contains(document.activeElement))return;
  inspect(hovered);
  // Salir del mapa hacia el reproductor no manipula la cámara.
  // Reanudar si el foco del teclado la había detenido.
  if(active())idleOrbit.sync();
 }));
 function gestures(sky){
  // Se puede desactivar el movimiento mientras está abierto el panel.
  // Recuperar los botones incluso si el reloj ya no pide otro cuadro.
  sky.restoreMarkers=()=>{if(sky.scene?.batch)schedule()};
  let moved=false,twist=0,gesture,lastScroll=-Infinity,rect;
  if(pointers.size)finishGesture();
  pointers.clear();
  // El sistema puede interrumpir un pellizco sin enviar gestureend.
  // Conservar el encuadre, pero no los dedos ni los límites del visor anterior.
  sky.cancelGesture=()=>{
   if(pointers.size)moved=true;
   for(const id of pointers.keys())if(sky.hasPointerCapture(id))sky.releasePointerCapture(id);
   pointers.clear();
   gesture=rect=null;
   twist=0;lastScroll=-Infinity;
  };
  const pair=()=>{
   const [a,b]=pointers.values(),x=b.x-a.x,y=b.y-a.y;
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(x,y),angle:Math.atan2(y,x)};
  };
  function turn(dx,dy){
   const factor=Math.PI/Math.max(300,Math.min(width,height));
   if(dy)tiltState.phase=null;
   yaw=(yaw+dx*factor)%(Math.PI*2);pitch=(pitch-dy*factor)%(Math.PI*2);schedule();
  }
  function rotateBy(angle){
   if(!explorer3d.enabled)return;
   const diff=Math.atan2(Math.sin(angle),Math.cos(angle));
   if(twist!==null){
    twist+=diff;if(Math.abs(twist)<.12)return;
    yaw+=twist-Math.sign(twist)*.12;twist=null;
   }else yaw+=diff;
   schedule();
  }
  function zoomAt(factor,x,y){
   const r=pointers.size||gesture?(rect??=sky.getBoundingClientRect()):sky.getBoundingClientRect();
   const ratio=layerScale(0,limit(levelFor(factor),-2,2));
   scale((system?.scale??zoom)*ratio,Number.isFinite(x)?x-r.left-r.width/2:0,Number.isFinite(y)?y-r.top-r.height/2:0);
  }
  sky.onwheel=e=>{
   if(system){
    if(sky.classList.contains('systemScroll')&&!e.ctrlKey&&!e.metaKey)return;
    e.preventDefault();
    if(!gesture)zoomAt(Math.exp(-limit(e.deltaY,-140,140)*.003));
    return;
   }
   e.preventDefault();activity();
   if(gesture||pointers.size>1)return;
   movingCamera();
   following=null;
   holdPoint(null);
   const x=e.deltaX,y=e.deltaY,now=performance.now(),pixels=e.deltaMode===0;
   const pinch=e.ctrlKey||e.metaKey,unit=e.deltaMode===1?16:pixels?1:sky.clientHeight;
   const notch=Math.abs(y)>=40&&(e.wheelDeltaY?e.wheelDeltaY%120===0:Number.isInteger(y));
   const scroll=x||pixels&&(!notch||now-lastScroll<150);
   if(!pinch&&explorer3d.enabled&&(e.altKey||rotating()&&scroll&&!e.shiftKey)){
    lastScroll=now;return turn(-x*unit,-y*unit);
   }
   if(!pinch&&(e.shiftKey||scroll)){
    lastScroll=now;
    if(e.shiftKey&&!x)panX-=y*unit;
    else{panX-=x*unit;panY-=y*unit}
    return schedule(true);
   }
   zoomAt(Math.exp(-limit(y*unit,-140,140)*(pinch&&pixels ? .01:.0029)),e.clientX,e.clientY);
  };
  sky.oncontextmenu=sky.ondragstart=e=>e.preventDefault();
  sky.onpointerdown=e=>{
   if(system&&e.pointerType!=='touch'){moved=false;return}
   const mode=mapDragMode(e,rotating());
   if(!mode)return;
   if(!pointers.size)moved=false;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,spin:mode==='rotate'});
   // Un arrastre sobre el fondo puede cruzar un control desde el primer
   // píxel. Las portadas y el sol conservan su clic hasta detectar arrastre.
   if(e.target===sky)sky.setPointerCapture(e.pointerId);
   if(e.pointerType!=='mouse')inspect(pointers.size===1?e.target.closest('[data-point]'):null);
   if(gesture)gesture.pointer=true;
   if(pointers.size>1){
    moved=true;twist=0;
    for(const id of pointers.keys())sky.setPointerCapture(id);
    movingCamera();
   }
  };
  sky.onpointermove=e=>{
   const p=pointers.get(e.pointerId);
   if(!p){
    if(!system&&e.pointerType!=='touch')holdPoint(e.target.closest('.moonSlot,[data-point]'));
    return;
   }
   if(system&&pointers.size<2)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;
   if(!moved&&Math.hypot(dx,dy)<6)return;
   movingCamera();
   following=null;
   if(!moved){
    sky.setPointerCapture(e.pointerId);
    hovered=null;inspect(null);cancelClick();
    if(sky.contains(document.activeElement))document.activeElement.blur();
   }
   moved=true;
   const before=pointers.size===2&&pair();
   p.x=e.clientX;p.y=e.clientY;
   if(before){
    const after=pair();
    if(!system){
     panX+=after.x-before.x;panY+=after.y-before.y;
     if(before.d>24&&after.d>24)rotateBy(after.angle-before.angle);
    }
    if(before.d>8&&after.d>8)zoomAt(after.d/before.d,after.x,after.y);
    else schedule();
   }else if(p.spin)turn(dx,dy);
   else{panX+=dx;panY+=dy;schedule(true)}
  };
  function release(e){
   if(!pointers.delete(e.pointerId))return;
   if(e.pointerType!=='mouse')inspect(null);
   if(!pointers.size){
    rect=null;if(gesture?.pointer)gesture=null;
    finishGesture();
    if(!system&&groups.length>orbitWindowSize)schedule();
   }
  }
  sky.onpointerup=sky.onpointercancel=release;
  sky.onpointerleave=e=>{holdPoint(null);if(!sky.hasPointerCapture(e.pointerId))release(e)};
  sky.onlostpointercapture=e=>{if(e.target===sky)release(e)};
  // Safari puede enviar el pellizco y el giro como un solo GestureEvent.
  for(const type of ['gesturestart','gesturechange','gestureend'])sky.addEventListener(type,e=>{
   if(type!=='gesturestart'&&!gesture)return;
   e.preventDefault();activity();
   if(type==='gesturestart'){following=null;twist=0;moved=true;gesture={scale:1,angle:0,pointer:!!pointers.size}}
   if(type==='gestureend'){gesture=rect=null;finishGesture();return}
   if(gesture.pointer||pointers.size)return;
   movingCamera();
   const angle=e.rotation||0;
   if(!system)rotateBy((angle-gesture.angle)*Math.PI/180);
   if(e.scale>0)zoomAt(e.scale/gesture.scale,e.clientX,e.clientY);
   gesture.angle=angle;gesture.scale=e.scale||1;
  },{passive:false});
  sky.addEventListener('click',e=>{if(moved&&e.detail){e.stopPropagation();e.preventDefault()}},true);
 }
 function releaseAll(){
  if(!active())return;
  $('orbitSky').cancelGesture();
  hovered=null;inspect(null);finishGesture();idleOrbit.sync();
 }
 window.addEventListener('blur',releaseAll);
 document.addEventListener('click',e=>{
  if(!active())return;
  const control=e.target.closest('#fit,#zoomVal,#in,#out');
  if(control){
   e.preventDefault();e.stopPropagation();
   if(control.id==='in'||control.id==='out')step(control.id==='in'?1:-1);
   else reset();
   return;
  }
  const tab=e.target.closest('header .segmented button');
  if(tab&&orbitTabs.includes(tab.id)){
   e.preventDefault();e.stopPropagation();selectTab(tab.id);return;
  }
  if(e.target.closest('#home,#prev,#next,#lucky,#shuffleAffinity,#restoreAffinity'))return close();
  if(idleOrbit.isBody(e))activity();
 },true);
 for(const id of ['explore3d','rotateMap'])$(id).addEventListener('click',()=>{
  if(active())schedule();
 });
 document.addEventListener('keydown',e=>{
  if(!active()||!overlay.hidden||!results.hidden||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape')system?leaveSystem():leave();
  else if(e.key==='0')reset();
  else if(e.key==='+'||e.key==='=')step(1);
  else if(e.key==='-')step(-1);
  else if(!system&&e.key.startsWith('Arrow')&&(root.contains(e.target)||e.target===document.body)){
   following=null;
   const step=e.shiftKey?90:36;
   if(e.key==='ArrowLeft')panX-=step;
   if(e.key==='ArrowRight')panX+=step;
   if(e.key==='ArrowUp')panY-=step;
   if(e.key==='ArrowDown')panY+=step;
   activity();
   schedule();
  }
  else return;
  e.preventDefault();e.stopImmediatePropagation();
 });
 return {open,enter,openHome,close,importPlaylist,get imported(){return !!playlist},get visiting(){return visiting()},exploreSong,showTab,played,record,liked,toggle,refresh,sync,ready,snapshot,beforeLogin,songRoute,releaseAll,translate:()=>{links=null;refresh()},get active(){return active()}};
})();

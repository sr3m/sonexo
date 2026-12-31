// Cada salto parte de la pista que sí se pudo escuchar, nunca de una omitida.
let loopOn=false,loopSeed=null,consecutiveMisses=0;
// El historial de navegación conserva 80 entradas. La sesión conserva todas
// las identidades musicales, incluidas las que salen de esa ventana.
const loopUnavailable=new Set(),loopVisited=new Set();
// Guardar solo claves para ampliar las 50 escuchas de la biblioteca.
function recentRecordings(){
 const keys=read('heardKeys'),history=read('heard');
 return new Set([...(Array.isArray(keys)?keys:[]),
  ...(Array.isArray(history)?history.map(row=>row?.key):[])]
  .filter(key=>typeof key==='string'&&key));
}
function rememberRecording(v){
 if(!v?.t)return;
 if(!loopOn)rememberArtist(primaryArtistKey(v));
 const keys=recentRecordings(),key=keyOf(v);
 keys.delete(key);keys.add(key);
 save('heardKeys',[...keys].slice(-500));
}
// Una elección manual tiene prioridad sobre el plan del mapa. No pertenece
// al historial ni cuenta como escuchada hasta que se solicita el salto.
let loopPlan=null,queuedNext=null,personalLoop=null;
function resetLoop(){
 loopOn=false;loopSeed=null;consecutiveMisses=0;loopPlan=queuedNext=personalLoop=null;
 loopVisited.clear();loopUnavailable.clear();
}
function confirmLoopPlayback(v){
 if(!loopOn||!v?.t)return;
 rememberArtist(primaryArtistKey(v));
 if(affinityOtherArtist)loopPlan=null;
 if(personalLoop&&myOrbit.active)personalLoop=myOrbit.songRoute()||personalLoop;
 loopSeed=v;consecutiveMisses=0;loopVisited.add(keyOf(v));
}
function loopDirect(seed){
 if(!graph||cur?.id!==seed.id)return [];
 const rows=graph.bands?.[0]?.map(i=>graph.records[i])??graph.records;
 return rows.filter(p=>!p.depth&&p.parent===-1);
}
function loopSkipReason(seed,row,heard){
 const v=row.v;
 if(row.origin)return tr('El bucle evita volver al origen.','The loop skips the previous song.');
 if(loopUnavailable.has(keyOf(v)))return tr('El bucle omite las canciones que no estuvieron disponibles.','The loop skips unavailable songs.');
 if(heard.has(keyOf(v)))return tr('El bucle evita repetir canciones ya escuchadas.','The loop skips songs already played.');
 if(affinityOtherArtist&&!mapArtistFilter(seed)(v))return tr('El filtro «Otro artista» excluye a este artista.','Different artist excludes this artist.');
 return tr('Esta canción queda fuera de la selección automática.','This song is excluded from automatic playback.');
}
function loopCandidate(){
 if(!loopOn||!loopSeed)return;
 if(consecutiveMisses>=10)return;
 if(queuedNext)return queuedNext;
 const seed=loopSeed,seen=loopVisited.size,missing=loopUnavailable.size,source=personalLoop||graph;
 // Una consulta del lector puede terminar antes de que se redibuje el mapa.
 // Mantener el plan anunciado hasta que se publique la nueva clasificación.
 const revision=source?.root?.id===seed.id?source.lyricsRevision:
  typeof lyricRevision==='function'?lyricRevision():0;
 // La indicación de siguiente, la animación y el reproductor comparten el destino.
 // Al cambiar de mapa o al omitir un fallo hay que volver a elegir.
 if(loopPlan&&loopPlan.seed===seed&&loopPlan.source===source&&loopPlan.position===position&&
    loopPlan.revision===revision&&loopPlan.seen===seen&&loopPlan.missing===missing&&(loopPlan.next||loopPlan.albumCount===albums.length))
  return loopPlan.next;
 const next=personalLoop?personalLoop.next(seed,loopVisited,loopUnavailable):
  nextInLoop(seed,loopVisited,loopUnavailable,loopDirect(seed));
 loopPlan={seed,source,position,seen,missing,revision,albumCount:albums.length,next};
 return next;
}

function startLoop(v,center=false,route=null){
 resetLoop();loopOn=true;loopSeed=v;personalLoop=route;
 // Una guardada puede ser favorita precisamente porque ya se escuchó.
 for(const key of recentRecordings())if(!route?.centers.has(key))loopVisited.add(key);
 loopVisited.add(keyOf(v));
 queue=[v];position=0;queueId=route?'orbit:loop':'loop';
 if(route)return;
 if(center&&cur.id!==v.id)go(v);
 for(const row of loopDirect(v))if(row.origin)loopVisited.add(keyOf(row.v));
}
function canQueueNext(v){
 return !!(v?.t&&currentSample?.t&&v.id!==currentSample.id&&(loopOn||queue.length===1));
}
function toggleQueuedNext(v){
 if(!canQueueNext(v))return;
 // Al escuchar una pista suelta podemos iniciar el recorrido sin reiniciar
 // el medio, cambiar el centro del mapa ni reanudar una pausa.
 if(!loopOn){startLoop(currentSample);credit(currentSample)}
 queuedNext=queuedNext?.id===v.id?null:v;
 syncLoopChoice();
 $('toast').hidden=true;
 $('live').textContent=queuedNext?tr('Siguiente en cola · ','Up next · ')+v.title+' · '+v.artist:
  tr('Affinity Loop vuelve a elegir la siguiente canción.','Affinity Loop will choose the next song again.');
}
function refreshLoopAffinity(){
 if(!loopOn){
  if(typeof pipNext!=='undefined'){pipNext=undefined;syncPlayer()}
  return;
 }
 loopPlan=null;
 if(personalLoop&&myOrbit.active)personalLoop=myOrbit.songRoute()||personalLoop;
 syncLoopChoice();
}
function syncLoopChoice(){
 const next=loopCandidate();
 if(previewPlan&&previewPlan.id!==next?.id)cancelPreviewPlan();
 if(preparedVideo&&preparedVideo!==next?.id)cancelVideoPlan();
 syncPlayer();
 if(streaming)planNextVideo(playbackFraction,loopMotion.duration);
}
// El tamaño del visor también puede cambiar las conexiones disponibles.
// Al publicar un mapa, descartar cualquier precarga que ya no corresponda.
function syncMapPlayer(){
 // Explorar la canción en curso transfiere el recorrido a sus conexiones.
 // Un redibujo detrás de Mi Órbita no debe cambiar su destino. Conservar
 // la cola manual, las reservas y el historial sin volver a iniciar el audio.
 if(personalLoop&&!myOrbit.active&&cur.t&&!graph.atlas&&!graph.disc&&
    (cur.id===currentSample?.id||cur.id===loopSeed?.id)){
  personalLoop=loopPlan=null;
  queueId='loop';
 }
 if(loopOn&&!personalLoop&&loopSeed?.id===cur.id&&currentSample?.id===cur.id)syncLoopChoice();
 else syncPlayer();
}
function playerLoopActive(){
 return loopOn&&(typeof myOrbit==='undefined'||!myOrbit.active||!!personalLoop);
}
function syncLoop(){
 for(const b of document.querySelectorAll('.loopButton')){
  const on=b.id==='playerLoop'?playerLoopActive():loopOn&&!personalLoop&&cur.id===currentSample?.id;
  playerAttr(b,'aria-pressed',String(on));
  const title=(on?tr('Desactivar','Disable'):tr('Activar','Enable'))+' Affinity Loop';
  if(b.id==='playerLoop')playerLabel(b,title);
  else playerProp(b,'title',title);
 }
 const next=$('nextAudio');
 playerProp(next,'hidden',queue.length<2&&!loopOn);
 playerProp(next,'disabled',!loopOn&&position>=queue.length-1);
 const pending=$('queuedNext');
 playerProp(pending,'hidden',!queuedNext);
 if(queuedNext){
  const song=queuedNext.title+' · '+queuedNext.artist;
  playerProp($('queuedTitle'),'textContent',tr('Siguiente · ','Next · ')+song);
  playerLabel(pending,tr('Quitar de la cola · ','Remove from queue · ')+song);
 }
}
function toggleLoop(v){
 const inOrbit=typeof myOrbit!=='undefined'&&myOrbit.active;
 if(loopOn&&v?.t&&currentSample?.id===v.id&&(!inOrbit||personalLoop)){
  resetLoop();queue=[v];queueId=v.id;position=0;
  credit(v);syncPlayer();
  notify(tr('Affinity Loop desactivado','Affinity Loop is off'));return;
 }
 const route=inOrbit?myOrbit.songRoute(true):null;
 if(inOrbit){
  v=route?.start(currentSample);
  if(!v)return notify(tr('Guarda una canción o dale Me gusta para iniciar el recorrido.',
   'Save or like a song to start your orbit loop.'));
 }
 if(!v?.t)return;
 const keep=currentSample?.id===v.id;
 if(!keep)stopSample();
 else if(route){cancelPreviewPlan();cancelVideoPlan()}
 startLoop(v,true,route);
 if(!keep)playAt(0);
 else{
  credit(v);syncLoopChoice();
  if(!isRunning())toggleAudio();
 }
 const best=!route&&graph?.guided&&graph.records[graph.leaders[0]];
 const next=best&&loopCandidate();
 if(next&&next.id!==best.v.id){
  notify(loopSkipReason(v,best,loopVisited)+tr(' Siguiente · ',' Up next · ')+next.title,4500);
  return;
 }
 // La ruta puede cambiar de vista antes de que desaparezca el aviso.
 notify(tr('Affinity Loop activado','Affinity Loop is on'));
}
function advanceAudio(manual=false){
 if(!loopOn){playAt(position+1);return}
 const next=loopCandidate();
 // Tras usar Anterior, tanto el contorno de Mi Órbita como la línea
 // del mapa tienen prioridad sobre el historial de la cola.
 const guided=personalLoop?next:graph?.guided&&(graph.loopIndex>=0||graph.loopPin);
 if(manual&&!guided&&!queuedNext&&position<queue.length-1){playAt(position+1);return}
 if(!next){
  const message=affinityOtherArtist&&consecutiveMisses<10?
   tr('No quedan canciones afines de otro artista fuera de los 10 últimos. Puedes cambiar el filtro en Ajustar afinidad.',
    'No matches remain outside the last 10 artists. You can change the filter in Adjust affinity.'):
   personalLoop?tr('Terminó el recorrido de Mi Órbita.','My Orbit playback has finished.'):
   tr('No quedan canciones nuevas disponibles en esta rama.','No more new songs on this branch.');
  stopSample();notify(message);return;
 }
 queuedNext=null;
 queue.length=position+1;
 // Reservar al programar también evita repetir una pista saltada durante la carga.
 loopVisited.add(keyOf(next));
 queue.push(next);
 if(queue.length>80){queue.shift();position--}
 playAt(position+1);
}

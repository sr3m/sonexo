const discoveredArtists=new Set();
let discoveryTimer,discoveryQueue=Promise.resolve(),discoveryAfter=0;
// Volver a puntuar al terminar el gesto, con el historial y los filtros
// actuales. Agrupar respuestas que llegaron mientras el mapa estaba ocupado.
let expansionTimer;
const discoveryHidden=()=>document.hidden||(typeof motion!=='undefined'&&motion.backgrounded);
function expandSongMap(id=renderId){
 if(renderId!==id||mode!=='style'||trail[at]?.selection||graph.atlas||discoveryHidden()||myOrbit.active)return;
 clearTimeout(expansionTimer);
 if(quickMap||mapFrame||stage.classList.contains('drag')||duringMix()||!results.hidden||
    !overlay.hidden||nodes.contains(document.activeElement)){
  expansionTimer=setTimeout(()=>expandSongMap(id),500);return;
 }
 const rows=keepOrigin(cur,mapMatches(cur),trail[at]?.origin);
 if(rows.length<=active.length)return;
 active=rows;
 draw(false,visibleDepth);
}
async function discoverGenre(v,dead){
 if(!weights.genre&&!weights.style)return;
 const net=musicNetwork('genres',v),profile=genreProfile(v);
 // Algunas ediciones de metal o rock latino solo publican Rock o
 // Latin. Pedir la familia que realmente admite el filtro de afinidad.
 const find=key=>net.list.find(n=>n.key===key);
 const node=profile?find(profile==='metal'?'metal':'rock latino'):net.focus;
 if(!node)return;
 try{
  const songs=await directoryTracks(node,dead,false,48);
  // Una etiqueta muy específica puede no tener lista propia. Probar
  // solo el padre musical inmediato, nunca un género vecino o la región.
  if(!dead()&&!songs.length){
   const parent=find(parentGenres.get(node.key));
   if(parent)await directoryTracks(parent,dead,false,48);
  }
 }catch{} // El catálogo local sigue disponible sin el directorio.
}
let expandedMap,chartIndexed=false;
function scheduleSongDiscovery(){
 if(!cur.t||mode!=='style'||trail[at]?.selection||graph.atlas||
    expandedMap===renderId||location.pathname==='/tv')return;
 const id=expandedMap=renderId,v=cur;
 if(active.length>=8)return;
 let rows=active;
 const dead=()=>id!==renderId||cur!==v||mode!=='style'||rows.length>=8||active.length>=8||
  discoveryHidden()||myOrbit.active||!!trail[at]?.selection;
 // Las listas, el directorio y ListenBrainz pueden completar el mismo
 // mapa. Usar su tamaño provisional para decidir si hacen falta más datos.
 const join=()=>typeof scheduleLyricAffinity==='function'&&scheduleLyricAffinity.discovery();
 let finish=join();
 function expand(){
  if(finish){
   rows=keepOrigin(v,mapMatches(v),trail[at]?.origin);
  }else{
   expandSongMap(id);
   rows=active;
   finish=join();
  }
 }
 // Esperar a que se asiente la navegación. Un redibujo, un cambio de
 // tamaño o la llegada de la letra no deben repetir la misma consulta.
 setTimeout(async()=>{
  try{
   if(dead())return;
   if(!chartIndexed){
    chartIndexed=true;
    for(const a of chartArtists)addAlbum(a);
    for(const row of chartSnapshot.tracks)chartTrack(row);
    expand();
   }
   if(dead()||navigator.onLine===false||navigator.connection?.saveData)return;
   await discoverGenre(v,dead);
   if(!dead())expand();
   if(!dead()&&rows.length<5&&v.a.i==null)await listen(id,false,expand);
  }finally{
   if(finish)finish(rows);
  }
 },350);
}
async function discoverArtist(artist,dead){
 let found=false;
 try{
  if(appleLog.filter(t=>Date.now()-t<60000).length<11){
   const rows=await apple('search',{term:artist,attribute:'artistTerm',entity:'song',limit:50});
   if(!dead())for(const row of rows){
    if(row.kind!=='song'||!row.trackName||!row.collectionName)continue;
    const name=clean(row.collectionArtistName||row.artistName);
    if(!(' '+name+' ').includes(' '+clean(artist)+' '))continue;
    if(fromStore(row))found=true;
   }
  }
 }catch{}
 if(!found&&!dead())try{
  const data=await mb('recording',{query:'artist:"'+clean(artist)+'" AND primarytype:album',limit:36},dead);
  if(!dead())for(const r of data.recordings||[])if(trackFromMB(r))found=true;
 }catch{}
 discoveryAfter=Date.now()+(found?4400:16000);
 if(found)discoveredArtists.add(clean(artist));
 return found;
}
function discoverMore(net,depth,needed=false){
 if(!needed&&(net.awaiting||depth<=(net.explored||0)))return;
 net.explored=depth;
 clearTimeout(discoveryTimer);
 const groups=net.bands.slice(Math.max(0,depth-2),depth+1).reverse();
 const artists=unique([net.root.a.artist,...groups.flat().map(i=>net.records[i].v.a.artist)]);
 const dead=()=>graph!==net||(!needed&&visibleDepth===0)||!$('results').hidden||!$('backdrop').hidden;
 // Una petición manual espera la precarga. Solo ella puede mover la cámara.
 const ticket=needed?Symbol():null;
 if(needed)net.awaiting=ticket;
 function advance(){
  if(!needed||net.awaiting!==ticket||dead()||level<depth)return false;
  if(!net.disc&&!active.length){
   active=mapMatches(cur);
   if(active.length){net.awaiting=false;draw(false);return true}
  }
  if(!extendChart(net).length)return false;
  net.awaiting=false;
  travel(Math.max(level,depth+1));
  return true;
 }
 async function load(){
  try{
   if(dead()||advance()||navigator.onLine===false)return;
   if(needed&&net.root.t&&!net.disc&&mode==='style'&&!trail[at]?.selection&&!navigator.connection?.saveData){
    await discoverGenre(net.root,dead);
    if(dead()||advance())return;
   }
   let attempts=0;
   for(const artist of artists){
    if(dead()||needed&&(net.awaiting!==ticket||level<depth))return;
    if(!artist||discoveredArtists.has(clean(artist)))continue;
    const found=await discoverArtist(artist,dead);
    if(!needed||found&&advance()||++attempts>=3)return;
   }
  }finally{
   if(needed&&net.awaiting===ticket)net.awaiting=false;
  }
 }
 discoveryTimer=setTimeout(()=>{
  discoveryQueue=discoveryQueue.then(load,load);
  return discoveryQueue;
 },needed?0:Math.max(230,discoveryAfter-Date.now()));
}

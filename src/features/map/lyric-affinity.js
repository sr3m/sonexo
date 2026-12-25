// Mostrar enseguida el mapa local. Las letras y la ampliación del catálogo
// comparten una sola revisión por selección, incluso si la vista cambia de tamaño.
const scheduleLyricAffinity=(()=>{
 let current;
 const offscreen=()=>document.hidden||(typeof motion!=='undefined'&&motion.backgrounded);
 const valid=job=>job===current&&job.id===renderId&&job.seed===cur&&job.view===active&&mode==='style'&&!graph?.atlas;
 function selectionJob(){
  if(current&&valid(current))return current;
  if(current){
   clearTimeout(current.timer);
   clearTimeout(current.refresh);
  }
  return current={id:renderId,seed:cur,view:active,profiles:new Map()};
 }
 function refreshWhenIdle(job){
  if(!valid(job)||job.timer||job.running||job.discovering||offscreen())return;
  if(!job.changed&&!job.profiles.size&&!job.expanded)return;
  clearTimeout(job.refresh);
  function update(){
   if(!valid(job)||offscreen()||job.timer||job.running||job.discovering)return;
   const refreshPanel=!overlay.hidden&&$('affinityDetail')?.refreshMatch;
   if(quickMap||mapFrame||floatingVideo.interacting||stage.classList.contains('drag')||!$('trace').hidden||duringMix()||
     !results.hidden||!overlay.hidden&&!refreshPanel||nodes.contains(document.activeElement)){
    job.refresh=setTimeout(update,650);return;
   }
   // El plan de Loop, el historial y un redibujo por rotación solo pueden
   // observar la revisión inicial o la completa, nunca una por respuesta.
   const changed=job.profiles.size&&commitLyricProfiles(job.profiles);
   const selection=mapSelection(),origin=trail[at]?.origin,old=graph;
   if(!changed&&!job.changed&&!job.expanded)return;
   if(selection){
    const rows=active.filter(m=>allowsSong(cur,m.v)).map(m=>match(cur,m.v)).filter(m=>m.linked);
    rows.sort(compareSongScores);
    active=keepOrigin(cur,rows,origin);
    selection.active=active;
   }else{
    const rows=keepOrigin(cur,mapMatches(cur),origin);
    if(!changed&&!job.changed&&rows.length<=active.length){job.expanded=null;return}
    active=rows;
   }
   job.expanded=null;job.changed=false;
   job.view=active;job.started=true;
   draw(false,visibleDepth);
   if(typeof loopOn!=='undefined'&&loopOn&&loopSeed?.id===cur.id)syncLoopChoice();
   if(refreshPanel)refreshPanel(old);
  }
  job.refresh=setTimeout(update,100);
 }
 function schedule(){
  if(!graph||!cur?.t||graph.atlas||mode!=='style'||offscreen())return;
  const job=selectionJob();
  if(job.started||(!weights.lyrics&&affinityLanguage==='any')||navigator.onLine===false||navigator.connection?.saveData)return;
  job.started=true;
  const dead=()=>!valid(job);
  job.timer=setTimeout(async()=>{
   job.timer=0;
   if(dead()||offscreen())return;
   const revision=lyricRevision();
   job.running=true;
   try{
    // Si aún no hay vecinos, conocer el idioma del centro puede abrir la
    // primera lista. No hay estrella previa que pueda cambiar en ese caso.
    const text=await getLyrics(job.seed,dead,job.view.length?job.profiles:undefined);
    if(dead()||!text||text.instrumental||!weights.lyrics)return;
    const rows=job.expanded||(job.view.length?job.view:mapMatches(job.seed));
    const count=weights.lyrics>=80?8:3;
    for(const {v} of rows.filter(m=>m.v.t&&allowsSong(job.seed,m.v)).slice(0,count)){
     if(dead())break;
     // El catálogo nativo de iOS puede tapar el mapa sin ocultar la
     // pestaña. Al volver, reanudar desde la caché antes de publicar.
     if(offscreen()){job.started=false;break}
     await getLyrics(v,dead,job.profiles);
    }
   }catch{} // Usar los perfiles disponibles aunque falle una petición.
   finally{
    job.running=false;
    if(!dead()){
     if(revision!==lyricRevision())job.changed=true;
     refreshWhenIdle(job);
    }
   }
  },weights.lyrics>=80?450:1600);
 }
 // Un mapa con estrella conserva sus vecinos mientras llegan más candidatos.
 // Si estaba vacío, el primer resultado se puede dibujar de inmediato.
 schedule.discovery=()=>{
  if(!active.some(m=>m.linked))return;
  const job=selectionJob();
  job.discovering=true;
  return rows=>{
   if(!valid(job))return;
   if(rows.length>job.view.length)job.expanded=rows;
   job.discovering=false;
   refreshWhenIdle(job);
  };
 };
 schedule.visibility=hidden=>{
  if(hidden){
   if(!current)return;
   clearTimeout(current.refresh);
   if(current.timer){
    clearTimeout(current.timer);current.timer=0;current.started=false;
   }
  }else{
   schedule();
   if(current)refreshWhenIdle(current);
  }
 };
 // Consultas explícitas del lector y del comparador. En mapas de canciones
 // se integran en la clasificación completa, sin mostrar un máximo parcial.
 schedule.changed=v=>{
  if(!cur?.t||graph?.atlas||(!weights.lyrics&&affinityLanguage==='any'))return;
  if(cur.id!==v.id&&!active.some(row=>row.v.id===v.id))return;
  if(mode==='style'){
   const job=selectionJob();
   job.changed=true;
   refreshWhenIdle(job);
  }else if(graph?.bands&&refreshDirectMatches(graph,v)){
   if(visibleDepth>=0){showLeader(visibleDepth,true);refreshMotion()}
   if(loopOn&&loopSeed?.id===cur.id)syncLoopChoice();
   if(!overlay.hidden)$('affinityDetail')?.refreshMatch?.();
  }
 };
 return schedule;
})();

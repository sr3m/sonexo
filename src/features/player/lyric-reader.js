// La letra y el video comparten ventana solo al sacar el visor en escritorio.
let lyricReaderRevision=0,lyricTrack=null,stopLyricSync;
const sameLyricTrack=v=>!!lyricTrack&&(v===lyricTrack||!!v?.id&&v.id===lyricTrack.id);
function syncLyricButtons(){
 for(const [button,v] of [['playerLyrics',currentSample||(typeof cur==='undefined'?null:cur)],['showLyrics',typeof cur==='undefined'?null:cur]]){
  $(button)?.setAttribute('aria-pressed',String(sameLyricTrack(v)));
 }
}
// La última marca alcanzada puede ser una pausa. La búsqueda binaria
// también sirve al retroceder o abrir a mitad de la canción.
function lyricIndex(cues,time){
 let lo=0,hi=cues.length;
 while(lo<hi){
  const mid=(lo+hi)>>1;
  if(cues[mid].time<=time)lo=mid+1;
  else hi=mid;
 }
 return lo-1;
}
function followLyrics(lines,cues){
 const reader=lines.parentElement,follow=$('followLyrics'),plain=lines.textContent;
 let rows,index=-1,current,word,timer,tallLine,frame=0;
 function render(cue){
  const row=document.createElement('div');
  row.dir='auto';
  if(cue.text)for(const part of cue.words||[cue]){
   const span=document.createElement('span');
   span.textContent=part.text;
   row.append(span);
  }
  return row;
 }
 // El brillo comparte el reloj de reproducción. No avanzar si el proveedor
 // se detiene ni medir el texto de nuevo en cada fotograma.
 function sweep(span,start,end,elapsed){
  if(reduced.matches)return;
  function paint(time){
   const fraction=end>start?limit((time-start)/(end-start),0,1):1;
   span.style.setProperty('--lyric-fill',(fraction*100).toFixed(2)+'%');
  }
  paint(elapsed);
  if(!isRunning()||elapsed>=end)return;
  let lastPaint=elapsed,first=true;
  function tick(){
   frame=0;
   const time=loopMotion.elapsed(performance.now());
   // El primer fotograma puede compartir la marca de tiempo del aviso.
   if((!first&&time<=elapsed)||motion.backgrounded||reduced.matches||!isRunning())return;
   first=false;
   elapsed=time;
   if(!motion.saving||time-lastPaint>=.032||time>=end){
    paint(time);
    lastPaint=time;
   }
   if(time<end)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }
 function cancel(){
  clearTimeout(timer);
  if(frame)cancelAnimationFrame(frame);
  frame=0;
 }
 function center(smooth=false){
  if(!rows||!follow.hidden||motion.backgrounded)return;
  // Desplazar solo el artículo, sin mover el mapa ni el video.
  const row=rows[index],height=reader.clientHeight;
  tallLine=row?.offsetHeight>height;
  let top=row?row.offsetTop+Math.min(row.offsetHeight-height,0)/2:0;
  // En un lector muy bajo el verso puede ocupar más de una pantalla.
  if(tallLine&&word)top+=word.offsetTop+(word.offsetHeight-height)/2;
  reader.scrollTo({top,behavior:smooth&&!reduced.matches?'smooth':'instant'});
 }
 function browse(){
  if(rows&&reader.scrollHeight>reader.clientHeight)follow.hidden=false;
 }
 reader.addEventListener('wheel',browse,{passive:true});
 reader.addEventListener('touchmove',browse,{passive:true});
 reader.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.target===reader)browse()};
 reader.onkeydown=e=>{
  if(e.target===reader&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key))browse();
 };
 follow.onclick=()=>{
  follow.hidden=true;
  reader.focus({preventScroll:true});
  center(true);
 };
 const resize=new ResizeObserver(()=>center());
 resize.observe(reader);
 function update(){
  cancel();
  if(motion.backgrounded)return;
  // Los fragmentos de la tienda no indican dónde empiezan en la grabación.
  if(!streaming||streaming.service==='spotify'||!sameLyricTrack(currentSample)||!loopMotion.duration){
   if(rows){
    lines.textContent=plain;
    lines.classList.remove('synced');
    rows=current=word=null;index=-1;follow.hidden=true;
   }
   return;
  }
  if(!rows){
   rows=cues.map(render);
   lines.replaceChildren(...rows);
   lines.classList.add('synced');
  }
  // Al buscar en pausa, convertir la fracción a la misma precisión que el LRC.
  const elapsed=loopMotion.elapsed(performance.now()),time=Math.round(elapsed*1000)/1000;
  const next=lyricIndex(cues,time);
  const cue=cues[next],row=rows[next],words=cue?.words;
  const part=words?lyricIndex(words,time):-1;
  const active=part>=0?row.children[part]:null;
  // La primera palabra puede llegar después de la marca de la línea.
  const singing=cue?.text&&(!words||active)?row:null;
  if(current!==singing){
   current?.removeAttribute('aria-current');
   current=singing;
   current?.setAttribute('aria-current','true');
  }
  if(active!==word){
   word?.classList.remove('sung');
   active?.classList.add('sung');
   word=active;
   if(tallLine&&index===next)center();
  }
  if(index!==next){
   const smooth=index>=0&&next===index+1;
   index=next;
   center(smooth);
  }
  const following=cues[index+1],nextWord=words?.[part+1];
  const change=Math.min(following?.time??Infinity,nextWord?.time??Infinity);
  if(current){
   const start=words?.[part]?.time??cue.time;
   // Un silencio puede durar varios segundos. Sin una marca de fin de
   // palabra, iluminar al entrar y mantener el color hasta el próximo verso.
   const timedEnd=word&&(nextWord||following?.text==='');
   const end=Math.min(change,loopMotion.duration,timedEnd?Infinity:start+.48);
   sweep(word||row.firstElementChild,start,end,elapsed);
  }
  // Mantener el cambio de verso incluso con movimiento reducido.
  if(isRunning()&&Number.isFinite(change)){
   timer=setTimeout(()=>{
    if(loopMotion.elapsed(performance.now())>elapsed)update();
   },Math.max(16,(change-elapsed)*1000/loopMotion.rate));
  }
 }
 loopMotion.onTime=update;
 reduced.addEventListener?.('change',update);
 update();
 return ()=>{
  loopMotion.onTime=null;
  reduced.removeEventListener?.('change',update);
  cancel();
  resize.disconnect();
 };
}
function closeLyricReader(){
 stopLyricSync?.();stopLyricSync=null;
 ++lyricReaderRevision;lyricTrack=null;
 const dock=$('lyricDock');
 dock.hidden=true;
 if(typeof floatingVideo!=='undefined')floatingVideo.closeLyrics();
 dock.replaceChildren();syncLyricButtons();
}
async function openLyricReader(v,refresh=false){
 if(!v?.t)return;
 if(streaming?.service==='spotify')return notify(tr('Cierra el reproductor de Spotify para consultar la letra.','Close the Spotify player to view lyrics.'));
 if(!refresh&&sameLyricTrack(v))return closeLyricReader();
 stopLyricSync?.();stopLyricSync=null;
 closeSearch(false);
 const title=tr('Letra','Lyrics'),view=++lyricReaderRevision,dock=$('lyricDock');
 lyricTrack=v;
 dock.setAttribute('aria-label',title);
 dock.innerHTML='<div class="lyricHead"><button type="button" id="lyricDrag" disabled>'+ic('lyrics')+
  '<b>'+title+'</b></button>'+
  '<button type="button" id="followLyrics" hidden aria-label="'+tr('Seguir la letra','Follow lyrics')+'">'+tr('Seguir','Follow')+'</button>'+
  '<button type="button" class="icon" id="closeLyrics" aria-label="'+tr('Cerrar letra','Close lyrics')+'">'+ic('x')+'</button></div>'+
  '<article class="lyricReader" tabindex="0">'+
  '<div id="lyricStatus" role="status">'+tr('Buscando la letra…','Finding lyrics…')+'</div>'+
  '<div id="lyricLines" dir="auto" hidden></div><div id="lyricSource"></div></article>'+
  ['left','right'].map(side=>'<button type="button" class="readerSize '+side+'" aria-label="'+
   tr('Cambiar tamaño de la ventana','Resize window')+'" title="'+
   tr('Arrastra o usa las flechas. Doble clic para restablecer','Drag or use arrows. Double-click to reset')+'"></button>').join('');
 dock.hidden=false;$('closeLyrics').onclick=closeLyricReader;
 if(typeof floatingVideo!=='undefined')floatingVideo.bindLyrics($('lyricDrag'));
 syncLyricButtons();
 // Leer la letra en reposo no debe arrancar una sesión.
 if(streaming===youtubePlayback&&currentSample&&currentSample.id===v.id)
  youtubePlayback.showForLyrics(autoVideoOn());
 const status=$('lyricStatus'),lines=$('lyricLines');
 try{
  const data=await getLyrics(v,()=>view!==lyricReaderRevision);
  if(view!==lyricReaderRevision)return;
  if(data?.instrumental)status.textContent=tr('Pista instrumental.','Instrumental track.');
  else if(data?.lyrics?.trim()){
   status.hidden=true;
   // Conservar estrofas y saltos de línea sin interpretar marcado externo.
   lines.textContent=data.lyrics.trim();
   lines.hidden=false;
   if(data.cues?.length)stopLyricSync=followLyrics(lines,data.cues);
  }else status.textContent=tr('No encontramos una letra para esta versión en LRCLIB.',
   'No lyrics found for this version on LRCLIB.');
  if(/^https:\/\/lrclib\.net\/api\/get\/\d+$/.test(data?.source)){
   $('lyricSource').innerHTML=anchor(data.source,'LRCLIB ↗');
  }
 }catch(error){
  if(view!==lyricReaderRevision)return;
  const message=error?.status===429?tr('Muchas consultas a la vez. Inténtalo en un momento.',
   'Too many requests. Try again in a moment.'):tr('No pudimos cargar la letra.','Could not load the lyrics.');
  status.innerHTML='<p>'+message+'</p><button class="chip" id="retryLyrics">'+tr('Reintentar','Retry')+'</button>';
  $('retryLyrics').onclick=()=>openLyricReader(v,true);
 }
}
$('playerLyrics').onclick=()=>openLyricReader(currentSample||cur);

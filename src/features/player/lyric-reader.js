// La letra y el video comparten ventana solo al sacar el visor en escritorio.
let lyricReaderRevision=0,lyricTrack=null,stopLyricSync;
const sameLyricTrack=v=>!!lyricTrack&&(v===lyricTrack||!!v?.id&&v.id===lyricTrack.id);
function syncLyricButtons(){
 for(const [button,v] of [['playerLyrics',currentSample||(typeof cur==='undefined'?null:cur)],['showLyrics',typeof cur==='undefined'?null:cur]]){
  const el=$(button),pressed=String(sameLyricTrack(v));
  if(el&&el.getAttribute?.('aria-pressed')!==pressed)el.setAttribute('aria-pressed',pressed);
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
 let wrapped,progress=0,recenter=false;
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
   progress=end>start?limit((time-start)/(end-start),0,1):1;
   span.style.setProperty('--lyric-fill',(progress*100).toFixed(2)+'%');
   if(wrapped)followWrap(isRunning());
  }
  paint(elapsed);
  if(!isRunning()||elapsed>=end)return;
  let lastPaint=performance.now(),first=true;
  function tick(){
   frame=0;
   const now=performance.now(),time=loopMotion.elapsed(now);
   // El primer fotograma puede compartir la marca de tiempo del aviso.
   if((!first&&time<=elapsed)||motion.backgrounded||reduced.matches||!isRunning())return;
   first=false;
   elapsed=time;
   if(!motion.saving||now-lastPaint>=32||time>=end){
    paint(time);
    lastPaint=now;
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
 // Un mismo verso puede ocupar más de una pantalla. Medir los fragmentos
 // del fondo continuo una vez al cambiar de verso o de tamaño.
 function measureWrap(row,height){
  const box=row.getBoundingClientRect(),scale=row.offsetHeight/box.height;
  let width=0;
  const parts=Array.from(row.firstElementChild.getClientRects(),rect=>{
   const y=(rect.top+rect.height/2-box.top)*scale;
   width+=rect.width;
   return {end:width,top:row.offsetTop+limit(y-height/2,0,row.offsetHeight-height)};
  });
  if(parts.length>1&&width)return {parts,width};
 }
 function followWrap(smooth){
  const {parts,width}=wrapped;
  const part=parts.find(p=>p.end>width*progress)||parts.at(-1);
  if(part.top===wrapped.top)return;
  wrapped.top=part.top;
  reader.scrollTo({top:part.top,behavior:smooth?'smooth':'instant'});
 }
 function center(smooth=false){
  wrapped=null;
  if(!rows||!follow.hidden||motion.backgrounded)return;
  // Desplazar solo el artículo, sin mover el mapa ni el video.
  const row=rows[index],height=reader.clientHeight;
  tallLine=row?.offsetHeight>height;
  if(tallLine&&height&&current&&!word&&!reduced.matches){
   wrapped=measureWrap(row,height);
   if(wrapped)return followWrap(smooth);
  }
  let top=row?row.offsetTop+Math.min(row.offsetHeight-height,0)/2:0;
  // En un lector muy bajo el verso puede ocupar más de una pantalla.
  if(tallLine&&word)top+=word.offsetTop+(word.offsetHeight-height)/2;
  reader.scrollTo({top,behavior:smooth&&!reduced.matches?'smooth':'instant'});
 }
 function browse(){
  if(rows&&reader.scrollHeight>reader.clientHeight){
   wrapped=null;
   follow.hidden=false;
  }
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
  // UIKit puede girar o redimensionar la vista mientras una hoja la cubre.
  if(motion.backgrounded){recenter=true;return}
  // Los fragmentos de la tienda no indican dónde empiezan en la grabación.
  if(!streaming||streaming.service==='spotify'||!sameLyricTrack(currentSample)||!loopMotion.duration){
   if(rows){
    lines.textContent=plain;
    lines.classList.remove('synced');
    rows=current=word=wrapped=null;index=-1;follow.hidden=true;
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
   if(tallLine&&index===next)recenter=true;
  }
  if(index!==next||recenter){
   const smooth=!recenter&&index>=0&&next===index+1;
   if(index!==next)progress=0;
   index=next;
   recenter=false;
   center(smooth);
  }
  const following=cues[index+1],nextWord=words?.[part+1];
  const change=Math.min(following?.time??Infinity,nextWord?.time??Infinity);
  if(current){
   const start=words?.[part]?.time??cue.time;
   let end=Math.min(change,loopMotion.duration);
   if(!word){
    // Sin tiempos por palabra, recorrer el verso y dejarlo iluminado
    // el último 10 %. Acotar la duración si después hay un instrumental.
    const maxSeconds=limit(cue.text.length/8,1.5,6);
    end=start+Math.min((end-start)*.9,maxSeconds);
   }else if(!nextWord&&following?.text!==''){
    // La última palabra puede carecer de marca de fin.
    end=Math.min(end,start+.48);
   }
   sweep(word||row.firstElementChild,start,end,elapsed);
  }
  // Mantener el cambio de verso incluso con movimiento reducido.
  if(isRunning()&&Number.isFinite(change)){
   timer=setTimeout(()=>{
    if(loopMotion.elapsed(performance.now())>elapsed)update();
   },Math.max(16,(change-elapsed)*1000/loopMotion.rate));
  }
 }
 function motionChanged(){recenter=true;update()}
 loopMotion.onTime=update;
 reduced.addEventListener?.('change',motionChanged);
 update();
 return ()=>{
  loopMotion.onTime=null;
  reduced.removeEventListener?.('change',motionChanged);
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
 if(!overlay.hidden)syncPanelPlayer();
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
 if(!overlay.hidden)syncPanelPlayer();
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

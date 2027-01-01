// Una fase común para el mapa y Mi Órbita. Cada vista conserva su cámara.
const orbitPhase=time=>(time*2*Math.PI/120)%(8*Math.PI);
function orbitWaves(phase,before){
 const wave=rate=>Math.sin(rate*phase)-Math.sin(rate*before);
 return [.12*wave(1),.10*wave(.75),.07*wave(1.25)];
}
function flatOrbitMatrix(w,h,phase){
 const amplitude=Math.min(.055,.08*w/h,.08*h/w);
 const turn=amplitude*Math.sin(phase),skew=.38*amplitude*Math.sin(phase*1.25);
 const tilt=1-.035*Math.sin(.75*phase);
 return [Math.cos(turn),(Math.sin(turn)+skew)*tilt,-Math.sin(turn)+skew,Math.cos(turn)*tilt];
}

// La pantalla y el hardware solo deciden el punto de partida. Una ventana
// cuenta proyecciones, no callbacks de refresco (puede haber 144 por segundo).
const orbitDetails=[
 {pixels:820000,ratio:1.15,parts:1,samples:24,digits:1,lite:true},
 {pixels:1650000,ratio:1.6,parts:1,samples:32,digits:1,lite:false},
 {pixels:4150000,ratio:2,parts:2,samples:48,digits:2,lite:false},
 {pixels:12000000,ratio:Infinity,side:6144,parts:4,samples:80,digits:3,lite:false}
];
function orbitBudget(compact,saving){
 // Los dos escalones negativos reservan la cadencia reducida para cuando
 // ni la geometría mínima sea sostenible. El ahorro arranca a 30 Hz.
 let level=saving?-1:compact?0:1;
 let elapsed=0,frames=0,stable=0,stalls=0,longest=0,trial=false,cooldown=0;
 // Dejar margen sobre 55 fps antes de subir. Los filtros necesitan dos ventanas
 // completas a 60 Hz y una espera si al activarlos se pierden cuadros.
 let smooth=0,blurRetry=0;
 function dropBlur(){
  if(smooth===2)blurRetry=6000;
  smooth=0;
 }
 // Recordar el refresco que ya se ha sostenido, sin depender del modelo
 // del dispositivo. Caduca al cambiar de pantalla o entrar en ahorro.
 let target=55,remaining=0;
 const retry=new Map();
 function sample(ms,saver){
  blurRetry=Math.max(0,blurRetry-ms);
  if(saver||ms>=32)dropBlur();
  const ceiling=saver?-1:orbitDetails.length-1;
  if(level>ceiling){
   level=ceiling;target=55;remaining=0;
   elapsed=frames=stable=stalls=longest=0;trial=false;
   return;
  }
  cooldown=Math.max(0,cooldown-ms);
  elapsed+=ms;
  longest=Math.max(longest,ms);
  frames++;
  // Reaccionar antes si tres proyecciones seguidas tardan más de 65 ms.
  stalls=ms>65?stalls+1:0;
  // Descartar una pausa aislada, por ejemplo al redimensionar el lienzo.
  const skip=longest>65;
  const span=skip?elapsed-longest:elapsed;
  if(stalls<3&&span<750-1e-6)return;
  // Contar también el peor cuadro y admitir el refresco nominal de 59,94 Hz.
  if(!saver&&level>=0&&!cooldown&&!blurRetry&&longest<32&&frames*1000>=59.94*elapsed-1e-6){
   smooth=Math.min(2,smooth+1);
  }else dropBlur();
  const fps=1000*(frames-Number(skip))/span;
  if(level>=0&&stalls<3){
   // A 60 Hz tolerar pequeñas variaciones. En paneles más rápidos,
   // sacrificar detalle si el dibujo vuelve a caer a 60 fps.
   const observed=fps>=65?60:fps>=59?57:55;
   if(observed>=target||remaining<=1){
    target=observed;
    remaining=8;
   }else remaining--;
  }
  // Solo recortar frecuencia si el perfil mínimo queda por debajo de 30.
  // A 20/30 Hz probar el escalón siguiente al sostener la cadencia limitada.
  const slow=level>0?target:level===0?29:24;
  const fast=level>=0?Math.max(57,target):level===-1?26:17;
  // Si falla una subida, duplicar la espera únicamente para ese nivel.
  if(level!==-2&&(stalls>=3||fps<=slow+1e-6)){
   if(trial){
    // El salto a resolución nativa puede casi triplicar el lienzo.
    // Evitar volver a asignarlo cada pocos segundos si ya falló.
    const first=level===orbitDetails.length-1?8:4;
    retry.set(level,Math.min(16,Math.max(first,2*(retry.get(level)||0))));
   }
   level--;
   stable=0;trial=false;
  }else if(!cooldown&&fps>fast+1e-6&&(level<0||longest<=45)){
   if(++stable===2){trial=false;retry.delete(level)}
   if(level<ceiling&&stable>=(retry.get(level+1)||2)){
    level++;
    stable=0;trial=true;
   }
  }else stable=0;
  elapsed=frames=stalls=longest=0;
 }
 return {
  sample,dropBlur,
  get blur(){return smooth===2},
  slowInteraction(){
   dropBlur();
   // Un toque puede producir varios eventos lentos en el mismo cuadro.
   if(!cooldown&&level>0)level--;
   cooldown=3000;
   elapsed=frames=stable=stalls=longest=0;trial=false;
  },
  get detail(){return orbitDetails[Math.max(0,level)]},
  get interval(){return level<0?1000/(level===-2?20:30):0}
 };
}

// Un único reloj. El gesto toma el control en el ángulo
// actual, sin devolver la portada que se está pulsando a su posición inicial.
const idleOrbit=(()=>{
 const delay=5000,speed=.36,trace=$('trace');
 let personal=null,layersRunning=false;
 const held=new Set();
 let timer=0,wake=0,frame=0,idleDue=0,playDue=0,last=0,started=0,phase=0,root,space;
 let budget,lite=false,nextFrame=0,blur=false;
 function setBlur(on){
  if(blur===on)return;
  blur=on;
  document.body.classList.toggle('smoothOrbit',on);
 }
 // Incluso a 60 fps una interacción puede esperar demasiado para pintarse.
 // Consultar solo la duración local. No retener elementos, teclas ni eventos.
 if(typeof PerformanceObserver!=='undefined'&&PerformanceObserver.supportedEntryTypes?.includes('event')){
  const interactions=new PerformanceObserver(list=>{
   if((frame||wake)&&list.getEntries().some(e=>e.interactionId&&e.startTime>=started&&e.duration>=160)){
    budget.slowInteraction();
    setBlur(false);
   }
  });
  interactions.observe({type:'event',durationThreshold:160});
 }
 let idlePlayback=false;
 function setIdlePlayback(on){
  if(on===idlePlayback)return;
  idlePlayback=on;
  app.classList.toggle('idlePlayback',on);
 }
 function applyDetail(detail){
  motion.orbitDetail=detail;
  const on=!!detail?.lite;
  if(on===lite)return;
  lite=on;
  app.classList.toggle('orbitLite',on);
 }
 // Compartir el dibujo con la órbita. Durante la pausa o la espera
 // inicial basta un solo cuadro para todos los eventos de la barra.
 let seekFrame=0,pendingSeek=null,rotationClock;
 function cancelSeek(){
  if(seekFrame)cancelAnimationFrame(seekFrame);
  seekFrame=0;pendingSeek=null;
 }
 function seek(fraction){
  if(personal||!Number.isFinite(fraction)||!currentSample?.t||currentSample.id!==graph?.root?.id||
     graph.disc||graph.atlas||!eligible())return;
  // El reproductor llama antes de enviar el salto al servicio. Tomar una
  // sola referencia por pista respeta el giro heredado y la espera inicial.
  if(rotationClock?.track!==currentSample){
   const rate=pace(true)*speed;
   const seconds=loopMotion.elapsed(performance.now());
   const time=graph.planetTime||0;
   const origin=time&&Number.isFinite(seconds)?time-rate*seconds:time;
   rotationClock={track:currentSample,origin,rate};
  }
  pendingSeek={fraction:Math.max(0,Math.min(1,fraction)),track:currentSample};
  if(!seekFrame&&!frame&&!wake)seekFrame=requestAnimationFrame(drawSeek);
 }
 function drawSeek(){
  const target=pendingSeek;
  cancelSeek();
  if(!target||target.track!==currentSample||currentSample.id!==graph?.root?.id||
     graph.disc||graph.atlas||!eligible())return;
  const duration=loopMotion.duration;
  const span=Number.isFinite(duration)&&duration>0?duration:30;
  const {origin,rate}=rotationClock;
  rotateTo(origin+target.fraction*span*rate);
  orbitZoom(0,expansion(target.fraction,1),target.fraction>=.5,duration,true);
 }
 function playingHere(){
  if(typeof streaming!=='undefined'&&streaming?.service==='spotify')return false;
  if(personal)return personal.playing;
  if(!currentSample?.t||currentSample.id!==graph?.root?.id)return false;
  return streaming?streamPlaying:typeof audio!=='undefined'&&!audio.paused&&!audio.ended;
 }
 function eligible(){
  // Los paneles bloquean los clics del mapa, pero dejan visible la escena.
  return !held.size&&(personal?personal.canMove:graph?.root&&graph.records.length)&&motion.enabled&&
   !document.body?.classList?.contains?.('inFlight')&&!document.hidden&&!motion.backgrounded&&!quickMap&&
   !stage.classList.contains('drag')&&!stage.classList.contains('gesturing');
 }
 function stop(){
  cancelSeek();
  personal?.settle?.();
  layersRunning=false;
  for(const animation of personal?.moonAnimations||[]){
   if(animation.playState==='running')animation.pause();
  }
  clearTimeout(timer);
  if(wake)clearTimeout(wake);
  if(frame)cancelAnimationFrame(frame);
  frame=wake=timer=playDue=0;
  setBlur(false);
  setIdlePlayback(false);
  motion.setOrbit?.(false);
  applyDetail(null);
 }
 function reset(){
  stop();phase=0;rotationClock=null;
  if(graph?.planetTime){delete graph.planetTime;explorer3d.clearFlat?.()}
  plane.classList.remove('flatOrbit');
  plane.style.removeProperty('--orbit-matrix');
  plane.style.removeProperty('--orbit-inverse');
 }
 // La cámara sigue la duración completa. El fundido de audio tiene su
 // propio reloj y no adelanta el final del recorrido visual.
 function expansion(seconds,duration){
  if(!Number.isFinite(seconds)||!Number.isFinite(duration)||duration<=0)return null;
  const progress=Math.max(0,Math.min(1,seconds/duration));
  return .5-.5*Math.cos(2*Math.PI*progress);
 }
 function pace(playing){
  const bpm=personal?(playing&&currentSample?.bpm):graph.tempo||(playing&&currentSample.bpm);
  // Las canciones rápidas solo aceleran ligeramente las órbitas.
  return Number.isFinite(bpm)&&bpm>0?Math.max(.90,Math.min(1.1,(bpm/108)**.23)):1;
 }
 function tiltMap(){
  // La misma proyección en el SVG y en las portadas da velocidades
  // angulares distintas según la posición, sin separar los enlaces.
  graph.flatMatrix=flatOrbitMatrix(graph.w,graph.h,phase);
  const [a,b,c,d]=graph.flatMatrix;
  const det=a*d-b*c;
  const matrix=(...values)=>'matrix('+values.map(n=>n.toFixed(7)).join(',')+',0,0)';
  plane.style.setProperty('--orbit-matrix',matrix(a,b,c,d));
  plane.style.setProperty('--orbit-inverse',matrix(d/det,-b/det,-c/det,a/det));
  if(!plane.classList.contains('flatOrbit'))plane.classList.add('flatOrbit');
 }
 // Una sola proyección para el arrastre y la reproducción. La diferencia
 // de fase permite rebobinar sin simular los cuadros intermedios.
 function rotateTo(time){
  const before=phase,seconds=time-(graph.planetTime||0);
  graph.planetTime=time;
  phase=orbitPhase(time);
  if(space){
   explorer3d.drift(...orbitWaves(phase,before),false,seconds);
  }else{
   if(time===0)explorer3d.clearFlat?.();
   tiltMap();
  }
 }
 function compactView(){
  return motion.lightweight||motion.limited||(personal?personal.count>48:
   graph.mounted.size>2||graph.w*graph.h>1600000);
 }
 function tick(now){
  if(!eligible()){stop();return}
  // En modo normal, una proyección por refresco con tiempo real positivo.
  const playing=playingHere();
  setIdlePlayback(playing&&!personal&&!graph.disc&&!graph.atlas&&now>=idleDue);
  let interval=budget.interval;
  if(pendingSeek||(now>last&&(!interval||now>=nextFrame-3))){
   const elapsed=Math.max(0,now-last);
   if(pendingSeek)budget.dropBlur();
   else if(elapsed)budget.sample(elapsed,motion.saving);
   setBlur(!!(budget.blur&&motion.lightweight&&!motion.limited));
   applyDetail(budget.detail);
   const changed=interval!==budget.interval;
   interval=budget.interval;
   // Absorber la variación del refresco sin recuperar cuadros atrasados.
   nextFrame=!interval||pendingSeek||changed?now+interval:Math.max(nextFrame+interval,now+interval*.5);
   // Medir la portada antes de escribir la siguiente proyección.
   if(!personal&&!trace.hidden)graph.followTrace?.();
   last=now;
   const dragging=!personal&&typeof seeking!=='undefined'&&seeking&&currentSample?.id===graph.root.id;
   if(!pendingSeek&&!dragging){
    const ramp=Math.max(0,Math.min(1,(now-started)/2400));
    const dt=Math.min(elapsed,150)/1000*ramp*ramp*(3-2*ramp);
    const delta=dt*pace(playing)*speed;
    if(personal){
     const duration=playing?loopMotion.duration:0;
     const amount=playing?expansion(loopMotion.elapsed(now),duration):null;
     personal.advance(delta,playing,dt,amount,duration);
    }else rotateTo((graph.planetTime||0)+delta);
   }
   // Conservar el orden de las pistas y la jerarquía de los árboles.
   // En estas vistas solo se mueve la cámara, sin abrir más niveles.
   if(personal){
    personal.draw();
    // El dibujo puede pasar a las capas de Descubrir en este mismo cuadro.
    if(personal.moonAnimations)return sync();
    motion.surface?.personalSky?.();
   }else if(graph.disc||graph.atlas){
    if(space)explorer3d.render(true);
   }else if(pendingSeek){
    drawSeek();
   }else if(!dragging){
    // Si el usuario pausa, la apertura se queda en ese punto. La rotación
    // de fondo sigue disponible tras cinco segundos, incluso sin audio.
    const seconds=playing?loopMotion.elapsed(now):null;
    const duration=loopMotion.duration;
    const amount=expansion(seconds,duration);
    orbitZoom(elapsed,amount,seconds>=duration/2,duration);
   }
   if(personal)motion.sampleEffects?.(now);
   else motion.advanceLights?.(now);
  }
  // Reservar el temporizador para el ahorro y la recuperación bajo carga.
  const wait=interval?nextFrame-performance.now()-14:0;
  if(wait>0){
   frame=0;
   wake=setTimeout(()=>{wake=0;frame=requestAnimationFrame(tick)},wait);
  }else frame=requestAnimationFrame(tick);
 }
 function start(){
  timer=0;
  if(!eligible())return;
  // Un solo temporizador para los dos motivos de inicio. Al pausar
  // sigue contando el último toque, aunque haya ocurrido antes de la pausa.
  const due=Math.min(idleDue,playDue&&playingHere()?playDue:Infinity);
  if(!Number.isFinite(due))return;
  const now=performance.now();
  if(now<due){timer=setTimeout(start,due-now);return}
  // Una portada puede pasar bajo un puntero inmóvil al minimizar el video.
  // Solo los gestos reales reinician el plazo, nunca ese cambio de hover.
  if(!personal&&!trace.hidden&&!graph.followTrace){
   trace.hidden=true;
   for(const node of app.querySelectorAll('.node.on'))node.classList.remove('on');
   lightPath(-1);
  }
  last=started=now;
  budget=orbitBudget(compactView(),motion.saving);
  nextFrame=now+budget.interval;
  applyDetail(budget.detail);
  motion.setOrbit?.(true);
  frame=requestAnimationFrame(tick);
 }
 function setPersonal(view){
  stop();
  clearHeld();
  personal=view;
  sync();
 }
 function sync(){
  if(!personal&&(root!==graph?.root||space!==explorer3d.enabled)){
   // Conservar el reloj, la velocidad y la inclinación entre canciones.
   rotationClock=null;
   if(graph?.carryOrbit&&space===explorer3d.enabled)cancelSeek();
   else reset();
   root=graph?.root;space=explorer3d.enabled;
  }
  if(!eligible()){stop();return}
  const playing=playingHere();
  // En Descubrir y al enfocar un planeta, el navegador mueve las capas
  // sin esperar el reposo del mapa ni pedir cuadros de la cámara.
  if(personal?.moonAnimations){
   if(timer||frame||wake)stop();
   const rate=pace(playing);
   for(const animation of personal.moonAnimations){
    if(animation.playbackRate!==rate)animation.updatePlaybackRate(rate);
    if(animation.playState!=='running')animation.play();
   }
   layersRunning=true;
   return;
  }
  // Al volver de Descubrir o de un planeta, la cámara toma el relevo
  // de las capas en movimiento sin otra espera de cinco segundos.
  if(layersRunning){
   layersRunning=false;idleDue=0;
   return start();
  }
  if(frame||wake){
   if(!playing)setIdlePlayback(false);
   return;
  }
  if(!playing)playDue=0;
  else if(!playDue)playDue=performance.now()+delay;
  if(!timer){
   idleDue=performance.now()+delay;
   timer=setTimeout(start,delay);
  }
 }
 function activity(){
  if(personal?.moonAnimations)return sync();
  if(frame||wake)stop();
  if(!timer)return sync();
  idleDue=performance.now()+delay;
  if(playDue)playDue=idleDue;
 }
 // El escenario contiene también botones del reproductor. Usarlos no
 // equivale a sujetar la galaxia, aunque estén debajo de la portada.
 const onMap=e=>e.target?.closest?.('#stage')&&!e.target.closest('.focus-actions, [data-sample], .fav, .chartBadge, .bestPin');
 // En Mi Órbita solo inmovilizar el objeto pulsado y su sistema. Los
 // controles, incluso los que están junto a una luna, no toman la cámara.
 const isBody=e=>e.target?.closest?.('#orbitSun, #orbitPlanets [data-point], #orbitSystem .systemCover, #orbitWires .planetDots, #orbitWires .orbitDots');
 function input(e){
  if(personal||e.target?.closest?.('#peekNext, #nextSongInfo'))return;
  // Recuperar las acciones sin interrumpir el giro. Antes del arranque
  // solo la interacción con el mapa puede aplazar la primera proyección.
  if(frame||wake||timer&&onMap(e))idleDue=performance.now()+delay;
  setIdlePlayback(false);
 }
 const capture={capture:true,passive:true};
 window.addEventListener('pointerdown',e=>{
  if(personal?!isBody(e):!onMap(e))return;
  held.add(e.pointerId);
  if(held.size>1)return;
  stop();
  if(!personal)motion.holdMap?.(true);
 },capture);
 function clearHeld(){
  held.clear();
  motion.holdMap?.(false);
 }
 function releaseHeld(e){
  // Un iframe que toma el foco no es un gesto en el mapa. No aplazar
  // el inicio con cada cambio de foco, ni procesar dos veces una suelta.
  if(!held.size)return;
  if(e&&e.type!=='blur'&&(!held.delete(e.pointerId)||held.size))return;
  clearHeld();
  sync();
 }
 for(const type of ['pointerup','pointercancel'])window.addEventListener(type,releaseHeld,capture);
 window.addEventListener('blur',releaseHeld);
 for(const type of ['keydown','wheel','input'])window.addEventListener(type,input,capture);
 // Al soltar el ratón sobre un iframe, Firefox puede no entregar pointerup
 // a la página. El siguiente movimiento sin botones confirma la suelta.
 window.addEventListener('pointermove',e=>{
  if(e.buttons===0&&held.has(e.pointerId))releaseHeld(e);
  if(!personal&&(e.movementX||e.movementY))input(e);
 },capture);
 window.addEventListener('lostpointercapture',e=>{if(!e.buttons)releaseHeld(e)},capture);
 // El escenario marca el arrastre y el pellizco. Solo el movimiento de
 // cámara reinicia el plazo. La letra y los controles tienen gestos propios.
 window.addEventListener('focus',sync);
 // Conservar el ángulo y descartar el tiempo oculto, incluso si la pestaña
 // vuelve horas después. Una pista distinta mantiene su espera habitual.
 let resumeRoot,resumeDue;
 function visibility(hidden){
  if(hidden){
   clearHeld();
   resumeRoot=frame||wake||timer?personal||root:null;
   // Conservar también la espera inicial: cambiar de pestaña justo antes
   // del primer cuadro no debe reiniciar los cinco segundos de reposo.
   resumeDue=timer?Math.min(idleDue,playDue&&playingHere()?playDue:Infinity):0;
   stop();
   return;
  }
  const continuing=resumeRoot&&(personal?resumeRoot===personal:resumeRoot===graph?.root&&space===explorer3d.enabled);
  resumeRoot=null;
  if(continuing&&eligible()&&!held.size&&!personal?.moonAnimations){
   stop();
   idleDue=resumeDue;
   start();
  }else sync();
 }
 const changes=new MutationObserver(sync);
 changes.observe(trace,{attributeFilter:['hidden']});
 for(const el of [app,plane,stage])changes.observe(el,{attributeFilter:['class']});
 return {sync,reset,activity,isBody,visibility,releaseHeld,seek,cancelSeek,setPersonal,get moving(){return !personal&&!!(frame||wake)}};
})();

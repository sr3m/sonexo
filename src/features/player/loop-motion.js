// El recorrido llega al centro con el reloj del reproductor. La posición
// almacenada en el grafo nunca cambia, incluso durante una pausa o un giro.
function loopEase(t){
 const p=Math.max(0,Math.min(1,t));
 return p*p*(3-2*p);
}
function loopEnvelope(fraction,duration,arriving=false){
 // Un disco largo y un fragmento comparten los últimos tres segundos.
 // Acortar ambos fundidos si la pista dura muy poco.
 const seconds=Number.isFinite(duration)&&duration>0?duration:30;
 const remaining=(1-fraction)*seconds;
 const outgoing=loopEase(remaining/Math.min(3,seconds*.2));
 const incoming=arriving?loopEase(fraction*seconds/Math.min(.75,seconds*.15)):1;
 return {outgoing,incoming,gain:outgoing*incoming};
}
function loopPose(fraction,from,to,duration) {
 const f=Math.max(0,Math.min(1,fraction||0));
 const {outgoing}=loopEnvelope(f,duration);
 // Reservar la última parte del trayecto para el fundido. Al llegar, la
 // velocidad es cero y la portada entrante mide exactamente lo que la central.
 // Antes del fundido, dejar sitio para ambas portadas incluso en órbitas cortas.
 const distance=Math.hypot(to.x-from.x,to.y-from.y);
 const gap=(to.s+from.s)*.55;
 const approach=Math.min(.67,.8*Math.max(0,1-gap/Math.max(1,distance))+.05);
 const travel=1-(1-approach*f)*outgoing;
 return {x:(to.x-from.x)*travel,y:(to.y-from.y)*travel,travel,
  scale:1+(to.s/from.s-1)*(1-(1-.2*f)*outgoing),outgoing,
  caption:Math.max(0,Math.min(1,(.68-f)/.2))};
}

// Dos perfiles circulares en el eje de unión. El máximo suavizado de
// sus secciones crea un cuello continuo y se reduce a un disco al llegar.
const loopSamples=Array.from({length:73},(_,i)=>.5-.5*Math.cos(Math.PI*i/72));
function loopMorph(from,to,pose){
 const mix=1-pose.outgoing,dx=(from.x-to.x)*(1-pose.travel)/to.s;
 const dy=(from.y-to.y)*(1-pose.travel)/to.s,d=Math.hypot(dx,dy);
 const x=d?dx/d:1,y=d?dy/d:0;
 const a=.5*(1-.32*mix),b=from.s*pose.scale/(2*to.s);
 const gap=d-a-b,join=loopEase((.19-gap)/.19);
 const round=loopEase(mix/.22)*loopEase((1-mix)/.23);
 const liquid=gap<.19&&mix>.015&&mix<.98;
 const result={dx,dy,a,b,join,round,alpha:loopEase((mix-.015)/.1)*loopEase((.98-mix)/.12)*loopEase((.19-gap)/.1),
  angle:Math.atan2(x,-y)*180/Math.PI,blend:loopEase((mix-.18)/.64),outline:[]};
 if(!liquid)return result;
 const low=Math.min(-a,d-b),high=Math.max(a,d+b);
 const soft=Math.min(.24,Math.min(a,b)*.84)*loopEase(d/.5);
 const outline=result.outline=new Array(2*loopSamples.length);
 // Muestreo más denso en los extremos verticales de la curva.
 for(let i=0;i<loopSamples.length;i++){
  const u=low+(high-low)*loopSamples[i];
  const l=a*a-u*u,r=b*b-(u-d)*(u-d);
  const h=soft?Math.max(0,1-Math.abs(l-r)/soft):0;
  const v=Math.sqrt(Math.max(0,Math.max(l,r)+soft*h*h*.25));
  outline[i]=[x*u-y*v,y*u+x*v];
  outline[outline.length-1-i]=[x*u+y*v,y*u-x*v];
 }
 return result;
}

// Una sola máscara recorta las dos imágenes sin rotar el arte ni los textos.
// La cámara 3D vuelve a enlazar las ramas en cada proyección. Reutilizar
// la capa mientras sean las mismas dos portadas.
let liquidPair;
function paintLiquid(center,el,shape){
 if(liquidPair?.center!==center||liquidPair.el!==el){
  const old=center.querySelector?.('.coverlink > .art'),next=el.querySelector?.('.coverlink > .art');
  if(!old||!next||!shape.outline.length)return;
  liquidPair?.layer.remove();
  const layer=document.createElement('span');
  layer.className='liquidPair';
  layer.setAttribute('aria-hidden','true');
  const images=[old,next].map(art=>{
   // Evitar componer cuatro veces los textos bajo una portada ya cargada.
   const ready=art.querySelector('img.ready:not(.previousCover)');
   const copy=art.cloneNode(!ready);
   if(ready)copy.append(ready.cloneNode());
   copy.removeAttribute('data-art');
   copy.className='liquidCover';
   layer.append(copy);
   return copy;
  });
  // Las dos texturas desenfocadas rellenan únicamente la unión entre
  // las portadas. No se aplica un filtro a todo el mapa.
  const bridge=document.createElement('span');
  bridge.className='liquidBridge';
  for(const image of images)bridge.append(image.cloneNode(true));
  layer.prepend(bridge);
  center.querySelector('.unit').append(layer);
  const colors=','+(old.style.getPropertyValue('--c1')||'#292536')+','+(next.style.getPropertyValue('--c2')||'#50394a');
  liquidPair={center,el,layer,images,bridge,colors};
 }
 const {layer,bridge,images:[first,second],colors}=liquidPair;
 const pct=n=>(50+25*n).toFixed(3)+'%';
 layer.style.clipPath='polygon('+shape.outline.map(([x,y])=>pct(x)+' '+pct(y)).join(',')+')';
 const angle=shape.angle.toFixed(2)+'deg';
 layer.style.backgroundImage='linear-gradient('+angle+colors+')';
 // Las dos texturas miden un diámetro central. Mover y ampliar sin
 // recalcular el tamaño del contenedor ni el texto de los sustitutos.
 const bleed=1+.16*shape.join*(1-shape.blend);
 const move=ratio=>'translate('+(shape.dx*ratio).toFixed(3)+'%,'+(shape.dy*ratio).toFixed(3)+'%)';
 first.style.transform='scale('+2*shape.a*bleed+')';
 second.style.transform=move(100)+' scale('+2*shape.b*bleed+')';
 // El puente mide 1,28 diámetros y sigue el punto medio.
 bridge.style.transform=move(50/1.28);
 bridge.lastElementChild.style.opacity=shape.blend;
 // Recortar la textura en coordenadas radiales antes de llegar a la
 // esquina de la foto. Así no queda una arista recta dentro del cuello.
 const fade=loopEase((1-shape.blend)/.34);
 const radial='radial-gradient(circle closest-side,black '+(100-27*fade)+'%,transparent '+(120-20*fade)+'%)';
 const maskKey='maskImage' in first.style?'maskImage':'webkitMaskImage';
 if(liquidPair.radial!==radial)first.style[maskKey]=liquidPair.radial=radial;
 const edge=6-65*shape.blend;
 const mask='linear-gradient('+angle+',transparent '+edge+'%,black '+(edge+45)+'%)';
 second.style[maskKey]=radial+','+mask;
 if(layer.hidden)layer.hidden=false;
 layer.style.opacity=shape.alpha;
}

// Formatos de routes() y mapCamera(): M…C… y M…Q…. Se corrigen también
// los extremos de las ramas secundarias y las conexiones del siguiente nivel.
function loopPath(points){
 if(!Array.isArray(points))return points;
 const type=points.length===8?'C':points.length===6?'Q':'L';
 return 'M'+points[0]+' '+points[1]+type+points.slice(2).join(' ');
}
function loopEdge(d,atStart,atEnd,ratio=1){
 const points=Array.isArray(d)?d:d.match(/-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi).map(Number);
 const n=points.length/2-1;
 return ({x,y})=>{
  const out=points.map((value,i)=>{
   const t=Math.floor(i/2)/n;
   const amount=ratio*((atStart?1-t:0)+(atEnd?t:0));
   return Math.round((value+amount*(i%2?y:x))*100)/100;
  });
  return Array.isArray(d)?out:loopPath(out);
 };
}

function previewVolume(el,value){
 if(typeof previewMeter!=='undefined')return previewMeter.level(el,value);
 if(value!=null)el.volume=value;
 return el.volume;
}
const loopMotion=(()=>{
 let binding=null,frame=0,nextFrame=0,progress=0,held=false;
 let branchFrame=0,deferred=false;
 const offscreen=()=>document.hidden||(typeof motion!=='undefined'&&motion.backgrounded);
 // La cámara personal cubre el mapa. Seguir preparando la pista y el
 // fundido, sin repintar la portada que está detrás de Mi Órbita.
 const covered=()=>motion.suspended||(typeof stage!=='undefined'&&stage.inert);
 function visibility(hidden){
  if(hidden){
   if(frame)cancelAnimationFrame(frame);
   if(branchFrame){cancelAnimationFrame(branchFrame);deferred=true}
   frame=branchFrame=nextFrame=0;
  }else if(deferred){
   deferred=false;
   sync();
  }else project();
  loopMotion.onTime?.();
 }
 let duration=0,reportedAt=0,rate=1,running=false,arriving=false;
 let gain=1,baseVolume,lastVolume,locked=false;
 // Las colas de fragmentos y YouTube también usan el reloj sin Affinity Loop.
 const clockActive=()=>loopOn||streaming?.fadeTracks||
  (!streaming&&typeof previewQueueActive==='function'&&previewQueueActive());
 function applyGain(factor,force=false){
  // YouTube reproduce un solo video. Mantener el principio y el final
  // audibles también al preparar el visor o esperar el siguiente video.
  if(streaming?.fadeTracks)factor=.8+.2*factor;
  else if(streaming?.fadeTracks===false)factor=1;
  if(!force&&gain===factor)return;
  gain=factor;
  if(streaming){
   try{streaming.setLoopGain?.(factor)?.catch?.(()=>{})}catch{}
   return;
  }
  // Conservar cualquier cambio de volumen del oyente. Algunos dispositivos
  // solo aceptan volumen físico. Mantener allí la salida nativa del audio.
  const volume=previewVolume(audio);
  if((locked&&factor!==1)||!Number.isFinite(volume))return;
  if(baseVolume==null||Math.abs(volume-lastVolume)>.0001)baseVolume=volume;
  try{
   const target=baseVolume*factor;
   lastVolume=previewVolume(audio,target);
   locked=Math.abs(target-lastVolume)>.05;
  }catch{locked=true}
  if(factor===1){baseVolume=lastVolume=undefined;locked=false}
 }
 function getVolume(){
  const value=previewVolume(audio);
  return baseVolume!=null&&Math.abs(value-lastVolume)<.0001?baseVolume:value;
 }
 function setVolume(value){
  if(streaming||!Number.isFinite(value))return false;
  const target=value*gain;
  lastVolume=previewVolume(audio,target);
  if(Math.abs(lastVolume-target)>.01)return false;
  baseVolume=value;
  if(clockActive())project();
  return true;
 }
 function resetTrack(){
  applyGain(1);
  if(frame)cancelAnimationFrame(frame);
  if(branchFrame)cancelAnimationFrame(branchFrame);
  frame=branchFrame=nextFrame=duration=progress=reportedAt=0;
  rate=1;
  deferred=false;
  baseVolume=lastVolume=undefined;
  locked=running=false;
  arriving=loopOn&&held;
  loopMotion.onTime?.();
 }
 // Un haz puede cambiar de rama al terminar el recorrido. Consultar solo
 // la asociación actual, sin volver a buscar elementos en el DOM.
 function updateEdge(edge,d){
  // Al interrumpir la órbita el lienzo puede haberse liberado antes
  // de restaurar esta rama. Solo entonces serializar la última cúbica.
  if(!motion.surface?.defer(edge.path,d)){
   d=loopPath(d);
   edge.path.setAttribute('d',d);
  }
  const light=edge.index!=null&&motion.lightFor?.(edge.index);
  if(light&&!motion.surface?.track(light,d))light.style.offsetPath='path("'+loopPath(d)+'")';
 }
 function release(){
  if(!binding)return;
  const {el,center,edges,wire}=binding;
  el.style.removeProperty('translate');
  el.style.removeProperty('--arrival-scale');
  el.style.removeProperty('--arrival-label');
  el.classList.remove('loopIncoming');
  if(binding.outgoing<1)clearMorph();
  if(liquidPair){liquidPair.layer.remove();liquidPair=null}
  plane.classList.remove('loopFading');
  center.classList.remove('loopOutgoing');
  wire.classList.remove('loopPull');
  for(const e of edges)updateEdge(e,e.d);
  binding=null;
 }
 function canMove(){
  return loopOn && graph?.loopIndex>=0 && cur.id===loopSeed?.id &&
   graph.records[graph.loopIndex]?.el && graph.records[graph.loopIndex].parent===-1 && motion.enabled;
 }
 function bind(){
  const i=graph.loopIndex,point=graph.records[i],el=point.el;
  const first=graph.mounted.get(0);
  const wire=first?.lines.querySelector('[data-line="'+i+'"]');
  if(!wire||!el)return null;
  const readPath=path=>motion.surface?motion.surface.readPath(path):path.getAttribute('d');
  const edges=[];
  for(const [depth,band] of graph.mounted){
   if(depth>1)break;
   for(const path of band.lines.querySelectorAll('.route,.branch')){
    const side=path.hasAttribute('data-between');
    const [a,b]=side?path.dataset.between.split(' ').map(Number):[+path.parentNode.dataset.line];
    // Las ramas punteadas invierten el sentido en la cámara 3D.
    const start=side?(explorer3d.enabled?b:a):graph.records[a].parent;
    const end=side?(explorer3d.enabled?a:b):a;
    if(start!==i&&end!==i)continue;
    const d=readPath(path);
    const ratio=explorer3d.enabled?1:layerScale(0,depth);
    edges.push({path,d,index:side?null:a,start:start===i,end:end===i,ratio,
     move:loopEdge(d,start===i,end===i,ratio)});
   }
  }
  const coords=readPath(wire.querySelector('.route')).match(/-?[\d.]+(?:e[+-]?\d+)?/gi).map(Number);
  const projected=explorer3d.enabled;
  const bandScale=projected?1:Math.min(1,zoom);
  const nodeScale=projected?1/(Number(el.style.getPropertyValue('--bandInverse'))||1):1;
  const center=graph.centerEl;
  const from={x:coords.at(-2),y:coords.at(-1),s:point.s*nodeScale};
  const to={x:coords[0],y:coords[1],s:graph.center.s*limit(zoom,.32,1)/bandScale};
  el.classList.add('loopIncoming');
  center.classList.add('loopOutgoing');
  wire.classList.add('loopPull');
  return {el,center,from,to,wire,edges,projected,bands:graph.mounted.size};
 }
 // Durante una órbita la cámara calcula estas cúbicas de todas formas.
 // Usar sus puntos numéricos directamente, sin buscar ni analizar de nuevo
 // el SVG ni invalidar las clases que controlan el fundido en cada cuadro.
 function reproject(){
  if(!binding||binding.projected!==explorer3d.enabled||!canMove()||offscreen()||covered()||
     binding.center!==graph.centerEl||binding.bands!==graph.mounted.size||
     binding.el!==graph.records[graph.loopIndex].el)return;
  const state=binding;
  state.f=undefined;
  state.byPath??=new Map(state.edges.map(edge=>[edge.path,edge]));
  return (path,d,a,u,v,b)=>{
   const edge=state.byPath.get(path);
   if(!edge)return false;
   edge.d=d;
   edge.move=loopEdge([a.x,a.y,u.x,u.y,v.x,v.y,b.x,b.y],edge.start,edge.end,edge.ratio);
   if(edge.index===graph.loopIndex){
    state.from={x:b.x,y:b.y,s:graph.records[edge.index].s*(state.projected?b.size:1)};
    state.to={x:a.x,y:a.y,s:graph.center.s*limit(zoom,.32,1)/(state.projected?1:Math.min(1,zoom))};
   }
   return true;
  };
 }
 function clearMorph(){
  binding.rim=binding.round=undefined;
  binding.center.style.removeProperty('--loop-out');
  for(const unit of binding.units)unit.style.removeProperty('opacity');
  for(const light of motion.lights||[])light.style.removeProperty('scale');
  binding.units=null;
  if(liquidPair)liquidPair.layer.hidden=true;
  for(const node of [binding.el,binding.center])
   for(const key of ['base','rim','round'])
    node.style.removeProperty('--loop-'+key);
 }
 function paint(f){
  if(offscreen()||typeof motion!=='undefined'&&covered())return;
  if(!canMove()){release();return}
  binding??=bind();
  if(!binding||binding.f===f)return;
  const {el,from,to,edges}=binding;
  const pose=loopPose(f,from,to,duration);
  binding.f=f;
  // En pistas largas la portada puede avanzar menos de 0,01 px por refresco.
  const translate=pose.x.toFixed(3)+'px '+pose.y.toFixed(3)+'px';
  const scale=pose.scale.toFixed(4),label=pose.caption.toFixed(3);
  if(binding.translate!==translate){el.style.translate=translate;binding.translate=translate}
  if(binding.scale!==scale){el.style.setProperty('--arrival-scale',scale);binding.scale=scale}
  if(binding.label!==label){el.style.setProperty('--arrival-label',label);binding.label=label}
  const wasFading=binding.outgoing<1,fading=pose.outgoing<1;
  if(wasFading!==fading)plane.classList.toggle('loopFading',fading);
  if(fading){
   // En pausa la cámara puede seguir girando. El contorno cambia,
   // pero el resto del mapa conserva la opacidad de la canción.
   const shape=loopMorph(from,to,pose);
   const value=pose.outgoing.toFixed(4);
   if(binding.outgoing!==pose.outgoing){
    binding.center.style.setProperty('--loop-out',value);
    binding.units??=plane.querySelectorAll('#wires, .band .node:not(.loopIncoming) > .unit');
    for(const unit of binding.units)unit.style.opacity=value;
   }
   for(const light of motion.lights||[])light.style.scale=value;
   const mix=1-pose.outgoing;
   const rim=(1-loopEase(mix/.2)).toFixed(4),round=(50*shape.round).toFixed(2)+'%';
   for(const node of [el,binding.center]){
    if(binding.rim!==rim)node.style.setProperty('--loop-rim',rim);
    if(binding.round!==round)node.style.setProperty('--loop-round',round);
   }
   binding.rim=rim;binding.round=round;
   el.style.setProperty('--loop-base',(1-shape.alpha).toFixed(4));
   binding.center.style.setProperty('--loop-base',((1-shape.alpha)*(1-shape.blend)).toFixed(4));
   if(shape.outline.length)paintLiquid(binding.center,el,shape);
   else if(liquidPair&&!liquidPair.layer.hidden)liquidPair.layer.hidden=true;
  }else if(wasFading){
   clearMorph();
   if(liquidPair){liquidPair.layer.remove();liquidPair=null}
  }
  binding.outgoing=pose.outgoing;
  for(const e of edges)updateEdge(e,e.move(pose));
 }
 function readPosition(now){
  if(!streaming&&Number.isFinite(audio.duration)&&audio.duration>0){
   duration=audio.duration;
   return Math.min(1,audio.currentTime/duration);
  }
  // Los SDK envían el reloj a intervalos. Interpolar como máximo 750 ms
  // impide que la música avance indefinidamente si deja de llegar audio.
  if(!streaming||!running)return progress;
  const dt=Math.min(.75,Math.max(0,(now-reportedAt)/1000));
  return Math.min(1,progress+dt*rate/(duration||30));
 }
 function tick(now){
  frame=0;
  if(!clockActive()||held||!isRunning()||offscreen())return;
  if(motion.saving&&gain===1){
   if(now<nextFrame-1){frame=requestAnimationFrame(tick);return}
   const interval=1000/30;
   nextFrame=(now-nextFrame>=interval?now:nextFrame)+interval;
  }else nextFrame=0;
  project('clock',now);
 }
 function project(source,now=performance.now()){
  if(!clockActive()||streaming?.service==='spotify'){release();return}
  if(held){paint(1);return}
  const f=readPosition(now);
  // Durante el fundido hay dos relojes. La cámara coloca la portada y
  // sus enlaces juntos. El reloj de audio sigue incluso si la cámara
  // reduce su cadencia, se detiene o aún no tiene una rama enlazada.
  const orbiting=typeof idleOrbit!=='undefined'&&idleOrbit.moving;
  if(source==='camera'&&orbiting&&frame&&binding){paint(f);return}
  const fade=loopEnvelope(f,duration,arriving);
  if(fade.incoming===1)arriving=false;
  let factor=fade.gain;
  if(streaming?.fadeTracks){
   // La portada conserva sus tres segundos. El sonido recupera el nivel
   // en 150 ms y solo empieza a bajar a medio segundo del final.
   const seconds=duration||30;
   factor=loopEase(f*seconds/.15)*loopEase((1-f)*seconds/.5);
  }else if(!streaming){
   // El solapamiento ya hizo subir el volumen de la muestra entrante. Si
   // no estaba permitido, evitar silenciar el inicio del relevo secuencial.
   arriving=false;
   factor=loopOn?fade.outgoing:1;
   const remaining=duration*(1-f);
   const next=planNextPreview(remaining);
   if(next){
    const master=getVolume();
    factor=previewMix.gains(remaining,Math.min(3,duration*.2),master);
   }
  }
  applyGain(factor);
  // Aunque el mapa duerma, el fundido sigue al reloj del audio.
  if(offscreen())return;
  // Los avisos intermedios del proveedor actualizan el reloj. Si ya
  // hay un cuadro pendiente, la cámara recogerá el nuevo tiempo allí.
  const pending=source==='seek'&&frame&&running&&f>0&&f<1;
  if(!orbiting||!binding||source!=='clock'&&!pending)paint(f);
  const interpolate=binding&&!orbiting&&!covered();
  const fading=factor<1||(duration>0&&duration*(1-f)<=3.75);
  if(!running||!interpolate&&!fading){
   if(frame)cancelAnimationFrame(frame);
   frame=nextFrame=0;
  }else if(!frame&&typeof requestAnimationFrame==='function')frame=requestAnimationFrame(tick);
 }
 function seek(fraction,seconds){
  if(!Number.isFinite(fraction))return;
  progress=Math.min(1,Math.max(0,fraction));
  if(Number.isFinite(seconds)&&seconds>0)duration=seconds;
  // Consultar la velocidad al recibir la posición, nunca por fotograma.
  const speed=streaming?.playbackRate;
  rate=Number.isFinite(speed)&&speed>0?speed:1;
  reportedAt=performance.now();
  loopMotion.onTime?.();
  if(clockActive()&&!held)project('seek',reportedAt);
 }
 // Un visor nuevo necesita la orden inicial aunque coincida con la anterior.
 function fadeIn(){applyGain(0,true)}
 function finish(){
  if(!loopOn)return;
  held=true;progress=1;
  if(streaming)applyGain(0);
  project();
 }
 function begin(){
  if(!held)return;
  held=false;reportedAt=performance.now();
 }
 function sync(){
  const now=performance.now();
  if(running!==isRunning()){
   progress=readPosition(now);
   reportedAt=now;running=isRunning();
   loopMotion.onTime?.();
  }
  if(!loopOn||streaming?.service==='spotify'){
   held=arriving=false;
   if(!clockActive()||streaming?.service==='spotify')applyGain(1);
  }else if(held){
   // La portada queda en el centro hasta confirmar el audio de destino.
   if(streaming&&arriving&&!loadingSample&&loopSeed?.id!==currentSample?.id)applyGain(0);
  }
  if(!graph?.mounted){project('sync',now);return}
  if(offscreen()){deferred=true;project('sync',now);return}
  const personal=typeof personalLoop!=='undefined'&&personalLoop;
  const songMap=loopOn&&cur.t&&!graph.atlas&&!graph.disc;
  const following=songMap&&!personal&&loopSeed?.id===cur.id;
  // Durante la carga, la pista reservada ya salió de las candidatas.
  // Si se redibuja el mapa anterior, mantener el enlace con esa pista.
  const pending=following&&currentSample?.id!==cur.id&&currentSample;
  const next=pending||(following||personal?loopCandidate():queuedNext);
  // La clave de grabación evita repeticiones, pero puede agrupar varias
  // ediciones. No marcar la ganadora de otra canción al explorar el mapa.
  const manual=!!(following&&!pending&&queuedNext&&next);
  let index=songMap?-1:undefined;
  if(manual||pending)index=graph.records.findIndex(p=>p.v.id===next.id);
  else if(following)index=next?graph.bands[0].find(i=>graph.records[i].v.id===next.id)??-1:-1;
  const tip=next?tr('Siguiente · ','Next · ')+next.title+' · '+next.artist:loopOn?tr('Siguiente','Next'):streaming?tr('Canción siguiente','Next song'):tr('Fragmento siguiente','Next preview');
  const button=$('nextAudio');
  if(button.title!==tip){button.title=tip;button.setAttribute('aria-label',tip)}
  // Una pista externa a la selección (p. ej. en un mapa acústico) usa
  // la miniatura del centro sin introducir otra escala en la comparación.
  const pin=following&&index===-1?next:null;
  if(graph.loopIndex!==index||!!graph.manualNext!==manual||graph.loopPin?.v.id!==pin?.id){
   graph.loopIndex=index;graph.manualNext=manual;
   graph.loopPin=pin?{...match(cur,pin),parent:-1,depth:0}:null;
   if(visibleDepth>=0){
    showLeader(visibleDepth,true);refreshMotion();
    $('affinityDetail')?.refreshMatch?.();
   }
  }
  // La llegada desde el catálogo es temporal. No reemplazar active, que
  // también alimenta el historial, las letras y las mezclas del usuario.
  if(branchFrame){cancelAnimationFrame(branchFrame);branchFrame=0}
  const restore=graph.arrival&&(!following||graph.arrival.id!==next?.id);
  if(restore||pin&&!pending&&!manual&&mode!=='sound'&&graph.arrival?.id!==next.id){
   const net=graph;
   branchFrame=requestAnimationFrame(()=>{
    branchFrame=0;
    if(offscreen()){deferred=true;return}
    if(net!==graph)return;
    if(restore)return draw(false,visibleDepth);
    if(!loopOn||next.id!==loopCandidate()?.id||currentSample?.id!==cur.id)return;
    const capacity=geometry(net.w,net.h,8,displayMode.tvScale,true).spots.length;
    const rows=loopProjection(net,active,next,capacity);
    if(rows)draw(false,visibleDepth,null,rows);
   });
  }
  if(binding&&binding.el!==graph.records[index]?.el)release();
  if(!following)release();
  project('sync',now);
 }
 return {sync,seek,fadeIn,finish,begin,resetTrack,project,release,reproject,getVolume,setVolume,visibility,
  // El lector comparte el reloj incluso sin Loop y solo escucha mientras está abierto.
  onTime:null,
  get duration(){return duration},
  get rate(){return rate},
  elapsed:now=>duration*readPosition(now)};
})();

// La textura puede cargarse después de la primera estrella fugaz.
// Mantener las semillas independientes del orden de carga de cada tema.
function skyRandom(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function starField(compact,ctx){
 const random=skyRandom(4137);
 const specks=[[],[],[],[]],dust=[[],[],[]],glints=[];
 const point=(x,y)=>'M'+x+' '+y+'h.01';
 const count=compact?300:470,grains=compact?480:1050;
 for(let i=0;i<count;i++){
  const x=Math.round(random()*1600),y=Math.round(random()*960);
  const mid=Math.hypot((x-800)/650,(y-480)/420)<.75;
  const k=random()**2*(mid?2:3.25);
  specks[Math.floor(k)].push(point(x,y));
  if(k>3.07)glints.push(point(x,y));
 }
 for(let i=0;i<grains;i++){
  const x=Math.round(random()*1600);
  const spread=(random()+random()+random()-1.5)*230;
  const y=Math.round((i%3?790:430)-.29*x+spread+44*Math.sin(x/230));
  if(y>0&&y<960)dust[i%3].push(point(x,y));
 }
 // Pasar los trazos directamente al lienzo. Solo construir el SVG si
 // el navegador no ofrece un contexto 2D o no admite Path2D.
 const layers=[
  [specks[0],.95,.24],[specks[1],1.25,.38],[specks[2],1.6,.53],[specks[3],2.1,.74],
  [dust[0],.78,.3,'#c0d6ff'],[dust[1],1,.26,'#d6ccff'],[dust[2],1.2,.25,'#ffe0da'],
  [glints,6,.09],[glints,12,.04]
 ];
 if(ctx){
  for(const [points,width,alpha,color] of layers){
   ctx.strokeStyle=color||'#cedaff';
   ctx.lineWidth=width;
   ctx.globalAlpha=alpha;
   ctx.stroke(new Path2D(points.join('')));
  }
  return;
 }
 const paths=layers.map(([points,width,alpha,color])=>
  '<path d="'+points.join('')+'" stroke="'+(color||'currentColor')+'" stroke-width="'+width+'" opacity="'+alpha+'"/>');
 return '<svg viewBox="0 0 1600 960" preserveAspectRatio="xMidYMid slice" focusable="false" fill="none" stroke-linecap="round">'+
  paths.slice(0,4).join('')+'<g class="cosmicDust">'+paths.slice(4).join('')+'</g></svg>';
}

// Usar la paleta editorial sin medir ni volver a descargar la portada.
// Las carátulas casi negras conservan un reflejo de su tinte original.
function haloTint(pair){
 const [a,b]=pair.split(' ').map(hex=>hex.match(/../g).map(c=>parseInt(c,16)));
 const rgb=a.map((v,i)=>v*.72+b[i]*.28);
 const gain=214/Math.max(1,...rgb);
 return 'rgb('+rgb.map(v=>Math.round(15+v*gain)).join(',')+')';
}

function addHalo(node,album,tints,compact){
 if(node.classList.contains('trackPoint'))return;
 // Un género comparte datos con su primer álbum, pero tiene su propio
 // espectro de color. Respetar su matiz incluso si coincide con un disco local.
 const palette=tints[album.i];
 const art=!palette||node.classList.contains('entity')?node.querySelector('.art'):null;
 const hue=art?.style.getPropertyValue('--tone');
 const tint=hue?'hsl('+hue+' 80% 65%)':palette;
 node.style.setProperty('--coverTint',tint||art?.style.getPropertyValue('--c1')||'#94b5e4');
 node.classList.add('coverGlow');
 // En móviles se conserva el tinte que ya usa la portada. Evitar un
 // contexto de lienzo y una máscara por cada resultado externo.
 if(tint||compact)return;
 // En búsquedas externas el color de sustitución no identifica al disco.
 // La miniatura de 2 × 2 se interpola en CSS. No se leen píxeles ni se
 // solicitan permisos de origen cruzado. Los fallos conservan la paleta.
 const img=art?.querySelector('img');
 if(!img||!window.CSS?.supports('mask-image','radial-gradient(white,transparent)'))return;
 function sample(){
  if(!node.isConnected||!img.naturalWidth)return;
  const tile=document.createElement('canvas');
  tile.width=tile.height=2;
  const ctx=tile.getContext('2d');
  if(!ctx)return;
  ctx.imageSmoothingQuality='high';
  try{ctx.drawImage(img,0,0,2,2)}catch{return}
  tile.className='coverLight';
  tile.setAttribute('aria-hidden','true');
  node.append(tile);
  node.classList.remove('coverGlow');
 }
 if(img.complete)sample();
 else img.addEventListener('load',sample,{once:true});
}

// Cada hebra comparte el plano de sus vecinos para que las portadas
// puedan ocultarla. La altura se mide en radios de la órbita local.
function dustStreams(host){
 // Profundidad, altura, inclinación, segundos (el signo elige el sentido), fase.
 const paths=[
  ['back', .56,-8, 228,.64], ['middle',-.32, 9,-192,.74], ['front', .04,-7, 156,.32],
  ['back',-.08,13,-248,.39], ['middle', .82,-9, 204,.27], ['front',-.8, 8,-172,.26],
  ['back',-.94,-6, 276,.37], ['middle', .11, 6, 212,.84], ['front', .63,10,-184,.68]
 ];
 for(const [i,[layer,height,angle,period,phase]] of paths.entries()){
  const wisp=document.createElement('i');
  wisp.className='dustStream '+layer+(i>=6?' extra':'');
  wisp.setAttribute('aria-hidden','true');
  wisp.style.setProperty('--lift',height);
  wisp.style.setProperty('--slope',angle+'deg');
  wisp.style.setProperty('--sweep',period<0?-2.6:2.6);
  wisp.style.animationDuration=Math.abs(period)+'s';
  wisp.style.animationDelay=-Math.abs(period)*phase+'s';
  host.append(wisp);
 }
}

// Solo cuentan cuadros dibujados. Cada paso necesita dos ventanas fluidas
// propias, también al volver de una pausa o al reactivar una preferencia.
function effectBudget(render){
 let eligible=[],live=[],last=null,elapsed=0,frames=0,longest=0,stable=0,wait=0;
 function pause(){
  last=null;
  elapsed=frames=longest=stable=0;
 }
 function apply(next){
  if(next.length===live.length)return;
  live=next;
  render(live);
 }
 function allow(names){
  if(names.join()===eligible.join())return;
  eligible=names;
  pause();
  apply(live.filter(name=>eligible.includes(name)));
 }
 function sample(now,ready=true){
  if(!eligible.length)return;
  if(last===null){last=now;return}
  const ms=now-last;
  if(ms<=0)return;
  last=now;
  wait=Math.max(0,wait-ms);
  longest=Math.max(longest,ms);
  elapsed+=ms;
  frames++;
  if(elapsed<900-1e-6)return;
  const fps=1000*frames/elapsed;
  // Conservar el estado entre 55 y 57 para no encender y apagar la
  // misma capa con fluctuaciones pequeñas al abrir o cerrar un panel.
  const slow=fps<=55+1e-6;
  const settled=slow?!live.length:live.length===eligible.length;
  if(slow){
   if(live.length){
    apply(fps<30?[]:live.slice(0,-1));
    wait=7000;
   }
   stable=0;
  }else if(ready&&!wait&&fps>57+1e-6&&longest<=45&&!settled){
   if(++stable===2){
    apply([...live,eligible.find(name=>!live.includes(name))]);
    stable=0;
   }
  }else stable=0;
  elapsed=frames=longest=0;
  return settled;
 }
 return {allow,sample,pause,get enabled(){return !!eligible.length},get current(){return live}};
}

const motion=(()=>{
 const device=window.navigator||{};
 const compactView=window.matchMedia?.('(max-width: 680px), (pointer: coarse), (update: slow)');
 const reducedData=window.matchMedia?.('(prefers-reduced-data: reduce)');
 let nativeCovered=false,lowPower=false;
 const saving=()=>!!(lowPower||device.connection?.saveData||reducedData?.matches);
 const limited=device.deviceMemory<=2||device.hardwareConcurrency<=2;
 const compact=()=>saving()||compactView?.matches||limited;
 // Leer el visor tras mover las portadas obliga al navegador a recalcular
 // el mapa entero. Compartir las dimensiones hasta el próximo cambio.
 const viewport={};
 function readViewport(){
  viewport.innerWidth=window.innerWidth;
  viewport.innerHeight=window.innerHeight;
  viewport.devicePixelRatio=window.devicePixelRatio;
 }
 readViewport();
 const background=document.createElement('div');
 background.className='soundscape';
 background.setAttribute('aria-hidden','true');
 const random=skyRandom(8123);
 const sky=document.createElement('div');
 sky.className='sky';
 const sheet=window.Path2D&&document.createElement('canvas');
 if(sheet)sheet.width=sheet.height=0;
 const ctx=sheet&&sheet.getContext('2d');
 if(!ctx)background.innerHTML=starField(compact());
 const stars=ctx?sheet:background.firstElementChild;
 if(ctx){
  sheet.className='starSheet';
  background.append(sheet);
 }
 background.prepend(sky);
 // Las dos nubes son texturas pequeñas. El compositor puede conservar
 // sus píxeles originales en lugar de pintar fondos del tamaño del visor.
 function cloud(host){
  const image=document.createElement('img');
  image.alt='';image.draggable=false;
  image.onload=()=>host.classList.add('textured');
  host.append(image);
  return image;
 }
 const nebula=cloud(sky);
 // Una sola estela detrás de las portadas. Cambia de rumbo en la fase
 // invisible de cada ciclo, sin temporizadores ni animación en JavaScript.
 const meteor=document.createElement('i');
 meteor.className='shootingStar';
 function nextMeteor(){
  const right=random()>.5;
  const angle=16+Math.floor(random()*20);
  meteor.style.left=Math.round((right?8:64)+random()*28)+'%';
  meteor.style.top=Math.round(8+random()*58)+'%';
  meteor.style.setProperty('--course',(right?angle:180-angle)+'deg');
 }
 nextMeteor();
 meteor.addEventListener('animationiteration',nextMeteor);
 // Solo unos pocos puntos cambian de brillo. El campo denso se conserva
 // como una sola textura, sin un reloj de JavaScript por estrella.
 const count=compact()?14:32;
 for(let i=0;i<count;i++){
  const star=document.createElement('i');
  star.className='twinkle';
  star.style.left=(8+84*(i+random())/count)+'%';
  star.style.top=(13+72*random())+'%';
  star.style.animationDuration=(4+random()*5)+'s';
  star.style.animationDelay=-9*random()+'s';
  background.append(star);
 }
 background.append(meteor);
 app.prepend(background);
 dustStreams(plane);
 const mist=document.createElement('div');
 mist.className='galacticMist';
 mist.setAttribute('aria-hidden','true');
 const fog=cloud(mist);
 // La foto oculta estas tres capas. Cargarlas una sola vez cuando el
 // usuario o el emisor de TV cambie a un tema que sí las necesite.
 function loadSky(){
  if(ctx){
   const small=compact();
   sheet.width=small?1200:1600;
   sheet.height=sheet.width*.6;
   ctx.scale(sheet.width/1600,sheet.height/960);
   ctx.lineCap='round';
   starField(small,ctx);
  }
  nebula.src='./assets/nebula-soft.webp';
  fog.src='./assets/nebula-mist.webp';
 }
 const photo=()=>['carina','trifid'].includes(document.documentElement?.dataset.theme);
 if(photo()&&window.MutationObserver){
  const observer=new MutationObserver(()=>{
   if(photo())return;
   observer.disconnect();
   loadSky();
  });
  observer.observe(document.documentElement,{attributeFilter:['data-theme']});
 }else loadSky();
 const surface=typeof orbitSurface==='function'?orbitSurface(stars,nebula,fog,viewport):null;
 stage.append(mist);
 // El fondo lejano recorre menos distancia que las portadas. Usar senos
 // evita saltos al completar una vuelta y mantiene los márgenes acotados.
 function orient(yaw,pitch,zoom){
  const orbiting=plane.classList.contains('spaceView');
  background.classList.toggle('deep',orbiting);
  if(!orbiting||!active()){
   sky.style.transform=stars.style.transform='';
   return;
  }
  if(app.classList.contains('orbitLite')||app.classList.contains('orbitSurface'))return;
  const x=Math.sin(yaw),y=Math.sin(pitch),z=1-Math.cos(yaw);
  const depth=limit(Math.log2(Math.max(.05,zoom)),-2,1.5);
  const turn=(angle,dx,dy,k)=>'translate3d('+dx.toFixed(2)+'%,'+dy.toFixed(2)+'%,0) rotate('+angle.toFixed(2)+'deg) scale('+k.toFixed(3)+')';
  // La bruma tiene su propia deriva lenta. Solo las estrellas
  // necesitan seguir el ángulo de la cámara durante la órbita.
  if(!app.classList.contains('orbitMoving')){
   sky.style.transform=turn(6*x+2*y,3.5*x,3*y+1.4*z,1.04+.018*depth);
  }
  const transform=turn(10*x+3*y,5*x,4*y+1.8*z,1.13+.03*depth);
  if(stars.style.transform!==transform)stars.style.transform=transform;
 }
 // Leer la preferencia al recibir el cambio. Consultar matches en pleno
 // cuadro puede adelantarse al evento de Chromium y dejar las capas activas.
 let allowed=!read('stillMap',false),reduceMotion=reduced.matches;
 const tints=palettes.map(haloTint),lit=new WeakSet();
 function illuminate(lightweight){
  if(!graph||!plane.classList.contains('wide'))return;
  // La canción central ya tiene la luz de Mi Órbita, incluso al alejarse.
  if((!graph.root.t||graph.disc||graph.atlas)&&!lit.has(graph.centerEl)){
   addHalo(graph.centerEl,graph.root.a,tints,lightweight);
   lit.add(graph.centerEl);
  }
  for(const [depth,{group}] of graph.mounted){
   if(lit.has(group))continue;
   for(const i of graph.bands[depth]){
    const {el,v}=graph.records[i];
    if(el)addHalo(el,v.a,tints,lightweight);
   }
   lit.add(group);
  }
 }
 const pulses=[],byRoute=new Map();
 const active=()=>allowed&&!reduceMotion;
 let deferred=false,mapHeld=false,paced=false,orbiting=false;
 let frame=0,last=0,slowTicks=0,flying=false,calmSky=false,skyArea=0;
 // Safari puede enviar pagehide antes de visibilitychange. Volver de la
 // caché o descongelar el documento tampoco implica que la pestaña se vea.
 let away=false,frozen=false,backgrounded=!!document.hidden;
 const offscreen=()=>backgrounded||document.hidden;
 const asleep=()=>offscreen()||mapHeld||flying;
 let renderer,loading=false,drawingParticles=false;
 const effects=effectBudget(async names=>{
  if(renderer)return renderer(names);
  if(loading||!names.length)return;
  loading=true;
  try{
   const {default:create}=await loadPlanetEffects();
   renderer=create(app,background,skyRandom(Date.now()));
   renderer(effects.current);
   effects.pause();
  }catch{effects.allow([])}
  finally{loading=false}
 });
 function updateEffects(){
  effects.allow(paced?appearance.effects:[]);
 }
 function sampleEffects(now){
  if(!paced||asleep())return;
  drawingParticles=renderer?.paint?.(now,plane,graph,zoom,explorer3d.enabled,surface);
  return effects.sample(now,!loading);
 }
 // En móvil, mover todos los destellos juntos. Mientras la cámara gira
 // aprovechamos su propio fotograma en vez de despertar otra vez la pantalla.
 function advanceLights(now){
  if(!paced||asleep())return;
  sampleEffects(now);
  const delta=last?limit(now-last,0,150):0;
  last=now;
  for(const light of pulses){
   const period=+light.dataset.period;
   light.elapsed+=delta;
   if(light.elapsed>=period){light.elapsed%=period;redirect(light)}
   if(surface?.active)continue;
   const f=light.elapsed/period;
   light.style.offsetDistance=(f*100).toFixed(2)+'%';
   const alpha=graph.mounted.get(graph.records[+light.dataset.routeIndex]?.depth)?.alpha??1;
   light.style.opacity=(alpha*(.25+.73*Math.min(1,f*10,(1-f)*10))).toFixed(2);
  }
 }
 // Si solo giran las capas CSS, dormir entre muestras. El polvo activo
 // comparte este reloj incluso cuando las lunas las mueve el compositor.
 let checkTimer=0,checkStart=null;
 function refreshParticles(){
  if(!checkTimer||!renderer?.paint)return;
  clearTimeout(checkTimer);
  checkTimer=0;
  scheduleLights();
 }
 function drawLights(now){
  frame=0;
  if(stage.inert||!pulses.length){
   checkStart??=now;
   const settled=sampleEffects(now);
   if(!drawingParticles&&(settled||now-checkStart>7500)){
    effects.pause();
    checkStart=null;
    checkTimer=setTimeout(()=>{checkTimer=0;scheduleLights()},12000);
   }else scheduleLights();
   return;
  }
  if(!calmSky&&!compact()){
   slowTicks=last&&now-last>40?slowTicks+1:0;
   if(slowTicks===3){calmSky=true;app.classList.toggle('calmSky',true)}
  }
  advanceLights(now);
  scheduleLights();
 }
 function scheduleLights(){
  const probe=stage.inert||!pulses.length;
  const run=paced&&!asleep()&&!orbiting&&(!probe||effects.enabled);
  if(!run||!probe){
   if(checkTimer)clearTimeout(checkTimer);
   checkTimer=0;checkStart=null;
  }
  if(!run){
   if(frame)cancelAnimationFrame(frame);
   frame=slowTicks=0;
   if(!paced||asleep()||stage.inert)last=0;
   return;
  }
  if(!frame&&!checkTimer)frame=requestAnimationFrame(drawLights);
 }
 function paint(){
  if(offscreen()){deferred=true;return}
  deferred=false;
  const lightweight=compact()||graph?.w<681;
  const saveData=saving(),animate=active()&&!saveData;
  illuminate(lightweight);
  app.classList.toggle('flowing',active());
  app.classList.toggle('songPulse',animate&&!limited);
  app.classList.toggle('skyMotion',animate);
  app.classList.toggle('drifting',animate&&!lightweight);
  const area=(viewport.innerWidth||0)*(viewport.innerHeight||0);
  if(area!==skyArea||limited){
   skyArea=area;
   slowTicks=0;
   calmSky=area>1600000||limited;
   app.classList.toggle('calmSky',calmSky);
  }
  paced=animate&&typeof requestAnimationFrame==='function';
  updateEffects();
  app.classList.toggle('pacedLights',paced);
  if(!active())sky.style.transform=stars.style.transform='';
  if(!animate||!graph||!window.CSS?.supports('offset-path','path("M0 0L1 1")')){
   byRoute.clear();
   while(pulses.length)pulses.pop().remove();
   scheduleLights();
   return;
  }
  syncLights(lightweight);
  scheduleLights();
 }
 // Elegir una conexión libre de la misma capa. El navegador conserva el
 // reloj CSS del haz y solo se lee el SVG al completar cada recorrido.
 function redirect(light){
  const previous=+light.dataset.routeIndex;
  if(asleep()||byRoute.get(previous)!==light||previous===graph.leader||
     (typeof quickMap!=='undefined'&&quickMap))return;
  const depth=graph.records[previous]?.depth,band=graph.mounted.get(depth);
  if(!band||band.group!==light.parentNode)return;
  let count=0,next;
  for(const i of graph.bands[depth]){
   if(byRoute.has(i))continue;
   count++;
   if(Math.random()<1/count)next=i;
  }
  if(next==null)return;
  const route=band.lines.querySelector('[data-line="'+next+'"] .route');
  if(!route)return;
  byRoute.delete(previous);
  assign(light,next,route);
 }
 function assign(light,i,route){
  byRoute.set(i,light);
  light.dataset.routeIndex=i;
  light.className=i===graph.leader?'signalLight goldenLight':'signalLight';
  const d=surface?surface.readPath(route):route.getAttribute('d');
  if(!surface?.track(light,d))light.style.offsetPath='path("'+d+'")';
 }
 function createLight(){
  const light=document.createElement('span');
  light.setAttribute('aria-hidden','true');
  light.addEventListener('animationiteration',()=>redirect(light));
  return light;
 }
 function syncLights(lightweight){
  const budget=limited||visibleDepth>1?3:lightweight?4:6;
  const selected=new Set(),leader=graph.leader;
  if(leader>=0&&graph.mounted.has(graph.records[leader].depth))selected.add(leader);
  // Una rama libre permite alternar incluso en mapas pequeños. Conservar
  // los trayectos en curso al actualizar las etiquetas o cambiar de nivel.
  const rings=[];
  let total=selected.size;
  for(const depth of [visibleDepth,visibleDepth-1]){
   const band=graph.mounted.get(depth);
   if(!band)continue;
   const ids=graph.bands[depth].filter(i=>!selected.has(i));
   total+=ids.length;
   if(ids.length)rings.push({band,ids});
  }
  const count=Math.min(budget,total>3?total-1:total);
  // Repartir los haces entre la capa nueva y la anterior. La conexión
  // dorada sigue apuntando a la recomendación destacada.
  let ring=0;
  while(selected.size<count&&rings.length){
   const {band,ids}=rings[ring];
   const light=pulses[selected.size];
   const previous=light?.parentNode===band.group?ids.indexOf(+light.dataset.routeIndex):-1;
   const j=previous>=0?previous:Math.floor(Math.random()*ids.length);
   selected.add(ids[j]);
   ids[j]=ids[ids.length-1];ids.pop();
   if(!ids.length)rings.splice(ring,1);
   else ring++;
   if(ring===rings.length)ring=0;
  }
  byRoute.clear();
  const beat=graph.tempo>0?limit(60000/graph.tempo,380,650):520;
  const beats=[8,6,9,7,8,6];
  let slot=0;
  for(const i of selected){
   const band=graph.mounted.get(graph.records[i].depth);
   const route=band?.lines.querySelector('[data-line="'+i+'"] .route');
   if(!route)continue;
   const light=pulses[slot]??=createLight();
   assign(light,i,route);
   const period=Math.round(beat*beats[slot]);
   if(light.parentNode!==band.group||+light.dataset.period!==period){
    light.dataset.period=period;
    const phase=(slot+.25+.5*Math.random())/count;
    light.elapsed=Math.round(period*phase);
    light.style.animationDelay=-light.elapsed+'ms';
    light.style.animationDuration=period+'ms';
    if(light.parentNode!==band.group)band.group.prepend(light);
   }
   slot++;
  }
  while(pulses.length>slot)pulses.pop().remove();
 }
 function visibility(){
  if(asleep())effects.pause();
  app.classList.toggle('sleeping',asleep());
  if(!asleep()&&deferred)paint();
  else scheduleLights();
 }
 // WebKit puede omitir pointercancel y gestureend al cubrir o girar la
 // ventana. Soltar también la barra para aceptar el reloj del proveedor.
 function interruptGestures(){
  cancelMapGestures();
  myOrbit.releaseAll();
  releaseSeekBar();
  idleOrbit.releaseHeld();
 }
 let landscape=viewport.innerWidth>viewport.innerHeight;
 window.addEventListener('resize',()=>{
  readViewport();
  const next=viewport.innerWidth>viewport.innerHeight;
  if(next!==landscape){landscape=next;interruptGestures()}
 });
 window.addEventListener('orientationchange',interruptGestures);
 function pageVisibility(){
  const hidden=away||frozen||nativeCovered||!!document.hidden;
  if(hidden===backgrounded)return;
  backgrounded=hidden;
  if(!hidden)readViewport();
  app.classList.toggle('backgrounded',hidden);
  visibility();
  // Suspender solo el dibujo. El proveedor, PiP y el reloj de la canción
  // siguen recibiendo sus propios eventos de reproducción.
  mapVisibility(hidden);
  idleOrbit.visibility(hidden);
  if(hidden)interruptGestures();
  loopMotion.visibility(hidden);
  scheduleLyricAffinity.visibility(hidden);
 }
 app.classList.toggle('backgrounded',backgrounded);
 visibility();
 document.addEventListener('visibilitychange',pageVisibility);
 window.addEventListener('pagehide',()=>{away=true;pageVisibility()});
 window.addEventListener('pageshow',()=>{away=false;pageVisibility()});
 document.addEventListener('freeze',()=>{frozen=true;pageVisibility()});
 document.addEventListener('resume',()=>{frozen=false;pageVisibility()});
 // Reenlazar el destello al trayecto móvil del loop si cambió su presupuesto.
 function preferences(){
  reduceMotion=reduced.matches;
  loopMotion.release();paint();loopMotion.project();
 }
 // Una hoja de UIKit puede tapar WebKit sin ocultar la página. Mantener
 // independientes la escena, la visibilidad real y la reproducción en PiP.
 document.addEventListener('sonexo:ios:display',({detail})=>{
  if(typeof detail?.covered!=='boolean'||typeof detail.saving!=='boolean')return;
  const before=saving();
  nativeCovered=detail.covered;
  lowPower=detail.saving;
  pageVisibility();
  if(before!==saving())preferences();
 });
 for(const source of [reduced,compactView,reducedData]){
  source?.addEventListener?.('change',preferences);
 }
 // Los cambios de latencia o velocidad de red no cambian el mapa.
 let saveData=device.connection?.saveData;
 device.connection?.addEventListener?.('change',()=>{
  if(saveData===device.connection.saveData)return;
  saveData=device.connection.saveData;
  preferences();
 });
 function playing(){app.classList.toggle('audible',isRunning())}
 audio.addEventListener('playing',playing);
 audio.addEventListener('pause',playing);
 audio.addEventListener('ended',playing);
 let lastX=0,lastY=0;
 return {
  orient,advanceLights,surface,updateEffects,sampleEffects,refreshParticles,
  get particles(){return !!renderer?.paint},
  setFlight(on){
   flying=on;
   visibility();
  },
  holdMap(on){
   if(on===mapHeld)return;
   mapHeld=on;
   visibility();
   loopMotion.project();
  },
  setOrbit(on){
   // Al entrar o salir de Mi Órbita cambia el escenario visible, incluso
   // cuando el reloj automático todavía está esperando el primer gesto.
   if(on===orbiting)return scheduleLights();
   orbiting=on;
   if(!on)surface?.clear();
   app.classList.toggle('orbitMoving',on);
   scheduleLights();
  },
  get suspended(){return asleep()},
  get backgrounded(){return offscreen()},
  get enabled(){return active()},
  get lightweight(){return compact()||graph?.w<681},
  get limited(){return limited||saving()},
  get saving(){return saving()},
  refreshLights(){if(offscreen())deferred=true;else if(pulses.length)syncLights(this.lightweight)},
  get lights(){return pulses},
  lightFor:i=>byRoute.get(i),
  move(x,y){
   const dx=Math.round(limit(x*.045,-34,34)),dy=Math.round(limit(y*.045,-22,22));
   if(dx===lastX&&dy===lastY)return;
   lastX=dx;lastY=dy;
   background.style.transform=dx||dy?'translate3d('+dx+'px,'+dy+'px,0)':'';
  },
  setEnabled(value){allowed=!!value;save('stillMap',!allowed);preferences()},
  refresh:paint
 };
})();
function refreshMotion(){motion.refresh()}

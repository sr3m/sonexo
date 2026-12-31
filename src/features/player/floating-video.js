// Solo se mueve la superficie visible. El iframe nunca cambia de padre.
const floatingVideo=(()=>{
 const dock=$('youtubeDock'),group=$('mediaDock'),handle=$('youtubeDrag'),restore=$('youtubeMaximize');
 let active=false,drag=null,layoutFrame=0,shared=false;
 const positions=new Map();
 const desktop=window.matchMedia?.('(min-width:681px) and (min-height:501px)');
 const reader=$('lyricDock'),transport=$('transportDock'),player=$('player');
 let detached=false,inPlayer=false,free=false,sizing=null;
 const sizes=new Map();
 function fitSize(width,height,paired){
  const view=window.visualViewport;
  const maxH=(view?.height??window.innerHeight)-8;
  const maxW=(view?.width??window.innerWidth)-8;
  // Dejar al menos 120 px de letra tras las barras y el video 16:9.
  const overhead=window.innerHeight<=680?168:216;
  const w=limit(width,paired?332:280,paired?Math.min(maxW,(maxH-overhead)*16/9):maxW);
  const h=limit(height,paired?overhead+Math.max(200,w*9/16):140,maxH);
  return {w,h};
 }
 function applySize(el,size){
  if(!size){
   // El ancho automático acompaña a la barra mientras no se redimensione a mano.
   const width=el===reader&&free&&(transport?.offsetWidth||player?.getBoundingClientRect?.().width);
   if(width)el.style.width=width+'px';
   else el.style.removeProperty('width');
   el.style.removeProperty('height');return;
  }
  const {w,h}=fitSize(size.w,size.h,el===group);
  el.style.width=w+'px';el.style.height=h+'px';
 }
 function bindSize(button){
  const direction=button.classList.contains('left')?-1:1;
  function adjust({area,rect},dx,dy){
   const size=fitSize(area.miniW+dx*direction,area.miniH+dy,area.el===group);
   sizes.set(area.el,size);
   applySize(area.el,size);
   const dw=size.w-area.miniW,dh=size.h-area.miniH;
   move({...area,width:Math.max(0,area.width-dw),height:Math.max(0,area.height-dh)},
    rect.left-(direction<0?dw:0),rect.top);
  }
  button.onpointerdown=e=>{
   if(sizing||drag||e.button!==0||!e.isPrimary)return;
   button.setPointerCapture(e.pointerId);
   sizing={...currentPoint(),id:e.pointerId,handle:button,x:e.clientX,y:e.clientY};
  };
  button.onpointermove=e=>{
   const state=sizing;
   if(!state||state.id!==e.pointerId)return;
   state.dx=e.clientX-state.x;state.dy=e.clientY-state.y;
   if(!state.moved&&Math.hypot(state.dx,state.dy)<4)return;
   state.moved=true;
   if(!state.frame)state.frame=requestAnimationFrame(()=>{
    state.frame=0;
    adjust(state,state.dx,state.dy);
   });
  };
  button.onpointerup=e=>{
   if(sizing?.id!==e.pointerId)return;
   if(sizing.frame)adjust(sizing,e.clientX-sizing.x,e.clientY-sizing.y);
   cancel();resize();
  };
  button.onlostpointercapture=button.onpointercancel=e=>{if(sizing?.id===e.pointerId){cancel();resize()}};
  const reset=()=>{sizes.delete(surface());positions.delete(mode());resize()};
  button.ondblclick=reset;
  button.onclick=e=>{if(!e.detail)reset()};
  button.onkeydown=e=>{
   const n=e.shiftKey?48:12;
   const delta={ArrowLeft:[-n,0],ArrowRight:[n,0],ArrowUp:[0,-n],ArrowDown:[0,n]}[e.key];
   if(!delta)return;
   e.preventDefault();e.stopPropagation();
   adjust(currentPoint(),...delta);
  };
 }
 function labels(){
  if(!desktop)return;
  for(const [id,title,icon] of [
   ['youtubeSize',desktop.matches?tr('Separar video','Pop out video'):tr('Minimizar video','Minimize video'),desktop.matches?'detach':'shrink'],
   ['youtubeMaximize',desktop.matches?tr('Acoplar al reproductor','Dock in player'):tr('Ampliar video','Expand video'),desktop.matches?'shrink':'full']
  ]){
   const button=$(id);
   button.title=title;button.setAttribute('aria-label',title);button.innerHTML=ic(icon);
  }
 }
 function layout(){
  // Mientras el panel ocupa parte de la pantalla, acoplar el mismo visor.
  // Conservar la elección del oyente para cuando vuelva al mapa.
  const mini=shared&&desktop ? !desktop.matches : active;
  detached=!!(desktop?.matches&&mini);
  inPlayer=!!(transport&&desktop&&!desktop.matches&&mini);
  dock.classList.toggle('detached',detached);
  dock.classList.toggle('floating',mini&&!detached);
  dock.classList.toggle('inPlayer',inPlayer);
  restore.hidden=!mini;
  if(!desktop)return;
  free=desktop.matches&&!mini&&!reader.hidden&&(shared||dock.hidden||!!$('youtubeFrame').querySelector('iframe'));
  reader.classList.toggle('freeLyrics',free);
  applySize(reader,free&&!shared&&sizes.get(reader));
  applySize(group,detached&&!reader.hidden&&sizes.get(group));
  const grip=$('lyricDrag');
  if(grip)grip.disabled=shared||!(free||detached);
  if(!free||shared)reader.style.removeProperty('transform');
  if(detached||free||inPlayer)dock.style.removeProperty('transform');
  if(!detached&&group?.style.transform&&!group.offsetWidth)group.style.removeProperty('transform');
 }
 // En horizontal estrecho el video ocupa su propia celda, separado de la barra.
 function surface(){
  if(free)return reader;
  return detached||(!active&&group?.offsetWidth)?group:dock;
 }
 function mode(el=surface()){
  if(free)return 'lyrics';
  if(detached)return reader.hidden?'detached':'paired';
  if(active)return 'mini';
  return el===group?(window.innerWidth<=680?'phone':'full'):'widePhone';
 }
 function bounds(){
  const el=surface(),viewport=window.visualViewport;
  const styles=getComputedStyle(el);
  const inset=side=>Math.max(4,parseFloat(styles.getPropertyValue('--safe-'+side))||0);
  const left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0;
  const x=left+inset('left');
  let y=top+inset('top');
  const bottom=top+(viewport?.height??window.innerHeight)-inset('bottom');
  const right=left+(viewport?.width??window.innerWidth)-inset('right');
  // El logo y las flechas se mueven entre la cabecera y la barra móvil.
  // Medir al abrir, redimensionar o empezar un gesto, nunca al arrastrar.
  if(detached){
   const nav=$('home')?.closest?.('header,.bottom')?.getBoundingClientRect();
   if(nav?.height&&nav.bottom+8+el.offsetHeight<=bottom)y=Math.max(y,nav.bottom+8);
  }
  const width=Math.max(0,right-el.offsetWidth-x);
  const height=Math.max(0,bottom-el.offsetHeight-y);
  // En el teléfono se conserva el hueco del reproductor en la cuadrícula.
  const relative=styles.position==='relative';
  const origin=free&&styles.position==='absolute'?transport.getBoundingClientRect():null;
  const baseX=origin?origin.left+transport.clientLeft:relative?el.offsetLeft:0;
  const baseY=origin?origin.top+transport.clientTop:relative?el.offsetTop:0;
  return {el,x,y,width,height,origin,baseX,baseY,miniW:el.offsetWidth,miniH:el.offsetHeight};
 }
 function place(area,point){
  const {el,x,y,width,height,baseX,baseY}=area;
  const left=Math.round(x+width*point.x-baseX),top=Math.round(y+height*point.y-baseY);
  el.style.transform='translate3d('+left+'px,'+top+'px,0)';
 }
 function pointAt(area,left,top){
  return {x:area.width?limit((left-area.x)/area.width,0,1):0,
   y:area.height?limit((top-area.y)/area.height,0,1):0};
 }
 function move(area,left,top){
  const point=pointAt(area,left,top);
  positions.set(mode(area.el),point);
  place(area,point);
 }
 // Solo el usuario guarda una posición. Mientras tanto, seguir la barra
 // aunque cambie de tamaño al activar otra fuente de reproducción.
 function defaultLyrics(area){
  // Con video acoplado #player usa display: contents. La caja que
  // contiene el video y los controles es la referencia de la letra.
  const bar=area.origin||player?.getBoundingClientRect?.();
  if(!bar?.width)return place(area,{x:.5,y:.5});
  // Dentro del visor las traslaciones se aplican antes del zoom de TV.
  const width=area.origin?transport.offsetWidth:bar.width;
  place(area,pointAt(area,bar.left+(width-area.miniW)/2,bar.top-area.miniH-12));
 }
 // La miniatura nace fuera de los controles.
 function defaultMini(area){
  const left=area.x+area.width-8;
  let top=window.innerWidth<=680?Math.max(area.y+60,70):area.y+area.height-110;
  const bar=player?.getBoundingClientRect?.();
  if(bar?.width&&bar.right>left-8&&bar.bottom>top){
   top=Math.min(top,bar.top-area.el.offsetHeight-12);
  }
  place(area,pointAt(area,left,Math.max(area.y,top)));
 }
 function positionSurface(){
  if(shared){
   // Con video, el lector ya está anclado a la cuadrícula de la barra.
   if(free&&!transport.offsetWidth)defaultLyrics(bounds());
   return;
  }
  // Al abrir la letra debajo del video, respetar la posición del visor
  // sin sobrescribirla al mover la ventana conjunta.
  if(detached){
   const point=positions.get(mode(group))||positions.get('detached');
   if(point)place(bounds(),point);
   else group.style.removeProperty('transform');
   return;
  }
  const area=bounds(),point=positions.get(mode(area.el));
  if(area.el===group)dock.style.removeProperty('transform');
  if(point)place(area,point);
  else if(free)defaultLyrics(area);
  else if(active)defaultMini(area);
  else area.el.style.removeProperty('transform');
 }
 function resize(){
  if(sizing||layoutFrame||dock.hidden&&reader?.hidden&&!free)return;
  if(drag){drag.resizePending=true;return}
  layoutFrame=requestAnimationFrame(()=>{
   layoutFrame=0;
   if(sizing)return;
   // El aviso de tamaño puede preceder al primer movimiento del puntero.
   // Aplazarlo hasta soltar el asa conserva la captura y los límites del gesto.
   if(drag){drag.resizePending=true;return}
   layout();
   if(inPlayer||dock.hidden&&!free)return;
   positionSurface();
  });
 }
 function cancel(){
  if(sizing){
   const {frame,handle,id}=sizing;
   sizing=null;
   if(frame)cancelAnimationFrame(frame);
   if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  }
  if(!drag)return;
  const {id,handle,frame,resizePending}=drag;
  drag=null;
  if(frame)cancelAnimationFrame(frame);
  if(handle.hasPointerCapture(id))handle.releasePointerCapture(id);
  dock.classList.remove('dragging');
  if(resizePending)resize();
 }
 function currentPoint(){
  const area=bounds(),rect=area.el.getBoundingClientRect();
  return {area,rect,right:rect.left>area.x+area.width/2,bottom:rect.top>area.y+area.height/2};
 }
 function switchSide(){
  const {area,rect,right}=currentPoint();
  move(area,area.x+(right?0:area.width),rect.top);
 }
 function shiftCorner(){
  const {area,right,bottom}=currentPoint();
  move(area,area.x+(!bottom?area.width:0),area.y+(right?area.height:0));
 }
 function bindDrag(handle,onTap){
  handle.onpointerdown=e=>{
   if(sizing||drag||e.button!==0||!e.isPrimary)return;
   const {area,rect}=currentPoint();
   handle.setPointerCapture(e.pointerId);
   drag={handle,id:e.pointerId,area,startX:e.clientX,startY:e.clientY,left:rect.left,top:rect.top};
   dock.classList.add('dragging');
  };
  function slide(e,final=false){
   const state=drag;
   if(!state||state.id!==e.pointerId)return;
   const dx=e.clientX-state.startX,dy=e.clientY-state.startY;
   if(!state.moved&&Math.hypot(dx,dy)<4)return;
   if(!state.frame&&dx===state.dx&&dy===state.dy)return;
   state.moved=true;
   state.dx=dx;state.dy=dy;
   if(final)move(state.area,state.left+dx,state.top+dy);
   else if(!state.frame)state.frame=requestAnimationFrame(()=>{
    state.frame=0;
    move(state.area,state.left+state.dx,state.top+state.dy);
   });
  }
  handle.onpointermove=slide;
  handle.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   slide(e,true);
   const tap=!drag.moved;
   cancel();
   if(tap)onTap?.();
  };
  handle.onpointercancel=handle.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancel()};
  if(onTap)handle.onclick=e=>{if(!e.detail)onTap()};
  handle.onkeydown=e=>{
   const step=e.shiftKey?48:12;
   const offset={ArrowUp:[0,-step],ArrowDown:[0,step],ArrowLeft:[-step,0],ArrowRight:[step,0]}[e.key];
   if(!offset)return;
   e.preventDefault();e.stopPropagation();
   const {area,rect}=currentPoint();
   move(area,rect.left+offset[0],rect.top+offset[1]);
  };
 }
 bindDrag(handle,shiftCorner);
 function closeLyrics(){
  if(sizing||drag&&drag.handle!==handle)cancel();
  positions.delete('lyrics');
  positions.delete('paired');
  sizes.delete(reader);
  sizes.delete(group);
  resize();
 }
 function bindLyrics(grip){
  bindDrag(grip);
  for(const button of reader.querySelectorAll('.readerSize'))bindSize(button);
  resize();
 }
 function listen(on){
  const method=on?'addEventListener':'removeEventListener';
  window[method]('resize',resize);
  window[method]('blur',cancel);
  window.visualViewport?.[method]('resize',resize);
  window.visualViewport?.[method]('scroll',resize);
 }
 function sharePanel(on){
  // Un submenú más ancho puede desplazar la barra sin redimensionarla.
  if(shared===on){if(on&&free)positionSurface();return}
  cancel();
  shared=on;
  transport.classList.toggle('panelPlayer',on);
  layout();
  // Un desplazamiento sin cambio de ancho no dispara ResizeObserver.
  if(!inPlayer&&(!dock.hidden||free))positionSurface();
 }
 function set(on){
  if(on===active)return;
  active=on;
  cancel();
  if(layoutFrame)cancelAnimationFrame(layoutFrame);
  layoutFrame=0;
  layout();
  dock.style.removeProperty('transform');
  if(!group)listen(on);
  if(inPlayer)return;
  if(on)positionSurface();
  else if(free)resize();
  else if(group&&positions.has(mode()))positionSurface();
 }
 function show(){
  // Solo elegir el tamaño al abrir el visor. Los cambios de pista,
  // reintentos y transiciones a pantalla completa conservan la elección.
  if(dock.hidden&&desktop&&!desktop.matches)set(true);
  dock.hidden=false;
 }
 labels();
 desktop?.addEventListener?.('change',()=>{
  labels();
  // El modo acoplado corresponde a botones distintos en cada interfaz.
  if(!dock.hidden&&$('youtubeFrame').querySelector('iframe'))set(!desktop.matches);
  resize();
 });
 if(group){
  listen(true);
  // Una letra larga y una rotación del dispositivo cambian los límites.
  if(window.ResizeObserver){
   const observer=new ResizeObserver(resize);
   observer.observe(group);observer.observe(dock);
   const map=$('stage')?.parentElement;
   if(map)observer.observe(map);
   if(reader)observer.observe(reader);
   if(desktop&&transport)observer.observe(transport);
   if(desktop&&player)observer.observe(player);
  }
 }
 return {show,set,sharePanel,switchSide,bindLyrics,closeLyrics,resize,labels,
  get shared(){return shared},get active(){return shared?inPlayer:active},get inPlayer(){return inPlayer},get interacting(){return !!(drag||sizing)}};
})();

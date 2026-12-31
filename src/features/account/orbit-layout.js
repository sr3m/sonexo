const orbitTabs=['albums','songs','genres','artists'];
// El encuadre se recupera en bloque para no mezclar coordenadas incompletas.
function validOrbitView(view){
 return orbitTabs.includes(view?.kind)&&
  view.width>0&&view.height>0&&view.zoom>0&&view.time>=0&&view.cameraTime>=0&&
  [view.zoom,view.panX,view.panY,view.width,view.height,view.yaw,view.pitch,view.shear,view.time,view.cameraTime]
   .every(n=>Number.isFinite(n)&&Math.abs(n)<1e9);
}

// classList.toggle necesita un booleano explícito incluso en las hojas
// sin miembros, o invertiría el resaltado cada vez que entra una portada.
function orbitSounding(row,key){
 return !!key&&(row.key===key||!!row.members?.some(r=>r.key===key));
}

// La escucha puede cambiar el orden de los planetas. Resolver por grabación
// también cuando el nodo queda fuera de la pantalla o cambia de grupo.
function orbitPlaybackTarget(key,groups,arms){
 const index=groups.findIndex(row=>orbitSounding(row,key));
 if(index>=0)return {index};
 if(arms)for(const [index,arm] of arms){
  const moon=arm.findIndex(spot=>spot.row.key===key);
  if(moon>=0)return {index,moon,spot:arm[moon]};
 }
}

function orbitPlaybackFrame(from,spot,elapsed,compact,maxZoom){
 const t=Math.min(1,Math.max(0,elapsed/620));
 const blend=t*t*(3-2*t);
 // Una luna exterior desaparece al plegarse su franja. Acercar la
 // cámara hasta la escala en la que todavía se ve completa.
 const goal=spot&&!spot.local?Math.min(.74,.91-.09*spot.layer):
  Math.min(maxZoom,Math.max(from.zoom,spot?2.2:compact?1.55:1.8));
 return {blend,zoom:from.zoom+(goal-from.zoom)*blend};
}

// Seguir el avance de la canción. En fragmentos cortos el recorrido es menor.
function personalOrbitZoom(base,zoom,dt,amount,duration,mobile,minimum){
 amount*=Math.min(1,duration/100);
 const far=Math.max(minimum,base*(mobile?.50:.65));
 const target=base+(far-base)*amount;
 // Entrar a media pista, adelantar o volver del fondo no debe dar un salto.
 const step=base*.018*dt;
 return zoom+Math.max(-step,Math.min(step,target-zoom));
}

// Reservar el mayor contraste para las afinidades altas. Al enfocar una
// canción, iluminar sus lazos sin perder las diferencias entre ellos.
function orbitBondOpacity(score,inspecting){
 const affinity=Math.max(0,Math.min(1,score/24));
 return (inspecting ? .32:.14)+.64*affinity**1.5;
}

// Una órbita inclinada por canción. El eje menor y la distancia al plano
// de la portada son las dos proyecciones de la misma coordenada.
function satellitePlane(parent,turn,pitch){
 const tilt=.83+.09*Math.sin(parent*2.4+pitch);
 const angle=.39*Math.sin(parent*2.4+.8+turn);
 return {angle,cos:Math.cos(angle),sin:Math.sin(angle),ratio:Math.cos(tilt),depth:Math.sin(tilt)};
}
function satellitePoint(plane,radius,theta,out={}){
 const x=radius*Math.cos(theta),t=Math.sin(theta),y=radius*t*plane.ratio;
 out.x=x*plane.cos-y*plane.sin;
 out.y=x*plane.sin+y*plane.cos;
 out.z=t*plane.depth;
 return out;
}

// La cámara, la guía y cada luna comparten el mismo centro proyectado.
function orbitMoonPoint(center,plane,radius,turn,index,count,out){
 // Each moon owns its projection. Never reuse the parent or a sibling.
 const point=satellitePoint(plane,radius,turn+index*2*Math.PI/count,out);
 point.x+=center.x;
 point.y+=center.y;
 point.depth=point.z;
 return point;
}

// Las sugerencias de una sola canción ocupan a lo sumo tres elipses
// adicionales. Cada capa aparece cuando la anterior deja sitio.
function orbitSystemLayers(count,span,scale){
 const capacities=span<105?[6,9,12]:span<165?[9,14,18]:[10,16,22];
 const layers=[];
 for(let i=0,start=0;i<capacities.length&&start<count;i++){
  const end=Math.min(start+capacities[i],count);
  const target=.73**(i+1);
  const opacity=orbitReveal(scale,[.92,.67,.49][i],target);
  const radius=span*Math.min(1.06,scale+(i+1)*(.105+.31*scale));
  layers.push({start,end,target,opacity,radius,level:i+1});
  start=end;
 }
 return layers;
}

// Dos radios que giran en sentidos opuestos suman (rx·cos t, ry·sin t).
// El último giro mantiene la portada vertical. El navegador interpola la
// vuelta completa sin que JS mida ni recoloque las lunas en cada cuadro.
function orbitMoonFrames(rx,ry,angle){
 const sum=(rx+ry)/2,diff=(rx-ry)/2;
 return [angle,angle-2*Math.PI].map(t=>({
  transform:'translate(-50%,-50%) rotate('+t+'rad) translateX('+sum+'px) '+
   'rotate('+(-2*t)+'rad) translateX('+diff+'px) rotate('+t+'rad)'
 }));
}

// Coordenadas relativas al centro del cielo. En vertical, reservar la
// primera fila al sol y su botón para aprovechar todo el ancho de la elipse.
function orbitSystemLayout(w,height){
 const compact=w>=520&&height<300;
 const stacked=w<600&&!compact;
 const h=Math.max(height,stacked?294:138);
 const sun=stacked?Math.min(88,h*.16):Math.min(136,w*.115,Math.max(56,h*.22));
 const head=stacked?sun+32:0,foot=compact?0:Math.min(92,h*.21);
 const available=h-head-foot;
 const rx=Math.min(stacked?w*.35:compact?w*.18:w*.215,available*.62,330);
 const ry=Math.min(rx*(stacked?1.05:.77),available*.37);
 const size=Math.min(204,rx*.73,ry*.94);
 const x=stacked?0:compact?w*.065:rx*.16,y=(head-foot)/2;
 // Dejar la luna del extremo izquierdo al alcance del puntero en ventanas bajas.
 const separation=Math.max(210,rx*1.06+size/4+sun/2+8);
 const sx=stacked?-Math.min(85,w*.21):compact?Math.max(154+sun/2-w/2,x-separation):x-1.76*rx;
 const sy=stacked?(head-h)/2:y;
 // El lazo comparte los dos centros y se curva hacia el hueco entre lunas.
 const dx=sx-x,dy=sy-y;
 const path='M'+dx+' '+dy+'Q'+(dx*.54+dy*.26)+' '+(dy*.5+dx*.32)+' 0 0';
 return {stacked,compact,h,sun,rx,ry,size,x,y,sx,sy,path};
}

// La profundidad de la luna se mide respecto a su sistema. En los
// extremos del campo y a pocos píxeles basta un disco de luz sin imagen.
function orbitDefocus(spot,zoom){
 const {point,layer,width,row,via}=spot;
 const z=row.satellite?via.point.depth+point.z*.52:point.depth;
 const distance=orbitReveal(zoom,.78,.36);
 const blur=depthOfField(z*1.55);
 const small=row.satellite?orbitReveal(width,12,6):orbitReveal(width,14,6)*.42;
 return Math.max(blur,small*distance,Math.min(1,(layer-1)*.19)*distance);
}

// Dar más espacio a los sistemas interiores sin arrastrar los de los
// bordes fuera de la pantalla.
function orbitLane(radius,spread){
 return radius+spread*Math.max(0,1.6-radius)*2.3;
}

// Distribuir por vueltas completas para que las canciones nuevas no caigan
// en el mismo ángulo que las del anillo anterior.
function orbitBearing(i,total){
 let count=8,band=0;
 while(i>=count){
  i-=count;total-=count;count+=4;band++;
 }
 // Desfasar media celda de la vuelta anterior. Si solo quedan dos
 // canciones, media celda de la nueva vuelta las alinearía con el centro.
 return (i*2*Math.PI/Math.min(count,total)+band*Math.PI/(count-4))%(2*Math.PI);
}

// Al desplazar colecciones grandes, priorizar las portadas cercanas al
// centro de la ventana y conservar siempre la que tiene el foco.
const orbitWindowSize=24;
// La vista lejana conserva los centros, la intermedia agrupa las lunas
// en puntos y la cercana recupera las portadas. Una colección grande
// necesita más separación antes de mostrar las mismas recomendaciones.
function orbitMoonDetail(zoom,total){
 const crowd=Math.min(1,Math.max(0,(total-8)/(2*orbitWindowSize)));
 const cutoff=.40+.18*crowd;
 return zoom<=cutoff?0:zoom<=cutoff+.18?1:2;
}

// Reservar dos ventanas de portadas al nivel inicial. Los sistemas
// próximos al centro y las canciones activas tienen prioridad adicional.
function orbitCoverLimit(zoom,total,small){
 if(zoom>1.05)return total;
 const windows=small&&orbitMoonDetail(zoom,total)===0?1:2;
 return Math.min(total,orbitWindowSize*windows);
}

// Solo un panel lateral que cubra toda la altura oculta una franja
// completa. Las hojas móviles dejan cielo visible arriba o abajo.
function orbitPanelEdge(panel,right,w,h){
 if(!panel||panel.left<=0||panel.right<w||panel.top>0||panel.bottom<h)return Infinity;
 return right-(w-panel.left);
}

function orbitMoonVisible(spot,scene,inspecting,current,next){
 const {row}=spot;
 return scene.moonDetail>0||inspecting||(!spot.local&&!row.satellite)||
  row.key===current||row.key===next||spot===scene.target||row===scene.activeElement?.orbitItem;
}

function orbitWindow(slots,x,y,w,h,focus){
 const rank=slots.map(({x:px,y:py},i)=>({i,d:i===focus?-1:((px+x)/w)**2+((py+y)/h)**2}));
 return rank.sort((a,b)=>a.d-b.d).slice(0,orbitWindowSize).map(r=>r.i).sort((a,b)=>a-b);
}

const orbitLayersCount=6,orbitTwist=.39;

// Solo los centros nuevos ocupan posiciones en los brazos. Cada luna
// mantiene el índice de su elipse, independientemente del nivel de zoom.
function orbitArms(systems,total){
 const bands=Array.from({length:orbitLayersCount},()=>[]),arms=new Map();
 for(const [parent,{near,outer}] of systems){
  const arm=near.map((row,index)=>({row,index,local:true,layer:0}));
  arms.set(parent,arm);
  const centers=new Map();
  for(const row of outer){
   const {layer,satellite}=row,via=centers.get(row.from);
   const spot={row,layer,via,local:false};
   if(satellite)spot.index=via.moons++;
   else{
    spot.moons=0;
    centers.set(row,spot);
    bands[layer].push(spot);
   }
   arm.push(spot);
  }
 }
 // Conservar el orden de las raíces, también cuando una se bifurca.
 // Distribuir cada generación en su propia vuelta para que los sistemas
 // queden separados incluso si una sola favorita aporta toda la música.
 for(const band of bands){
  if(!band.length)continue;
  const origin=s=>s.via?.angle??orbitBearing(s.row.parent,total);
  band.sort((a,b)=>origin(a)-origin(b));
  const step=2*Math.PI/band.length;
  const start=band.reduce((sum,s,i)=>sum+origin(s)-step*i,0)/band.length;
  for(const [i,spot] of band.entries()){
   spot.index=i;
   spot.count=band.length;
   spot.jitter=.12*Math.sin(2.4*i+spot.layer*2);
   spot.angle=start+step*i+orbitTwist+spot.jitter*.42;
  }
 }
 return arms;
}

// En cada portada, una dirección radial y una tangente proyectadas por
// la misma cámara. Los ramales comparten ambas incluso al inclinar el disco.
function spiralPoint(bearing,turn,radius,rx,ry,camera,depth=0){
 const angle=bearing+turn,epsilon=.025;
 const point=orbitProject(angle,radius,rx,ry,camera,depth);
 const side=orbitProject(angle+epsilon,radius,rx,ry,camera,depth);
 point.radius=radius;
 point.angle=angle;
 point.bearing=bearing;
 point.ux=point.x/radius;point.uy=point.y/radius;
 point.tx=(side.x-point.x)/epsilon;point.ty=(side.y-point.y)/epsilon;
 return point;
}
function spiralOrigin(point,rx,ry,camera){
 const sweep=Math.min(1.35,.95*point.radius);
 const start=orbitProject(point.angle-sweep,1,rx,ry,camera);
 return {x:0,y:0,ux:start.x,uy:start.y,tx:0,ty:0,radius:0,
  angle:point.angle-sweep,bearing:point.bearing-sweep};
}
function orbitHandles(a,b,peer=false,mix=1){
 // Elegir el lado del arco con los ángulos de reposo, para que una
 // oscilación entre planetas opuestos nunca invierta el trazo.
 const turns=Math.round((b.bearing-a.bearing)/(2*Math.PI));
 const delta=b.angle-a.angle-turns*2*Math.PI;
 const dr=b.radius-a.radius;
 // Los lazos entre canciones personales siguen la elipse. Al salir
 // hacia una luna, favorecer la tangente de la espiral compartida.
 const bend=Math.min(.48,Math.abs(delta)*.8);
 const sweep=peer?delta:delta+.55*Math.max(-bend,Math.min(bend,.92*dr-delta));
 const k=4/3*Math.tan(sweep/4)*mix,r=dr*mix/3;
 return [
  {x:a.x+r*a.ux+k*a.tx,y:a.y+r*a.uy+k*a.ty},
  {x:b.x-r*b.ux-k*b.tx,y:b.y-r*b.uy-k*b.ty}
 ];
}

function orbitReveal(zoom,start,end){
 const t=Math.max(0,Math.min(1,(start-zoom)/(start-end)));
 return t*t*(3-2*t);
}

// Cada sistema exterior aparece junto a sus lunas y su enlace.
function orbitBandLight(zoom,layer,unfold){
 if(!layer)return unfold;
 return Math.min(unfold,orbitReveal(zoom,1.01-layer*.09,.91-layer*.09));
}

// El nombre accesible ya está en el botón. Materializar el rótulo visual
// al mostrarlo por primera vez, sea por foco, puntero, reproducción o espacio.
function orbitMoonLabel(moon){
 if(moon.hasLabel)return;
 const row=moon.orbitItem;
 const label=document.createElement('span'),artist=document.createElement('small');
 label.className='orbitLabel';
 artist.textContent=row.v.artist;
 label.append(row.name,artist);
 moon.append(label);
 moon.hasLabel=true;
}

// Solo rotular los cruces principales que tienen espacio. Todas las
// medidas proceden de la proyección, sin consultar la geometría del DOM.
function orbitCaptions(candidates,covers,view,panY){
 const captions=[];
 for(const {x,y,r,slot,above} of candidates){
  const cy=y+(above?-1:1)*(r+14);
  const clear=captions.length<12&&x>view.left+70&&x<view.right-70&&Math.abs(cy+panY)<view.h/2-12&&
   !covers.some(c=>Math.abs(c.y-cy)<c.r+11&&Math.abs(c.x-x)<c.r+66)&&
   !captions.some(c=>Math.abs(c.y-cy)<24&&Math.abs(c.x-x)<136);
  if(clear)captions.push({x,y:cy});
  if(slot.caption!==clear){
   if(clear&&slot.moon)orbitMoonLabel(slot.moon);
   slot.caption=clear;
   slot.classList.toggle('caption',clear);
  }
 }
}

// En 2D usar la textura precalculada. En 3D cargar el proyector solo
// cuando se alcanza la zona de polvo y pintar el último encuadre.
function orbitDust(compact,curved=false){
 const sheet=document.createElement(curved?'canvas':'img');
 sheet.className='orbitDust';
 sheet.curved=curved;
 // La última franja necesita más margen en 3D por la perspectiva.
 sheet.reach=curved?.38:.43;
 sheet.compact=compact;
 sheet.side=compact?384:640;
 sheet.width=sheet.height=sheet.side;
 if(curved){
  sheet.setAttribute('aria-hidden','true');
  loadOrbitDust().then(module=>{
   sheet.paint=module.default(sheet,orbitSample);
   if(sheet.parentNode)sheet.paint(sheet.scene,sheet.angle);
  }).catch(()=>{
   sheet.paint=null;
   sheet.style.background='center / 100% 50% no-repeat url("/assets/orbit-dust-'+sheet.side+'.webp")';
  });
  return sheet;
 }
 sheet.alt='';
 sheet.decoding='async';
 sheet.draggable=false;
 sheet.onerror=()=>{
  sheet.onerror=null;
  sheet.src='/assets/nebula-mist.webp';
 };
 sheet.src='/assets/orbit-dust-'+sheet.side+'.webp';
 return sheet;
}

// La cámara conserva 36 px de lunas fuera del visor. Si el nuevo encuadre
// cabe en ese margen, el pellizco puede reutilizar la proyección anterior.
function orbitPreviewFits(scene,zoom,x,y,w,h){
 if(!scene)return false;
 if(scene.songCount&&orbitMoonDetail(zoom,scene.songCount)!==scene.moonDetail)return false;
 // En la apertura también cambia el radio de las órbitas interiores.
 // Limitar la reutilización para que el despliegue siga al pellizco.
 if(scene.opening){
  if(zoom<=.8||zoom>=.91||Math.abs(zoom-scene.zoom)>.012)return false;
 }else if(!scene.overview||zoom>.8)return false;
 const ratio=zoom/scene.zoom;
 if(ratio<.88||ratio>1.18)return false;
 const margin=24*ratio;
 const fits=(offset,span)=>Math.abs(offset)+Math.max(0,1-ratio)*span/2<=margin;
 return fits(x-scene.x*ratio,w)&&fits(y-scene.y*ratio,h);
}

// En el zoom musical, reutilizar solo desplazamientos angulares pequeños.
// Al detener el zoom se vuelve a proyectar incluso en el mismo nivel.
function orbitOpeningFrame(scene,zoom,time,yaw,pitch){
 return !!scene?.opening&&scene.zoom!==zoom&&Math.abs(time-scene.time)<.045&&
  Math.abs(yaw-scene.yaw)+Math.abs(pitch-scene.pitch)<.004;
}

// El reloj de la cámara mueve los controles y sus curvas juntos.
// El polvo tiene su propia deriva lenta en CSS, independiente del tempo.
function orbitDrift(world){
 const frames=[0,-2.2,0,2.2,0].map(a=>({rotate:a+'deg',easing:'ease-in-out'}));
 const animation=world.animate(frames,{duration:40000,iterations:Infinity});
 animation.pause();
 return [animation];
}

// El polvo 3D gira dentro de orbitWorld, en las mismas coordenadas que
// las curvas. El ángulo horizontal ya está incluido en la cámara.
function projectOrbitDust(dust,scene,panX,panY,ratio=1){
 if(!dust?.parentNode)return;
 const {edge,phase,rx,ry,projection,time}=scene;
 const angle=phase+planetMotion(time,0,0,Infinity).turn;
 const scale=edge/(dust.side*dust.reach);
 let transform='translate(-50%,-50%) ';
 if(dust.curved){
  dust.scene=scene;
  dust.angle=angle;
  dust.paint?.(scene,angle);
  transform+='scale('+rx*scale+','+ry*scale+')';
 }else{
  transform+='translate('+panX+'px,'+panY+'px) matrix('+projection.join(',')+
   ',0,0) scale('+rx*scale*ratio+','+ry*scale*ratio+') rotate('+angle+'rad)';
 }
 if(dust.lastTransform!==transform){
  dust.lastTransform=transform;
  dust.style.transform=transform;
 }
}

// Conservar la capa al acercarse para reutilizarla al volver a Descubrir.
function orbitAtmosphere(sky,planets,zoom,motion,simple=false,world=null){
 const level=Math.round(16*orbitReveal(zoom,.91,.36));
 const limited=motion.limited||simple;
 const compact=limited||motion.lightweight;
 const focus=limited||level<5?0:level<12?1:2;
 if(planets.focusLevel!==focus){
  planets.focusLevel=focus;
  planets.dataset.distance=focus;
 }
 if(!level){
  if(sky.dust?.parentNode)sky.dust.remove();
  return;
 }
 if(sky.dust?.compact!==compact||sky.dust.curved!==!!world){
  sky.dust?.remove();
  sky.dust=orbitDust(compact,!!world);
 }
 const dust=sky.dust;
 if(!dust.parentNode)(world||sky).prepend(dust);
 if(dust.level!==level){
  dust.level=level;
  dust.style.opacity=level/16;
 }
}

// Una sola ruta para las lunas pequeñas. Los centros conservan el
// acceso por teclado a sus ramas y la reproducción tiene prioridad.
function orbitAsDot(spot,zoom,lean,inspecting,current,next,simplified=false){
 const {row,local,width}=spot;
 return !inspecting&&!row.best&&row.key!==current&&row.key!==next&&(local||!!row.satellite)&&
  (simplified||zoom<=(lean?.68:.52)&&width<=(lean?16:13));
}

function orbitNearestDot(points,x,y){
 let best=null,distance=36;
 for(const point of points){
  const d=(point.x-x)**2+(point.y-y)**2;
  if(d<=distance){distance=d;best=point.row}
 }
 return best;
}

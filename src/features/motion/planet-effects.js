// La misma spline cerrada de la guía 3D. Las muestras intermedias se
// deslizan por el arco sin acortar las esquinas al reducir el detalle.
export function ringPoint(points,t){
 const n=points.length,pos=(t%1)*n,i=Math.floor(pos),u=pos-i;
 const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n],d=points[(i+2)%n];
 const sample=(a,b,c,d)=>b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
 return {x:sample(a.x,b.x,c.x,d.x),y:sample(a.y,b.y,c.y,d.y)};
}

// La vista plana no tiene guía dibujada. Interpolar los radios de las
// canciones directas permite cerrar la órbita incluso con solo dos.
export function flatRing(graph,scale){
 const {w,h,center,records,bands}=graph;
 const points=graph.planetTime&&graph.flatRing||bands[0].map(i=>records[i]);
 const knots=points.map(p=>{
  const x=(p.x-center.x)/w,y=(p.y-center.y)/h;
  return {angle:Math.atan2(y,x),r:Math.hypot(x,y)};
 }).sort((a,b)=>a.angle-b.angle);
 const first=knots[0];
 knots.push({angle:first.angle+tau,r:first.r});
 return t=>{
  const theta=t*tau,angle=theta-tau*Math.floor((theta-first.angle)/tau);
  let i=1;
  while(i<knots.length-1&&knots[i].angle<angle)i++;
  const a=knots[i-1],b=knots[i];
  const u=(angle-a.angle)/(b.angle-a.angle||1);
  const r=(a.r+(b.r-a.r)*u*u*(3-2*u))*scale;
  return {x:w*r*Math.cos(theta),y:h*r*Math.sin(theta)};
 };
}

const tau=2*Math.PI;

// Cada grano conserva su fase, deriva y color. Dos ondas lentas aportan
// variación continua, sin volver a sortear posiciones al pintar.
export function grain(random){
 const light=random()**3;
 return {
  start:random(),speed:.012+random()*.011,lane:random()+random()-1,
  phase:random()*tau,rate:.45+random()*.72,radius:Math.sqrt(.012+random()*1.84),light,
  tile:random()<.48?0:1+Math.floor(random()*3)
 };
}
export function grainPhase(star,time){
 // En pantalla +Y apunta hacia abajo. Restar el avance, igual que en
 // planetMotion. La oscilación nunca alcanza la velocidad de la órbita.
 const t=star.start-star.speed*time+.0018*Math.sin(star.phase+time*star.rate);
 return t-Math.floor(t);
}
export function grainCount(w,h,personal,scale=1){
 return personal?Math.round(Math.min(205,Math.max(58,w*h/8600))):
  Math.round(Math.min(560,Math.max(165,(w+h)*.17))*scale);
}

// Las portadas desvían el polvo localmente. El impulso lateral reparte
// el flujo en dos y se atenúa hasta cero al abandonar la vecindad.
export function bendGrain(p,bodies,nx,ny){
 let light=0;
 for(const body of bodies){
  const dx=p.x-body.x,dy=p.y-body.y,r=body.r+2;
  if(Math.abs(dx)>2.3*r||Math.abs(dy)>2.3*r)continue;
  const u=1-(dx*dx+dy*dy)/(2.3*r)**2;
  if(u<=0)continue;
  const force=u*u;
  p.x+=force*(.65*dx+nx*r*.93);
  p.y+=force*(.65*dy+ny*r*.93);
  light=Math.max(light,force);
 }
 return light;
}

// Compartir la tangente de la guía entre granos. El ancho del flujo
// sigue la normal en pantalla incluso en los extremos de una elipse.
function pathSamples(point){
 const n=160,points=Array.from({length:n},(_,i)=>point(i/n));
 for(let i=0;i<n;i++){
  const a=points[(i+n-1)%n],b=points[(i+1)%n];
  const dx=b.x-a.x,dy=b.y-a.y,length=Math.max(1,Math.sqrt(dx*dx+dy*dy));
  points[i].nx=dy/length;
  points[i].ny=-dx/length;
 }
 return points;
}
function mapBodies(graph,space,scale){
 const bodies=[];
 for(const [k,i] of graph.bands[0].entries()){
  const node=graph.records[i];
  if(space){
   const q=node.orbitPoint;
   if(q)bodies.push({x:q.x,y:q.y,r:node.s*q.size/2});
  }else{
   const q=graph.planetTime&&graph.flatRing?.[k]||node;
   bodies.push({x:(q.x-graph.center.x)*scale,y:(q.y-graph.center.y)*scale,r:node.s*scale/2});
  }
 }
 return bodies;
}

// Contraer el recorrido alrededor de la canción, no del visor. Separar
// ligeramente los tiempos de las hebras sin cambiar los dos extremos.
export function contractDust(p,cx,cy,fraction,lane){
 const r=fraction*(1+.38*lane*(1-fraction));
 p.x=cx+(p.x-cx)*r;
 p.y=cy+(p.y-cy)*r;
}

// Las curvas de la cámara ya incluyen el viaje de la próxima portada.
// Solo el plano 2D necesita convertirlas al espacio local del polvo.
export function dustCurve(d,center,scale,space){
 const p=Array.isArray(d)?d:d?.match(/-?[\d.]+(?:e[+-]?\d+)?/gi)?.map(Number);
 if(p?.length!==8)return;
 return space?p:p.map((v,i)=>(v-(i%2?center.y:center.x))*scale);
}
function dustRoutes(state,graph,path,scale,space,surface){
 const {lines}=graph.mounted.get(0);
 if(state.lines!==lines||state.space!==space){
  state.lines=lines;state.space=space;
  state.routes=Array.from(lines.querySelectorAll('.route'),el=>({el}));
  state.flights=[];
 }
 for(const route of state.routes){
  const d=surface?surface.geometry(route.el):route.el.getAttribute('d');
  const curve=route.curve=dustCurve(d,graph.center,scale,space);
  if(!curve)return;
  if(route.phase!=null)continue;
  // Localizar la salida en la spline una vez. En 3D un planeta puede
  // pasar por delante del disco, por lo que su ángulo no basta.
  let closest=Infinity;
  for(let j=0;j<path.length;j++){
   const r=(path[j].x-curve[6])**2+(path[j].y-curve[7])**2;
   if(r<closest){route.phase=j/path.length;closest=r}
  }
 }
 if(state.routes.length)return state.routes;
}
// Asignar cada grano a la rama anterior en sentido antihorario. Mantener
// esa elección durante el vuelo, aun al cruzar el comienzo de la spline.
export function dustFlight(routes,phase){
 let arc=1,route;
 for(const r of routes){
  const ahead=(r.phase-phase+1)%1;
  if(ahead<arc){arc=ahead;route=r}
 }
 return {route,arc};
}
// Una corriente estrecha en la cúbica se abre gradualmente en la órbita.
// Al terminar, conserva exactamente la fase, normal y deriva habituales.
export function travelDust(p,c,t,lane,blend){
 const u=1-t;
 const at=i=>u*u*u*c[i]+3*u*u*t*c[i+2]+3*u*t*t*c[i+4]+t*t*t*c[i+6];
 const dx=c[6]-c[0],dy=c[7]-c[1];
 const width=lane*t*15/Math.max(1,Math.sqrt(dx*dx+dy*dy));
 p.x+=(at(0)-dy*width-p.x)*(1-blend);
 p.y+=(at(1)+dx*width-p.y)*(1-blend);
}

function particleLayer(random){
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 if(!ctx)return;
 sheet.className='planetDust';
 sheet.setAttribute('aria-hidden','true');
 const stars=new Image(),grains=[];
 stars.src="./assets/planet-dust.webp";
 let last=null,time=0,guide,samples;
 function remove(){
  sheet.remove();
  guide=samples=null;
  last=null;
  sheet.width=sheet.height=0;
 }
 function paint(now,plane,graph,zoom,space,surface){
  if(!stars.naturalWidth)return !stars.complete;
  const sky=document.getElementById('orbitSky');
  const system=sky?.querySelector('#orbitSystem')?.dustView;
  const scene=sky?.scene,host=sky||plane;
  const ring=graph?.primaryRing,scale=Math.min(zoom,1);
  if(sky?!system&&!scene?.dustBodies:!plane.classList.contains('songMap')||!graph?.bands[0]?.length||
     !graph.mounted.has(0)||scale<.23||space&&!ring?.length){
   if(sheet.parentNode)remove();
   return false;
  }
  const reveal=!sky&&graph.loopReveal;
  const contraction=!sky&&plane.classList.contains('loopFading')?
   Number(graph.centerEl.style.getPropertyValue('--loop-out')):1;
  // Mientras solo queda la portada central basta limpiar una vez,
  // aunque el proveedor tarde en confirmar el comienzo de la canción.
  if(!contraction||reveal?.flow===0){
   if(last!==null)ctx.clearRect(0,0,sheet.width,sheet.height);
   last=null;
   return true;
  }
  const elapsed=last==null?0:now-last;
  // Aprovechar el mismo reloj para las trayectorias rápidas sin duplicar
  // la frecuencia habitual en superficies Retina de gran tamaño.
  const interval=sheet.width*sheet.height>3400000?45:reveal||contraction<1?15:30;
  if(last!==null&&sheet.parentNode===host&&elapsed<interval)return true;
  last=now;
  time+=Math.min(80,Math.max(0,elapsed))/1000;
  const w=sky?(system||scene.view).w:graph.w;
  const h=sky?(system||scene.view).h:graph.h;
  // Conservar los píxeles físicos de pantallas Retina, con límites de
  // área y de lado para no reservar superficies gigantes en monitores 5K.
  const ratio=Math.min(3,devicePixelRatio,Math.sqrt(10000000/(w*h)),6144/Math.max(w,h));
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(sheet.width!==width||sheet.height!==height||sheet.parentNode!==host){
   sheet.width=width;sheet.height=height;
  }else ctx.clearRect(0,0,width,height);
  if(sheet.style.width!==w+'px')sheet.style.width=w+'px';
  if(sheet.style.height!==h+'px')sheet.style.height=h+'px';
  const top=system?h/2+'px':'50%';
  if(sheet.style.top!==top)sheet.style.top=top;
  if(sheet.parentNode!==host)host.prepend(sheet);
  ctx.save();
  ctx.translate(width/2,height/2);
  ctx.scale(width/w,height/h);
  let path,bodies,detail=1;
  if(sky){
   // Mi Órbita usa todo el cielo, sin concentrar puntos en el Sol
   // ni agrandarlos durante el zoom de la cámara.
   bodies=system?system.planets():scene.dustBodies.map(p=>({
    x:p.x*scene.dustScale+scene.dustX,y:p.y*scene.dustScale+scene.dustY,r:p.r*scene.dustScale
   }));
  }else{
   bodies=mapBodies(graph,space,scale);
   if(space){
    ctx.translate(-graph.w/2,-graph.h/2);
    if(guide!==ring){
     guide=ring;
     samples=pathSamples(t=>ringPoint(ring,t));
    }
    path=samples;
    detail-=.4*Math.min(1,ring.reduce((z,p)=>Math.max(z,Math.abs(p.z)),0));
   }else{
    ctx.translate(0,(graph.center.y-graph.h/2)*scale);
    if(plane.classList.contains('flatOrbit'))ctx.transform(...graph.flatMatrix,0,0);
    path=pathSamples(flatRing(graph,scale));
   }
  }
  const spread=Math.min(48,Math.max(19,Math.min(w,h)*.058))*scale;
  const count=grainCount(w,h,!!sky,scale),opacity=sky ? .8 : detail*scale**.48;
  const routes=reveal&&dustRoutes(reveal,graph,path,scale,space,surface);
  const cx=space?w/2:0,cy=space&&!sky?h/2+(graph.center.y-h/2)*scale:0;
  while(grains.length<count)grains.push(grain(random));
  const p={x:0,y:0};
  for(let i=0;i<count;i++){
   const star=grains[i],wave=star.rate*time+star.phase;
   let phase=grainPhase(star,sky?time*.54:time);
   const drift=Math.sin(wave)*.13+Math.sin(wave*.63+star.start*tau)*.09;
   let nx,ny,stream=0;
   if(sky){
    const radius=star.radius+drift*.08;
    nx=Math.cos(phase*tau);ny=Math.sin(phase*tau);
    p.x=w*.5*radius*nx;p.y=h*.5*radius*ny;
   }else{
    let flight,travel,blend;
    if(routes){
     const f=(reveal.flow-.26*star.phase/tau)/.74;
     if(f<=0)continue;
     flight=reveal.flights[i]??=dustFlight(routes,phase);
     const step=Math.min(1,f/.64);
     travel=step+step*step*(1-step);
     const t=Math.min(1,Math.max(0,(f-.46)/.54));
     blend=t*t*(3-2*t);
     phase=(phase+flight.arc*(1-blend))%1;
     stream=1-blend;
    }else if(contraction<1){
     phase=(phase+1-(1-contraction)*(.06+.05*star.light))%1;
    }
    const at=phase*path.length,j=Math.floor(at),u=at-j;
    const a=path[j],b=path[(j+1)%path.length];
    nx=a.nx+(b.nx-a.nx)*u;ny=a.ny+(b.ny-a.ny)*u;
    const offset=(star.lane+drift)*spread;
    p.x=a.x+(b.x-a.x)*u+nx*offset;
    p.y=a.y+(b.y-a.y)*u+ny*offset;
    if(flight)travelDust(p,flight.route.curve,travel,star.lane,blend);
   }
   const side=star.lane<0?-1:1;
   const near=bendGrain(p,bodies,nx*side,ny*side);
   if(contraction<1)contractDust(p,cx,cy,contraction,star.lane);
   // Dar contraste sobre el trazo de color solo mientras lo recorren.
   const size=4.6+star.light*5.8+near*1.5+stream*2.6;
   const fade=Math.min(1,(count-i)/12);
   ctx.globalAlpha=fade*opacity*Math.min(1,(.49+.54*star.light+.33*near+.41*stream)*(.84+.16*Math.sin(2.3*wave)));
   ctx.drawImage(stars,star.tile*32,0,32,32,p.x-size/2,p.y-size/2,size,size);
  }
  ctx.restore();
  return true;
 }
 return {paint,remove};
}

// Agrupar por matiz une luces y sombras del mismo color. Las zonas
// neutras conservan un borde plateado en portadas en blanco y negro.
export function dominantTint(rgba){
 const bins=new Map();
 let best;
 for(let i=0;i<rgba.length;i+=4){
  const r=rgba[i],g=rgba[i+1],b=rgba[i+2],alpha=rgba[i+3]/255;
  if(alpha<.35)continue;
  const hi=Math.max(r,g,b),delta=hi-Math.min(r,g,b);
  const hue=hi===r?g-b:hi===g?b-r+2*delta:r-g+4*delta;
  const key=delta<14?18:(Math.round(hue*3/delta)+18)%18;
  const weight=alpha*(.13+delta/70)*(.25+hi/255);
  let bin=bins.get(key);
  if(!bin)bins.set(key,bin={score:0,r:0,g:0,b:0});
  bin.r+=r*weight;bin.g+=g*weight;bin.b+=b*weight;
  bin.score+=weight;
  if(!best||bin.score>best.score)best=bin;
 }
 if(!best)return;
 const {r,g,b,score}=best;
 if(Math.max(r,g,b)<score*12)return '#b9bdc8';
 const gain=218/Math.max(r,g,b);
 return 'rgb('+[r,g,b].map(v=>Math.round(28+v*gain)).join(',')+')';
}

function albumRims(app){
 const selector=':is(#plane.songMap .band .coverlink,#orbitPlanets > .orbitSong,#orbitSystem .orbitSong) > .art[data-art] > img:not(.previousCover)';
 const colors=new Map(),sample=document.createElement('canvas');
 sample.width=sample.height=16;
 const ctx=sample.getContext('2d',{willReadFrequently:true});
 function tint(img){
  const art=img.parentNode,src=img.currentSrc||img.src;
  if(!img.complete||!img.naturalWidth||!art||!src)return;
  let color=colors.get(src);
  // La misma portada puede llegar primero sin CORS en una luna y
  // después con permiso de lectura en el mapa. Guardar solo colores válidos.
  if(!color&&ctx&&(img.crossOrigin||src.startsWith(location.origin+'/')||src.startsWith('data:'))){
   try{
    ctx.clearRect(0,0,16,16);
    ctx.drawImage(img,0,0,16,16);
    color=dominantTint(ctx.getImageData(0,0,16,16).data);
   }catch{sample.width=16}
   if(color){
    if(colors.size>=128)colors.delete(colors.keys().next().value);
    colors.set(src,color);
   }
  }
  const old=art.querySelector('.albumRim');
  if(color){
   old?.remove();
   art.style.setProperty('--albumTint',color);
  }else{
   // Comprimir la portada ya cargada en un píxel de color. El navegador
   // lo muestra bajo una máscara sin leer ni exportar datos externos.
   const tile=old||document.createElement('canvas');
   tile.className='albumRim';
   tile.width=tile.height=1;
   const pen=tile.getContext('2d');
   if(!pen)return;
   pen.imageSmoothingQuality='high';
   pen.drawImage(img,0,0,1,1);
   art.style.setProperty('--albumTint','transparent');
   if(!old)art.append(tile);
  }
 }
 function loaded({target}){
  if(target.matches?.(selector))tint(target);
 }
 app.addEventListener('load',loaded,true);
 for(const img of app.querySelectorAll(selector))tint(img);
 return ()=>{
  app.removeEventListener('load',loaded,true);
  for(const tile of app.querySelectorAll('.albumRim'))tile.remove();
 };
}

// El encuentro se calcula en un eje local que después giramos en el cielo.
// La masa depende del volumen. El rebote pierde parte de la velocidad
// normal, pero conserva la deriva tangencial y el momento del par.
export function collisionPath(random){
 const sizes=[26+random()*11,23+random()*10];
 const mass=sizes.map(size=>size**3),total=mass[0]+mass[1];
 const speed=18+random()*14,slide=3+random()*5;
 return sizes.map((size,i)=>{
  const side=i?1:-1;
  const normal=side*speed*mass[1-i]/total;
  return {size,x:side*size*.385,vx:-normal,vy:side*slide,out:.78*normal};
 });
}
function asteroidTile(style,random){
 const tile=Math.floor(6*random());
 style.backgroundPosition=tile%3*50+'% '+Math.floor(tile/3)*100+'%';
}
// Dos de las rocas ya visibles. El compositor sincroniza el contacto,
// la luz y las esquirlas, sin comprobar distancias en cada fotograma.
function encounter(random,first=false){
 const pair=document.createElement('div'),style=pair.style;
 pair.className='asteroidPair';
 const half=10+random()*9,impact=first?4.5+random()*3:half;
 const side=random()<.5?-1:1;
 style.left=50+side*(19+random()*21)+'%';
 style.top=17+random()*58+'%';
 style.rotate=random()*tau+'rad';
 style.setProperty('--pass',2*half+'s');
 style.setProperty('--start',impact-half+'s');
 style.setProperty('--impact',impact+'s');
 for(const {size,x,vx,vy,out} of collisionPath(random)){
  const rock=document.createElement('i'),s=rock.style;
  asteroidTile(s,random);
  s.width=size+'px';
  s.left=x+'px';
  s.setProperty('--from',-vx*half+'px');
  s.setProperty('--to',out*half+'px');
  s.setProperty('--slide',vy*half+'px');
  s.setProperty('--spin',(random()<.5?-1:1)*(90+random()*150)+'deg');
  pair.append(rock);
 }
 for(let i=0;i<7;i++){
  const chip=document.createElement('span'),s=chip.style;
  const angle=tau*(i+random()*.75)/7,distance=19+random()*36;
  s.setProperty('--dx',distance*Math.cos(angle)+'px');
  s.setProperty('--dy',distance*Math.sin(angle)+'px');
  s.width=1.5+random()*2.2+'px';
  s.animationDuration=.7+random()*.75+'s';
  pair.append(chip);
 }
 pair.firstChild.addEventListener('animationend',()=>{
  if(pair.isConnected)pair.replaceWith(encounter(random));
 },{once:true});
 return pair;
}

// Cada roca recorre una zona distinta del cielo. Solo se cambia de rumbo
// en la fase invisible del ciclo. La animación la lleva el compositor.
export default function planetEffects(app,background,random){
 let field,dust,clearRims;
 function rock(index){
  const el=document.createElement('i'),style=el.style;
  const period=32+random()*28;
  style.animationDuration=period+'s';
  style.animationDelay=-period*(.12+random()*.76)+'s';
  function drift(){
   asteroidTile(style,random);
   const side=index%2?1:-1;
   const dx=(random()<.5?-1:1)*(8+random()*9),dy=(random()-.5)*27;
   const x=50+side*(24+random()*16);
   const y=(index%4<2?16:60)+random()*15;
   const size=(index<2?22:12)+random()*12;
   style.left=x-dx/2+'%';
   style.top=y-dy/2+'%';
   style.width=size+'px';
   style.setProperty('--dx',dx+'vw');
   style.setProperty('--dy',dy+'dvh');
   style.setProperty('--spin',side*(55+random()*130)+'deg');
   style.setProperty('--light',.26+size*.011);
  }
  drift();
  el.addEventListener('animationiteration',drift);
  return el;
 }
 function apply(names){
  app.dataset.effects=names.join(' ');
  if(names.includes('planetGlow'))clearRims??=albumRims(app);
  else if(clearRims){clearRims();clearRims=null}
  if(names.includes('particles'))dust??=particleLayer(random);
  else if(dust){dust.remove();dust=null}
  apply.paint=dust?.paint;
  if(!names.includes('asteroids')){
   field?.remove();
   field=null;
  }else if(!field){
   field=document.createElement('div');
   field.className='asteroidField';
   field.append(encounter(random,true));
   for(let i=0;i<4;i++)field.append(rock(i));
   background.append(field);
  }
 }
 return apply;
}

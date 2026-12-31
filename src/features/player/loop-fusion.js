export default function loopFusion(loopEase){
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
 function renderLiquid(liquidPair,center,el,shape){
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
  return liquidPair;
 }
 // Hasta 120 ms entre vecinos durante un fundido de tres segundos.
 // Reservar al menos el 70 % del tiempo para el último planeta.
 function pullRadius(t,rank,count){
  const step=Math.min(.04,.3/count);
  return 1-loopEase((t-step*(rank+1))/(1-step*count));
 }
 // El orden angular del mapa original no cambia al girar la cámara.
 // Cada enlace conserva la proyección más reciente, sin leer el DOM por cuadro.
 function planetPull(graph,binding,edges,update){
  const {records,loopIndex,w,h,center}=graph;
  const angle=p=>Math.atan2((p.y-(p.depth?h/2:center.y))/h,(p.x-w/2)/w);
  const first=angle(records[loopIndex]),tau=Math.PI*2;
  const own=new Map(binding.edges.map(e=>[e.path,e]));
  const routes=new Map(),peers=new Map();
  const points=d=>Array.isArray(d)?d:d.match(/-?[\d.]+(?:e[+-]?\d+)?/gi).map(Number);
  for(const e of edges){
   e.own=own.get(e.path);
   e.points=points(e.own?.d??e.d);
   routes.set(e.path,e);
   if(e.index==null||e.index===loopIndex)continue;
   const p=records[e.index],el=p.el;
   if(!el)continue;
   peers.set(e.index,{edge:e,el,unit:el.querySelector('.unit'),order:(first-angle(p)+tau)%tau});
  }
  const order=[...peers.values()].sort((a,b)=>a.order-b.order);
  function paint(pose){
   const {x,y}=binding.to;
   for(let i=0;i<order.length;i++){
    const p=order[i],{edge,el,unit}=p;
    const r=p.radius=pullRadius(pose.closing,i,order.length);
    const dx=(x-edge.points.at(-2))*(1-r);
    const dy=(h/2+(y-h/2)*edge.ratio-edge.points.at(-1))*(1-r);
    el.style.translate=dx.toFixed(3)+'px '+dy.toFixed(3)+'px';
    unit.style.scale=r.toFixed(4);
    unit.style.opacity=loopEase(r/.52).toFixed(4);
   }
   for(const edge of edges){
    const d=edge.own?points(edge.own.move(pose)):edge.points;
    const end=peers.get(edge.end)?.radius??1;
    const start=edge.start<0?end:peers.get(edge.start)?.radius??1;
    const cy=h/2+(y-h/2)*edge.ratio;
    // Los puntos de control interpolan los dos radios también en las
    // ramas laterales, cuyos extremos salen en instantes diferentes.
    const curve=d.map((v,k)=>{
     const c=k%2?cy:x;
     const r=start+(end-start)*Math.floor(k/2)/(d.length/2-1);
     return c+(v-c)*r;
    });
    update(edge,curve);
   }
  }
  function clear(){
   for(const {el,unit} of order){
    el.style.removeProperty('translate');
    unit.style.removeProperty('scale');
    unit.style.removeProperty('opacity');
   }
   for(const e of edges)update(e,e.points);
  }
  return {routes,paint,clear};
 }
 return {loopMorph,renderLiquid,planetPull,pullRadius};
}

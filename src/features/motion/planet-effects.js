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
 const {w,h,center,records,bands}=graph,tau=2*Math.PI;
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

function particleLayer(){
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
 if(!ctx)return;
 sheet.className='planetDust';
 sheet.setAttribute('aria-hidden','true');
 const stars=new Image();
 stars.src="./assets/planet-dust.webp";
 let last=null,phase=0;
 function paint(now,plane,graph,zoom,space,project){
  if(!stars.naturalWidth)return;
  const sky=document.getElementById('orbitSky');
  const system=sky?.querySelector('#orbitSystem');
  const host=system||sky?.querySelector('#orbitWorld')||plane;
  const own=host!==plane;
  const ring=own?(system?system.primaryRing:sky.scene?.primaryRing):graph?.primaryRing;
  const scale=Math.min(zoom,1);
  if(own?!ring:!plane.classList.contains('songMap')||!graph.bands[0]?.length||
     !graph.mounted.has(0)||scale<.23||space&&!ring?.length){
   sheet.remove();
   return;
  }
  const elapsed=last==null?0:now-last;
  if(sheet.parentNode===host&&elapsed<48)return;
  last=now;
  phase=(phase+Math.min(100,elapsed)/155000)%1;
  const w=own?(system?ring.rx*3:sky.scene.view.w*1.4):graph.w*1.14;
  const h=own?(system?ring.ry*3:sky.scene.view.h*1.4):graph.h*1.14;
  // Separar la resolución de la textura de la del lienzo de conexiones.
  // La capa transparente no necesita el DPR completo de una pantalla 4K.
  const ratio=Math.min(1.8,devicePixelRatio,Math.sqrt(1150000/(w*h)));
  const width=Math.ceil(w*ratio),height=Math.ceil(h*ratio);
  if(sheet.width!==width||sheet.height!==height){
   sheet.width=width;sheet.height=height;
   sheet.style.width=w+'px';sheet.style.height=h+'px';
  }else ctx.clearRect(0,0,width,height);
  if(sheet.parentNode!==host)host.prepend(sheet);
  ctx.save();
  ctx.translate(width/2,height/2);
  ctx.scale(ratio,ratio);
  let point,detail=1;
  if(own){
   const {rx,ry,projection=[1,0,0,1]}=ring;
   point=t=>project(t*2*Math.PI,1,rx,ry,projection);
   detail-=.46*(projection.edge||0);
  }else if(space){
   ctx.translate(-graph.w/2,-graph.h/2);
   point=t=>ringPoint(ring,t);
   detail-=.4*Math.min(1,ring.reduce((z,p)=>Math.max(z,Math.abs(p.z)),0));
  }else{
   ctx.translate(0,(graph.center.y-graph.h/2)*scale);
   if(plane.classList.contains('flatOrbit'))ctx.transform(...graph.flatMatrix,0,0);
   point=flatRing(graph,scale);
  }
  const size=Math.min(184,Math.max(75,Math.min(w,h)*.21))*(own?1:Math.sqrt(scale));
  const count=Math.max(42,Math.min(84,Math.round((w+h)/31)));
  ctx.globalAlpha=.65*detail*(own?1:scale**.65);
  for(let i=0;i<count;i++){
   const {x,y}=point(i/count+phase);
   const tile=i*13%32;
   ctx.drawImage(stars,tile%8*128,Math.floor(tile/8)*128,128,128,x-size/2,y-size/2,size,size);
  }
  ctx.restore();
 }
 return {paint,remove:()=>sheet.remove()};
}

// Cada roca recorre una zona distinta del cielo. Solo se cambia de rumbo
// en la fase invisible del ciclo. La animación la lleva el compositor.
export default function planetEffects(app,background,random){
 let field,dust;
 function rock(index){
  const el=document.createElement('i'),style=el.style;
  const period=32+random()*28;
  style.animationDuration=period+'s';
  style.animationDelay=-period*(.12+random()*.76)+'s';
  function drift(){
   const tile=Math.floor(6*random());
   const side=index%2?1:-1;
   const dx=(random()<.5?-1:1)*(8+random()*9),dy=(random()-.5)*27;
   const x=50+side*(index<4?24+random()*16:8+random()*19);
   const y=(index%4<2?16:60)+random()*15;
   const size=(index<2?26:index<4?16:9)+random()*12;
   style.left=x-dx/2+'%';
   style.top=y-dy/2+'%';
   style.width=size+'px';
   style.backgroundPosition=tile%3*50+'% '+Math.floor(tile/3)*100+'%';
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
  if(names.includes('particles'))dust??=particleLayer();
  else if(dust){dust.remove();dust=null}
  apply.paint=dust?.paint;
  if(!names.includes('asteroids')){
   field?.remove();
   field=null;
  }else if(!field){
   field=document.createElement('div');
   field.className='asteroidField';
   for(let i=0;i<6;i++)field.append(rock(i));
   background.append(field);
  }
 }
 return apply;
}

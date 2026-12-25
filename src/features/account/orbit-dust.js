// Usar la misma semilla, brazos y tonos para el WebP plano y la vista 3D.
export const dustColors=[[255,178,118],[200,166,246],[121,181,255],[179,214,255],[215,201,255],[255,228,185]];
const outerRadius=.43;
export function dustField(side){
 let seed=2145;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const angle=(i,r)=>i%4*Math.PI/2+.64+.39*(5+(r/outerRadius-1)/.115);
 const field=[];
 for(let i=0;i<720;i++){
  const r=.045+.405*random(),a=angle(i,r)+(random()+random()-1)*.60;
  const size=Math.min(.49-r,.014+.094*random()**2)*side;
  const ink=r<.096?0:r<.24||random()<.20?1:2;
  field.push({r,a,size,ink,opacity:.045+.07*random()});
 }
 for(let i=0;i<(side===384?1050:2100);i++){
  const r=.04+.46*random(),a=angle(i,r)+.72*(random()+random()-1);
  const size=(.65+random()**3*1.15)*side/(side===384?448:704);
  const opacity=(.18+random()*.62)*Math.min(1,(.5-r)*10);
  field.push({r,a,size,ink:3+i%3,opacity});
 }
 return field;
}

function brush(document,rgb){
 const tile=document.createElement('canvas');
 tile.width=tile.height=64;
 const ctx=tile.getContext('2d'),glow=ctx.createRadialGradient(32,32,0,32,32,32);
 for(const [stop,alpha] of [[0,1],[.42,.4],[1,0]])glow.addColorStop(stop,'rgba('+rgb+','+alpha+')');
 ctx.fillStyle=glow;
 ctx.fillRect(0,0,64,64);
 return tile;
}

// Cada grano ocupa la misma franja en profundidad que los centros de su
// radio. La franja interior comparte el relieve de los enlaces al Sol.
export function dustDepth(radius,inner,step,depth){
 if(!depth)return 0;
 if(radius<inner){
  const t=Math.max(0,1-(inner-radius)/.72);
  return t*t*(3-2*t);
 }
 return step>0?Math.min(depth,1+(radius-inner)/step):1;
}

export default function curvedDust(sheet,orbitSample){
 const {side}=sheet,ctx=sheet.getContext('2d');
 if(!ctx)throw Error('Canvas unavailable');
 const field=dustField(side);
 const brushes=dustColors.slice(0,3).map(rgb=>brush(sheet.ownerDocument,rgb));
 const colors=dustColors.map(rgb=>'rgb('+rgb+')');
 // El borde transparente deja sitio para la perspectiva en el anverso y el reverso.
 const unit=side*sheet.reach/outerRadius;
 const bands=new Float64Array(field.length);
 let shape,phase,view,samples;
 sheet.oncontextrestored=()=>{
  view=null;
  if(sheet.parentNode)sheet.paint(sheet.scene,sheet.angle);
 };
 return function paint(scene,angle){
  const {projection,edge,inner,step,depth,yaw,pitch,shear}=scene;
  // El paneo y la escala se aplican en CSS. Solo la cámara y la distancia
  // entre franjas afectan al dibujo, incluso durante el giro automático.
  const aspect=Math.round(scene.rx/scene.ry*1000)/1000;
  const layout=[edge,inner,step,depth];
  const camera=[yaw,pitch,shear,scene.view.w<=680,scene.view.h<460,aspect];
  const sameBands=shape&&layout.every((v,i)=>v===shape[i]);
  const reuse=sameBands&&angle===phase;
  if(reuse&&view&&camera.every((v,i)=>v===view[i]))return;
  // Durante el giro, cada punto permanece en la misma franja.
  if(!sameBands)for(let i=0;i<field.length;i++){
   bands[i]=dustDepth(field[i].r*edge/outerRadius,inner,step,depth);
  }
  // Una inclinación solo cambia la proyección del disco. Si la fase o
  // los brazos siguen cambiando, dibujar sin guardar miles de puntos
  // en cada cuadro. Recuperar la caché al estabilizarse la geometría.
  if(shape&&!reuse)samples=null;
  else samples??=field.map(({a},i)=>orbitSample(angle+a,bands[i]));
  ctx.clearRect(0,0,side,side);
  const contrast=.9-.42*projection.edge;
  const sx=Math.min(1,1/aspect),sy=Math.min(1,aspect);
  function draw({r,size,ink,opacity},point){
   const q=projection.onDisk(point,unit*r,unit*r);
   const x=side/2+q.x,y=side/2+q.y;
   ctx.globalAlpha=opacity*contrast;
   if(ink<3){
    const w=size*unit/side,h=w*(1-.35*projection.edge);
    ctx.drawImage(brushes[ink],x-w,y-h,2*w,2*h);
   }else{
    ctx.fillStyle=colors[ink];
    ctx.fillRect(x,y,size*sx,size*sy);
   }
  }
  if(samples){
   for(let i=0;i<field.length;i++)draw(field[i],samples[i]);
  }else{
   for(let i=0;i<field.length;i++)draw(field[i],orbitSample(angle+field[i].a,bands[i]));
  }
  shape=layout;
  phase=angle;
  view=camera;
 };
}

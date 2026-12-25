import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import curvedDust,{dustDepth,dustField} from '../src/features/account/orbit-dust.js';

const read=path=>readFileSync(new URL('../src/features/'+path,import.meta.url),'utf8');
const camera=read('explore3d/explore3d.js').split('const explorer3d=')[0];
const layout=read('account/orbit-layout.js');
const {orbitSample,orbitDisk,initialTilt}=Function('limit',camera+';return {orbitSample,orbitDisk,initialTilt}')(
 (x,a,b)=>Math.min(b,Math.max(a,x)));

test('La profundidad del polvo coincide con los centros de cada franja y continúa hasta el borde',()=>{
 const inner=2.5,step=.375;
 for(let i=1;i<=5;i++)assert.equal(dustDepth(inner+(i-1)*step,inner,step,5),i);
 assert.equal(dustDepth(1,inner,step,5),0);
 assert.equal(dustDepth(4.4,inner,step,5),5);
 assert.equal(dustDepth(4.4,inner,0,1),1);
 assert.equal(dustDepth(4.4,inner,0,0),0);
});

function fixture(){
 const clouds=[],stars=[];
 const ctx={
  clearRect(){clouds.length=stars.length=0;this.draws++},draws:0,
  drawImage(tile,x,y,w,h){clouds.push([x+w/2,y+h/2])},
  fillRect(x,y){stars.push([x,y])}
 };
 const tile={createRadialGradient:()=>({addColorStop(){}}),fillRect(){}};
 const world={prepend(el){el.parentNode=this}};
 const sky={prepend(el){el.parentNode=this}};
 const document={createElement:tag=>({tag,ownerDocument:document,style:{},setAttribute(){},
  getContext(){return this.side?ctx:tile},remove(){this.parentNode=null}})};
 const {orbitAtmosphere,projectOrbitDust}=Function('document','loadOrbitDust',
  camera+layout+';return {orbitAtmosphere,projectOrbitDust}')(document,async()=>({default:curvedDust}));
 function show(zoom,compact,space=true){
  orbitAtmosphere(sky,{dataset:{}},zoom,{lightweight:compact},false,space?world:null);
  return sky.dust;
 }
 return {show,paint:projectOrbitDust,stars,clouds,sky,world,ctx};
}

test('La galaxia de canto mantiene su relieve, sigue la cámara y reutiliza el dibujo al desplazarla',async()=>{
 for(const compact of [true,false]){
  const {show,paint,stars,clouds,ctx,world,sky}=fixture();
  const w=compact?390:1536,h=620,edge=4,inner=2.5,step=.375;
  const dust=show(.44,compact);
  assert.equal(dust.parentNode,world);
  const {side,reach}=dust;
  const project=(tilt,yaw=.8,shear=.15)=>{
   const pitch=tilt-initialTilt(h);
   return {projection:orbitDisk(w,h,yaw,pitch,shear),phase:-1.53,time:0,pitch,yaw,shear,
    edge,inner,step,depth:5,rx:190,ry:75,view:{w,h}};
  };
  const angle=Math.PI/2,scene=project(angle);
  paint(dust,project(.3),0,0);
  paint(dust,scene,0,0);
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(ctx.draws,1);
  assert.equal(clouds.length,720);
  assert.equal(stars.length,compact?1050:2100);
  const ys=clouds.map(([,y])=>y);
  assert.ok(Math.min(...ys)<side*.42&&Math.max(...ys)>side*.58);
  const field=dustField(side);
  for(const i of [0,107,320,719]){
   const {r,a}=field[i],radius=r*edge/.43;
   const v=orbitSample(a+scene.phase,dustDepth(radius,inner,step,5));
   const point=scene.projection.onDisk(v,radius*scene.rx,radius*scene.ry);
   const scale=edge/(side*reach);
   assert.ok(Math.abs((clouds[i][0]-side/2)*scale*scene.rx-point.x)<1e-8);
   assert.ok(Math.abs((clouds[i][1]-side/2)*scale*scene.ry-point.y)<1e-8);
  }
  const frame=clouds.slice(),transform=dust.style.transform;
  paint(dust,scene,150,20,1.08);
  assert.equal(ctx.draws,1);
  assert.equal(dust.style.transform,transform);
  for(const delta of [-.001,.001]){
   paint(dust,project(angle+delta),0,0);
   assert.ok(clouds.every(([x,y],i)=>Math.hypot(x-frame[i][0],y-frame[i][1])<1));
  }
  paint(dust,project(angle,1.6),0,0);
  assert.notDeepEqual(clouds[0],frame[0]);
  dust.oncontextrestored();
  assert.equal(ctx.draws,5);
  show(1,compact);
  assert.equal(dust.parentNode,null);
  assert.equal(show(.44,compact),dust);
  const image=show(.44,compact,false);
  assert.equal(dust.parentNode,null);
  assert.equal(image.parentNode,sky);
  assert.equal(image.tag,'img');
  paint(image,{...scene,projection:[1,0,0,1]},10,-20,1.05);
  assert.match(image.style.transform,/translate\(10px,-20px\) matrix\(1,0,0,1,0,0\)/);
 }
});

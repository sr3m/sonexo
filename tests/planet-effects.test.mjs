import test from 'node:test';
import assert from 'node:assert/strict';
import {bendGrain,collisionPath,dominantTint,flatRing,grain,grainCount,grainPhase,ringPoint} from '../src/features/motion/planet-effects.js';

const near=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-6,JSON.stringify({a,b}));

test('Asteroids meet at their visible rims, separate and conserve normal momentum',()=>{
 let seed=75;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<100;i++){
  const [a,b]=collisionPath(random);
  assert.ok(Math.abs(b.x-a.x-.385*(a.size+b.size))<1e-6);
  assert.ok(a.vx>0&&b.vx<0&&a.out<0&&b.out>0);
  assert.ok(a.vy*b.vy<0);
  const momentum=k=>a.size**3*a[k]+b.size**3*b[k];
  assert.ok(Math.abs(momentum('out')-momentum('vx'))<1e-6);
  assert.ok(b.out-a.out<a.vx-b.vx);
  assert.equal(Math.abs(a.out)>Math.abs(b.out),a.size<b.size);
 }
});

test('3D particle centers travel through every projected guide knot and wrap continuously',()=>{
 const points=[{x:32,y:24},{x:3,y:5},{x:13,y:80},{x:98,y:44},{x:75,y:2}];
 for(let i=0;i<points.length;i++){
  near(ringPoint(points,i/points.length),points[i]);
  near(ringPoint(points,1+i/points.length),points[i]);
 }
 near(ringPoint(points,1-1e-9),points[0]);
 const [a,b,c,d]=points;
 const midpoint=k=>(9*(b[k]+c[k])-a[k]-d[k])/16;
 near(ringPoint(points,1.5/points.length),{x:midpoint('x'),y:midpoint('y')});
});

test('Flat particles stay on the first orbit during zoom and follow its moving covers',()=>{
 const graph={w:1000,h:600,center:{x:500,y:240},records:[
  {x:710,y:168},{x:180,y:420},{x:255,y:100},{x:1100,y:-200}
 ],bands:[[1,0,2],[3]]};
 function check(points,scale){
  const point=flatRing(graph,scale);
  near(point(0),point(1));
  for(const p of points){
   const x=p.x-500,y=p.y-240;
   const phase=Math.atan2(y/600,x/1000)/(2*Math.PI);
   near(point(1+phase),{x:x*scale,y:y*scale});
  }
 }
 check(graph.records.slice(0,3),1);
 graph.planetTime=20;
 graph.flatRing=[{x:100,y:240},{x:810,y:240}];
 check(graph.flatRing,.53);
});

test('Grains drift counterclockwise at different speeds without reversing across a wrap',()=>{
 let seed=42;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const speeds=new Set();
 for(let i=0;i<24;i++){
  const star=grain(random);
  speeds.add(star.speed);
  let phase=grainPhase(star,0),turns=0;
  for(let frame=1;frame<=3000;frame++){
   const next=grainPhase(star,frame/30);
   assert.ok(next>=0&&next<1);
   const step=(phase-next+1)%1;
   assert.ok(step>0&&step<.001);
   turns+=step;
   phase=next;
  }
  assert.ok(turns>1&&turns<2.6);
 }
 assert.equal(speeds.size,24);
});

test('Projected covers part the stream locally and leave distant particles alone',()=>{
 const body={x:340,y:180,r:35};
 for(const side of [-1,1]){
  const point={x:340,y:180+side*3};
  assert.ok(bendGrain(point,[body],0,side)>.9);
  assert.ok((point.y-body.y)*side>body.r);
  const far={x:440,y:190};
  assert.equal(bendGrain(far,[body],0,side),0);
  near(far,{x:440,y:190});
 }
});

test('My Orbit has fewer grains, bounded independently of screen pixel density',()=>{
 for(const [w,h] of [[390,600],[1440,850],[1943,777],[3840,2160]]){
  const count=grainCount(w,h,false),personal=grainCount(w,h,true);
  assert.ok(count<=560&&personal<=205&&personal<count*.5);
  assert.ok(Math.abs(grainCount(w,h,false,.4)-count*.4)<=1);
  assert.equal(grainCount(w,h,true,.4),personal);
 }
});

test('Album tint groups related shades, preserves neutrals and ignores transparent pixels',()=>{
 const tint=(...pixels)=>dominantTint(Uint8ClampedArray.from(pixels.flat()));
 assert.equal(tint([0,0,255,0],[255,0,0,255]),'rgb(246,28,28)');
 assert.equal(tint([0,0,0,255]),'#b9bdc8');
 assert.equal(tint([123,123,123,255]),'rgb(246,246,246)');
 assert.equal(tint([0,0,0,0]),undefined);
 const result=tint([8,90,35,255],[18,170,60,255],[242,244,241,255],[110,0,0,255]);
 assert.match(result,/^rgb\(\d+,246,\d+\)$/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {flatRing,ringPoint} from '../src/features/motion/planet-effects.js';

const near=(a,b)=>assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-6,JSON.stringify({a,b}));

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

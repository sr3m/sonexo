// Only the public label and the position of each cover travel with the music.
// A point is [music index, x, y, radius, optional visible moon count] in a 240 × 152 view, Sun at (120,76).
const orbitShareLimit=500,orbitCardLimit=12;
function validOrbitAlias(name){
 return typeof name==='string'&&name.length<=32&&name===name.trim()&&
  /^[\p{L}\p{N}_-][\p{L}\p{M}\p{N} _.'’-]*$/u.test(name);
}
function validSharedOrbit(data,validItem){
 if(!data||!Array.isArray(data.orbit)||!Array.isArray(data.albums)||
    !['songs','albums','artists','genres'].includes(data.view)||
    Object.keys(data).some(k=>!['orbit','albums','view','alias','points'].includes(k)))return false;
 const count=data.orbit.length+data.albums.length;
 if('alias' in data&&!validOrbitAlias(data.alias))return false;
 if('points' in data){
  const seen=new Set();
  if(!Array.isArray(data.points)||!data.points.length||data.points.length>orbitCardLimit)return false;
  for(const p of data.points){
   if(!Array.isArray(p)||(p.length!==4&&p.length!==5)||!p.every(Number.isInteger))return false;
   const [i,x,y,r]=p;
   if(i<0||i>=count||seen.has(i)||r<6||r>14||x<r||x>240-r||y<r||y>152-r)return false;
   if(p.length===5&&(p[4]<0||p[4]>6))return false;
   seen.add(i);
  }
 }
 return count>0&&count<=orbitShareLimit&&(data.orbit.length>0||data.view==='albums')&&
  data.orbit.every(t=>validItem(t,false))&&data.albums.every(t=>validItem(t,true));
}
function orbitCardPoints(data){
 if(data.points)return data.points;
 const n=Math.min(8,data.orbit.length+data.albums.length);
 return Array.from({length:n},(_,i)=>{
  const a=(i+.5)*2*Math.PI/n;
  return [i,Math.round(120+91*Math.cos(a)),Math.round(76+52*Math.sin(a)),13];
 });
}
function orbitCardLines(points){
 return points.map(([,x,y],i)=>{
  const bend=(i%2?1:-1)*.16;
  return '<path d="M120 76 Q'+((120+x)/2+(y-76)*bend)+' '+((76+y)/2-(x-120)*bend)+' '+x+' '+y+'"/>';
 }).join('');
}
// Compact moon markers use the same coordinates in the panel and the JPEG.
// Never include listening counts, private IDs or additional cover URLs.
function orbitCardMoons(points){
 const marks=[];
 for(const [i,x,y,r,n=0] of points){
  for(let j=0;j<Math.min(n,6);j++){
   const a=i*2.4+j*2*Math.PI/n+.45;
   const cx=x+(r+4)*Math.cos(a),cy=y+(r+4)*Math.sin(a);
   if(cx<2||cy<2||cx>238||cy>150||Math.hypot(cx-120,cy-76)<21||
      points.some(([,u,v,size])=>Math.hypot(cx-u,cy-v)<size+2))continue;
   marks.push('<circle cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" r="1.65" fill="#deedff" stroke="#556892" stroke-width=".45"/>');
  }
 }
 return marks.join('');
}
export {validSharedOrbit,orbitCardPoints,orbitCardLines,orbitCardMoons};

// One flight per visit. The destination is already interactive when the overlay leaves.
function orbitFlight(){
 if(!motion.enabled||document.hidden)return;
 const scene=document.createElement('dialog');
 scene.id='orbitFlight';
 scene.innerHTML='<canvas aria-hidden="true"></canvas><div><small>SONEXO</small><strong>'+
  tr('Viajando a otra órbita','Traveling to another orbit')+'</strong></div><button class="chip">'+tr('Omitir','Skip')+ic('next')+'</button>';
 const canvas=scene.firstChild,ctx=canvas.getContext('2d');
 if(!ctx||!scene.showModal)return;
 const w=innerWidth,h=innerHeight,size=Math.min(w,h),scale=Math.min(devicePixelRatio,1.6,Math.sqrt(1600000/(w*h)));
 canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
 const stars=Array.from({length:size<600?210:390},()=>({
  angle:Math.random()*Math.PI*2,depth:Math.random(),weight:.3+Math.random()**2
 }));
 const sun=$('orbitSun').getBoundingClientRect();
 const endX=sun.x+sun.width/2,endY=sun.y+sun.height/2;
 const span=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 const smooth=x=>x*x*(3-2*x);
 function disk(x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
 }
 function halo(x,y,r,color){
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color+'ee');glow.addColorStop(.25,color+'55');glow.addColorStop(1,color+'00');
  disk(x,y,r,glow);
 }
 function system(x,y,r,t,warm){
  ctx.save();ctx.translate(x,y);ctx.rotate(-.38);
  const tint=warm?'#ff973c':'#70cfff';
  halo(0,0,r*6,tint);
  for(let i=1;i<=4;i++){
   const radius=r*(1.5+i*1.15),a=2.38*i+t*1.5/i;
   ctx.beginPath();ctx.ellipse(0,0,radius,radius*.46,0,0,2*Math.PI);
   ctx.lineWidth=1;ctx.strokeStyle=tint+'70';ctx.stroke();
   const px=radius*Math.cos(a),py=radius*.46*Math.sin(a);
   const color=['','#69dfff','#fa425c','#cfa5ff','#ffd37b'][i];
   halo(px,py,r*.6,color);disk(px,py,r*(.12+.025*i),color);
  }
  const core=ctx.createRadialGradient(-.32*r,-.35*r,0,0,0,r);
  core.addColorStop(0,'#fff');core.addColorStop(.65,warm?'#ffdf75':'#bcffff');core.addColorStop(1,tint);
  disk(0,0,r,core);ctx.restore();
 }
 function rocket(x,y,angle,k,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
  function shape(path,fill){ctx.fillStyle=fill;ctx.fill(new Path2D(path))}
  const flame=72+6*Math.sin(147*t);
  halo(-36,0,48,'#ff5a23');
  const jet=ctx.createLinearGradient(-flame,0,-22,0);
  jet.addColorStop(0,'#ff254500');jet.addColorStop(.55,'#ff6630');jet.addColorStop(1,'#fff8b1');
  shape('M-23 -6 Q-45 -8 -'+flame+' 0 Q-45 8 -23 6Z',jet);
  shape('M-23 -4 Q-39 -3 -54 0 Q-39 3 -23 4Z','#fff5ce');
  shape('M-7 0 Q-13 -20 -32 -21 L-26 -8 L-26 8 L-32 21 Q-13 20 -7 0','#ff284d');
  shape('M-26 -8H-18V8H-26Z','#63728e');
  const metal=ctx.createLinearGradient(0,-12,0,12);
  for(const [p,c] of [[0,'#93a6c7'],[.32,'#fff'],[.65,'#d8e3f8'],[1,'#657398']])metal.addColorStop(p,c);
  shape('M-21 -9 Q13 -18 34 0 Q13 18 -21 9Z',metal);
  shape('M17 -9 Q28 -6 34 0 Q28 6 17 9 Q20 0 17 -9','#f93251');
  disk(5,0,7,'#53627b');disk(5,0,5.4,'#162847');disk(4,-1,3.7,'#53caff');disk(3,-2,1.7,'#fff');
  shape('M-30 0 Q-16 -5 -6 0 Q-16 5 -30 0','#ec2248');
  ctx.restore();
 }
 let frame,start;
 function finish(){
  cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',finish);
  window.removeEventListener('resize',finish);
  scene.close();scene.remove();
 }
 function draw(now){
  start??=now;
  const t=(now-start)/2900;
  if(t>=1||!myOrbit.active)return finish();
  const boost=Math.sin(Math.PI*smooth(span(t,.12,.85)))**2;
  const depart=smooth(span(t,0,.4)),arrive=smooth(span(t,.54,.95));
  ctx.clearRect(0,0,w,h);
  const cx=w*.64,cy=h*.38;
  halo(cx,cy,size*.83,'#323765');
  for(const {angle,depth,weight} of stars){
   const z=(depth+t*.12+smooth(span(t,.14,.82))*1.4)%1;
   const radius=z*z*Math.hypot(w,h),length=1+boost*radius*.19;
   const dx=Math.cos(angle),dy=Math.sin(angle);
   ctx.strokeStyle=weight>.9?'#fff5dc':'#b5cdff';ctx.globalAlpha=Math.min(1,z*weight*.9);
   ctx.lineWidth=weight*1.35;ctx.beginPath();ctx.moveTo(cx+dx*radius,cy+dy*radius);
   ctx.lineTo(cx+dx*(radius+length),cy+dy*(radius+length));ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(depart<1)system(w*(.19-.68*depart),h*(.59+.45*depart),size*(.072+.04*depart),t,false);
  const x=w*.77+(endX-w*.77)*arrive,y=h*.26+(endY-h*.26)*arrive;
  system(x,y,2+arrive*Math.max(24,sun.width/2),t,true);
  const u=smooth(span(t,0,.84)),v=1-u;
  const rx=w*(.22*v*v+.95*v*u)+x*u*u,ry=h*(.56*v*v+.99*v*u)+y*u*u;
  const heading=Math.atan2((.495-.56)*h*v+(y-.495*h)*u,(.475-.22)*w*v+(x-.475*w)*u);
  if(t<.84)rocket(rx,ry,heading,Math.min(2.1,size/300)*(.4+.74*boost)*(1-smooth(span(t,.63,.84))),t);
  scene.style.opacity=1-smooth(span(t,.82,1));
  frame=requestAnimationFrame(draw);
 }
 scene.setAttribute('aria-label',scene.children[1].lastChild.textContent);
 scene.lastChild.onclick=finish;
 scene.oncancel=e=>{e.preventDefault();finish()};
 scene.onkeydown=e=>e.stopPropagation();
 document.addEventListener('visibilitychange',finish);
 window.addEventListener('resize',finish);
 document.body.append(scene);scene.showModal();
 frame=requestAnimationFrame(draw);
}

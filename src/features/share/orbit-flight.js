// Follow the ship from above its tail. Project axial stations into the
// camera, so the nozzle opens and the hull foreshortens as we line up.
function chaseRocket(ctx,glow,x,y,heading,k,pitch,boost,t){
 if(k<.02)return;
 ctx.save();ctx.translate(x,y);ctx.rotate(heading);ctx.scale(k,k);
 const s=Math.sin(pitch),c=Math.cos(pitch);
 function station(z,r,top=0){
  const p=164/(164+z*c-top*s);
  return {y:-(z*s+top*c)*p,w:r*p,h:r*c*p};
 }
 function oval(y,w,h,color,x=0){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
 }
 function paint(width,colors){
  const g=ctx.createLinearGradient(-width,0,width,0);
  for(const [i,color] of colors.entries())g.addColorStop(i/(colors.length-1),color);
  return g;
 }
 function shell(sections,color){
  // Join the top arc of the far ring to the bottom arc of the near one.
  const a=sections[0],b=sections.at(-1);
  ctx.beginPath();ctx.ellipse(0,a.y,a.w,a.h,0,Math.PI,Math.PI*2);
  for(let i=1;i<sections.length;i++)ctx.lineTo(sections[i].w,sections[i].y);
  ctx.ellipse(0,b.y,b.w,b.h,0,0,Math.PI);
  for(let i=sections.length-2;i>=0;i--)ctx.lineTo(-sections[i].w,sections[i].y);
  ctx.fillStyle=color;ctx.fill();
 }
 // Swept titanium wings. Each panel is projected from its own station
 // so that both leading edges shorten with the fuselage as the ship banks.
 function panel(color,...vertices){
  ctx.fillStyle=color;ctx.beginPath();
  for(const [x,z,h] of vertices){
   const pt=station(z,x,h);
   ctx.lineTo(pt.w,pt.y);
  }
  ctx.fill();
 }
 const steel=paint(10,['#283344','#8ca8bc','#f6f5ef','#afb5be','#4a5d79','#b8e4ff']);
 const graphite=paint(9,['#151827','#708297','#273449','#0e1623','#7d99b2']);
 const red=paint(10,['#721c1f','#ff4c23','#ff9a5a','#db2811','#77101b']);
 const engine=station(-24,7.3);
 glow(0,engine.y,38+14*boost,'#528aff',.48);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  const tip=[32,-28,1],front=[6,22,1],aft=[7,-21,1];
  panel('#273959',front,tip,[32,-34,0],[15,-21,0],aft);
  panel(steel,front,tip,[23,-24,0],[8,-9,3]);
  panel('#f8fbff',front,tip,[29,-24,1],[7,17,2]);
  panel('#bdc7ce',[8,8,3],[24,-21,1],[16,-17,1],[8,-11,3]);
  panel('#323c50',[12,1,3],[20,-15,2],[15,-13,1]);
  panel('#df331b',[23,-11,1],tip,[32,-32,0],[25,-22,1]);
  panel('#91b1d4',[21,-20,1],[30,-27,1],[31,-31,0],[22,-24,1]);
  panel('#0d172a',[15,-19,1],[27,-26,1],[20,-25,1]);
  // Wingtip lights, twin vertical stabilizers and auxiliary engine housings.
  const light=station(-29,32,1);
  glow(light.w,light.y,5,side<0?'#ff3b14':'#4ddaff');
  oval(light.y,.65,.48,'#ffffe5',light.w);
  panel('#2b3b55',[11,0,3],[19,-20,16],[19,-25,16],[13,-19,1]);
  panel('#a9c5dc',[11,0,3],[18,-16,14],[12,-8,5]);
  panel('#fa431a',[18,-16,14],[19,-20,16],[19,-25,16],[18,-22,14]);
  ctx.translate(12.8,0);
  shell([station(10,.6,1),station(0,3.4),station(-15,3.7),station(-20,3.1)],paint(4,['#293c5d','#dae8e8','#50596a','#111b29']));
  shell([station(-15,3.7),station(-20,3.3)],paint(4,['#1a2033','#b04825','#262941']));
  ctx.restore();
 }
 shell([station(54,.25),station(33,4.6),station(14,8),station(-6,10.2),station(-19,8)],steel);
 shell([station(43,2.7),station(38,3.7)],red);
 panel('#e6f4ff',[0,53,0],[-4,29,3],[-1,19,6]);
 panel('#455468',[-5,22,5],[0,33,4],[5,22,5],[6,5,7],[0,-3,10],[-6,5,7]);
 panel('#0a1f34',[0,31,4],[4.4,21,6],[5.2,6,7],[0,1,10],[-5.2,6,7],[-4.4,21,6]);
 panel('#426a82',[0,30,4],[-4,20,6],[0,11,10],[4,20,6]);
 panel('#bcf7ff',[0,28,5],[-4,19,6],[-1,17,9]);
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1);
  panel('#b82418',[6,17,4],[9,-4,4],[8,-16,2],[6,-6,7]);
  panel('#30425b',[3,0,9],[6,-5,8],[5,-15,6],[2,-10,9]);
  for(let i=0;i<4;i++)panel('#121d2d',[3,-2-i*2,9],[6,-5-i*2,8],[6,-6-i*2,8],[3,-3-i*2,9]);
  ctx.restore();
 }
 shell([station(-14,9.5),station(-18,9)],graphite);
 shell([station(-18,8.2),station(-20,7.4)],steel);
 shell([station(-20,6.7),engine],graphite);
 // Hot gas flows away from the bells. Three moving layers and little
 // incandescent particles advect down each jet at independent speeds.
 function exhaust(x,bell,power,phase){
  const time=32*t+phase;
  const flicker=.95+.09*Math.sin(time*6)+.055*Math.sin(time*11);
  const length=power*flicker*(34+42*boost),width=bell.w*.8;
  ctx.save();ctx.translate(x,bell.y);
  oval(0,bell.w,bell.h,'#100e1c');
  oval(0,width,bell.h*.84,'#ff8525');
  ctx.globalCompositeOperation='lighter';
  glow(0,4,width*3.6,'#fb4f0b',.9*flicker);
  glow(0,length*.34,width*4.5,'#1784ff',boost*.74);
  for(let layer=0;layer<3;layer++){
   const end=length*(1-layer*.235),jet=ctx.createLinearGradient(0,0,0,end);
   jet.addColorStop(0,'#fffde3');
   jet.addColorStop(.25,layer?'#ffd395':'#fb611899');
   jet.addColorStop(.62,'rgba('+Math.round(255-175*boost)+','+Math.round(91+98*boost)+','+Math.round(20+235*boost)+',.8)');
   jet.addColorStop(1,'#ff290000');
   ctx.fillStyle=jet;ctx.beginPath();
   for(const sign of [-1,1])for(let j=0;j<=15;j++){
    const u=sign<0?j/15:1-j/15,flow=time-u*5;
    const ripple=Math.sin(flow*4+sign+layer)+.6*Math.cos(flow*7-layer);
    const radius=width*(1-layer*.28)*(1-u)**.68*(1+.28*u*ripple);
    ctx.lineTo(sign*radius+width*u*.29*Math.sin(flow*2+layer),end*u);
   }
   ctx.fill();
  }
  for(let i=1;i<=13;i++){
   const u=(time*(.5+i*.031)+i*.618)%1;
   const pos=width*Math.sin(i*55)*(1+u*.83);
   ctx.globalAlpha=(1-u)*.88;
   oval(u*length*.92,.46*power,power*1.86,i%2?'#ff8138':'#97caff',pos);
  }
  ctx.globalAlpha=1;oval(0,width*.82,bell.h*.64,'#ffffed');
  ctx.restore();
 }
 exhaust(0,engine,1,0);
 exhaust(-12.8,station(-20,3.3),.5,1.1);
 exhaust(12.8,station(-20,3.3),.5,2.3);
 ctx.restore();
}
// The ship flies to a personal or shared orbit. The black hole leads back
// to the actual Sun or the current map, including its original camera pose.
function orbitFlight(arrive,route='return'){
 const entering=route==='enter',leaving=route==='exit';
 const local=entering||leaving,returning=leaving||route==='return';
 if(!motion.enabled||document.hidden)return arrive();
 const scene=document.createElement('dialog');
 scene.id='orbitFlight';
 const title=entering?tr('Viajando a Mi Órbita','Traveling to My Orbit'):
  leaving?tr('Regresando al mapa','Returning to the map'):
  returning?tr('Regresando a Mi Órbita','Returning to My Orbit'):tr('Viajando a otra órbita','Traveling to another orbit');
 scene.setAttribute('aria-label',title);
 scene.innerHTML='<canvas aria-hidden="true"></canvas><div><small>SONEXO</small><strong>'+title+
  '</strong></div><button class="chip">'+tr('Omitir','Skip')+ic('next')+'</button>';
 const canvas=scene.firstChild,ctx=canvas.getContext('2d');
 if(!ctx||!scene.showModal)return arrive();
 const w=innerWidth,h=innerHeight,size=Math.min(w,h);
 const compact=motion.lightweight||local&&w*h>1600000;
 const cacheSky=entering&&!motion.lightweight&&w*h>1000000;
 // The entry paints several full-screen layers while the next map mounts.
 // Bound the effect buffer independently of the device's text and covers.
 const pixels=entering?(motion.limited?280000:motion.lightweight?400000:640000):
  motion.limited?720000:compact?960000:1600000;
 const scale=Math.min(devicePixelRatio,1.7,4096/Math.max(w,h),Math.sqrt(pixels/(w*h)));
 canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
 const {field,galaxy,glow,blackHole,lens,passage,impulse}=flightSky(ctx,w,h,compact);
 const span=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
 const ease=(t,a,b)=>{const u=span(t,a,b);return u*u*(3-2*u)};
 const mix=(a,b,u)=>a+(b-a)*u;
 function center(el){
  const b=el.getBoundingClientRect();
  return {el,x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2,transform:el.style.transform};
 }
 function covers(){
  const list=$('orbitPlanets').querySelectorAll(':scope > button,.systemCover');
  return Array.from(list,center).filter(p=>p.r&&p.x>-p.r&&p.x<w+p.r&&p.y>-p.r&&p.y<h+p.r).slice(0,48);
 }
 // A fresh link starts in the visitor's own library. Keep it local and
 // change collections only after the camera has pulled out of the disk.
 if(route==='visit'&&!myOrbit.active)myOrbit.openHome();
 // The regular map stays mounted behind My Orbit. Animate its parent so
 // the zoom, tilt and selected song on the plane survive the trip.
 const departure=entering?$('stage'):$('orbitWorld');
 const origin=returning?center($('orbitSun')):null;
 const outgoing=returning?covers():[];
 const interval=motion.saving?1000/30:0;
 const duration=entering?1980:leaving?2400:returning?4100:3540;
 const settleTime=local?420:660;
 const ignitionAt=.205,waveEnd=.43,focusAt=.47;
 let nextFrame=0,previous,step,period=1000/60;
 let frame,start,done=false,landed=false,destination,target,points,readyAt;
 function transfer(){
  if(landed)return;
  landed=true;
  arrive();
  if(entering){
   for(const key of ['translate','scale','opacity'])departure.style.removeProperty(key);
  }
  destination=$(leaving?'stage':'orbitWorld');
  if(leaving){
   // A panned map may have no visible cover at its center. In that case
   // emerge at the viewport midpoint without moving the listener's map.
   const nodes=$('nodes'),art=nodes.querySelector('.center .art');
   const focus=art&&center(art);
   target=focus?.r&&focus.x>0&&focus.x<w&&focus.y>0&&focus.y<h?
    {...focus,r:Math.min(focus.r,size*.18)}:{x:w/2,y:h/2,r:size*.07};
   points=Array.from(nodes.querySelectorAll('.node:not(.center) .art')).slice(0,32)
    .map(center).filter(p=>p.r&&p.x>0&&p.x<w&&p.y>0&&p.y<h);
  }else if(returning)measureArrival();
  destination.classList.add('landing');
 }
 function measureArrival(){
  // The first orbit projection already knows the on-screen coordinates.
  // Do not force layout on every new button while thumbnails are loading.
  const arrival=entering&&$('orbitSky')?.scene?.arrival;
  if(arrival){
   target=arrival.sun;points=arrival.points;
   return;
  }
  target=center($('orbitSun'));
  points=covers();
 }
 function finish(){
  if(done)return;
  done=true;cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',finish);
  window.removeEventListener('resize',finish);
  if(!landed&&(entering||myOrbit.active))transfer();
  destination?.classList.remove('landing');
  destination?.style.removeProperty('--flight-focus');
  departure.classList.remove('falling','launching');
  document.body.classList.remove('inFlight','flightArrived','flightEntering');
  if(cacheSky)motion.surface?.clear?.();
  motion.setFlight?.(false);
  scene.close();scene.remove();canvas.width=canvas.height=0;
  if(typeof idleOrbit!=='undefined')idleOrbit.sync();
  $(leaving?'saved':'orbitClose')?.focus({preventScroll:true});
 }
 function outbound(t){
  // Clear the center before ignition. Keep the ship on the optical axis.
  const away=ease(t,0,.225),fade=ease(t,.03,ignitionAt);
  const kick=ease(t,ignitionAt,.325),boost=kick*(1-ease(t,.445,.635));
  if(!landed){
   if(departure.style.opacity!=='0'){
    departure.style.translate=(-w*.56*away)+'px '+(h*.49*away)+'px';
    departure.style.scale=String(1-.57*away);
    departure.style.opacity=String(1-fade);
   }
  }
  const focus=ease(t,focusAt,.695),dive=ease(t,.49,.795);
  const x=mix(w*.5,target?.x??w*.5,focus);
  const y=mix(h*.285,target?.y??h*.285,focus);
  ctx.globalAlpha=fade;
  ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h);
  const wave=span(t,ignitionAt,waveEnd);
  if(fade>0)field(x,y,t*.18+1.65*ease(t,.235,.625)+dive*.36,boost,.055*boost,wave);
  const radius=size*(.215+.09*ease(t,.14,.375)+.22*ease(t,.31,.52))/(1-.82*dive);
  ctx.globalAlpha=ease(t,.115,.245)*(1-ease(t,.595,.755));
  if(ctx.globalAlpha>0)galaxy(x,y,radius,-.38,-.52,.46+.11*focus,dive);
  ctx.globalAlpha=1;
  if(boost>.001)impulse(x,y,boost,wave);
  if(t>.152&&t<.695){
   const ignition=ease(t,.152,.256);
   const k=Math.min(2.96,size/198,h/310)*(.55+.46*ignition)*(1-focus);
   const ry=h*(.562-.056*ignition);
   ctx.globalAlpha=ignition;
   chaseRocket(ctx,glow,x,mix(ry,y,focus),0,k,.65-.08*ignition-.16*focus,boost,t);
   ctx.globalAlpha=1;
  }
 }
 function inward(t){
  const align=ease(t,.04,.33),pull=ease(t,.02,.48),cross=ease(t,.42,.59);
  const sun=Math.min(size*.16,origin.r);
  const dx=-sun*1.18*(1-align),dy=sun*.42*(1-align);
  const x=mix(Math.max(.25*w,Math.min(.75*w,origin.x)),w/2,ease(t,.18,.53))-dx;
  const y=mix(Math.max(.25*h,Math.min(.75*h,origin.y)),h/2,ease(t,.18,.53))-dy;
  ctx.fillStyle='rgba(3,3,12,'+ease(t,.31,.52)+')';ctx.fillRect(0,0,w,h);
  for(const [i,p] of outgoing.entries()){
   // Independent translate preserves each node's projected map transform.
   const f=span(t,.055+.014*(i%6),.36+.017*(i%7));
   const a=4.7*f*f,dx=p.x-x,dy=p.y-y,shrink=1-f*f;
   p.el.style.translate=((dx*Math.cos(a)-dy*Math.sin(a))*shrink-dx)+'px '+
    ((dy*Math.cos(a)+dx*Math.sin(a))*shrink-dy)+'px';
   // Keep scale local to the cover rather than scaling its map coordinates.
   p.el.style.transform=(p.transform||'translate(-50%,-50%)')+' scale('+(1-.98*f**3)+')';
  }
  ctx.globalAlpha=pull*(1-cross);
  field(x,y,-.6*pull,.56*pull,2.75*pull);
  ctx.globalAlpha=1-ease(t,.485,.59);
  const radius=size*(.14*ease(t,.015,.26)+.046*pull)+Math.hypot(w,h)*cross*.57;
  blackHole(x,y,radius,t*4,{
   x:dx,y:dy,sun:sun*(1-.72*ease(t,.09,.43)),
   alpha:ease(t,0,.048)*(1-ease(t,.40,.50))
  });
  ctx.globalAlpha=1;
 }
 // Same center, phase and velocity on both sides of the collection swap.
 function crossing(t){
  const u=span(t,.425,.825),exit=ease(t,.60,.795);
  const x=mix(w/2,target?.x??w/2,exit),y=mix(h/2,target?.y??h/2,exit);
  passage(x,y,u);
  if(!target)return;
  // As the lens relaxes the inverted arc folds into the destination Sun.
  const light=ease(t,.60,.717)*(leaving?1-ease(t,.716,.83):1);
  glow(x,y,size*.61,'#ff9e55',light*.70);
  ctx.globalAlpha=light;
  lens(x,y,target.r*(.51+.49*exit),target.r*.31*(1-exit),-target.r*.2*(1-exit),
   size*.078*(1-exit)**1.8,.62*(1-exit));
  ctx.globalAlpha=1;
 }
 function landing(t,now){
  const {x,y}=target;
  const reveal=returning?ease(t,.745,.84):ease(t,.69,.84);
  // Punch through the lens to the real solar textures before revealing the UI.
  if(reveal<1){
   ctx.save();ctx.globalCompositeOperation='destination-out';
   if(!returning)glow(x,y,target.r*(1+reveal*5),'#ffffff',ease(t,.64,.74));
   ctx.globalAlpha=reveal;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.restore();
  }
  if(t<.70)return;
  const settled=readyAt===undefined?0:ease(now-readyAt,0,settleTime);
  if(!entering)destination.style.setProperty('--flight-focus',String(leaving?ease(t,.74,.86):settled));
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [i,p] of points.entries()){
   const appear=ease(t,.70+(i%6)*.009,.845);
   if(!appear)continue;
   const bend=returning ? .93*(1-appear) : 0;
   const dx=p.x-x,dy=p.y-y;
   const px=x+appear*(dx*Math.cos(bend)-dy*Math.sin(bend));
   const py=y+appear*(dy*Math.cos(bend)+dx*Math.sin(bend));
   const r=Math.min(44,p.r*.98)*(1+settled*.4);
   ctx.globalAlpha=appear*(1-settled);
   glow(px,py,r*1.35,['#79beff','#ffb68c','#d39bff'][i%3]);
   glow(px,py,r*.5,'#fff6e8');
  }
  ctx.restore();
 }
 function draw(now){
  const onMap=entering&&!landed||leaving&&landed;
  if(!motion.enabled||!myOrbit.active&&!onMap)return finish();
  if(nextFrame&&now<nextFrame-1){
   frame=requestAnimationFrame(draw);return;
  }
  if(interval)nextFrame=(!nextFrame||now-nextFrame>interval?now:nextFrame)+interval;
  start??=now;
  // Composite the stationary sky once behind the translucent launch.
  if(cacheSky&&now-start<400)motion.surface?.personalSky?.(true);
  // Discard the excess of a late frame. Filter short/long pairs as well,
  // so a rushed callback after a stall cannot nearly stop the ship.
  if(entering&&!interval&&readyAt===undefined){
   if(previous!==undefined){
    const gap=now-previous;
    period+=.12*(Math.min(gap,50)-period);
    const advance=Math.min(gap,Math.max(20,period*1.1));
    step=step===undefined?advance:step+(advance-step)*.35;
    start+=gap-step;
   }
   previous=now;
  }
  const t=Math.min(1,(now-start)/duration);
  // Let the halo clear the screen before mounting the destination. Give
  // layout a few frames before the camera needs the Sun and cover positions.
  if(!returning&&t>=waveEnd){
   transfer();
   if(!target&&t>=focusAt)measureArrival();
  }
  if(t>=.85&&readyAt===undefined&&points){
   const waiting=!local&&points.some(p=>p.el.querySelector('img:not(.ready)'));
   if(!waiting||now-start>=duration+200){
    readyAt=now;
    document.body.classList.add('flightArrived');
   }
  }
  if(readyAt!==undefined&&now-readyAt>=settleTime)return finish();
  // Outbound frames paint the whole sky opaquely once the map fades.
  if(returning||t<ignitionAt||t>=.84)ctx.clearRect(0,0,w,h);
  if(!returning&&t<.84)outbound(t);
  else if(returning&&t<.60)inward(t);
  else if(t<.84){
   transfer();
   ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h);
  }else transfer();
  if(returning&&t>.425&&t<.84)crossing(t);
  if(landed&&t>=.64)landing(t,now);
  scene.children[1].style.opacity=String(ease(t,0,.08)*(1-(returning?ease(t,.52,.69):ease(t,.185,.302))));
  if(readyAt!==undefined)scene.lastChild.style.opacity=String(1-ease(now-readyAt,0,200));
  frame=requestAnimationFrame(draw);
 }
 // A tap during the final dissolve should release the modal immediately.
 scene.onclick=()=>{if(readyAt!==undefined)finish()};
 scene.lastChild.onclick=finish;
 scene.oncancel=e=>{e.preventDefault();finish()};
 scene.onkeydown=e=>e.stopPropagation();
 document.addEventListener('visibilitychange',finish);
 window.addEventListener('resize',finish);
 document.body.classList.add('inFlight');
 if(entering)document.body.classList.add('flightEntering');
 motion.setFlight?.(true);
 if(typeof idleOrbit!=='undefined')idleOrbit.sync();
 if(cacheSky)motion.surface?.personalSky?.(true);
 document.body.append(scene);scene.showModal();
 if(returning)$('orbitWorld').classList.add('falling');
 else if(!entering)departure.classList.add('launching');
 frame=requestAnimationFrame(draw);
}

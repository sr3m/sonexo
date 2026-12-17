// A visit and a return share the same landing. Use the live Sun and the
// mounted album positions so that neither has to be replaced at handoff.
function orbitFlight(arrive,returning=true){
 if(!motion.enabled||document.hidden)return arrive();
 const scene=document.createElement('dialog');
 scene.id='orbitFlight';
 const title=returning?tr('Regresando a Mi Órbita','Returning to My Orbit'):tr('Viajando a otra órbita','Traveling to another orbit');
 scene.setAttribute('aria-label',title);
 scene.innerHTML='<canvas aria-hidden="true"></canvas><div><small>SONEXO</small><strong>'+title+
  '</strong></div><button class="chip">'+tr('Omitir','Skip')+ic('next')+'</button>';
 const canvas=scene.firstChild,ctx=canvas.getContext('2d');
 if(!ctx||!scene.showModal)return arrive();
 const w=innerWidth,h=innerHeight,size=Math.min(w,h);
 const scale=Math.min(devicePixelRatio,1.7,Math.sqrt((motion.limited?800000:1600000)/(w*h)));
 canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
 const {field,galaxy,glow,blackHole,lens,passage}=flightSky(ctx,w,h,motion.lightweight);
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
 if(!returning&&!myOrbit.active)myOrbit.openHome();
 const departure=$('orbitWorld'),origin=center($('orbitSun'));
 const outgoing=returning?covers():[];
 let frame,start,done=false,landed=false,target,points,readyAt;
 function transfer(){
  if(landed)return;
  landed=true;
  arrive();
  target=center($('orbitSun'));
  points=covers();
  $('orbitWorld').classList.add('landing');
 }
 function finish(){
  if(done)return;
  done=true;cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',finish);
  window.removeEventListener('resize',finish);
  if(myOrbit.active&&!landed)transfer();
  const world=$('orbitWorld');
  world?.classList.remove('landing','falling');
  world?.style.removeProperty('--flight-focus');
  document.body.classList.remove('inFlight','flightArrived');
  scene.close();scene.remove();
  $('orbitClose')?.focus({preventScroll:true});
 }
 // Reuse the six fixed outlines for this flight. Only the jet changes shape.
 const outlines=new Map();
 function rocket(x,y,angle,k,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
  function shape(path,fill){
   let outline=outlines.get(path);
   if(!outline){outline=new Path2D(path);outlines.set(path,outline)}
   ctx.fillStyle=fill;ctx.fill(outline);
  }
  function disk(x,y,r,color){
   ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  const flame=72+6*Math.sin(147*t);
  glow(-36,0,50,'#ff5a23');
  const jet=ctx.createLinearGradient(-flame,0,-22,0);
  jet.addColorStop(0,'#ff254500');jet.addColorStop(.55,'#ff6630');jet.addColorStop(1,'#fff8b1');
  ctx.fillStyle=jet;ctx.fill(new Path2D('M-23 -6 Q-45 -8 -'+flame+' 0 Q-45 8 -23 6Z'));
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
 function outbound(t){
  // The ship and the spiral share the live Sun's position at launch. As
  // the camera tracks the ship, the real covers recede into the same core.
  const zoom=ease(t,.035,.31),fade=ease(t,.12,.30);
  const lift=ease(t,.04,.26),drift=ease(t,.23,.50);
  const sx=mix(origin.x,w*.245,zoom)-w*.72*drift;
  const sy=mix(origin.y,h*.65,zoom)+h*.32*drift;
  if(!landed){
   departure.style.translate=(sx-origin.x)+'px '+(sy-origin.y)+'px';
   departure.style.scale=String(1-.91*zoom);
   departure.style.opacity=String(1-fade);
   if(t>=.31)transfer();
  }
  const wide=w>h,ax=w*(wide?.76:.73),ay=h*(wide?.32:.255);
  const focus=ease(t,.57,.76),dive=ease(t,.66,.825);
  const x=target?mix(ax,target.x,focus):ax,y=target?mix(ay,target.y,focus):ay;
  const warp=Math.sin(Math.PI*ease(t,.30,.68))**2;
  ctx.globalAlpha=fade;
  ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h);
  if(fade>0)field(x,y,t*.095+ease(t,.26,.68)*1.32,warp*.88,warp*2.2);
  ctx.globalAlpha=ease(t,.09,.23);
  if(t<.5&&ctx.globalAlpha>0)galaxy(sx,sy,size*(1.08-.51*zoom),-.54,.23+t*.89,.57,true);
  ctx.globalAlpha=ease(t,.115,.30);
  if(ctx.globalAlpha>0)galaxy(x,y,size*(.20+.12*ease(t,.32,.60)+.46*focus+1.33*dive*dive),-.47+.28*dive,-.24-t*.83,.48+.31*focus+.17*dive,false);
  ctx.globalAlpha=1;
  if(warp>.05){
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=warp;
   glow(x,y,size*.6,'#385bd1',.42);
   ctx.translate(x,y);ctx.rotate(-.46);ctx.scale(1,.028);
   glow(0,0,size*.82,'#9dbfff');ctx.restore();
  }
  // Let the rocket reach a fixed target before moving the camera into it.
  if(t>.02&&t<.615){
   const u=ease(t,.17,.615),v=1-u;
   const rx=mix(origin.x+origin.r*.58,w*.466,lift),ry=mix(origin.y-origin.r*.51,h*.505,lift);
   const cx=w*.607,cy=h*.443;
   const heading=mix(-.56,Math.atan2((cy-ry)*v+(ay-cy)*u,(cx-rx)*v+(ax-cx)*u),lift);
   const k=Math.min(2.05,size/284)*ease(t,.02,.13)*(.49+.63*ease(t,.18,.39))*(1-ease(t,.435,.615));
   rocket(rx*v*v+2*cx*v*u+ax*u*u,ry*v*v+2*cy*v*u+ay*u*u,heading,k,t);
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
  const warp=Math.sin(Math.PI*u)**2;
  ctx.globalAlpha=ease(t,.44,.55)*(1-exit)*.76;
  field(x,y,u*1.24,warp,3.6*warp);
  ctx.globalAlpha=1;
  passage(x,y,u);
  if(!target)return;
  // As the lens relaxes the inverted arc folds into the destination Sun.
  const light=ease(t,.60,.68);
  glow(x,y,size*.61,'#ff9e55',light*.70);
  ctx.globalAlpha=light;
  lens(x,y,target.r*(.36+.64*exit),target.r*.31*(1-exit),-target.r*.2*(1-exit),
   size*.18*(1-exit)**1.5,1.4*(1-exit));
  ctx.globalAlpha=1;
 }
 function landing(t,now){
  const {x,y}=target;
  const reveal=returning?ease(t,.745,.84):ease(t,.69,.84);
  // Punch through the lens to the real solar textures before revealing the UI.
  ctx.save();ctx.globalCompositeOperation='destination-out';
  if(!returning)glow(x,y,target.r*(1+reveal*5),'#ffffff',ease(t,.64,.74));
  ctx.globalAlpha=reveal;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.restore();
  if(t<.70)return;
  const settled=readyAt===undefined?0:ease(now-readyAt,0,660);
  $('orbitWorld').style.setProperty('--flight-focus',String(settled));
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [i,p] of points.entries()){
   const appear=ease(t,.70+(i%6)*.009,.845);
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
  if(!myOrbit.active||!motion.enabled)return finish();
  start??=now;
  const duration=returning?4100:4850;
  const t=Math.min(1,(now-start)/duration);
  if(t>=.85&&readyAt===undefined&&points){
   const waiting=points.some(p=>p.el.querySelector('img:not(.ready)'));
   if(!waiting||now-start>=duration+200){
    readyAt=now;
    document.body.classList.add('flightArrived');
   }
  }
  if(readyAt!==undefined&&now-readyAt>=660)return finish();
  ctx.clearRect(0,0,w,h);
  if(!returning&&t<.84)outbound(t);
  else if(returning&&t<.60)inward(t);
  else{
   transfer();
   ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h);
  }
  if(returning&&t>.425&&t<.84)crossing(t);
  if(landed&&t>=.64)landing(t,now);
  scene.children[1].style.opacity=String(ease(t,0,.1)*(1-ease(t,.52,.69)));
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
 document.body.append(scene);scene.showModal();
 if(returning)$('orbitWorld').classList.add('falling');
 else departure.classList.add('launching');
 frame=requestAnimationFrame(draw);
}

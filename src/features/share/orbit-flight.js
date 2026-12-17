// A visit and a return share the same landing. Use the live Sun and the
// mounted album positions so that neither has to be replaced at handoff.
function orbitFlight(onReturn){
 const returning=!!onReturn;
 if(!motion.enabled||document.hidden)return onReturn?.();
 const scene=document.createElement('dialog');
 scene.id='orbitFlight';
 const title=returning?tr('Regresando a Mi Órbita','Returning to My Orbit'):tr('Viajando a otra órbita','Traveling to another orbit');
 scene.setAttribute('aria-label',title);
 scene.innerHTML='<canvas aria-hidden="true"></canvas><div><small>SONEXO</small><strong>'+title+
  '</strong></div><button class="chip">'+tr('Omitir','Skip')+ic('next')+'</button>';
 const canvas=scene.firstChild,ctx=canvas.getContext('2d');
 if(!ctx||!scene.showModal)return onReturn?.();
 const w=innerWidth,h=innerHeight,size=Math.min(w,h);
 const scale=Math.min(devicePixelRatio,1.7,Math.sqrt((motion.limited?800000:1600000)/(w*h)));
 canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
 const {field,galaxy,glow,blackHole}=flightSky(ctx,w,h,motion.lightweight);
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
 const origin=returning?center($('orbitSun')):null;
 const outgoing=returning?covers():[];
 let frame,start,done=false,landed=false,target,points,readyAt;
 function transfer(){
  if(landed)return;
  landed=true;
  onReturn?.();
  target=center($('orbitSun'));
  points=covers();
  $('orbitWorld').classList.add('landing');
 }
 function finish(){
  if(done)return;
  done=true;cancelAnimationFrame(frame);
  document.removeEventListener('visibilitychange',finish);
  window.removeEventListener('resize',finish);
  if(myOrbit.active&&!landed&&returning)transfer();
  const world=$('orbitWorld');
  world?.classList.remove('landing','falling');
  world?.style.removeProperty('--flight-focus');
  document.body.classList.remove('inFlight','flightArrived');
  scene.close();scene.remove();
  if(returning)$('orbitClose')?.focus({preventScroll:true});
 }
 // A banked ship with two engine nacelles, swept wings and reflected light.
 function rocket(x,y,angle,k,t){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);
  function shape(path,fill){ctx.fillStyle=fill;ctx.fill(new Path2D(path))}
  const metal=ctx.createLinearGradient(0,-9,0,9);
  for(const [p,c] of [[0,'#7093bc'],[.26,'#f1f6ff'],[.52,'#a6b5cb'],[.85,'#37475e'],[1,'#f89973']])metal.addColorStop(p,c);
  for(const sign of [-1,1]){
   ctx.save();ctx.scale(1,sign);
   shape('M16 3 L-19 24 L-33 24 L-23 6Z',sign<0?'#9cb7d6':'#46566e');
   shape('M-7 12 L-25 24 L-32 24 L-21 12Z','#cc2746');
   shape('M-12 6 L-25 18 L-20 7Z','#26344b');
   ctx.translate(-22,10);glow(-9,0,24,'#4ea6ff',.88);
   const jet=ctx.createLinearGradient(-78,0,0,0);
   jet.addColorStop(0,'#5e5aff00');jet.addColorStop(.73,'#54bcff');jet.addColorStop(1,'#fff');
   shape('M0 -3 Q-35 -3 -78 0 Q-35 3 0 3Z',jet);
   shape('M-4 -3H12L25 0L12 3H-4Z',metal);
   glow(-5,0,7,'#ecfdff');ctx.restore();
  }
  shape('M-24 -6 Q0 -11 21 -5 L43 0 L21 5 Q0 11 -24 6Z',metal);
  shape('M5 -4 Q16 -5 23 0 L9 3 L2 0Z','#162841');
  shape('M6 -3 L14 -3 L18 -1 L9 0Z','#79bfea');
  shape('M-29 0 L-21 -4 L1 0 L-21 3Z','#a51435');
  glow(-27,0,12+Math.sin(t*81),'#63ccff');
  ctx.restore();
 }
 function outbound(t){
  const push=ease(t,.06,.41),warp=Math.sin(Math.PI*ease(t,.16,.62));
  const focus=ease(t,.29,.66),dive=ease(t,.60,.80);
  const x=mix(w*.76,target.x,focus),y=mix(h*.257,target.y,focus);
  field(x,y,t*.11+ease(t,.15,.64)*1.65,warp,warp*2.65);
  if(push<1)galaxy(w*(.34-.98*push),h*(.55+.54*push),size*(.69+.42*push),-.58,.36+t*.81,.58,true);
  const radius=size*(.13+.08*push+.46*focus+1.17*dive*dive);
  galaxy(x,y,radius,-.48+.26*dive,-.24-t*.73,.42+.38*focus+.17*dive,false);
  if(warp>.05){
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=warp;
   glow(x,y,size*.6,'#385bd1',.55);
   ctx.translate(x,y);ctx.rotate(-.46);ctx.scale(1,.028);
   glow(0,0,size*.82,'#9dbfff');ctx.restore();
  }
  const u=ease(t,.01,.59),v=1-u;
  const rx=w*(.34*v*v+1.04*v*u)+x*u*u,ry=h*(.55*v*v+.99*v*u)+y*u*u;
  const heading=Math.atan2(-.055*h*v+(y-.495*h)*u,.18*w*v+(x-.52*w)*u);
  if(t<.59)rocket(rx,ry,heading,Math.min(1.85,size/345)*(.38+.92*warp)*(1-ease(t,.44,.59)),t);
 }
 function inward(t){
  const x=mix(Math.max(.25*w,Math.min(.75*w,origin.x)),w/2,ease(t,.18,.53));
  const y=mix(Math.max(.25*h,Math.min(.75*h,origin.y)),h/2,ease(t,.18,.53));
  const pull=ease(t,.02,.48),cross=ease(t,.43,.60);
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
  ctx.globalAlpha=pull;
  field(x,y,-.6*pull,.56*pull,2.75*pull);
  ctx.globalAlpha=1-ease(t,.53,.60);
  blackHole(x,y,size*(.14*ease(t,0,.22)+.05*pull)+Math.hypot(w,h)*cross*.64,t*4);
  ctx.globalAlpha=1;
 }
 function landing(t,now){
  const {x,y}=target;
  const reveal=ease(t,.69,.84);
  // Punch through the lens to the real solar textures before revealing the UI.
  ctx.save();ctx.globalCompositeOperation='destination-out';
  glow(x,y,target.r*(1+reveal*5),'#ffffff',ease(t,.64,.74));
  ctx.globalAlpha=reveal;ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.restore();
  if(t<.70)return;
  const settled=readyAt===undefined?0:ease(now-readyAt,0,660);
  $('orbitWorld').style.setProperty('--flight-focus',String(settled));
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const [i,p] of points.entries()){
   const appear=ease(t,.70+(i%6)*.009,.845);
   const px=mix(x,p.x,appear),py=mix(y,p.y,appear);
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
  if(returning&&t<.60)inward(t);
  else{
   transfer();
   ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h);
   if(t<.84){
    if(returning){
     const exit=ease(t,.60,.82);
     ctx.globalAlpha=ease(t,.60,.65);
     field(target.x,target.y,exit*.82,1-exit,-2*(1-exit));
     ctx.globalAlpha=1;
     glow(target.x,target.y,size*.67,'#ff9042',exit);
    }else outbound(t);
   }
   landing(t,now);
  }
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
 else{transfer();ctx.fillStyle='#050612';ctx.fillRect(0,0,w,h)}
 frame=requestAnimationFrame(draw);
}

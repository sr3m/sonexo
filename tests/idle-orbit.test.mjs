import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../src/features/motion/idle-orbit.js',import.meta.url),'utf8');
function pointerOn(selector,pointerId=1){
 const target={closest:query=>query.split(',').some(s=>s.trim()===selector)?target:null};
 return {pointerId,target};
}

function setup(space=false,sample={id:'song',t:'A'},project=null,PerformanceObserver){
 const events={},timers=new Map(),frames=new Map(),camera={ms:0,pitch:0,shear:0};
 let now=0,next=0,angle=0,requests=0;
 const listen={addEventListener:(name,callback)=>events[name]=callback};
 const classes=new Set(),bodyClasses=new Set();
 const body={classList:{toggle:(k,on)=>on?bodyClasses.add(k):bodyClasses.delete(k),contains:k=>bodyClasses.has(k)}};
 const env={
  PerformanceObserver,trace:{hidden:true},$:(id)=>id==="trace"?env.trace:{hidden:true},window:listen,document:{...listen,hidden:false,body},
  app:{...listen,classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)}},
  performance:{now:()=>now},MutationObserver:class{constructor(fn){events.changed=fn}observe(){}},
  setTimeout:(fn,delay)=>{timers.set(++next,{fn,due:now+delay});return next},
  clearTimeout:id=>timers.delete(id),
  requestAnimationFrame:fn=>{requests++;frames.set(++next,fn);return next},
  cancelAnimationFrame:id=>frames.delete(id),
  graph:{root:{id:'song'},records:[{}],mounted:new Set(),w:1000,h:700},
  currentSample:sample,streaming:{},youtubePlayback:{},streamPlaying:true,seeking:false,motion:{enabled:true},
  loopMotion:{duration:0,elapsed:()=>now/1000},
  explorer3d:{enabled:space,render:()=>camera.renders=(camera.renders||0)+1,drift:(a,b,c,paint,seconds)=>{
   camera.time=(camera.time||0)+seconds;
   angle+=a;camera.pitch+=b;camera.shear+=c;assert.equal(paint,false);
  }},quickMap:false,orbitZoom:(ms,amount,returning,duration,direct)=>{
   camera.ms+=ms;camera.amount=amount;camera.returning=returning;
   project?.(ms,amount,returning,duration,direct);
  },
  stage:{classList:{contains:k=>classes.has(k)}},results:{hidden:true},overlay:{hidden:true},
  plane:{classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)},
   style:{setProperty:(k,value)=>{
    camera[k]=value.slice(7,-1).split(',').map(Number);
    if(k==='--orbit-matrix')angle=camera[k][1];
   },removeProperty:k=>{delete camera[k];angle=0}}}
 };
 events.drag=on=>{
  if(on)classes.add('drag');else classes.delete('drag');
  events.changed();
 };
 const orbit=Function(...Object.keys(env),source+
  '\nreturn Object.assign(idleOrbit,{hold:on=>{seeking=on},play:(provider,running)=>{streaming=provider;streamPlaying=running;idleOrbit.sync()}})')(...Object.values(env));
 function step(ms){
  now+=ms;
  for(const [id,t] of [...timers])if(now>=t.due){timers.delete(id);t.fn()}
  for(const [id,fn] of [...frames]){frames.delete(id);fn(now)}
  return angle;
 }
 return {env,events,orbit,step,camera,classes,pending:()=>timers.size+frames.size,requests:()=>requests};
}

for(const space of [false,true])test('La órbita '+(space?'3D':'2D')+' espera cinco segundos libres y se detiene durante un gesto',()=>{
 const {orbit,step,events}=setup(space);
 orbit.sync();
 assert.equal(step(4900),0);
 orbit.activity();
 assert.equal(step(4900),0);
 assert.equal(step(100),0);
 const a=step(60);
 assert(a>0&&a<.001);
 events.drag(true);
 assert.equal(step(15000),a);
 events.drag(false);
 assert.equal(step(4980),a);
 step(20);
 assert(step(60)>a);
});

for(const space of [false,true])test('Mi Órbita comparte el reloj '+(space?'3D':'2D')+' sin mover el mapa oculto',()=>{
 const normal=setup(space),local=setup(space);
 const view={count:6,canMove:true,playing:true,area:700000,time:0,draws:0,
  advance(seconds){this.time+=seconds},draw(){this.draws++}};
 normal.orbit.sync();
 local.orbit.sync();local.orbit.setPersonal(view);
 local.orbit.seek(.8);
 for(const ms of [4900,100,...Array(70).fill(100)]){
  local.step(ms);normal.step(ms);
  assert.equal(view.time,normal.env.graph.planetTime||0);
  assert.equal(local.pending(),1);
 }
 assert.ok(view.time>1.8&&view.draws>60);
 assert.equal(local.env.graph.planetTime,undefined);
 assert.equal(local.camera.ms,0);
 const before=view.time;
 view.canMove=false;local.orbit.activity();local.step(8000);
 assert.equal(local.pending(),0);
 view.canMove=true;local.orbit.sync();local.step(5000);local.step(100);
 assert(view.time>before&&view.time-before<.001);
 local.orbit.visibility(true);
 const paused=view.time;
 local.step(10000);local.orbit.visibility(false);local.step(80);
 assert(view.time-paused<.001);
 local.orbit.setPersonal(null);
 const last=view.time;
 local.step(5000);local.step(100);
 assert(local.env.graph.planetTime>0);
 assert.equal(view.time,last);
});

function personalCamera(env){
 const read=name=>readFileSync(new URL('../src/features/'+name+'.js',import.meta.url),'utf8');
 const personal=read('account/orbit');
 return Function('explorer3d','limit',source.split('const idleOrbit=')[0]+
  read('explore3d/explore3d').split('const explorer3d=')[0]+
  read('account/orbit-layout')+
  'let system=null,time=0,cameraTime=0,yaw=0,pitch=0,shear=0,height=600,zoom=1,width=900,lens,following;'+
  'const tiltState={},currentSample={},minimum=()=>.33;'+
  'let redraws=0;const schedule=()=>redraws++;'+
  personal.slice(personal.indexOf(' const camera={'),personal.indexOf(' function activity()'))+
  `return {advance:camera.advance,count:5,area:480000,canMove:true,playing:false,draw(){},
    settle:camera.settle,moving:()=>!!lens?.moving,redraws:()=>redraws,
    pose:()=>[zoom,cameraTime,yaw,pitch,shear,planetMotion(time,1,0,5,cameraTime).radius],
    angle:()=>planetMotion(time,1,0,5,cameraTime).turn};`)(env.explorer3d,(v,a,b)=>Math.max(a,Math.min(b,v)));
}

test('Mi Órbita tolera una interrupción breve del reloj y recupera el detalle al detener el zoom',()=>{
 const view=personalCamera(setup(false).env);
 for(let i=0;i<300;i++)view.advance(1/60,true,1/60,1,120);
 const [zoom]=view.pose(),angle=view.angle();
 assert.ok(zoom<.92&&view.moving());
 for(let i=0;i<3;i++)view.advance(.1,true,.1,null,120);
 assert.ok(view.moving());
 assert.equal(view.pose()[0],zoom);
 assert.notEqual(view.angle(),angle);
 view.advance(.1,true,.1,null,120);
 assert.equal(view.moving(),false);
 view.advance(.1,true,.1,1,120);
 view.settle();view.settle();
 assert.equal(view.moving(),false);
 assert.equal(view.redraws(),1);
 view.advance(.1,true,.1,1,120);
 view.advance(.1,false,.1,null,120);
 assert.equal(view.moving(),false);
});

for(const space of [false,true])test('Mi Órbita '+(space?'3D':'2D')+' sin música conserva la cámara y solo avanza el giro',()=>{
 const {orbit,step,env,events}=setup(space);
 env.loopMotion.duration=120;
 const view=personalCamera(env);
 orbit.setPersonal(view);step(4500);events.pointermove({movementX:2});step(500);
 const initial=view.pose();
 step(8);const firstAngle=view.angle();assert.ok(firstAngle<0);
 step(9);assert.ok(view.angle()<firstAngle);
 assert.deepEqual(view.pose(),initial);
 view.playing=true;orbit.sync();
 for(let i=0;i<60;i++)step(34);
 const paused=view.pose(),angle=view.angle();
 assert.ok(paused[0]<initial[0]);
 view.playing=false;orbit.sync();
 for(let i=0;i<60;i++)step(50);
 assert.deepEqual(view.pose(),paused);
 assert.ok(view.angle()<angle);
 view.playing=true;orbit.sync();step(34);
 assert.notDeepEqual(view.pose(),paused);
});

test('Mi Órbita adapta la frecuencia sin ralentizar el giro con video o ahorro de datos',()=>{
 for(const [video,saving,hz,fps] of [[false,false,60,60],[true,false,120,120],[false,true,120,30]]){
  const {orbit,step,env,pending}=setup();
  env.motion.saving=saving;
  if(video)orbit.play(env.youtubePlayback,true);
  const view={count:72,area:900000,canMove:true,playing:true,time:0,draws:0,
   advance(seconds){this.time+=seconds},draw(){this.draws++}};
  orbit.setPersonal(view);step(5000);
  for(let i=0;i<3*hz;i++)step(1000/hz);
  const {draws,time}=view;
  for(let i=0;i<2*hz;i++)step(1000/hz);
  assert.equal(view.draws-draws,2*fps);
  assert.ok(Math.abs(view.time-time-.72)<1e-6);
  assert.equal(pending(),1);
 }
});

test('Las lunas enfocadas giran enseguida sin despertar la cámara y respetan las pausas',()=>{
 const {orbit,step,events,env,pending,requests}=setup();
 const animations=Array.from({length:5},()=>({
  playState:'paused',playbackRate:1,
  play(){this.playState='running'},pause(){this.playState='paused'},
  updatePlaybackRate(rate){this.playbackRate=rate}
 }));
 const view={canMove:true,playing:false};
 const check=state=>{
  assert.ok(animations.every(a=>a.playState===state));
  assert.equal(pending(),0);
 };
 orbit.setPersonal(view);
 assert.equal(pending(),1);
 view.moonAnimations=animations;
 orbit.activity();check('running');
 step(7000);assert.equal(requests(),0);
 events.pointerdown(peek);check('running');
 events.pointerup(peek);check('running');
 for(const id of ['#volumeButton','#volumeLevel','#muteAudio','#out','#orbitSky','.moonPlay']){
  const event=pointerOn(id);
  events.pointerdown(event);check('running');
  events.input(event);events.changed();check('running');
  events.pointerup(event);check('running');
 }
 events.pointerdown(pointerOn('#orbitPlanets [data-point]'));check('paused');
 events.pointerup({pointerId:1});check('running');
 events.pointerdown(pointerOn('#orbitSun',2));events.pointerdown(pointerOn('#orbitSystem .systemCover',3));check('paused');
 events.pointerup({pointerId:2});check('paused');
 orbit.releaseHeld();check('running');
 events.pointerup({pointerId:3});check('running');
 events.pointerdown(pointerOn('#orbitSun',4));check('paused');
 env.motion.backgrounded=true;orbit.visibility(true);orbit.releaseHeld();check('paused');
 env.motion.backgrounded=false;orbit.visibility(false);check('running');
 view.canMove=false;orbit.activity();check('paused');
 view.canMove=true;orbit.activity();check('running');
 env.overlay.hidden=false;events.changed();check('running');
 env.overlay.hidden=true;events.changed();check('running');
 orbit.visibility(true);step(9000);check('paused');
 orbit.visibility(false);check('running');
 env.motion.enabled=false;orbit.sync();check('paused');
 env.motion.enabled=true;view.playing=true;env.currentSample.bpm=140;
 orbit.sync();check('running');
 assert.ok(animations.every(a=>a.playbackRate>1&&a.playbackRate<=1.1));
 view.playing=false;orbit.sync();
 assert.ok(animations.every(a=>a.playbackRate===1));
 orbit.setPersonal(null);
 assert.ok(animations.every(a=>a.playState==='paused'));
 assert.equal(pending(),1);
});

test('La inclinación 3D recorre fases independientes sin acumular deriva',()=>{
 const {orbit,step,camera,env}=setup(true);
 orbit.sync();step(5000);
 function until(phase){
  for(let i=0;i<15000&&(env.graph.planetTime||0)<phase;i++)step(100);
  assert(Math.abs(env.graph.planetTime-phase)<.04);
  assert.equal(camera.time,env.graph.planetTime);
 }
 until(120);
 assert(Math.abs(camera.pitch+.10)<.001);
 assert(Math.abs(camera.shear-.07)<.001);
 assert(Math.abs(step(0))<.001);
 until(480);
 for(const value of [step(0),camera.pitch,camera.shear])assert(Math.abs(value)<.001);
});

test('El avance es suave, con tempo acotado y sin acelerones al cambiar de posición',()=>{
 function measure(bpm,seconds,position){
  const {orbit,step,env}=setup(true);
  env.currentSample.bpm=bpm;
  env.loopMotion.duration=seconds;
  env.loopMotion.elapsed=()=>position;
  orbit.sync();step(5000);
  for(let i=0;i<130;i++)step(100);
  const t=env.graph.planetTime;
  for(let i=0;i<100;i++)step(100);
  return env.graph.planetTime-t;
 }
 const slow=measure(70,200,0),medium=measure(120,200,0),fast=measure(180,200,0);
 assert(slow<medium&&medium<fast&&slow>=3.23&&fast<3.97);
 assert.equal(measure(120,200,150),medium);
 for(const duration of [0,Infinity,NaN,7,30,185,7200]){
  assert(Math.abs(measure(0,duration,0)-3.6)<1e-8);
 }
});

test('El alejamiento máximo ocurre a mitad de pista y el regreso continúa durante el fundido',()=>{
 for(const seconds of [7,30,184,273,7200]){
  const {orbit,step,camera,env}=setup(true);
  const half=seconds/2;
  let elapsed=0;
  env.loopMotion.duration=seconds;
  env.loopMotion.elapsed=()=>elapsed;
  orbit.sync();step(5000);
  function at(t){elapsed=t;step(100);return camera.amount}
  assert.equal(at(0),0);
  let last=0;
  for(let i=1;i<=100;i++){
   const next=at(half*i/100);
   assert.equal(camera.returning,i===100);
   assert(next>last);last=next;
  }
  assert.equal(last,1);
  for(let i=1;i<=100;i++){
   const next=at(half+half*i/100);
   assert(camera.returning);
   assert(next<last);last=next;
  }
  assert.equal(last,0);
  assert(at(seconds-Math.min(3,seconds*.2))>0);
  assert(at(seconds-.01)>0);
  assert.equal(at(seconds),0);
  assert.equal(at(seconds+5),0);
  env.loopMotion.duration=0;
  assert.equal(at(3),null);
 }
});

test('El vaivén 2D mueve las ramas a distintas velocidades y compensa la perspectiva de portadas y letras',()=>{
 const {orbit,step,camera,events}=setup();
 orbit.sync();step(5000);
 for(let n=0;n<580;n++)step(100);
 const [a,b,c,d]=camera['--orbit-matrix'],[x,y,z,w]=camera['--orbit-inverse'];
 assert(Math.abs(b)>Math.abs(c)*1.5);
 assert(d<a-.02);
 for(const err of [a*x+c*y-1,b*x+d*y,a*z+c*w,b*z+d*w-1])assert(Math.abs(err)<1e-6);
 const t=camera.ms;
 events.drag(true);step(30000);
 assert.equal(camera.ms,t);
 orbit.reset();
 assert.equal(camera['--orbit-matrix'],undefined);
 assert.equal(camera['--orbit-inverse'],undefined);
});

test('La cámara se aligera con retrasos sostenidos, conserva el tempo y recupera la calidad',()=>{
 const {orbit,step,camera,classes,events}=setup(true);
 orbit.sync();step(5000);
 for(let i=0;i<120;i++)step(1000/60);
 assert(!classes.has('orbitLite'));
 const before=camera.ms;
 for(let i=0;i<12;i++)step(140);
 assert(classes.has('orbitLite'));
 assert(Math.abs(camera.ms-before-12*140)<1e-5);
 for(let i=0;i<480;i++)step(1000/60);
 assert(!classes.has('orbitLite'));
 for(let i=0;i<10;i++)step(100);
 assert(classes.has('orbitLite'));
 events.drag(true);
 assert(!classes.has('orbitLite'));
 const paused=camera.ms;
 step(5000);
 assert.equal(camera.ms,paused);
});

test('Los equipos de baja capacidad simplifican efectos a 60 Hz y no acumulan trabajo al ocultar la pestaña',()=>{
 const {env,orbit,step,camera,classes}=setup(true);
 env.motion.limited=true;
 orbit.sync();step(5000);
 assert(classes.has('orbitLite'));
 step(8);assert.equal(camera.ms,8);
 step(9);assert.equal(camera.ms,17);
 const frozen=camera.ms;
 env.document.hidden=true;orbit.sync();step(20000);
 assert.equal(camera.ms,frozen);
 assert(!classes.has('orbitLite'));
 env.document.hidden=false;orbit.sync();step(5000);
 step(67);assert.equal(camera.ms-frozen,67);
});

for(const space of [false,true])test('Sin audio, el mapa '+(space?'3D':'2D')+' arranca cinco segundos después del último contacto',()=>{
 const {orbit,step,events,env,pending}=setup(space,null);
 orbit.play(null,false);
 step(4400);events.pointerdown(pointerOn('#stage'));
 step(5300);assert(!orbit.moving);
 events.pointerup({pointerId:1});
 step(4000);events.wheel({...pointerOn('#stage'),deltaY:35});
 step(4000);events.keydown({...pointerOn('#stage'),key:'Tab'});
 step(4000);events.pointermove({...pointerOn('#stage'),movementX:10});
 step(4999);assert(!orbit.moving);assert.equal(pending(),1);
 step(1);assert(orbit.moving);
 step(100);const t=env.graph.planetTime;assert(t>0);
 events.pointerdown(pointerOn('#stage'));step(6000);assert.equal(env.graph.planetTime,t);
 events.pointerup({pointerId:1});step(5000);step(100);assert(env.graph.planetTime>t);
 events.drag(true);step(5500);assert(!orbit.moving);
 events.drag(false);step(4999);assert(!orbit.moving);
 step(1);assert(orbit.moving);
});

test('Al tocar la galaxia y pausar el audio se esperan cinco segundos desde el gesto',()=>{
 const {orbit,step,events,pending}=setup(true);
 orbit.sync();step(4100);
 events.pointerdown(pointerOn('#stage'));events.pointerup({pointerId:1});
 orbit.play({},false);
 step(900);assert(!orbit.moving);assert.equal(pending(),1);
 step(4099);assert(!orbit.moving);
 step(1);assert(orbit.moving);
});

test('Salir de la pestaña cancela el giro y sus despertares sin adelantar la cámara al volver',()=>{
 for(const mobile of [false,true]){
  const {env,orbit,step,camera,pending,events}=setup(true);
  env.motion.lightweight=mobile;
  orbit.sync();step(5000);step(100);
  assert(orbit.moving);
  const before=env.graph.planetTime,elapsed=camera.ms;
  env.motion.backgrounded=true;orbit.visibility(true);
  events.focus();events.changed();orbit.sync();
  assert.equal(pending(),0);
  step(3600000);
  assert.equal(env.graph.planetTime,before);
  env.motion.backgrounded=false;orbit.visibility(false);
  assert(orbit.moving);assert.equal(pending(),1);
  step(100);
  assert.equal(camera.ms-elapsed,100);
  assert(env.graph.planetTime>before&&env.graph.planetTime-before<.001);
  env.motion.backgrounded=true;orbit.visibility(true);
  env.graph.root={id:'other'};orbit.sync();step(20000);
  assert.equal(pending(),0);
  env.motion.backgrounded=false;orbit.visibility(false);
  step(4999);assert(!orbit.moving);step(1);assert(orbit.moving);
 }
});

test('Comenzar a reproducir sin tocar el mapa no retrasa una espera ya iniciada',()=>{
 const {orbit,step,pending}=setup();
 orbit.play({},false);step(3500);orbit.play({},true);
 assert.equal(pending(),1);
 step(1499);assert(!orbit.moving);
 step(1);assert(orbit.moving);
});

test('Una pista pausada o ajena al mapa no impone su tempo ni su duración',()=>{
 for(const playing of [false,true]){
  const {orbit,step,env,camera}=setup(true);
  if(playing)env.currentSample.id='other';
  env.currentSample.bpm=180;
  env.loopMotion.duration=185;
  env.loopMotion.elapsed=()=>assert.fail('No corresponde leer el reloj de otra pista');
  orbit.play({},playing);
  step(4999);assert(!orbit.moving);
  step(1);for(let i=0;i<107;i++)step(100);
  assert.equal(camera.ms,10700);assert.equal(camera.amount,null);
 }
});

test('La vista de pistas y los árboles mueven la cámara sin abrir niveles',()=>{
 for(const kind of ['disc','atlas']){
  const {orbit,step,env,camera}=setup(true,null);
  env.graph[kind]=true;orbit.sync();
  step(5000);assert(step(100)>0);assert.equal(camera.renders,1);
  assert.equal(camera.ms,0);
 }
});

for(const space of [false,true])test('Los paneles no retrasan el inicio ni detienen el giro en '+(space?'3D':'2D'),()=>{
 for(const playing of [false,true]){
  const {orbit,env,step,events,pending}=setup(space);
  orbit.play({},playing);step(4400);
  env.overlay.hidden=false;events.changed();
  for(const id of ['#mobileMore','#tune','#panel','#query','#volumeLevel']){
   const event=pointerOn(id);
   events.pointerdown(event);events.wheel(event);events.input(event);events.keydown(event);
   events.pointermove({...event,movementY:3});
   step(120);
   events.pointerup(event);
  }
  assert(orbit.moving);step(100);
  const time=env.graph.planetTime;
  env.overlay.hidden=true;env.results.hidden=false;events.changed();step(100);
  assert(env.graph.planetTime>time);assert.equal(pending(),1);
  env.results.hidden=true;events.changed();
  const held=[];
  env.motion.holdMap=on=>held.push(on);
  events.pointerdown(pointerOn('#stage'));events.pointerdown(pointerOn('#stage',2));
  assert(!orbit.moving);step(7000);
  events.pointerup({pointerId:1});step(5500);assert(!orbit.moving);
  events.pointercancel({pointerId:2});step(4999);assert(!orbit.moving);
  step(1);assert(orbit.moving);assert.equal(pending(),1);
  assert.deepEqual(held,[true,false]);
 }
});

test('El mapa vacío y el movimiento reducido suspenden el inicio automático',()=>{
 const {orbit,step,env}=setup(false,null);
 const still=()=>{orbit.sync();step(10100);assert.equal(step(100),0)};
 env.graph.records=[];still();
 env.graph.records=[{}];env.motion.enabled=false;still();
 env.motion.enabled=true;orbit.sync();step(5000);assert(step(100)>0);
});

for(const lightweight of [false,true])test('La órbita '+(lightweight?'móvil':'de escritorio')+' comparte el reloj de los haces y dibuja en cada refresco de 60 a 165 Hz',()=>{
 for(const space of [false,true])for(const hz of [60,75,90,120,144,165]){
  const {env,step,events,orbit,camera,classes,pending,requests}=setup(space);
  let lights=0,orbiting=false;
  Object.assign(env.motion,{
   lightweight,advanceLights:()=>lights++,setOrbit:on=>orbiting=on
  });
  orbit.sync();step(5000);
  assert(orbiting&&classes.has('orbitLite')===lightweight);
  for(let n=0;n<hz*6;n++){
   orbit.sync();
   step(1000/hz);
   assert.equal(pending(),1);
  }
  assert.equal(lights,hz*6);
  assert(requests()<=hz*6+2);
  assert(camera.ms>5900&&camera.ms<6080);
  assert(env.graph.planetTime>1.65&&env.graph.planetTime<1.82);
  const frozen=camera.ms;
  events.drag(true);
  assert.equal(pending(),0);assert(!orbiting);
  events.drag(false);step(5000);
  env.overlay.hidden=false;events.changed();
  assert(orbiting);assert.equal(pending(),1);
  step(17);assert.equal(camera.ms-frozen,17);
  env.overlay.hidden=true;events.changed();step(50);
  assert.equal(pending(),1);assert.equal(camera.ms-frozen,67);
 }
});

for(const space of [false,true])test('Las acciones del centro en '+(space?'3D':'2D')+' esperan al último gesto sin detener la reproducción',()=>{
 const {orbit,step,events,classes,pending}=setup(space);
 const hidden=()=>classes.has('idlePlayback');
 orbit.sync();step(4700);events.pointermove({...pointerOn('#stage'),movementX:1});step(300);
 assert(orbit.moving);assert(!hidden());
 step(4600);assert(!hidden());
 step(100);assert(hidden());assert.equal(pending(),1);
 events.pointermove({movementX:0,movementY:0});assert(hidden());
 for(const type of ['pointermove','wheel','keydown','input']){
  events[type]({movementY:1});assert(!hidden());assert(orbit.moving);
  step(5000);assert(hidden());assert.equal(pending(),1);
 }
 events.pointerdown(pointerOn('#stage'));step(6000);assert(!hidden());
 events.pointerup({pointerId:1});step(4900);assert(!hidden());
 step(100);assert(hidden());
 orbit.play({},false);assert(!hidden());step(6000);assert(!hidden());assert(orbit.moving);
 orbit.play({},true);step(100);assert(hidden());
 orbit.reset();assert(!hidden());assert.equal(pending(),0);
});

test('Girar sin audio, con otra pista o en otro tipo de mapa conserva las acciones del centro',()=>{
 for(const sample of [null,{id:'other',t:'B'}]){
  const {orbit,classes,step}=setup(true,sample);
  orbit.sync();step(5100);assert(orbit.moving);assert(!classes.has('idlePlayback'));
 }
 for(const type of ['atlas','disc']){
  const {orbit,env,classes,step}=setup(true);
  env.graph[type]=true;
  orbit.sync();step(5100);assert(orbit.moving);assert(!classes.has('idlePlayback'));
 }
});

test('Pausar el fragmento mantiene la órbita y no reactiva el sonido',()=>{
 const clock=setup(true);
 const {env,orbit,step}=clock;
 env.audio={paused:false,ended:false};
 const session=Function(...Object.keys(env),source+';streaming=null;return idleOrbit')(...Object.values(env));
 session.sync();step(4999);assert(!env.graph.planetTime);
 step(1);for(let i=0;i<50;i++)step(100);
 const t=env.graph.planetTime;assert(t>1.3&&t<1.45);
 env.audio.paused=true;session.sync();step(20000);
 assert(env.graph.planetTime>t);assert(env.audio.paused);
 orbit.reset();assert(!env.graph.planetTime);
});

test('Planetas y anillos giran en sentido antihorario sin perder el orden de los vecinos',()=>{
 const code=readFileSync(new URL('../src/features/explore3d/explore3d.js',import.meta.url),'utf8');
 const at=Function(code.split('function orbitSample')[0]+';return planetMotion')();
 for(const n of [2,4,6,16,50])for(let t=0;t<120;t+=.25){
  const angles=Array.from({length:n},(_,i)=>i*Math.PI*2/n+at(t,i,0,n).turn);
  for(let i=1;i<n;i++)assert(angles[i]>angles[i-1]);
  assert(angles[0]+2*Math.PI>angles.at(-1));
 }
 assert.notEqual(at(8,1,0,6).turn,at(8,2,0,6).turn);
 const inner=at(8,1,0,6).turn,outer=at(8,1,2,6).turn;
 assert(inner < -1.3);
 assert(inner<outer&&outer<0);
 assert(at(-8,1,0,6).turn>0);
 // En anillos lentos la oscilación tampoco debe invertir el avance al arrancar.
 for(const depth of [0,1,3,6,12])for(let i=0;i<6;i++){
  const turn=t=>at(t,depth*6+i,depth,6).turn;
  let previous=turn(0);
  for(let j=1;j<=480;j++){
   const next=turn(j/10);
   assert(next<previous,`Anillo ${depth}, planeta ${i}, t=${j/10}`);
   previous=next;
  }
 }
});

test('Leer, ajustar el volumen y mover el visor no afectan la espera ni la órbita',()=>{
 const {orbit,events,step,camera}=setup(true);
 const useControls=()=>{
  const target={closest:()=>null};
  for(const type of ['pointerdown','pointermove','pointerup','wheel','keydown']){
   events[type]?.({type,target,pointerId:1,key:'ArrowRight',deltaY:22});
  }
  events.changed();
 };
 orbit.sync();
 step(4700);useControls();step(300);
 assert(orbit.moving);
 step(80);
 const before=camera.ms;
 useControls();step(80);
 assert(orbit.moving);
 assert(camera.ms>before);
});

test('La órbita móvil reduce dibujos bajo carga y sigue el reloj musical al recuperarse',()=>{
 const {env,step,orbit,camera,pending}=setup(true);
 let frames=0;
 Object.assign(env.motion,{lightweight:true,advanceLights:()=>frames++});
 orbit.sync();step(5000);
 const advance=(n,ms)=>{frames=0;for(let i=0;i<n;i++)step(ms);return frames};
 const normal=advance(180,1000/60);
 advance(12,150);
 const after=advance(60,1000/60);
 assert(after<normal/4);
 advance(900,1000/60);
 assert(advance(180,1000/60)>=normal-2);
 assert(pending()===1);
 env.document.hidden=true;orbit.sync();
 const previous=camera.ms;
 assert.equal(advance(120,1000/60),0);
 assert.equal(camera.ms,previous);
});

test('Reloj de streaming, órbita y cámara completan una canción con avisos cada 500 ms',()=>{
 const read=file=>readFileSync(new URL('../src/features/'+file+'.js',import.meta.url),'utf8');
 for(const space of [true,false])for(const mobile of [true,false]){
  const elements=new Map();
  const env={item:()=>null,SEED:[],retained:6,showBranches(){},tr:s=>s,
   $:id=>{
    if(!elements.has(id))elements.set(id,{style:{setProperty(){}},hidden:true,setAttribute(){}});
    return elements.get(id);
   },
   limit:(x,a,b)=>Math.min(b,Math.max(a,x)),levelFor:z=>Math.log(z)/Math.log(.73),
   layerScale:(d,l)=>.73**(l-d),explorer3d:{enabled:space,render(){}},
   motion:{lightweight:mobile},streaming:{},loopOn:false,isRunning:()=>true,document:{hidden:false}};
  const sim=setup(space,undefined,(...args)=>camera.orbitZoom(...args));
  env.performance=sim.env.performance;
  sim.env.motion.lightweight=mobile;
  const camera=Function(...Object.keys(env),[read('map/viewport'),read('player/loop-motion'),`
   graph={root:{id:'song'},w:motion.lightweight?390:1024,h:844,center:{y:330}};
   visibleDepth=0;
   return {orbitZoom,loopMotion,zoom:()=>zoom,finish:()=>finishOrbitZoom(graph.root)};
  `].join('\n'))(...Object.values(env));
  sim.env.loopMotion.elapsed=camera.loopMotion.elapsed;
  Object.defineProperty(sim.env.loopMotion,'duration',{get:()=>camera.loopMotion.duration});
  camera.loopMotion.sync();
  sim.orbit.sync();
  let last=1;
  for(let ms=0;ms<30000;ms+=20){
   if(ms%500===0)camera.loopMotion.seek(ms/30000,30);
   sim.step(20);
   const zoom=camera.zoom();
   if(ms<5000)assert.equal(zoom,1);
   if(ms===14980)assert(Math.abs(zoom-(mobile ? .5 : .65))<.0001,String(zoom));
   if(ms<15000)assert(zoom<=last);
   if(ms>=15040)assert(zoom>=last);
   if(ms>=15000&&ms<29980)assert(zoom<1);
   last=zoom;
  }
  camera.finish();
  assert.equal(camera.zoom(),1);
  assert.equal(env.$('zoomVal').textContent,'100%');
 }
});

test('La barra comparte un solo cuadro, incluso en pausa y antes de los cinco segundos',()=>{
 for(const space of [true,false]){
  const draws=[];
  const {env,orbit,step,requests,pending}=setup(space,undefined,(...args)=>draws.push(args));
  orbit.play({},false);
  for(let i=0;i<=50;i++)orbit.seek(i/100);
  assert.equal(requests(),1);
  step(16);
  assert.deepEqual(draws,[[0,1,true,0,true]]);
  orbit.seek(.25);step(16);
  assert(Math.abs(draws.at(-1)[1]-.5)<1e-10);
  assert.equal(draws.at(-1)[2],false);
  orbit.seek(.9);orbit.cancelSeek();step(16);
  assert.equal(draws.length,2);
  step(5000);
  assert(orbit.moving);
  orbit.seek(.3);orbit.seek(1);
  assert.equal(pending(),1);
  step(60);
  assert.deepEqual(draws.at(-1),[0,0,true,0,true]);
  orbit.seek(.4);orbit.visibility(true);
  assert.equal(pending(),0);
  env.currentSample.id='other';orbit.seek(.5);
  assert.equal(pending(),0);
 }
});

test('Al cambiar a la siguiente canción no reinicia el giro, la rampa ni la espera de cinco segundos',()=>{
 for(const space of [true,false]){
  const {env,orbit,step,pending}=setup(space);
  orbit.sync();step(5000);
  for(let i=0;i<55;i++)step(80);
  const before=env.graph.planetTime;
  env.graph.root={id:'next'};env.currentSample.id='next';
  env.graph.carryOrbit=true;
  orbit.sync();delete env.graph.carryOrbit;
  assert(orbit.moving);assert.equal(pending(),1);
  step(80);
  assert(Math.abs(env.graph.planetTime-before-.08*.36)<1e-8);
  env.graph.root={id:'unrelated'};orbit.sync();
  assert(!orbit.moving);
 }
});

test('La barra gira el mapa y los planetas en ambos sentidos incluso antes del inicio y en pausa',()=>{
 for(const space of [false,true])for(const duration of [30,210,7200]){
  const {env,orbit,step,camera}=setup(space);
  env.loopMotion.duration=duration;
  orbit.play({},false);
  const at=f=>{
   orbit.seek(f);
   const angle=step(17);
   assert(Math.abs(env.graph.planetTime-f*duration*.36)<1e-9);
   if(space)assert(Math.abs(camera.time-env.graph.planetTime)<1e-9);
   return [angle,camera.pitch,camera.shear,...(camera['--orbit-matrix']||[])];
  };
  const first=at(.25),amount=camera.amount;
  const second=at(.75);
  assert(Math.abs(amount-camera.amount)<1e-9);
  assert.notDeepEqual(first,second);
  at(1);at(0);
  const rewind=at(.25);
  first.forEach((v,i)=>assert(Math.abs(v-rewind[i])<1e-9));
  assert(!orbit.moving);
 }
});

test('Al sujetar la barra se detiene el avance y al soltarla se mantiene el tempo sin otro reloj',()=>{
 for(const space of [false,true])for(const lightweight of [false,true]){
  const {env,orbit,step,pending}=setup(space);
  env.motion.lightweight=lightweight;
  env.loopMotion.duration=180;
  env.loopMotion.elapsed=()=>45;
  orbit.sync();step(5000);
  for(let i=0;i<50;i++)step(100);
  const before=env.graph.planetTime;
  orbit.hold(true);
  orbit.seek(.5);orbit.seek(.9);orbit.seek(.75);step(100);
  const target=env.graph.planetTime;
  assert(Math.abs(target-before-90*.36)<1e-8);
  for(let i=0;i<20;i++)step(100);
  assert.equal(env.graph.planetTime,target);
  assert.equal(pending(),1);
  orbit.seek(.25);step(100);
  assert(Math.abs(env.graph.planetTime-before)<1e-8);
  orbit.hold(false);step(100);
  assert(Math.abs(env.graph.planetTime-before-.036)<1e-8);
 }
});

test('Rebobinar la inclinación 3D conserva la cara y el límite, sin deformar las órbitas',()=>{
 const src=readFileSync(new URL('../src/features/explore3d/explore3d.js',import.meta.url),'utf8');
 const {advanceTilt,planetMotion,maxOrbitTilt}=Function('limit',src.split('const explorer3d=')[0]+
  ';return {advanceTilt,planetMotion,maxOrbitTilt}')((x,a,b)=>Math.min(b,Math.max(a,x)));
 for(const face of [0,Math.PI]){
  const state={};
  const start=face+.24;
  const back=advanceTilt(state,start,-62);
  assert(Math.abs(back-face)<=maxOrbitTilt);
  assert(Math.abs(advanceTilt(state,back,62)-start)<1e-9);
 }
 for(const time of [-500,-5,-1,0,1,5]){
  const {ease,radius}=planetMotion(time,3,1,6);
  assert(ease>=0&&ease<=1&&radius>.96&&radius<=1);
 }
});

test('La órbita mantiene la ficha abierta y deja de medir al retirar el cursor',()=>{
 for(const space of [false,true]){
  const {env,orbit,step}=setup(space);
  let count=0;
  env.graph.followTrace=()=>count++;
  env.trace.hidden=false;
  orbit.sync();step(5000);step(65);step(65);
  assert(orbit.moving&&!env.trace.hidden);
  assert(count>=2);
  const before=count;
  env.trace.hidden=true;step(65);
  assert.equal(count,before);
 }
});

test('El vídeo y el reposo mantienen 60 fps en Retina sin adelantar la cámara ni el reloj',()=>{
 function run(width,provider){
  let draws=0;
  const {env,orbit,step,camera,pending}=setup(true);
  env.graph.w=width;env.graph.h=1341;env.graph.mounted=new Set([0,1,2]);
  env.motion.advanceLights=()=>draws++;
  orbit.play(provider==='youtube'?env.youtubePlayback:{},provider!=='idle');
  step(5000);
  const advance=ms=>{for(let i=0;i<ms*60/1000;i++)step(1000/60)};
  advance(18000);
  const before=camera.ms;
  draws=0;
  advance(10000);
  assert.equal(pending(),1);
  const elapsed=camera.ms-before;
  assert(Math.abs(elapsed-10000)<100);
  env.document.hidden=true;
  orbit.visibility(true);
  const stop=draws;
  advance(1000);
  assert.equal(draws,stop);
  assert.equal(pending(),0);
  return draws;
 }
 for(const width of [390,2056])for(const provider of ['youtube','idle','music']){
  assert.equal(run(width,provider),600);
 }
});

test('Cambiar de pestaña antes del primer giro conserva la espera de la galaxia aunque no haya audio',()=>{
 for(const away of [500,1600]){
  const {orbit,step,events,env,pending}=setup(true,null);
  orbit.play(null,false);step(4000);
  events.blur({type:'blur'});
  env.motion.backgrounded=true;orbit.visibility(true);
  step(away);assert.equal(pending(),0);
  env.motion.backgrounded=false;orbit.visibility(false);
  assert.equal(orbit.moving,away>=1000);
  if(away<1000)step(1000-away);
  assert(orbit.moving);step(100);
  assert(env.graph.planetTime>0);assert.equal(pending(),1);
 }
});

test('La órbita recupera una suelta perdida al pasar por el visor de video',()=>{
 for(const type of ['pointermove','lostpointercapture']){
  const {orbit,step,events,pending}=setup(false,null);
  orbit.sync();
  events.pointerdown(pointerOn('#stage',4));step(6000);
  assert(!orbit.moving);
  events[type]({type,pointerId:4,buttons:1});step(5100);
  assert(!orbit.moving);
  events[type]({type,pointerId:4,buttons:0});
  step(4900);assert(!orbit.moving);
  step(100);assert(orbit.moving);assert.equal(pending(),1);
 }
});

const peek={pointerId:5,target:{closest:selector=>selector.includes('#peekNext')}};
for(const space of [false,true])test('Ver siguiente canción conserva el giro y los controles en reposo '+(space?'3D':'2D'),()=>{
 const {orbit,step,events,classes,env}=setup(space);
 orbit.sync();step(5000);step(100);
 const t=env.graph.planetTime;
 for(let i=0;i<2;i++){
  events.pointermove({...peek,movementX:1});
  events.pointerdown(peek);step(100);events.pointerup(peek);
  events.keydown({...peek,key:'Enter'});step(100);
  assert(classes.has('idlePlayback'));assert(orbit.moving);
 }
 assert(env.graph.planetTime>t);
});

for(const playing of [false,true])test('Mi Órbita conserva la espera y el giro al ajustar controles '+(playing?'con música':'sin música'),()=>{
 const {orbit,step,events,env,pending}=setup(true);
 const view={count:6,canMove:true,playing,time:0,advance(dt){this.time+=dt},draw(){}};
 orbit.play(env.youtubePlayback,playing);
 orbit.setPersonal(view);
 const code=readFileSync(new URL('../src/features/account/orbit.js',import.meta.url),'utf8');
 const start=code.lastIndexOf("document.addEventListener('click'");
 const click=code.slice(start,code.indexOf('},true);',start)+8);
 const focus=code.slice(code.indexOf("root.addEventListener('focusout'"),code.indexOf(' function gestures(sky)'));
 const root={...env.document,contains:()=>false};
 Function('root','document','active','activity','idleOrbit','queueMicrotask','inspect','hovered',focus)(
  root,env.document,()=>true,orbit.activity,orbit,fn=>fn(),()=>{},null);
 Function('document','active','activity','idleOrbit',click)(env.document,()=>true,orbit.activity,orbit);
 const slider=pointerOn('#volumeLevel');
 step(4700);events.pointerdown(slider);events.input(slider);events.keydown(slider);events.wheel(slider);
 step(300);step(100);
 assert.ok(view.time>0,'El control pulsado no debe aplazar el inicio');
 events.pointerup(slider);
 for(const id of ['#peekNext','#nextSongInfo','#volumeButton','#volumeLevel','#muteAudio','#seek','#orbitPlay','#orbitSky']){
  const before=view.time;
  const e=pointerOn(id,3);
  events.pointerdown(e);env.document.activeElement=e.target;events.focusout();
  events.input(e);step(100);
  assert(view.time>before,'El giro debe continuar durante la pulsación en '+id);
  const during=view.time;
  events.pointerup(e);events.click(e);
  step(100);
  assert(view.time>during,'El clic no debe reiniciar los cinco segundos de espera en '+id);
 }
 const sun=pointerOn('#orbitSun'),paused=view.time;
 events.pointerdown(sun);events.changed();step(6000);
 assert.equal(view.time,paused);assert.equal(pending(),0);
 events.pointerup(sun);events.click(sun);step(4999);
 assert.equal(view.time,paused);
 step(1);step(100);assert.ok(view.time>paused);
});

test('Discover hands the camera to the browser without leaving a pending frame',()=>{
 const {orbit,step,pending,events}=setup();
 const layer={playState:'paused',playbackRate:1,play(){this.playState='running'},pause(){this.playState='paused'}};
 const view={count:258,area:480000,canMove:true,playing:false,draws:0,
  advance(){},draw(){this.draws++;this.moonAnimations=[layer]}};
 orbit.setPersonal(view);step(5000);step(100);
 assert.equal(view.draws,1);
 assert.equal(layer.playState,'running');
 assert.equal(pending(),0);
 events.pointerdown(pointerOn('#volumeLevel'));
 assert.equal(layer.playState,'running');
 for(const selector of ['#orbitWires .planetDots','#orbitWires .orbitDots']){
  events.pointerdown(pointerOn(selector,2));
  assert.equal(layer.playState,'paused');
  events.pointercancel({pointerId:2});
  assert.equal(layer.playState,'running');
 }
 events.pointerup({pointerId:1});
 step(7000);
 assert.equal(layer.playState,'running');
 assert.equal(view.draws,1);
 view.moonAnimations=null;
 orbit.sync();
 assert.equal(pending(),1);
 step(100);
 assert.equal(view.draws,2,'Volver de Descubrir debe mover la cámara sin otra espera');
});

for(const space of [false,true])test('El mapa '+(space?'3D':'2D')+' reserva margen antes de aumentar el detalle por encima de 55 fps',()=>{
 const {env,orbit,step,classes,events}=setup(space);
 env.motion.lightweight=true;
 env.graph.w=390;
 const frames=(count,fps)=>{for(let i=0;i<count;i++)step(1000/fps)};
 const pixels=()=>env.motion.orbitDetail.pixels;
 orbit.sync();step(5000);
 assert.equal(pixels(),820000);
 frames(210,55);
 frames(215,57);
 assert.equal(pixels(),820000);
 frames(352,58);
 assert.equal(pixels(),12000000);
 assert(!classes.has('orbitLite'));
 step(200);frames(100,60);
 assert.equal(pixels(),12000000);
 frames(60,45);
 assert.ok(pixels()<12000000);
 frames(120,45);
 assert.equal(pixels(),820000);
 assert(classes.has('orbitLite'));
 frames(360,60);
 assert.equal(pixels(),12000000);
 events.drag(true);
 assert.equal(env.motion.orbitDetail,null);
});

test('Los filtros móviles exigen 60 Hz sostenidos aunque la resolución ya sea máxima',()=>{
 const create=Function(source.split('const idleOrbit=')[0]+';return orbitBudget')();
 for(const hz of [30,50,58,59,59.94,60,90,120]){
  const budget=create(true,false);
  const frames=n=>{for(let i=0;i<n;i++)budget.sample(1000/hz,false)};
  const count=Math.ceil(.75*hz);
  frames(2*count-1);
  assert.equal(budget.blur,false);
  frames(1);
  assert.equal(budget.blur,hz>=59.94);
  frames(6*count);
  assert.equal(budget.blur,hz>=59.94);
  budget.sample(100,false);
  assert.equal(budget.blur,false);
  frames(4*count);
  assert.equal(budget.blur,false);
  frames(8*count);
  assert.equal(budget.blur,hz>=59.94);
  budget.slowInteraction();
  assert.equal(budget.blur,false);
 }
});

test('El desenfoque usa el reloj existente y se apaga con caídas, gestos, ahorro y suspensión',()=>{
 const {env,orbit,events,step,pending}=setup(true);
 env.motion.lightweight=true;
 const on=()=>env.document.body.classList.contains('smoothOrbit');
 const frames=(n,hz=60)=>{for(let i=0;i<n;i++)step(1000/hz)};
 orbit.sync();step(5000);
 assert(!on());
 frames(90);
 assert(on());
 assert.equal(pending(),1);
 frames(44,58);
 assert(!on());
 frames(600);
 assert(on());
 events.drag(true);
 assert(!on());
 events.drag(false);step(5000);frames(90);
 assert(on());
 orbit.visibility(true);
 assert(!on());
 orbit.visibility(false);
 assert(!on());
 frames(90);
 assert(on());
 env.motion.saving=true;frames(1);
 assert(!on());
 frames(180);
 assert(!on());
});

test('El detalle cede ante caídas sostenidas y se recalibra al cambiar de pantalla',()=>{
 const create=Function(source.split('const idleOrbit=')[0]+';return orbitBudget')();
 for(const [hz,drop] of [[120,60],[60,55]]){
  const budget=create(false,false);
  const frames=(count,fps)=>{for(let i=0;i<count;i++)budget.sample(1000/fps,false)};
  frames(3*hz,hz);
  assert.equal(budget.detail.parts,4);
  frames(Math.ceil(.75*drop),drop);
  assert.equal(budget.detail.parts,2);
  assert.equal(budget.interval,0);
  frames(24*60,60);
  assert.equal(budget.detail.parts,4);
 }
});

test('Una subida fallida espera más antes de volver a cambiar la resolución',()=>{
 const budget=Function(source.split('const idleOrbit=')[0]+';return orbitBudget')()(false,false);
 const frames=(count,fps)=>{for(let i=0;i<count;i++)budget.sample(1000/fps,false)};
 frames(90,60);
 assert.equal(budget.detail.parts,2);
 frames(30,40);
 assert.equal(budget.detail.parts,1);
 frames(135,60);
 assert.equal(budget.detail.parts,1);
 frames(45,60);
 assert.equal(budget.detail.parts,2);
});

test('El lienzo nativo espera seis segundos tras un intento demasiado costoso',()=>{
 const budget=Function(source.split('const idleOrbit=')[0]+';return orbitBudget')()(false,false);
 const frames=(count,fps)=>{for(let i=0;i<count;i++)budget.sample(1000/fps,false)};
 frames(360,120);
 assert.equal(budget.detail.parts,4);
 frames(45,60);
 assert.equal(budget.detail.parts,2);
 frames(719,120);
 assert.equal(budget.detail.parts,2);
 frames(1,120);
 assert.equal(budget.detail.parts,4);
});

test('Mi Órbita comparte los niveles y respeta el ahorro de datos al cambiar en marcha',()=>{
 const {orbit,env,step}=setup();
 const samples=new Set();
 orbit.setPersonal({count:60,canMove:true,playing:false,advance(){},
  draw(){samples.add(env.motion.orbitDetail.samples)}});
 step(5000);
 for(let i=0;i<300;i++)step(1000/60);
 assert.deepEqual([...samples],[24,32,48,80]);
 samples.clear();
 env.motion.saving=true;
 for(let i=0;i<300;i++)step(1000/60);
 assert.deepEqual([...samples],[24]);
});

test('Una interacción lenta reduce el detalle una vez y aplaza la recuperación aun a 60 fps',()=>{
 let notify;
 class Observer{
  static supportedEntryTypes=['event'];
  constructor(fn){notify=(...entries)=>fn({getEntries:()=>entries})}
  observe(options){assert.deepEqual(options,{type:'event',durationThreshold:160})}
 }
 const {env,orbit,step,events}=setup(true,undefined,null,Observer);
 const advance=n=>{for(let i=0;i<n;i++)step(1000/60)};
 const parts=()=>env.motion.orbitDetail.parts;
 const slow={interactionId:1,duration:168,startTime:8350};
 orbit.sync();step(5000);advance(220);
 assert.equal(parts(),4);
 notify({...slow,interactionId:0},{...slow,startTime:4000},{...slow,duration:144});
 advance(1);assert.equal(parts(),4);
 notify(slow);notify(slow);
 advance(1);assert.equal(parts(),2);
 advance(170);assert.equal(parts(),2);
 advance(120);assert.equal(parts(),4);
 events.drag(true);notify(slow);
 assert.equal(env.motion.orbitDetail,null);
});

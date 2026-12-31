import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const source=readFileSync(new URL('../src/features/motion/motion.js',import.meta.url),'utf8');
function fixture({mobile=false,depth=0,saveData=false,memory=8,clock={}}={}){
 const element=()=>{
  const classes=new Set(),handlers={};
  return {
   style:{setProperty(k,v){this[k]=v}},dataset:{},
   classList:{toggle(k,on){if(on)classes.add(k);else classes.delete(k)},contains:k=>classes.has(k)},
   addEventListener(k,fn){handlers[k]=fn},emit(k='change',event){handlers[k](event)},
   setAttribute(){},prepend(child){this.first=child},children:[],append(...nodes){this.children.push(...nodes)},firstElementChild:{style:{}}
  };
 };
 const app=element(),stage=element(),plane=element(),audio=element(),lights=new Set();
 const reduced=element(),coarse=element(),data=element(),connection=element();
 coarse.matches=mobile;connection.saveData=saveData;
 const window={...element(),navigator:{connection,deviceMemory:memory},CSS:{supports:()=>true},
  matchMedia:q=>q.includes('prefers-reduced-data')?data:coarse};
 const document=element();
 let created=0,canvases=0;
 document.createElement=tag=>{
  if(tag==='span')created++;
  if(tag==='canvas')canvases++;
  return element();
 };
 const group=element();
 group.prepend=child=>{child.parentNode=group;child.remove=()=>lights.delete(child);lights.add(child)};
 const lines={querySelector:selector=>({getAttribute:()=>'M0 0L1 '+selector.match(/\d+/)[0]})};
 const records=Array.from({length:8},()=>({depth,parent:-1}));
 const graph={w:mobile?390:1366,leader:4,records,bands:{[depth]:records.map((_,i)=>i)},
  mounted:new Map([[depth,{group,lines}]])};
 const changes=[],record=name=>hidden=>changes.push([name,hidden]),interrupted=[];
 const env={app,stage,plane,audio,graph,reduced,document,window,visibleDepth:depth,appearance:{effects:[]},...clock,
  cancelMapGestures:()=>interrupted.push('map'),myOrbit:{releaseAll:()=>interrupted.push('personal')},
  releaseSeekBar:()=>interrupted.push('seek'),
  idleOrbit:{visibility:record('orbit'),releaseHeld:()=>interrupted.push('clock')},
  scheduleLyricAffinity:{visibility:record('lyrics')},mapVisibility:record('map'),
  palettes:[],loopMotion:{visibility:record('loop'),project(){},release(){}},read:()=>false,limit:(v,a,b)=>Math.max(a,Math.min(v,b))};
 const motion=Function(...Object.keys(env),source+';return motion')(...Object.values(env));
 motion.refresh();
 return {motion,app,lights,document,window,changes,interrupted,reduced,connection,data,background:app.first,plane,stage,graph,
  created:()=>created,canvases:()=>canvases,element};
}

test('Ocultar, congelar y restaurar la página suspenden el mapa una sola vez hasta estar visible',()=>{
 const {window,document,motion,app,changes}=fixture();
 window.emit('pagehide');
 assert(motion.backgrounded&&app.classList.contains('backgrounded'));
 document.hidden=true;document.emit('visibilitychange');
 document.emit('freeze');
 window.emit('pageshow');
 document.hidden=false;document.emit('visibilitychange');
 assert(motion.suspended);
 assert.equal(changes.length,4);
 document.emit('resume');
 window.emit('pageshow');
 assert(!motion.suspended&&!app.classList.contains('backgrounded'));
 assert.deepEqual(changes,[true,false].flatMap(value=>['map','orbit','loop','lyrics'].map(k=>[k,value])));
 motion.holdMap(true);
 document.emit('freeze');document.emit('resume');
 assert(motion.suspended&&!motion.backgrounded);
});

test('Una interrupción libera los mapas, la barra y el reloj incluso sin pointercancel de WebKit',()=>{
 const {document,window,interrupted,motion}=fixture();
 const check=()=>assert.deepEqual(interrupted.splice(0),['map','personal','seek','clock']);
 const display=covered=>document.emit('sonexo:ios:display',{detail:{covered,saving:false}});
 display(false);
 document.emit('sonexo:ios:display',{detail:{covered:false,saving:true}});
 assert.deepEqual(interrupted,[]);
 display(true);display(true);window.emit('pagehide');document.emit('freeze');
 check();
 display(false);window.emit('pageshow');document.emit('resume');
 assert(!motion.suspended);
 document.hidden=true;document.emit('visibilitychange');check();
 document.hidden=false;document.emit('visibilitychange');
 document.emit('freeze');check();document.emit('resume');
 window.emit('pagehide');check();window.emit('pageshow');
 window.emit('orientationchange');check();
 Object.assign(window,{innerWidth:1180,innerHeight:820});
 window.emit('resize');check();
 window.innerHeight-=40;window.emit('resize');
 assert.deepEqual(interrupted,[]);
 assert(!motion.backgrounded);
});

test('Cerrar una hoja de iOS solo reactiva el dibujo si la página ya está visible',()=>{
 const {motion,app,changes,document,connection,lights}=fixture({mobile:true});
 const display=(covered,saving)=>document.emit('sonexo:ios:display',{detail:{covered,saving}});
 display(true,false);
 display(true,false);
 assert(motion.backgrounded&&app.classList.contains('sleeping'));
 document.hidden=true;document.emit('visibilitychange');
 display(false,true);
 assert(motion.backgrounded&&motion.saving);
 assert.equal(changes.length,4);
 document.hidden=false;document.emit('visibilitychange');
 assert(!motion.suspended);
 assert.equal(lights.size,0);
 assert.deepEqual(changes,[true,false].flatMap(value=>['map','orbit','loop','lyrics'].map(k=>[k,value])));
 connection.saveData=true;connection.emit();
 display(false,false);
 assert(motion.saving);
 connection.saveData=false;connection.emit();
 assert(!motion.saving);
 assert.equal(lights.size,4);
});

test('El mapa conserva el pulso dorado con menos capas, luces y polvo en móvil',()=>{
 const full=fixture(),small=fixture({mobile:true});
 assert.equal(full.lights.size,6);
 assert(full.app.classList.contains('drifting'));
 for(const f of [small,fixture({memory:2}),fixture({depth:3})]){
  assert.equal(f.lights.size,f===small?4:3);
  assert.match([...f.lights][0].className,/goldenLight/);
  assert(f.app.classList.contains('skyMotion'));
 }
 assert(!small.app.classList.contains('drifting'));
 assert(small.background.innerHTML.length<full.background.innerHTML.length*.6);
});

test('El lienzo conserva cada trazo, tono y brillo del cielo SVG sin montar sus nodos',()=>{
 const field=Function('Path2D',source.slice(0,source.indexOf('function haloTint'))+';return starField')(
  class {constructor(d){this.d=d}});
 for(const compact of [false,true]){
  const svg=field(compact),strokes=[];
  field(compact,{stroke(path){strokes.push([path.d,this.strokeStyle,this.lineWidth,this.globalAlpha])}});
  const paths=[...svg.matchAll(/<path d="([^"]+)" stroke="([^"]+)" stroke-width="([^"]+)" opacity="([^"]+)"/g)];
  assert.equal(paths.length,9);
  assert.deepEqual(strokes,paths.map(([,d,color,width,alpha])=>
   [d,color==='currentColor'?'#cedaff':color,Number(width),Number(alpha)]));
 }
});

test('Las estrellas lejanas pulsan a ritmos distintos y se reutilizan al entrar en Mi Órbita',()=>{
 for(const [options,count] of [[{},32],[{mobile:true},14],[{memory:2},14]]){
  const {motion,background}=fixture(options);
  const stars=()=>background.children.filter(node=>node.className==='twinkle');
  const initial=stars();
  assert.equal(initial.length,count);
  const durations=initial.map(el=>parseFloat(el.style.animationDuration));
  const delays=initial.map(el=>parseFloat(el.style.animationDelay));
  assert(durations.every(s=>s>=4&&s<=9));
  assert(delays.every(s=>s<=0));
  assert(new Set(durations).size>1);
  assert(new Set(delays).size>1);
  motion.setOrbit(true);
  motion.refresh();
  assert.equal(stars().length,count);
  stars().forEach((star,i)=>assert.equal(star,initial[i]));
  assert.equal(background.children.filter(node=>node.className==='shootingStar').length,1);
 }
});

test('La deriva lenta se suma al encuadre del mapa y a la proyección de Mi Órbita',()=>{
 const css=readFileSync(new URL('../src/features/motion/motion.css',import.meta.url),'utf8');
 for(const selector of ['main.skyMotion::before','.skyMotion .orbitDust']){
  const rule=css.split(selector)[1]?.split('}')[0];
  assert.match(rule,/animation-composition:\s*add/);
  const seconds=Number(rule.match(/animation:\s*\w+\s+([\d.]+)s/)?.[1]);
  assert(seconds>=30);
 }
 assert.match(css,/\.skyMotion\s+\.twinkle\s*\{[^}]*animation:\s*twinkle/);
 const {motion,app,document}=fixture();
 motion.setFlight(true);
 assert(app.classList.contains('sleeping'));
 motion.setFlight(false);
 assert(!app.classList.contains('sleeping'));
 for(const saving of [true,false]){
  document.emit('sonexo:ios:display',{detail:{covered:false,saving}});
  assert.equal(app.classList.contains('skyMotion'),!saving);
 }
});

test('La estrella fugaz se conserva en todos los temas y en Descubrir sin iluminar el cielo entero',()=>{
 const css=readFileSync(new URL('../src/features/motion/motion.css',import.meta.url),'utf8');
 const themes=readFileSync(new URL('../src/styles/appearance.css',import.meta.url),'utf8');
 const orbit=readFileSync(new URL('../src/features/account/orbit.css',import.meta.url),'utf8');
 for(const sheet of [themes,orbit])assert.doesNotMatch(sheet,/\.shootingStar[^{]*\{[^}]*display:\s*none/);
 assert.doesNotMatch(css,/\.orbitLite[^{}]*\.shootingStar[^{}]*\{[^}]*animation-play-state:\s*paused/);
 const sky=css.match(/^\.soundscape\s*\{([^}]+)\}/m)[1];
 assert.doesNotMatch(sky,/^\s*opacity:/m);
 assert.match(sky,/--sky-opacity:\s*\.1;/);
 const period=Number(css.match(/\.skyMotion \.shootingStar\s*\{\s*animation: meteorFlight ([\d.]+)s/)[1]);
 assert.equal(period,6.5);
 const flight=css.split('@keyframes meteorFlight')[1].split('\n}')[0];
 const frames=[...flight.matchAll(/([\d.]+)%(?:,\s*100%)?\s*\{\s*opacity:\s*([\d.]+)/g)];
 // Reducir la espera conserva los tiempos y el brillo de la estela.
 assert.deepEqual(frames.map(([,percent,opacity])=>[Math.round(percent*period*10),Number(opacity)]),
  [[0,0],[364,.26],[780,.1],[1235,0]]);
});

test('Durante el giro, la cámara y las capas aplican juntos el cambio de movimiento reducido',()=>{
 const {reduced,motion,app}=fixture();
 let reads=0;
 Object.defineProperty(reduced,'matches',{get(){reads++;return true}});
 motion.setOrbit(true);
 assert.ok(motion.enabled&&app.classList.contains('flowing'));
 assert.equal(reads,0,'Un cuadro no debe consumir el cambio antes del evento');
 reduced.emit();
 assert.ok(!motion.enabled&&!app.classList.contains('flowing'));
});

test('El pulso de la canción en móvil respeta el movimiento reducido, el ahorro y los equipos limitados',()=>{
 const f=fixture({mobile:true});
 assert(f.app.classList.contains('songPulse'));
 assert(!f.app.classList.contains('drifting'));
 assert.equal(f.canvases(),0);
 f.reduced.matches=true;f.reduced.emit();
 assert(!f.app.classList.contains('flowing'));
 assert(!f.app.classList.contains('songPulse'));
 f.reduced.matches=false;f.reduced.emit();
 assert(f.app.classList.contains('songPulse'));
 f.connection.saveData=true;f.connection.emit();
 assert(!f.app.classList.contains('songPulse'));
 f.connection.saveData=false;f.connection.emit();
 assert(f.app.classList.contains('songPulse'));
 f.data.matches=true;f.data.emit();
 assert(!f.app.classList.contains('songPulse'));
 assert(!fixture({memory:2}).app.classList.contains('songPulse'));
});

test('Los haces se alternan sin recrearse ni reiniciar su reloj en cada actualización',()=>{
 const f=fixture({mobile:true});
 const [a,b]=f.lights;
 assert.notEqual(a.dataset.routeIndex,b.dataset.routeIndex);
 assert.notEqual(a.style.animationDuration,b.style.animationDuration);
 const phase=el=>-parseFloat(el.style.animationDelay)/parseFloat(el.style.animationDuration);
 assert(phase(a)<phase(b));
 const initial=[a.style.animationDelay,b.style.animationDelay];
 for(let i=0;i<40;i++){f.graph.leader=i%8;f.motion.refresh()}
 assert.equal(f.created(),4);
 assert.deepEqual([a,b].map(el=>el.style.animationDelay),initial);
 assert.equal(+a.dataset.routeIndex,7);
 const css=readFileSync(new URL('../src/features/motion/motion.css',import.meta.url),'utf8');
 const flow=css.slice(css.indexOf('@keyframes flowAlong'),css.indexOf('@media (max-width:680px)',css.indexOf('@keyframes flowAlong')));
 assert.match(flow,/offset-distance: 100%/);
 assert.doesNotMatch(flow,/opacity:\s*0;|step-end/);
});

test('La visibilidad aplaza el trabajo y las preferencias desactivan las animaciones decorativas',()=>{
 const f=fixture({saveData:true});
 assert.equal(f.created(),0);
 f.document.hidden=true;f.document.emit('visibilitychange');
 f.connection.saveData=false;f.connection.emit();
 for(let i=0;i<20;i++)f.motion.refresh();
 assert(f.app.classList.contains('sleeping'));
 assert.equal(f.created(),0);
 f.document.hidden=false;f.document.emit('visibilitychange');
 assert.equal(f.created(),6);
 f.connection.emit();
 assert.equal(f.created(),6);
 for(const setting of [f.reduced,f.data]){
  setting.matches=true;setting.emit();
  assert.equal(f.lights.size,0);
  assert(!f.app.classList.contains('drifting'));
  assert(!f.app.classList.contains('skyMotion'));
  setting.matches=false;setting.emit();
  assert.equal(f.lights.size,6);
 }
});

test('La luz dorada permanece en la mejor rama y cada haz libre elige otra ruta sin duplicados',()=>{
 for(const mobile of [false,true]){
  const f=fixture({mobile});
  const pool=[...f.lights];
  for(let n=0;n<10;n++)for(const light of pool){
   const previous=+light.dataset.routeIndex;
   light.emit('animationiteration');
   const next=+light.dataset.routeIndex;
   if(previous===f.graph.leader)assert.equal(previous,next);
   else assert.notEqual(previous,next);
   assert.equal(f.motion.lightFor(next),light);
   assert.equal(light.style.offsetPath,'path("M0 0L1 '+next+'")');
   assert.equal(new Set(pool.map(el=>+el.dataset.routeIndex)).size,pool.length);
  }
  const routes=pool.map(el=>el.dataset.routeIndex);
  f.document.hidden=true;
  for(const light of pool)light.emit('animationiteration');
  assert.deepEqual(pool.map(el=>el.dataset.routeIndex),routes);
  f.document.hidden=false;
  f.graph.tempo=120;
  f.motion.refresh();
  assert.deepEqual(pool.map(el=>el.dataset.routeIndex),routes);
  assert.equal(pool[0].style.animationDuration,'4000ms');
  assert.equal(f.created(),pool.length);
  f.reduced.matches=true;f.reduced.emit();
  assert.equal(f.motion.lightFor(f.graph.leader),undefined);
 }
});

test('El paralaje escribe solo al cambiar de píxel y en móvil los halos aprovechan la paleta',()=>{
 const f=fixture({mobile:true});
 let writes=0;
 Object.defineProperty(f.background.style,'transform',{set(){writes++}});
 for(let x=0;x<100;x++)f.motion.move(x,0);
 assert.equal(writes,4);
 f.plane.classList.toggle('wide',true);
 const cover=f.element(),art=f.element();
 cover.isConnected=true;
 cover.classList.add=()=>{};
 cover.querySelector=()=>art;
 art.style.getPropertyValue=k=>k==='--c1'?'#446688':'';
 art.querySelector=()=>({complete:true,naturalWidth:128});
 f.graph.centerEl=cover;f.graph.root={a:{}};
 f.motion.refresh();
 assert.equal(cover.style['--coverTint'],'#446688');
 assert.equal(f.canvases(),0);
});

test('Los haces móviles conservan fase y rutas distintas con un solo reloj a 120 Hz y se detienen al sujetar el mapa',()=>{
 let frame,now=100;
 const clock={
  requestAnimationFrame(fn){assert(!frame);frame=fn;return 1},
  cancelAnimationFrame(){frame=null}
 };
 const f=fixture({mobile:true,clock}),lights=[...f.lights];
 const positions=()=>lights.map(light=>light.style.offsetDistance);
 function fire(){
  const draw=frame;frame=null;draw(now+=1000/120);
 }
 for(let n=0;n<10;n++)f.motion.refresh();
 fire();const initial=positions();fire();
 assert(positions().every((value,i)=>value!==initial[i]));
 f.motion.setOrbit(true);
 assert(!frame);
 const free=lights[1],old=free.dataset.routeIndex;
 for(let n=0;n<30;n++)f.motion.advanceLights(now+=100);
 assert.notEqual(free.dataset.routeIndex,old);
 assert.equal(+lights[0].dataset.routeIndex,f.graph.leader);
 assert.equal(new Set(lights.map(el=>el.dataset.routeIndex)).size,lights.length);
 assert(!frame);
 f.motion.setOrbit(false);
 // Mi Órbita también puede abrirse y cerrarse antes del giro automático.
 f.stage.inert=true;
 f.motion.setOrbit(false);
 assert(!frame);
 f.stage.inert=false;
 f.motion.setOrbit(false);
 const frozen=positions();
 assert(frame);
 f.motion.holdMap(true);assert(!frame);
 f.motion.advanceLights(now+=12000);assert.deepEqual(positions(),frozen);
 f.motion.holdMap(false);fire();assert.deepEqual(positions(),frozen);
 f.motion.setFlight(true);
 assert(!frame&&f.motion.suspended);
 f.motion.holdMap(true);f.motion.setFlight(false);
 assert(!frame&&f.motion.suspended);
 f.motion.holdMap(false);fire();assert.deepEqual(positions(),frozen);
 f.document.hidden=true;f.document.emit('visibilitychange');assert(!frame);
 f.document.hidden=false;f.document.emit('visibilitychange');fire();
 f.reduced.matches=true;f.reduced.emit();
 assert(!frame);assert.equal(f.lights.size,0);
});

test('The sky keeps its texture on large or persistently slow displays and adapts after resizing',()=>{
 let frame;
 const f=fixture({clock:{
  requestAnimationFrame(fn){frame=fn;return 1}
 }});
 const calm=()=>f.app.classList.contains('calmSky');
 const sample=t=>frame(t);
 for(const t of [100,210,320,340,490,590])sample(t);
 assert(!calm());
 sample(690);
 assert(calm());
 Object.assign(f.window,{innerWidth:1100,innerHeight:800});
 f.window.emit('resize');
 f.motion.refresh();assert(!calm());
 Object.assign(f.window,{innerWidth:1920,innerHeight:1080});
 f.window.emit('resize');
 f.motion.refresh();assert(calm());
 assert(f.lights.size>0);
});

const effectBudget=Function(source.split('const motion=')[0]+';return effectBudget')();
test('Map refreshes reuse the viewport until a resize or a return from the background',()=>{
 const {window,motion,document}=fixture();
 let reads=0;
 Object.defineProperty(window,'innerWidth',{get(){reads++;return 1920}});
 for(let i=0;i<5;i++)motion.refresh();
 assert.equal(reads,0);
 window.emit('resize');
 motion.refresh();
 assert.equal(reads,1);
 document.hidden=true;document.emit('visibilitychange');
 document.hidden=false;document.emit('visibilitychange');
 assert.equal(reads,2);
});
const allEffects=['planetGlow','particles','asteroids'];
function performanceRun(){
 const changes=[];
 const budget=effectBudget(names=>changes.push(names));
 let now=0;
 function step(fps,count){
  budget.sample(now);
  for(let i=0;i<count;i++)budget.sample(now+=1000/fps);
 }
 budget.allow(allEffects);
 return {budget,changes,step};
}

test('Effects need headroom above 57 FPS and fall back at 55, even after a fast display',()=>{
 const {budget,changes,step}=performanceRun();
 step(55,250);
 step(57,156);
 step(60,54);
 step(40,36);
 step(58,53);
 budget.pause();
 step(120,215);
 assert.deepEqual(changes,[]);
 step(120,1);
 assert.deepEqual(changes,[['planetGlow']]);
 step(56,153);
 assert.equal(changes.length,1);
 step(58,106);
 assert.deepEqual(changes.at(-1),['planetGlow','particles']);
 step(60,108);
 assert.deepEqual(changes.at(-1),allEffects);
 step(60,216);
 assert.equal(changes.length,3);
 step(55,50);
 assert.deepEqual(changes.at(-1),['planetGlow','particles']);
 step(60,432);
 assert.equal(changes.length,4);
 step(60,54);
 assert.deepEqual(changes.at(-1),allEffects);
 step(20,18);
 assert.deepEqual(changes.at(-1),[]);
});
test('Opting out removes only that effect. Returning to Auto and stutters both require a fresh trial',()=>{
 const {budget,changes,step}=performanceRun();
 budget.allow(['particles','asteroids']);
 step(60,216);
 assert.deepEqual(changes,[['particles'],['particles','asteroids']]);
 budget.allow(['asteroids']);
 assert.deepEqual(changes.at(-1),['asteroids']);
 budget.allow(allEffects);
 step(60,54);
 step(20,1);
 step(60,105);
 assert.equal(changes.length,3);
 step(60,54);
 assert.deepEqual(changes.at(-1),['asteroids','planetGlow']);
 budget.allow([]);
 step(60,600);
 assert.deepEqual(changes.at(-1),[]);
});
test('A slow module, pauses, saving and reduced motion cannot turn effects back on',async()=>{
 let finish,loads=0;
 const imported=new Promise(resolve=>{finish=resolve});
 const appearance={effects:allEffects};
 const clock={requestAnimationFrame:()=>1,cancelAnimationFrame(){},appearance,
  loadPlanetEffects(){loads++;return imported}};
 const f=fixture({clock});
 let now=0;
 function frames(count){
  for(let i=0;i<count;i++)f.motion.advanceLights(now+=1000/60);
 }
 frames(90);
 f.motion.holdMap(true);frames(300);
 f.motion.holdMap(false);frames(90);
 assert.equal(loads,0);
 frames(20);
 assert.equal(loads,1);
 appearance.effects=[];
 f.motion.updateEffects();
 finish({default:app=>names=>app.dataset.effects=names.join(' ')});
 await imported;
 assert.equal(f.app.dataset.effects,'');
 appearance.effects=allEffects;
 f.motion.updateEffects();
 frames(110);
 assert.equal(f.app.dataset.effects,'planetGlow');
 f.reduced.matches=true;f.reduced.emit();frames(300);
 assert.equal(f.app.dataset.effects,'');
 f.reduced.matches=false;f.reduced.emit();frames(110);
 assert.equal(f.app.dataset.effects,'planetGlow');
 f.connection.saveData=true;f.connection.emit();frames(300);
 assert.equal(f.app.dataset.effects,'');
 f.connection.saveData=false;f.connection.emit();frames(110);
 f.document.emit('sonexo:ios:display',{detail:{covered:false,saving:true}});
 frames(300);
 assert.equal(f.app.dataset.effects,'');
});

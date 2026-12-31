import {spanishModule} from './localized-module.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import loopFusion from '../src/features/player/loop-fusion.js';
const read=name=>readFileSync(new URL('../src/features/'+name+'.js',import.meta.url),'utf8');
const source=read('player/loop-motion');
const {loopPose,loopEdge,loopEnvelope,loopEase,loopOpening}=Function(source+';return {loopPose,loopEdge,loopEnvelope,loopEase,loopOpening}')();
const {loopMorph,planetPull,pullRadius}=loopFusion(loopEase);
const from={x:600,y:350,s:90},to={x:300,y:250,s:170};
const end=d=>d.match(/[-\d.]+/g).map(Number).slice(-2);
const start=d=>d.match(/[-\d.]+/g).map(Number).slice(0,2);

test('La contracción empieza y termina por turnos, también con muchos planetas y fragmentos cortos',()=>{
 for(const count of [1,5,7,19,90]){
  const at=t=>Array.from({length:count},(_,i)=>pullRadius(t,i,count));
  assert.ok(at(0).every(r=>r===1));
  assert.ok(at(1).every(r=>r===0));
  assert.ok(at(.31).every(r=>r<1));
  const half=at(.5);
  assert.ok(half.every((r,i)=>!i||r>half[i-1]));
  for(let n=1;n<=50;n++){
   const before=at((n-1)/50);
   assert.ok(at(n/50).every((r,i)=>r<=before[i]));
  }
 }
 assert.ok(pullRadius(.06,0,7)<1);
 assert.equal(pullRadius(.06,1,7),1);
 for(const [f,duration] of [[.95,30],[.9,1]]){
  assert.ok(Math.abs(loopPose(f,from,to,duration).closing-.5)<1e-8);
 }
});

test('Cada curva acompaña sus dos extremos al girar, adelantar y volver atrás',()=>{
 const style=()=>({removeProperty(k){delete this[k]}});
 function peer(x,y){
  const unit={style:style()};
  return {x,y,unit,el:{style:style(),querySelector:()=>unit}};
 }
 const records=[peer(500,250),peer(300,90),peer(100,250),peer(300,410)];
 const graph={records,loopIndex:0,w:600,h:600,center:to};
 const edges=records.slice(1).map(({x,y},j)=>({path:j+1,index:j+1,start:-1,end:j+1,
  d:[300,250,300,250,x,y,x,y],ratio:1}));
 edges.push({path:4,index:null,start:1,end:2,d:[300,90,200,130,100,250],ratio:1});
 const wave=planetPull(graph,{edges:[],to},edges,(edge,d)=>{edge.drawn=d});
 for(const t of [.5,1,.06,.5]){
  wave.paint({closing:t});
  const radii=records.slice(1).map(p=>+p.unit.style.scale);
  if(t===.5)assert.ok(radii[0]<radii[1]&&radii[1]<radii[2]);
  if(t===1)assert.ok(radii.every(r=>r===0));
  if(t===.06)assert.ok(radii[0]<1&&radii[1]===1&&radii[2]===1);
  const end=i=>edges[i-1].drawn.slice(-2);
  assert.deepEqual(edges[3].drawn.slice(0,2),end(1));
  assert.deepEqual(edges[3].drawn.slice(-2),end(2));
  for(const i of [1,2,3]){
   const [x,y]=records[i].el.style.translate.split(' ').map(parseFloat);
   const [a,b]=wave.routes.get(i).points.slice(-2);
   assert.ok(Math.hypot(a+x-end(i)[0],b+y-end(i)[1])<.001);
  }
  wave.routes.get(3).points=[300,250,300,290,290,330,270,360];
 }
 wave.clear();
 assert.ok(records.slice(1).every(r=>!r.unit.style.scale&&!r.el.style.translate));
 assert.deepEqual(edges[2].drawn.slice(-2),[270,360]);
});

test('Tras la fusión se abre el mapa completo antes de que salga el polvo',()=>{
 assert.deepEqual(loopOpening(140),{scale:0,flow:0});
 assert.deepEqual(loopOpening(620),{scale:.5,flow:0});
 assert.deepEqual(loopOpening(1100),{scale:1,flow:0});
 assert.deepEqual(loopOpening(2025),{scale:1,flow:.5});
 assert.deepEqual(loopOpening(2950),{scale:1,flow:1});
 for(let ms=-100;ms<=3300;ms+=13){
  const a=loopOpening(ms),b=loopOpening(ms+13);
  assert(a.scale<=b.scale&&a.flow<=b.flow);
  if(a.flow>0)assert.equal(a.scale,1);
 }
});

test('El zoom no desplaza el origen del despliegue y un cambio de preferencia lo libera',()=>{
 const wires={style:{}},group={style:{transform:'scale(.6)'}},song={id:'a'};
 const graph={h:700,center:{y:280},root:song};
 const plane={classList:{remove(){}},style:{setProperty(){},removeProperty(){}}};
 const motion={enabled:true},env={graph,motion,plane,zoom:.6,$:()=>wires,loopOn:true,
  document:{hidden:false},streaming:{},currentSample:song,cur:song,isRunning:()=>true,
  performance:{now:()=>0},requestAnimationFrame:()=>1,cancelAnimationFrame(){}};
 const clock=Function(...Object.keys(env),source+';return loopMotion')(...Object.values(env));
 clock.sync();
 graph.mounted=new Map([[0,{group}]]);
 graph.loopReveal={start:300};
 clock.project('camera',920);
 assert.equal(group.style.scale,.5);
 assert.equal(group.style.translate,'0 -21px');
 assert.equal(wires.style.scale,group.style.scale);
 assert.equal(wires.style.transformOrigin,'50% 308px');
 motion.enabled=false;
 clock.project('sync',930);
 assert.equal(graph.loopReveal,undefined);
 assert.equal(group.style.transform,'scale(.6)');
 for(const key of ['translate','scale','opacity'])assert.equal(group.style[key],'');
 for(const key of ['scale','transformOrigin'])assert.equal(wires.style[key],'');
});

test('El volumen y la portada comparten un fundido de tres segundos al terminar la canción',()=>{
 for(const duration of [15,30,90,240,600]){
  const at=remaining=>1-remaining/duration;
  let last=1;
  for(let k=180;k>=0;k--){
   const f=at(k/60),audio=loopEnvelope(f,duration),visual=loopPose(f,from,to,duration);
   assert.equal(visual.outgoing,audio.gain);
   assert(audio.gain>=0&&audio.gain<=last);
   last=audio.gain;
  }
  assert.equal(loopEnvelope(at(4),duration).gain,1);
  assert(Math.abs(loopEnvelope(at(1.5),duration).gain-.5)<1e-9);
  assert.equal(loopEnvelope(1,duration).gain,0);
  assert.equal(loopEnvelope(0,duration,true).gain,0);
  assert.equal(loopEnvelope(1/duration,duration,true).gain,1);
 }
 assert.equal(loopEnvelope(.5,1,true).gain,1);
 assert.equal(loopEnvelope(1,NaN).gain,0);
});

test('La portada avanza con el reloj, se puede rebobinar y ocupa el centro justo al acabar',()=>{
 let last=-1;
 for(let i=0;i<=100;i++){
  const p=loopPose(i/100,from,to);
  assert(p.travel>last);last=p.travel;
  assert(p.scale>=1&&p.scale<=to.s/from.s);
  assert(p.outgoing>=0&&p.outgoing<=1);
 }
 const final=loopPose(1,from,to);
 assert.equal(final.x+from.x,to.x);assert.equal(final.y+from.y,to.y);
 assert.equal(final.outgoing,0);assert.equal(final.scale,to.s/from.s);
 assert.deepEqual(loopPose(-1,from,to),loopPose(0,from,to));
 assert.deepEqual(loopPose(2,from,to),final);
});

test('La unión líquida conserva el eje y termina en una sola portada desde cualquier ángulo',()=>{
 for(const [x,y] of [[300,0],[0,-300],[200,200],[-100,200],[0,0]]){
  const start={x:to.x+x,y:to.y+y,s:90};
  const shape=f=>loopMorph(start,to,loopPose(f,start,to,30));
  for(const f of [.9,1]){
   assert.equal(shape(f).alpha,0);
   assert.equal(shape(f).round,0);
   assert.equal(shape(f).outline.length,0);
  }
  const mid=shape(.95);
  assert(mid.alpha>.9&&mid.blend>0&&mid.blend<1);
  assert(mid.outline.length>100);
  for(const point of mid.outline)assert(point.every(Number.isFinite));
  assert(Math.abs(mid.dx*y-mid.dy*x)<1e-8);
  assert.deepEqual(shape(.95),mid);
 }
});

test('Al tocarse las gotas aparece un cuello simétrico que se ensancha al acercarse',()=>{
 const shape=d=>loopMorph({x:d,y:0,s:1},{x:0,y:0,s:1},{travel:0,outgoing:.5,scale:.84});
 const width=d=>{
  const {outline}=shape(d),top=outline.slice(0,outline.length/2);
  const center=top[36];
  assert(Math.abs(center[0]-d/2)<1e-6);
  assert(Math.abs(center[1]+outline[outline.length-37][1])<1e-6);
  return center[1];
 };
 assert(width(.91)>0&&width(.91)<width(.84));
 assert(width(.84)<width(.60));
 assert.equal(shape(2).outline.length,0);
});

test('Los dos extremos, los hijos y los enlaces laterales siguen la portada en 2D y 3D',()=>{
 for(const f of [0,.25,.7,.92,1,.32]){
  const pose=loopPose(f,from,to);
  const x=600+pose.x,y=350+pose.y;
  const close=(a,b)=>a.every((value,i)=>Math.abs(value-b[i])<.01);
  for(const path of ['M300 250C350 255 550 345 600 350','M300 250 Q432 320 600 350']){
   const d=loopEdge(path,false,true)(pose);
   assert(close(end(d),[x,y]));assert.deepEqual(start(d),[300,250]);
  }
  const branch=loopEdge('M600 350 Q700 400 800 450',true,false)(pose);
  assert(close(start(branch),[x,y]));assert.deepEqual(end(branch),[800,450]);
  const child=loopEdge('M519 323C550 450 610 440 650 450',true,false,.73)(pose);
  assert(close(start(child),[300+(x-300)*.73,250+(y-250)*.73]));
 }
});
test('La estrella, el enlace dorado y el botón siguen el destino de Loop y se restauran al apagarlo',()=>{
 const fn=['../core/affinity','map/network','map/render'].map(read).join('\n');
 function el(){
  const bag=new Set(),btn={label:'Tema',dataset:{},getAttribute(){return this.label},setAttribute(k,v){this.label=v},
   insertAdjacentHTML(where,html){assert.match(html,/winner/);assert(!this.star);this.star=html}};
  return {classList:{add:k=>bag.add(k),remove:k=>bag.delete(k),contains:k=>bag.has(k),toggle:(k,on)=>on?bag.add(k):bag.delete(k)},btn,
   querySelector:sel=>sel==='.winner'?{remove(){delete btn.star}}:btn};
 }
 const badge={classList:el().classList,lastChild:{nodeType:3},setAttribute(){}},wires=[el(),el()];
 const $=id=>id==='bestMatch'?badge:{querySelector:sel=>sel==='.wire.best'?wires.find(w=>w.classList.contains('best')):wires[Number(sel.match(/\d+/)[0])]};
 const graph={root:{t:'Actual'},leaders:[0],records:['Origen','Nueva'].map((title,i)=>({
  v:{t:title,title,artist:'Test'},origin:i===0,el:el(),parent:-1,linked:true,score:12,starEligible:true,criteria:['genre','tempo']
 }))};
 const show=spanishModule('graph','$','ic','read','matchMedia','SEED','trackTags',fn+'\nreturn showLeader')
  (graph,$,()=>'',(_,fallback)=>fallback,()=>({matches:false}),[],new Map());
 function check(i,chosen,relative=false){
  const ranking=graph.leaders.slice();
  graph.loopIndex=i;show(0,true);show(0);
  assert.deepEqual(graph.leaders,ranking);
  assert.equal(badge.hidden,chosen===-1);
  assert.equal(badge.classList.contains('relativeMatch'),relative);
  assert.equal(badge.classList.contains('upNext'),i!==undefined);
  assert.equal(graph.leader,chosen);
  if(chosen>=0){
   assert.equal(badge.lastChild.textContent,i===undefined?'Mayor afinidad':'Siguiente');
   assert(badge.title.includes(graph.records[chosen].v.title));
  }
  for(const [j,p] of graph.records.entries()){
   assert.equal(wires[j].classList.contains('best'),chosen===j);
   assert.equal(p.el.classList.contains('best'),chosen===j);
   assert.equal(!!p.el.btn.star,chosen===j);
   if(chosen===j){
    assert.equal(p.el.btn.star.includes('relativeMatch'),relative);
    assert.match(p.el.btn.label,i===undefined?/Mayor afinidad/:/Siguiente/);
   }
   else assert.equal(p.el.btn.label,'Tema');
  }
 }
 check(undefined,0);
 check(1,1);
 check(0,0);
 check(-1,-1);
 check(undefined,0);
 const next=graph.records[1];
 Object.assign(next,{criteria:['genre'],starEligible:false,score:8});
 check(1,1,true);
 graph.leaders[0]=1;check(1,1,true);
 check(undefined,1,true);
 assert.match(badge.title,/Mayor afinidad disponible · Nueva/);
 graph.manualNext=true;check(0,0);
 assert.match(badge.title,/Siguiente · Origen/);
 check(undefined,1,true);
 graph.manualNext=false;graph.leaders[0]=-1;check(-1,-1);
 check(undefined,-1);
});

test('El reloj interpola entre avisos del SDK, respeta pausa y movimiento reducido y conserva la llegada durante la carga',async()=>{
 function element(){
  const classes=new Set();
  return {
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k),
    toggle:(k,val)=>val?classes.add(k):classes.delete(k)},
   style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}}
  };
 }
 const plane=element(),centerEl=element(),el=element(),wire=element();
 const route={
  d:'M300 250C350 255 550 345 600 350',hasAttribute:()=>false,parentNode:{dataset:{line:0}},
  getAttribute(){return this.d},setAttribute(_,d){this.d=d}
 };
 const original=route.d;
 wire.querySelector=()=>route;
 const lines={querySelector:()=>wire,querySelectorAll:()=>[route]};
 const group=element(),wires=element(),levels=[],peer=element(),beam=element();
 plane.querySelectorAll=()=>[peer];
 const seed={id:'origen',t:'Una'},next={id:'destino',title:'Otra',artist:'Otro'};
 const graph={
  h:600,centerEl,center:to,bands:[[0]],loopIndex:0,records:[{...from,v:next,parent:-1,el}],
  mounted:new Map([[0,{lines,group}]])
 };
 let now=10,frame,running=true,loadMask;
 const env={
  graph,plane,stage:{inert:false},loopOn:true,loopSeed:seed,queuedNext:null,cur:seed,currentSample:seed,idleOrbit:{moving:true},
  $:id=>id==='wires'?wires:{setAttribute(){}},loopCandidate:()=>next,keyOf:v=>v.id,
  motion:{enabled:true,lights:[beam]},explorer3d:{enabled:false},document:{hidden:false},
  loadLoopFusion:()=>new Promise(resolve=>{loadMask=resolve}),
  zoom:1,limit:x=>x,layerScale:()=>1,visibleDepth:-1,
  performance:{now:()=>now},requestAnimationFrame:cb=>{frame=cb;return 1},cancelAnimationFrame:()=>{frame=null},
  streaming:{setLoopGain:f=>levels.push(f)},isRunning:()=>running
 };
 const controller=spanishModule(...Object.keys(env),source+';return {...loopMotion,stop(){loopOn=false;loopMotion.sync()}}')(...Object.values(env));
 const first={style:{}},second={style:{}};
 env.motion.lightFor=i=>i===0?first:null;
 // En móvil la rama interpola los avisos del SDK cuando la cámara descansa.
 // Abrir la letra congela la imagen, sin alterar el reloj de la canción.
 controller.sync();controller.seek(.05,180);
 assert(!frame, "La cámara ya proyecta la portada durante la órbita");
 env.idleOrbit.moving=false;env.motion.lightweight=true;
 controller.sync();controller.seek(.1,180);
 const positions=new Set();
 for(let i=0;i<60;i++){
  assert(frame);frame(now+=1000/120);
  positions.add(el.style.translate);
 }
 assert.equal(positions.size,60);
 const firstPose=route.d;
 env.motion.suspended=true;
 controller.seek(.25,180);
 assert(!frame);assert.equal(route.d,firstPose);
 // Al cubrir el mapa con Mi Órbita, el audio sigue avanzando incluso
 // en equipos donde normalmente se interpola la ruta en cada fotograma.
 env.motion.suspended=false;env.motion.lightweight=false;env.stage.inert=true;
 controller.seek(.35,180);
 assert(!frame);assert.equal(route.d,firstPose);
 assert(Math.abs(controller.elapsed(now)-63)<.0001);
 env.stage.inert=false;env.motion.lightweight=true;controller.project();
 assert(frame);assert.notEqual(route.d,firstPose);
 controller.sync();controller.seek(.95,30);
 assert(frame);
 const frozenPose=route.d;
 env.motion.backgrounded=true;controller.visibility(true);
 assert(!frame);
 controller.seek(.96,30);
 assert(!frame);assert.equal(route.d,frozenPose);
 assert(levels.at(-1)<.5);
 controller.seek(.95,30);
 env.motion.backgrounded=false;controller.visibility(false);
 assert(frame);
 env.motion.lightweight=false;
 assert.equal(first.style.offsetPath,'path("'+route.d+'")');
 const before=first.style.offsetPath;
 env.motion.lightFor=i=>i===0?second:null;
 assert.equal(Number(centerEl.style['--loop-out']),.5);
 assert.equal(peer.style.opacity,'0.5000');assert.equal(beam.style.scale,'0.5000');
 // Sin máscara disponible las portadas reales siguen visibles.
 assert.equal(el.style['--loop-base'],'1.0000');
 assert.equal(centerEl.style['--loop-base'],'0.5000');
 loadMask({default:()=>({loopMorph,renderLiquid:()=>({layer:{remove(){}}})})});
 await Promise.resolve();
 controller.seek(.949,30);controller.seek(.95,30);
 assert.equal(el.style['--loop-base'],'0.0000');
 assert.equal(centerEl.style['--loop-base'],'0.0000');
 // Con el mapa en movimiento, el reloj de audio no escribe por segunda
 // vez la misma fusión. Una cámara más lenta tampoco detiene el fundido.
 env.idleOrbit.moving=true;
 controller.seek(.951,30);
 assert.equal(route.d,frozenPose);
 const initial=levels.length;
 frame(now+=90);frame(now+=90);
 assert.equal(route.d,frozenPose);
 assert.equal(levels.length,initial+2);
 assert(levels.at(-1)<levels.at(-2));
 controller.project('camera');
 assert.notEqual(route.d,frozenPose);
 assert.equal(levels.length,initial+2);
 env.idleOrbit.moving=false;
 const rotated=route.d;
 frame(now+=70);
 assert.notEqual(route.d,rotated);
 assert.equal(second.style.offsetPath,'path("'+route.d+'")');
 assert.equal(first.style.offsetPath,before);
 assert(levels.at(-1)<.5&&levels.at(-1)>.3);
 assert(Math.abs(levels.at(-1)-Number(centerEl.style['--loop-out']))<.0001);
 running=false;controller.sync();
 const frozen=route.d;
 now+=1200;controller.project();
 assert.equal(route.d,frozen);
 env.motion.enabled=false;controller.project();
 assert.equal(route.d,original);assert.equal(centerEl.style['--loop-out'],undefined);
 assert.equal(wires.style.opacity,undefined);
 assert(levels.at(-1)<.5);
 env.motion.enabled=true;controller.seek(.5,30);
 assert.equal(levels.at(-1),1);assert.notEqual(route.d,original);
 assert.equal(el.style['--loop-base'],undefined);
 assert.equal(peer.style.opacity,undefined);assert.equal(beam.style.scale,undefined);
 assert.equal(centerEl.style['--loop-base'],undefined);
 controller.finish();
 assert.equal(centerEl.style['--loop-out'],'0.0000');
 assert.deepEqual(end(route.d),[to.x,to.y]);
 controller.resetTrack();controller.project();
 assert.deepEqual(end(route.d),[to.x,to.y]);
 controller.stop();
 assert.equal(route.d,original);assert(!el.classList.contains('loopIncoming'));
 assert(!plane.classList.contains('loopFading'));assert.equal(levels.at(-1),1);
});

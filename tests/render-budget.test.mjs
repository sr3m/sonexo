import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const surfaceSource=source('features/motion/idle-orbit').split('const idleOrbit=')[0]+source('features/motion/orbit-surface');
const levels=Function(surfaceSource+';return orbitDetails')();

test('El brillo solicita una miniatura legible y conserva la imagen si el origen deniega CORS',()=>{
 const url='https://is1-ssl.mzstatic.com/image/thumb/example/400x400bb.jpg';
 const document={createElement:()=>({dataset:{},removeAttribute(){this.crossOrigin=null}})};
 const motion={enabled:true,saving:false},appearance={effects:['planetGlow']};
 const byId=new Map([['A',{id:'A',cover:url}]]);
 const {loadArt,noArt}=Function('document','byId','motion','appearance','unique',
  source('shared/ui')+source('shared/artwork')+';return {loadArt,noArt}')(
   document,byId,motion,appearance,list=>list);
 const node={dataset:{art:'A'},append(img){this.img=img}};
 const load=()=>{
  loadArt({matches:()=>true,dataset:{depth:'0'},querySelectorAll:()=>[node]});
  return node.img;
 };
 const img=load(),src=img.src;
 assert.equal(img.crossOrigin,'anonymous');
 img.onerror();
 assert.equal(img.crossOrigin,null);
 assert.equal(img.src,src);
 assert.equal(noArt.size,0);
 img.onerror();
 assert.equal(img.src,url);
 assert.ok(noArt.has(src));
 motion.saving=true;
 assert.equal(load().crossOrigin,undefined);
 motion.saving=false;appearance.effects=[];
 assert.equal(load().crossOrigin,undefined);
});

test('Miniaturas de ramas con respaldo, sin contaminar la portada completa de Media Session',()=>{
 const full='https://is1-ssl.mzstatic.com/image/thumb/album/400x400bb.jpg';
 const a={id:'A',cover:full},byId=new Map([[a.id,a]]);
 const document={createElement:()=>({dataset:{}})};
 const {loadArt,artSources,branchCover,readyArt,noArt,rememberArt}=Function('document','byId','audioSessionControls','unique',
  source('shared/ui')+source('shared/artwork')+';return {loadArt,artSources,branchCover,readyArt,noArt,rememberArt}')(
   document,byId,{artworkLoaded(){}},list=>Array.from(new Set(list)));
 const image=(depth,id)=>{
  const n={dataset:{art:'A'},append(img){this.img=img}};
  loadArt({id,dataset:{depth},querySelectorAll:()=>[n]});
  return n.img;
 };
 assert.equal(image().src,full);
 for(const id of ['playerArt','nodes']){
  const cover=image(undefined,id);
  assert.equal(cover.fetchPriority,'high');
  assert.notEqual(cover.loading,'lazy');
 }
 const result=image(undefined,'matches');
 assert.equal(result.loading,'lazy');
 assert.match(result.src,/160x160bb.jpg$/);result.onload();
 assert.equal(result.dataset.fullCover,full);
 assert.equal(readyArt.size,0);
 assert.equal(image('0').fetchPriority,'low');
 assert.match(branchCover(full.replace('400x400','512x512'),'0'),/256x256bb.jpg$/);
 const first=image('0');assert.match(first.src,/256x256bb.jpg$/);first.onload();
 assert.equal(first.dataset.fullCover,full);
 assert.equal(readyArt.size,0);
 assert.equal(artSources(a)[0],full);
 const outer=image('1');assert.match(outer.src,/160x160bb.jpg$/);
 outer.onerror();assert.equal(outer.src,full);outer.onload();
 assert.equal(image('1').src,full);
 assert.equal(readyArt.get('A'),full);
 for(const url of [full+'?signed=1',full.replace('mzstatic.com','example.com')])
  assert.equal(branchCover(url,'2'),url);
 for(let i=0;i<1000;i++){rememberArt(readyArt,i,full);rememberArt(noArt,i)}
 assert.equal(readyArt.size,256);assert.equal(noArt.size,256);
 assert(!readyArt.has(1)&&readyArt.has(999));
});

for(const space of [false,true])test('Affinity Loop conserva los enlaces en '+(space?'3D':'2D')+' y restaura la última curva al salir',()=>{
 const element=()=>({style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]},getPropertyValue(){return 1}},
  classList:{add(){},remove(){},toggle(){}}});
 let scans=0;
 const link=(i,d)=>({d,parentNode:{dataset:{line:i}},hasAttribute:()=>false,getAttribute(){return this.d},setAttribute(_,d){this.d=d}});
 const route=link(0,'M100 100C150 100 180 100 200 100'),child=link(1,'M200 100C220 125 250 155 300 200');
 const wire={...element(),querySelector:()=>route};
 const lines={querySelector:()=>wire,querySelectorAll(){scans++;return [route,child]}};
 const graph={loopIndex:0,center:{s:100},centerEl:element(),mounted:new Map([[0,{lines}]]),
  records:[{s:50,el:element(),parent:-1},{parent:0}]};
 const cur={id:'a'},motion={enabled:true},plane=element();
 const env={graph,plane,loopOn:true,cur,loopSeed:cur,motion,explorer3d:{enabled:space},zoom:.73,layerScale:()=>1,
  document:{hidden:false},streaming:{},limit:n=>n};
 const drive=Function(...Object.keys(env),source('features/player/loop-motion')+';return loopMotion')(...Object.values(env));
 drive.seek(.3,180);
 const pt=(x,y)=>({x,y,size:space?1:undefined});
 for(let n=0;n<100;n++){
  const snap=drive.reproject(),x=200+n;
  assert(snap(route,'M100 100C150 100 180 100 '+x+' 100',pt(100,100),pt(150,100),pt(180,100),pt(x,100)));
  assert(snap(child,'M'+x+' 100C320 120 350 150 380 200',pt(x,100),pt(320,120),pt(350,150),pt(380,200)));
  assert(!snap({}));
  drive.project();
  const coordinates=p=>p.d.match(/[-.\d]+/g).map(Number);
  assert.deepEqual(coordinates(route).slice(-2),coordinates(child).slice(0,2));
  assert(coordinates(route).at(-2)<x);
  assert(Number.isFinite(Number(graph.records[0].el.style['--arrival-scale'])));
 }
 assert.equal(scans,1);
 // Cuando el lienzo está activo, ni la llegada ni su haz pasan por SVG.
 const data=[100,100,150,100,180,100,299,100],beam={style:{}};
 let pathPoints,beamPoints;
 motion.lightFor=i=>i===0?beam:null;
 motion.surface={
  defer(path,d){if(path===route)pathPoints=d;return true},
  track(light,d){assert.equal(light,beam);beamPoints=d;return true}
 };
 assert(drive.reproject()(route,data,pt(100,100),pt(150,100),pt(180,100),pt(299,100)));
 drive.project('camera');
 assert(Array.isArray(pathPoints));
 assert.equal(pathPoints,beamPoints);
 assert.deepEqual(pathPoints,route.d.match(/[-.\d]+/g).map(Number));
 assert.deepEqual(data,[100,100,150,100,180,100,299,100]);
 delete motion.surface;
 motion.suspended=true;assert.equal(drive.reproject(),undefined);motion.suspended=false;
 graph.mounted.set(1,{});assert.equal(drive.reproject(),undefined);
 drive.release();
 assert.equal(route.d,'M100 100C150 100 180 100 299 100');
 assert.equal(beam.style.offsetPath,'path("'+route.d+'")');
 assert.equal(child.d,'M299 100C320 120 350 150 380 200');
});

test('El cielo comparte una superficie acotada, conserva la afinidad y vuelve al SVG al salir',()=>{
 const classes=new Set(['orbitMoving']),strokes=[],sheets=[];
 const ctx={setTransform(){},clearRect(){},beginPath(){},ellipse(){},fill(){},save(){},restore(){},translate(){},rotate(){},drawImage(){},
  stroke(d){strokes.push([d.path,this.lineWidth,this.globalAlpha])}};
 const sheet=()=>({style:{},setAttribute(){},getContext:()=>ctx,addEventListener(){},remove(){this.removed=true}});
 const path={getAttribute:()=>'M0 0L1 1',classList:new Set(),parentNode:{classList:new Set(),style:{getPropertyValue:()=>2}}};
 const env={app:{classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c)}},
  graph:{w:2056,h:1341,centerEl:{style:{getPropertyValue:()=>'.25'}},center:{y:500},records:{3:{depth:1}},mounted:new Map([[0,{}]]),leader:3},
  layerScale:(depth,level)=>.73**(level-depth),quickMap:false,zoom:1,tx:0,ty:0,level:0,
  document:{documentElement:{dataset:{}},createElement:sheet},window:{devicePixelRatio:2},
  stage:{prepend:s=>sheets.push(s)},plane:{classList:{contains:c=>classes.has(c)}},
  Path2D:class{constructor(path){this.path=path}}};
 path.classList=path.parentNode.classList=env.app.classList;
 const {orbitSurface,orbitResolution}=Function(...Object.keys(env),surfaceSource+
  ';return {orbitSurface,orbitResolution}')(...Object.values(env));
 for(const args of [[390,844,3],[2056,1341,2],[7680,4320,2],[8500,70,4]]){
  const [w,h]=orbitResolution(...args);
  assert(w*h<=1650000&&w<=4096&&h<=4096&&w>0&&h>0);
 }
 const surface=orbitSurface(sheet(),{},{}),paths=()=>({guide:path,items:[{path,i:3}]});
 surface.paint(paths,0,0);
 assert(classes.has('orbitSurface'));
 for(const detail of [...levels,...levels.toReversed()]){
  surface.paint(paths,0,0,null,detail);
  assert.equal(sheets.length,1);
  assert.deepEqual([sheets[0].width,sheets[0].height],orbitResolution(2056,1341,2,detail));
 }
 assert.deepEqual(strokes.at(-1),['M0 0L1 1',3,1]);
 classes.add('loopFading');classes.add('lit');
 const light={isConnected:true,style:{},dataset:{period:'4000',routeIndex:'3'},elapsed:1000};
 const d='M0 0C1 2 3 4 5 6';
 assert(surface.track(light,d));
 surface.paint(paths,0,0);
 assert.deepEqual(strokes.at(-1),['M0 0L1 1',3.5,.25]);
 // El lienzo combina la salida de pista con la entrada de los anillos.
 env.graph.mounted.set(1,{alpha:.5});
 surface.paint(paths,0,0);
 assert.deepEqual(strokes.slice(-4).map(s=>s[2]),[.19*.25,.25,.19*.125,.125]);
 // En 2D la inclinación se aplica una vez. Las dos ramas y el haz
 // del segundo anillo comparten las escalas de sus portadas.
 const scales=[],matrices=[];
 ctx.scale=(x,y)=>scales.push([x,y]);
 ctx.transform=(...values)=>matrices.push(values);
 const matrix=[.99,.02,-.02,.98];
 const beforeFlat=strokes.length;
 surface.paint(paths,0,0,matrix);
 assert.deepEqual(matrices,[[...matrix,0,0]]);
 assert.deepEqual(scales,[[1,1],[1/.73,1/.73],[1/.73,1/.73]]);
 assert.equal(strokes.length-beforeFlat,2);
 assert(Math.abs(strokes.at(-1)[1]-3.5*.73)<1e-9);
 env.graph.mounted.get(1).alpha=0;
 const previous=strokes.length;
 surface.paint(paths,0,0);
 assert.equal(strokes.length-previous,2);
 assert.equal(sheets.length,1);
 const writes=[];
 path.isConnected=true;
 path.setAttribute=(attr,value)=>writes.push([attr,value]);
 const detached={isConnected:false,setAttribute(){assert.fail('La capa retirada no debe redibujarse')}};
 for(let i=0;i<40;i++)assert(surface.defer(path,'M0 0L'+i+' 1'));
 surface.defer(detached,d);
 surface.paint(paths,0,0);
 assert.equal(surface.readPath(path),'M0 0L39 1');
 assert.equal(strokes.at(-1)[0],'M0 0L39 1');
 assert.deepEqual(writes,[]);
 surface.clear();
 assert.deepEqual(writes,[['d','M0 0L39 1']]);
 assert(!surface.defer(path,d));
 assert.equal(light.style.offsetPath,'path("'+d+'")');
 assert.equal(light.style.offsetDistance,'25.00%');
 assert(!surface.track(light,d));
 assert(!classes.has('orbitSurface'));assert(sheets[0].removed);assert.equal(sheets[0].width,0);
 env.document.createElement=()=>({...sheet(),getContext:()=>null});
 surface.paint(paths,0,0);assert(!classes.has('orbitSurface'));
});

test('Las portadas grandes del catálogo comparten una consulta y conservan sus originales si Apple tarda',async()=>{
 const seed=Array.from({length:8},(_,i)=>({id:String(i+1),i,cover:'https://example.org/'+i+'.png'}));
 const byId=new Map(seed.map(a=>[a.id,a]));
 const store='https://is1-ssl.mzstatic.com/image/thumb/album/';
 let calls=0,complete,expire;
 const env={document:{createElement:()=>({dataset:{}})},byId,unique:list=>[...new Set(list)],SEED:seed,
  apple(path,{id}){
   assert.equal(path,'lookup');assert.equal(id,'1,2,3,4,5,6,7,8');calls++;
   return new Promise(done=>complete=()=>done(seed.map(a=>({collectionId:Number(a.id),artworkUrl100:store+a.id+'/100x100bb.jpg'}))));
  },artUrl:r=>r.artworkUrl100.replace('100x100','400x400'),navigator:{onLine:true},
  setTimeout:fn=>{expire=fn;return 5},clearTimeout(){},audioSessionControls:{artworkLoaded(){}}};
 const loadArt=Function(...Object.keys(env),source('shared/ui')+source('shared/artwork')+';return loadArt')(...Object.values(env));
 const imgs=()=>{
  const nodes=seed.map(a=>({dataset:{art:a.id},append(img){this.img=img}}));
  loadArt({dataset:{depth:'0'},contains:()=>true,querySelectorAll:()=>nodes});
  return nodes.map(n=>n.img);
 };
 const slow=imgs();slow[1].isConnected=false;
 assert.equal(calls,1);expire();await Promise.resolve();
 assert.equal(slow[0].src,seed[0].cover);assert(!slow[1].src);
 complete();await new Promise(resolve=>setImmediate(resolve));
 const next=imgs();await Promise.resolve();
 assert.equal(calls,1);
 for(const [i,img] of next.entries()){
  assert.equal(img.src,store+seed[i].id+'/256x256bb.jpg');img.onload();
  assert.equal(img.dataset.fullCover,store+seed[i].id+'/400x400bb.jpg');
 }
 next[0].onerror();assert.equal(next[0].src,seed[0].cover);
});

test('La órbita ligera limita los píxeles de fondo en teléfonos y pantallas grandes',()=>{
 const resolution=Function(surfaceSource+';return orbitResolution')();
 for(const [w,h,dpr] of [[390,960,3],[1366,768,2],[3840,2160,1]]){
  const [x,y]=resolution(w,h,dpr,levels[0]),[fullX,fullY]=resolution(w,h,dpr);
  assert.ok(x*y<=820000&&x*y<fullX*fullY);
  assert.ok(Math.abs(x/w-y/h)<.003);
 }
 assert.deepEqual(resolution(390,844,1,levels[0]),[390,844]);
});

test('La calidad máxima alcanza la densidad nativa y limita la memoria de superficies extremas',()=>{
 const resolution=Function(surfaceSource+';return orbitResolution')();
 for(const [w,h,dpr] of [[390,960,3],[2056,1341,2],[3840,2160,1],[7680,4320,3],[9000,200,2]]){
  let area=0;
  for(const detail of levels){
   const [x,y]=resolution(w,h,dpr,detail);
   assert.ok(x*y<=detail.pixels&&x*y>=area&&x<=6144&&y<=6144);
   assert.ok(x<=w*dpr&&y<=h*dpr);
   area=x*y;
  }
  if(w<=3840)assert.deepEqual(resolution(w,h,dpr,levels.at(-1)),[w*dpr,h*dpr]);
 }
});

test('Mi Órbita comparte las texturas, libera el worker y evita pintar una vista que se cerró',async()=>{
 const workers=[],received=[],released=[];
 const env={
  solarWorkerUrl:'/assets/solar-worker.js',OffscreenCanvas:class{},
  Worker:class{
   constructor(url){assert.equal(url,env.solarWorkerUrl);workers.push(this)}
   terminate(){this.stopped=true}
  },
  document:{createElement:()=>Object.assign(new EventTarget(),{
   style:{setProperty(){}},getContext:()=>({drawImage:img=>received.push(img)})
  })},
 };
 const api=Function(...Object.keys(env),source('features/account/solar-texture')+source('features/account/sun')+
  ';return {paintSun,detachSun,ready:()=>solarReady}')(...Object.values(env));
 const host={isConnected:true,replaceChildren(...layers){this.layers=layers}};
 api.paintSun({isConnected:false,replaceChildren:()=>assert.fail('Vista cerrada')});
 api.paintSun(host);
 assert.equal(workers.length,1);
 const data=Array.from({length:6},(_,i)=>({width:512,height:512,close(){released.push(i)}}));
 workers[0].onmessage({data});
 await api.ready();
 assert.ok(workers[0].stopped);
 assert.deepEqual(received,data);
 assert.deepEqual(released,[0,1,2,3,4,5]);
 const previous=host.layers,removed=[];
 for(const layer of previous)layer.remove=()=>removed.push(layer);
 api.detachSun();
 assert.deepEqual(removed,previous);
 assert.equal(previous.filter(layer=>layer.className==='solarWave').length,4);
 api.paintSun(host);
 assert.equal(workers.length,1);
 assert.ok(previous.every((layer,i)=>layer===host.layers[i]));
 // Dos superficies restauradas en la misma vuelta comparten el cálculo.
 for(const i of [0,5])previous[i].dispatchEvent(new Event('contextrestored'));
 assert.equal(workers.length,2);
 workers[1].onmessage({data});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(received.length,14);
 assert.equal(received[12].width,512);
 assert.ok(previous.every((layer,i)=>layer===host.layers[i]));
});

test('Los haces y el lienzo consumen la misma cúbica sin analizar SVG y restituyen sus coordenadas',()=>{
 const draws=[],translations=[],writes=[];
 const ctx={setTransform(){},save(){},restore(){},clearRect(){},rotate(){},translate(...xy){translations.push(xy)},
  drawImage(){},ellipse(){},fill(){},beginPath(){},moveTo(...xy){this.start=xy},
  bezierCurveTo(...points){draws.push([...this.start,...points])},stroke(){}};
 const classes={contains:name=>name==='orbitMoving',add(){},remove(){}};
 const env={graph:{w:390,h:720,mounted:new Map([[0,{}]]),leader:-1,records:[{depth:0}]},window:{},
  document:{documentElement:{dataset:{}},createElement:()=>({style:{},setAttribute(){},addEventListener(){},remove(){},getContext:()=>ctx})},
  app:{classList:classes},stage:{prepend(){}},plane:{classList:classes},level:0,zoom:1,tx:0,ty:0,quickMap:false};
 const surface=Function(...Object.keys(env),surfaceSource+';return orbitSurface')(...Object.values(env))({getContext(){}},{},{});
 const path={isConnected:true,classList:classes,parentNode:{style:{getPropertyValue:()=>1},classList:classes},
  getAttribute:()=>'',setAttribute:(key,value)=>writes.push([key,value])};
 const paths=()=>({guide:{getAttribute:()=>''},items:[{path,i:0}]});
 const light={isConnected:true,style:{},elapsed:500,dataset:{period:'1000',routeIndex:'0'}};
 surface.paint(paths,0,0);
 for(let n=0;n<10;n++){
  const points=[0,0,1,2,3,4,5,n];
  assert(surface.defer(path,points));
  assert(surface.track(light,points));
  surface.paint(paths,0,0);
  assert.deepEqual(draws.at(-1),points);
  assert.deepEqual(translations.at(-1),[17/8,(18+n)/8]);
  assert.equal(surface.readPath(path),'M0 0C1 2 3 4 5 '+n);
 }
 assert.equal(draws.length,10);
 assert.deepEqual(writes,[]);
 surface.clear();
 assert.deepEqual(writes,[['d','M0 0C1 2 3 4 5 9']]);
 assert.equal(light.style.offsetPath,'path("M0 0C1 2 3 4 5 9")');
 assert.equal(light.style.offsetDistance,'50.00%');
});

test('Las fotos no acumulan estrellas ni bruma y los trazos conservan sus colores al girar con Spotify',()=>{
 const css=readFileSync(new URL('../src/styles/appearance.css',import.meta.url),'utf8');
 const colors=[],dataset={music:'spotify'},stars={getContext(){}},mist={naturalWidth:640},cloud={naturalWidth:640},images=[];
 const ctx={setTransform(){},save(){},restore(){},clearRect(){},rotate(){},translate(){},setLineDash(){},
  drawImage(image){images.push(image)},
  stroke(){colors.push(this.strokeStyle)}};
 const classes={contains:key=>key==='orbitMoving',add(){},remove(){}};
 const env={graph:{w:390,h:720,mounted:new Map([[0,{}],[1,{}]]),leader:1},window:{},Path2D:class{},
  document:{documentElement:{dataset},createElement:()=>({style:{},setAttribute(){},addEventListener(){},remove(){},getContext:()=>ctx})},
  app:{classList:classes},stage:{prepend(){}},plane:{classList:classes},level:0,zoom:.6,tx:0,ty:0,quickMap:false};
 const surface=Function(...Object.keys(env),surfaceSource+';return orbitSurface')(...Object.values(env))(stars,cloud,mist);
 const wire=(i,lit=false,side=false)=>{
  const path={getAttribute:()=>'M0 0L1 1',classList:{contains:key=>lit&&key==='lit'},parentNode:{style:{getPropertyValue:()=>1},classList:classes}};
  return {i,path,side};
 };
 const items=[wire(0),wire(1),wire(2,true),wire(3,false,true)];
 const paths=()=>({guide:{getAttribute:()=>''},items});
 for(const theme of ['carina','trifid']){
  dataset.theme=theme;
  const block=css.split(':root[data-theme="'+theme+'"] {')[1].split('}')[0];
  const token=name=>block.split('--'+name+': ')[1].split(';')[0];
  colors.length=0;
  surface.paint(paths,0,0);
  assert.deepEqual(images,[]);
  const common=['#ffcc60',token('lit'),token('branch')];
  assert.deepEqual(colors,[token('red'),...common,token('indirect'),...common]);
 }
});

test('El cielo conserva su caché al subir la resolución y se libera al perder el contexto',()=>{
 const stars={getContext(){}},cloud={},layers=[],dataset={};
 let renders=0,clears=0,lost=false;
 const ctx={setTransform(){},save(){},restore(){},rotate(){},translate(){},
  drawImage(image){
   assert.ok(this.globalAlpha>0 && this.globalAlpha<=.1);
   if(image===stars)renders++;else assert.equal(image,cloud);
  },clearRect(){clears++}};
 const canvas=()=>({style:{},setAttribute(){},addEventListener(){},remove(){layers.splice(layers.indexOf(this),1)},
  before(layer){layers.splice(layers.indexOf(this),0,layer)},getContext(type,options){
   this.alpha=options?.alpha;
   return {...ctx,isContextLost:()=>lost};
  }});
 const env={graph:{w:390,h:720,mounted:new Map()},window:{devicePixelRatio:2,innerHeight:844},
  document:{documentElement:{dataset},createElement:canvas},
  app:{classList:{contains:name=>['orbitMoving','orbitLite'].includes(name),add(){},remove(){}}},
  stage:{prepend:layer=>layers.unshift(layer)},plane:{classList:{contains:()=>false}},zoom:1,tx:0,ty:0,quickMap:false};
 const surface=Function(...Object.keys(env),surfaceSource+';return orbitSurface')(...Object.values(env))(stars,cloud,{});
 const paint=(yaw=0,detail)=>{surface.paint(null,yaw,0,null,detail);assert.ok(surface.active)};
 paint();paint(.00001);paint(.00002);
 assert.deepEqual([renders,clears],[1,4]);
 assert.deepEqual(layers.map(l=>l.className),['orbitSkyLayer','orbitSurfaceLayer']);
 const [sky,sheet]=layers;
 assert.deepEqual(sky.style,sheet.style);
 cloud.naturalWidth=100;paint();
 dataset.theme='neon';paint();
 assert.equal(renders,2,'El cambio de color solo actualiza el polvo en CSS');
 env.graph.w=450;env.window.innerHeight=880;paint();
 paint(.2);paint(.2);
 assert.deepEqual([renders,clears,layers.length],[4,12,2]);
 assert.deepEqual([sky.width,sky.height,sky.style],[sheet.width,sheet.height,sheet.style]);
 paint(.2,levels.at(-1));
 assert.ok(sky.width*sky.height<=1650000);
 assert.deepEqual(layers,[sky,sheet]);
 paint(.2);
 assert.equal(layers.length,2);
 const fresh=layers[0];
 lost=true;paint(.2);paint(.2);
 assert.deepEqual([renders,clears,layers.length],[8,18,1]);
 assert.deepEqual([fresh.width,fresh.height],[0,0]);
 surface.clear();
 assert.deepEqual(layers,[]);
 lost=false;paint();
 const next=layers[0];
 assert.equal(next.alpha,true);
 const beforePhotos=renders;
 for(const theme of ['carina','trifid']){
  dataset.theme=theme;paint();
  assert.equal(next.width,0);
  assert.deepEqual(layers.map(l=>l.className),['orbitSurfaceLayer']);
  assert.equal(renders,beforePhotos);
 }
 dataset.theme='classic';paint();
 assert.equal(renders,beforePhotos+1);
 assert.equal(layers.length,2);
 assert.equal(layers[0].alpha,true);
 env.app.dataset={effects:'planetGlow particles'};
 env.graph.w=1943;
 paint(0,levels.at(-1));
 const count=renders;
 paint(0,levels.at(-1));
 assert.equal(renders,count);
 assert.equal(layers.length,2);
 assert.ok(layers[0].width*layers[0].height<=1650000);
 assert.equal(layers[1].width,3886);
 surface.clear();
 assert.deepEqual([next.width,next.height,layers.length],[0,0,0]);
});

test('La máscara de polvo espera a la imagen, reutiliza el fondo y vuelve a CSS al cambiar de vista',()=>{
 const classes=new Set(['orbitMoving','calmSky']),tones=[],images=[];
 const gradient={addColorStop(position,color){tones.push(color)}};
 let dust;
 const ctx={setTransform(){},clearRect(){},save(){},restore(){},translate(){},rotate(){},fillRect(){},
  createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,drawImage(image){images.push(image)}};
 const canvas=()=>({style:{},setAttribute(){},addEventListener(){},remove(){},before(){},getContext:()=>({...ctx})});
 const dataset={theme:'classic'},graph={w:2056,h:950,mounted:new Map()};
 const env={graph,window:{devicePixelRatio:2,innerHeight:1128},Image:class{constructor(){dust=this}},
  document:{documentElement:{dataset},createElement:canvas},
  app:{dataset:{dust:'mask.webp'},classList:{contains:k=>classes.has(k),add:k=>classes.add(k),
   remove:k=>classes.delete(k),toggle:(k,on)=>on?classes.add(k):classes.delete(k)}},
  stage:{prepend(){}},plane:{classList:{contains:()=>false}},zoom:.6,tx:0,ty:0,quickMap:false};
 const stars={getContext(){}},mist={naturalWidth:300};
 const surface=Function(...Object.keys(env),surfaceSource+';return orbitSurface')(...Object.values(env))(stars,{},mist);
 const paint=(level=0)=>surface.paint(null,1,0,null,levels[level]);
 paint();
 assert.equal(dust.src,'mask.webp');
 assert(!classes.has('bakedDust'));
 dust.naturalWidth=1600;
 paint();
 assert(classes.has('bakedDust'));
 assert.deepEqual(images,[stars,mist,dust,stars,mist]);
 graph.planetTime=42;
 paint(3);
 assert.equal(images.length,5,'La resolución de los enlaces es independiente del cielo');
 dataset.theme='neon';paint();
 assert.equal(images.length,8);
 assert.ok(tones.includes('#44d9ff'));
 dataset.theme='carina';paint();
 assert(!classes.has('bakedDust'));
 dataset.theme='classic';paint();
 assert(classes.has('bakedDust'));
 classes.delete('calmSky');graph.w=700;paint();
 assert(!classes.has('bakedDust'));
 classes.add('calmSky');paint();surface.clear();
 assert(!classes.has('bakedDust'));
 const skies=[];
 env.app.prepend=layer=>skies.push(layer);
 env.window.innerWidth=2056;
 images.length=0;
 surface.personalSky();surface.personalSky();
 assert.deepEqual(images,[dust,stars],'Mi Órbita reutiliza el cielo sin incorporar la bruma del zoom del mapa');
 assert.equal(skies.length,1);
 assert(skies[0].width*skies[0].height<=1650000);
 assert(!surface.active,'Las rutas de Mi Órbita siguen en el DOM');
 assert(classes.has('bakedDust'));
 dataset.theme='trifid';surface.personalSky();
 assert(!classes.has('bakedDust'));
 assert.equal(skies[0].width,0);
 dataset.theme='classic';surface.personalSky();
 surface.clear();
 assert(!classes.has('bakedDust'));
 classes.delete('calmSky');
 images.length=0;
 surface.personalSky(true);surface.personalSky(true);
 assert.deepEqual(images,[dust,stars],'El vuelo reutiliza una sola textura aunque el cielo se moviera antes del despegue');
 surface.clear();
 assert(!classes.has('bakedDust'));
 assert.equal(skies[1].width,0);
});

test('La malla solo recorre los enlaces para quitar un resaltado existente',()=>{
 const render=source('features/map/render');
 const graph={records:[{el:{},parent:-1}]};
 let scans=0,lit=false;
 const route={classList:{toggle(k,value){if(k==='lit')lit=value}}};
 const wire={dataset:{line:'0'},classList:{toggle(){}},querySelector:()=>route};
 const wires={querySelectorAll(selector){scans++;return selector==='.wire'?[wire]:[]}};
 const light=Function('$','graph',render.slice(render.indexOf('function lightPath('),
  render.indexOf('function affinityPercentLabel('))+';return lightPath')(()=>wires,graph);
 light(-1);assert.equal(scans,0);
 light(0);assert(lit);
 light(-1);assert(!lit);
 const count=scans;
 light(-1);assert.equal(scans,count);
});

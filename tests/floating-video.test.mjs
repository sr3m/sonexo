import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const code=readFileSync(new URL('../src/features/player/floating-video.js',import.meta.url),'utf8');
function setup(expanded=false,bar=null,desktop=false){
 const events=new Map(),frames=new Set(),captured=new Set(),classes=new Set();
 const window={innerWidth:390,innerHeight:844,
  addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
 const handle={
  setPointerCapture:id=>captured.add(id),hasPointerCapture:id=>captured.has(id),releasePointerCapture:id=>captured.delete(id)
 };
 const dock={offsetWidth:202,offsetHeight:240,
  style:{removeProperty(name){delete this[name]}},
  getBoundingClientRect(){
   const [,left,top]=this.style.transform.match(/translate3d\((\d+)px,(\d+)px/);
   return {left:+left,top:+top};
  },
  classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle:(k,v)=>v?classes.add(k):classes.delete(k)}
 };
 const nodes={player:bar,youtubeDock:dock,youtubeDrag:handle,youtubeMaximize:{hidden:true}};
 if(expanded)nodes.mediaDock={...dock,offsetWidth:390,offsetHeight:470,style:{...dock.style,transform:"translate3d(600px,200px,0)"}};
 if(desktop){
  const layout={matches:desktop===true,addEventListener:(name,fn)=>events.set(name,fn)};
  window.matchMedia=()=>layout;
  nodes.transportDock={classList:{toggle(k,v){this[k]=v}}};
  nodes.stage={style:{...dock.style}};
  nodes.youtubeSize={setAttribute(){}};
  nodes.youtubeMaximize.setAttribute=()=>{};
  nodes.youtubeFrame={querySelector:()=>({})};
  nodes.lyricDrag={...handle};
  nodes.corner={...handle,classList:{contains:k=>k==='left'}};
  nodes.lyricDock={...dock,offsetWidth:360,offsetHeight:410,style:{...dock.style},
   querySelectorAll:()=>[nodes.corner],classList:{toggle(k,v){this[k]=v}}};
 }
 const env={$:id=>nodes[id],window,tr:x=>x,ic:x=>x,limit:(x,a,b)=>Math.max(a,Math.min(x,b)),
  getComputedStyle:el=>({position:el.style.position,getPropertyValue:k=>({'--safe-top':'44px','--safe-bottom':'34px'})[k]}),
  requestAnimationFrame:fn=>{frames.add(fn);return fn},cancelAnimationFrame:fn=>frames.delete(fn)};
 const api=Function(...Object.keys(env),code+';return floatingVideo')(...Object.values(env));
 if(expanded)Object.assign(window,{innerWidth:1152,innerHeight:900});else api.set(true);
 const point=(clientX,clientY,pointerId=1)=>({button:0,isPrimary:true,clientX,clientY,pointerId});
 const where=()=>dock.getBoundingClientRect();
 const paint=()=>{for(const fn of [...frames]){frames.delete(fn);fn()}};
 return {api,nodes,group:nodes.mediaDock,captured,classes,events,frames,dock,handle,where,point,window,paint};
}

test('Arrastrar permite una posición libre, respeta las zonas seguras e ignora el segundo dedo',()=>{
 const {captured,classes,handle,where,point,paint}=setup();
 const {left,top}=where();
 handle.onpointerdown(point(left+20,top+12));
 assert(classes.has('dragging')&&captured.has(1));
 handle.onpointermove(point(70,470));paint();
 assert.deepEqual(where(),{left:50,top:458});
 handle.onpointermove(point(10,10,2));paint();
 assert.deepEqual(where(),{left:50,top:458});
 handle.onpointermove(point(-100,-100));paint();
 assert.deepEqual(where(),{left:4,top:44});
 handle.onpointerup(point(1000,1000));
 assert.deepEqual(where(),{left:184,top:570});
 assert(!classes.has('dragging')&&!captured.has(1));
});

test('Un ajuste pendiente no interrumpe el arrastre del video o de la letra ni toca el mapa',()=>{
 for(const mode of ['video','lyrics','paired']){
  const {api,nodes,group,captured,handle,point,frames,paint}=setup(true,null,true);
  Object.defineProperty(nodes.stage,'style',{get:()=>assert.fail('El visor no debe mover el mapa')});
  nodes.lyricDock.hidden=mode==='video';
  api.bindLyrics(nodes.lyricDrag);paint();
  if(mode!=='lyrics'){
   api.set(true);
   group.style.transform='translate3d(600px,200px,0)';
  }
  const grip=mode==='video'?handle:nodes.lyricDrag;
  const el=mode==='lyrics'?nodes.lyricDock:group;
  const {left,top}=el.getBoundingClientRect();
  api.resize();
  grip.onpointerdown(point(left+10,top+10));
  grip.onpointermove(point(420,120));paint();
  assert(captured.has(1)&&api.interacting);
  assert.deepEqual(el.getBoundingClientRect(),{left:410,top:110});
  el.getBoundingClientRect=()=>assert.fail('No se mide de nuevo durante el arrastre');
  for(let i=0;i<80;i++)grip.onpointermove(point(420+i,120+i));
  assert.equal(frames.size,1);
  assert.equal(el.style.transform,'translate3d(410px,110px,0)');
  paint();
  assert.equal(el.style.transform,'translate3d(489px,189px,0)');
  grip.onpointermove(point(380,170));
  grip.onpointerup(point(350,160));
  assert.equal(captured.size,0);
  assert(!api.interacting);
  assert.equal(frames.size,1);
  paint();
  assert.equal(el.style.transform,'translate3d(340px,150px,0)');
  assert.equal(frames.size,0);
 }
});

test('Soltar o cancelar el visor descarta cuadros pendientes sin volver a medir la ventana',()=>{
 const {api,group,handle,point,frames,paint}=setup(true,null,true);
 api.set(true);
 group.style.transform='translate3d(600px,200px,0)';
 handle.onpointerdown(point(610,210));
 handle.onpointermove(point(460,160));
 handle.onpointerup(point(420,145));
 assert.equal(frames.size,0);
 handle.onpointerdown(point(420,145));
 handle.onpointermove(point(300,200));
 handle.onpointercancel(point(300,200));
 assert.equal(frames.size,0);paint();
 assert.deepEqual(group.getBoundingClientRect(),{left:410,top:135});
});

test('La miniatura conserva la posición al restaurarla y al girar la pantalla',()=>{
 const {api,handle,where,point,events,window,frames,dock,captured}=setup();
 handle.onpointerdown(point(190,130));
 handle.onpointerup(point(190,130));
 assert.deepEqual(where(),{left:184,top:570});
 api.set(false);
 assert.equal(events.size,0);
 assert.equal(dock.style.transform,undefined);
 api.set(true);
 assert.deepEqual(where(),{left:184,top:570});
 window.innerWidth=844;window.innerHeight=390;
 events.get('resize')();events.get('resize')();
 assert.equal(frames.size,1);
 for(const fn of frames)fn();
 assert.deepEqual(where(),{left:638,top:116});
 handle.onkeydown({key:'ArrowLeft',shiftKey:true,preventDefault(){},stopPropagation(){}});
 assert.deepEqual(where(),{left:590,top:116});
 handle.onpointerdown(point(596,134));
 events.get('blur')();
 assert.equal(captured.size,0);
 handle.onpointerup(point(30,40));
 assert.deepEqual(where(),{left:590,top:116});
});

test('El video grande y la letra se mueven juntos y conservan su ubicación al minimizar',()=>{
 const {group,handle,point,api,dock,events,frames}=setup(true);
 handle.onpointerdown(point(610,212));handle.onpointermove(point(228,157));handle.onpointerup(point(228,157));
 assert.deepEqual(group.getBoundingClientRect(),{left:218,top:145});
 assert.equal(dock.style.transform,undefined);
 api.set(true);api.switchSide();
 assert.equal(dock.getBoundingClientRect().left,4);
 api.set(false);
 assert.deepEqual(group.getBoundingClientRect(),{left:218,top:145});
 group.offsetHeight=810;
 events.get('resize')();
 for(const fn of frames)fn();
 assert(group.getBoundingClientRect().top+group.offsetHeight<=866);
});

test('La barra está fuera del visor y la miniatura nace por encima de sus controles',()=>{
 const html=readFileSync(new URL('../src/index.html',import.meta.url),'utf8');
 assert.match(html,/<aside hidden id="lyricDock"[^>]*><\/aside>\s*<\/div>\s*<aside hidden id="player"/);
 const bar={top:748,right:971,bottom:866,width:650};
 const {api,where,dock}=setup(true,{getBoundingClientRect:()=>bar});
 api.set(true);
 assert(where().top+dock.offsetHeight<=bar.top-12);
});

test('Un clic, toque o movimiento mínimo del título deja quieta la letra, incluso junto al video',()=>{
 for(const mode of ['solo','docked','paired']){
  const {api,dock,nodes,group,paint,point,captured}=setup(true,null,true);
  const {lyricDock:reader,lyricDrag:grip}=nodes;
  dock.hidden=mode==='solo';
  api.bindLyrics(grip);paint();
  if(mode==='paired'){
   api.set(true);
   group.style.transform='translate3d(600px,200px,0)';
  }
  const where=()=>(mode==='paired'?group:reader).getBoundingClientRect();
  const tap=()=>{
   const pos=where(),x=pos.left+20,y=pos.top+10;
   grip.onpointerdown(point(x,y));
   grip.onpointermove(point(x+2,y+1));paint();
   grip.onpointerup(point(x+2,y+1));
   grip.onclick?.({detail:1});grip.onclick?.({detail:0});paint();
   assert.deepEqual(where(),pos);
   assert(!api.interacting&&!captured.size);
  };
  tap();
  const {left,top}=where();
  grip.onpointerdown(point(left+20,top+10));
  grip.onpointerup(point(120,160));paint();
  assert.deepEqual(where(),{left:100,top:150});
  tap();
 }
});

test('Sin video, la letra conserva el arrastre entre canciones y vuelve al centro al reabrir',()=>{
 const bar={left:205,width:650,top:748};
 const {api,dock,nodes,paint,point}=setup(true,{get offsetWidth(){return bar.width},getBoundingClientRect:()=>bar},true);
 const {lyricDock:reader,lyricDrag:grip,corner}=nodes;
 Object.defineProperty(reader,'offsetWidth',{get(){return parseFloat(this.style.width)}});
 const where=()=>reader.getBoundingClientRect();
 dock.hidden=true;
 api.bindLyrics(grip);paint();
 assert.equal(grip.disabled,false);
 assert.equal(reader.offsetWidth,650);
 assert.deepEqual(where(),{left:205,top:326});
 bar.top=650;bar.left=245;bar.width=670;api.resize();paint();
 assert.equal(reader.offsetWidth,670);
 assert.deepEqual(where(),{left:245,top:228});
 grip.onpointerdown(point(255,238));grip.onpointerup(point(100,120));
 api.bindLyrics(grip);paint();
 assert.deepEqual(where(),{left:90,top:110});
 corner.onkeydown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}});
 bar.width=650;api.resize();paint();
 assert.equal(reader.offsetWidth,682);
 reader.hidden=true;api.closeLyrics();paint();
 bar.top=750;
 reader.hidden=false;api.bindLyrics(grip);paint();
 assert.equal(reader.offsetWidth,650);
 assert.deepEqual(where(),{left:245,top:328});
 grip.onkeydown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}});
 assert.deepEqual(where(),{left:233,top:328});
 corner.ondblclick();paint();
 assert.deepEqual(where(),{left:245,top:328});
});

test('Con video acoplado la letra se centra sobre el visor y los controles, incluso al reabrir tras un arrastre',()=>{
 const {api,nodes,point,paint,captured}=setup(true,{getBoundingClientRect:()=>({width:0})},true);
 const {lyricDock:reader,lyricDrag:grip,transportDock:bar}=nodes;
 const rect={left:184,top:668,width:784};
 Object.assign(bar,{getBoundingClientRect:()=>rect,clientLeft:1,clientTop:1,offsetWidth:rect.width});
 Object.defineProperty(reader,'offsetWidth',{get(){return parseFloat(this.style.width)}});
 reader.style.position='absolute';
 reader.getBoundingClientRect=()=>{
  const [,x,y]=reader.style.transform.match(/translate3d\((-?\d+)px,(-?\d+)px/);
  return {left:rect.left+bar.clientLeft+Number(x),top:rect.top+bar.clientTop+Number(y)};
 };
 api.bindLyrics(grip);paint();
 assert.equal(reader.offsetWidth,784);
 assert.deepEqual(reader.getBoundingClientRect(),{left:184,top:246});
 grip.onpointerdown(point(212,262));
 grip.onpointermove(point(450,120));paint();
 assert.deepEqual(reader.getBoundingClientRect(),{left:364,top:104});
 grip.onpointermove(point(210,170));
 reader.hidden=true;api.closeLyrics();
 assert(!api.interacting&&!captured.size);
 rect.top=628;
 reader.hidden=false;api.bindLyrics(grip);paint();
 assert.deepEqual(reader.getBoundingClientRect(),{left:184,top:206});
});

test('Al reabrir bajo el video flotante se recupera la posición elegida para el video solo',()=>{
 const {api,nodes,handle,group,point,paint}=setup(true,null,true);
 const {lyricDock:reader,lyricDrag:grip}=nodes;
 reader.hidden=true;api.set(true);
 group.style.transform='translate3d(600px,200px,0)';
 handle.onpointerdown(point(610,210));handle.onpointerup(point(420,160));
 reader.hidden=false;api.bindLyrics(grip);paint();
 assert.deepEqual(group.getBoundingClientRect(),{left:410,top:150});
 grip.onpointerdown(point(420,160));grip.onpointerup(point(150,180));
 assert.deepEqual(group.getBoundingClientRect(),{left:140,top:170});
 reader.hidden=true;api.closeLyrics();paint();
 reader.hidden=false;api.bindLyrics(grip);paint();
 assert.deepEqual(group.getBoundingClientRect(),{left:410,top:150});
});

test('La letra libre respeta el área segura y se centra en la pantalla si no hay una barra visible',()=>{
 const bar={left:0,width:320,top:380};
 const {api,dock,nodes,paint}=setup(true,{getBoundingClientRect:()=>bar},true);
 const where=()=>nodes.lyricDock.getBoundingClientRect();
 dock.hidden=true;
 api.bindLyrics(nodes.lyricDrag);paint();
 assert.deepEqual(where(),{left:4,top:44});
 bar.width=0;api.resize();paint();
 assert.deepEqual(where(),{left:396,top:250});
 dock.hidden=false;api.resize();paint();
 assert.deepEqual(where(),{left:396,top:250});
});

test('Letra y video guardan dimensiones independientes, limitadas a la pantalla',()=>{
 const {api,nodes,frames,group,point,captured}=setup(true,null,true);
 const flush=()=>{for(const fn of frames)fn();frames.clear()};
 const {corner,lyricDock:reader}=nodes;
 api.bindLyrics(nodes.lyricDrag);flush();
 assert.equal(reader.classList.freeLyrics,true);
 corner.onpointerdown(point(770,490));
 assert(api.interacting);
 corner.onpointermove(point(670,550));
 corner.onpointermove(point(650,560));
 assert.equal(frames.size,1);
 api.resize();flush();
 assert.equal(reader.style.width,'480px');
 assert.equal(reader.style.height,'480px');
 corner.onpointerup(point(650,560));flush();
 assert(!api.interacting);
 assert.equal(captured.size,0);
 api.set(true);
 assert.equal(reader.style.width,undefined);
 group.style.transform='translate3d(520px,150px,0)';
 corner.onkeydown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}});
 assert.equal(group.style.width,'402px');
 corner.onpointerdown(point(508,620));
 corner.onpointerup(point(508,620));flush();
 corner.onpointerdown(point(508,620));
 corner.onpointermove(point(-2000,2400));
 corner.onpointerup(point(-2000,2400));flush();
 assert(parseFloat(group.style.width)<=1144);
 assert.equal(group.style.height,'892px');
 api.set(false);flush();
 assert.equal(group.style.width,undefined);
 assert.equal(reader.style.width,'480px');
 corner.ondblclick();flush();
 assert.equal(reader.style.width,undefined);
 assert.equal(reader.style.height,undefined);
});

test('Minimizar en móvil acopla el visor a la izquierda sin desplazar el mapa y conserva la letra al girar',()=>{
 const {api,classes,dock,window,nodes,frames,events}=setup(true,null,'phone');
 const flush=()=>{for(const fn of frames)fn();frames.clear()};
 const rotate=(width,height)=>{
  Object.assign(window,{innerWidth:width,innerHeight:height});
  const media=window.matchMedia(),matches=width>680&&height>500;
  if(media.matches!==matches){
   media.matches=matches;
   events.get('change')();
  }
  events.get('resize')();flush();
 };
 nodes.mediaDock.offsetWidth=0;
 Object.defineProperty(nodes.stage,'style',{get:()=>assert.fail('La miniatura no debe desplazar el mapa')});
 nodes.lyricDock.hidden=false;
 rotate(390,844);
 api.set(true);
 for(const [w,h] of [[390,844],[844,390],[320,568]]){
  rotate(w,h);
  assert(api.inPlayer&&api.active&&classes.has('inPlayer'));
  assert(!classes.has('detached'));
  assert.equal(dock.style.transform,undefined);
  assert.equal(nodes.mediaDock.style.transform,undefined);
  assert.equal(nodes.lyricDock.classList.freeLyrics,false);
  assert.equal(nodes.youtubeMaximize.hidden,false);
 }
 rotate(1200,900);
 assert(!api.active&&!api.inPlayer&&!classes.has('detached'));
 assert.equal(nodes.youtubeSize.title,'Separar video');
 rotate(390,844);
 assert(api.inPlayer&&!classes.has('detached'));
 assert.equal(nodes.youtubeMaximize.title,'Ampliar video');
 api.set(false);
 assert(!api.active&&!api.inPlayer&&!classes.has('inPlayer'));
 assert(nodes.youtubeMaximize.hidden);
});

test('El menú mantiene la miniatura en la barra y recuerda si el video estaba ampliado',()=>{
 for(const mini of [true,false]){
  const {api,classes,dock,window,nodes,paint}=setup(true,null,'phone');
  Object.assign(window,{innerWidth:390,innerHeight:844});
  nodes.mediaDock.offsetWidth=0;
  api.set(mini);
  api.sharePanel(true);
  assert(api.active&&api.inPlayer&&classes.has('inPlayer'));
  assert.equal(dock.style.transform,undefined);
  assert(nodes.transportDock.classList.panelPlayer);
  Object.assign(window,{innerWidth:844,innerHeight:390});
  api.resize();paint();
  api.sharePanel(true); // Entrar en otro nivel no reemplaza la selección.
  assert(api.inPlayer&&nodes.lyricDrag.disabled);
  api.sharePanel(false);
  assert.equal(api.inPlayer,mini);
  assert.equal(nodes.youtubeMaximize.hidden,!mini);
  assert(!nodes.transportDock.classList.panelPlayer);
 }
});

test('El menú ancla la letra sobre la barra sin perder el tamaño o la posición elegidos',()=>{
 const bar={left:245,width:650,top:748};
 const {api,dock,nodes,paint,point}=setup(true,{get offsetWidth(){return bar.width},getBoundingClientRect:()=>bar},true);
 const {lyricDock:reader,lyricDrag:grip,corner}=nodes;
 dock.hidden=true;
 Object.defineProperty(reader,'offsetWidth',{get(){return parseFloat(this.style.width)}});
 api.bindLyrics(grip);paint();
 grip.onpointerdown(point(255,336));grip.onpointerup(point(125,125));
 corner.onkeydown({key:'ArrowLeft',preventDefault(){},stopPropagation(){}});
 const saved=reader.getBoundingClientRect();
 assert.equal(reader.offsetWidth,662);
 bar.left=25;
 api.sharePanel(true);
 assert(grip.disabled);
 assert.deepEqual(reader.getBoundingClientRect(),{left:25,top:326});
 assert.equal(reader.offsetWidth,650);
 bar.left=245;
 api.sharePanel(false);
 assert(!grip.disabled);
 assert.deepEqual(reader.getBoundingClientRect(),saved);
 assert.equal(reader.offsetWidth,662);
});

test('Un video separado vuelve a su posición después de cerrar el menú',()=>{
 const {api,group,nodes,handle,point,classes}=setup(true,null,true);
 nodes.lyricDock.hidden=true;
 api.set(true);
 group.style.transform='translate3d(600px,200px,0)';
 handle.onpointerdown(point(610,210));handle.onpointerup(point(460,180));
 const saved=group.getBoundingClientRect();
 api.sharePanel(true);
 assert(!classes.has('detached')&&!api.active);
 api.sharePanel(false);
 assert(classes.has('detached')&&api.active);
 assert.deepEqual(group.getBoundingClientRect(),saved);
});

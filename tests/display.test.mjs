import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const script=readFileSync(new URL('../src/features/map/display.js',import.meta.url),'utf8');
function setup(touch,userAgent='',mediaDevices,device={},sessionStorage,pathname='/'){
 let html;

 const viewport={content:'width=device-width,initial-scale=1'};
 const buttons={tvViewToggle:{},mirrorLaunch:{},mirrorTab:{},mirrorStatus:{},displayToggle:{},displaySelect:{},displayList:{replaceChildren(){},append(el){this.item=el}}};
 const target={label:'TV',width:1920,height:1080};
 const notices=[],events={},view={width:393,scale:1};
 const classes=new Set(),style={removeProperty(key){delete this[key]},setProperty(key,value){this[key]=value}};
 const document={
  querySelector:()=>viewport,fullscreenEnabled:true,createElement:()=>({}),
  documentElement:{style,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},requestFullscreen({screen}){
   document.fullscreenElement=this;
   document.target=screen;
  }},
  addEventListener(k,fn){events[k]=fn}
 };
 const window={location:{pathname},innerWidth:1920,innerHeight:1080,visualViewport:view,addEventListener(k,fn){events[k]=fn},
  getScreenDetails:async()=>({screens:[target]})};
 const mode=vm.runInNewContext(script+';displayMode',{window,document,sessionStorage,navigator:{userAgent,mediaDevices,maxTouchPoints:touch,...device},
  $:id=>buttons[id],notify:text=>notices.push(text),tr:s=>s,ic:()=>'',dismiss(){},showPanel:(title,icon,body)=>{html=body;return 1},panelVersion:1,panelCleanup:null});
 mode.open();
 return {viewport,buttons,events,view,document,target,mode,html,notices,classes,style,window};
}
test('Transmitir ofrece la vista de escritorio solo en teléfonos y tabletas, incluido iPadOS en modo Mac',()=>{
 for(const [agent,touch,device,visible] of [
  ['Macintosh',0,{platform:'MacIntel'},false],['Windows NT 10.0; Win64; x64; Touch',10,{},false],
  ['Linux x86_64',0,{},false],['Android TV',0,{},false],
  ['iPhone',5,{},true],['iPad',5,{},true],['Macintosh',5,{platform:'MacIntel'},true],
  ['Linux; Android 14; Pixel Tablet',10,{},true],['Android 15; Mobile',5,{},true],
  ['Mobile',5,{userAgentData:{mobile:true}},true]
 ]){
  const {html,buttons}=setup(touch,agent,undefined,device);
  assert.equal(html.includes('id="displayToggle"'),visible,agent);
  assert.equal(html.includes('gira el dispositivo'),visible,agent);
  assert.equal(typeof buttons.displayToggle.onclick==='function',visible,agent);
  assert.ok(html.includes('id="displaySelect"')&&html.includes('AirPlay'),agent);
 }
});
test('La vista de escritorio responde al giro y restaura el viewport móvil',()=>{
 const {viewport,buttons,events,view,mode}=setup(5,'iPhone');
 buttons.displayToggle.onclick();
 assert.match(viewport.content,/width=1440/);
 view.width=852;
 events.resize();
 assert.ok(viewport.content.includes(String(852/1440)));
 mode.open();
 buttons.displayToggle.onclick();
 events.resize();
 assert.equal(viewport.content,'width=device-width,initial-scale=1');
});
test('Solo se envía la ventana al monitor que el usuario selecciona',async()=>{
 const {buttons,document,target}=setup(0);
 await buttons.displaySelect.onclick();
 assert.equal(document.target,undefined);
 await buttons.displayList.item.onclick();
 assert.equal(document.target,target);
});
test('Si el navegador rechaza el monitor, no queda una vista de escritorio sin botón de salida',async()=>{
 const {buttons,document,notices,viewport}=setup(10,'Windows NT; Touch');
 let active=false;
 document.documentElement.classList={add(){active=true},remove(){active=false}};
 document.documentElement.requestFullscreen=async()=>{throw Error('denied')};
 await buttons.displaySelect.onclick();
 await buttons.displayList.item.onclick();
 assert.equal(active,false);
 assert.equal(viewport.content,'width=device-width,initial-scale=1');
 assert.deepEqual(notices,['No se pudo abrir el monitor seleccionado.']);
});
test('Se prioriza el método del sistema y siempre hay alternativas sin captura web',()=>{
 for(const [agent,first] of [['Windows NT','Windows · Miracast'],['Android','Android · Smart View'],['iPhone','AirPlay'],['Linux','Otras pantallas · HDMI / USB-C']]){
  const {html}=setup(0,agent);
  assert.ok(html.includes('<details open><summary>'+first));
  assert.ok(html.includes('Google Cast'));
  assert.ok(!html.includes('id="mirrorTab"'));
 }
});
test('Cancelar el selector permite volver a intentarlo sin abrir ventanas',async()=>{
 const {buttons}=setup(0,'Windows',{getDisplayMedia:async()=>{throw Error('cancel')}});
 await buttons.mirrorTab.onclick();
 assert.equal(buttons.mirrorTab.disabled,false);
 assert.equal(buttons.mirrorLaunch.hidden,true);
});
test('Se descarta una pantalla completa y se libera la pestaña al detener la captura',async()=>{
 let stopped=0,surface='monitor';
 const track={stop(){stopped++},getSettings:()=>({displaySurface:surface}),addEventListener(){}};
 const {buttons}=setup(0,'Linux',{getDisplayMedia:async options=>{
  assert.equal(options.audio,false);
  return {getVideoTracks:()=>[track],getTracks:()=>[track]};
 }});
 await buttons.mirrorTab.onclick();
 assert.equal(stopped,1);
 assert.equal(buttons.mirrorLaunch.hidden,true);
 surface='browser';
 await buttons.mirrorTab.onclick();
 assert.equal(buttons.mirrorLaunch.hidden,false);
 await buttons.mirrorTab.onclick();
 assert.equal(stopped,2);
 assert.equal(buttons.mirrorLaunch.hidden,true);
});
test('La vista TV detecta televisores y solo cambia el escritorio cuando se solicita',()=>{
 for(const agent of ['SMART-TV; Linux; Tizen 7.0','Web0S.TV','Android TV','GoogleTV','Android; AFTMM','HbbTV/1.5']){
  const tv=setup(0,agent,undefined,{userAgentData:{mobile:true}});
  assert.equal(tv.mode.tvScale,1.5,agent);
  assert.ok(tv.classes.has('tvView'));
  assert.match(tv.html,/Salir de la vista TV/);
  assert.doesNotMatch(tv.html,/id="displayToggle"/);
  tv.buttons.tvViewToggle.onclick();
  assert.equal(tv.mode.tvScale,0);
  assert.ok(!tv.classes.has('tvView'));
 }
 const laptop=setup(0,'Macintosh');
 assert.equal(laptop.mode.tvScale,0);
 laptop.buttons.tvViewToggle.onclick();
 assert.equal(laptop.style['--tv-tag'],'24px');
 assert.equal(laptop.document.fullscreenElement,undefined);
 assert.equal(laptop.viewport.content,'width=device-width,initial-scale=1');
 laptop.window.innerHeight=480;laptop.events.resize();
 assert.equal(laptop.mode.tvScale,0);
 assert.equal(laptop.style['--tv-tag'],undefined);
 Object.assign(laptop.window,{innerWidth:3840,innerHeight:2160});
 laptop.events.resize();
 assert.equal(laptop.mode.tvScale,3);
 laptop.buttons.tvViewToggle.onclick();
 assert.equal(laptop.mode.tvScale,0);
 assert.doesNotMatch(setup(5,'Android; Pixel Tablet').html,/id="tvViewToggle"/);
});

test('El ajuste se conserva por pestaña y el receptor siempre usa la vista TV',()=>{
 const prefs=new Map();
 const storage={getItem:key=>prefs.get(key)??null,setItem:(key,value)=>prefs.set(key,value)};
 const open=path=>setup(0,'Macintosh',undefined,{},storage,path);
 open('/').buttons.tvViewToggle.onclick();
 const again=open('/');
 assert.equal(again.mode.tvScale,1.5);
 again.buttons.tvViewToggle.onclick();
 assert.equal(open('/').mode.tvScale,0);
 assert.equal(open('/tv').mode.tvScale,1.5);
 assert.equal(prefs.get('sonexo.tvView'),'false');
});

import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../src/features/account/orbit-layout.js',import.meta.url),'utf8');
const {orbitSounding,orbitSystemLayers,orbitBondOpacity,satellitePlane,satellitePoint,orbitLane,orbitBearing,orbitWindow,orbitArms,orbitReveal,orbitBandLight,orbitCaptions}=
 new Function(source+'\nreturn {orbitSounding,orbitSystemLayers,orbitBondOpacity,satellitePlane,satellitePoint,orbitLane,orbitBearing,orbitWindow,orbitArms,orbitReveal,orbitBandLight,orbitCaptions}')();
test('El zoom de un planeta revela capas de afinidades sucesivas dentro de su propio encuadre',()=>{
 for(const span of [78,151,224]){
  assert.deepEqual(orbitSystemLayers(0,span,1),[]);
  assert.equal(orbitSystemLayers(3,span,.73)[0].end,3);
  let count=0;
  for(let i=0;i<=3;i++){
   const scale=.73**i,layers=orbitSystemLayers(48,span,scale);
   const visible=layers.filter(l=>l.opacity>0);
   assert.equal(visible.length,i);
   let last=0,inner=span*scale;
   for(const layer of visible){
    assert.equal(layer.start,last);
    assert.equal(layer.opacity,1);
    assert(layer.radius>inner&&layer.radius<=1.06*span);
    inner=layer.radius;last=layer.end;
   }
   if(i)assert(last>count&&last<=48);
   count=last;
  }
 }
});

const {orbitPlaybackTarget,orbitPlaybackFrame}=new Function(source+'\nreturn {orbitPlaybackTarget,orbitPlaybackFrame}')();

test('La recarga acepta las cuatro vistas y descarta encuadres incompletos o inválidos',()=>{
 const valid=Function(source+'\nreturn validOrbitView')();
 const view={kind:'songs',width:390,height:552,panX:-16,panY:32,zoom:.73,yaw:.22,pitch:-.27,shear:.05,time:16,cameraTime:5};
 for(const kind of ['albums','songs','genres','artists'])assert.ok(valid({...view,kind}));
 for(const change of [{kind:'other'},{zoom:0},{panY:null},{width:0},{pitch:NaN},{time:Infinity},{cameraTime:-1}]){
  assert.equal(valid({...view,...change}),false);
 }
 assert.equal(valid({kind:'songs'}),false);
});

test('La cámara sigue la grabación al cambiar de puesto y reconoce sus grupos y lunas',()=>{
 const songs=Array.from({length:44},(_,i)=>({key:'song'+i}));
 const key=songs[40].key;
 assert.equal(orbitPlaybackTarget(key,songs).index,40);
 assert.equal(orbitPlaybackTarget(key,songs.toReversed()).index,3);
 assert.equal(orbitPlaybackTarget(key,[{key:'album',members:songs}]).index,0);
 const spot={row:{key:'satellite'},local:true};
 const arms=new Map([[3,[{row:{key:'other'}},spot]]]);
 assert.deepEqual(orbitPlaybackTarget('satellite',songs,arms),{index:3,moon:1,spot});
 assert.equal(orbitPlaybackTarget('missing',songs,arms),undefined);
 assert.equal(orbitPlaybackTarget('satellite',[spot.row],arms).index,0);
});

test('El enfoque se acerca suavemente, respeta el zoom manual y mantiene visibles las lunas lejanas',()=>{
 const frame=(elapsed,spot,zoom=1)=>orbitPlaybackFrame({zoom},spot,elapsed,false,2.4);
 assert.deepEqual(frame(0),{zoom:1,blend:0});
 const middle=frame(310),end=frame(620);
 assert.ok(middle.zoom>1&&middle.zoom<end.zoom);
 assert.equal(middle.blend,.5);
 assert.equal(end.blend,1);
 assert.deepEqual(frame(Infinity),end);
 assert.equal(frame(Infinity,null,2.35).zoom,2.35);
 assert.equal(frame(Infinity,null,4).zoom,2.4);
 assert.ok(frame(Infinity,{local:true}).zoom>end.zoom);
 for(let layer=1;layer<=5;layer++){
  const {zoom}=frame(Infinity,{local:false,layer},.36);
  assert.ok(zoom>.36);
  assert.equal(orbitBandLight(zoom,layer,orbitReveal(zoom,.91,.74)),1);
 }
});

test('Al alejarse cada luna conserva su elipse relativa al centro de su sistema',()=>{
 const project=new Function(source+'\nreturn orbitMoonPoint')();
 const plane=satellitePlane(0,.3,.1);
 for(const n of [1,3,8])for(let index=0;index<n;index++){
  const near=project({x:12,y:-36},plane,50,.3,index,n);
  const far=project({x:120,y:80},plane,18,.3,index,n);
  assert.ok(Math.abs((near.x-12)*.36-(far.x-120))<1e-9);
  assert.ok(Math.abs((near.y+36)*.36-(far.y-80))<1e-9);
  assert.equal(near.z,far.z);
 }
});

test('Al abrir un planeta el lazo une los dos centros y deja espacio al botón de regreso y a las lunas',()=>{
 const layout=new Function(source+'\nreturn orbitSystemLayout')();
 for(const [w,height] of [[1440,720],[1024,460],[1024,290],[600,300],[667,148],[568,97],[844,215],[390,540],[320,280]]){
  const {stacked,compact,h,sun,rx,ry,size,x,y,sx,sy,path}=layout(w,height);
  if(w===568)assert.ok(compact&&Math.abs(y)+size/2<height/2);
  const [dx,dy,cx,cy,ex,ey]=path.slice(1).split(/[Q ]/).map(Number);
  assert.deepEqual([dx,dy],[sx-x,sy-y]);
  assert.deepEqual([ex,ey],[0,0]);
  assert.notEqual(dx*cy,dy*cx);
  assert.ok(Math.abs(x)+rx+size/4<w/2);
  assert.ok(Math.abs(y)+ry+size/4<h/2);
  assert.ok(Math.min(rx,ry)>size*.75);
  const buttonX=sx+(stacked?sun/2+17+65:compact?-sun/2-12-65:0);
  assert.ok(Math.abs(buttonX)+(stacked||compact?65:78)<w/2);
  assert.ok(Math.abs(sy)+sun/2<h/2);
  if(compact&&w>=844)assert.ok(sx+sun/2<x-rx*1.06-size/4,'El Sol no debe ocultar la luna');
 }
});

test('La opacidad distingue las afinidades incluso al enfocar una canción',()=>{
 const scores=[3.2,6,12,18,24];
 for(const inspecting of [false,true]){
  const values=scores.map(score=>orbitBondOpacity(score,inspecting));
  assert.ok(values[0]>0&&values.at(-1)<1);
  assert.ok(values.every((value,i)=>!i||value>values[i-1]));
  assert.ok(values[4]-values[3]>values[2]-values[1]);
 }
 for(const score of scores)assert.ok(orbitBondOpacity(score,true)>orbitBondOpacity(score,false));
});

test('Cada luna recorre una elipse inclinada, alternando el frente y el fondo de la canción',()=>{
 for(let parent=0;parent<12;parent++){
  const plane=satellitePlane(parent,parent*.5,.3),radius=51;
  assert.ok(plane.ratio>.55&&plane.ratio<.8);
  for(let i=0;i<32;i++){
   const angle=i*Math.PI/16;
   const {x,y,z}=satellitePoint(plane,radius,angle);
   const u=(x*plane.cos+y*plane.sin)/radius;
   const v=(y*plane.cos-x*plane.sin)/radius;
   assert.ok(Math.abs(u*u+(v/plane.ratio)**2-1)<1e-10);
   assert.ok(Math.abs(u*u+v*v+z*z-1)<1e-10);
  }
  assert.ok(satellitePoint(plane,radius,Math.PI/2).z>0);
  assert.ok(satellitePoint(plane,radius,3*Math.PI/2).z<0);
 }
});

test('El espacio adicional conserva el orden de las órbitas y deja libres los bordes',()=>{
 const radii=[.7,.79,.9,1.02,1.24,1.5,1.6,2.8];
 for(const spread of [0,.09,.16]){
  const lanes=radii.map(r=>orbitLane(r,spread));
  assert.ok(lanes.every((n,i)=>n>(lanes[i-1]||0)));
  assert.equal(lanes.at(-1),radii.at(-1));
 }
 assert.ok(orbitLane(.7,.16)>.95);
});

test('La segunda vuelta de diez planetas queda entre los radios de la primera',()=>{
 const angles=Array.from({length:10},(_,i)=>orbitBearing(i,10));
 assert.equal(new Set(angles).size,10);
 for(const angle of angles.slice(8)){
  const sector=angle/(Math.PI/4);
  assert.ok(Math.abs(sector-Math.floor(sector)-.5)<1e-8);
 }
});

test('Solo los centros nuevos ocupan los brazos. Las lunas mantienen su origen y posición local',()=>{
 for(const count of [1,2,7,18,24]){
  const systems=new Map();
  for(let parent=0;parent<count;parent++){
   const near=Array.from({length:parent===3?0:6},(_,j)=>({parent,best:j===0}));
   const outer=[];
   let from={parent};
   for(let layer=1;layer<=5;layer++){
    const center=Object.freeze({parent,layer,from});
    outer.push(center,...Array.from({length:3},()=>Object.freeze({parent,layer,from:center,satellite:true})));
    from=center;
   }
   systems.set(parent,{near,outer});
  }
  const arms=orbitArms(systems,count);
  for(const [parent,arm] of arms){
   const {near,outer}=systems.get(parent);
   assert.deepEqual(arm.map(s=>s.row),near.concat(outer));
   assert.deepEqual(arm.filter(s=>s.local).map(s=>s.row),near);
   for(const spot of arm){
    if(spot.local){
     assert.equal(spot.via,undefined);
     assert.equal(spot.layer,0);
     assert.equal(spot.row,near[spot.index]);
     continue;
    }
    if(spot.row.satellite){
     assert.equal(spot.via.layer,spot.layer);
     assert.equal(spot.via.row,spot.row.from);
     assert.equal(spot.angle,undefined);
    }else{
     assert.equal(spot.moons,3);
     assert.ok(Number.isFinite(spot.angle)&&Number.isFinite(spot.jitter));
     assert.equal(spot.count,count);
     if(spot.layer===1)assert.equal(spot.via,undefined);
     else assert.equal(spot.via.row,spot.row.from);
    }
   }
  }
 }
 assert.equal(orbitReveal(1,.91,.74),0);
 assert.equal(orbitReveal(.73,.91,.74),1);
 assert.ok(orbitReveal(.8,.91,.74)>0&&orbitReveal(.8,.91,.74)<1);
});

test('Una bifurcación abre dos sistemas distintos sin conectar las lunas entre sí',()=>{
 const parent=0,root={parent},first={parent,from:root,layer:1};
 const a={parent,from:first,layer:2},b={...a};
 const moon=from=>({from,parent,satellite:true,layer:from.layer});
 const outer=[first,moon(first),a,moon(a),b,moon(b),moon(a),moon(b)];
 const arm=orbitArms(new Map([[0,{near:[],outer}]]),1).get(0);
 assert.equal(arm[2].via,arm[0]);
 assert.equal(arm[4].via,arm[0]);
 assert.notEqual(arm[2].angle,arm[4].angle);
 assert.equal(arm[6].via,arm[2]);
 assert.equal(arm[7].via,arm[4]);
 assert.deepEqual(arm.filter(s=>s.row.satellite).map(s=>s.index),[0,0,0,1,1]);
});

test('Al 50 % se distinguen ya todas las capas y nunca se adelantan a la de origen',()=>{
 for(let i=0;i<=100;i++){
  const z=i/100,unfold=orbitReveal(z,.91,.74);
  const values=Array.from({length:6},(_,layer)=>orbitBandLight(z,layer,unfold));
  assert.ok(values.every((v,j)=>v>=0&&v<=(j?values[j-1]:unfold)));
  if(z<=.5)assert.ok(values.at(-1)>.5);
  if(z>=.91)assert.equal(values[0],0);
 }
});

test('Al mover el mapa se retiran títulos que taparían portadas, otros títulos o los controles',()=>{
 const point=(x,y)=>({x,y,r:12,slot:{classList:{toggle(){}}}});
 const a=point(0,0),b=point(120,0),c=point(270,0),edge=point(380,0);
 const rows=[a,b,c,edge],view={left:-400,right:400,h:450};
 orbitCaptions(rows,[...rows,point(270,30)],view,0);
 assert.deepEqual(rows.map(s=>s.slot.caption),[true,false,false,false]);
 orbitCaptions(rows,rows,view,0);
 assert.ok(c.slot.caption);
 orbitCaptions(rows,rows,view,195);
 assert.ok(rows.every(s=>!s.slot.caption));
});

test('Desplazar una colección grande acerca nuevos grupos sin perder la canción enfocada',()=>{
 const points=Array.from({length:90},(_,i)=>({x:i*50,y:0}));
 const near=orbitWindow(points,0,0,390,600,-1);
 const far=orbitWindow(points,-4000,0,390,600,2);
 assert.equal(near.length,24);
 assert.equal(far.length,24);
 assert.ok(!near.includes(80)&&far.includes(80)&&far.includes(2));
});

test('El indicador identifica la canción, cambia dentro del álbum y se retira al pausar',()=>{
 const code=readFileSync(new URL('../src/features/account/orbit.js',import.meta.url),'utf8');
 const labels=new Map([['aria-label','Álbum']]),classes=new Set(),tags=new Set();
 const node={orbitItem:{key:'album',name:'Álbum',members:[{key:'a'},{key:'b'}]},
  classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k)},
  getAttribute:k=>labels.get(k),setAttribute:(k,v)=>labels.set(k,v),removeAttribute:k=>labels.delete(k),
  append:tag=>tags.add(tag)};
 const document={createElement(){
  const parts={b:{},small:{}};
  return {setAttribute(){},querySelector:k=>parts[k],remove(){tags.delete(this)}};
 }};
 const sync=Function('document','orbitSounding','tr','node','currentSample','loopFrom','camera',
  'const loopTo=null;'+code.slice(code.indexOf(' function syncPoint('),code.indexOf(' function sync()'))+
  'syncPoint(node)');
 const play=(song,playing=true)=>sync(document,orbitSounding,s=>s,node,song,song.key,{playing});
 const a={key:'a',title:'Primera',artist:'Artista'},b={key:'b',title:'Segunda',artist:'Dúo'};
 play(a);play(a);
 assert.equal(tags.size,1);
 assert.equal(labels.get('aria-current'),'true');
 assert.equal(node.nowPlaying.querySelector('b').textContent,a.title);
 play(b);
 assert.equal(tags.size,1);
 assert.equal(node.nowPlaying.querySelector('b').textContent,b.title);
 assert.equal(node.nowPlaying.querySelector('small').textContent,b.artist);
 assert.match(labels.get('aria-label'),/Reproduciendo · Segunda · Dúo · Álbum/);
 play(b,false);
 assert.equal(tags.size,0);
 assert.ok(classes.has('sounding'));
 assert.ok(!labels.has('aria-current'));
 assert.equal(labels.get('aria-label'),'Álbum');
 play(b);play({key:'other'});
 assert.equal(tags.size,0);
 assert.ok(!classes.has('sounding'));
});

test('El botón de una luna reproduce su canción sin abrir la ficha ni cambiar Me gusta',()=>{
 const code=readFileSync(new URL('../src/features/account/orbit.js',import.meta.url),'utf8');
 const listeners={},calls=[],row={v:{id:'moon'},name:'Luna'};
 const play={dataset:{},setAttribute(k,v){this[k]=v},hasAttribute:()=>false,classList:{contains:k=>k==='moonPlay'}};
 const moon={title:'Luna · Grupo',after:el=>assert.equal(el,play)};
 const env={
  root:{addEventListener:(type,fn)=>listeners[type]=fn},document:{createElement:()=>play},
  moonSlot:()=>({moon}),tr:es=>es,ic:icon=>icon,cancelClick(){},playSample:v=>calls.push(v)
 };
 const {systemMoon,syncPlayButton}=Function(...Object.keys(env),
  code.slice(code.indexOf(' function syncPlayButton('),code.indexOf(' function leaveSystem('))+
  code.slice(code.indexOf(" root.addEventListener('click',e=>"),code.indexOf(' function projectSystem('))+
  'return {systemMoon,syncPlayButton}')(...Object.values(env));
 systemMoon(row,0);
 assert.equal(play['aria-label'],'Reproducir · Luna · Grupo');
 assert.deepEqual(calls,[]);
 listeners.click({target:{closest:()=>play},stopPropagation(){}});
 assert.deepEqual(calls,[row.v]);
 syncPlayButton(play,true,moon.title);
 assert.equal(play.innerHTML,'pause');
 assert.equal(play['aria-label'],'Pausar · Luna · Grupo');
});

test('Actualizar el reproductor solo destaca la canción activa y sus grupos',()=>{
 const moon={key:'moon'},group={key:'album',members:[moon]};
 for(const row of [moon,group]){
  assert.equal(orbitSounding(row,null),false);
  assert.equal(orbitSounding(row,'other'),false);
  assert.equal(orbitSounding(row,'moon'),true);
 }
});

test('Mi Órbita conserva las guías mientras solo giran las portadas y las actualiza al mover la cámara',()=>{
 const code=readFileSync(new URL('../src/features/account/orbit.js',import.meta.url),'utf8');
 const paths=[],guide={setAttribute(key,d){assert.equal(key,'d');paths.push(d)}};
 let projections=0;
 const project=(a,r,rx,ry,camera)=>{
  projections++;
  return {x:rx*Math.cos(a)+(camera.onDisk?camera.yaw:camera[0]),y:ry*Math.sin(a)};
 };
 const draw=Function('$','orbitProject',
  'const radii=[],width=800,height=600;let yaw=0,pitch=0,shear=0;'+
  code.slice(code.indexOf(' function guides('),code.indexOf(' function drawBonds('))+
  `return (camera,rx=120,samples=80,digits=3)=>{
    yaw=camera.yaw||0;pathDigits=digits;guides({children:[{}]},camera,rx,86,1,samples);
   }`)(()=>guide,project);
 for(let i=0;i<60;i++)draw({onDisk:true,yaw:.3});
 assert.equal(projections,80);
 assert.equal(paths.length,1);
 draw({onDisk:true,yaw:.4});
 draw({onDisk:true,yaw:.4},121);
 draw({onDisk:true,yaw:.4},121,32);
 draw({onDisk:true,yaw:.4},121,32,1);
 for(let i=0;i<60;i++)draw([1,0,0,1],121,32,1);
 draw([.9,.1,0,1],121,32,1);
 assert.equal(projections,3*80+4*32);
 assert.equal(new Set(paths).size,7);
});

test('El polvo aparece al alejarse y se reutiliza al girar, acercarse y volver a alejarse',()=>{
 let created=0;
 const document={createElement(tag){
  created++;
  return {tag,style:{},remove(){this.parentNode=null}};
 }};
 const draw=new Function('document',source+'\nreturn orbitAtmosphere')(document);
 for(const lightweight of [true,false]){
  created=0;
  const sky={prepend(el){el.parentNode=this}},planets={dataset:{}};
  const show=(zoom,limited=false)=>draw(sky,planets,zoom,{lightweight,limited});
  show(1);
  assert.equal(sky.dust,undefined);
  assert.equal(planets.focusLevel,0);
  show(.64);
  const dust=sky.dust;
  assert.equal(created,1);
  assert.equal(dust.tag,'img');
  assert.equal(dust.width,lightweight?384:640);
  assert.ok(dust.style.opacity>0&&dust.style.opacity<1);
  assert.equal(planets.focusLevel,1);
  show(.36);
  assert.equal(dust.style.opacity,1);
  assert.equal(planets.focusLevel,2);
  for(let i=0;i<30;i++)show(.36);
  show(1);
  assert.equal(dust.parentNode,null);
  assert.equal(planets.focusLevel,0);
  show(.36);
  assert.equal(sky.dust,dust);
  assert.equal(dust.parentNode,sky);
  assert.equal(created,1);
  show(.36,true);
  assert.equal(planets.focusLevel,0);
  const small=sky.dust;
  assert.equal(small.tag,'img');
  assert.equal(small.width,384);
  assert.equal(small.parentNode,sky);
  assert.equal(created,lightweight?1:2);
  assert.equal(small.src,'/assets/orbit-dust-384.webp');
  for(let i=0;i<30;i++)draw(sky,planets,.36,{lightweight,limited:false},true);
  assert.equal(sky.dust,small);
  assert.equal(created,lightweight?1:2);
 }
});

test('Discover reuses a pinch only while the projected covers fill the viewport',()=>{
 const fits=Function(source+';return orbitPreviewFits')();
 const view={zoom:.4,x:100,y:-50,overview:true};
 const preview=(zoom,x,y,w=390,h=580)=>fits(view,zoom,x,y,w,h);
 assert.ok(preview(.44,110,-55));
 assert.ok(preview(.38,95,-47.5));
 assert.equal(preview(.44,155,-55),false);
 assert.equal(preview(.38,95,-47.5,1920,1080),false);
 assert.equal(preview(.50,125,-62.5),false);
 assert.equal(fits({...view,zoom:.79},.81,100,-50,390,580),false);
 assert.equal(fits({...view,overview:false},.41,100,-50,390,580),false);
});

test('Discover gives the camera clock one paused rotation for the shared world',()=>{
 const drift=Function(source+';return orbitDrift')();
 const world={animate(frames,options){
  return {frames,options,pause(){this.paused=true}};
 }};
 const layers=drift(world);
 assert.equal(layers.length,1);
 const [{frames,options,paused}]=layers;
 assert(paused);
 assert.equal(options.iterations,Infinity);
 assert.equal(options.duration,40000);
 assert.equal(frames[0].rotate,'0deg');
 assert.deepEqual(frames[0],frames.at(-1));
 assert(frames.some(frame=>parseFloat(frame.rotate)<0));
 assert(frames.some(frame=>parseFloat(frame.rotate)>0));
});

test('La densidad adelanta la reducción de detalle sin dejar un pellizco en la escala anterior',()=>{
 const {orbitMoonDetail:detail,orbitPreviewFits:fits}=Function(source+';return {orbitMoonDetail,orbitPreviewFits}')();
 for(const total of [1,8,24,56,1000]){
  assert.equal(detail(.36,total),0);
  assert.equal(detail(1,total),2);
  const levels=Array.from({length:101},(_,i)=>detail(i/100,total));
  assert.deepEqual([...new Set(levels)],[0,1,2]);
  assert.deepEqual(levels,levels.toSorted());
 }
 assert.equal(detail(.5,8),1);
 assert.equal(detail(.5,56),0);
 assert.equal(detail(.73,8),2);
 assert.equal(detail(.73,56),1);
 const preview=(zoom,to)=>fits({zoom,x:0,y:0,overview:true,songCount:160,moonDetail:detail(zoom,160)},to,0,0,390,600);
 for(const boundary of [.58,.76]){
  assert.equal(preview(boundary-.001,boundary+.001),false);
  assert.equal(preview(boundary+.001,boundary-.001),false);
  assert.equal(preview(boundary+.001,boundary+.002),true);
 }
});

test('La vista lejana mantiene centros, inspección, foco, reproducción y siguiente canción',()=>{
 const visible=Function(source+';return orbitMoonVisible')();
 const scene={moonDetail:0};
 assert.equal(visible({local:false,row:{key:'center'}},scene,false),true);
 for(const local of [true,false]){
  const row={key:'song',satellite:!local,best:local},spot={local,row};
  assert.equal(visible(spot,scene,false),false);
  assert.equal(visible(spot,scene,true),true);
  assert.equal(visible(spot,scene,false,'song'),true);
  assert.equal(visible(spot,scene,false,'other','song'),true);
  assert.equal(visible(spot,{...scene,activeElement:{orbitItem:row}},false),true);
  assert.equal(visible(spot,{...scene,target:spot},false),true);
  for(const moonDetail of [1,2])assert.equal(visible(spot,{moonDetail},false),true);
 }
});

test('La vista inicial limita las portadas solo en colecciones grandes y el zoom recupera el detalle',()=>{
 const {orbitCoverLimit:limit,orbitAsDot:dot}=Function(source+';return {orbitCoverLimit,orbitAsDot}')();
 for(const small of [false,true]){
  for(const n of [0,8,24,48])assert.equal(limit(1,n,small),n);
  assert.equal(limit(1,160,small),48);
  assert.equal(limit(1.1,160,small),160);
  assert.equal(limit(.36,160,small),small?24:48);
 }
 const moon={local:true,width:21,row:{key:'song'}};
 assert.ok(dot(moon,1,true,false,'a','b',true));
 assert.ok(!dot(moon,1,true,false,'song','b',true));
 assert.ok(!dot(moon,1,true,false,'a','song',true));
 assert.ok(!dot(moon,1,true,true,'a','b',true));
 assert.ok(!dot({...moon,row:{key:'song',best:true}},1,true,false,'a','b',true));
});

test('Solo recorta la franja cubierta por un panel lateral, en coordenadas del mapa',()=>{
 const edge=Function(source+';return orbitPanelEdge')();
 const panel={left:380,right:820,top:0,bottom:1180};
 assert.equal(edge(panel,410,820,1180),-30);
 assert.equal(edge({...panel,left:400,right:840},610,820,1180),190);
 for(const rect of [null,{...panel,left:0},{...panel,right:818},{...panel,top:40},{...panel,bottom:1150}]){
  assert.equal(edge(rect,410,820,1180),Infinity);
 }
});

test('Descubrir conserva controles destacados y recupera el detalle al acercar',()=>{
 const dot=Function(source+';return orbitAsDot')();
 const moon={local:true,width:10,row:{key:'song'}};
 const render=(spot,zoom=.36,lean=false,inspect=false,current='a',next='b')=>
  dot(spot,zoom,lean,inspect,current,next);
 assert.equal(render(moon),true);
 assert.equal(render(moon,.6),false);
 assert.equal(render(moon,.6,true),true);
 assert.equal(render(moon,.75,true),false);
 assert.equal(render({...moon,width:20}),false);
 assert.equal(render({...moon,local:false}),false);
 assert.equal(render({...moon,local:false,row:{key:'song',satellite:true}}),true);
 assert.equal(render({...moon,row:{key:'song',best:true}}),false);
 assert.equal(render(moon,.36,true,true),false);
 assert.equal(render(moon,.36,true,false,'song'),false);
 assert.equal(render(moon,.36,true,false,'a','song'),false);
 assert.equal(dot(moon,.73,false,false,'a','b',true),true);
 assert.equal(dot(moon,.73,false,true,'a','b',true),false);
 assert.equal(dot({...moon,row:{key:'best',best:true}},.73,false,false,'a','b',true),false);
});

test('Un toque elige el punto más cercano en el plano de la órbita',()=>{
 const hit=Function(source+';return orbitNearestDot')();
 const points=[{x:-5,y:15,row:'a'},{x:0,y:13,row:'b'}];
 assert.equal(hit(points,-1,14),'b');
 assert.equal(hit(points,-4,14),'a');
 assert.equal(hit(points,20,20),null);
});

test('La nube usa la niebla de reserva si la imagen no carga',()=>{
 const dust=Function('document',source+';return orbitDust(false)')({createElement:()=>({})});
 assert.equal(dust.src,'/assets/orbit-dust-640.webp');
 dust.onerror();
 assert.equal(dust.src,'/assets/nebula-mist.webp');
 assert.equal(dust.onerror,null);
});

test('La apertura móvil reutiliza pasos cortos sin cruzar los límites de Descubrir',()=>{
 const fits=Function(source+';return orbitPreviewFits')();
 const scene={opening:true,zoom:.85,x:0,y:0,overview:false};
 const preview=(zoom,x=0,from=.85)=>fits({...scene,zoom:from},zoom,x,0,390,844);
 assert.equal(preview(.86),true);
 assert.equal(preview(.84),true);
 assert.equal(preview(.835),false);
 assert.equal(preview(.84,32),false);
 assert.equal(preview(.8,0,.805),false);
 assert.equal(preview(.91,0,.905),false);
 assert.equal(fits({...scene,opening:false},.86,0,0,390,844),false);
});

test('El zoom en movimiento conserva la ruta y agrupa los centros exteriores hasta recuperar el detalle',()=>{
 const {orbitCoverLimit:limit,orbitAsDot:dot,orbitPreviewFits:fits}=Function(source+';return {orbitCoverLimit,orbitAsDot,orbitPreviewFits}')();
 const center={local:false,row:{key:'outer'},width:20};
 for(const zoom of [.69,.83,1.6]){
  assert.equal(limit(zoom,160,false,true),24);
  assert.ok(limit(zoom,160,false,false)>24);
  assert.equal(dot(center,zoom,true,false,'a','b',false,true),true);
  assert.equal(dot(center,zoom,true,false,'outer','b',false,true),false);
  assert.equal(dot(center,zoom,true,false,'a','outer',false,true),false);
  assert.equal(dot(center,zoom,true,true,'a','b',false,true),false);
  assert.equal(dot(center,zoom,true,false,'a','b',false,false),false);
 }
 const scene={x:0,y:0,opening:true,zooming:true,zoom:.85,songCount:160,moonDetail:0};
 assert.ok(fits(scene,.849,0,0,390,844));
 assert.ok(!fits(scene,.78,0,0,390,844));
});

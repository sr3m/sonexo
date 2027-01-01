import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {localizedModule} from './localized-module.mjs';

const source=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
const scripts=['shared/ui.js','shared/panel.js','features/player/loop-motion.js','features/player/lyric-reader.js'].map(source).join('\n');
const track={t:'A',title:'A <b>',artist:'B & C',a:{}};
const other={t:'X',title:'X',artist:'Y',a:{}};
const row={lyrics:'[1]\n\n<script>2</script>\n3',instrumental:false,source:'https://lrclib.net/api/get/123'};

function setup(getLyrics,language='es',autoplay=false,clock={}){
 const nodes={},noop=()=>{},header={};
 const $=id=>nodes[id]??={hidden:true,dataset:{},focus:noop,addEventListener:noop,setAttribute:noop};
 $('lyricDock').replaceChildren=function(){this.innerHTML=''};
 Object.defineProperty($('lyricDock'),'innerHTML',{
  get(){return this.content},
  set(value){
   this.content=value;
   for(const name of ['lyricLines','lyricStatus','lyricSource','retryLyrics','followLyrics','alignLyrics','cancelLyricSync','lyricHint','restoreLyrics'])delete nodes[name];
  }
 });
 $('panel').replaceChildren=noop;
 const starts=[],restores=[];
 const env={$,getLyrics,autoVideoOn:()=>autoplay,playOnYouTube:v=>starts.push(v),
  ic:name=>'['+name+']',app:{},streaming:null,youtubePlayback:{},document:{querySelector:()=>header},
  cancelClick:noop,closeSearch:noop,syncPlayer:noop,loadArt:noop,resumeLanguage:noop,...clock};
 const api=localizedModule({language},...Object.keys(env),scripts+
  '\nlet currentSample=null;return {loopMotion,open:openLyricReader,playing:v=>currentSample=v,video:(pause,showForLyrics)=>streaming=youtubePlayback={pause,showForLyrics},provider:v=>streaming=v,rate:v=>streaming.playbackRate=v,showPanel}')(...Object.values(env));
 return {...api,$,starts,restores,video:pause=>api.video(pause,on=>restores.push(on))};
}

const timed={...row,cues:[
 {time:2,text:'<b>1</b>'},{time:4,text:''},
 {time:5,text:'Dos tres',words:[{time:5,text:'Dos '},{time:5.25,text:'tres'}]},
 {time:7,text:'Cuatro'}
]};
async function karaoke({preview=false,another=false,cues=timed.cues,source=row.source,videoId='',duration=10,storage=new Map()}={}){
 let now=0,running=false,timer,observer,frame,change;
 const scroll=[],motion={backgrounded:false},reduced={matches:false,
  addEventListener(type,fn){change=fn},removeEventListener(type,fn){if(change===fn)change=null}};
 const createElement=()=>{
  const classList=new Set();
  classList.remove=classList.delete;
  return {children:[],classList,offsetHeight:24,
   style:{setProperty(name,value){this[name]=value}},
   get firstElementChild(){return this.children[0]},
   append(el){this.children.push(el);this.textContent=(this.textContent||'')+el.textContent},
   setAttribute(name,value){this[name]=value},removeAttribute(name){delete this[name]}};
 };
 const reader={clientHeight:60,scrollHeight:300,focus(){},scrollTo:options=>scroll.push(options),
  addEventListener(type,fn){this[type]=fn}};
 const env={document:{createElement},motion,loopOn:false,graph:null,reduced,
  read:(key,def)=>storage.get(key)??def,save:(key,value)=>storage.set(key,value),
  performance:{now:()=>now},isRunning:()=>running,
  requestAnimationFrame(fn){frame=fn;return 1},cancelAnimationFrame(){frame=null},
  setTimeout(fn,delay){return timer={fn,delay}},clearTimeout(id){if(id===timer)timer=null},
  ResizeObserver:class {constructor(fn){observer=fn}observe(){}disconnect(){observer=null}}
 };
 const api=setup(async()=>({...timed,cues,source}),'es',false,env),{$,loopMotion:clock}=api;
 const song={...track,id:'owned'};
 api.playing(another?{...other,id:'different'}:song);
 const player=preview?null:api.video();
 if(player)player.videoId=videoId;
 const seek=seconds=>clock.seek(seconds/duration,duration);
 seek(5);
 const pending=api.open({...song});
 const lines=Object.assign($('lyricLines'),createElement(),{
  parentElement:reader,replaceChildren(...rows){this.children=rows;rows.forEach((r,i)=>r.offsetTop=i*48)}
 });
 await pending;
 return {...api,lines,reader,seek,scroll,player,
  active:()=>lines.children.find(r=>r['aria-current']==='true'),
  running(on){running=on;clock.sync()},
  hidden(on){motion.backgrounded=on;clock.visibility(on)},
  saving(on){motion.saving=on},
  reduce(on){reduced.matches=on;change?.()},
  advance(ms){now+=ms;const fn=frame;frame=null;fn?.()},
  get frame(){return frame},get change(){return change},
  tick(){const {fn,delay}=timer;now+=delay;fn()},
  get timer(){return timer},get resize(){return observer}
 };
}

test('La introducción del videoclip de Mannequin se descuenta antes y después de adelantar, sin mover el reproductor',async()=>{
 const cues=[4.72,13.73,20.58,32.83,36.27,38.27,48.14,51].map((time,i)=>({time,text:'Verso de prueba '+i}));
 const options={videoId:'WUaLOuqZXMY',duration:241,cues};
 const k=await karaoke(options);
 for(const time of [8,15,20,20.219]){
  k.seek(time);
  assert(!k.active());
 }
 k.running(true);
 k.seek(20.12);
 assert(Math.abs(k.timer.delay-100)<.01);
 k.tick();
 assert.equal(k.active(),k.lines.children[0]);
 k.advance(500);
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'23.53%');
 k.seek(50);
 assert.equal(k.active(),k.lines.children[3]);
 k.running(false);
 k.seek(52);
 assert.equal(k.active(),k.lines.children[4]);
 assert.equal(k.loopMotion.elapsed(0),52);
 k.seek(8);assert(!k.active());
 k.player.videoId='abcdefghijk';
 k.seek(8);assert.equal(k.active(),k.lines.children[0]);
 k.player.videoId=options.videoId;
 k.seek(8);assert(!k.active());
 const aligned=await karaoke({...options,cues:[{time:20.22,text:'Inicio ajustado'}]});
 aligned.seek(20.22);assert(aligned.active());
});

test('Sincronizar un verso con una primera palabra tardía conserva velocidad, pausas y el reloj del video',async()=>{
 const cues=[{time:1,text:'Luz azul',words:[{time:1.25,text:'Luz '},{time:2,text:'azul'}]},{time:3,text:''},{time:7,text:'Fin'}];
 const k=await karaoke({videoId:'abcdefghijk',cues});
 const [first,pause]=k.lines.children;
 const align=k.$('alignLyrics');
 assert(align.hidden);
 assert.equal(first.role,'button');assert(!pause.onclick);
 first.onclick();
 assert(!align.hidden);
 assert.equal(first['aria-pressed'],'true');
 assert(!k.active());
 const scrolls=k.scroll.length;
 k.seek(6);assert.equal(k.scroll.length,scrolls);
 align.onclick();
 assert(align.hidden);
 assert.equal(first['aria-pressed'],'false');
 assert.equal(k.loopMotion.elapsed(0),6);
 assert.equal(k.active(),first);
 assert.equal(first.children[0].style['--lyric-fill'],'0.00%');
 k.rate(1.5);k.running(true);k.seek(6);
 assert.equal(k.timer.delay,500);
 k.advance(250);assert.equal(first.children[0].style['--lyric-fill'],'50.00%');
 k.seek(6.75);assert(first.children[1].classList.has('sung'));
 k.seek(7.75);assert(!k.active());
 k.hidden(true);k.seek(6.1);k.hidden(false);assert.equal(k.active(),first);
 k.running(false);k.seek(5.99);assert(!k.active());
 first.onclick();k.loopMotion.resetTrack();
 assert(align.hidden&&k.$('lyricHint').hidden);
});

test('El ajuste manual se guarda por video y fuente, admite adelantar y se puede borrar',async()=>{
 const options={videoId:'abcdefghijk',storage:new Map()};
 const k=await karaoke(options);
 k.lines.children[3].onkeydown({key:'Enter',preventDefault(){}});
 assert.equal(k.active().textContent,'Dos tres');
 assert.equal(options.storage.size,0);
 k.$('alignLyrics').onclick();
 assert.equal(k.active().textContent,'Cuatro');
 assert.deepEqual(options.storage.get('lyricOffsets'),[[options.videoId+'|'+row.source,-2]]);
 const another=await karaoke({...options,source:'https://lrclib.net/api/get/456'});
 assert.equal(another.active().textContent,'Dos tres');
 const reopened=await karaoke(options);
 assert.equal(reopened.active().textContent,'Cuatro');
 reopened.player.videoId='otherId1234';
 reopened.seek(5);assert.equal(reopened.active().textContent,'Dos tres');
 reopened.player.videoId=options.videoId;
 reopened.seek(5);assert.equal(reopened.active().textContent,'Cuatro');
 assert(!reopened.$('restoreLyrics').hidden);
 reopened.$('restoreLyrics').onclick();
 assert.equal(reopened.active().textContent,'Dos tres');
 assert.deepEqual(options.storage.get('lyricOffsets'),[]);
});

test('Cambiar, cancelar o abandonar un verso sin confirmar mantiene el ajuste anterior',async()=>{
 const storage=new Map(),k=await karaoke({videoId:'abcdefghijk',storage});
 const [first,,now,last]=k.lines.children;
 first.onclick();last.onclick();
 assert.equal(first['aria-pressed'],'false');
 assert.equal(last['aria-pressed'],'true');
 k.$('cancelLyricSync').onclick();
 assert.equal(k.active(),now);
 assert(k.$('alignLyrics').hidden);
 first.onclick();
 k.$('lyricDock').onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});
 assert(k.$('alignLyrics').hidden);
 first.onclick();
 k.player.videoId='otherId1234';
 k.seek(5);k.$('alignLyrics').onclick();
 assert.equal(k.active(),now);
 assert.equal(storage.size,0);
});

test('El verso sincronizado sigue el reloj desde la confirmación y se conserva al reabrir la misma grabación',async()=>{
 const options={videoId:'abcdefghijk',storage:new Map()};
 const k=await karaoke(options);
 k.running(true);k.lines.children[0].onclick();
 k.seek(7.5);
 assert.equal(k.active().textContent,'Cuatro');
 k.$('alignLyrics').onclick();
 assert.equal(k.active(),k.lines.children[0]);
 k.seek(9.5);assert(!k.active());
 k.$('closeLyrics').onclick();
 const reopened=await karaoke(options);
 reopened.seek(7.5);assert.equal(reopened.active(),reopened.lines.children[0]);
 reopened.provider({lyricId:'apple:123'});reopened.seek(7.5);
 assert.equal(reopened.active().textContent,'Cuatro');
 reopened.lines.children[2].onclick();reopened.$('alignLyrics').onclick();
 assert.equal(reopened.active().textContent,'Dos tres');
 const again=await karaoke(options);
 again.seek(7.5);assert.equal(again.active(),again.lines.children[0]);
 again.provider({lyricId:'apple:123'});again.seek(7.5);
 assert.equal(again.active().textContent,'Dos tres');
});

test('El reloj del reproductor resalta línea y palabra, se congela en pausa y permite rebobinar',async()=>{
 const k=await karaoke(),[first,,line,last]=k.lines.children;
 assert.equal(k.active(),line);
 assert(line.children[0].classList.has('sung'));
 k.running(true);
 assert.equal(k.timer.delay,250);
 k.tick();
 assert(line.children[1].classList.has('sung'));
 assert(!line.children[0].classList.has('sung'));
 k.running(false);assert(!k.timer);
 k.seek(7);assert.equal(k.active(),last);
 k.seek(4.5);assert(!k.active());
 k.loopMotion.seek(2/49,49);assert.equal(k.active(),first);
 assert.equal(first.textContent,'<b>1</b>');assert.equal(first.innerHTML,undefined);
 k.seek(0);assert(!k.active());
 k.running(true);
 k.hidden(true);assert(!k.timer);
 k.seek(7);assert(!k.active());
 k.hidden(false);assert.equal(k.active(),last);
 k.seek(5);assert(k.timer);
 k.$('closeLyrics').onclick();
 assert(!k.timer&&!k.frame&&!k.change&&!k.resize&&!k.loopMotion.onTime);
});

test('El brillo respeta cada palabra y se congela en pausa',async()=>{
 const k=await karaoke(),[first,,line]=k.lines.children;
 const fill=span=>span.style['--lyric-fill'];
 assert.equal(fill(line.firstElementChild),'0.00%');
 k.running(true);k.advance(0);k.advance(125);
 assert.equal(fill(line.firstElementChild),'50.00%');
 k.running(false);assert(!k.frame);
 k.advance(500);
 assert.equal(fill(line.firstElementChild),'50.00%');
 k.seek(5.49);assert.equal(fill(line.children[1]),'50.00%');
 k.seek(6.125);assert.equal(fill(line.children[1]),'100.00%');
 k.seek(2.75);assert.equal(fill(first.firstElementChild),'50.00%');
 k.running(true);k.advance(750);
 assert.equal(fill(first.firstElementChild),'100.00%');
 assert(!k.frame);
 k.seek(2.1);assert(k.frame);
 k.hidden(true);assert(!k.frame);
 k.hidden(false);assert(k.frame);
 k.loopMotion.resetTrack();assert(!k.frame);
});

test('Una línea sin tiempos por palabra se ilumina progresivamente, se pausa y retrocede con el reloj',async()=>{
 const k=await karaoke({cues:[
  {time:5,text:'La ventana se ilumina al caer la tarde'},{time:9,text:'Otra frase'}
 ]});
 const fill=()=>k.active().firstElementChild.style['--lyric-fill'];
 assert.equal(fill(),'0.00%');
 k.running(true);k.advance(450);
 assert.equal(fill(),'12.50%');
 k.running(false);k.advance(600);
 assert.equal(fill(),'12.50%');assert(!k.frame);
 k.seek(6.8);assert.equal(fill(),'50.00%');
 k.seek(7.7);assert.equal(fill(),'75.00%');
 k.seek(8.6);assert.equal(fill(),'100.00%');
 k.seek(5.9);assert.equal(fill(),'25.00%');
 k.seek(9);assert.equal(fill(),'0.00%');assert.equal(k.active().textContent,'Otra frase');
});

test('El barrido termina a tiempo aunque la siguiente línea llegue en medio segundo',async()=>{
 const k=await karaoke({cues:[{time:5,text:'Ya'},{time:5.5,text:'Otra frase'}]});
 const span=k.active().firstElementChild;
 k.seek(5.225);assert.equal(span.style['--lyric-fill'],'50.00%');
 k.seek(5.45);assert.equal(span.style['--lyric-fill'],'100.00%');
 k.seek(5.5);assert.equal(k.active().textContent,'Otra frase');
});

test('El barrido tiene un límite si sigue un silencio largo o termina la pista',async()=>{
 const k=await karaoke({cues:[{time:5,text:'Inicio'},{time:125,text:'Final'}]});
 k.loopMotion.seek(5/240,240);k.running(true);k.advance(750);
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'50.00%');
 assert.equal(k.timer.delay,120000);
 k.loopMotion.seek(6.5/240,240);
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'100.00%');
 assert(!k.frame);
 assert.equal(k.timer.delay,118500);
 k.loopMotion.seek(125/240,240);k.advance(500);
 assert.equal(k.active().textContent,'Final');
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'33.33%');
 k.loopMotion.seek(126.5/240,240);
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'100.00%');
 assert(!k.frame&&!k.timer);
});

test('La duración estimada se ajusta al largo del texto y nunca excede seis segundos',async()=>{
 const k=await karaoke({cues:[
  {time:5,text:'Una tarde de sol'},
  {time:15,text:'Una ventana se ilumina en el último piso del edificio'}
 ]});
 const fillAt=seconds=>{
  k.loopMotion.seek(seconds/60,60);
  return k.active().firstElementChild.style['--lyric-fill'];
 };
 assert.equal(fillAt(6),'50.00%');
 assert.equal(fillAt(7),'100.00%');
 assert.equal(fillAt(18),'50.00%');
 assert.equal(fillAt(21),'100.00%');
});

test('Una palabra con inicio tardío y fin explícito solo se resalta durante su intervalo',async()=>{
 const k=await karaoke({cues:[
  {time:5,text:'Luz',words:[{time:5.25,text:'Luz'}]}, {time:7.25,text:''}
 ]});
 k.running(true);
 assert(!k.active());assert.equal(k.timer.delay,250);
 k.tick();
 const word=k.active().firstElementChild;
 assert.equal(word.style['--lyric-fill'],'0.00%');
 k.seek(5.25);
 k.advance(750);k.advance(50);
 assert.equal(word.style['--lyric-fill'],'37.50%');
 assert(!k.frame);
 k.seek(6.25);assert.equal(word.style['--lyric-fill'],'50.00%');
 k.seek(7.25);assert(!k.active());
 k.seek(5.1);assert(!k.active());
});

test('El reloj y los avisos de palabra se ajustan a la velocidad del reproductor',async()=>{
 const k=await karaoke();
 k.rate(2);k.seek(5);k.running(true);
 assert.equal(k.timer.delay,125);
 k.advance(62.5);
 assert.equal(k.active().firstElementChild.style['--lyric-fill'],'50.00%');
 k.rate(.5);k.seek(5);
 assert.equal(k.timer.delay,500);
 k.tick();assert(k.active().children[1].classList.has('sung'));
 k.rate(NaN);k.seek(5);assert.equal(k.timer.delay,250);
 k.rate(2);k.seek(5);k.loopMotion.resetTrack();
 assert.equal(k.loopMotion.rate,1);
});

test('Con movimiento reducido se siguen las palabras sin animar el brillo',async()=>{
 const k=await karaoke(),line=k.active();
 k.running(true);assert(k.frame);
 k.reduce(true);assert(!k.frame);
 k.tick();
 assert(line.children[1].classList.has('sung'));
 assert(!k.frame);
 assert.equal(line.children[1].style['--lyric-fill'],undefined);
 k.reduce(false);assert(k.frame);
 assert.equal(line.children[1].style['--lyric-fill'],'0.00%');
 k.$('closeLyrics').onclick();
 assert(!k.frame&&!k.change);
});

test('En ahorro de energía el intervalo de dibujo es independiente de la velocidad de reproducción',async()=>{
 for(const rate of [.5,2]){
  const k=await karaoke();
  k.saving(true);k.rate(rate);k.seek(5);k.running(true);
  const fill=()=>k.active().firstElementChild.style['--lyric-fill'];
  k.advance(16);assert.equal(fill(),'0.00%');
  k.advance(17);assert.equal(fill(),rate===2?'26.40%':'6.60%');
 }
});

test('Un verso más alto que el lector sigue los saltos de renglón sin medir en cada fotograma',async()=>{
 const k=await karaoke({cues:[{time:5,text:'Una prueba con varios renglones en la pantalla del teléfono'}]});
 const row=k.active();
 let measures=0;
 row.offsetHeight=120;
 row.getBoundingClientRect=()=>({top:40,height:120});
 row.firstElementChild.getClientRects=()=>{
  measures++;
  return [200,200,100,100].map((width,index)=>({top:40+index*30,height:30,width}));
 };
 k.resize();assert.equal(k.scroll.at(-1).top,0);
 k.running(true);k.advance(350);k.advance(350);
 assert.equal(measures,1);
 k.seek(6.8);assert.equal(k.scroll.at(-1).top,15);
 k.seek(9);assert.equal(k.scroll.at(-1).top,60);
 k.seek(5.5);assert.equal(k.scroll.at(-1).top,0);
 assert.equal(measures,1);
 k.reader.touchmove();
 const count=k.scroll.length;
 k.seek(9);k.resize();assert.equal(k.scroll.length,count);
 k.$('followLyrics').onclick();assert.equal(k.scroll.at(-1).top,60);
 assert.equal(measures,2);
 k.$('closeLyrics').onclick();
 assert(!k.frame&&!k.resize);
});

test('Al volver de una hoja de iOS, se recentra el mismo verso tras un giro salvo en lectura manual',async()=>{
 const k=await karaoke();
 k.hidden(true);
 k.reader.clientHeight=48;k.resize();
 const count=k.scroll.length;
 k.hidden(false);
 assert.equal(k.scroll.length,count+1);
 assert.deepEqual(k.scroll.at(-1),{top:84,behavior:'instant'});
 k.reader.touchmove();k.hidden(true);k.resize();k.hidden(false);
 assert.equal(k.scroll.length,count+1);
});

test('Se puede leer otra estrofa y volver al verso actual sin interrumpir el resaltado',async()=>{
 const k=await karaoke(),follow=k.$('followLyrics');
 k.reader.wheel();
 assert.equal(follow.hidden,false);
 const before=k.scroll.length;
 k.seek(7);k.resize();
 assert.equal(k.active().textContent,'Cuatro');assert.equal(k.scroll.length,before);
 follow.onclick();assert(follow.hidden);
 assert.deepEqual(k.scroll.at(-1),{top:126,behavior:'smooth'});
 k.loopMotion.resetTrack();
 assert(!k.lines.classList.has('synced'));
 assert.equal(k.lines.textContent,row.lyrics);
});

test('Sin posición absoluta o al consultar otra pista, la letra se mantiene en texto plano',async()=>{
 for(const options of [{preview:true},{another:true}]){
  const k=await karaoke(options);
  k.seek(7);
  assert.equal(k.lines.textContent,row.lyrics);
  assert.equal(k.lines.children.length,0);
  assert(!k.timer&&!k.scroll.length);
 }
});

test('Letra no inicia YouTube en reposo y conserva una canción distinta',async()=>{
 for(const enabled of [true,false]){
  const {open,video,playing,starts,restores}=setup(async()=>row,'es',enabled);
  const song={...track,id:'same'};
  const loading=open(song);
  assert.deepEqual(starts,[]);
  await loading;
  playing(song);video(()=>assert.fail('No interrumpir el video'));
  await open({...other,id:'different'});assert.deepEqual(restores,[]);
  await open({...song});assert.deepEqual(restores,[enabled]);
  assert.equal(starts.length,0);
 }
});

test('El lector muestra las estrofas sin repetir la ficha ni los controles del reproductor',async()=>{
 const {$,open}=setup(async()=>row);
 const load=open(track);
 assert.match($('lyricDock').innerHTML,/Buscando la letra/);
 assert.match($('lyricDock').innerHTML,/<b>Letra<\/b>/);
 assert.doesNotMatch($('lyricDock').innerHTML,/lyricSong|data-sample|class="sample"|<img|A &lt;b&gt;|B &amp; C/);
 await load;
 assert.equal($('lyricLines').textContent,row.lyrics);
 assert.equal($('lyricLines').innerHTML,undefined);
 assert.equal($('lyricLines').hidden,false);
 assert.match($('lyricSource').innerHTML,/href="https:\/\/lrclib.net\/api\/get\/123"/);
 $('closeLyrics').onclick();
 assert.equal($('backdrop').hidden,true);
 assert.equal($('lyricDock').innerHTML,'');
});

test('El botón del reproductor abre su pista aunque el mapa muestre otra',async()=>{
 const requests=[];
 const {$,open,playing}=setup(async song=>{requests.push(song);return null},'en');
 await open(track);
 playing(other);
 await $('playerLyrics').onclick();
 assert.deepEqual(requests,[track,other]);
 assert.match($('lyricDock').innerHTML,/<b>Lyrics<\/b>/);
 assert.match($('lyricStatus').textContent,/No lyrics found/);
 assert.equal($('lyricLines').hidden,true);
});

test('La posición se restablece al cerrar con la X o el botón de letra y se conserva al cambiar de pista',async()=>{
 let resets=0;
 const floatingVideo={bindLyrics(){},closeLyrics(){resets++}};
 const {$,open,playing}=setup(async()=>row,'es',false,{floatingVideo});
 await open(track);
 playing(other);
 await open(other,true);
 assert.equal(resets,0);
 await $('playerLyrics').onclick();
 assert.equal(resets,1);
 await $('playerLyrics').onclick();
 $('closeLyrics').onclick();
 assert.equal(resets,2);
});

test('La pista instrumental tiene su propio mensaje y se rechaza una fuente ajena',async()=>{
 const {$,open}=setup(async()=>({...row,instrumental:true,source:'https://example.org/'}));
 await open(track);
 assert.match($('lyricStatus').textContent,/instrumental/);
 assert.equal($('lyricSource').innerHTML,undefined);
 assert.equal($('lyricLines').hidden,true);
});

test('Un error de cuota permite volver a consultar la misma pista',async()=>{
 let requests=0;
 const {$,open}=setup(async v=>{
  assert.equal(v,track);
  if(!requests++)throw {status:429};
  return row;
 },'en');
 await open(track);
 assert.match($('lyricStatus').innerHTML,/Too many requests.*Retry/);
 await $('retryLyrics').onclick();
 assert.equal($('lyricLines').textContent,row.lyrics);
});

test('Cambiar o cerrar la ficha descarta respuestas y errores tardíos',async()=>{
 let resolve,reject,expired;
 const {$,open}=setup((v,stale)=>{
  if(v===other)return null;
  expired=stale;
  return new Promise((ok,fail)=>{resolve=ok;reject=fail});
 });
 const first=open(track);
 await open(other);
 assert.ok(expired());
 resolve(row);
 await first;
 assert.match($('lyricStatus').textContent,/No encontramos/);
 assert.equal($('lyricSource').innerHTML,undefined);
 const second=open(track),status=$('lyricStatus');
 $('closeLyrics').onclick();
 assert.ok(expired());
 reject(new Error());
 await second;
 assert.equal(status.innerHTML,undefined);
 assert.equal($('backdrop').hidden,true);
});

test('El botón de la portada se limita a la canción central y conserva el nombre accesible',()=>{
 const locale={language:'es'};
 const env={graph:{records:[{depth:0}]},cur:track,mode:'style',ic:key=>'['+key+']',
  fav:()=>'',picture:()=>'',chartBadge:()=>'',sampleButton:()=>''};
 const box=localizedModule(locale,...Object.keys(env),source('shared/ui.js')+'\n'+source('features/map/render.js')+'\nreturn box')(...Object.values(env));
 const render=(v,j=-1)=>box(v,j,200,200,120,90);
 assert.match(render(track),/id="showLyrics"[^>]*aria-label="Letra"/);
 locale.language='en';
 assert.match(render(track),/id="showLyrics"[^>]*aria-label="Lyrics"/);
 assert.doesNotMatch(render({...track,t:null}),/id="showLyrics"/);
 assert.doesNotMatch(render(track,0),/id="showLyrics"/);
 assert.match(source('index.html'),/id="playerLyrics"[^>]+data-ic="lyrics"/);
});

test('La letra deja sonar YouTube, incluso durante la carga. Los demás paneles tampoco interrumpen el visor',async()=>{
 let count=0,finish;
 const {open,video,$,showPanel}=setup(()=>new Promise(done=>finish=done));
 video(()=>count++);
 const pending=open(track);
 assert.equal($('backdrop').hidden,true);assert.equal($('lyricDock').hidden,false);
 assert.equal(count,0);
 showPanel('Más opciones','more','');
 const lines=$('lyricLines');
 finish(row);await pending;
 assert.equal(lines.textContent,row.lyrics);
 showPanel('Ajustes','settings','');
 assert.equal($('lyricDock').hidden,false);
 assert.equal($('lyricLines'),lines);
 $('closeLyrics').onclick();
 assert.equal(count,0);
 assert.equal($('lyricDock').hidden,true);
 assert.equal($('backdrop').hidden,false);
});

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
 const nodes={},play={},noop=()=>{},header={};
 const $=id=>nodes[id]??={hidden:true,dataset:{},focus:noop,addEventListener:noop,setAttribute:noop};
 Object.assign($('lyricDock'),{
  querySelector:()=>play,
  replaceChildren(){this.innerHTML=''}
 });
 Object.defineProperty($('lyricDock'),'innerHTML',{
  get(){return this.content},
  set(value){
   this.content=value;
   for(const name of ['lyricLines','lyricStatus','lyricSource','retryLyrics','followLyrics'])delete nodes[name];
  }
 });
 $('panel').replaceChildren=noop;
 const starts=[],restores=[];
 const env={$,getLyrics,autoVideoOn:()=>autoplay,playOnYouTube:v=>starts.push(v),picture:()=>'',sampleButton:()=>'<button class="sample"></button>',
  ic:name=>'['+name+']',app:{},streaming:null,youtubePlayback:{},document:{querySelector:()=>header},
  cancelClick:noop,closeSearch:noop,syncPlayer:noop,loadArt:noop,resumeLanguage:noop,...clock};
 const api=localizedModule({language},...Object.keys(env),scripts+
  '\nlet currentSample=null;return {loopMotion,open:openLyricReader,playing:v=>currentSample=v,video:(pause,showForLyrics)=>streaming=youtubePlayback={pause,showForLyrics},showPanel}')(...Object.values(env));
 return {...api,$,play,starts,restores,video:pause=>api.video(pause,on=>restores.push(on))};
}

const timed={...row,cues:[
 {time:2,text:'<b>1</b>'},{time:4,text:''},
 {time:5,text:'Dos tres',words:[{time:5,text:'Dos '},{time:5.25,text:'tres'}]},
 {time:7,text:'Cuatro'}
]};
async function karaoke({preview=false,another=false}={}){
 let now=0,running=false,timer,observer;
 const scroll=[],motion={backgrounded:false};
 const createElement=()=>{
  const classList=new Set();
  classList.remove=classList.delete;
  return {children:[],classList,offsetHeight:24,
   append(el){this.children.push(el)},
   setAttribute(name,value){this[name]=value},removeAttribute(name){delete this[name]}};
 };
 const reader={clientHeight:60,scrollHeight:300,focus(){},scrollTo:options=>scroll.push(options),
  addEventListener(type,fn){this[type]=fn}};
 const env={document:{createElement},motion,loopOn:false,graph:null,reduced:{matches:false},
  performance:{now:()=>now},isRunning:()=>running,
  setTimeout(fn,delay){return timer={fn,delay}},clearTimeout(id){if(id===timer)timer=null},
  ResizeObserver:class {constructor(fn){observer=fn}observe(){}disconnect(){observer=null}}
 };
 const api=setup(async()=>timed,'es',false,env),{$,loopMotion:clock}=api;
 const song={...track,id:'owned'};
 api.playing(another?{...other,id:'different'}:song);
 if(!preview)api.video();
 const seek=seconds=>clock.seek(seconds/10,10);
 seek(5);
 const pending=api.open({...song});
 const lines=Object.assign($('lyricLines'),createElement(),{
  parentElement:reader,replaceChildren(...rows){this.children=rows;rows.forEach((r,i)=>r.offsetTop=i*48)}
 });
 await pending;
 return {...api,lines,reader,seek,scroll,
  active:()=>lines.children.find(r=>r['aria-current']==='true'),
  running(on){running=on;clock.sync()},
  hidden(on){motion.backgrounded=on;clock.visibility(on)},
  tick(){const {fn,delay}=timer;now+=delay;fn()},
  get timer(){return timer},get resize(){return observer}
 };
}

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
 assert(!k.timer&&!k.resize&&!k.loopMotion.onTime);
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

test('El lector conserva las estrofas como texto plano y escapa los metadatos',async()=>{
 const {$,open,play}=setup(async()=>row);
 const load=open(track);
 assert.match($('lyricDock').innerHTML,/Buscando la letra/);
 assert.match($('lyricDock').innerHTML,/A &lt;b&gt;/);
 assert.match($('lyricDock').innerHTML,/B &amp; C/);
 assert.equal(play.sampleItem,track);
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
 const {$,open,playing,play}=setup(async()=>null,'en');
 await open(track);
 playing(other);
 await $('playerLyrics').onclick();
 assert.equal(play.sampleItem,other);
 assert.match($('lyricDock').innerHTML,/Lyrics/);
 assert.match($('lyricStatus').textContent,/No lyrics found/);
 assert.equal($('lyricLines').hidden,true);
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
 finish(row);await pending;
 $('closeLyrics').onclick();
 assert.equal(count,0);
 assert.equal($('lyricDock').hidden,true);
 showPanel('Ajustes','settings','');
 assert.equal(count,0);
});

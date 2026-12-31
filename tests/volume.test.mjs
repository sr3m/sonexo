import {strict as assert} from 'node:assert';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {setImmediate as tick} from 'node:timers/promises';
import {localizedModule} from './localized-module.mjs';
const source=name=>readFileSync(new URL('../src/features/player/'+name+'.js',import.meta.url),'utf8');
const db=value=>20*Math.log10(value);
const near=(a,b,epsilon=.0001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
function meter(target=-14){
 let Processor;
 class Base {port={postMessage:message=>{this.message=message}}}
 Function('AudioWorkletProcessor','registerProcessor',source('loudness-processor'))(Base,(name,cls)=>{
  assert.equal(name,'sonexo-preview');Processor=cls;
 });
 return new Processor({processorOptions:{target}});
}
function play(processor,amplitude,seconds=5,frequency=1000){
 const input=new Float32Array(128),out=[new Float32Array(128),new Float32Array(128)];
 let power=0,peak=0,frames=0;
 for(let b=0;b<seconds*375;b++){
  for(let i=0;i<128;i++)input[i]=amplitude*Math.sin(2*Math.PI*frequency*(128*b+i)/48000+Math.PI/4);
  processor.process([[input,input]],[out]);
  for(let i=0;i<128;i++){
   peak=Math.max(peak,Math.abs(out[0][i]));
   if(b>=(seconds-1)*375){power+=out[0][i]**2;frames++}
  }
 }
 return {peak,level:db(Math.sqrt(2*power/frames))};
}

test('Stereo at 1 kHz measures its reference level and settles at all three targets',()=>{
 for(const target of [-18,-14,-11]){
  const proc=meter(target);
  const {level}=play(proc,.5);
  near(proc.message.lufs,-6.02,.08);
  near(level,target,.09);
  near(proc.message.peak,-6.02,.15);
 }
});
test('The meter gates silence, limits quiet intros and preserves stereo dynamics on bypass',()=>{
 const proc=meter();
 assert.equal(play(proc,0,1).peak,0);
 assert.equal(proc.message,undefined);
 const quiet=play(proc,.01,1);
 assert(quiet.peak<=.01001);
 const final=play(proc,.01,5);
 near(final.level,-34,.15);
 proc.port.onmessage({data:{target:null}});
 near(play(proc,.25,6).level,db(.25),.04);
});
test('A later transient reduces gain before the delayed output and intersample peaks are counted',()=>{
 const proc=meter();
 play(proc,.03,5);
 const loud=play(proc,1,1,12000);
 assert(proc.peak>.96);
 assert(loud.peak<=10**(-1/20)+.0001);
 assert(Number.isFinite(loud.level));
});
function setup(store=new Map(),previewMeter){
 const nodes={},$=id=>nodes[id]??={};
 const jobs=new Set();
 const env={
  read:(name,def)=>store.get(name)??def,save:(key,value)=>store.set(key,value),
  $,previewMeter,names:{youtube:'YouTube',apple:'Apple Music',spotify:'Spotify'},
  setTimeout:fn=>{jobs.add(fn);return fn},clearTimeout:fn=>jobs.delete(fn)
 };
 const api=localizedModule({language:'en'},...Object.keys(env),source('volume')+';return uniformVolume')(...Object.values(env));
 api.bind();
 async function settle(){
  await tick();
  while(jobs.size){
   const batch=[...jobs];jobs.clear();
   for(const job of batch)await job();
   await tick();
  }
 }
 return {api,$,store,settle,mode:value=>$('volumeMode').onchange({target:{value}})};
}
function player(value=1){
 return {value,calls:[],getVolume(){return this.value},setVolume(n){this.calls.push(n);this.value=n;return true}};
}
test('Repeated player reuse, settings and OFF never compound the gain or move the master',async()=>{
 const {api,settle,mode}=setup(),p=player(.7);
 for(let i=0;i<8;i++){
  api.ready(p,'youtube',i);
  await settle();
  near(api.display(p,p.value),.7);
  near(p.value,.7);
  assert.deepEqual(p.calls,[]);
  api.end();
 }
 api.ready(p,'youtube','x');await settle();
 mode('quiet');await settle();near(db(p.value/.7),-4);
 assert(p.calls.length>=4&&p.calls.every((v,i)=>v<(i?p.calls[i-1]:.7)));
 mode('loud');await settle();near(db(p.value/.7),3);
 mode('normal');await settle();
 await api.adjust(p,.5);await settle();near(p.value,.5);
 mode('off');await settle();near(p.value,.5);
 const other=player(.85);api.ready(other,'apple',1);await settle();
 assert.deepEqual(other.calls,[]);
});
test('Volume-only players show no measured loudness and stop at the combined boost limit',async()=>{
 const {api,$,settle,mode}=setup(),p=player(.4);
 api.ready(p,'youtube','video');await settle();
 assert.match($('volumeState').textContent,/YouTube.*measurement unavailable/);
 assert.doesNotMatch($('volumeState').textContent,/LUFS/);
 mode('loud');await settle();
 for(let i=0;i<3;i++){
  assert(!$('volumeUp').disabled);
  $('volumeUp').onclick();
 }
 await settle();
 near(db(p.value/.4),6);
 assert.equal($('volumeUp').disabled,true);
 mode('normal');await settle();
 near(db(p.value/.4),3);
 assert.equal($('volumeUp').disabled,false);
});
test('A preview displays the current average but only reuses stable measurements from the same recording',async()=>{
 class Node{
  connect(node){return node}
  disconnect(){}
 }
 let node;
 class Worklet extends Node{
  port={close(){}};
  constructor(context,name,{processorOptions}){
   super();node=this;this.estimate=processorOptions.estimate;
  }
  report(lufs,stable){this.port.onmessage({data:{lufs,stable}})}
 }
 class Context{
  state='running';sampleRate=48000;
  audioWorklet={addModule:async()=>{}};
  createGain(){return Object.assign(new Node(),{gain:{}})}
  createMediaElementSource(){return new Node()}
 }
 class Audio{volume=.7;removeAttribute(){}}
 const bridge={};
 const {api,$}=setup(new Map(),bridge);
 const meter=Function('navigator','AudioContext','AudioWorkletNode','Audio','loudnessUrl','uniformVolume','setTimeout',
  source('preview-meter')+';return previewMeter')({},Context,Worklet,Audio,'local',api,()=>0);
 Object.assign(bridge,meter);
 let el=new Audio();
 async function start(id){
  const key=meter.prepare(el,{id});
  api.preview(el,key,player(.7));el.onloadeddata();await tick();
  return node;
 }
 const first=await start('one');
 first.report(-11.21,false);
 assert.equal($('volumeState').textContent,'Average -11.2 LUFS · Target -14 LUFS');
 el=meter.release(el);
 const replay=await start('one');
 assert.equal(replay.estimate,undefined);
 replay.report(-16.4,true);
 first.report(-35,true);
 assert.equal($('volumeState').textContent,'Average -16.4 LUFS · Target -14 LUFS');
 el=meter.release(el);
 assert.equal((await start('one')).estimate,-16.4);
 el=meter.release(el);
 assert.equal((await start('two')).estimate,undefined);
 meter.release(el);
});
test('Explicit trims learn a robust per-service median. Master, mute and automatic changes do not train it',async()=>{
 const {api,$,settle,store}=setup(),p=player(.8);
 for(const [id,steps] of [['A',-2],['B',-3],['C',6]]){
  api.ready(p,'youtube',id);await settle();
  for(let i=0;i<Math.abs(steps);i++)$(steps>0?'volumeUp':'volumeDown').onclick();
  await settle();
 }
 assert.equal(api.settings('youtube|new').trim,-2);
 assert.equal(api.settings('apple|new').trim,0);
 assert.equal(api.settings('youtube|B').trim,-3);
 await api.adjust(p,0);await settle();assert.equal(p.value,0);
 await api.adjust(p,.47);await settle();
 const other=player();api.ready(other,'apple','new');await settle();
 near(api.display(other,other.value),.47);
 const restored=setup(store);
 assert.equal(restored.api.settings('youtube|A').trim,-2);
 assert.equal(store.get('volumeTrims').length,3);
 restored.$('clearVolume').onclick();
 assert.equal(restored.api.settings('youtube|new').trim,0);
});
test('Late SDK reads, delayed ramps and immutable volume cannot change a successor or stop playback',async()=>{
 const {api,$,settle,mode}=setup();
 let resolve;
 const a=player(),b=player(.7);
 a.getVolume=()=>new Promise(done=>resolve=done);
 api.ready(a,'spotify',1);
 api.ready(b,'youtube',2);
 resolve(1);await settle();assert.deepEqual(a.calls,[]);
 mode('quiet');await tick();
 const last=b.value;
 const locked=player();
 locked.setVolume=()=>true;
 api.ready(locked,'apple',3);await settle();
 assert.equal(b.value,last);assert.equal($('volumeTrim').hidden,true);
 assert.match($('volumeState').textContent,/controlled by/);
 api.ready({},'spotify',4);
 assert.equal($('volumeTrim').hidden,true);
 const silent=player(0);api.ready(silent,'youtube',5);await settle();
 assert.deepEqual(silent.calls,[]);
});
test('Device preferences are bounded and malformed records never produce an invalid gain',()=>{
 const {api}=setup(new Map([['volumeMode','toString'],['volumeTrims',[[5,1],['x',Infinity],null,['a',-30]]]]));
 assert.equal(api.settings('x').target,-14);
 assert.equal(api.settings('x').trim,0);
});

test('Normal starts at unity and silent pre-roll cannot qualify a quiet intro for a boost',()=>{
 for(const target of [-18,-14,-11])near(db(meter(target).gain),target+14);
 const proc=meter();
 play(proc,0,4);
 assert.equal(proc.message,undefined);
 near(proc.gain,1);
 const intro=play(proc,.01,1);
 assert.equal(proc.message.stable,false);
 near(proc.gain,1);
 near(intro.peak,.01);
 play(proc,.01,4);
 assert.equal(proc.message.stable,true);
 near(db(proc.gain),6,.15);
});

test('The first integrated estimates track changing levels while gain moves smoothly',()=>{
 const proc=meter();
 play(proc,.5,.5);
 const first=proc.lufs,desired=proc.desired;
 assert(proc.gain>desired&&proc.gain<1);
 play(proc,.25,1);
 assert.equal(proc.message.stable,false);
 near(proc.lufs,proc.message.lufs);
 assert(proc.lufs<first-1);
 assert(proc.desired>desired&&proc.desired<1);
 near(db(proc.desired)+proc.lufs,-14);
});

test('A peak on either edge of a delay window is limited, then gain recovers smoothly',()=>{
 for(const index of [0,127]){
  const proc=meter();
  play(proc,.04,5);
  assert(proc.gain>1.8);
  const input=new Float32Array(128),out=[new Float32Array(128),new Float32Array(128)];
  input[index]=1;
  proc.process([[input,input]],[out]);
  input.fill(0);
  proc.process([[input,input]],[out]);
  near(out[0][index],10**(-1/20));
  play(proc,.04,.1);
  assert(proc.gain>.9&&proc.gain<1.4);
  play(proc,.04,4);
  near(db(proc.gain),6,.15);
  assert(proc.message.peak>=0);
 }
});

test('A brief intersample burst is protected without capping the rest of the track',()=>{
 const proc=meter();
 play(proc,.04,5);
 const burst=play(proc,1,.008,12000);
 assert(proc.peak>.96);
 assert(burst.peak<.67);
 assert(proc.gain<1);
 play(proc,.04,4);
 near(db(proc.gain),6,.15);
});

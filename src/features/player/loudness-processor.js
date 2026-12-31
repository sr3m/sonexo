// ITU-R BS.1770-5, Annexes 1 and 2. Only this 48 kHz worklet sees PCM.
// Keep channel filter states, a short delay and block energies, never a track.
const phases=[
 [14,90,-161,272,-487,1125,7964,-838,390,-218,122,-68],
 [-239,240,-424,730,-1364,3810,6388,-1641,832,-477,271,-155]
];
phases.push(...phases.map(p=>p.slice().reverse()).reverse());
const ceiling=10**(-1/20);
const delaySamples=128;
const stableBlocks=27;
const cutRate=1-Math.exp(-1/(48000*.25)),riseRate=1-Math.exp(-1/(48000*.55));
const powerToLufs=power=>-.691+10*Math.log10(power);

class LevelChannel{
 constructor(){
  this.x1=this.x2=this.y1=this.y2=this.z1=this.z2=0;
  this.history=new Float32Array(24);
  this.delay=new Float32Array(delaySamples);
  this.cursor=0;
 }
 sample(x,meter){
  // K-weighting before summing channel powers. Never filter the audible path.
  const y=1.53512485958697*x-2.69169618940638*this.x1+1.19839281085285*this.x2+
    1.69065929318241*this.y1-.73248077421585*this.y2;
  const z=y-2*this.y1+this.y2+1.99004745483398*this.z1-.99007225036621*this.z2;
  this.x2=this.x1;this.x1=x;this.y2=this.y1;this.y1=y;this.z2=this.z1;this.z1=z;
  const h=this.history,j=this.cursor=(this.cursor+11)%12;
  h[j]=h[j+12]=x;
  let peak=Math.abs(x);
  for(let p=0;p<4;p++){
   const f=phases[p];
   let v=0;
   for(let i=0;i<12;i++)v+=f[i]*h[j+i];
   peak=Math.max(peak,Math.abs(v)/8192);
  }
  if(peak>meter.peak)meter.peak=peak;
  if(peak>meter.windowPeak)meter.windowPeak=peak;
  return z*z;
 }
}

class PreviewLoudness extends AudioWorkletProcessor{
 constructor(options){
  super();
  this.channels=[new LevelChannel(),new LevelChannel()];
  this.parts=new Float64Array(4);
  // Bounded even if an element is left open indefinitely.
  this.blocks=new Float64Array(1200);
  this.samples=this.time=this.index=this.count=this.power=this.peak=this.delay=0;
  this.previousPeak=this.windowPeak=0;
  this.gain=this.desired=1;
  this.port.onmessage=({data})=>this.configure(data);
  this.configure(options.processorOptions);
  this.gain=this.desired;
 }
 configure({target,trim=0,estimate}){
  this.target=target;
  this.trim=trim;
  if(Number.isFinite(estimate))this.lufs=estimate;
  this.update();
 }
 update(){
  if(this.target==null){this.desired=1;return}
  // Start Normal at unity. Wait for 27 non-silent 400 ms windows (3 s
  // with 100 ms hops) before automatically boosting a quiet recording.
  const measured=Number.isFinite(this.lufs);
  const db=this.target-(measured?this.lufs:-14);
  const correction=measured&&this.count<stableBlocks?Math.min(0,db):db;
  this.desired=10**(Math.min(6,correction+this.trim)/20);
 }
 mean(floor){
  let sum=0,n=0;
  for(let i=0;i<this.count;i++)if(this.blocks[i]>floor){sum+=this.blocks[i];n++}
  return n?sum/n:0;
 }
 block(){
  this.parts[this.time++%4]=this.power/4800;
  this.power=0;
  if(this.time<4)return;
  const energy=(this.parts[0]+this.parts[1]+this.parts[2]+this.parts[3])/4;
  const floor=10**((-70+.691)/10);
  if(energy>floor){
   this.blocks[this.index++%this.blocks.length]=energy;
   this.count=Math.min(this.count+1,this.blocks.length);
  }
  if(this.time%5||!this.count)return;
  const loudness=powerToLufs(this.mean(Math.max(floor,this.mean(floor)/10)));
  if(!Number.isFinite(loudness))return;
  this.lufs=loudness;
  this.update();
  this.port.postMessage({lufs:loudness,peak:20*Math.log10(this.peak),stable:this.count>=stableBlocks});
 }
 process([input],[out]){
  const n=input.length;
  if(!n)return true;
  const left=this.channels[0],right=this.channels[1];
  for(let i=0;i<out[0].length;i++){
   const a=input[0][i],b=n>1?input[1][i]:a;
   if(this.target!=null){
    this.power+=left.sample(a,this);
    if(n>1)this.power+=right.sample(b,this);
    if(++this.samples===4800){this.samples=0;this.block()}
   }
   // Keep the reported peak for the entire preview. Only the two windows
   // covering the delay can limit playback, so gain recovers after a transient.
   const peak=Math.max(this.previousPeak,this.windowPeak);
   const cap=this.target==null||!peak?Infinity:ceiling/peak;
   const next=Math.min(this.desired,cap);
   this.gain+=(next-this.gain)*(next<this.gain?cutRate:riseRate);
   if(this.gain>cap)this.gain+=(cap-this.gain)*.13;
   const j=this.delay;
   out[0][i]=left.delay[j]*this.gain;
   out[1][i]=right.delay[j]*this.gain;
   left.delay[j]=a;right.delay[j]=b;
   this.delay=(j+1)%delaySamples;
   if(!this.delay){this.previousPeak=this.windowPeak;this.windowPeak=0}
  }
  return true;
 }
}
registerProcessor('sonexo-preview',PreviewLoudness);

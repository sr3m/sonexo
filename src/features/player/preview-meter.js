// Never route an iframe or a provider SDK through Web Audio. Only a successfully
// loaded, CORS-enabled preview may be connected, and only while audio is running.
const previewMeter=(()=>{
 const decks=new Map(),estimates=new Map();
 let context,moduleReady,idle;
 function available(){
  return typeof AudioContext!=='undefined'&&typeof AudioWorkletNode!=='undefined'&&
   typeof loudnessUrl!=='undefined'&&!navigator.connection?.saveData;
 }
 function warm(){
  clearTimeout(idle);
  try{
   if(!context){
    context=new AudioContext({sampleRate:48000});
    if(context.sampleRate!==48000||!context.audioWorklet){
     context.close().catch(()=>{});context=null;return false;
    }
    context.onstatechange=()=>{
     if(context?.state==='running')for(const deck of decks.values())if(deck.loaded)attach(deck);
    };
    moduleReady=context.audioWorklet.addModule(loudnessUrl).then(()=>true,()=>false);
   }
   if(context.state!=='running'&&navigator.userActivation?.isActive)context.resume().catch(()=>{});
   return true;
  }catch{return false}
 }
 function config(deck){
  const {target,trim}=uniformVolume.settings(deck.key);
  return {target,trim};
 }
 function level(el,value){
  const deck=decks.get(el);
  if(!deck){
   if(value!=null)el.volume=value;
   return el.volume;
  }
  if(value==null){
   if(!deck.gain&&Math.abs(el.volume-deck.last)>.001)deck.base=el.volume;
   return deck.base;
  }
  if(deck.gain){
   deck.gain.gain.value=deck.node?value:Math.min(1,value*deck.factor);
   deck.base=value;
  }else{
   const target=Math.min(1,value*deck.factor);
   try{el.volume=target}catch{}
   deck.last=el.volume;
   deck.locked=Math.abs(el.volume-target)>.01;
   deck.base=deck.locked?el.volume:value;
  }
  return deck.base;
 }
 function attach(deck){
  const {el}=deck;
  if(decks.get(el)!==deck||!deck.cors||deck.source||context?.state!=='running'||config(deck).target==null)return;
  try{
   const node=new AudioWorkletNode(context,'sonexo-preview',{
    numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],
    processorOptions:{...config(deck),estimate:estimates.get(deck.key)}
   });
   const gain=context.createGain();
   gain.gain.value=deck.base;
   node.connect(gain).connect(context.destination);
   const source=context.createMediaElementSource(el);
   Object.assign(deck,{node,gain,source,locked:false});
   node.port.onmessage=({data})=>{
    if(!Number.isFinite(data?.lufs)||decks.get(el)!==deck)return;
    if(deck.lufs?.toFixed(1)!==data.lufs.toFixed(1)){
     deck.lufs=data.lufs;
     uniformVolume.refresh();
    }
    if(!data.stable)return;
    estimates.set(deck.key,data.lufs);
    if(estimates.size>80)estimates.delete(estimates.keys().next().value);
   };
   node.onprocessorerror=()=>{
    if(decks.get(el)!==deck)return;
    source.disconnect();node.disconnect();source.connect(gain);
    deck.node=null;level(el,deck.base);uniformVolume.refresh();
   };
   source.connect(node);
   try{el.volume=1}catch{}
   uniformVolume.refresh();
  }catch{/* Playback remains on the native element when setup is unavailable. */}
 }
 function prepare(el,v,plain=false){
  const key=uniformVolume.record('preview',v.id);
  const deck={el,key,base:el.volume,last:el.volume,factor:uniformVolume.settings(key).factor};
  decks.set(el,deck);
  level(el,deck.base);
  // Keep the gesture for Safari. A provider fallback on page load can fail
  // without receiving a byte of audio. Don't open the device for that case.
  const defer=!context&&navigator.userActivation?.isActive===false;
  if(!plain&&config(deck).target!=null&&available()&&(defer||warm())){
   deck.cors=true;
   el.crossOrigin='anonymous';
   el.onloadeddata=()=>{
    if(decks.get(el)!==deck)return;
    el.onloadeddata=null;
    if(!context&&!warm())return;
    moduleReady.then(ok=>{if(ok&&decks.get(el)===deck){deck.loaded=true;attach(deck)}});
   };
  }
  return key;
 }
 function release(el){
  const deck=decks.get(el);
  if(!deck)return el;
  decks.delete(el);
  el.onloadeddata=null;
  if(deck.cors)el.removeAttribute('crossorigin');
  if(context&&!decks.size){
   clearTimeout(idle);
   idle=setTimeout(()=>{
    if(!decks.size&&context){context.close().catch(()=>{});context=moduleReady=null}
   },10000);
  }
  // A MediaElementAudioSourceNode cannot be unbound. Retire the element
  // before a non-CORS retry instead of leaving an inaudible media source.
  const next=deck.source?new Audio():el;
  if(deck.source){
   deck.source.disconnect();
   deck.node?.disconnect();deck.node?.port.close();deck.gain.disconnect();
   next.muted=el.muted;
  }
  try{next.volume=deck.base}catch{}
  return next;
 }
 function update(){
  for(const [el,deck] of decks){
   deck.factor=uniformVolume.settings(deck.key).factor;
   if(deck.node)deck.node.port.postMessage(config(deck));
   else{level(el,deck.base);if(deck.loaded)attach(deck)}
  }
 }
 function info(el){
  const deck=decks.get(el);
  return deck&&{key:deck.key,cors:deck.cors,locked:deck.locked,measuring:!!deck.node,lufs:deck.lufs};
 }
 function resume(){
  if(!context&&navigator.userActivation?.isActive&&[...decks.values()].some(d=>d.cors)){
   warm();
   return;
  }
  if(context&&decks.size&&context.state!=='running')context.resume().catch(()=>{});
 }
 function pause(){
  if(context?.state==='running'&&decks.size)context.suspend().catch(()=>{});
 }
 return {prepare,release,level,update,info,resume,pause};
})();

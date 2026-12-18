// Load the renderer on demand. A slow download must never block navigation.
let flightModule,flightBackdrop;
function prepareBackdrop(){
 if(flightBackdrop||typeof Image==='undefined')return;
 const image=new Image();
 const disk=flightBackdrop={image,ready:false};
 image.decoding='async';
 image.onload=async()=>{
  try{await image.decode?.()}catch{}
  disk.ready=!!image.naturalWidth;
 };
 image.onerror=()=>{if(flightBackdrop===disk)flightBackdrop=null};
 image.src='/assets/flight-disk.webp';
}
async function prepareFlight(timeout=1600,outbound=true){
 if(!motion.enabled||document.hidden)return;
 if(outbound)prepareBackdrop();
 if(flightModule)return;
 let timer;
 try{
  flightModule=await Promise.race([
   loadFlight(),new Promise(resolve=>{timer=setTimeout(resolve,timeout)})
  ]);
 }catch{}finally{clearTimeout(timer)}
}
function orbitFlight(arrive,route='return'){
 if(!flightModule||!motion.enabled||document.hidden)return arrive();
 return flightModule.default(arrive,route,{$,motion,tr,ic,myOrbit,idleOrbit,solarCanvas,solarLayers,flightBackdrop});
}

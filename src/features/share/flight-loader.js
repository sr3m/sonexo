// Load the renderer on demand. A slow download must never block navigation.
let flightModule;
async function prepareFlight(timeout=1600){
 if(!motion.enabled||document.hidden||flightModule)return;
 let timer;
 try{
  flightModule=await Promise.race([
   loadFlight(),new Promise(resolve=>{timer=setTimeout(resolve,timeout)})
  ]);
 }catch{}finally{clearTimeout(timer)}
}
function orbitFlight(arrive,route='return'){
 if(!flightModule||!motion.enabled||document.hidden)return arrive();
 return flightModule.default(arrive,route,{$,motion,tr,ic,myOrbit,idleOrbit,solarCanvas,solarLayers});
}

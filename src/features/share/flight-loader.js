// The flight renderer is needed only when visiting a shared orbit.
// A slow or unavailable chunk must never prevent the visit.
let flightModule;
async function prepareFlight(){
 if(!motion.enabled||document.hidden||flightModule)return;
 let timer;
 try{
  flightModule=await Promise.race([
   loadFlight(),new Promise(resolve=>{timer=setTimeout(resolve,1600)})
  ]);
 }catch{}finally{clearTimeout(timer)}
}
function orbitFlight(arrive,returning=true){
 if(!flightModule||!motion.enabled||document.hidden)return arrive();
 return flightModule.default(arrive,returning,{$,motion,tr,ic,myOrbit,idleOrbit,solarCanvas,solarLayers});
}

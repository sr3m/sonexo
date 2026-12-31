// La apariencia es independiente del servicio de música y de los pesos.
const appearance=(()=>{
 const effects=['planetGlow','particles','asteroids'];
 const choices={theme:['classic','neon','carina','trifid'],covers:['round','original']};
 for(const key of effects)choices[key]=['auto','off'];
 const value=(key,id)=>choices[key].includes(id)?id:choices[key][0];
 const preference=key=>value(key,read(key,choices[key][0]));
 const prefs=Object.fromEntries(Object.keys(choices).map(key=>[key,preference(key)]));
 const brand=document.querySelector('.logo img');
 const tabIcon=document.querySelector('link[rel="icon"][type="image/svg+xml"]');
 const original=brand.src;
 let currentLogo=original;
 function syncBrand(){
  const spotify=document.documentElement.dataset.music==='spotify';
  const logo=prefs.theme==='classic'?(spotify?brand.dataset.spotify:original):tabIcon.dataset[prefs.theme];
  if(currentLogo===logo)return;
  currentLogo=logo;
  brand.src=logo;
  tabIcon.href=logo;
 }
 function apply(){
  for(const key of ['theme','covers'])document.documentElement.dataset[key]=prefs[key];
  syncBrand();
 }
 apply();
 const title=()=>tr('Personalización','Customization');
 function change(key,id){
  prefs[key]=id;
  if(effects.includes(key))motion.updateEffects();
  else apply();
  return save(key,id);
 }
 function open(){
  return openLazyPanel(title(),'palette',loadCustomization,
   show=>show({title:title(),tr,anchor,panel,showPanel,choices,prefs,change}));
 }
 return {title,open,syncBrand,get effects(){return effects.filter(key=>prefs[key]==='auto')}};
})();

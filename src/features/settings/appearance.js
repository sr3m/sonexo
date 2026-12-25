// La apariencia es independiente del servicio de música y de los pesos.
const appearance=(()=>{
 const choices={theme:['classic','neon','carina','trifid'],covers:['round','original']};
 const value=(key,id)=>choices[key].includes(id)?id:choices[key][0];
 const preference=key=>value(key,read(key,choices[key][0]));
 const prefs={theme:preference('theme'),covers:preference('covers')};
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
  for(const [key,id] of Object.entries(prefs))document.documentElement.dataset[key]=id;
  syncBrand();
 }
 apply();
 const title=()=>tr('Personalización','Customization');
 function change(key,id){
  prefs[key]=id;
  apply();
  return save(key,id);
 }
 function open(){
  return openLazyPanel(title(),'palette',loadCustomization,
   show=>show({title:title(),tr,anchor,panel,showPanel,choices,prefs,change}));
 }
 return {title,open,syncBrand};
})();

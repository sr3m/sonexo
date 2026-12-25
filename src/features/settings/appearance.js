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
 function controls(key){
  const [label,...items]=key==='theme'
   ?[tr('Tema','Theme'),tr('Clásico','Classic'),tr('Neón','Neon'),'Carina',tr('Trífida','Trifid')]
   :[tr('Portadas','Covers'),tr('Circulares','Circle'),tr('Cuadradas','Square')];
  return '<div class="lookRow" role="group" aria-label="'+label+'"><span>'+label+'</span><div>'+
   choices[key].map((id,i)=>'<button type="button" data-look="'+key+'" data-pick="'+id+
    '" aria-pressed="'+(prefs[key]===id)+'"><i aria-hidden="true"></i>'+items[i]+'</button>').join('')+
   '</div><small role="status"></small></div>';
 }
 function open(){
  showPanel(title(),'palette','<div class="customization">'+controls('theme')+controls('covers')+'</div>');
  const buttons=panel.querySelectorAll('[data-look]');
  for(const btn of buttons)btn.onclick=()=>{
   const {look:key,pick:id}=btn.dataset;
   if(!Object.hasOwn(choices,key)||id!==value(key,id)||prefs[key]===id)return;
   prefs[key]=id;
   apply();
   for(const option of buttons)if(option.dataset.look===key)option.setAttribute('aria-pressed',String(option===btn));
   const status=btn.closest('.lookRow').querySelector('small');
   status.textContent=save(key,id)?'':tr('El cambio solo durará esta sesión.','This change will last for this session only.');
  };
 }
 return {title,open,syncBrand};
})();

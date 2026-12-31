// El tema guardado se aplica al arrancar. Los controles solo se usan al abrir el panel.
export default function customization({title,tr,anchor,panel,showPanel,choices,prefs,change}){
 const trifid=tr('Trífida','Trifid');
 function controls(key,effect){
  const [label,...items]=effect?[effect,'Auto',tr('Apagado','Off')]:key==='theme'
   ?[tr('Tema','Theme'),tr('Clásico','Classic'),tr('Neón','Neon'),'Carina',trifid]
   :[tr('Portadas','Covers'),tr('Circulares','Circle'),tr('Cuadradas','Square')];
  return '<div class="lookRow'+(effect?' effectRow':'')+'" role="group" aria-label="'+label+'"><span>'+label+'</span><div>'+
   choices[key].map((id,i)=>'<button type="button" data-look="'+key+'" data-pick="'+id+
    '" aria-pressed="'+(prefs[key]===id)+'">'+(effect?'':'<i aria-hidden="true"></i>')+items[i]+'</button>').join('')+
   '</div><small role="status"></small></div>';
 }
 const effects='<section class="mapEffects"><h3>'+tr('Efectos adaptativos','Adaptive effects')+'</h3><p>'+
  tr('Empiezan apagados. En Auto se activan uno a uno al superar los 57 FPS de forma estable y se retiran si el mapa baja a 55 FPS o menos.',
   'Effects start off. Auto adds them one at a time above a steady 57 FPS and removes them if the map drops to 55 FPS or below.')+'</p>'+
  controls('planetGlow',tr('Brillo interior','Inner glow'))+controls('particles',tr('Partículas','Particles'))+
  controls('asteroids',tr('Asteroides','Asteroids'))+'</section>';
 const credits='<div class="skyCredits">'+
  '<span>'+anchor('https://esawebb.org/images/weic2205a/','Carina')+' · NASA, ESA, CSA, and STScI</span>'+
  '<span>'+anchor('https://esahubble.org/images/heic2608a/',trifid)+' · NASA, ESA, STScI. Image processing: J. DePasquale (STScI)</span>'+
  '<span>'+anchor('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+' · '+
  tr('Encuadre y color de Sonexo','Framing and color by Sonexo')+'</span></div>';
 showPanel(title,'palette','<div class="customization">'+controls('theme')+controls('covers')+effects+credits+'</div>');
 const buttons=panel.querySelectorAll('[data-look]');
 for(const btn of buttons)btn.onclick=()=>{
  const {look:key,pick:id}=btn.dataset;
  if(!Object.hasOwn(choices,key)||!choices[key].includes(id)||prefs[key]===id)return;
  const saved=change(key,id);
  for(const option of buttons)if(option.dataset.look===key)option.setAttribute('aria-pressed',String(option===btn));
  const status=btn.closest('.lookRow').querySelector('small');
  status.textContent=saved?'':tr('El cambio solo durará esta sesión.','This change will last for this session only.');
 };
}

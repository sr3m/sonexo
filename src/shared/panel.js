let panelVersion=0,oldFocus,panelCleanup=null;
const overlay=$('backdrop'),panel=$('panel');
// Guardar cómo reconstruir cada nivel, sin retener nodos, formularios ni reproductores.
const panelParents=[];
let currentPanel=null;
// Safari no siempre enfoca los botones al tocarlos. Identificar la acción antes de cambiar de panel.
overlay.addEventListener('click',ev=>{
 if(!currentPanel)return;
 const button=ev.target.closest('button');
 currentPanel.action=button?.dataset.action;
 currentPanel.focus=button?.id;
},true);
function navigatePanel(key,reopen){
 const index=panelParents.findIndex(page=>page.key===key);
 if(index!==-1)panelParents.splice(index);
 else if(currentPanel&&currentPanel.key!==key){
  currentPanel.scroll=$('details').scrollTop;
  panelParents.push(currentPanel);
 }
 currentPanel=reopen?{key,reopen}:null;
 return panelParents.at(-1);
}
function returnToPanel(page){
 page.reopen();
 $('details').scrollTop=page.scroll;
 const control=page.action?panel.querySelector('[data-action="'+page.action+'"]'):page.focus&&$(page.focus);
 if(control&&panel.contains(control))control.focus({preventScroll:true});
}
function releasePanel(){
 panelCleanup?.();
 panelCleanup=null;
}
function dismiss(){
 cancelClick();
 ++panelVersion;
 panelParents.length=0;currentPanel=null;
 if(overlay.hidden)return;
 overlay.hidden=true;
 if(typeof floatingVideo!=='undefined')floatingVideo.sharePanel(false);
 releasePanel();
 panel.replaceChildren();
 app.inert=false;document.querySelector('header').inert=false;
 $('orbitSky')?.restoreMarkers?.();
 if(oldFocus?.isConnected&&oldFocus.id!=='query')oldFocus.focus({preventScroll:true});oldFocus=null;
 resumeLanguage();
}
function syncPanelPlayer(){
 // El mapa queda inerte, pero se puede seguir leyendo y usando la barra.
 const shared=streaming===youtubePlayback||!$('lyricDock').hidden;
 if(typeof floatingVideo!=='undefined')floatingVideo.sharePanel(shared);
 panel.setAttribute('aria-modal',String(!shared));
}
function showPanel(title,icon,body,{preserve=false,reopen=null,key=reopen,genreKey}={}){
 const parent=navigatePanel(key,reopen);
 releasePanel();
 closeSearch(false);cancelClick();
 const scroll=preserve?$('details')?.scrollTop:0;
 if(overlay.hidden)oldFocus=document.activeElement;
 app.inert=true;document.querySelector('header').inert=true;
 const mark=icon==='artists'?'<a class="artistProfile" target="_blank" rel="noopener noreferrer">'+picture(null,title)+'</a>':ic(icon,genreKey);
 const label=tr('Volver atrás','Back');
 const back=parent?'<button class="icon" id="panelBack" aria-label="'+label+'" title="'+label+'">'+ic('prev')+'</button>':'';
 panel.innerHTML='<div class="panelHead">'+back+'<h2 id="panelTitle">'+mark+esc(title)+'</h2><button class="icon" aria-label="'+tr('Cerrar','Close')+'" id="cross">'+ic('x')+'</button></div><div class="scroll" id="details">'+body+'</div>';
 overlay.hidden=false;$('cross').onclick=dismiss;
 syncPanelPlayer();
 if(parent)$('panelBack').onclick=()=>returnToPanel(parent);
 $(parent?'panelBack':'cross').focus({preventScroll:true});$('details').scrollTop=scroll||0;
 loadArt(panel);syncPlayer();return ++panelVersion;
}
overlay.addEventListener('click',ev=>{if(ev.target===overlay)dismiss()});
function anchor(url,label){return safeUrl(url)?'<a class="smallLink" href="'+safeUrl(url)+'" target="_blank" rel="noreferrer noopener">'+esc(label)+'</a>':''}

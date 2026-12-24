// Keep the dialog dismissible while a rarely used feature downloads.
// Closing it or opening another panel invalidates the pending request.
async function openLazyPanel(title,icon,load,open,back){
 const version=showPanel(title,icon,'<p role="status">'+tr('Cargando…','Loading…')+'</p>');
 let module;
 try{module=await load()}
 catch{
  if(version!==panelVersion)return;
  $('details').innerHTML='<p role="alert">'+
   tr('No se pudo cargar. Revisa tu conexión y vuelve a intentarlo.',
      'Could not load. Check your connection and try again.')+'</p>'+
   '<button class="chip" id="retryPanel">'+tr('Reintentar','Retry')+'</button>'+
   (back?'<button class="chip" id="returnPanel">'+tr('Volver','Back')+'</button>':'');
  $('retryPanel').onclick=()=>openLazyPanel(title,icon,load,open,back);
  if(back)$('returnPanel').onclick=back;
  return;
 }
 if(version===panelVersion)return open(module.default);
}
function help(){
 return openLazyPanel(tr('Guía de Sonexo','Sonexo guide'),'help',loadHelp,
  show=>show({tr,SEED,youtubePicks,anchor,showPanel}));
}
const storyShare={
 open(model,back,copyLink){
  if(!model)return;
  const title=model.kind==='orbit'?tr('Compartir Mi Órbita','Share My Orbit'):tr('Compartir galaxia','Share galaxy');
  return openLazyPanel(title,'share',loadEditor,create=>{
   const editor=create({$,ic,tr,esc,showPanel,onPanelClose:cleanup=>{panelCleanup=cleanup},
    isRunning,toggleAudio,profileSession,unique,validUrl,branchCover,loadStoryMedia,
    quickSeedCovers:()=>{seedCovers();return quickArt},
    storySun:async()=>{await solarReady;return solarLayers}});
   return editor.open(model,back,copyLink);
  },back);
 }
};

// Usar la selección al abrir el panel, aunque cambie la pista mientras
// llega el módulo. Al guardar, actualizar el mapa que sigue en pantalla.
$('compare').onclick=()=>{
 const selection=cur,disc=graph?.disc;
 return openLazyPanel(tr('Comparar','Compare'),'compare',loadComparison,show=>show({
  $,tr,esc,cap,ic,anchor,cur:selection,disc,item,SEED,showPanel,panel,
  isCurrent:view=>view===panelVersion,
  sampleButton,picture,loadArt,notify,searchLocal,related,chart,keyOf,row,searchApple,orderByQuery,
  syncPlayer,weights,compareLyrics,getLyrics,match,musicTerm,unique,criterionLabels,releaseYear,harmony,
  refreshMap(){
   if(mode!=='style'&&mode!=='tracks')return;
   ++renderId;
   active=mode==='tracks'?albumTracks(cur.a):keepOrigin(cur,mapMatches(cur),trail[at]?.origin);
   suggestionCache=null;draw(false);
  }
 }));
};

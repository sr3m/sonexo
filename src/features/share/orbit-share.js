const orbitShare=(()=>{
 function visit(data,code){
  const songs=data.orbit.map(galaxies.decodeTrack);
  const albums=data.albums.map(galaxies.decodeTrack);
  if(!currentSample&&songs.length)go(songs[0],true,null,false,null,true);
  myOrbit.open(data.view,null,{songs,albums,source:'orbit',id:code});
  orbitFlight();
 }
 function panelView(view,ranked,albums,story,code){
  const songs=ranked.map(row=>row.v);
  const items=[...songs,...albums];
  const data={view,orbit:songs.map(galaxies.encodeTrack),albums:albums.map(galaxies.encodeTrack)};
  const ready=code||validSharedOrbit(data,galaxies.validTrack);
  const title=code?tr('Compartir órbita','Share orbit'):tr('Compartir Mi Órbita','Share My Orbit');
  const info=code?tr('Este enlace abre la órbita original. Tus guardados son privados.','This link opens the original orbit. Your saves stay private.'):
   tr('Cualquiera con el enlace podrá explorar y guardar esta música, incluidas tus canciones más escuchadas. La copia no se actualiza y no incluye tu perfil ni tus recuentos.',
      'Anyone with the link can explore and save this music, including frequently played songs. This snapshot stays fixed and excludes your profile and activity counts.');
  const summary=[songs.length&&mixCount(songs.length),albums.length&&(albums.length===1?tr('1 álbum','1 album'):albums.length+tr(' álbumes',' albums'))].filter(Boolean).join(' · ');
  showPanel(title,'share','<div class="libraryPanel">'+
   '<div class="orbitPreview"><div>'+items.slice(0,5).map(v=>picture(v.a)).join('')+'</div><b>'+summary+'</b></div>'+
   (ready?'<p>'+info+'</p>'+
    (navigator.share?'<button id="sendOrbit" class="primary">'+ic('share')+tr('Compartir enlace','Share link')+'</button>':'')+
    '<button id="copyOrbit" class="'+(navigator.share?'chip':'primary')+'">'+ic('copy')+tr('Copiar enlace','Copy link')+'</button>'+
    '<input id="orbitUrl" aria-label="URL" readonly hidden><small role="status" id="orbitStatus"></small>':
    '<p>'+ (items.length>orbitShareLimit?tr('El límite por enlace es de 500 canciones y álbumes.','Each link supports up to 500 songs and albums.'):
     tr('Revisa los datos de tu música antes de compartirla.','Check the music details before sharing.'))+'</p>')+
   (code?'':'<button id="orbitMedia" class="chip">'+ic('film')+tr('Imagen o video para redes','Social image or video')+ic('next')+'</button>')+'</div>');
  const field=$('orbitUrl'),status=$('orbitStatus');
  let pending;
  function url(){
   if(code)return Promise.resolve(location.origin+'/'+code);
   if(!pending){
    status.textContent=tr('Creando enlace…','Creating link…');
    pending=galaxies.publish(data).then(href=>{status.textContent='';return href},err=>{
     pending=null;
     status.textContent=tr('No se pudo crear el enlace. Vuelve a intentarlo.','Could not create the link. Try again.');
     throw err;
    });
   }
   return pending;
  }
  function reveal(href){
   if(!field.isConnected)return;
   field.value=href;field.hidden=false;field.focus();field.select();
  }
  const copy=()=>galaxies.copyUrl(url());
  if(ready){
   $('copyOrbit').onclick=async()=>{
    try{
     const manual=await copy();
     if(manual)reveal(manual);
     else status.textContent=tr('Enlace copiado','Link copied');
    }catch{} // The request reports the error in the live region.
   };
   if($('sendOrbit'))$('sendOrbit').onclick=async()=>{
    let href;
    try{
     href=await url();
     if(field.isConnected)await navigator.share({title:'Sonexo',text:tr('Explora esta órbita en Sonexo','Explore this orbit on Sonexo'),url:href});
    }catch(e){if(href&&e.name!=='AbortError')reveal(href)}
   };
  }
  if(!code)$('orbitMedia').onclick=()=>storyShare.open(story(),()=>panelView(view,ranked,albums,story),ready?copy:null);
 }
 return {visit,panelView};
})();

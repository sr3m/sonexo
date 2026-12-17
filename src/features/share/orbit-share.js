const orbitShare=(()=>{
 function visit(data,code){
  const songs=data.orbit.map(galaxies.decodeTrack);
  const albums=data.albums.map(galaxies.decodeTrack);
  if(!currentSample&&songs.length)go(songs[0],true,null,false,null,true);
  orbitFlight(()=>{
   if(myOrbit.active)myOrbit.close();
   myOrbit.open(data.view,null,{songs,albums,source:'orbit',id:code,card:{alias:data.alias,points:data.points}});
  },false);
 }
 // Freeze the map before opening the panel. Match groups to the music
 // already in the link, never to unrelated suggestions or private IDs.
 function capture(items){
  const center=el=>{
   const b=el.getBoundingClientRect();
   return {x:b.left+b.width/2,y:b.top+b.height/2,r:b.width/2};
  };
  const sun=center($('orbitSun')),nodes=[],used=new Set();
  for(const button of $('orbitPlanets').querySelectorAll(':scope > button:not(.outerSong)')){
   const p=center(button),row=button.orbitItem;
   if(!p.r||p.x<0||p.y<0||p.x>innerWidth||p.y>innerHeight)continue;
   const v=row.members?.[0]?.v||row.v;
   const i=items.findIndex((item,index)=>!used.has(index)&&(item===v||item.id===v.id));
   if(i<0)continue;
   used.add(i);
   nodes.push({i,x:p.x-sun.x,y:p.y-sun.y,r:p.r,moons:Math.min(6,button.moons?.slots?.size||0)});
   if(nodes.length===orbitCardLimit)break;
  }
  if(!nodes.length)return;
  // Scale each axis to fit a landscape link card even for portrait screens.
  const dx=Math.max(sun.r*2,...nodes.map(p=>Math.abs(p.x)));
  const dy=Math.max(sun.r*2,...nodes.map(p=>Math.abs(p.y)));
  return nodes.map(p=>[p.i,120+Math.round(p.x*95/dx),76+Math.round(p.y*57/dy),
   Math.max(6,Math.min(14,Math.round(p.r*20/sun.r))),p.moons]);
 }
 function thumbnail(data,items){
  const points=orbitCardPoints(data);
  return '<div class="orbitCard" aria-hidden="true"><svg viewBox="0 0 240 152" fill="none" stroke="#ffba4e88" stroke-width=".45">'+
   orbitCardLines(points)+orbitCardMoons(points)+'</svg>'+points.map(([i,x,y,r])=>
    '<span style="left:'+x/2.4+'%;top:'+y/1.52+'%;width:'+r/1.2+'%">'+picture(items[i].a,null,true)+'</span>').join('')+'<i></i></div>';
 }
 function panelView(view,ranked,albums,story,code,card={}){
  const songs=ranked.map(row=>row.v);
  const items=[...songs,...albums];
  const data={view,orbit:songs.map(galaxies.encodeTrack),albums:albums.map(galaxies.encodeTrack)};
  const points=card.points||(!code&&capture(items));
  if(points)data.points=points;
  const initial=card.alias??(!code&&!profileSession.provider&&validOrbitAlias(profileSession.name)?profileSession.name:'');
  const linkTitle=name=>name?name+"'s Orbit":code?'Shared Orbit · Sonexo':"Guest's Orbit";
  const ready=code||validSharedOrbit(data,galaxies.validTrack);
  const title=code?tr('Compartir órbita','Share orbit'):tr('Compartir Mi Órbita','Share My Orbit');
  const info=code?tr('Este enlace abre la órbita original. Tus guardados son privados.','This link opens the original orbit. Your saves stay private.'):
   tr('Cualquiera con el enlace podrá explorar y guardar esta música, incluidas tus canciones más escuchadas. El nombre y la imagen serán públicos. Tus recuentos quedan privados.',
      'Anyone with the link can explore and save this music, including frequently played songs. The name and snapshot are public. Your counts stay private.');
  const summary=[songs.length&&mixCount(songs.length),albums.length&&(albums.length===1?tr('1 álbum','1 album'):albums.length+tr(' álbumes',' albums'))].filter(Boolean).join(' · ');
  showPanel(title,'share','<div class="libraryPanel">'+
   (ready?'<div class="orbitPreview">'+thumbnail(data,items)+'<b id="orbitCardTitle">'+esc(linkTitle(initial))+'</b><small>'+summary+'</small></div>'+
    (code?'':'<label>'+tr('Nombre público del enlace','Public name for the link')+
     '<input id="orbitAlias" maxlength="32" autocomplete="off" placeholder="Guest" value="'+esc(initial)+'"></label>')+
    '<p>'+info+'</p>'+
    (navigator.share?'<button id="sendOrbit" class="primary">'+ic('share')+tr('Compartir enlace','Share link')+'</button>':'')+
    '<button id="copyOrbit" class="'+(navigator.share?'chip':'primary')+'">'+ic('copy')+tr('Copiar enlace','Copy link')+'</button>'+
    '<input id="orbitUrl" aria-label="URL" readonly hidden><small role="status" id="orbitStatus"></small>':
    '<p>'+ (items.length>orbitShareLimit?tr('El límite por enlace es de 500 canciones y álbumes.','Each link supports up to 500 songs and albums.'):
     tr('Revisa los datos de tu música antes de compartirla.','Check the music details before sharing.'))+'</p>')+
   (code?'':'<button id="orbitMedia" class="chip">'+ic('film')+tr('Imagen o video para redes','Social image or video')+ic('next')+'</button>')+'</div>');
  const field=$('orbitUrl'),status=$('orbitStatus');
  const input=$('orbitAlias');
  const alias=()=>input?input.value.trim():initial;
  let pending;
  if(input)input.oninput=()=>{
   pending=null;field.hidden=true;status.textContent='';
   $('orbitCardTitle').textContent=linkTitle(alias());
   input.setCustomValidity(alias()&&!validOrbitAlias(alias())?
    tr('Usa letras, números, espacios, apóstrofos, puntos o guiones.','Use letters, numbers, spaces, apostrophes, periods or dashes.'):'');
  };
  function url(){
   if(code)return Promise.resolve(location.origin+'/'+code);
   if(!input.reportValidity())return Promise.reject(Error('alias'));
   if(!pending){
    status.textContent=tr('Creando enlace…','Creating link…');
    input.readOnly=true;
    pending=galaxies.publish({...data,alias:alias()||'Guest'}).then(href=>{status.textContent='';return href},err=>{
     pending=null;
     status.textContent=tr('No se pudo crear el enlace. Vuelve a intentarlo.','Could not create the link. Try again.');
     throw err;
    }).finally(()=>{input.readOnly=false});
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
     if(field.isConnected)await navigator.share({title:linkTitle(alias()),text:linkTitle(alias())+' · Sonexo',url:href});
    }catch(e){if(href&&e.name!=='AbortError')reveal(href)}
   };
  }
  if(!code)$('orbitMedia').onclick=()=>{
   if(input&&!input.reportValidity())return;
   storyShare.open(story(),()=>panelView(view,ranked,albums,story,null,{points,alias:alias()}),ready?copy:null);
  };
 }
 return {visit,panelView};
})();

const orbitShare=(()=>{
 function visit(data,code){
  const songs=data.orbit.map(galaxies.decodeTrack);
  const albums=data.albums.map(galaxies.decodeTrack);
  if(!currentSample&&songs.length)go(songs[0],true,null,false,null,true);
  orbitFlight(()=>{
   if(myOrbit.active)myOrbit.close(false);
   myOrbit.open(data.view,null,{songs,albums,source:'orbit',id:code,card:{alias:data.alias,points:data.points}});
  },'visit');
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
   const ring=button.moons,ids=[];
   for(const spot of ring?.arm||[]){
    if(!spot.local)break;
    const album=spot.row.v.a;
    ids.push(album.i!=null?album.id:'');
   }
   const degrees=radians=>Math.round(radians*180/Math.PI);
   const moons=ids.length?[degrees(ring.plane.angle),Math.round(ring.plane.ratio*100),
    (degrees(ring.turn)%360+360)%360,ids]:null;
   nodes.push({i,x:p.x-sun.x,y:p.y-sun.y,r:p.r,moons});
   if(nodes.length===orbitCardLimit)break;
  }
  if(!nodes.length)return;
  // Scale each axis to fit a landscape link card even for portrait screens.
  const dx=Math.max(sun.r*2,...nodes.map(p=>Math.abs(p.x)));
  const dy=Math.max(sun.r*2,...nodes.map(p=>Math.abs(p.y)));
  const rings=nodes.some(p=>p.moons);
  const points=nodes.map(p=>[p.i,120+Math.round(p.x*(rings?90:95)/dx),76+Math.round(p.y*(rings?49:57)/dy)]);
  return points.map(([i,x,y],j)=>{
   const p=nodes[j],point=[i,x,y];
   let r=Math.max(6,Math.min(14,Math.round(p.r*20/sun.r)));
   if(p.moons){
    const nearest=Math.min(...points.filter(q=>q[0]!==i).map(q=>Math.hypot(x-q[1],y-q[2])));
    r=Math.max(6,Math.min(10,r,Math.floor(nearest/4.55),Math.floor((Math.hypot(x-120,y-76)-20)/2.65)));
    return [...point,r,p.moons];
   }
   return [...point,r];
  });
 }
 function thumbnail(data,items){
  const points=orbitCardPoints(data),{moons,guides}=orbitCardSatellites(points);
  const position=(x,y,r)=>'style="left:'+x/2.4+'%;top:'+y/1.52+'%;width:'+r/1.2+'%"';
  return '<div class="orbitCard" aria-hidden="true"><svg viewBox="0 0 240 152" fill="none" stroke="#ffda92de" stroke-width=".45">'+
   orbitCardLines(points)+guides+'</svg>'+points.map(([i,x,y,r])=>
    '<span '+position(x,y,r)+'>'+picture(items[i].a,null,true)+'</span>').join('')+
   moons.map(({x,y,r,id,best})=>'<em class="cardMoon'+(best?' best':'')+'" '+position(x,y,r)+'>'+
    (id&&byId.has(id)?picture(byId.get(id),null,true):'')+'</em>').join('')+'<i></i></div>';
 }
 function panelView(view,ranked,albums,story,code,card={}){
  const songs=ranked.map(row=>row.v);
  const queueSize=Math.min(100,songs.length);
  const choose=songs.length>100;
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
   (queueSize?'<button id="shareYouTubeQueue" class="chip">'+ic('youtube')+
    (choose&&!code?tr('YouTube · 100 más reproducidas','YouTube · Top 100 by plays'):
     tr('Cola de YouTube','YouTube Queue')+' · '+queueSize)+'</button>'+
    (choose?'<button id="randomOrbitQueue" class="chip">'+ic('youtube')+tr('YouTube · 100 al azar','YouTube · 100 at random')+'</button>':'')+
    '<small role="status" id="shareQueueStatus" hidden></small>':'')+
   (code?'':'<button id="orbitMedia" class="chip">'+ic('film')+tr('Imagen o video para redes','Social image or video')+ic('next')+'</button>')+'</div>');
  if(queueSize){
   const prepare=shuffle=>prepareSharedQueue(orbitVideoTracks(ranked,shuffle),queueSize);
   $('shareYouTubeQueue').onclick=()=>prepare(false);
   if(choose)$('randomOrbitQueue').onclick=()=>prepare(true);
  }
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

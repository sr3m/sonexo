function settings(){
 const orbit=typeof myOrbit!=='undefined'&&myOrbit.active;
 const atlas=!!graph?.atlas,disc=mode==='tracks';
 const languages={
  any:tr('General · cualquier idioma','General · any language'),
  same:tr('Mismo idioma que la canción','Same language as the song'),
  es:tr('Español','Spanish'),en:tr('Inglés','English'), 'es-en':tr('Español o inglés','Spanish or English')
 };
 const languageOptions=songFilters.map(id=>'<option value="'+id+'">'+languages[id]+'</option>').join('');
 const languageControl='<div class="songFilter"><label for="songFilter">'+tr('Idioma de las canciones afines','Language of similar songs')+'</label>'+
  '<select id="songFilter" aria-describedby="songFilterHint">'+languageOptions+'</select>'+
  '<small id="songFilterHint" aria-live="polite"></small></div>';
 const artistControl='<div class="artistFilter"><label><input type="checkbox" role="switch" id="otherArtist" aria-describedby="otherArtistHint"> '+
  tr('Otro artista','Different artist')+'</label><small id="otherArtistHint">'+
  tr('El mapa y Affinity Loop esperan a que escuches a otros 10 artistas distintos antes de repetir uno.',
   'The map and Affinity Loop wait until you hear 10 other distinct artists before repeating one.')+'</small></div>';
 const presets={
  original:{label:tr('Original','Original'),values:defaultWeights,
   hint:tr('Combina estilo, género, ritmo y progresión armónica.','Balances style, genre, rhythm and chord progression.')},
  rhythm:{label:tr('Ritmo','Rhythm'),
   values:{style:50,genre:45,tempo:100,lyrics:10,era:5,chords:10,progression:20,structure:30},
   hint:tr('Prioriza canciones con un tempo parecido.','Favors songs with a similar tempo.')},
  harmony:{label:tr('Armonía','Harmony'),
   values:{style:35,genre:25,tempo:20,lyrics:5,era:5,chords:85,progression:100,structure:60},
   hint:tr('Da más peso a las progresiones, los acordes y la estructura.','Emphasizes chord progressions, chord sequences and song structure.')},
  lyrics:{label:tr('Letra','Lyrics'),
   values:{style:35,genre:40,tempo:15,lyrics:100,era:10,chords:10,progression:20,structure:10},
   hint:tr('Compara las letras disponibles de las canciones cercanas. Si faltan, usa los temas del catálogo.','Compares available lyrics for nearby songs. Falls back to catalog themes if needed.')},
  style:{label:tr('Estilo','Style'),
   values:{style:100,genre:85,tempo:25,lyrics:10,era:15,chords:10,progression:20,structure:10},
   hint:tr('Destaca los instrumentos, el estilo y el género.','Highlights instruments, style and genre.')},
  manual:{label:tr('Manual','Manual'),
   hint:tr('Ajusta cada criterio de 0 a 100. El 0 lo desactiva.','Set each weight from 0 to 100. Zero turns it off.')}
 };
 const buttons=Object.entries(presets).map(([key,p])=>
  '<button type="button" data-preset="'+key+'" aria-pressed="false">'+p.label+'</button>').join('');
 const sliders=Object.entries(criterionLabels).map(([k,name])=>
  '<label class="slider"><span>'+name+'<output id="n'+k+'">'+weights[k]+'</output></span><input aria-label="'+name+'" type="range" min="0" max="100" data-w="'+k+'" value="'+weights[k]+'"></label>').join('');
 const title=tr('Afinidad musical','Musical affinity');
 const intro=orbit?tr('Estos ajustes se comparten con el mapa. Affinity Loop los usará en el próximo salto de tu órbita.',
  'These settings also apply to the map. Affinity Loop will use them for the next song in your orbit.'):atlas?(mode==='genres'
  ?tr('Estos ajustes afectan la comparación de canciones. El mapa de géneros usa las categorías de Apple Music y la clasificación editorial de cada pista.','These settings affect song comparisons. The genre map uses Apple Music categories and editorial labels for individual recordings.')
  :tr('Elige qué pesa más al comparar las canciones de cada artista.','Choose what matters most when comparing songs by different artists.'))
  :disc?tr('Elige qué pesa más al buscar canciones similares para cada pista.','Choose what matters most when finding similar songs for each track.')
  :cur.t?tr('Elige qué pesa más al ordenar las canciones.','Choose what matters most when ranking songs.')
  :tr('Elige qué pesa más al ordenar los álbumes. El tempo del álbum es la mediana de sus pistas con datos.','Choose what matters most when ranking albums. Album tempo is the median tempo of tracks with available data.');
 const animate=reduced.matches?tr('Movimiento reducido por el dispositivo','Your device limits motion'):tr('Animar el fondo y las conexiones','Animate the background and connections');
 let info='',results='';
 if(!atlas&&!orbit){
  const profiles=harmony.profiles(cur);
  const evidence=cur.t
   ?profiles.length?[profiles[0].chords,profiles[0].form].filter(Boolean).map(esc).join(' · '):tr('Esta canción aún no tiene ficha.','This song has no composition profile yet.')
   :profiles.length+tr(' de ',' of ')+cur.a.tracks.length+tr(' pistas con ficha.',' tracks have a composition profile.');
  const composition='<p class="compositionNote"><strong>'+evidence+'</strong><br>'+tr(
   'La secuencia compara los acordes en orden. La progresión reconoce cambios de tono. La estructura compara las secciones. En <b>Comparar</b> puedes completar las fichas.',
   'Chord sequence compares chords in order. Progression recognizes the same pattern in different keys. Structure compares song sections. Add missing profiles in <b>Compare</b>.')+'</p>';
  const rule=tr('La estrella llena requiere un mínimo del 50 % y al menos dos criterios musicales. La época solo ayuda a ordenar.',
   'A solid star requires at least 50% affinity and two musical criteria. Era only affects the ranking.')+
   (cur.t?tr(' El contorno indica que hay pocos datos para respaldar la afinidad.',
    ' An outline indicates limited evidence for the match.'):'');
  const extra=cur.t?'<h3>'+tr('Escuchas en común','Played together')+'</h3><p>'+
   tr('Explora otras grabaciones que aparecen en las mismas sesiones de escucha según ListenBrainz.','Explore other recordings that appear in the same listening sessions on ListenBrainz.')+
   '</p><button id="social" class="chip">'+ic('earth')+tr('Explorar con ListenBrainz','Explore with ListenBrainz')+'</button><h3>'+tr('Afinidad acústica','Acoustic affinity')+'</h3><p>'+
   tr('Reordena las sugerencias de ListenBrainz con datos de ritmo, dinámica y tonalidad de AcousticBrainz. Solo se muestran coincidencias que tengan mediciones comparables.',
    'Rank ListenBrainz suggestions by rhythm, dynamics and key using AcousticBrainz data. Only matches with comparable measurements are shown.')+
   '</p><button id="sound" class="chip">'+ic('disc')+tr('Comparar sonido','Compare sound')+'</button>':'';
  info='<p>'+rule+'</p>'+composition+extra;
  const count=active.length;
  const countLabel=disc?(count===1?tr('pista','track'):tr('pistas','tracks')):(count===1?tr('conexión directa','direct connection'):tr('conexiones directas','direct connections'));
  const rows=active.map(({v,reasons},i)=>'<button class="result detailRow" data-num="'+i+'">'+picture(v.a)+'<span class="desc"><b>'+esc(v.title)+'</b><small>'+esc(v.artist)+'</small><small class="whyText">'+esc(reasons.slice(0,3).map(musicTerm).map(cap).join(' · '))+'</small></span></button>').join('');
  results='<div class="meta"><strong>'+count+' '+countLabel+'</strong><span>'+(mode==='sound'?'AcousticBrainz':mode==='community'?'ListenBrainz':title)+'</span></div>'+rows;
 }
 showPanel(orbit?tr('Ajustar afinidad','Adjust affinity'):tr('Conexiones','Connections'),'tune','<div class="instructions prefs"><h3>'+title+'</h3><p>'+intro+'</p>'+artistControl+
  '<div class="affinityPresets" role="group" aria-label="'+tr('Modos de afinidad','Affinity modes')+'">'+buttons+'</div>'+
  '<p id="presetHint" aria-live="polite"></p>'+languageControl+'<div class="weightGrid">'+sliders+'</div>'+
  '<div class="actions"><button id="apply" class="primary">'+(orbit?tr('Aplicar','Apply'):tr('Aplicar al mapa','Apply to map'))+'</button><button id="defaults">'+tr('Restablecer','Reset')+'</button></div>'+
  '<label class="motionPref"><input type="checkbox" id="moveMesh" '+(motion.enabled?'checked ':'')+(reduced.matches?'disabled':'')+'> '+animate+'</label>'+
  info+'</div>'+results);
 $('moveMesh').onchange=e=>motion.setEnabled(e.target.checked);
 const filter=$('songFilter'),artist=$('otherArtist');
 artist.checked=affinityOtherArtist;
 function explainLanguage(){
  let hint='';
  if(filter.value!=='any'){
   hint=tr('Usamos la letra y los datos del catálogo. El título por sí solo no determina el idioma. Se omiten instrumentales y temas sin idioma identificado.',
    'Uses lyrics and catalog data. Titles alone do not determine the language. Instrumentals and songs with unknown language are omitted.');
   if(filter.value==='same'&&!orbit&&!atlas&&cur.t&&['','zxx'].includes(songLanguage(cur,true))){
    hint=tr('No identificamos el idioma de esta canción. Elige otro filtro para ver sugerencias.',
     'This song’s language is unknown. Choose another filter to see suggestions.');
   }
  }
  $('songFilterHint').textContent=hint;
 }
 filter.value=affinityLanguage;
 filter.onchange=explainLanguage;
 explainLanguage();
 const inputs=panel.querySelectorAll('input[data-w]'),options=panel.querySelectorAll('[data-preset]');
 // Los valores del panel son un borrador hasta que se confirma con Aplicar.
 const current=Object.keys(presets).find(key=>{
  const values=presets[key].values;
  return values&&Object.keys(defaultWeights).every(k=>weights[k]===values[k]);
 });
 let selected;
 function select(key){
  const {values,hint}=presets[key];
  if(values)inputs.forEach(el=>{
   const k=el.dataset.w;
   el.value=values[k];$('n'+k).textContent=el.value;
  });
  if(selected===key)return;
  selected=key;
  options.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.preset===key)));
  $('presetHint').textContent=hint;
 }
 options.forEach(btn=>btn.onclick=()=>select(btn.dataset.preset));
 inputs.forEach(el=>el.oninput=()=>{$('n'+el.dataset.w).textContent=el.value;select('manual')});
 select(read('affinityPreset','')==='manual'?'manual':current||'manual');
 $('defaults').onclick=()=>{select('original');filter.value='any';artist.checked=false;explainLanguage()};
 $('apply').onclick=()=>{
  const vals={...defaultWeights};
  inputs.forEach(el=>vals[el.dataset.w]=+el.value);
  if(!Object.values(vals).some(Boolean)){notify(tr('Elige al menos un criterio.','Choose at least one criterion.'));return}
  const before=weights,previousLanguage=affinityLanguage,previousArtist=affinityOtherArtist;
  const onlyArtist=artist.checked!==affinityOtherArtist&&filter.value===previousLanguage&&
   Object.keys(vals).every(k=>vals[k]===before[k]);
  const refresh=!onlyArtist||(!orbit&&!atlas&&cur.t&&mode==='style'&&!trail[at]?.selection);
  if(refresh){
   weights=vals;affinityLanguage=validSongFilter(filter.value);
  }
  affinityOtherArtist=artist.checked;
  const candidates=!refresh||atlas?null:disc?albumTracks(cur.a):keepOrigin(cur,mapMatches(cur),trail[at]?.origin);
  if(!onlyArtist&&!orbit&&!atlas&&!disc&&!candidates.some(m=>m.linked!==false)&&affinityLanguage==='any'&&previousLanguage==='any'&&
     (!affinityOtherArtist||!related(cur).some(m=>m.linked))){
   affinityOtherArtist=previousArtist;
   weights=before;notify(tr('Faltan datos para estos criterios. Prueba a incluir el estilo.','Not enough data for these criteria. Try including style.'),3500);return
  }
  save('affinityOtherArtist',affinityOtherArtist);
  save('weights',weights);save('affinityPreset',selected);save('affinityLanguage',affinityLanguage);
  dismiss();
  if(refresh){
   ++renderId;suggestionCache=null;
   if(atlas)draw(false);
   else{
    if(trail[at])delete trail[at].selection;
    mode=disc?'tracks':'style';active=candidates;if(disc&&!orbit)fit();draw(!orbit);
   }
   if(orbit)myOrbit.refresh(myOrbit.snapshot());
  }
  refreshLoopAffinity();
 };
 if($('sound'))$('sound').onclick=()=>{dismiss();compareSound()};
 if($('social'))$('social').onclick=()=>{dismiss();listen(++renderId,true)};
 panel.querySelectorAll('[data-num]').forEach(el=>{
  const v=active[+el.dataset.num].v;
  el.onclick=ev=>chooseRow(ev,v,()=>go(v));
  if(!v.t)el.ondblclick=ev=>doubleCover(ev,v);
 });
}
function topMatch({preserve=false,selectedSong,focusedId}={}){
 const shown=branchRow(graph,graph.leader);
 if(!shown)return;
 const guided=graph.guided;
 const p=leaderMatch(graph,shown);
 const relative=!qualifies(p);
 if(!guided&&relative&&(!cur.t||graph.atlas||!directSongMatch(p)))return;
 if(graph.atlas&&!graph.artistTree)return inspectArtistMatch(p);
 const from=graph.records[p.parent]?.v||cur,v=p.v;
 const affinity=p!==shown?(p.percent==null?tr('Sin datos de afinidad','No affinity data'):affinityPercentLabel(p.percent,false)):
  branchDetails(graph,graph.leader).affinity;
 const acoustic=Number.isFinite(p.seedBpm);
 function loopNote(){
  if(!from.t||p.parent!==-1||graph.atlas)return '';
  if(guided){
   if(graph.manualNext)return '<p>'+tr('Elegiste esta canción para la cola.','You queued this song.')+'</p>';
   const best=graph.records[graph.leaders[0]];
   return best&&best!==p?'<p>'+esc(best.v.title)+' · '+loopSkipReason(from,best,loopVisited)+'</p>':'';
  }
  if(loopOn)return '';
  // Solo al abrir la ficha. Usar el mismo historial y las mismas conexiones
  // que al pulsar ∞ sin iniciar una sesión ni ampliar el catálogo.
  const heard=recentRecordings();
  const direct=loopDirect(from);
  const t=nextInLoop(from,heard,loopUnavailable,direct,true);
  if(t?.id===v.id)return '<p>'+tr('Será la siguiente si activas Affinity Loop.','This song will play next if you enable Affinity Loop.')+'</p>';
  const why=loopSkipReason(from,p,heard);
  if(!t)return '<p>'+why+' '+tr('Al activar Affinity Loop se buscará en el catálogo.','Affinity Loop will search the catalog when enabled.')+'</p>';
  const destination=direct.find(row=>row.v===t);
  const percent=destination?' · '+mapPercent(destination,from)+'%':'';
  const label=tr('Si activas Affinity Loop','If you enable Affinity Loop');
  return '<p><b>'+label+'</b> · '+esc(t.title)+' · '+esc(t.artist)+percent+'<br>'+why+'</p>';
 }
 // Comparar cada alternativa con el origen de esta rama, incluso cuando la
 // estrella pertenece a una pista del álbum o a un nivel exterior del mapa.
 const identity=t=>t.t?affinityKey(t):recordingKey({...t,t:t.title})||keyOf(t);
 const excluded=new Set([identity(from),identity(v),identity(cur)]);
 const alternatives=[];
 function collect(rows,outside=false){
  for(const row of rows){
   const t=row.v;
   if(!t||!!t.t!==!!v.t||row.number||row.linked===false||!allowsSong(from,t))continue;
   const key=identity(t);
   if(excluded.has(key))continue;
   // AcousticBrainz usa mediciones de 0 a 1. Las escuchas de ListenBrainz
   // se vuelven a evaluar con el modelo local, como en la ficha del mapa.
   if(acoustic!==Number.isFinite(row.seedBpm))continue;
   const stored=acoustic||directSongMatch(row);
   const candidate=stored?row:match(from,t,true);
   const percent=stored?mapPercent(row,from):candidate.percent;
   if(candidate.linked===false||!Number.isFinite(percent)||!(candidate.score>0))continue;
   if(outside&&candidate.score>p.score)continue;
   excluded.add(key);
   const {score,criteria,reasons,catalogOnly,assessed,lyricsRevision}=candidate;
   alternatives.push({v:t,percent,score,criteria,reasons,catalogOnly,assessed,lyricsRevision});
  }
 }
 const group=(mode==='genres'||mode==='artists')&&trail[at]?.selection?.group;
 if(group){
  collect(affinityGroups(from,mode,active).find(g=>g.key===group.key)?.matches||[],true);
 }else{
  const direct=p.parent===-1&&graph.bands?.[0];
  collect(direct?direct.map(i=>graph.records[i]):graph.records.filter(row=>row.parent===p.parent));
  // En pantallas pequeñas también caben en la ficha las conexiones de
  // la misma selección que no entraron en el mapa. No cambiar la cola.
  if(p.parent===-1&&(!from.t||mode==='style'&&direct&&direct.length<active.length&&
     !graph.guided&&!graph.arrival&&alternatives.length<5))collect(active,true);
  if(!acoustic&&(!from.t||p.parent>=0)&&alternatives.length<5)collect(related(from,Math.max(32,albums.length)),true);
 }
 const next=alternatives.sort((a,b)=>b.score-a.score).slice(0,5);
 const rows=next.map(({v:t,percent},i)=>'<button class="result affinityOption" data-alternative="'+i+'">'+picture(t.a)+
  '<span class="desc"><b>'+esc(t.title)+'</b><small>'+esc(t.artist)+'</small></span>'+
  '<span class="mixAffinity"><b>'+percent+'%</b> <small>'+tr('de afinidad','affinity')+'</small></span></button>').join('');
 const more=rows?'<div class="meta"><strong>'+tr('Siguientes afinidades','More matches')+'</strong></div>'+rows:'';
 const origin=from.t?tr('Canción de origen','Source song'):tr('Álbum de origen','Source album');
 const basis=p.depth?tr('de este nivel','at this level'):graph.disc?tr('entre las sugerencias de las pistas','among the track recommendations')
  :tr('entre las conexiones directas','among direct connections');
 const title=guided?tr('Siguiente','Up next'):tr('Mayor afinidad','Best match');
 const explanation=guided?tr('La estrella indica la canción que sonará a continuación en Affinity Loop.',
  'The star marks the song that will play next in Affinity Loop.'):
  tr('La estrella indica la mayor afinidad ','The star marks the best match ')+basis+
  tr('. Las líneas más gruesas y luminosas indican mayor afinidad.','. Thicker, brighter lines indicate closer matches.');
 function detail(row){
  const {v,criteria=[],reasons=[]}=row;
  const percent=row===p?affinity:affinityPercentLabel(row.percent,acoustic);
  const metadata=row.catalogOnly?'<p>'+tr('Estimación basada en el estilo y el género de dos lanzamientos del catálogo.','Estimate based on the style and genre of two catalog releases.')+'</p>':'';
  const matches=criteria.map(k=>criterionLabels[k].toLowerCase()).join(' · ');
  const count=criteria.length===1?tr('1 criterio en común','1 shared criterion'):
   criteria.length+tr(' criterios en común',' shared criteria');
  const enabled=Object.values(weights).filter(Boolean).length;
  const coverage=!acoustic&&row.lyricsRevision!=null&&row.assessed<enabled?
   tr('Hay datos para comparar '+row.assessed+' de los '+enabled+' criterios activos.',
    'Data is available for '+row.assessed+' of the '+enabled+' active criteria.'):'';
  const limited=row===p&&relative?tr('La estrella de contorno indica que la evidencia es limitada.',
   'The outlined star indicates limited evidence.'):'';
  const evidence=coverage||limited?'<p>'+[coverage,limited].filter(Boolean).join(' ')+'</p>':'';
  const why=reasons.map(musicTerm).map(cap).map(x=>'<span>'+esc(x)+'</span>').join('');
  const action=phoneTabs?.matches?tr('Ver en el mapa','View on map'):v.t?tr('Explorar canción','Explore song'):tr('Explorar álbum','Explore album');
  return '<div class="hero">'+picture(v.a)+'<div><h3 tabindex="-1">'+esc(v.title)+'</h3><p>'+esc(v.artist)+'</p><strong class="bestPercent">'+esc(percent)+'</strong></div></div>'+
   (row===p?loopNote():'')+evidence+(matches?'<p><b>'+count+'</b><br>'+esc(cap(matches))+'</p>':'')+'<div class="pills">'+why+'</div><div class="panelBtns">'+(v.t?sampleButton(v):'')+
   '<button class="primary" id="followBest">'+ic('map')+action+'</button>'+queueNextButton(v)+'</div>'+metadata+
   (row===p?'':'<button class="smallLink" id="returnBest">'+(guided?tr('Volver a la siguiente canción','Back to the next song'):
    tr('Volver a la mayor afinidad','Back to best match'))+'</button>');
 }
 const body='<div class="instructions affinity"><p>'+origin+'</p><h3>'+esc(from.title)+'</h3><p>'+esc(from.artist)+'</p>'+
  '<div id="affinityDetail" data-panel-video>'+detail(p)+'</div>'+more+'<p>'+explanation+'</p>'+
  '<button class="smallLink" id="changeWeights">'+tr('Ajustar afinidad','Adjust affinity')+'</button></div>';
 showPanel(title,'star',body,{preserve});
 const explore=t=>go(t,true,null,false,!!from.t===!!t.t?from:null);
 function bindActions(row){
  if(row.v.t)panel.querySelector('.sample').sampleItem=row.v;
  const queueAction=panel.querySelector('.queueSong');
  if(queueAction)queueAction.onclick=()=>{dismiss();toggleQueuedNext(row.v)};
  $('followBest').onclick=()=>explore(row.v);
  if(row!==p)$('returnBest').onclick=()=>select(p);
 }
 // Conservar el origen y la lista al comparar. Solo «Ver en el mapa» navega.
 const options=panel.querySelectorAll('[data-alternative]');
 let selected=p;
 function select(row,focus=true){
  selected=row;
  const box=$('affinityDetail');
  $('panelTitle').innerHTML=ic('star')+esc(row===p?title:tr('Afinidad','Affinity'));
  box.innerHTML=detail(row);
  options.forEach(el=>el.setAttribute('aria-pressed',String(next[+el.dataset.alternative]===row)));
  bindActions(row);
  loadArt(box);syncPlayer();
  if(!focus)return;
  $('details').scrollTop=0;
  box.querySelector('h3').focus({preventScroll:true});
 }
 bindActions(p);
 options.forEach(el=>{
  const row=next[+el.dataset.alternative];
  if(phoneTabs?.matches)el.setAttribute('aria-pressed','false');
  el.onclick=()=>phoneTabs?.matches?select(row):explore(row.v);
 });
 // Si llega una letra mientras la ficha está abierta, conservar la
 // alternativa elegida a mano y el foco, y actualizar la clasificación.
 const net=graph;
 $('affinityDetail').refreshMatch=(previous=graph)=>{
  if(previous!==net||graph.root!==net.root)return;
  if(!branchRow(graph,graph.leader))return dismiss();
  const focus=document.activeElement;
  const option=next[focus?.dataset?.alternative];
  const control=['.sample','.queueSong','h3'].find(selector=>focus?.matches('#affinityDetail '+selector));
  topMatch({preserve:true,selectedSong:selected===p?undefined:selected.v,focusedId:option?.v.id});
  if(focus?.id)$(focus.id)?.focus({preventScroll:true});
  else if(control)$('affinityDetail').querySelector(control)?.focus({preventScroll:true});
 };
 // Seguir mostrando la comparación elegida aunque salga de las cinco
 // alternativas. No sustituir a la ganadora ni alterar el orden de la lista.
 if(selectedSong&&selectedSong.id!==p.v.id){
  const prior=next.find(row=>row.v.id===selectedSong.id);
  if(prior)select(prior,false);
  else if(mode==='style'&&from.t&&allowsSong(from,selectedSong)){
   const updated=match(from,selectedSong,true);
   if(updated.percent!=null)select(updated,false);
  }
 }
 if(focusedId)(options[next.findIndex(row=>row.v.id===focusedId)]||$('affinityDetail').querySelector('h3'))?.focus({preventScroll:true});
 $('changeWeights').onclick=settings;
}
$('bestMatch').onclick=topMatch;

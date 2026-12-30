const defaultWeights={style:95,genre:90,tempo:60,lyrics:20,era:8,chords:30,progression:75,structure:18};
function initialWeights(){
 const previous={style:75,genre:55,tempo:42,lyrics:35,era:23,chords:24,progression:36,structure:22};
 const saved=read('weights',{});
 const keys=Object.keys(previous);
 if(Object.keys(saved).length===keys.length&&keys.every(k=>saved[k]===previous[k])){
  save('weights',defaultWeights);
  return {...defaultWeights};
 }
 return {...defaultWeights,...saved};
}
let weights=initialWeights();
// Este filtro decide qué canciones se pueden recomendar. No añade puntos
// al comparar dos obras ni altera el idioma de la interfaz o la búsqueda.
const songFilters=['any','same','es','en','es-en'];
function validSongFilter(value){return songFilters.includes(value)?value:'any'}
let affinityLanguage=validSongFilter(read('affinityLanguage','any'));
// Los diez últimos artistas distintos, por orden de escucha. Una repetición
// manual vuelve a colocar al artista al final sin liberar otro puesto.
let affinityOtherArtist=read('affinityOtherArtist',false)===true;
const artistLimit=10,artistWindow=new Set();
function rememberArtist(artist){
 if(!artist)return;
 artistWindow.delete(artist);
 artistWindow.add(artist);
 if(artistWindow.size>artistLimit)artistWindow.delete(artistWindow.values().next().value);
}
// Las claves de grabación ya están en orden de última reproducción.
// No guardar otra lista ni contar solicitudes fallidas o mapas visitados.
{
 const keys=read('heardKeys');
 if(Array.isArray(keys))for(const key of keys){
  if(typeof key==='string'&&key.includes('|'))rememberArtist(key.slice(0,key.indexOf('|')));
 }
}
function otherArtist(seed,v){
 const from=primaryArtistKey(seed),to=primaryArtistKey(v);
 return !!(from&&to&&from!==to&&!artistWindow.has(to));
}
// También se puede explorar sin reproducir. Usar los centros de la ruta
// actual para el mapa, sin convertir una visita en una escucha del bucle.
function mapArtistFilter(seed){
 if(!affinityOtherArtist||!seed?.t)return null;
 const from=primaryArtistKey(seed);
 const centers=new Set([from]);
 if(typeof trail!=='undefined'&&trail[at]?.v?.id===seed.id){
  for(let i=at-1;i>=0&&centers.size<artistLimit;i--){
   const v=trail[i].v;
   if(v?.t)centers.add(primaryArtistKey(v));
  }
 }
 return v=>{
  const artist=primaryArtistKey(v);
  return !!(from&&artist)&&!centers.has(artist)&&!artistWindow.has(artist);
 };
}
// Comparar con la pista que suena, incluso cuando una luna pertenece a
// otro planeta. Una sola pasada, sin ordenar ni guardar una matriz.
function bestOtherArtist(seed,songs,available,accept=v=>otherArtist(seed,v)){
 const left=prepareSong(seed);
 let best,highest=0;
 for(const v of songs){
  if(!accept(v)||!available(v))continue;
  const score=songScore(left,prepareSong(v));
  if(score>highest){highest=score;best=v}
 }
 return best;
}
function allowsSong(seed,v){
 if(!genreCompatible(seed,v))return false;
 if(affinityLanguage==='any')return true;
 // Para un álbum mixto basta una pista válida. Su ficha y su lista de
 // canciones siguen completas aunque se filtren las recomendaciones.
 if(!v.t)return !!v.a?.tracks?.some(t=>t&&allowsSong(seed,branchItem(v.a,t)));
 const lang=songLanguage(v,true);
 if(!lang||lang==='zxx')return false;
 if(affinityLanguage==='same'){
  if(seed.t)return songLanguage(seed,true)===lang;
  return !!seed.a?.tracks?.some(t=>t&&songLanguage(branchItem(seed.a,t),true)===lang);
 }
 return affinityLanguage==='es-en'?lang==='es'||lang==='en':lang===affinityLanguage;
}
const criterionLabels={
 get style(){return tr('Estilo e instrumentos','Style and instruments')},
 get genre(){return tr('Género','Genre')},
 get lyrics(){return tr('Letra','Lyrics')},
 get tempo(){return tr('Ritmo y tempo','Rhythm and tempo')},
 get era(){return tr('Época','Era')},
 get chords(){return tr('Secuencia de acordes','Chord sequence')},
 get progression(){return tr('Progresión armónica','Chord progression')},
 get structure(){return tr('Estructura','Structure')},
};
// El umbral se evalúa en match(), antes de incorporar puntuaciones externas.
// El proveedor puede usar otra escala, por ejemplo de 0 a 1.
function qualifies(row){
 return row?.starEligible===true&&row.criteria.length>=2&&row.linked!==false&&row.score>0&&!row.number;
}
// La evidencia decide el relleno de la estrella y desempata puntuaciones
// idénticas. Comparar antes de redondear el porcentaje que verá el usuario.
function compareSongScores(a,b){
 return b.score-a.score||Number(b.starEligible===true)-Number(a.starEligible===true);
}
// La escala interna va de 0 a 24. Absorber solo el error de coma flotante
// en medias unidades para que mapa y comparador redondeen igual.
function scorePercent(score){
 return Math.round(100*score/24+1e-12);
}
// El metal y el rock comparten guitarras y a veces una categoría superior.
// En modo de alta afinidad de género un parentesco tan amplio no basta.
// Al bajar el control se vuelve a permitir explorar entre géneros.
const genericInstruments=new Set(['guitarras','guitarra','bajo','piano','percusión','sintetizadores']);
// Una etiqueta general de rock alternativo no equivale a compartir una
// escena concreta. Usar también las etiquetas de Apple y MusicBrainz.
const genreProfiles=new WeakMap();
function genreProfile(v,features){
 const a=v.a,recording=v.t&&(a.storeGenres||a.trackGenres)&&(features||traits(v));
 const source=recording||a;
 const cached=genreProfiles.get(source);
 if(cached!==undefined)return cached;
 const labels=recording?[...recording.genre,...recording.tags.map(clean)]:[...musicalGenres(a),...(a.tags||[])].map(clean);
 const metal=labels.some(t=>/\b(?:metal(?:core)?|deathcore|djent|post hardcore|deathmetal|blackmetal|hardcore punk)\b/.test(t));
 const latinRock=labels.some(t=>/\b(?:rock latino|latin rock|rock en espanol|rock y alternativo|rock en tu idioma)\b/.test(t));
 const profile=metal?'metal':latinRock?'latin-rock':'';
 genreProfiles.set(source,profile);
 return profile;
}
function genreCompatible(v,w){
 return weights.genre<70||!v?.a||!w?.a||genreProfile(v)===genreProfile(w);
}
// Compartir los alias y las relaciones directas del árbol sin crear
// nodos de interfaz. Mantener los nombres publicados en el comparador.
let affinityAliases;
// Los perfiles editoriales de metal conservan su especialidad aunque
// la tienda solo publique la familia para la otra grabación.
const parentGenres=new Map([['metalcore','metal'],['metal alternativo','metal'],['metal progresivo','metal']]);
function affinityGenre(label){
 if(!affinityAliases){
  affinityAliases=new Map();
  defineGenreTree((parent,...groups)=>{
   for(const group of groups){
    const names=Array.isArray(group)?group:[group];
    const key=clean(names[0]);
    for(const name of names)affinityAliases.set(clean(name),key);
    if(parent&&clean(parent)!=='musica latina')parentGenres.set(key,clean(parent));
   }
  });
 }
 const key=clean(label);
 if(/^salsa (?:y )?tropical$/.test(key))return 'musica tropical';
 return affinityAliases.get(key)||key;
}
// Una categoría única puede ser menos precisa que la otra ficha. Dar
// medio acierto por un solo nivel, sin conectar hermanos ni regiones.
function genreFamily(a,b){
 if(a.length!==1&&b.length!==1)return false;
 // La categoría Alternative de la tienda abarca varias ramas. No es
 // un sinónimo exacto de ninguna de ellas.
 if(a[0]==='alternative'&&a.length===1&&b.some(alternativeGenre)||
    b[0]==='alternative'&&b.length===1&&a.some(alternativeGenre))return true;
 for(const key of a)if(parentGenres.has(key)&&b.includes(parentGenres.get(key)))return true;
 for(const key of b)if(parentGenres.has(key)&&a.includes(parentGenres.get(key)))return true;
 return false;
}
function alternativeGenre(key){
 return key==='rock alternativo'||key==='indie rock'||key==='indie pop';
}
// La etiqueta que ya engloba un género más preciso no constituye una
// segunda coincidencia completa. No añadir géneros que no consten en la ficha.
const genreVectors=new WeakMap();
function genreVector(labels){
 const cached=genreVectors.get(labels);
 if(cached)return cached;
 const ancestors=new Set();
 for(const label of labels){
  for(let p=parentGenres.get(label);p;p=parentGenres.get(p))ancestors.add(p);
 }
 const values=new Map();
 let norm=0;
 for(const label of labels){
  const value=labels.length>1&&label==='musica latina'?.25:ancestors.has(label)?.75:1;
  values.set(label,value);
  norm+=value*value;
 }
 const result={values,norm};
 genreVectors.set(labels,result);
 return result;
}
function genreSimilarity(a,b){
 const x=genreVector(a),y=genreVector(b);
 let dot=0;
 for(const label of a)dot+=x.values.get(label)*(y.values.get(label)||0);
 return 2*dot/(x.norm+y.norm);
}
function traits(v){
 const a=v.a,title=v.t&&(a.storeGenres||a.trackGenres)?clean(v.t):'';
 const store=a.storeGenres?.[title],recording=a.trackGenres?.[title];
 if(v.features&&v.features.store===store&&v.features.recording===recording)return v.features;
 const labels=musicalGenres(a,v.t),genre=unique(labels.map(affinityGenre).filter(Boolean));
 const themes=lyricalThemes(a,v.t);
 // Las copias del historial pueden incluir etiquetas inferidas con reglas
 // antiguas. Recalcularlas desde la categoría publicada para esta pista.
 const inferred=a.origin==='apple'&&!a.profileGenres&&!!(store||a.storeGenre);
 const styles=inferred?(typeof storeStyles==='function'?storeStyles(labels[0]):[]):a.tags;
 // En un disco mixto, los géneros de otras pistas tampoco cuentan como estilo.
 const excluded=v.t?[...genre,...musicalGenres(a).map(affinityGenre)]:genre;
 const tags=unique(styles.filter(t=>t&&t!=='otros'&&!excluded.includes(affinityGenre(t))));
 return v.features={genre,themes,tags,inferred,store,recording,who:clean(v.artist)};
}
function dice(a,b,common){
 if(!a.length||!b.length)return null;
 let count=0;
 for(const tag of a)if(b.includes(tag)){
  count++;
  if(common)common.push(tag);
 }
 return 2*count/(a.length+b.length);
}
// Entrenar solo con la edición incluida, antes de las búsquedas y sin
// historiales. Las importaciones nuevas se proyectan en el mismo espacio.
function descriptorModel(documents,expand=false){
 const counts=new Map(),pairs=new Map();
 for(const row of documents)for(const label of row){
  counts.set(label,(counts.get(label)||0)+1);
  if(!expand)continue;
  if(!pairs.has(label))pairs.set(label,new Map());
  const near=pairs.get(label);
  for(const other of row)if(other!==label)near.set(other,(near.get(other)||0)+1);
 }
 const size=documents.length;
 // Exceso de P(y|x) sobre P(y), con cuatro observaciones de regularización.
 // Una única aparición conjunta no basta para relacionar dos descriptores.
 for(const [label,near] of pairs)for(const [other,n] of near){
  const expected=counts.get(label)*counts.get(other)/size;
  if(n<2||n<=expected)near.delete(other);
  else near.set(other,(n-expected)/(counts.get(label)+4));
 }
 const cache=new WeakMap();
 function vector(labels){
  const stored=cache.get(labels);
  if(stored)return stored;
  const entries=new Map();
  for(const label of labels){
   entries.set(label,1);
   // Si varias etiquetas sugieren el mismo rasgo, conservar solo el
   // indicio más fuerte. Una observación directa siempre vale más.
   const near=pairs.get(label);
   if(near)for(const [other,value] of near)if(value>(entries.get(other)||0))entries.set(other,value);
  }
  // TF-IDF binario para etiquetas editoriales. En perfiles, la raíz
  // cuadrada hace que cada peso entre una sola vez en la norma al cuadrado.
  // Orden fijo para la simetría numérica.
  const keys=[...entries.keys()].sort();
  let norm=0;
  for(const label of keys){
   const idf=1+Math.log((size+1)/(1+(counts.get(label)||1)));
   const value=expand?Math.sqrt(entries.get(label)*idf):idf;
   entries.set(label,value);
   norm+=value*value;
  }
  const row={keys,entries,norm};
  cache.set(labels,row);
  return row;
 }
 return (a,b)=>{
  if(!a.length||!b.length)return null;
  const x=vector(a),y=vector(b);
  let dot=0;
  for(const key of x.keys)dot+=x.entries.get(key)*(y.entries.get(key)||0);
  return Math.min(1,dot/Math.sqrt(x.norm*y.norm));
 };
}

const songModel=(()=>{
 const tags=[],themes=[];
 for(const a of SEED){
  tags.push(traits(item(a)).tags);
  for(const t of a.tracks){
   const labels=lyricalThemes(a,t);
   if(labels.length)themes.push(labels);
  }
 }
 return {style:descriptorModel(tags),lyrics:descriptorModel(themes),
  profile:descriptorModel([...trackTags.values()],true)};
})();

// Una misma escala en la red y el comparador. Si faltan datos se excluye
// el criterio tanto del numerador como del denominador.
function match(v,w,details=false,words=null){
 return evaluateMatch(v,w,'full',details,words);
}
// Para ordenar miles de candidatos solo se necesita la puntuación de
// los vínculos válidos. Reservar listas y explicaciones para los elegidos.
function linkedScore(v,w){
 return evaluateMatch(v,w,'score');
}
// Preparar una vez por tanda síncrona, sin guardar una matriz de parejas.
// Cada nueva tanda recoge los filtros, letras y fechas de ese momento.
function prepareSong(v){
 const features=traits(v);
 return {v,title:affinityKey(v),genre:weights.genre>=70?genreProfile(v,features):'',
  traits:features,year:releaseYear(v.a,v.t),
  lyrics:weights.lyrics&&typeof lyricVector==='function'?lyricVector(v):null};
}
function songScore(left,right,filter=true){
 if(left.title===right.title||left.genre!==right.genre||
    filter&&affinityLanguage!=='any'&&!allowsSong(left.v,right.v))return 0;
 return evaluateMatch(left.v,right.v,'score',false,null,left,right);
}
function evaluateMatch(v,w,mode,details=false,words=null,left=null,right=null){
 const scoreOnly=mode==='score',ranking=mode==='rank',brief=scoreOnly||ranking;
 const songs=!!(v.t&&w.t);
 // songScore y rankSong ya descartaron el título de origen. En Comparar se permiten
 // otras ediciones aunque el crédito del álbum cambie en una recopilación.
 const sameTitle=!left&&songs&&affinityKey(v)===affinityKey(w);
 if(sameTitle&&!details)return brief?0:{v:w,score:0,linked:false,reasons:[],criteria:[],starEligible:false};
 const a=left?left.traits:traits(v),b=right?right.traits:traits(w),same=!!a.who&&a.who===b.who;
 const tags=brief?null:[],specific=brief?null:[];
 const tagOverlap=dice(a.tags,b.tags,tags),instrument=dice(v.profile,w.profile,specific);
 const styles=songs&&tagOverlap>0?songModel.style(a.tags,b.tags):tagOverlap;
 // Conservar el acierto literal separado de las asociaciones aprendidas.
 // Solo el primero puede justificar un vínculo o figurar como rasgo común.
 const profile=songs&&instrument!==null?(instrument+2*songModel.profile(v.profile,w.profile))/3:instrument;
 // Si solo una pista tiene ficha instrumental, el estilo de todo el álbum
 // aporta menos evidencia que una comparación entre dos fichas de pista.
 const partial=!!v.profile.length!==!!w.profile.length;
 // Un descriptor editorial puede estar en la ficha de la pista de un
 // lado y en el álbum del otro. Usar la mejor fuente sin sumar dos veces.
 const cross=partial&&songs&&!a.inferred&&!b.inferred?
  (v.profile.length?dice(v.profile,b.tags,specific):dice(w.profile,a.tags,specific)):null;
 // Sin dos perfiles, ni una familia genérica ni un instrumento común
 // bastan para atribuir a la pista todo el estilo del disco.
 const broadStyle=songs&&!partial&&instrument===null&&styles>.65&&!a.inferred&&!b.inferred&&
  !(same&&sameTitle)&&!a.tags.some(t=>b.tags.includes(t)&&!genericInstruments.has(t)&&!affinityAliases.has(clean(t)));
 let style=styles??profile;
 if(broadStyle)style=.65;
 else if(styles!=null&&profile!=null)style=styles*.30+profile*.70;
 else if(partial&&(styles!=null||cross>0))style=.65*Math.max(styles??0,cross??0);
 const genre=brief?null:[],themes=brief?null:[];
 const themeSimilarity=dice(a.themes,b.themes,themes);
 // Los textos manuales tienen prioridad. El perfil descargado sustituye
 // las etiquetas únicamente si hay análisis de las dos grabaciones.
 const measured=left?(left.lyrics?compareLyricVectors(left.lyrics,right?right.lyrics:lyricVector(w)):null):
  words==null&&v.t&&w.t&&(details||weights.lyrics)&&typeof compareLyrics==='function'
  ?compareLyrics(v,w):null;
 words??=measured;
 const yearV=left?left.year:releaseYear(v.a,v.t),yearW=right?right.year:releaseYear(w.a,w.t);
 const years=yearV&&yearW?Math.abs(yearV-yearW):null;
 const dt=v.bpm>0&&w.bpm>0&&Number.isFinite(v.bpm)&&Number.isFinite(w.bpm)?Math.abs(v.bpm-w.bpm):null;
 const musical=harmony.compare(v,w);
 let styleValue=style==null?null:style*.9+(same?.1:0);
 const overlap=dice(a.genre,b.genre,genre);
 const family=overlap===0&&genreFamily(a.genre,b.genre);
 const genreValue=family?1/(a.genre.length+b.genre.length):
  songs&&overlap>0?genreSimilarity(a.genre,b.genre):overlap;
 const lyricValue=words??(songs&&themeSimilarity>0?songModel.lyrics(a.themes,b.themes):themeSimilarity);
 // El estilo deducido de una categoría de la tienda es una aproximación.
 // No contarlo como segunda prueba cuando ya se usó ese género.
 const inferred=(a.inferred||b.inferred)&&!(instrument>0);
 const genericStyle=weights.genre>=70&&overlap===0&&styles>0&&!(instrument>0||cross>0)&&!same&&
    (inferred||!a.tags.some(t=>b.tags.includes(t)&&!genericInstruments.has(t)));
 if(genericStyle)styleValue*=.25;
 else if(inferred&&styleValue!=null&&(!same||songs&&!sameTitle))styleValue=style*.45+(same?.1:0);
 const chordMatch=weights.chords&&musical.chords>=.5;
 const progressionMatch=weights.progression&&musical.progression>=.5;
 const formMatch=weights.structure&&musical.structure>=.6;
 // Compartir solo la región tampoco identifica un ritmo en un disco mixto.
 const regionalOnly=weights.genre>=70&&!same&&overlap>0&&a.genre.includes('musica latina')&&
  b.genre.includes('musica latina')&&!a.genre.some(t=>t!=='musica latina'&&b.genre.includes(t));
 const genreMatch=weights.genre&&genreValue>0&&!regionalOnly;
 const styleMatch=weights.style&&(styles>0||instrument>0||cross>0)&&!genericStyle&&!(inferred&&weights.genre&&genreValue>0);
 const lyricsMatch=weights.lyrics&&(words==null?themeSimilarity>0:words>=.4);
 // Dos mediciones de una misma pulsación pueden contar tiempos o medios
 // tiempos. Solo aceptar el pulso alternativo si hay apoyo musical activo.
 const strongGenre=genreMatch&&!family&&genreValue>=.5;
 const strong=chordMatch||progressionMatch||styleMatch&&styleValue>=.4||strongGenre;
 const pulseGap=dt!==null&&dt>10&&v.t&&w.t&&strong
  ?Math.abs(Math.max(v.bpm,w.bpm)-2*Math.min(v.bpm,w.bpm)):Infinity;
 const tempoMatch=weights.tempo&&dt!==null&&(dt<=10||pulseGap<=6);
 const eraMatch=weights.era&&years!==null&&years<=5;
 const aligned=(left!==null||genreCompatible(v,w))&&(chordMatch||progressionMatch||formMatch||styleMatch||genreMatch||lyricsMatch||tempoMatch
  ||weights.style&&same&&style!=null||eraMatch&&!(weights.style||weights.lyrics||weights.genre));
 // Descartar vínculos imposibles antes de calcular los pesos. El objeto
 // con los ocho valores solo se necesita al abrir la comparación detallada.
 if(brief&&!aligned)return 0;
 // El mejor 2:1 vale menos que cualquier pulso directo a ≤10 BPM.
 // Reducir el crédito de forma continua hasta volver al cálculo directo.
 const directTempo=dt===null?null:Math.exp(-dt/15);
 const alternateTempo=.5-pulseGap/24;
 const doublePulse=alternateTempo>directTempo;
 const tempoValue=doublePulse?alternateTempo:directTempo;
 const eraValue=years===null?null:Math.max(0,1-years/24);
 let sum=0,mass=0,assessed=0;
 function weigh(weight,value){
  if(weight&&value!=null){sum+=weight*value;mass+=weight;assessed++}
 }
 weigh(weights.style,styleValue);
 weigh(weights.genre,genreValue);
 weigh(weights.tempo,tempoValue);
 weigh(weights.era,eraValue);
 weigh(weights.lyrics,lyricValue);
 weigh(weights.chords,musical.chords);
 weigh(weights.progression,musical.progression);
 weigh(weights.structure,musical.structure);
 const score=mass?24*sum/mass:0;
 if(scoreOnly)return score>0?score:0;
 // Contar una sola vez cada control activo. Ni el artista ni los nombres
 // de proveedores son pruebas adicionales de similitud musical.
 // Dos coincidencias musicales activas, al menos una sólida. El año puede
 // ordenar resultados, pero nunca convierte por sí solo un parecido en estrella.
 const musicalCount=Number(styleMatch)+Number(genreMatch)+Number(lyricsMatch)+Number(tempoMatch)+
  Number(chordMatch)+Number(progressionMatch)+Number(formMatch);
 const harmonic=chordMatch||progressionMatch;
 // Al comparar pistas no basta con heredar el estilo y el género del álbum.
 // Respetar también a quien solo habilitó esos dos controles en los ajustes.
 const needsTrack=v.t&&w.t&&(weights.tempo||weights.lyrics||weights.chords||weights.progression||weights.structure);
 const trackSignal=harmonic||tempoMatch||styleMatch&&instrument>0||lyricsMatch&&lyricValue>=.25||formMatch&&musical.structure>=.8;
 // Dos lanzamientos externos pueden carecer de fichas de grabación. Si
 // coinciden de forma sólida en dos dimensiones, señalar que la evidencia
 // viene del catálogo. Nunca contar la época como segundo criterio musical.
 const catalogOnly=!!(needsTrack&&!trackSignal&&v.a.i==null&&w.a.i==null&&v.a.id!==w.a.id&&
  !v.profile.length&&!w.profile.length&&dt===null&&musical.chords==null&&musical.progression==null&&musical.structure==null&&
  styleMatch&&genreMatch&&styleValue>=.75&&genreValue>=.75&&score>=24*.8);
 const starEligible=!!(aligned&&score>=24*.5&&musicalCount>=2&&strong&&(!needsTrack||trackSignal||catalogOnly));
 // Solo las recomendaciones elegidas necesitan sus explicaciones.
 if(ranking)return score>0?{v:w,score,starEligible,linked:true,musicalCount}:null;
 const criteria=[];
 if(styleMatch)criteria.push('style');
 if(genreMatch)criteria.push('genre');
 if(lyricsMatch)criteria.push('lyrics');
 if(tempoMatch)criteria.push('tempo');
 if(eraMatch)criteria.push('era');
 if(chordMatch)criteria.push('chords');
 if(progressionMatch)criteria.push('progression');
 if(formMatch)criteria.push('structure');
 function displayGenre(){
  const labels=musicalGenres(v.a,v.t);
  return genre.map(key=>labels.find(tag=>affinityGenre(tag)===key)||key);
 }
 const reasons=[];
 if(aligned||details){
  if(progressionMatch)reasons.push(musical.progression===1?'misma progresión':'progresión similar');
  if(chordMatch)reasons.push(musical.chords===1?'misma secuencia de acordes':'acordes similares');
  if(formMatch)reasons.push(musical.structure===1?'misma estructura':'estructura similar');
  if(weights.style)reasons.push(...specific);
  if(genreMatch)reasons.push(...(family?['género y subgénero']:displayGenre()));
  if(weights.lyrics&&words==null)for(const t of themes)reasons.push('letra · '+t);
  if(tempoMatch)reasons.push(doublePulse?'pulso a doble tempo':w.bpm+' BPM');
  if(styleMatch)for(const tag of tags)if(!specific.includes(tag))reasons.push(tag);
  if(weights.style&&same&&style!=null)reasons.push('mismo artista');
  if(eraMatch)reasons.push('época cercana');
 }
 const result={v:w,score,reasons,criteria,assessed,starEligible,linked:!!(score>0&&aligned)};
 if(v.t&&w.t&&typeof lyricRevision==='function')result.lyricsRevision=lyricRevision();
 if(family)result.genreFamily=true;
 if(doublePulse)result.doublePulse=true;
 if(inferred&&styles!=null)result.inferredStyle=true;
 if(catalogOnly)result.catalogOnly=true;
 if(measured!=null)result.lyricScore=measured;
 if(details&&songs){
  if(broadStyle)result.broadStyle=true;
  if(instrument!==null&&profile!==instrument)result.profileContext=true;
  if(overlap>0&&genreValue!==overlap)result.genreContext=true;
 }
 if(details)Object.assign(result,{values:{style:styleValue,genre:genreValue,tempo:tempoValue,era:eraValue,
  lyrics:lyricValue,chords:musical.chords,progression:musical.progression,structure:musical.structure},mass,tags,specific,genre:displayGenre(),themes,percent:mass?scorePercent(score):null});
 return result;
}
const neighborsCache=new Map();
// Un empate con una sola señal no favorece siempre la primera canción
// importada. La misma referencia conserva el orden al recargar el mapa.
function tieOrder(seed,title){
 let n=2166136261;
 const pair=seed+'|'+title;
 for(let i=0;i<pair.length;i++)n=Math.imul(n^pair.charCodeAt(i),16777619);
 return n>>>0;
}
function related(v,max=8){
 const k=[v.id,affinityLanguage,...Object.values(weights),albums.length,typeof lyricRevision==='function'?lyricRevision():0].join('|');
 // Las pistas de un álbum externo se pueden completar tras su primera vista.
 if(albums.length>100||!v.t&&affinityLanguage!=='any')return rankNeighbors(v,max);
 if(neighborsCache.size>500)neighborsCache.clear();
 // El mapa solo necesita ocho explicaciones. Ampliar la caché si una
 // lista pide más, sin repetir consultas cuando ya se agotaron las filas.
 const limit=Math.min(Math.max(8,max),Math.max(8,albums.length));
 let entry=neighborsCache.get(k);
 if(!entry||limit>entry.limit&&entry.rows.length===entry.limit){
  entry={limit,rows:rankNeighbors(v,limit)};
  neighborsCache.set(k,entry);
 }
 return entry.rows.slice(0,max);
}
// Mantener el historial fuera de la caché de afinidades. El filtro solo
// cambia las sugerencias automáticas, nunca el porcentaje de una pareja.
function mapMatches(v){
 const accept=mapArtistFilter(v);
 return accept?rankNeighbors(v,8,accept,true):related(v);
}
function rankNeighbors(v,max,eligible=null,distinct=false){
 const choices=[],reserve=[];
 // El origen se reutiliza en toda la consulta. Cada candidata se evalúa
 // una sola vez, así que no necesita otro objeto de preparación.
 const left=v.t?prepareSong(v):null,seed=left?left.title:affinityKey(v);
 function rankSong(u){
  if(eligible&&!eligible(u)||!allowsSong(v,u)||u.t&&seed===affinityKey(u))return;
  return evaluateMatch(v,u,'rank',false,null,left);
 }
 function bestFirst(a,b){
  const order=v.t?compareSongScores(a,b):
   Number(b.linked)-Number(a.linked)||Number(b.starEligible)-Number(a.starEligible)||b.score-a.score;
  if(order||!v.t)return order;
  if(a.musicalCount!==b.musicalCount)return b.musicalCount-a.musicalCount;
  if(a.musicalCount>1)return 0;
  return (a.tie??=tieOrder(seed,keyOf(a.v)))-(b.tie??=tieOrder(seed,keyOf(b.v)));
 }
 // Reservar la mejor pista de cada álbum antes de diversificar portadas.
 for(const a of albums){
  if(!distinct&&(a===v.a || (clean(a.title)===clean(v.a.title)&&clean(a.artist)===clean(v.a.artist))))continue;
  if(!v.t){
   const album=item(a);
   if(allowsSong(v,album))choices.push(match(v,album));
  }
  else{
   const tracks=[];
   let best;
   for(const t of a.tracks){
    if(interlude(t))continue;
    const u=branchItem(a,t);
    const candidate=rankSong(u);
    if(!candidate)continue;
    // En una recopilación puede haber varios intérpretes. Conservar
    // también su segunda opción si otro artista gana el mismo título.
    if(distinct){choices.push(candidate);continue}
    tracks.push(candidate);
    if(!best||bestFirst(candidate,best)<0)best=candidate;
   }
   // Una pasada basta para el primer puesto. Ordenar reservas solo
   // cuando no haya ocho artistas distintos para completar el mapa.
   if(best)choices.push(best);
   if(tracks.length>1)reserve.push(tracks);
  }
 }
 const sorted=choices.filter(m=>m.linked).sort(bestFirst),seen=new Set(),r=[],rest=[];
 const seenTitles=new Set([seed]);
 for(const m of sorted){
  const key=affinityKey(m.v);
  if(seenTitles.has(key))continue;
  const artist=primaryArtistKey(m.v)||clean(m.v.artist);
  if(distinct&&seen.has(artist))continue;
  seenTitles.add(key);
  if(seen.has(artist)){rest.push(m);continue}
  r.push(m);seen.add(artist);
  if(distinct&&r.length>=max)break;
 }
 if(distinct)return r.slice(0,max).map(row=>match(v,row.v));
 const extra=[];
 function append(row){
  const key=affinityKey(row.v);
  if(seenTitles.has(key))return false;
  seenTitles.add(key);extra.push(row);return true;
 }
 // Diversificar primero artistas y después portadas. Elegir el mismo
 // primer grupo para una vista pequeña y para el mapa completo.
 const target=8;
 if(r.length<target)for(const tracks of reserve)tracks.sort(bestFirst);
 for(let i=1;r.length+extra.length<target&&reserve.length;i++){
  const round=reserve.map(tracks=>tracks[i]).filter(Boolean);
  if(!round.length)break;
  for(const m of round.sort(bestFirst))if(append(m)&&r.length+extra.length>=target)break;
 }
 if(v.t&&r.length+rest.length+extra.length<target){
  const siblings=[];
  for(const t of v.a.tracks){
   if(interlude(t))continue;
   const u=item(v.a,t);
   const m=rankSong(u);
   if(m)siblings.push(m);
  }
  for(const m of siblings.sort(bestFirst))if(append(m)&&r.length+rest.length+extra.length>=target)break;
 }
 // Una portada nueva solo sirve para desempatar entre canciones.
 const first=r.slice(0,target);
 if(first.length<target){
  if(v.t)for(const m of rest)m.newCover=m.musicalCount>=2;
  const fillers=rest.concat(extra).sort((a,b)=>v.t?
   compareSongScores(a,b)||Number(!!b.newCover)-Number(!!a.newCover)||bestFirst(a,b):bestFirst(a,b));
  first.push(...fillers.slice(0,target-first.length));
 }
 // El desempate y la diversidad solo eligen las portadas. Entre las
 // elegidas, mostrar siempre las mejores primero, incluso en móvil. Una
 // consulta mayor conserva los otros discos para el bucle y las listas.
 first.sort(bestFirst);
 const rows=first.concat(r.slice(target),r.length<target?rest.filter(m=>!first.includes(m)):rest).slice(0,max);
 return v.t?rows.map(row=>match(v,row.v)):rows;
}

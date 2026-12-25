// Catálogo disponible en esta sesión. No se examinan todos los títulos
// importados en una exploración larga cada vez que el usuario cambia de mapa.
function musicNetwork(kind,reference){
 const tracks=[],seen=new Set(),recordingGenres=new Map();
 // Incluir la edición seleccionada aunque proceda del historial y ya
 // no esté entre las últimas importaciones. Conservar su crédito exacto.
 if(reference?.t){
  const key=keyOf(reference);
  const tags=reference.a.trackGenres?.[clean(reference.t)];
  if(kind==='genres'&&Array.isArray(tags))recordingGenres.set(key,tags);
  seen.add(key);tracks.push(reference);
 }
 function scan(album,limit){
  for(let i=0;i<Math.min(album.tracks.length,limit);i++){
   const title=album.tracks[i];
   if(!title||/^(intro|skit|outro)\b/i.test(title))continue;
   const song=branchItem(album,title),key=keyOf(song);
   // Una etiqueta de MusicBrainz puede llegar en otra edición de la
   // misma pista. No duplicar la canción ni perder la asociación.
   const tags=album.trackGenres?.[clean(title)];
   if(kind==='genres'&&Array.isArray(tags))recordingGenres.set(key,[...(recordingGenres.get(key)||[]),...tags]);
   if(seen.has(key))continue;
   seen.add(key);tracks.push(song);
  }
 }
 for(const album of SEED)scan(album,album.tracks.length);
 let budget=1600;
 for(let i=albums.length-1;i>=SEED.length&&budget>0;i--){
  scan(albums[i],budget);
  budget-=1+albums[i].tracks.length;
 }
 return kind==='artists'?artistNetwork(tracks,reference):genreNetwork(tracks,recordingGenres,reference);
}

function artistNetwork(tracks,reference){
 const artists=new Map();
 let focus;
 for(const song of tracks){
  // Agrupar colaboraciones solo si la firma principal coincide con la
  // del álbum. Conservar intactos los créditos y el artista de cada pista.
  const albumArtist=song.a.artist,lead=song.artist.split(/\s+(?:&|x|feat\.?|ft\.?|and|y|con)\s+|,\s+/i)[0];
  const name=clean(lead)===clean(albumArtist)?albumArtist:song.artist;
  const key=clean(name);
  if(!key||key==='various artists'||key==='varios artistas')continue;
  if(!artists.has(key))artists.set(key,{key,name,search:key,tracks:[]});
  artists.get(key).tracks.push(song);
  if(song===reference)focus=artists.get(key);
 }
 // Muestrear hasta seis títulos distintos por intérprete. Alternar álbumes
 // y preferir las pistas que tienen más datos para comparar.
 const profiles=new Map();
 const evidence=v=>Number(!!v.bpm)+Number(!!v.profile.length)+Number(!!harmony.profiles(v).length);
 for(const node of artists.values()){
  const releases=new Map(),sample=[];
  for(const song of node.tracks){
   if(!releases.has(song.a))releases.set(song.a,[]);
   releases.get(song.a).push(song);
  }
  const discs=[...releases.values()].map(group=>group.sort((a,b)=>evidence(b)-evidence(a)));
  for(let i=0;sample.length<Math.min(6,node.tracks.length);i++){
   for(const disc of discs){
    if(disc[i])sample.push(disc[i]);
    if(sample.length===6)break;
   }
  }
  profiles.set(node,sample);
 }
 const list=[...artists.values()];
 function neighbors(origin){
  const from=artists.get(origin?.key??origin);
  if(!from)return [];
  // Filtrar solo las parejas que aportan afinidad. La búsqueda y las
  // discografías conservan todas las pistas, incluidas las de idioma incierto.
  const anchor=affinityLanguage==='same'&&reference?.t?reference:null;
  const eligible=node=>anchor?profiles.get(node).filter(v=>allowsSong(anchor,v)):profiles.get(node);
  const rows=[],left=eligible(from);
  if(!left.length)return [];
  for(const node of list){
   if(node===from)continue;
   const right=eligible(node);
   if(!right.length)continue;
   // Promediar la mejor pareja de cada pista en ambos sentidos evita que
   // un solo éxito decida el parecido entre dos discografías completas.
   const a=left.map(()=>0),b=right.map(()=>0);
   let best=0,ref,target;
   for(let i=0;i<left.length;i++)for(let j=0;j<right.length;j++){
    if(!anchor&&!allowsSong(left[i],right[j]))continue;
    const value=linkedScore(left[i],right[j]);
    if(value>best){best=value;ref=left[i];target=right[j]}
    a[i]=Math.max(a[i],value);b[j]=Math.max(b[j],value);
   }
   if(!best)continue;
   const mean=scores=>scores.reduce((sum,n)=>sum+n,0)/scores.length;
   const score=(mean(a)+mean(b))/2;
   const result=match(ref,target,true);
   // Mostrar la pista musical concreta del mejor par cuando se conoce.
   const tags=[weights.genre&&result.genre[0],weights.style&&(result.specific[0]||result.tags[0])].filter(Boolean);
   const label=tags.length?unique(tags).map(s=>musicTerm(s[0].toUpperCase()+s.slice(1))).join(' · '):
    result.criteria.slice(0,2).map(k=>criterionLabels[k]).join(' · ')||tr('Afinidad musical','Musical affinity');
   // La estrella aquí compara perfiles de intérpretes. Contar señales de
   // género y estilo válidas aunque la pista no tenga tempo ni acordes.
   const criteria=result.criteria,starEligible=score>=12&&criteria.filter(k=>k!=='era').length>=2;
   rows.push({node,score,label,criteria,starEligible});
  }
  return rows.sort((a,b)=>b.score-a.score||groupNames.compare(a.node.name,b.node.name));
 }
 return {list,roots:[],neighbors,focus};
}

// Una sola lista de nombres y alias para la navegación y la comparación.
// El motor no necesita crear nodos, enlaces ni traducciones de interfaz.
function defineGenreTree(children){
 children(null,'Pop','Rock',['Música latina','Latin music','Latin','Latino'],
  ['Electrónica','Electronic','Electronica'],['R&B','R&B','R&B/Soul','Rhythm and blues','Rhythm & blues','RnB'],
  ['Hip hop','Hip hop','Hip-Hop/Rap','Rap'],'Jazz','Country','Folk','Reggae','Blues',
  ['Música clásica','Classical','Classical music'],'Flamenco',
  ['Música navideña','Christmas music','Christmas','Holiday','Christmas: Pop','Christmas: Classic'],
  ['Alternative','Alternative','Alternativa'],'Dance',['Música brasileña','Brazilian'],'New wave','Disco','Funk');
 children('Pop',['Synth pop','Synth pop','Synthpop'],'Indie pop','Dance pop','Electropop',
  ['Pop psicodélico','Psychedelic pop'],'K-pop','J-pop');
 children('Indie pop','Dream pop','Chamber pop');
 children('Rock',['Rock alternativo','Alternative rock'],'Punk','Metal','Pop rock',
  'Blues rock',['Rock psicodélico','Psychedelic rock'],'Art rock',['Rock and roll','Rock and roll','Rock & Roll']);
 children('Rock alternativo','Indie rock','Britpop','Shoegaze','Grunge','Post-rock','Post-grunge');
 children('Indie rock','Lo-fi','Garage rock revival');
 children('Britpop','Post-Britpop');
 children('Rock and roll','Rockabilly');
 children('Punk','Hardcore punk','Pop punk','Post-punk');
 children('Hardcore punk','Post-hardcore');
 children('Post-punk','Post-punk revival');
 children('Metal','Heavy metal','Post-metal');
 children('Música latina',['Música tropical','Tropical music','Tropical','Salsa and Tropical','Salsa y Tropical','Salsa & Tropical'],
  ['Música urbana','Latin urban','Urbano latino','Urbano'],['Pop latino','Latin pop','Pop in Spanish','Pop en español'],
  ['Rock latino','Latin rock','Rock en español','Rock y Alternativo'],['Regional mexicano','Regional Mexican']);
 children('Música tropical','Bachata','Merengue','Salsa','Cumbia','Son cubano');
 children('Bachata',['Bachata urbana','Urban bachata'],['Bachata romántica','Romantic bachata']);
 children('Música urbana',['Reguetón','Reggaeton','Reggaetón'],['Dembow dominicano','Dominican dembow','Dembow'],['Trap latino','Latin trap']);
 children('Pop latino',['Pop tropical','Tropical pop']);
 children('Regional mexicano','Corridos','Banda','Mariachi');
 children('Electrónica','House','Techno','Trance','Ambient','Drum and bass','Dubstep');
 children('House','Deep house','French house','Tech house');
 children('R&B','Soul',['R&B alternativo','Alternative R&B']);
 children('Soul','Neo soul');
 children('Disco','Post-disco','Nu disco');
 children('Hip hop','Trap','Boom bap',['Hip hop alternativo','Alternative hip hop']);
 children('Reggae','Dancehall','Dub');
 children('Country','Country pop','Country rock','Honky tonk','Bluegrass');
 children('Folk','Indie folk','Folk rock');
 children('Jazz','Bebop','Jazz fusion',['Jazz latino','Latin jazz']);
 children('Música clásica',['Barroco','Baroque'],['Romanticismo','Romantic era'],['Minimalismo','Minimalism']);
}

function genreNetwork(tracks,recordingGenres,reference){
 // Árbol editorial de navegación. Un disco puede pertenecer a varias
 // familias. Un enlace lateral nunca copia sus canciones a otro género.
 const list=[],roots=[],aliases=new Map(),links=new Map(),parents=new Map();
 function connect(left,right,label,score){
  const row=links.get(left),old=row.get(right);
  if(!old||score>old.score)row.set(right,{node:right,score,label});
 }
 function register(parent,es,en=es,...other){
  const labels=unique([es,en,...other].map(clean));
  const node={key:labels[0],name:tr(es,en),tag:en,search:labels.join(' '),tracks:[]};
  // Una búsqueda de otra edición no debe reclasificar una grabación conocida.
  node.accepts=track=>{
   const known=classified.get(keyOf(track))||classification(track);
   return !known||known.groups.has(node);
  };
  list.push(node);links.set(node,new Map());
  for(const key of labels)aliases.set(key,node);
  if(!parent)roots.push(node);
  else{
   const group=aliases.get(clean(parent));
   parents.set(node,group);
   connect(group,node,tr('Subgénero','Subgenre'),22);
   connect(node,group,tr('Familia','Parent genre'),20);
  }
 }
 function children(parent,...items){
  for(const item of items)register(parent,...(typeof item==='string'?[item]:item));
 }
 defineGenreTree(children);

 function link(source,...targets){
  const a=aliases.get(clean(source));
  for(const target of targets){
   const b=aliases.get(clean(target));
   connect(a,b,tr('Género afín','Related genre'),15);
   connect(b,a,tr('Género afín','Related genre'),15);
  }
 }
 link('Pop','Pop rock','Pop latino','Música navideña');
 link('Alternative','Indie rock','Indie pop','Rock alternativo','Electrónica');
 link('Dance','Dance pop','House','Disco','Electrónica');
 link('Música brasileña','Música latina','Jazz latino');
 link('Synth pop','New wave','Electropop','Electrónica');
 link('Dance pop','Disco','House','Electropop');
 link('Indie pop','Indie rock','Pop psicodélico');
 link('Dream pop','Shoegaze','Ambient');
 link('Rock','Post-punk');
 link('Rock alternativo','Post-punk','New wave');
 link('Punk','New wave');
 link('Post-rock','Ambient','Post-metal','Art rock','Shoegaze');
 link('Post-punk','Indie rock','New wave');
 link('Blues','Blues rock','R&B','Jazz');
 link('Rock psicodélico','Pop psicodélico');
 link('Flamenco','Pop latino','Música latina');
 link('Música tropical','Pop tropical','Jazz latino');
 link('Reguetón','Dancehall','Dembow','Trap latino','Pop latino');
 link('Bachata urbana','R&B','Pop latino');
 link('Jazz latino','Salsa','Son cubano');
 link('Hip hop','R&B','Funk');
 link('Trap','Trap latino');
 link('Disco','Funk','House');
 link('R&B','Disco','Funk');
 link('Country','Folk','Rockabilly');
 link('Country rock','Rock','Folk rock');
 link('Folk rock','Rock');
 link('Electrónica','Pop','Post-disco');
 link('Minimalismo','Ambient');
 for(const [origin,derived] of [['Rock','Post-rock'],['Punk','Post-punk'],['Hardcore punk','Post-hardcore'],
  ['Metal','Post-metal'],['Britpop','Post-Britpop'],['Disco','Post-disco'],['Grunge','Post-grunge']]){
  const a=aliases.get(clean(origin)),b=aliases.get(clean(derived));
  connect(a,b,tr('Derivado','Derivative'),24);
  connect(b,a,tr('Origen','Origin'),24);
 }

 const resolve=tag=>aliases.get(clean(tag));
 function within(node,family){
  for(let p=node;p;p=parents.get(p))if(p===family)return true;
  return false;
 }
 function published({a,t}){
  return trackStoreGenre(a,t)||(a.i!=null||a.origin==='apple'?a.storeGenre:'');
 }
 // Las categorías fuera del árbol solo se añaden a la vista de esa canción.
 const category=reference?.t&&published(reference);
 if(category&&clean(category)&&!resolve(category))register(null,category);

 // El comparador conserva el perfil completo del disco. Para clasificar,
 // solo afinar la familia publicada con subgéneros documentados. Los rasgos
 // de estilo, instrumentos y estados de ánimo no abren familias nuevas.
 function groupGenres(tags,family){
  const groups=new Set();
  let first;
  for(const tag of tags){
   const node=resolve(tag);
   if(!node||family&&!within(node,family))continue;
   if(!first||within(node,first))first=node;
   for(let p=node;p;p=parents.get(p))groups.add(p);
  }
  return {groups,first};
 }
 function classification(track,labels=[]){
  const {a,t}=track,curated=editorialGenres(a,t),store=published(track);
  if(curated){
   // Mantener los ritmos por pista en los discos mixtos y reediciones.
   return groupGenres(a.i!=null?[...curated,store]:curated);
  }
  if(!store)return;
  const primary=resolve(store);
  const profile=a.i!=null||a.profileGenres?musicalGenres(a):[];
  // Alternative abarca varios géneros. La primera rama del perfil
  // editorial distingue, por ejemplo, indie pop de indie rock.
  if(primary?.key==='alternative'){
   const detail=profile.length?profile:labels;
   const result=groupGenres(detail,resolve(detail[0]));
   result.groups.add(primary);
   result.first??=primary;
   return result;
  }
  if(!primary)return groupGenres([]);
  return groupGenres([store,...(track.profile||[]),...profile],primary);
 }
 const classified=new Map();
 let focus;
 for(const track of tracks){
  const key=keyOf(track),labels=recordingGenres.get(key)||[];
  const known=classification(track,labels);
  if(known)classified.set(key,known);
  const {groups,first}=known||groupGenres([...labels,...musicalGenres(track.a,track.t)]);
  if(track===reference)focus=first;
  for(const node of groups)node.tracks.push(track);
 }
 function neighbors(origin){
  const node=aliases.get(clean(origin?.key??origin));
  if(!node)return [];
  return [...links.get(node).values()].sort((a,b)=>b.score-a.score||
   Number(!!b.node.tracks.length)-Number(!!a.node.tracks.length));
 }
 return {list,roots,neighbors,focus};
}

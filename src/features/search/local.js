// «De» o «by» puede separar un título del artista y también formar parte
// del nombre. Conservar siempre la consulta literal como primera opción.
function musicQuery(str){
 const q=clean(str);
 const joined=q.replace(/^(.+) (?:de|por|by) (.+)$/,'$1 $2');
 return {q,joined,compact:q.replace(/ /g,''),tokens:q.split(' '),words:joined.split(' ')};
}
// Los recuentos pertenecen a grabaciones, nunca a un álbum completo.
// La posición del proveedor desempata cuando falta un recuento publicado.
function indexPopularity(){
 const tracks=new Map(),artists=new Map(),hits=new Map();
 if(typeof streamSources!=='undefined')for(const [who,report] of Object.entries(streamSources)){
  const artist=clean(who);
  // Índice pequeño del top de cada artista. Evitar recorrer los informes
  // completos al escribir un título o invertir el orden de los términos.
  for(const [name] of report.top||[]){
   const title=clean(name);
   for(const term of [artist,title,title+' '+artist,artist+' '+title]){
    if(!hits.has(term))hits.set(term,new Set());
    hits.get(term).add(who);
   }
  }
  for(const [name,count] of [...Object.entries(report.totals||{}),...(report.top||[])]){
   const key=artist+'|'+clean(name);
   if(!Number.isSafeInteger(count)||count<=0)continue;
   tracks.set(key,Math.max(count,tracks.get(key)||0));
   artists.set(artist,Math.max(count,artists.get(artist)||0));
  }
 }
 return {artists,tracks,hits};
}
let popularityIndex;
const searchPopularity={
 get artists(){return (popularityIndex??=indexPopularity()).artists},
 get tracks(){return (popularityIndex??=indexPopularity()).tracks},
 get hits(){return (popularityIndex??=indexPopularity()).hits}
};
const searchArtist=v=>v.normalizedArtist??clean(v.artist);
const searchTitle=v=>v.normalizedTitle??clean(v.title);
function searchKey(v){return searchArtist(v)+'|'+searchTitle(v)+(v.t?'':'|album')}
// Cada actualización del Top global sustituye la lista completa. Indexar
// sus puestos una vez por edición y reutilizarlos al escribir y ordenar.
let rankedTracks,searchRanks;
function searchRank(key){
 const tracks=typeof homeChart!=='undefined'&&homeChart?.tracks;
 if(!tracks)return;
 if(tracks!==rankedTracks){
  rankedTracks=tracks;
  searchRanks=new Map(tracks.map(r=>[clean(r.artist)+'|'+clean(r.title),r.rank]));
 }
 return searchRanks.get(key);
}
// Comparar sin espacios solo si coinciden las primeras letras. Evitar
// construir dos cadenas compactas por pista y por tecla.
function compactMatch(left,right,compact){
 if(left.length+right.length<compact.length)return false;
 let i=0;
 for(let k=0;k<left.length;k++)if(left[k]!==' '&&left[k]!==compact[i++])return false;
 for(let k=0;k<right.length;k++)if(right[k]!==' '&&right[k]!==compact[i++])return false;
 return i===compact.length;
}
function searchScore(v,{q,joined,compact,tokens,words},position){
 const {a,artist:credit,t:track}=v,name=searchTitle(v),artist=searchArtist(v);
 // El primer término debe aparecer en los créditos o el título. Solo una
 // coincidencia sin espacios puede atravesar el límite entre ambos.
 const first=tokens[0];
 if(!name.includes(first)&&!artist.includes(first)&&
    !(track&&a.artist!==credit&&clean(a.artist).includes(first))&&
    name[0]!==compact[0]&&artist[0]!==compact[0])return 0;
 const both=name+' '+artist;
 const all=track&&a.artist!==credit?both+' '+clean(a.artist):both;
 const reverse=artist+' '+name;
 let score=0;
 if(both===q||reverse===q)score=650;
 else if(name===q&&(track||artist!==q))score=600;
 else if(both===joined||reverse===joined||compactMatch(name,artist,compact)||compactMatch(artist,name,compact))score=550;
 else if(artist===q)score=searchPopularity.artists.has(q)?600:500;
 else if(name.startsWith(q))score=400;
 else if(both.startsWith(q)||reverse.startsWith(q))score=360;
 else if(tokens.every(t=>all.includes(t)))score=300;
 else if(joined!==q&&words.every(t=>all.includes(t)))score=250;
 if(!score)return 0;
 const key=artist+'|'+name;
 const count=track&&searchPopularity.tracks.get(key);
 const rank=track&&!count&&searchRank(key);
 const provider=position==null?0:10/(1+position*.15);
 const fame=count?14+Math.log10(count)*2:rank?14+12/rank:provider;
 const derivative=/\b(karaoke|tribute to|in the style of|originally performed by|homenaje a)\b/.test(both)&&!q.includes('karaoke');
 return score+(track?5:0)+fame+(a.i!=null ? .1 : 0)-(derivative?42:0);
}
// Reutilizar las pistas ya encontradas. La red completa solo se construye
// al abrir el artista, nunca por cada pulsación del teclado.
function artistMatch(rows,term){
 const key=clean(term);
 if(!key||key==='various artists'||key==='varios artistas')return;
 const tracks=rows.filter(v=>v.t&&searchArtist(v)===key);
 if(!tracks.length)return;
 const best=tracks.find(v=>v.a.cover)||tracks[0];
 const reach=searchPopularity.artists.get(key)||0;
 const title=rows.find(v=>v.t&&searchTitle(v)===key&&searchArtist(v)!==key);
 // Una canción homónima con más escuchas conserva el primer lugar.
 if(title&&((searchPopularity.tracks.get(searchKey(title))||0)>reach||
    !reach&&tracks.length===1&&best.a.i==null))return;
 const node={key,name:best.artist,tracks:[searchItem(best)]};
 return {id:'artists|'+key,networkKind:'artists',node,featured:true};
}
// Una sesión larga puede superar la caché compartida de normalización.
// Conservar los títulos por disco y volver a leer los créditos de cada pista.
const searchTitles=new WeakMap();
function searchItem(v){return v.id!=null?v:item(v.a,v.t)}
function searchLocal(str,scope){
 return localCandidates(musicQuery(str),scope).map(searchItem);
}
function localCandidates(query,scope=albums){
 const out=[];
 if(!query.q)return [];
 function check(v){
  const score=searchScore(v,query);
  if(score)out.push({v,score});
 }
 // Solo la página visible necesita identificadores, perfiles y tempos.
 for(const a of scope){
  let cache=searchTitles.get(a);
  if(!cache)searchTitles.set(a,cache=[]);
  if(cache.length>a.tracks.length)cache.length=a.tracks.length;
  check({a,t:'',artist:a.artists?.['']||a.artist,title:a.title});
  for(let i=0;i<a.tracks.length;i++){
   const t=a.tracks[i];
   if(!t){check(item(a,t));continue}
   let v=cache[i];
   const normalizedTitle=v?.t===t?v.normalizedTitle:clean(t);
   const artist=a.artists?.[normalizedTitle]||a.artist;
   if(v?.t!==t||v.artist!==artist){
    cache[i]=v={a,t,title:t,artist,normalizedTitle,normalizedArtist:clean(artist)};
   }
   check(v);
  }
 }
 if(typeof artistHits==='function')for(const name of searchPopularity.hits.get(query.q)||searchPopularity.hits.get(query.joined)||[]){
  const key=clean(name);
  const tracks=out.filter(({v})=>v.t&&searchArtist(v)===key).map(({v})=>searchItem(v));
  for(const {v} of artistHits({name,tracks})){
   if(v.a.origin==='kworb')check(v);
  }
 }
 return out.sort((x,y)=>y.score-x.score).map(k=>k.v);
}

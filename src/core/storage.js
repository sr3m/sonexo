function profileStorage(key){
 return ['lastVideo','volumeMode','volumeTrims','youtubeFades','lyricOffsets'].includes(key)?localStorage:sessionStorage;
}
function read(key,def=[]){
 try{
  if(typeof profileSession!=='undefined'&&profileSession.name&&key!=='chart'){
   if(profileSession.sync(key))return profileSession.value(key)??def;
   const storage=profileStorage(key);
   return JSON.parse(storage.getItem(profileSession.prefix()+key))??def;
  }
  return JSON.parse(localStorage.getItem('sonexo.v1.'+key))??def;
 }catch{return def}
}
function save(key,data){
 try{
  if(typeof profileSession!=='undefined'&&profileSession.name&&key!=='chart'){
   if(profileSession.sync(key))profileSession.set(key,data);
   else profileStorage(key).setItem(profileSession.prefix()+key,JSON.stringify(data));
  }else localStorage.setItem('sonexo.v1.'+key,JSON.stringify(data));
  return true;
 }catch{return false}
}
// Una ficha antigua o incompleta no debe impedir el arranque ni sustituir
// otra edición válida del catálogo. Comprobarla antes de registrarla.
function restore(row){
 const {a,t='',extra}=row||{};
 if(typeof a!=='string'||!a||typeof t!=='string')return null;
 const known=byId.get(a);
 if(known)return item(known,t);
 const text=value=>typeof value==='string';
 const labels=list=>Array.isArray(list)&&list.every(text);
 if(extra?.id!==a||extra.i!=null||!text(extra.title)||!text(extra.artist)||!labels(extra.tags))return null;
 if(extra.tracks!=null&&!labels(extra.tracks)||extra.tempos!=null&&!Array.isArray(extra.tempos))return null;
 if(extra.profileGenres!=null&&!labels(extra.profileGenres)||extra.topicTrack&&!labels(extra.topics))return null;
 if(extra.storeGenre!=null&&!text(extra.storeGenre)||extra.cover!=null&&!text(extra.cover))return null;
 if(extra.artists&&!Object.values(extra.artists).every(text))return null;
 // Las preferencias sincronizadas conservan su copia para detectar conflictos.
 const shared=typeof profileSession!=='undefined'&&profileSession.name;
 const album=!shared?extra:typeof structuredClone==='function'?structuredClone(extra):JSON.parse(JSON.stringify(extra));
 // Conservar los marcadores importados sin abrir enlaces ni cargar portadas del servicio retirado.
 if(/^sc-\d+$/.test(a))Object.assign(album,{origin:'shared',url:'',cover:''});
 return item(addAlbum(album),t);
}
function restoreLibrary(key){
 const rows=read(key),items=[];
 if(Array.isArray(rows))for(const row of rows){
  try{
   const v=restore(row);
   if(v)items.push(v);
  }catch{ /* Aislar errores de conversión en metadatos de esa ficha. */ }
 }
 return items;
}
function pack(v){return {a:v.a.id,t:v.t,extra:v.a.i==null?v.a:undefined}}
let saved=restoreLibrary('saved'),recent=restoreLibrary('recent');

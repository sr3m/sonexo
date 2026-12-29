// El origen puede volver a aparecer al consultar el catálogo, incluso con otro ID.
function nextInLoop(seed,visited,missing,direct=[],directOnly=false){
 const excluded=new Set([affinityKey(seed)]);
 const accept=affinityOtherArtist&&mapArtistFilter(seed);
 for(const row of direct)if(row.origin)excluded.add(affinityKey(row.v));
 function available(v){
  const key=keyOf(v);
  return !excluded.has(affinityKey(v))&&!visited.has(key)&&!missing.has(key);
 }
 function strongest(links){
  let best;
  for(const row of links){
   if(!row.v.t||row.origin||interlude(row.v.t))continue;
   // Las filas directas del mapa ya tienen la puntuación de la estrella.
   // Solo las candidatas sin proyectar admiten una revisión más reciente.
   const m=row.parent===-1||row.lyricsRevision==null?row:currentSongMatch(seed,row);
   if(m.linked===false||!Number.isFinite(m.score)||m.score<=0||best&&compareSongScores(m,best)>=0)continue;
   if(!available(m.v)||accept&&!accept(m.v)||!allowsSong(seed,m.v))continue;
   if(!m.criteria&&match(seed,m.v).linked===false)continue;
   best=m;
  }
  return best?.v;
 }
 // Nunca se recicla una canción para prolongar una rama agotada.
 const local=strongest(direct);
 // La ficha anticipa el salto sin reservar una pista ni consultar el catálogo.
 if(local||directOnly)return local;
 if(accept){
  // El primer corte de related reserva una sola pista por álbum. En una
  // recopilación otra pista del mismo disco puede tener un artista válido.
  function* catalog(){
   for(const a of albums)for(const t of a.tracks){
    if(t&&!interlude(t))yield branchItem(a,t);
   }
  }
  return bestOtherArtist(seed,catalog(),available,accept);
 }
 return strongest(related(seed,Math.max(32,albums.length)));
}

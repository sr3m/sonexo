// Only the iPhone bridge requests a snapshot. No timers, network calls or
// subscriptions to the animation loop, and no playback URLs or account data.
if(window.webkit?.messageHandlers?.carPlayData){
 const limit=40;
 function label(value){
  const text=typeof value==='string'&&value.trim();
  return text&&text.length<=200&&!/[\x00-\x1f\x7f]|:\/\//.test(text)?text:null;
 }
 function song(v){
  if(!v?.a||v.playlistVideo||v.a.origin==='youtube')return null;
  const title=label(v.t),artist=label(v.artist);
  if(!title||!artist)return null;
  // Album IDs are not playable track IDs. Use only a resolved song match.
  const id=v.a.storeIds?.[clean(v.t)]||samples.get(v.id)?.appleId;
  const storeID=(typeof id==='string'||Number.isSafeInteger(id))&&/^[1-9]\d{0,14}$/.test(id)?String(id):null;
  return {title,artist,album:label(v.a.title),storeID};
 }
 function mapSongs(){
  if(!graph?.root||myOrbit.imported||myOrbit.visiting)return [];
  const nodes=graph.artistTree?[]:[graph.root];
  if(!graph.disc){
   for(const p of graph.records){
    if(p.depth===0)nodes.push(p.v);
    if(nodes.length===limit)break;
   }
  }
  // Alternate albums or artist/genre nodes so the center can't crowd out
  // all its neighbors. An expanded disc keeps the original track order.
  const result=[],seen=new Set();
  for(let i=0;i<limit;i++){
   let more=false;
   for(const v of nodes){
    const track=v.t?(i===0?v:null):v.node?v.node.tracks[i]:
     v.a.tracks[i]&&item(v.a,v.a.tracks[i]);
    if(!track)continue;
    more=true;
    if(seen.has(track.id))continue;
    seen.add(track.id);
    const row=song(track);
    if(row)result.push(row);
    if(result.length===limit)return result;
   }
   if(!more)break;
  }
  return result;
 }
 function upcoming(){
  const current=song(currentSample);
  if(!current||myOrbit.imported||myOrbit.visiting||/^orbit:(rank|path):yt/.test(queueId))return [];
  // The previous part of the queue is listening history. Never include it.
  if(queuedNext)return [current,song(queuedNext)].filter(Boolean);
  if(queue[position]?.id!==currentSample.id)return [current];
  return [current,...queue.slice(position+1,position+limit).map(song).filter(Boolean)];
 }
 document.addEventListener('sonexo:ios:carplay',({detail})=>{
  if(!detail||typeof detail!=='object')return;
  // A shared orbit or imported playlist must never replace the owner's music.
  const orbit=orbitRanking(profileSession.orbit,saved).slice(0,limit).map(({v})=>song(v)).filter(Boolean);
  detail.snapshot={map:mapSongs(),orbit,queue:upcoming()};
 });
 document.addEventListener('sonexo:ios:carplay:playing',()=>{
  // Cancel pending service lookups and deferred home/reload autoplay. A
  // playing track keeps its queue and position so it can be resumed later.
  ++serviceRequest;
  if(loadingSample||streaming?.buffering)return stopSample();
  if(!currentSample)++sampleRequest;
  // Explicit pause also clears a hidden YouTube player's resume-on-return.
  if(streaming)streaming.pause();
  else if(!audio.paused)audio.pause();
 });
}

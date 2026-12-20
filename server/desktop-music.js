// Native v1 accepts only catalogue pairs or eight-field public tracks.
function check(ok){if(!ok)throw new RangeError('invalid_music')}
function label(s,max,required=false){
  check(typeof s==='string' && s.length<=max && (!required||s.trim()) &&
    !/\p{Cc}|:\/\/|^\s*(?:\/\/|data:|javascript:|file:)/iu.test(s));
  return s;
}
function art(s){
  return typeof s==='string'&&s.length<=320&&!s.includes('..')&&
    /^is\d+[a-z-]*\.mzstatic\.com\/image\/thumb\/[a-zA-Z0-9._/%-]+$/.test(s)?s:'';
}
function number(n,max=4294967295){
  check(Number.isSafeInteger(n)&&n>=0&&n<=max);
  return n;
}
function track(t){
  check(Array.isArray(t));
  if(t.length===2)return [label(t[0],120,true),label(t[1],200,true)];
  check(t.length===8&&Array.isArray(t[7])&&t[7].length<=4);
  return [label(t[0],120),label(t[1],200,true),label(t[2],160,true),label(t[3],180),
    number(t[4],2200),art(t[5]),number(t[6],Number.MAX_SAFE_INTEGER),t[7].map(g=>label(g,60))];
}
function bookmark({a,t='',extra:e}){
  label(a,120,true);
  const title=t||e?.tracks?.[0]||'';
  if(!e||!title)return [a,label(t,200)];
  check(e.id===undefined||e.id===a);
  const k=title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^a-z0-9\u00c0-\uffff]+/g,' ').trim();
  const genres=[...new Set([e.storeGenres?.[k],...(e.trackGenres?.[k]||[])].filter(Boolean))];
  const tags=genres.length?genres:e.profileGenres||[e.storeGenre].filter(Boolean);
  return track([a,title,e.artists?.[k]||e.artist,e.title,
    Number(e.releaseDates?.[k]?.split('-')[0])||e.year||0,
    e.cover?.startsWith('https://')?art(e.cover.slice(8)):'',
    e.storeIds?.[k]||0,tags.slice(0,4)]);
}
export function musicSnapshot({orbit=[],preferences:{saved=[],playlists=[]}={}}){
  let count=orbit.length+saved.length;
  check(count<=5000&&playlists.length<=256&&Array.isArray(saved));
  const music={version:1,orbit:orbit.map(({track:t,plays=0,searches=0,liked=false})=>{
    check(typeof liked==='boolean');
    return {track:track(t),plays:number(plays),searches:number(searches),liked};
  }),saved:[],albums:[],playlists:playlists.map(({title,tracks})=>{
    count+=tracks.length;
    check(count<=5000);
    return {title:label(title,240,true),tracks:tracks.map(track)};
  })};
  for(const item of saved)(item.t?music.saved:music.albums).push(bookmark(item));
  check(Buffer.byteLength(JSON.stringify(music))<=1048576);
  return music;
}

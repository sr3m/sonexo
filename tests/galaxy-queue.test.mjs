import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {spanishModule} from './localized-module.mjs';

const read=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const create=spanishModule('SEED','matchMedia','limit','$','document','ic','youtubePlayback',[
 ...engineFiles.map(read),read('features/playlist/mix.js'),read('services/youtube-export.js'),
 read('features/playlist/transfer.js'),
 'return {shareAffinityQueue,galaxyQueueTracks,makeMix,recordingKey,songs:SEED.map(a=>item(a,a.tracks[1]))}'
].join('\n'));

function setup(missing=false){
 let link;
 const button={replaceWith(el){link=el}},status={},ids=new Map();
 const api=create(JSON.parse(read('data/catalog.json')),()=>({matches:false}),(x,a,b)=>Math.min(b,Math.max(a,x)),
  id=>id==='shareYouTubeQueue'?(link?null:button):status,{createElement:tag=>({tag})},()=>'',{
   playlistVideo(v){
    if(missing&&v===api.songs[0])return null;
    if(!ids.has(v))ids.set(v,String(ids.size+1).padStart(11,'0'));
    return ids.get(v);
   },async candidates(){}
  });
 return {...api,status,ids,link:()=>link};
}

test('The shared center precedes orbit tracks by affinity, then center matches',async()=>{
 const {songs,shareAffinityQueue,makeMix,recordingKey,ids,link}=setup();
 const [seed,a,b]=songs;
 const edges=[{v:b,score:1,linked:false},{v:a,score:9},{v:seed},{v:{...a}}];
 const expected=[seed,a,b];
 const seen=new Set(expected.map(recordingKey));
 for(const v of makeMix(seed,[],30).tracks){
  if(!seen.has(recordingKey(v)))expected.push(v);
  seen.add(recordingKey(v));
 }
 await shareAffinityQueue(seed,edges);
 assert.equal(link().tag,'a');
 assert.equal(link().className,'chip');
 const videos=new URL(link().href).searchParams.get('video_ids').split(',');
 assert.equal(videos.length,20);
 assert.deepEqual(videos,expected.slice(0,20).map(v=>ids.get(v)));
});

test('An unavailable seed never promotes a recommendation to first place',async()=>{
 const {songs,status,shareAffinityQueue,link}=setup(true);
 await shareAffinityQueue(songs[0],[{v:songs[1]}]);
 assert.match(status.textContent,/No encontramos el video/);
 assert.equal(link(),undefined);
});

test('The queue follows playback at click time even when the map shows another song',()=>{
 const source=read('features/library/galaxies.js');
 const handler=source.split("$('shareYouTubeQueue').onclick=")[1].split("if(!song)$('copyGalaxy')")[0];
 const v={id:1,t:'Map'},current={id:2,t:'Playing'},map={edges:['map']};
 const click=Function('currentSample','v','map','connections','shareAffinityQueue','return '+handler);
 const run=playing=>click(playing,v,map,s=>[s.id],(...args)=>args)();
 assert.deepEqual(run(current),[current,[2]]);
 assert.deepEqual(run(null),[v,map.edges]);
});

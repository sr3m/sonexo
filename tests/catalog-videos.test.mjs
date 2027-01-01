import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {catalogVideoInfo,catalogVideos,orderVideoCandidates,videoIdentity} from '../src/data/youtube.js';

const albums=JSON.parse(readFileSync(new URL('../src/data/catalog.json',import.meta.url),'utf8'));

test('El índice se crea en la primera consulta y conserva el orden de los videos y los invitados',async()=>{
  // Aislar el catálogo para contar sus lecturas sin depender del orden de las pruebas.
  const {youtubePicks,catalogVideos:lookup}=await import('../src/data/youtube.js?first-lookup');
  const rows=youtubePicks.slice();
  let reads=0;
  Object.defineProperty(youtubePicks,0,{get(){reads++;return rows[0]}});
  for(const [artist,title,...ids] of rows){
    const song=videoIdentity(artist,title);
    assert.deepEqual(lookup(song),ids);
    if(song.guest)assert.deepEqual(lookup({artist:song.artist+' '+song.guest,title:song.title}),ids);
  }
  assert.equal(reads,1);
});

test('La edición solicitada y las palabras del título se respetan al comparar versiones',()=>{
  const song=videoIdentity('Banda','Live Forever (Remix)');
  const rows=[
    {title:'Live Forever',channel:'Banda'},
    {title:'Live Forever (Remix)',channel:'Otro grupo'},
    {title:'Live Forever (Remix) [Lyrics]',channel:'Banda'},
    {title:'Banda - Live Forever (Remix)',channel:'BandaVEVO'},
    {title:'Live Forever (Remix)',channel:'Banda - Topic'}
  ];
  assert.deepEqual(orderVideoCandidates(song,rows),[rows[4],rows[2],rows[3],rows[1],rows[0]]);
});

test('El canal del artista tiene prioridad y, entre terceros, las letras preceden a los títulos promocionales',()=>{
  const song=videoIdentity('Mi Banda','Señales');
  const plain={title:'Señales',channel:'Mi Banda - Topic'};
  const clip={title:'Mi Banda - Señales (Official Music Video)',channel:'Mi Banda'};
  for(const tag of ['Lyrics','LYRIC VIDEO','letra','Letras']){
    const lyric={title:'Mi Banda - Señales ('+tag+')',channel:'Canciones'};
    const remix={title:'Señales (Remix) '+tag,channel:'Mi Banda'};
    const wrong={title:'Mi Banda - Otro tema (Lyrics)',channel:'Mi Banda'};
    const rows=[clip,remix,wrong,lyric];
    assert.equal(orderVideoCandidates(song,rows)[0],clip);
    const thirdParty={...clip,channel:'Promociones'};
    assert.equal(orderVideoCandidates(song,[thirdParty,remix,wrong,lyric])[0],lyric);
    assert.equal(orderVideoCandidates(song,[...rows,plain])[0],plain);
    assert.equal(rows[0],clip);
  }
});

test('Una grabación de duración compatible desplaza al videoclip largo sin incluir otras versiones',()=>{
  const song=videoIdentity('Banda','Señales');
  const clip={title:'Banda - Señales (Official Music Video)',channel:'Banda',duration:241};
  const lyric={title:'Banda - Señales (Lyrics)',channel:'Canal de letras',duration:175};
  const other=[{title:'Señales (Lyrics)',channel:'Otro grupo',duration:174},
    ...['Remix','Cover','Live','No Lyrics','Instrumental','Sped Up'].map(tag=>
      ({title:'Banda - Señales ('+tag+')',channel:'Banda',duration:174}))];
  const rows=[clip,...other,lyric];
  const ordered=orderVideoCandidates(song,rows,rows.length,174);
  assert.equal(ordered[0],lyric);
  assert.deepEqual(new Set(ordered),new Set(rows));
  assert.equal(orderVideoCandidates(song,[clip,...other],1,174)[0],clip);
  assert.equal(orderVideoCandidates(song,rows,rows.length,241)[0],clip);
  assert.equal(rows[0],clip);
  // No confundir unos segundos de silencio con una edición distinta.
  assert.equal(orderVideoCandidates(song,[{...clip,duration:179},lyric],2,174)[0].title,clip.title);
  assert.equal(orderVideoCandidates(song,[clip,{...lyric,duration:180}],2,174)[0],clip);
  const audio={title:'Banda - Señales (Official Audio)',channel:'Banda',duration:178};
  assert.equal(orderVideoCandidates(song,[clip,lyric,audio],3,174)[0],audio);
});

test('Sin duración de álbum se exige acuerdo entre canales para dar prioridad a una letra de terceros',()=>{
  const song=videoIdentity('Banda','Señales');
  const clip={title:'Banda - Señales (Video oficial)',channel:'Banda',duration:260};
  const lyric={title:'Banda - Señales (Letra)',channel:'Canal Uno',duration:198};
  const other={...lyric,channel:'Canal Dos',duration:200};
  assert.equal(orderVideoCandidates(song,[clip,lyric])[0],clip);
  assert.equal(orderVideoCandidates(song,[clip,lyric,{...other,channel:'CANAL UNO'}])[0],clip);
  assert.equal(orderVideoCandidates(song,[clip,lyric,other])[0],lyric);
  assert.equal(orderVideoCandidates(song,[clip,lyric,other,{...lyric,duration:219},{...other,duration:220}])[0],clip);
  const audio={title:'Banda - Señales (Audio oficial)',channel:'Sello'};
  assert.equal(orderVideoCandidates(song,[clip,audio],1)[0],audio);
});

test('La duración también distingue el videoclip con invitado y respeta la edición pedida',()=>{
  const song=videoIdentity('Banda','Señales (feat. Artista)');
  const clip={title:'Banda - Señales (Official Music Video) ft. Artista',channel:'Banda',duration:250};
  const audio={title:'Banda - Señales (feat. Artista) [Official Audio]',channel:'Sello',duration:200};
  const different={title:'Banda - Señales (feat. Otro) [Official Audio]',channel:'Banda',duration:200};
  assert.equal(orderVideoCandidates(song,[clip,different,audio],2,200)[0],audio);
  assert.equal(orderVideoCandidates(song,[clip,different],2,200)[0],clip);
});

test('Un video oficial del sello o una letra desplazan covers y demostraciones instrumentales',()=>{
  const song=videoIdentity('Mi Banda','Señales');
  const variants=['Guitar Playthrough','Drum Cam','Cover','Instrumental'].map(tag=>({
    title:'Señales ('+tag+')',channel:'Mi Banda'
  }));
  for(const tag of ['Official Music Video','Lyrics']){
    const match={title:'Mi Banda - Señales ('+tag+')',channel:'Sello'};
    assert.deepEqual(orderVideoCandidates(song,[...variants,match],variants.length),[match,...variants]);
  }
});

test('Las etiquetas sin letra o sin voz no reciben prioridad de video con letras',()=>{
  const song=videoIdentity('Mi Banda','Señales');
  const official={title:'Mi Banda - Señales (Official Audio)',channel:'Sello'};
  const tags=['No Lyrics','No Lyric','Non-Lyrics','Non Lyric',
    'No Voice Lyrics','Non Voice Lyrics','NO-VOICES Lyrics','No Vocals Lyrics','Non-Vocal Lyrics'];
  for(const tag of tags){
    const variant={title:`Señales (${tag})`,channel:'Mi Banda'};
    assert.deepEqual(orderVideoCandidates(song,[variant,official]),[official,variant],tag);
  }
});

test('Sin letras ni título breve se conserva el orden de la búsqueda',()=>{
  const song=videoIdentity('Mi Banda','Señales');
  const rows=[
    {title:'Mi Banda - Señales en concierto desde Madrid',channel:'Festival'},
    {title:'Señales (Cover)',channel:'Mi Banda'},
    {title:'Señales (Remix Lyrics)',channel:'Mi Banda'}
  ];
  assert.deepEqual(orderVideoCandidates(song,rows),rows);
  assert.deepEqual(orderVideoCandidates(song,[...rows].reverse()),[...rows].reverse());
});

test('Cada canción del catálogo local tiene videos de respaldo válidos y sin duplicados',()=>{
  for(const {artist,tracks} of albums){
    for(const title of tracks){
      const label=artist+' — '+title;
      const ids=catalogVideos(videoIdentity(artist,title));
      assert.ok(ids.length>0,label);
      assert.equal(new Set(ids).size,ids.length,label);
      for(const id of ids)assert.match(id,/^[a-zA-Z0-9_-]{11}$/,label);
    }
  }
});

test('This Dream of You conserva el orden de los videos de respaldo al quitar el sufijo Single',()=>{
  for(const title of ['This Dream of You','This Dream Of You - Single']){
    const ids=catalogVideos(videoIdentity('Martin Garrix',title));
    assert.deepEqual(ids.slice(0,2),['zzCGlkpn3Vc','e1wuXSQFbQ0']);
  }
  assert.deepEqual(catalogVideos(videoIdentity('Martin Garrix','This Dream of You (Remix)')),[]);
});

test('Las diez canciones de 2026 de Poom tienen el video oficial como primer respaldo',()=>{
  const tracks=['Timide','Sans Filtre','Imposteur','Carpe Diem','Comme un Homme',
    'Sexy','Se Taire','En Solo','Drifting',"Je t'aime encore"];
  for(const title of tracks){
    const [id]=catalogVideos(videoIdentity('Poom',title));
    assert.deepEqual(catalogVideoInfo.get(id),{title:'Poom - '+title+' (Visualizer)',channel:'Poom Music'},title);
  }
  const ids=catalogVideos(videoIdentity('POOM','Timide - Single'));
  assert.deepEqual(ids.slice(0,2),['iKEaHPCwT-Q','_g8WkBTsp_s']);
  assert.equal(catalogVideoInfo.get(ids[1]).channel,'WMG Radio');
  assert.deepEqual(catalogVideos(videoIdentity('GIMS','Timide')),[]);
  assert.deepEqual(catalogVideos(videoIdentity('Poom','Timide (KIRARA Remix)')),[]);
});

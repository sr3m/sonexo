import assert from 'node:assert/strict';
import {test} from 'node:test';
import handler, {selectLyrics} from '../api/lyrics.js';

const song = {artist:'Grupo de prueba', title:'Pista única', album:'Álbum de prueba - Single'};
const match = {id:57, artistName:song.artist.toUpperCase(), trackName:'Pista unica',
  albumName:'Álbum de prueba', instrumental:false, plainLyrics:'Texto sintético 1'};
async function request(params, method='GET') {
  const res = {
    headers:{},
    setHeader(name,value) { this.headers[name.toLowerCase()] = value },
    end(body) { this.data = body && JSON.parse(body) }
  };
  const search = typeof params === 'string' ? params : new URLSearchParams(params);
  await handler({method,url:'/api/lyrics?'+search},res);
  return res;
}

test('El resultado conserva intérprete, título y edición y prefiere el disco correcto',async t=>{
  const fetch = t.mock.method(globalThis,'fetch',async ()=>Response.json([
    {...match,id:1,artistName:'Otro grupo'}, {...match,id:2,trackName:'Pista única (live)'},
    {...match,id:3,albumName:'Recopilación'}, match
  ]));
  const [response,head] = await Promise.all([request(song),request(song,'HEAD')]);
  assert.equal(response.statusCode,200);
  assert.deepEqual(response.data,{lyrics:match.plainLyrics,instrumental:false,source:'https://lrclib.net/api/get/57'});
  assert.equal(response.headers['cache-control'],'no-store');
  assert.equal(response.headers['access-control-allow-origin'],'*');
  assert.equal(head.statusCode,200);
  assert.equal(head.data,undefined);
  assert.equal(fetch.mock.callCount(),1);
  const [url,options] = fetch.mock.calls[0].arguments;
  const href = new URL(url);
  assert.equal(href.origin+href.pathname,'https://lrclib.net/api/search');
  assert.equal(href.searchParams.get('artist_name'),song.artist);
  assert.equal(href.searchParams.get('track_name'),song.title);
  assert.match(options.headers['User-Agent'],/Sonexo.*https:\/\/www\.sonexo\.app/);
  assert.equal(options.redirect,'error');
  assert(options.signal instanceof AbortSignal);
});

test('LRC sin letra plana devuelve texto sin metadatos ni marcas de tiempo',()=>{
  const syncedLyrics = '\uFEFF[ar:Prueba]\r\n[00:01.234][00:03.45] Texto A\r\n[01:10] <01:10.34>Texto B\n[01:12.01]';
  const row = {...match,plainLyrics:null,syncedLyrics};
  const result = selectLyrics([row],{artist:song.artist,title:song.title});
  assert.equal(result.lyrics,'Texto A\nTexto B');
  assert.deepEqual(result.cues,[
    {time:1.234,text:'Texto A'},{time:3.45,text:'Texto A'},
    {time:70,text:'Texto B',words:[{time:70.34,text:'Texto B'}]},{time:72.01,text:''}
  ]);
  assert.equal(selectLyrics([{...row,syncedLyrics:'[00:01.12]'}],song),undefined);
  assert.deepEqual(selectLyrics([{...row,instrumental:true}],song),
    {lyrics:'',instrumental:true,source:'https://lrclib.net/api/get/57'});
});

test('El LRC desempata entre ediciones equivalentes y mantiene el texto del perfil',async t=>{
  const timed = {...match,id:58,syncedLyrics:'[00:01]Prueba'};
  t.mock.method(globalThis,'fetch',async ()=>Response.json([match,timed]));
  assert.deepEqual((await request(song)).data,{
    lyrics:match.plainLyrics,instrumental:false,source:'https://lrclib.net/api/get/58',cues:[{time:1,text:'Prueba'}]
  });
  const alternate = {...timed,albumName:'Otro disco'};
  assert.deepEqual(selectLyrics([alternate,match],song),selectLyrics([match],song));
  assert.equal(selectLyrics([{...timed,artistName:'Otro'}],song),undefined);
});

test('En la misma edición gana la mayor cantidad de marcas útiles y los empates mantienen el orden',()=>{
  const line = {...match,syncedLyrics:'[00:01]Uno dos tres'};
  const delayed = {...match,id:58,syncedLyrics:'[00:01]<00:01.20>Uno dos tres'};
  const words = {...match,id:59,albumName:song.album,syncedLyrics:'[00:01]Uno <00:02>dos <00:03>tres'};
  const tie = {...words,id:60,syncedLyrics:'[00:01]<00:01>Uno <00:02>dos <00:03>tres<00:04>'};
  const choose = (rows,query=song)=>selectLyrics(rows,query).source;
  assert.equal(choose([line,delayed]),choose([delayed]));
  assert.equal(choose([line,delayed,words,tie]),choose([words]));
  assert.equal(choose([tie,words]),choose([tie]));
  assert.equal(choose([line,words],{...song,album:''}),choose([words]));
  assert.equal(choose([line,{...words,albumName:'Otro disco'}],{...song,album:''}),choose([line]));
  assert.equal(choose([...Array(20).fill(line),words]),choose([line]));
});

test('Un comienzo único retrasado respeta repeticiones, desfase y el límite de la línea siguiente',()=>{
  const syncedLyrics = '[offset:+100]\n[00:01][00:05]<00:01.50>A<00:02>\n[00:07]<00:08>B\n[00:08]<00:08>C';
  assert.deepEqual(selectLyrics([{...match,syncedLyrics}],song).cues,[
    {time:.9,text:'A',words:[{time:1.4,text:'A'}]},{time:1.9,text:''},
    {time:4.9,text:'A',words:[{time:5.4,text:'A'}]},{time:5.9,text:''},
    {time:6.9,text:'B'},{time:7.9,text:'C'}
  ]);
});

test('Ordena marcas, agrupa voces y respeta el offset en líneas y palabras repetidas',()=>{
  const syncedLyrics = [
    '[00:11.0] Texto C', '[00:11.00] Texto D', '[00:00.10]',
    '[00:02] [00:07] <00:02.10>Uno <00:02:45>dos<00:03>', '[offset:+250]'
  ].join('\n');
  assert.deepEqual(selectLyrics([{...match,syncedLyrics}],song).cues,[
    {time:0,text:''},
    {time:1.75,text:'Uno dos',words:[{time:1.85,text:'Uno '},{time:2.2,text:'dos'}]},
    {time:2.75,text:''},
    {time:6.75,text:'Uno dos',words:[{time:6.85,text:'Uno '},{time:7.2,text:'dos'}]},
    {time:7.75,text:''},
    {time:10.75,text:'Texto C\nTexto D'}
  ]);
  const delayed = '[offset:-120]\r[00:01.2]Por<00:01.30>ciones\r[00:02]Fin';
  assert.deepEqual(selectLyrics([{...match,syncedLyrics:delayed}],song).cues,[
    {time:1.32,text:'Porciones',words:[{time:1.32,text:'Por'},{time:1.42,text:'ciones'}]},
    {time:2.12,text:'Fin'}
  ]);
});

test('Marcas inválidas, vacías o excesivas dejan el texto disponible sin karaoke',()=>{
  for (const syncedLyrics of [null,'[ti:Título]\n[00:00]\n[01:20]', '[01:70]A', '[00:01]'+ 'x'.repeat(64000),
    '[00:01]A\nB\n[00:04]C','[00:01]A <00:82>B',
    '[00:01]'.repeat(2049)+'A','[00:02]'.repeat(1000)+'x'.repeat(70)]) {
    assert.deepEqual(selectLyrics([{...match,syncedLyrics}],song),selectLyrics([match],song));
  }
  const syncedLyrics='[00:03]Uno <00:02>dos';
  assert.deepEqual(selectLyrics([{...match,syncedLyrics}],song).cues,[{time:3,text:'Uno dos'}]);
});

test('Conserva al invitado cuando el servicio lo incluye en el crédito de artista',()=>{
  const requested = {...song,title:song.title+' (feat. Solista)'};
  assert.equal(selectLyrics([match],requested),undefined);
  assert.equal(selectLyrics([{...match,artistName:song.artist+' & Solista'}],requested).lyrics,match.plainLyrics);
});

test('Un homónimo, un directo, un remix y un identificador no válido quedan fuera',async t=>{
  t.mock.method(globalThis,'fetch',async ()=>Response.json([
    {...match,artistName:'Otro intérprete'},{...match,trackName:'Pista única remix'},
    {...match,albumName:'Directo en vivo'}, {...match,id:'https://example.com'},
    {...match,plainLyrics:'x'.repeat(64001)}
  ]));
  assert.equal((await request(song)).statusCode,404);
});

test('Los datos de consulta no válidos y el preflight nunca se envían al proveedor',async t=>{
  const fetch = t.mock.method(globalThis,'fetch',async ()=>{throw Error()});
  for (const params of ['artist=a','title=t','artist=a&title=t&title=t','artist=a&title=t&url=invalid',
    {...song,title:'  '},{...song,album:'a'.repeat(257)},{...song,artist:'A\nB'}]) {
    assert.equal((await request(params)).statusCode,400);
  }
  assert.equal((await request(song,'POST')).statusCode,405);
  assert.equal((await request(song,'OPTIONS')).statusCode,204);
  assert.equal(fetch.mock.callCount(),0);
});

test('Un error de transporte no se interpreta como letra inexistente',async t=>{
  t.mock.method(globalThis,'fetch',async ()=>new Response('Error de red',{status:502}));
  assert.equal((await request(song)).statusCode,502);
});

test('Se respeta Retry-After para otras búsquedas de la misma instancia',async t=>{
  const fetch = t.mock.method(globalThis,'fetch',async ()=>new Response('',{status:429,headers:{'Retry-After':'12'}}));
  const first = await request(song), next = await request({...song,title:'Otra pista'});
  assert.equal(first.statusCode,429);
  assert(+first.headers['retry-after']>=12);
  assert.equal(next.statusCode,429);
  assert(+next.headers['retry-after']>=11);
  assert.equal(fetch.mock.callCount(),1);
});

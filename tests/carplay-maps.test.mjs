import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {carGenres, carMusicLinks, carPlayMaps} from '../scripts/ios-carplay.mjs';
import {youtubePicks} from '../src/data/youtube.js';

const read = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const bundled = read('ios/Sonexo/AffinityMaps.json');
const links = read('ios/Sonexo/CarMusicLinks.json');

test('The bundled CarPlay maps reproduce Sonexo’s default affinity ranking', () => {
  const maps = carPlayMaps();
  assert.deepEqual(maps, carPlayMaps(), 'Independent runs should return identical recommendations');
  assert.deepEqual(bundled, maps, 'Refresh the maps with node scripts/ios-carplay.mjs');
  assert.equal(bundled.length, 12);
  assert.equal(new Set(bundled.map(([center]) => center.artist)).size, 12);
});

test('CarPlay classifies individual recordings with the genre map and explicit style lists', () => {
  const genres = read('ios/Sonexo/CarGenres.json');
  assert.deepEqual(genres, carGenres(), 'Refresh the genre index with node scripts/ios-carplay.mjs');
  assert.equal(Object.keys(genres).length, 14);
  const albums = new Map(read('src/data/catalog.json').map(a => [a.url, a]));
  for (const discs of Object.values(genres)) {
    assert.ok(Object.keys(discs).length);
    for (const [url, indices] of Object.entries(discs)) {
      assert.deepEqual(indices, [...new Set(indices)].sort((a, b) => a - b));
      assert.ok(indices.length && indices.every(i => Number.isInteger(i) && albums.get(url)?.tracks[i]));
    }
  }
  const titles = (style, album) => {
    const a = [...albums.values()].find(a => a.title === album);
    return (genres[style][a.url] || []).map(i => a.tracks[i]);
  };
  assert.deepEqual(titles('bachata', 'MOTOMAMI'), ['LA FAMA']);
  assert.deepEqual(titles('merengue', 'Un Verano Sin Ti'), ['Después de la Playa']);
  assert.deepEqual(titles('rock alternativo', 'After Hours'), []);
  assert.deepEqual(titles('r&b', 'Fórmula, Vol. 1'), []);
  assert.equal(titles('r&b', 'After Hours').length, 14);
  assert.equal(titles('r&b', 'Dawn FM').length, 16);
  assert.deepEqual(titles('funk', 'Dawn FM'), []);
  assert.equal(titles('disco', 'Dawn FM').length, 16);
  assert.equal(titles('metalcore', 'Heroine').length, 11);
});

test('Each offline map has a center and eight distinct catalog connections without album IDs', () => {
  const catalog = read('src/data/catalog.json');
  for (const map of bundled) {
    assert.equal(map.length, 9);
    assert.equal(new Set(map.map(song => song.title)).size, 9);
    assert.equal(new Set(map.slice(1).map(song => song.artist)).size, 8);
    for (const {artist, album, title, storeID} of map) {
      const source = catalog.find(a => a.artist === artist && a.title === album);
      assert.ok(source?.tracks.includes(title));
      if (storeID !== null) {
        assert.match(storeID, /^[1-9]\d{0,14}$/);
        assert.ok(Object.values(source.storeIds).includes(Number(storeID)));
        assert.notEqual(storeID, source.url.split('/').pop());
      }
    }
  }
});

test('CarPlay links reproduce the curated picks and cover every album and map track', () => {
  assert.deepEqual(links, carMusicLinks(), 'Refresh the links with node scripts/ios-carplay.mjs');
  assert.deepEqual(links, carMusicLinks([...youtubePicks].reverse()));
  for (const [artist, title, ...ids] of youtubePicks) {
    const id = links[artist]?.[title];
    assert.match(id, /^[A-Za-z0-9_-]{11}$/);
    assert.ok(ids.includes(id), artist + ' — ' + title);
  }
  const songs = read('src/data/catalog.json').flatMap(({artist, tracks}) => tracks.map(title => ({artist, title})));
  assert.equal(songs.length, 426);
  for (const {artist, title} of [...songs, ...bundled.flat()]) assert.ok(links[artist]?.[title], artist + ' — ' + title);
  assert.equal(links['Drake, Future & Molly Santana']['Ran To Atlanta'], links.Drake['Ran To Atlanta']);
  assert.equal(links['Drake & 21 Savage']['B’s On The Table'], links.Drake['B’s On The Table']);
  assert.equal(Object.values(links).flatMap(Object.keys).length, youtubePicks.length + 2);
});

test('CarPlay uses the local player’s preferred version and preserves exact artist and song labels', () => {
  assert.equal(links.Drake.Dust, 'cdpofb3Pzx8');
  assert.equal(links['The Weeknd']['Blinding Lights'], '4NRXx6U8ABQ');
  assert.equal(links.Aventura['Obsesión'], 'eawanFgOUJk');
  assert.equal(links['Caramelos de Cianuro'].Verano, 'b10jbEc-1jo');
  assert.equal(links.Aventura.Obsesion, undefined);
  assert.equal(links['The Weeknd']['Blinding Lights (Remix)'], undefined);
  assert.equal(links['The Weeknd']['After Hours'].length, 11, 'A title track is still a song');
});

test('Invalid IDs, full albums and conflicting choices never override an exact song link', () => {
  const a = 'AAAAAAAAAAA', b = 'BBBBBBBBBBB';
  const picks = [
    ['Band', 'Single', 'https://example.com', 'bad', 'invalid?id!', 12345678901, a, b],
    ['Band', 'Full Album', a], ['Band', 'Álbum completo', b], ['Caramelos de Cianuro', 'Verano', 'zxsw8j3hHFA'],
    ['Band', 'Bad ID', 'aaaaaaaaaaaa'], ['Band', 'Conflict', b], ['Band', 'Conflict', 'CCCCCCCCCCC'],
    ['Band', 'Conflict', b], ['Another artist', 'Conflict', b],
  ];
  const metadata = new Map([[a, {title:'Band — Full Album', channel:'Band'}]]);
  const expected = {Band:{Single:b}, 'Another artist':{Conflict:b}};
  assert.deepEqual(carMusicLinks(picks, metadata), expected);
  assert.deepEqual(carMusicLinks(picks.reverse(), metadata), expected);
});

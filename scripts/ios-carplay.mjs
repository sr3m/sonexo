// Run node scripts/ios-carplay.mjs after changing the catalog, video picks or affinity engine.
import {readFileSync, writeFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';
import {catalogVideoInfo, orderVideoCandidates, videoIdentity, videoText, youtubePicks} from '../src/data/youtube.js';

const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
const centers = [
  'Blinding Lights', 'Bachata Rosa', 'Let It Happen', 'Obsesión',
  'Yellow', 'Ojitos Lindos', 'Get Lucky', 'CANDY',
  'Do I Wanna Know?', 'Todo de Ti', 'Levitating', 'PROVENZA',
];

function catalog() {
  // Empty storage keeps recommendations independent of local preferences.
  const engine = Function('SEED', 'matchMedia', 'localStorage', 'tr', engineFiles.map(read).join('\n') +
    '\nreturn {albums, item, related, clean, genreNetwork, musicalGenres};');
  return engine(JSON.parse(read('data/catalog.json')), () => ({matches:false}), {getItem:() => null}, es => es);
}

export function carPlayMaps() {
  // Use the same ranked and artist-diversified branches as the first web view.
  const {albums, item, related, clean} = catalog();
  function song({a, t, artist}) {
    const id = a.storeIds?.[clean(t)];
    return {title:t, artist, album:a.title, storeID:Number.isSafeInteger(id) && id > 0 ? String(id) : null};
  }
  return centers.map(title => {
    const matches = albums.filter(album => album.tracks.includes(title));
    if (matches.length !== 1) throw Error(`Expected one catalog album for ${title}`);
    const center = item(matches[0], title);
    const neighbors = related(center, 8);
    if (neighbors.length !== 8 || neighbors.some(row => !row.linked)) throw Error(`Incomplete map for ${title}`);
    return [song(center), ...neighbors.map(row => song(row.v))];
  });
}

export function carGenres() {
  const {albums, item, clean, genreNetwork, musicalGenres} = catalog();
  const songs = albums.flatMap(a => a.tracks.map(t => item(a, t)));
  const {list} = genreNetwork(songs, new Map());
  const styles = ['bachata', 'reguetón', 'pop latino', 'synth pop', 'indie pop', 'rock alternativo',
    'electrónica', 'dance pop', 'hip hop', 'r&b', 'funk', 'disco', 'merengue', 'metalcore'];
  return Object.fromEntries(styles.map(style => {
    // Three CarPlay styles have no tracks in the map's store categories.
    const matches = ['funk', 'disco', 'metalcore'].includes(style)
      ? songs.filter(({a, t}) => musicalGenres(a, t).includes(style))
      : list.find(node => node.key === clean(style)).tracks;
    // OfflineCatalog sorts albums by localized artist name. Only track positions are stable.
    const discs = {};
    for (const {a, t} of matches) (discs[a.url] ??= []).push(a.tracks.indexOf(t));
    return [style, discs];
  }));
}

// One exact artist/title pair per song. Keep conflicting choices out of the
// dictionary even if a later record repeats one of the alternatives.
export function carMusicLinks(picks = youtubePicks, metadata = catalogVideoInfo) {
  const choices = new Map();
  function add(artist, title, id) {
    if (!choices.has(artist)) choices.set(artist, new Map());
    const songs = choices.get(artist);
    songs.set(title, songs.has(title) && songs.get(title) !== id ? null : id);
  }
  const wholeAlbum = text => /\b(?:full album|complete album|album completo|disco completo)\b/.test(videoText(text));
  for (const [artist, title, ...ids] of picks) {
    if (!artist?.trim() || !title?.trim() || wholeAlbum(title)) continue;
    // The web player can stop the album containing “Verano” at 3:04. A universal link cannot.
    const rows = ids.filter(id => typeof id === 'string' && /^[\w-]{11}$/.test(id) && id !== 'zxsw8j3hHFA')
      .map(id => ({title:'', channel:'', ...metadata.get(id), id}))
      .filter(row => !wholeAlbum(row.title));
    const [best] = orderVideoCandidates(videoIdentity(artist, title), rows, 0);
    if (best) add(artist, title, best.id);
  }
  // Offline album rows credit the album artist. The iPhone map can credit
  // collaborators instead, but only use credits explicitly listed for that track.
  const {albums, clean} = catalog();
  for (const album of albums) {
    if (!album.artists) continue;
    for (const title of album.tracks) {
      // The catalog stores the credit for “B’s On The Table” with a plain apostrophe.
      const credit = album.artists[clean(title)] ?? album.artists[clean(title.replaceAll('’', "'"))];
      const id = choices.get(album.artist)?.get(title);
      if (credit && id) add(credit, title, id);
    }
  }
  const links = new Map();
  for (const [artist, songs] of choices) {
    const valid = [...songs].filter(([, id]) => id);
    if (valid.length) links.set(artist, Object.fromEntries(valid));
  }
  return Object.fromEntries(links);
}

if (import.meta.main) {
  const maps = carPlayMaps();
  writeFileSync(new URL('../ios/Sonexo/AffinityMaps.json', import.meta.url),
    '[\n' + maps.map(map => JSON.stringify(map)).join(',\n') + '\n]\n');
  writeFileSync(new URL('../ios/Sonexo/CarMusicLinks.json', import.meta.url),
    JSON.stringify(carMusicLinks(), null, 2) + '\n');
  writeFileSync(new URL('../ios/Sonexo/CarGenres.json', import.meta.url),
    JSON.stringify(carGenres()) + '\n');
}

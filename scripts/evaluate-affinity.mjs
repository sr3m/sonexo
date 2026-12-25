// Run with node scripts/evaluate-affinity.mjs. Each pass starts with a fresh
// built-in catalog, empty storage and the same ranking code used by the map.
import {readFileSync} from 'node:fs';
import {engineFiles} from '../build.mjs';

const read = file => readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
const catalog = read('data/catalog.json');
const engine = Function('SEED', 'matchMedia', 'localStorage', 'tr', engineFiles.map(read).join('\n') + `
  const songs = SEED.flatMap(a => a.tracks.filter(t => !interlude(t)).map(t => item(a,t)));
  function excludeAlbum(album) {
    // Also allow running this evaluator with the previous, overlap-only engine.
    if (typeof songModel === 'undefined') return;
    const reference = SEED.filter(a => a !== album).flatMap(a =>
      a.tracks.map(t => trackTags.get(idFor(a, t))).filter(Boolean));
    songModel.profile = descriptorModel(reference, true);
  }
  return {songs, weights, lyricalThemes, makeItem, rankNeighbors, primaryArtistKey, excludeAlbum};
`);

function evaluate(name, signal) {
  const {songs, weights, lyricalThemes, makeItem, rankNeighbors, primaryArtistKey, excludeAlbum} =
    engine(JSON.parse(catalog), () => ({matches:false}), {getItem:() => null}, (_, en) => en);
  // Only score recommendations with known labels. Missing metadata is not a miss.
  const labels = new Map();
  for (const v of songs) {
    const value = signal === 'tempo' ? v.bpm : signal === 'lyrics' ? lyricalThemes(v.a, v.t) : v.profile;
    if (signal === 'tempo' ? value > 0 : value.length) labels.set(v, value);
    if (signal === 'profile') v.profile = [];
  }
  if (signal === 'tempo' || signal === 'lyrics') weights[signal] = 0;

  let queries = 0, recovered = 0, results = 0, hits = 0;
  function query(seed, target) {
    const artist = primaryArtistKey(seed);
    const rows = rankNeighbors(seed, 5, v =>
      labels.has(v) && v.a !== seed.a && primaryArtistKey(v) !== artist, true);
    const matches = rows.filter(({v}) => signal === 'tempo'
      ? Math.abs(target - labels.get(v)) <= 10
      : target.some(label => labels.get(v).includes(label)));
    queries++;
    if (matches.length) recovered++;
    results += rows.length;
    hits += matches.length;
  }
  let heldOut;
  for (const [v, target] of labels) {
    if (signal !== 'descriptor') query(v, target);
    else if (target.length >= 2) {
      // Fit associations without any profiles from the album under test.
      if (heldOut !== v.a) {
        heldOut = v.a;
        excludeAlbum(v.a);
      }
      // One query per song and hidden label. Leave candidates intact.
      for (const hidden of target) {
        const seed = makeItem(v.a, v.t);
        seed.profile = target.filter(label => label !== hidden);
        query(seed, [hidden]);
      }
    }
  }
  if (!queries || !results) throw Error('No data to evaluate ' + name);
  const ratio = (n, total) => `${n}/${total} (${(100 * n / total).toFixed(2)}%)`;
  console.log(`${name} | matching results ${ratio(hits, results)} | queries with a hit ${ratio(recovered, queries)}`);
}

console.log('Top 5 distinct other artists. Percentages measure recovery of hidden catalog labels.');
evaluate('Tempo off (within 10 BPM)', 'tempo');
evaluate('Lyrics off (shared theme)', 'lyrics');
evaluate('All track profiles hidden (shared descriptor)', 'profile');
evaluate('One descriptor hidden from the seed', 'descriptor');

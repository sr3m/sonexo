import {readFileSync} from 'node:fs'
import {engineFiles} from './build.mjs'
import {spanishModule}
  from './tests/localized-module.mjs'

const read = f =>
  readFileSync('src/' + f, 'utf8')
const code = engineFiles.map(read).join('\n')
const load = spanishModule(
  'SEED', 'matchMedia', 'localStorage',
  code + '\nreturn {item, match, weights, ' +
    'prepareSong, songScore, descriptorModel}'
)
const api = load(
  JSON.parse(read('data/catalog.json')),
  () => ({matches: false}),
  {getItem: () => null}
)
function song(id, bpm, genre='Rock') {
  const album = {
    id, title: id, artist: id,
    tags: [], tracks: [id],
    profileGenres: [genre]
  }
  return {...api.item(album, id), bpm}
}
const seed = song('Beacon', 86)
for (const bpm of [0,96,172,178,179]) {
  const b = song('Cobalt', bpm)
  const m = api.match(seed, b, true)
  console.log(bpm, m.mass, m.percent,
    m.criteria, m.starEligible)
}
const b = song('Cobalt', 86, 'Metal')
for (const g of [70, 69]) {
  api.weights.genre = g
  const m = api.match(seed, b, true)
  const fast = api.songScore(
    api.prepareSong(seed),
    api.prepareSong(b)
  )
  console.log(g, m.percent, m.linked, fast)
}
api.weights.genre = 90
const docs = [
  ['x','y'], ['x','y'], ['x'],
  ['z'], ['z'], ['z']
]
const sim = api.descriptorModel(docs, true)
console.log(sim(['x'], ['y']))

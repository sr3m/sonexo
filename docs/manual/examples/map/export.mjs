import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.env.SONEXO_ROOT || '.'
const url = path => pathToFileURL(resolve(root, path))
const { engineFiles } = await import(url('build.mjs'))
const { spanishModule } = await import(
  url('tests/localized-module.mjs')
)
const read = file =>
  readFileSync(url('src/' + file), 'utf8')
const source = engineFiles.map(read).join('\n')
const load = spanishModule(
  'SEED', 'matchMedia', 'localStorage',
  source + '\nreturn {item, match, phoneGeometry, weights}'
)
const api = load(
  JSON.parse(read('data/catalog.json')),
  () => ({ matches: false }),
  { getItem: () => null }
)

function make(id, bpm) {
  const a = {
    id, artist: id, title: id,
    tracks: [id], tags: [],
    profileGenres: ['Rock']
  }
  return { ...api.item(a, id), bpm }
}
const songs = [
  make('A', 86), make('B', 96),
  make('C', 172), make('D', 178),
  make('E', 179), make('F', 0),
  make('G', 88)
]
function compare(seed, candidate) {
  const m = api.match(seed, candidate, true)
  return {
    id: candidate.artist, bpm: candidate.bpm,
    pct: m.percent, mass: m.mass,
    criteria: m.criteria, eligible: m.starEligible
  }
}

const frames = []
for (const tempo of [60, 0]) {
  api.weights.tempo = tempo
  for (const seed of songs) {
    const rows = songs
      .filter(other => other !== seed)
      .map(other => compare(seed, other))
      .sort((a, b) => b.pct - a.pct)
    frames.push({ id: seed.artist, tempo, rows })
  }
}
const layout = api.phoneGeometry(390, 500, 6, true)
const output = new URL('frames.json', import.meta.url)
writeFileSync(output,
  JSON.stringify({ layout, frames }, null, 2) + '\n')
console.table(frames[0].rows)

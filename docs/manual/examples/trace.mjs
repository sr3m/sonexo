import {readFileSync} from 'node:fs'
const read = path => readFileSync('src/' + path, 'utf8')
const seed = JSON.parse(read('data/catalog.json'))
const code = [
  read('core/catalog.js'),
  read('core/versions.js'),
  read('features/search/local.js'),
  'return {byId, item, musicQuery, searchScore,',
  'searchKey, recordingKey, affinityKey}'
].join('\n')
const api = Function('SEED', code)(seed)
const album = api.byId.get('211280098')
const v = api.item(album, 'Obsesión')
const q = api.musicQuery('Obsesión de Aventura')
console.log(v.id, v.artist, v.bpm)
console.log(api.searchKey(v), api.recordingKey(v))
console.log(q)
console.log(api.searchScore(v, q))

import {applyOrbit} from './src/core/orbit.js'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const row = {}
const play = {
  key: 'aventura|obsesion',
  track: ['211280098', 'Obsesión'],
  kind: 'play', id: randomUUID()
}
assert.ok(applyOrbit(row, play))
assert.ok(applyOrbit(row, play))
assert.equal(row.orbit[0].plays, 1)
applyOrbit(row, {...play, id:randomUUID()})
assert.equal(row.orbit[0].plays, 2)
console.log(row.orbit[0])

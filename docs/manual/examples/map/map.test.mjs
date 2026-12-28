import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { decode } from './state.mjs'
const { frames, layout } = JSON.parse(readFileSync(
  new URL('frames.json', import.meta.url), 'utf8'
))
test('Every center has six distinct alternatives', () => {
  assert.equal(frames.length, 14)
  assert.equal(layout.spots.length, 6)
  for (const f of frames) {
    const ids = f.rows.map(r => r.id)
    assert.equal(new Set(ids).size, 6)
    assert.equal(ids.length, 6)
    assert.ok(!ids.includes(f.id))
  }
})
test('Missing tempo raises the percentage but removes evidence', () => {
  const [first, second] = frames[0].rows
  assert.deepEqual(
    [first.id, first.pct, first.mass, first.eligible],
    ['F', 100, 90, false]
  )
  assert.deepEqual(
    [second.id, second.pct, second.mass, second.eligible],
    ['G', 95, 150, true]
  )
})
test('Bad state falls back, zero survives', () => {
  for (const raw of [null, '{', 'true', '{"id":"Z"}'])
    assert.equal(decode(raw, frames), frames[0])
  const saved = decode('{"id":"B","tempo":0}', frames)
  assert.equal(saved.id, 'B')
  assert.equal(saved.tempo, 0)
  assert.ok(saved.rows.every(r => !r.eligible))
})

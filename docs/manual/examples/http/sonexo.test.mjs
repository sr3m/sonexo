import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { start } from './support.mjs'

const root = process.env.SONEXO_ROOT
test('Sonexo retries only the missing album', {
  skip: root ? false : 'Set SONEXO_ROOT to a Sonexo checkout'
}, async t => {
  const path = resolve(root, 'api/search.js')
  const { default: handler } = await import(pathToFileURL(path))
  const origin = await start(t, handler)
  const request = fetch
  const calls = []
  const album = {
    artistName: 'Luz & Mar',
    collectionId: 71,
    collectionName: 'Puerto'
  }
  const song = {
    ...album, kind: 'song', trackId: 90,
    trackName: 'Lago azul', extra: 'discard'
  }
  let failAlbum = true
  t.mock.method(globalThis, 'fetch', async url => {
    const params = new URL(url).searchParams
    const entity = params.get('entity')
    calls.push(entity)
    if (entity === 'album' && failAlbum) {
      failAlbum = false
      return new Response(null, { status: 503 })
    }
    const row = entity === 'song'
      ? song : { ...album, wrapperType: 'collection' }
    return Response.json({ results: [row] })
  })

  const api = origin + '/api/search?term='
  const invalid = await request(api + 'x')
  assert.equal(invalid.status, 400)
  assert.deepEqual(calls, [])

  const first = await request(api + 'lago')
  assert.equal(first.status, 200)
  assert.equal(first.headers.get('cache-control'), 'no-store')
  const partial = await first.json()
  assert.equal(partial.partial, true)
  assert.equal(partial.results.length, 1)
  assert.equal(partial.results[0].trackName, 'Lago azul')
  assert.equal('extra' in partial.results[0], false)
  assert.deepEqual(calls, ['song', 'album'])

  const second = await request(api + 'lago')
  assert.equal(second.status, 200)
  assert.equal(second.headers.get('cache-control'), 'public, max-age=60')
  const full = await second.json()
  assert.equal(full.partial, undefined)
  assert.deepEqual(full.results.map(row => row.kind || row.wrapperType),
    ['song', 'collection'])
  assert.deepEqual(calls, ['song', 'album', 'album'])
})

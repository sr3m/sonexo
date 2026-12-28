import test from 'node:test'
import assert from 'node:assert/strict'
import { start } from './support.mjs'
import { handler } from './handler.mjs'
import { lookup, makeSearch } from './client.mjs'

test('empty and failed searches differ', async t => {
  const origin = await start(t, handler)
  const path = origin + '/api/search?term='
  const empty = await fetch(path + 'zz')
  assert.equal(empty.status, 200)
  assert.deepEqual(await empty.json(), { results: [] })
  const failed = await fetch(path + 'error')
  assert.equal(failed.status, 502)
  assert.deepEqual(await failed.json(), { error: 'upstream_error' })
})

test('route, method and query restrictions', async t => {
  const origin = await start(t, handler)
  const path = origin + '/api/search'
  for (const bad of ['', '?term=x', '?term=la&term=lo',
    '?artist=la', '?term=' + 'a'.repeat(141)]) {
    const res = await fetch(path + bad)
    assert.equal(res.status, 400)
    assert.deepEqual(await res.json(), { error: 'invalid_request' })
  }
  const post = await fetch(path, { method: 'POST' })
  assert.equal(post.status, 405)
  assert.equal(post.headers.get('allow'), 'GET')
  const missing = await fetch(origin + '/missing')
  assert.equal(missing.status, 404)
})

test('page loads all its modules', async t => {
  const origin = await start(t, handler)
  for (const path of ['/', '/app.mjs', '/client.mjs']) {
    const res = await fetch(origin + path)
    assert.equal(res.status, 200)
    const type = path === '/' ? 'text/html' : 'text/javascript'
    assert.ok(res.headers.get('content-type').startsWith(type))
    assert.ok((await res.text()).length > 0)
  }
})

test('client preserves ampersands and partial results', async t => {
  const origin = await start(t, handler)
  const request = fetch
  t.mock.method(globalThis, 'fetch', (path, options) =>
    request(origin + path, options))
  const data = await lookup('Luz & Mar')
  assert.deepEqual(data.results.map(row => row.id), [1, 3])
  const limited = await lookup('luz')
  assert.equal(limited.partial, true)
  assert.equal(limited.results.length, 1)
  await assert.rejects(lookup('x'), /HTTP 400/)
})

test('client rejects broken and misshapen JSON', async t => {
  const replies = [new Response('{'), Response.json({ results: [null] })]
  t.mock.method(globalThis, 'fetch', async () => replies.shift())
  await assert.rejects(lookup('xx'), SyntaxError)
  await assert.rejects(lookup('xx'), /Unexpected catalog format/)
})

test('an older success cannot replace a newer result', async () => {
  const older = Promise.withResolvers()
  const newer = Promise.withResolvers()
  let firstSignal
  const seen = []
  function load(term, signal) {
    if (term === 'la') {
      firstSignal = signal
      return older.promise
    }
    return newer.promise
  }
  const run = makeSearch(load, (text, rows) => seen.push([text, rows]))
  const a = run('la')
  const b = run('lago')
  assert.equal(firstSignal.aborted, true)
  const winner = { results: [{ title: 'Lago azul', artist: 'Luz & Mar' }] }
  newer.resolve(winner)
  await b
  older.resolve({ results: [] })
  await a
  assert.equal(seen.length, 3)
  assert.deepEqual(seen.at(-1), ['Complete · 1', winner.results])
})

test('an older failure cannot replace a newer result', async () => {
  const older = Promise.withResolvers()
  const seen = []
  const run = makeSearch(
    term => term === 'la' ? older.promise : { results: [] },
    text => seen.push(text)
  )
  const a = run('la')
  await run('zz')
  older.reject(Error('late'))
  await a
  assert.deepEqual(seen, ['Looking for la', 'Looking for zz', 'Complete · 0'])
})

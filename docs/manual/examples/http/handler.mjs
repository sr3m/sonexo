import { readFile } from 'node:fs/promises'
import { setTimeout as wait } from 'node:timers/promises'

const rows = [
  { id: 1, title: 'Lago azul', artist: 'Luz & Mar' },
  { id: 2, title: 'Lado B', artist: 'Nina' },
  { id: 3, title: 'Río verde', artist: 'Luz & Mar' }
]

function parseTerm(params) {
  if (params.size !== 1) return null
  const raw = params.get('term')
  if (!raw) return null
  const text = raw.normalize('NFC')
    .trim().replace(/\s+/g, ' ')
  if (text.length < 2 || text.length > 140)
    return null
  return text.toLowerCase()
}

async function search(term) {
  await wait(term === 'la' ? 800 : 30)
  if (term === 'error') throw Error('offline')
  const results = rows.filter(row => {
    const text = row.title + ' ' + row.artist
    return text.toLowerCase().includes(term)
  })
  if (term === 'luz') {
    return { results: results.slice(0, 1), partial: true }
  }
  return { results }
}

const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/app.mjs', ['app.mjs', 'text/javascript']],
  ['/client.mjs', ['client.mjs', 'text/javascript']]
])

export async function handler(req, res) {
  const send = (status, value) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    })
    res.end(JSON.stringify(value))
  }
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return send(405, { error: 'method_not_allowed' })
  }
  let url
  try {
    url = new URL(req.url, 'http://127.0.0.1')
  } catch {
    return send(400, { error: 'invalid_request' })
  }
  if (url.pathname === '/api/search') {
    const term = parseTerm(url.searchParams)
    if (!term) return send(400, { error: 'invalid_request' })
    try {
      const data = await search(term)
      return send(200, data)
    } catch {
      return send(502, { error: 'upstream_error' })
    }
  }
  const page = pages.get(url.pathname)
  if (!page) return send(404, { error: 'not_found' })
  const [name, type] = page
  try {
    const bytes = await readFile(new URL(name, import.meta.url))
    res.writeHead(200, {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store'
    })
    res.end(bytes)
  } catch {
    send(500, { error: 'missing_lab_file' })
  }
}

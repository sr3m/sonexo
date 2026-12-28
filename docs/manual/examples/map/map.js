import { decode } from './state.mjs'
const byId = id => document.getElementById(id)
const stage = byId('stage')
const tempo = byId('tempo')
const status = byId('status')
const key = 'inside-sonexo.map.v1'

function place(node, x, y, size) {
  node.style.left = 100 * x / 390 + '%'
  node.style.top = 100 * y / 500 + '%'
  node.style.width = 100 * size / 390 + '%'
  stage.append(node)
}

function draw(layout, frame) {
  const { cx, cy, size, spots } = layout
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 390 500')
  svg.setAttribute('aria-hidden', 'true')
  stage.replaceChildren(svg)
  const hub = document.createElement('div')
  hub.className = 'node hub'
  hub.textContent = frame.id
  place(hub, cx, cy, size)
  frame.rows.forEach((row, i) => {
    const { x, y, s } = spots[i]
    const line = document.createElementNS(ns, 'line')
    line.setAttribute('x1', cx)
    line.setAttribute('y1', cy)
    line.setAttribute('x2', x)
    line.setAttribute('y2', y)
    svg.append(line)
    const node = document.createElement('button')
    node.className = 'node'
    node.dataset.id = row.id
    node.dataset.eligible = String(row.eligible)
    node.textContent = row.id + ' ' + row.pct + '%'
    const hint = document.createElement('small')
    hint.textContent = (row.bpm || '–') + ' BPM'
    node.append(hint)
    node.setAttribute('aria-label', [
      'Center ' + row.id, row.pct + '%',
      row.bpm ? row.bpm + ' BPM' : 'unknown tempo',
      row.eligible ? 'eligible' : 'ineligible'
    ].join(', '))
    place(node, x, y, s)
  })
  const n = frame.rows.filter(r => r.eligible).length
  status.textContent = 'Center ' + frame.id +
    ' · ' + n + ' of 6 eligible'
  byId('report').textContent =
    JSON.stringify(frame.rows, null, 2)
}

async function start() {
  const response = await fetch('./frames.json')
  if (!response.ok) throw Error('HTTP ' + response.status)
  const { layout, frames } = await response.json()
  let raw
  try { raw = localStorage.getItem(key) } catch {}
  let frame = decode(raw, frames)
  function show(id, weight) {
    frame = frames.find(f =>
      f.id === id && f.tempo === weight
    ) ?? frames[0]
    tempo.checked = frame.tempo === 60
    draw(layout, frame)
    try {
      localStorage.setItem(key, JSON.stringify({
        id: frame.id, tempo: frame.tempo
      }))
    } catch { status.textContent += ' · session only' }
  }
  stage.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const previous = frame.id
    show(button.dataset.id, frame.tempo)
    stage.querySelector('[data-id="' + previous + '"]')
      ?.focus({ preventScroll: true })
  })
  tempo.onchange = () =>
    show(frame.id, tempo.checked ? 60 : 0)
  byId('reset').onclick = () => show('A', 60)
  show(frame.id, frame.tempo)
}
start().catch(error => {
  status.textContent = 'Could not load map · ' + error.message
})

import { lookup, makeSearch } from './client.mjs'

const form = document.querySelector('form')
const field = document.querySelector('#term')
const message = document.querySelector('[role=status]')
const list = document.querySelector('ul')

function render(text, rows = []) {
  message.textContent = text
  const items = rows.map(row => {
    const li = document.createElement('li')
    li.textContent = row.title + ' — ' + row.artist
    return li
  })
  list.replaceChildren(...items)
}

const run = makeSearch(lookup, render)
form.addEventListener('submit', event => {
  event.preventDefault()
  run(field.value.trim())
})

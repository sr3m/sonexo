import {search} from "./catalog.js"

const form = document.querySelector("#finder")
const field = document.querySelector("#query")
const list = document.querySelector("#matches")
const message = document.querySelector("#message")
const selected = document.querySelector("#selected")

let visible = []
let chosen = null

function label(song) {
  return song.title + " · " + song.artist
}

function render() {
  visible = search(field.value)
  list.replaceChildren()
  for (const song of visible) {
    const row = document.createElement("li")
    const button = document.createElement("button")
    button.type = "button"
    button.dataset.id = song.id
    button.textContent = label(song)
    row.append(button)
    list.append(row)
  }
  message.textContent = field.value.trim()
    ? "Matches found — " + visible.length
    : "Type a title or artist."
  markCurrent()
}

function markCurrent() {
  for (const button of list.querySelectorAll("button")) {
    if (button.dataset.id === chosen?.id) {
      button.setAttribute("aria-current", "true")
    } else {
      button.removeAttribute("aria-current")
    }
  }
}

field.addEventListener("input", render)
form.addEventListener("submit", event => {
  event.preventDefault()
  const first = list.querySelector("button")
  if (first) first.focus()
  else field.focus()
})

list.addEventListener("click", event => {
  const button = event.target.closest("button")
  if (!button) return
  chosen = visible.find(song => song.id === button.dataset.id)
  if (!chosen) return
  selected.textContent = label(chosen)
  markCurrent()
})

list.addEventListener("keydown", event => {
  if (event.isComposing) return
  if (event.key === "Escape") {
    field.focus()
    return
  }
  if (!["ArrowUp", "ArrowDown"].includes(event.key)) return
  const buttons = Array.from(list.querySelectorAll("button"))
  const index = buttons.indexOf(event.target)
  if (index < 0) return
  event.preventDefault()
  const step = event.key === "ArrowDown" ? 1 : -1
  const next = (index + step + buttons.length) % buttons.length
  buttons[next].focus()
})

render()

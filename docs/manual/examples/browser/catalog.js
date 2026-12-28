export const songs = [
  {id: "s1", title: "Brújula", artist: "Luz Norte"},
  {id: "s2", title: "Brújula al sur", artist: "Isla Sur"},
  {id: "s3", title: "Puerto azul", artist: "Luz Norte"},
  {id: "s4", title: "Brújula", artist: "Vela Tres"}
]

export function clean(text) {
  return text.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
}

function score(song, q) {
  const title = clean(song.title)
  const artist = clean(song.artist)
  if (title === q) return 600
  if (artist === q) return 500
  if (title.startsWith(q)) return 400
  const fields = title + " " + artist
  for (const word of q.split(" ")) {
    if (!fields.includes(word)) return 0
  }
  return 300
}

export function search(text, rows = songs) {
  const q = clean(text)
  if (!q) return []
  const hits = []
  for (const song of rows) {
    const points = score(song, q)
    if (points > 0) hits.push({song, points})
  }
  hits.sort((a, b) => b.points - a.points)
  return hits.map(hit => hit.song)
}

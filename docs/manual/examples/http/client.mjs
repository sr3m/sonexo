export async function lookup(term, signal) {
  const query = new URLSearchParams({ term })
  const response = await fetch('/api/search?' + query, { signal })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const data = await response.json()
  if (!Array.isArray(data?.results) ||
      !data.results.every(row =>
        typeof row?.title === 'string' &&
        typeof row?.artist === 'string')) {
    throw Error('Unexpected catalog format')
  }
  return data
}

export function makeSearch(load, show) {
  let job = 0
  let active
  return async function run(term) {
    const ticket = ++job
    active?.abort()
    const controller = new AbortController()
    active = controller
    show('Looking for ' + term)
    let data
    try {
      data = await load(term, controller.signal)
    } catch (error) {
      if (ticket !== job) return
      show('Search failed · ' + error.message)
      return
    }
    if (ticket !== job) return
    const label = data.partial ? 'Partial' : 'Complete'
    show(label + ' · ' + data.results.length, data.results)
  }
}

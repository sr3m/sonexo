export function decode(raw, frames) {
  let stored
  try { stored = JSON.parse(raw) }
  catch { return frames[0] }
  return frames.find(f =>
    f.id === stored?.id && f.tempo === stored?.tempo
  ) ?? frames[0]
}

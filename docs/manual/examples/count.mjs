import assert from 'node:assert/strict'
function count(total, visible, refresh) {
  const page = 12
  return Math.min(total,
    Math.max(page, refresh ? visible : 0))
}
assert.equal(count(45, 0, false), 12)
assert.equal(count(60, 24, true), 24)
assert.equal(count(18, 24, true), 18)
assert.equal(count(60, 24, false), 12)

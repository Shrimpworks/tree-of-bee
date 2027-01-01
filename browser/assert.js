'use strict'
// Just enough of Node's assert to run test-api.js in a browser
const same = (a, b) => {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && a.getTime() === b.getTime()
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keys = Object.keys(a)
  return keys.length === Object.keys(b).length && keys.every(k => same(a[k], b[k]))
}
const fail = (what, a, b) => { throw new Error(what + ': ' + String(JSON.stringify(a)).slice(0, 200) + ' instead of ' + String(JSON.stringify(b)).slice(0, 200)) }
module.exports = {
  strictEqual (a, b) { if (!Object.is(a, b)) fail('strictEqual', a, b) },
  deepStrictEqual (a, b) { if (!same(a, b)) fail('deepStrictEqual', a, b) },
  throws (fn, pattern) { try { fn() } catch (e) { if (!pattern.test(e.message)) throw e; return } throw new Error('It should have thrown ' + pattern) }
}

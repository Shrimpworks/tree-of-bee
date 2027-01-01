'use strict'
// Runs in the page. Measures everything with one kind of key and one size, and gives nanoseconds per operation.
// Browsers round their clock to as much as 1 ms, so every measurement covers at least tens of thousands of operations
const { TreeOfBee } = require('../index')
const BTree = require('sorted-btree').default
const { OrderedMap } = require('js-sdsl')

const bee = version => () => {
  const t = new TreeOfBee(null, { version })
  return { add: (k, v) => t.set(k, v), get: k => t.get(k), del: k => t.delete(k), ten: (a, b) => t.range({ gte: a, lt: b }), all: fn => t.forEach(fn) }
}
const makers = {
  'Tree of Bee': bee('auto'),
  'sorted-btree': () => { const t = new BTree(); return { add: (k, v) => t.set(k, v), get: k => t.get(k), del: k => t.delete(k), ten: (a, b) => t.getRange(a, b), all: fn => t.forEachPair((k, v) => { fn(v) }) } },
  'js-sdsl': () => {
    const t = new OrderedMap()
    return {
      add: (k, v) => t.setElement(k, v),
      get: k => t.getElementByKey(k),
      del: k => t.eraseElementByKey(k),
      ten (a, b) { const out = []; const it = t.lowerBound(a); const end = t.lowerBound(b); while (!it.equals(end)) { const p = it.pointer; out.push([p[0], p[1]]); it.next() } return out },
      all: fn => t.forEach(p => fn(p[1]))
    }
  },
  Map: () => { const t = new Map(); return { add: (k, v) => t.set(k, v), get: k => t.get(k), del: k => t.delete(k) } },
  fast: bee('fast'),
  big: bee('big')
}

function random (seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
function makeKeys (kind, n, r) {
  const seen = new Set()
  while (seen.size < n) seen.add(kind === 'num' ? (r() < 0.5 ? Math.floor(r() * 2 ** 40) : r() * 2 ** 40) : String.fromCharCode(...Array.from({ length: 16 }, () => LETTERS.charCodeAt(Math.floor(r() * 62)))))
  return [...seen]
}
const copy = k => typeof k === 'string' ? String.fromCharCode(...Array.from(k, c => c.charCodeAt(0))) : k // as if it came from elsewhere

window.measure = async (kind, n, rounds) => {
  const r = random(n); const keys = makeKeys(kind, n, r); const docs = keys.map(k => ({ id: k }))
  const order = keys.map((_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  const sorted = keys.slice().sort((a, b) => a < b ? -1 : 1)
  const ranges = Array.from({ length: 30000 }, () => { const i = Math.floor(r() * (n - 11)); return [sorted[i], sorted[i + 10]] })
  const times = {}
  const run = (name, n, trees, save) => {
    const time = (what, count, fn) => { const t = performance.now(); fn(); if (save) ((times[name] ||= {})[what] ||= []).push((performance.now() - t) * 1e6 / count) }
    const wanted = Array.from({ length: n }, (_, i) => copy(keys[order[i] % n]))
    const list = Array.from({ length: trees }, makers[name])
    let ok = 0
    time('add', n * trees, () => { for (const t of list) for (let i = 0; i < n; i++) t.add(keys[i], docs[i]) })
    time('get', n * trees, () => { for (const t of list) for (let i = 0; i < n; i++) if (t.get(wanted[i]) !== undefined) ok++ })
    if (ok !== n * trees) throw new Error(name + ' lost keys')
    const t = list[0]
    if (t.ten && save) {
      ok = 0; time('ten', ranges.length, () => { for (const [a, b] of ranges) ok += t.ten(a, b).length })
      if (ok !== ranges.length * 10) throw new Error(name + ' gave wrong ranges')
      ok = 0; time('all', n * trees, () => { for (const t of list) t.all(() => { ok++ }) })
      if (ok !== n * trees) throw new Error(name + ' skipped some')
    }
    const half = n >> 1
    time('del', half * trees, () => { for (const t of list) for (let i = 0; i < half; i++) t.del(wanted[i]) })
  }
  const names = Object.keys(makers)
  const trees = Math.max(1, Math.round(50000 / n))
  for (let i = 0; i < 4; i++) for (const name of names) run(name, Math.min(n, 2000), 5, false)
  for (let i = 0; i < rounds; i++) {
    for (let j = 0; j < names.length; j++) { run(names[(i + j) % names.length], n, trees, true); await new Promise(resolve => setTimeout(resolve, 20)) }
  }
  const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1]
  return Object.fromEntries(names.map(name => [name, Object.fromEntries(Object.entries(times[name]).map(([k, v]) => [k, Math.round(median(v))]))]))
}

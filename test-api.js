'use strict'
// Tests what people import. check.js tests the trees inside
const assert = require('assert')
const { TreeOfBee } = require('./index')
const { compareThings } = require('./compare')
const same = assert.deepStrictEqual
const versions = ['auto', 'simple', 'fast', 'big']

for (const version of versions) {
  const make = pairs => new TreeOfBee(pairs, { version })

  // Like a Map
  const t = make([['b', 2], ['a', 1], ['c', 3], ['a', 'again']])
  same([...t], [['a', 'again'], ['b', 2], ['c', 3]])
  assert.strictEqual(t.size, 3)
  assert.strictEqual(t.set('a', 1), t)
  same([t.get('a'), t.get('x'), t.get('x', 'none'), t.has('a'), t.has('x')], [1, undefined, 'none', true, false])
  t.set('u', undefined)
  same([t.has('u'), t.get('u', 'none'), t.delete('u'), t.delete('u'), t.has('u')], [true, undefined, true, false, false])
  same([t.insert('a', 9), t.insert('d', 4), t.get('a')], [false, true, 1])
  same([[...t.keys()], [...t.values()], [...t.entries()].length], [['a', 'b', 'c', 'd'], [1, 2, 3, 4], 4])
  const seen = []
  t.forEach(function (value, key, tree) { seen.push([value, key, tree === t, this.x]) }, { x: 1 })
  same(seen[0], [1, 'a', true, 1])
  assert.strictEqual(Object.prototype.toString.call(t), '[object TreeOfBee]')
  same([...make(t)], [...t])
  same([...make(new Map([[2, 'b'], [1, 'a']]))], [[1, 'a'], [2, 'b']])

  // Sorted
  same([t.first(), t.last()], [['a', 1], ['d', 4]])
  same(t.range({ gt: 'a', lte: 'c' }), [['b', 2], ['c', 3]])
  same(t.range({ reverse: true, limit: 2 }), [['d', 4], ['c', 3]])
  same(t.range({ lt: 'c', reverse: true, limit: 1 }), [['b', 2]])
  same([t.range().length, t.range({ limit: 0 }), t.range({ gte: 'c', lt: 'a' }), t.range({ gte: undefined, lt: 'b' })], [4, [], [], [['a', 1]]])
  assert.throws(() => t.range({ limit: -1 }), /limit/); assert.throws(() => t.range({ limit: 'x' }), /limit/)
  t.clear()
  same([t.size, t.first(), t.last(), [...t], t.range()], [0, undefined, undefined, [], []])

  // All kinds of keys. NaN has a place of its own
  const mixed = make(); const keys = [[1, 'x'], new Date(5), true, 'text', 10, NaN, null, undefined]
  for (const k of keys) mixed.set(k, String(k))
  same([...mixed.keys()], keys.slice().reverse())
  same([...mixed.keys({ reverse: true })], keys)
  same([mixed.get(new Date(5)) !== undefined, mixed.get([1, 'x']), mixed.get(NaN), mixed.size], [true, '1,x', 'NaN', 8])

  // NaN and invalid dates inside a key are not equal to everything
  const deep = make([[[NaN], 'nan'], [[5], 5], [[-1], -1], [{ a: NaN }, 'a'], [{ a: 1 }, 1], [[new Date(NaN)], 'no date'], [[new Date(1)], 'date'], [new Date(NaN), 'none']])
  same([deep.size, deep.get([NaN]), deep.get([5]), deep.get({ a: NaN }), deep.get([new Date(1)]), deep.get(new Date(NaN))], [8, 'nan', 5, 'a', 'date', 'none'])
  same([...deep.values()], ['none', 'nan', -1, 5, 'no date', 'date', 'a', 1])

  // Own order for strings
  const back = new TreeOfBee([['a', 1], ['b', 2]], { version, compareStrings: (a, b) => a < b ? 1 : a > b ? -1 : 0 })
  same([...back.keys()], ['b', 'a'])

  const tree0 = () => make(Array.from({ length: 3000 }, (_, i) => [i % 2 ? i : 'k' + i, i]))

  // Own order for everything, here from high to low and with names
  const down0 = (a, b) => a.v < b.v ? 1 : a.v > b.v ? -1 : 0
  const own = make(); const o = new TreeOfBee([[{ v: 1 }, 'a'], [{ v: 3 }, 'c'], [{ v: 2 }, 'b'], [{ v: 3 }, 'again']], { version, compare: down0 })
  same([...o.values()], ['again', 'b', 'a']); same(o.get({ v: 2 }), 'b'); same(o.range({ gt: { v: 3 } }).length, 2)
  same([o.set({ v: 2 }, 'B').get({ v: 2 }), o.delete({ v: 1 }), o.size, o.last()[1], own.size], ['B', true, 2, 'B', 0])
  const numbers = new TreeOfBee(Array.from({ length: 500 }, (_, i) => [i, i]), { version, compare: (a, b) => b - a })
  same([numbers.first(), numbers.range({ gte: 10, lt: 7 }), numbers.get(77)], [[499, 499], [[10, 10], [9, 9], [8, 8]], 77])
  const words = new TreeOfBee([['b', 1], ['A', 2], ['a', 3]], { version, compare: (a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0 })
  same([words.size, words.get('a'), words.get('A'), words.get('B')], [2, 3, 3, 1])

  // Own order for arrays and objects only
  const byLength = new TreeOfBee([[[1, 2, 3], 'three'], [[9], 'one'], ['x', 'text'], [5, 'five'], [new Date(1), 'date']], { version, compareObjects: (a, b) => a.length - b.length })
  same([...byLength.values()], ['five', 'text', 'date', 'one', 'three']); same([byLength.get([7]), byLength.get([7, 7])], ['one', undefined])

  // Changing the tree while looping over it
  const busy = make(Array.from({ length: 2000 }, (_, i) => [i, i])); const got = []
  for (const [key] of busy) { got.push(key); busy.delete(key); if (key % 2) busy.delete(key + 1); if (key === 1999) busy.set(5000, 0) }
  same([got.filter(k => k < 2000).length, got[got.length - 1], busy.size], [1001, 5000, 0])

  const down = []
  const few = make([[1, 1], [2, 2], [3, 3]])
  for (const k of few.keys({ reverse: true })) { down.push(k); if (k === 2) few.set(1.5, 0).set(2.5, 0) }
  same(down, [3, 2, 1.5, 1])
  for (const k of few.keys()) { if (k === 1.5) few.clear(); down.push(k) }
  same(down, [3, 2, 1.5, 1, 1, 1.5])

  const loop = make([[1, 1], [2, 2], [3, 3]]); const each = []
  loop.forEach((v, k) => { each.push(k); if (k === 1) { loop.delete(2); loop.set(9, 9) } })
  same(each, [1, 3, 9])
  const all = []; tree0().forEach((v, k) => all.push([k, v])); same(all, [...tree0()])

  // Everything against a plain sorted list
  let seed = 7
  const rnd = n => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n }
  const key = () => [() => rnd(900), () => 'key/' + rnd(900), () => new Date(rnd(50)), () => null][Math.min(3, rnd(10) >> 2)]()
  const tree = make(); let list = []
  for (let step = 0; step < 6000; step++) {
    const k = key(); const at = list.findIndex(p => compareThings(p[0], k) === 0)
    if (rnd(10) < 7) { tree.set(k, step); if (at < 0) { list.push([k, step]); list.sort((a, b) => compareThings(a[0], b[0])) } else list[at][1] = step } else { assert.strictEqual(tree.delete(k), at >= 0); if (at >= 0) list.splice(at, 1) }
    if (step % 10 === 0) {
      const r = {}; const low = ['gt', 'gte', null][rnd(3)]; const high = ['lt', 'lte', null][rnd(3)]
      if (low) r[low] = key(); if (high) r[high] = key()
      if (rnd(2)) r.reverse = true
      if (rnd(2)) r.limit = rnd(200)
      let want = list.filter(([x]) => (!low || compareThings(x, r[low]) > (low === 'gt' ? 0 : -1)) && (!high || compareThings(x, r[high]) < (high === 'lt' ? 0 : 1)))
      if (r.reverse) want.reverse()
      if (r.limit !== undefined) want = want.slice(0, r.limit)
      same(tree.range(r), want); same([...tree.entries(r)], want)
      same([...tree.keys(r)], want.map(p => p[0])); same([...tree.values(r)], want.map(p => p[1]))
      same([tree.size, tree.first(), tree.last()], [list.length, list[0], list[list.length - 1]])
    }
  }
}

assert.throws(() => new TreeOfBee(null, { version: 'bigger' }), /no version/)
assert.throws(() => new TreeOfBee({ version: 'big' }), /Options go second/)
assert.throws(() => new TreeOfBee(null, { compare: () => 0, compareStrings: () => 0 }), /already decides/)
// Switching by itself
const t = new TreeOfBee()
for (let i = 0; i < 120000; i++) t.set(i * 7 % 120011, i)
for (let i = 0; i < 120000; i++) assert.strictEqual(t.get(i * 7 % 120011), i)
console.log('The public API works')

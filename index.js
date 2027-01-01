'use strict'
const { PlainTree, NONE, WITH, WITHOUT } = require('./trees/plain')
const { NumTree } = require('./trees/num')
const { StrTree } = require('./trees/str')
const { FlatNum, FlatStr } = require('./trees/flat')
const { Growing } = require('./trees/auto')
const { SplitTree } = require('./trees/split')
const { compareThings, isDate } = require('./compare')

const lessThan = (a, b) => a < b ? -1 : a > b ? 1 : 0
const simple = () => new PlainTree({ compare: lessThan })
const versions = {
  auto: [() => new Growing('numbers'), () => new Growing('strings')],
  simple: [simple, simple],
  fast: [() => new NumTree(), () => new StrTree()],
  big: [() => new FlatNum(), () => new FlatStr()]
}

const MISSING = {}
const isObject = v => typeof v === 'object' && v !== null && !isDate(v)

// From { gte, lt } to a key and a mode for both sides. A side that is undefined has no limit
const lowMode = range => !range ? NONE : range.gt !== undefined ? WITHOUT : range.gte !== undefined ? WITH : NONE
const highMode = range => !range ? NONE : range.lte !== undefined ? WITH : range.lt !== undefined ? WITHOUT : NONE
const lowOf = (range, mode) => mode === NONE ? undefined : mode === WITH ? range.gte : range.gt
const highOf = (range, mode) => mode === NONE ? undefined : mode === WITH ? range.lte : range.lt

function limitOf (range) {
  if (!range || range.limit === undefined) return Infinity
  if (!(range.limit >= 0)) throw new TypeError('The limit has to be a number from 0 up')
  return Math.floor(range.limit)
}

/** A Map that keeps its keys sorted, and can give you everything between two keys. See index.d.ts for all details */
class TreeOfBee {
  constructor (pairs, { version = 'auto', compare, compareStrings, compareObjects } = {}) {
    if (!Object.prototype.hasOwnProperty.call(versions, version)) throw new Error(`There is no version "${version}". Choose auto, simple, fast or big`)
    if (compare && (compareStrings || compareObjects)) throw new Error('compare already decides about every key, so leave out compareStrings and compareObjects')
    const standard = compareStrings ? (a, b) => compareThings(a, b, compareStrings) : (a, b) => compareThings(a, b)
    this._compare = compare || (compareObjects ? (a, b) => isObject(a) && isObject(b) ? compareObjects(a, b) : standard(a, b) : standard)
    const [numbers, strings] = versions[version]
    this._options = { compare: this._compare, custom: !!compare, customStrings: !!compareStrings, numbers, strings }
    this._changes = 0
    this.clear()
    if (pairs !== undefined && pairs !== null) this._load(pairs)
  }

  _load (pairs) {
    if (typeof pairs[Symbol.iterator] !== 'function') throw new TypeError('The first argument has to be a list of [key, value] pairs. Options go second: new TreeOfBee(null, { version })')
    let list = [...pairs]
    const compare = (a, b) => this._compare(a[0], b[0])
    let sorted = true
    for (let i = 1; i < list.length && sorted; i++) sorted = compare(list[i - 1], list[i]) < 0
    if (!sorted) {
      // Sorting keeps the order of equal keys, so the last one of them is the one that was given last
      list.sort(compare)
      list = list.filter((pair, i) => i === list.length - 1 || compare(pair, list[i + 1]) !== 0)
    }
    this._tree.build(list.map(pair => pair[0]), list.map(pair => pair[1]))
  }

  get size () { return this._tree.size }
  clear () { this._changes++; this._tree = this._options.custom ? new PlainTree(this._options) : new SplitTree(this._options) }

  get (key, otherwise) { return this._tree.get(key, otherwise) }
  has (key) { return this._tree.get(key, MISSING) !== MISSING }
  set (key, value) { this._changes++; this._tree.set(key, value); return this }
  insert (key, value) { this._changes++; return this._tree.insert(key, value) }
  delete (key) { this._changes++; return this._tree.delete(key) }

  range (range) {
    const pairs = []
    const from = lowMode(range); const to = highMode(range)
    this._tree.collect(lowOf(range, from), from, highOf(range, to), to, !!(range && range.reverse), limitOf(range), true, pairs)
    return pairs
  }

  first () { return this.range({ limit: 1 })[0] }
  last () { return this.range({ limit: 1, reverse: true })[0] }

  // Takes a few at a time. After a change to the tree it takes new ones, starting from where it was.
  // So like with a Map, keys removed during a loop don't come up any more, and new ones further on do
  * _each (range, pick) {
    let from = lowMode(range); let to = highMode(range); const reverse = !!(range && range.reverse)
    let low = lowOf(range, from); let high = highOf(range, to)
    let left = limitOf(range); let size = 16
    while (left > 0) {
      const keys = []; const values = []; const ask = Math.min(size, left); const changes = this._changes
      this._tree.collect(low, from, high, to, reverse, ask, keys, values)
      let i = 0
      while (i < values.length && changes === this._changes) { yield pick(keys[i], values[i]); i++ }
      const changed = changes !== this._changes
      if (!changed && values.length < ask) return
      left -= i
      size = changed ? 16 : Math.min(size * 4, 1024)
      if (reverse) { high = keys[i - 1]; to = WITHOUT } else { low = keys[i - 1]; from = WITHOUT }
    }
  }

  entries (range) { return this._each(range, (key, value) => [key, value]) }
  keys (range) { return this._each(range, key => key) }
  values (range) { return this._each(range, (key, value) => value) }
  [Symbol.iterator] () { return this.entries() }

  // The same as _each, without the cost of a generator
  forEach (fn, thisArg) {
    let low; let from = NONE; let size = 16
    for (;;) {
      const keys = []; const values = []; const changes = this._changes
      this._tree.collect(low, from, undefined, NONE, false, size, keys, values)
      let i = 0
      while (i < values.length && changes === this._changes) { fn.call(thisArg, values[i], keys[i], this); i++ }
      const changed = changes !== this._changes
      if (!changed && values.length < size) return
      size = changed ? 16 : Math.min(size * 4, 1024)
      low = keys[i - 1]; from = WITHOUT
    }
  }

  get [Symbol.toStringTag] () { return 'TreeOfBee' }
}

module.exports = { TreeOfBee }

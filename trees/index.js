'use strict'
// Every complete tree, by name. All have the same methods:
// get(key), insert(key, value) -> was it new?, delete(key) -> was it there?, range({$gt|$gte, $lt|$lte}, out), walk(fn)
const Avl = require('@seald-io/binary-search-tree').AVLTree
const Sorted = require('sorted-btree').default
const { compareThings } = require('../compare')
const { PlainTree } = require('./plain')
const { NumTree } = require('./num')
const { StrTree } = require('./str')
const { SplitTree } = require('./split')
const { FlatNum, FlatStr } = require('./flat')
const { Growing } = require('./auto')
const { LazyList, WithMap } = require('./lazy')
const { WasmNum, WasmStr, NativeTree } = require('./compiled')

// What NeDB uses today. Several values per key, so values sit in arrays
class AvlTree {
  constructor ({ compare }) { this.t = new Avl({ unique: true, compareKeys: compare }) }
  get (key) { return this.t.search(key)[0] }
  insert (key, value) { try { this.t.insert(key, value); return true } catch (e) { if (e.errorType !== 'uniqueViolated') throw e; return false } }
  delete (key) { const found = this.t.search(key).length > 0; if (found) this.t.delete(key); return found }
  range (b, out) { for (const v of this.t.betweenBounds(b)) out.push(v); return out }
  walk (fn) { this.t.executeOnEveryNode(n => { for (const v of n.data) fn(v) }) }
}

class SortedBtree {
  constructor ({ compare }) { this.t = new Sorted(undefined, compare); this.compare = compare }
  get (key) { return this.t.get(key) }
  insert (key, value) { return this.t.set(key, value, false) }
  delete (key) { return this.t.delete(key) }
  walk (fn) { this.t.forEachPair((k, v) => { fn(v) }) }
  range (b, out) {
    if (this.t.size === 0) return out
    const low = '$gt' in b ? b.$gt : '$gte' in b ? b.$gte : this.t.minKey()
    const high = '$lte' in b ? b.$lte : '$lt' in b ? b.$lt : this.t.maxKey()
    const openHigh = '$lt' in b && !('$lte' in b)
    const skip = '$gt' in b ? k => this.compare(k, low) === 0 : null
    this.t.forRange(low, high, !openHigh, skip ? (k, v) => { if (!skip(k)) out.push(v) } : (k, v) => { out.push(v) })
    return out
  }
}

// No order at all, only to compare with: about the fastest exact lookup JavaScript has. Dates and arrays don't work in it
const lessThan = (a, b) => a < b ? -1 : a > b ? 1 : 0

class JustMap {
  constructor () { this.t = new Map() }
  get (key) { return this.t.get(key) }
  insert (key, value) { if (this.t.has(key)) return false; this.t.set(key, value); return true }
  delete (key) { return this.t.delete(key) }
}

// V8 learns per piece of code which types it sees. Code that sees everything is optimised for nothing in particular.
// So load a fresh copy of the same file for every type of key. Doesn't work where a page forbids creating code from text
const fs = require('fs'); const path = require('path')
const copies = {}
function plainCopy (type) {
  if (!copies[type]) { const m = { exports: {} }; new Function('module', 'require', fs.readFileSync(path.join(__dirname, 'plain.js'), 'utf8') + '\n//' + type)(m, require); copies[type] = m.exports.PlainTree } // eslint-disable-line no-new-func
  return new copies[type]({ compare: lessThan })
}

const split = (numbers, strings) => o => new SplitTree({ ...o, numbers, strings })
const compiled = v => split(() => new WasmNum('num' + v), () => new WasmStr('str' + v))

const trees = {
  avl: o => new AvlTree(o),
  sorted: o => new SortedBtree(o),
  plain: o => new PlainTree(o),
  heads: split(() => new NumTree(), () => new StrTree()),
  'heads+map': split(() => new WithMap(new NumTree()), () => new WithMap(new StrTree())),
  flat: split(() => new FlatNum(), () => new FlatStr()),
  auto: split(() => new Growing('numbers'), () => new Growing('strings')),
  copies: split(() => plainCopy('numbers'), () => plainCopy('strings')),
  lazy: split(() => new LazyList(), () => new LazyList()),
  wasm: compiled(''),
  native: split(() => new NativeTree('num'), () => new NativeTree('str'))
}
// To see where the time goes. `sorted<` can only hold one type of key
const variants = {
  bee: () => new Bee(),
  'sorted-as-is': () => new SortedAsIs(),
  sdsl: () => new Sdsl(),
  'sorted<': o => new SortedBtree({ compare: lessThan }),
  'wasm-simd': compiled('-simd'),
  'wasm-count': compiled('-count'),
  'wasm-count-simd': compiled('-count-simd'),
  'wasm-cap16': compiled('-cap16'),
  'wasm-cap64': compiled('-cap64'),
  'wasm-cap4': compiled('-cap4'),
  'native-cap4': split(() => new NativeTree('num-cap4'), () => new NativeTree('str-cap4')),
  'native-count': split(() => new NativeTree('num-count'), () => new NativeTree('str-count'))
}

const make = (name, { compareStrings } = {}) => (name === 'map' ? map : trees[name] || variants[name])({
  compare: compareStrings ? (a, b) => compareThings(a, b, compareStrings) : (a, b) => compareThings(a, b),
  customStrings: !!compareStrings
})
// How other people would use these packages: with their own way to compare, which doesn't know all of NeDB's types
class SortedAsIs extends SortedBtree {
  constructor () { super({ compare: undefined }); this.compare = lessThan }
  range (b, out) { return '$gte' in b && '$lt' in b ? this.t.getRange(b.$gte, b.$lt) : super.range(b, out) } // pairs, like TreeOfBee
}
class Sdsl {
  constructor () { this.t = new (require('js-sdsl').OrderedMap)() }
  get (key) { return this.t.getElementByKey(key) }
  insert (key, value) { const n = this.t.size(); return this.t.setElement(key, value) > n } // replaces a value that is there, so the check leaves that out
  delete (key) { return this.t.eraseElementByKey(key) }
  walk (fn) { this.t.forEach(e => { fn(e[1]) }) }
  range (b, out) {
    const low = '$gt' in b ? b.$gt : b.$gte; const high = '$lte' in b ? b.$lte : b.$lt
    if (low > high || (low === high && ('$gt' in b || !('$lte' in b)))) return out // it can't stand a range that ends before it starts
    const end = '$lte' in b ? this.t.upperBound(b.$lte) : '$lt' in b ? this.t.lowerBound(b.$lt) : this.t.end()
    const it = '$gt' in b ? this.t.upperBound(b.$gt) : '$gte' in b ? this.t.lowerBound(b.$gte) : this.t.begin()
    while (!it.equals(end)) { const p = it.pointer; out.push([p[0], p[1]]); it.next() }
    return out
  }
}
class Bee {
  constructor () { const { TreeOfBee } = require('../index'); this.t = new TreeOfBee() }
  get (key) { return this.t.get(key) }
  insert (key, value) { return this.t.insert(key, value) }
  delete (key) { return this.t.delete(key) }
  walk (fn) { this.t.forEach(v => { fn(v) }) }
  range (b) { if (b.$gte !== undefined && b.$lt !== undefined) return this.t.range({ gte: b.$gte, lt: b.$lt }); const r = {}; for (const name in b) r[name.slice(1)] = b[name]; return this.t.range(r) }
}

const map = () => new JustMap()

module.exports = { trees, variants, make, compareThings }

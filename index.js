'use strict'
const { PlainTree } = require('./trees/plain')
const { NumTree } = require('./trees/num')
const { StrTree } = require('./trees/str')
const { FlatNum, FlatStr } = require('./trees/flat')
const { Growing } = require('./trees/auto')
const { SplitTree } = require('./trees/split')
const { compareThings } = require('./compare')

const parts = {
  auto: [() => new Growing('numbers'), () => new Growing('strings')],
  simple: null,
  fast: [() => new NumTree(), () => new StrTree()],
  big: [() => new FlatNum(), () => new FlatStr()]
}

/**
 * A sorted tree with one value per key. Keys can be of any type and are sorted like NeDB does:
 * undefined, null, numbers, strings, booleans, dates, arrays, objects.
 */
class TreeOfBee {
  /**
   * @param {object} [options]
   * @param {'auto'|'simple'|'fast'|'big'} [options.version] `auto` changes version by itself while the tree grows
   * @param {function(string, string): number} [options.compareStrings] your own order for strings. Those always use `simple`
   */
  constructor ({ version = 'auto', compareStrings } = {}) {
    if (!Object.prototype.hasOwnProperty.call(parts, version)) throw new Error(`There is no version "${version}". Choose auto, simple, fast or big`)
    this._compare = compareStrings ? (a, b) => compareThings(a, b, compareStrings) : (a, b) => compareThings(a, b)
    this._version = version
    this._options = { compare: this._compare, customStrings: !!compareStrings }
    this.clear()
  }

  get size () { return this._tree.size }

  clear () {
    const p = parts[this._version]
    this._tree = p ? new SplitTree({ ...this._options, numbers: p[0], strings: p[1] }) : new PlainTree(this._options)
  }

  /** The value for a key, or undefined */
  get (key) { return this._tree.get(key) }

  /** Adds a key. Returns false, and changes nothing, if it is already there */
  insert (key, value) { return this._tree.insert(key, value) }

  /** Removes a key. Returns false if it wasn't there */
  delete (key) { return this._tree.delete(key) }

  /** The values between the bounds, in order: { $gt or $gte, $lt or $lte } */
  range (bounds) { return this._tree.range(bounds, []) }

  /** Calls the function with every value, in order */
  forEach (fn) { this._tree.walk(v => { fn(v) }) }

  /** A tree from [key, value] pairs in any order. Much faster than inserting one by one if they are sorted already */
  static from (pairs, options) {
    const tree = new TreeOfBee(options); const compare = tree._compare
    const list = [...pairs]
    let sorted = true
    for (let i = 1; i < list.length && sorted; i++) sorted = compare(list[i - 1][0], list[i][0]) < 0
    if (!sorted) {
      list.sort((a, b) => compare(a[0], b[0]))
      for (let i = 1; i < list.length; i++) if (compare(list[i - 1][0], list[i][0]) === 0) throw new Error('The same key appears twice: ' + String(list[i][0]))
    }
    tree._tree.build(list.map(p => p[0]), list.map(p => p[1]))
    return tree
  }
}

module.exports = { TreeOfBee }

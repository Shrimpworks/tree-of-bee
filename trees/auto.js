'use strict'
// One kind of key, in whichever tree suits the number of keys. Starts simple and moves to the next one while it grows.
// Moving copies everything once, in one go. It only goes back when the tree becomes empty.
// For numbers or strings only, part of trees/split.js
const { PlainTree } = require('./plain')
const { NumTree } = require('./num')
const { StrTree } = require('./str')
const { FAST_FROM, BIG_FROM } = require('./settings')
const { FlatNum, FlatStr } = require('./flat')

const lessThan = (a, b) => a < b ? -1 : a > b ? 1 : 0
const steps = {
  numbers: [() => new PlainTree({ compare: lessThan }), () => new NumTree(), () => new FlatNum()],
  strings: [() => new PlainTree({ compare: lessThan }), () => new StrTree(), () => new FlatStr()]
}
const untils = [FAST_FROM, BIG_FROM, Infinity]

class Growing {
  constructor (kind) { this.steps = steps[kind]; this.clear() }
  clear () { this.step = 0; this.until = untils[0]; this.tree = this.steps[0]() }
  get size () { return this.tree.size }
  get (key, otherwise) { return this.tree.get(key, otherwise) }
  replace (key, value) { this.tree.replace(key, value) }
  collect (b, reverse, limit, keys, values) { this.tree.collect(b, reverse, limit, keys, values) }

  insert (key, value) {
    if (!this.tree.insert(key, value)) return false
    if (this.tree.size > this.until) this._grow()
    return true
  }

  _grow () {
    const keys = []; const values = []
    this.tree.entries(keys, values)
    this.build(keys, values)
  }

  build (keys, values) {
    this.step = 0
    while (keys.length > untils[this.step]) this.step++
    this.until = untils[this.step]
    this.tree = this.steps[this.step]()
    this.tree.build(keys, values)
  }

  delete (key) {
    if (!this.tree.delete(key)) return false
    if (this.step > 0 && this.tree.size === 0) this.clear()
    return true
  }

  entries (keys, values) { this.tree.entries(keys, values) }
  range (b, out) { return this.tree.range(b, out) }
  walk (fn) { this.tree.walk(fn) }
}

module.exports = { Growing }

'use strict'
// NeDB sorts by type first: undefined, null, number, string, boolean, date, array, object.
// So one sorted tree can just as well be a row of trees, each made for its own type of key.
// This turns trees that only know numbers or strings into a complete one
const { PlainTree } = require('./plain')
const SLOTS = 6

function slotOf (k) {
  if (typeof k === 'string') return 2
  if (typeof k === 'number') return k === k ? 1 : 0 // eslint-disable-line no-self-compare
  if (k === undefined || k === null) return 0
  if (typeof k === 'boolean') return 3
  if (Object.prototype.toString.call(k) === '[object Date]') return isNaN(k.getTime()) ? 5 : 4
  return 5
}

class SplitTree {
  constructor ({ compare, customStrings = false, numbers, strings }) {
    this.options = { compare, customStrings }
    this.numbers = numbers
    this.strings = customStrings ? null : strings
    this.slots = new Array(SLOTS).fill(null)
  }

  get size () { return this.slots.reduce((n, t) => n + (t ? t.size : 0), 0) }

  _make (slot) {
    const t = (slot === 1 || slot === 4) ? this.numbers() : slot === 2 && this.strings ? this.strings() : new PlainTree(this.options)
    this.slots[slot] = t
    return t
  }

  get (key, otherwise) {
    const s = slotOf(key); const t = this.slots[s]
    return t === null ? otherwise : t.get(s === 4 ? key.getTime() : key, otherwise)
  }

  insert (key, value) {
    const s = slotOf(key)
    return (this.slots[s] || this._make(s)).insert(s === 4 ? key.getTime() : key, value)
  }

  // Adds a key, or gives it another value
  set (key, value) {
    const s = slotOf(key); const t = this.slots[s] || this._make(s); const k = s === 4 ? key.getTime() : key
    if (!t.insert(k, value)) t.replace(k, value)
  }

  // Keys and values in a range, in either direction, at most `limit`. `keys` can be null, or true for pairs.
  // A date comes back as a new Date
  collect (b, reverse, limit, keys, values) {
    const lowName = '$gt' in b ? '$gt' : '$gte' in b ? '$gte' : null
    const highName = '$lte' in b ? '$lte' : '$lt' in b ? '$lt' : null
    const from = lowName ? slotOf(b[lowName]) : 0
    const to = highName ? slotOf(b[highName]) : SLOTS - 1
    if (from === to && from !== 4) { // nearly always
      const t = this.slots[from]
      if (t !== null) t.collect(b, reverse, limit, keys, values)
      return
    }
    for (let j = from; j <= to; j++) {
      const s = reverse ? from + to - j : j
      const t = this.slots[s]
      if (t === null) continue
      const c = {}
      if (lowName && s === from) c[lowName] = s === 4 ? b[lowName].getTime() : b[lowName]
      if (highName && s === to) c[highName] = s === 4 ? b[highName].getTime() : b[highName]
      const before = values.length
      t.collect(c, reverse, limit - before, keys, values)
      if (keys && s === 4) for (let i = before; i < values.length; i++) { if (keys === true) values[i][0] = new Date(values[i][0]); else keys[i] = new Date(keys[i]) }
      if (values.length >= limit) return
    }
  }

  delete (key) {
    const s = slotOf(key); const t = this.slots[s]
    return t === null ? false : t.delete(s === 4 ? key.getTime() : key)
  }

  range (b, out) {
    const lowName = '$gt' in b ? '$gt' : '$gte' in b ? '$gte' : null
    const highName = '$lte' in b ? '$lte' : '$lt' in b ? '$lt' : null
    const from = lowName ? slotOf(b[lowName]) : 0
    const to = highName ? slotOf(b[highName]) : SLOTS - 1
    for (let s = from; s <= to; s++) {
      const t = this.slots[s]
      if (t === null) continue
      const c = {}
      if (lowName && s === from) c[lowName] = s === 4 ? b[lowName].getTime() : b[lowName]
      if (highName && s === to) c[highName] = s === 4 ? b[highName].getTime() : b[highName]
      t.range(c, out)
    }
    return out
  }

  // Replaces everything by sorted keys without doubles
  build (keys, values) {
    this.slots.fill(null)
    for (let from = 0; from < keys.length;) {
      const s = slotOf(keys[from])
      let to = from + 1
      while (to < keys.length && slotOf(keys[to]) === s) to++
      const part = keys.slice(from, to)
      this._make(s).build(s === 4 ? part.map(k => k.getTime()) : part, values.slice(from, to))
      from = to
    }
  }

  walk (fn) { for (const t of this.slots) if (t) t.walk(fn) }
  extraBytes () { return this.slots.reduce((n, t) => n + (t && t.extraBytes ? t.extraBytes() : 0), 0) }
  destroy () { for (const t of this.slots) if (t && t.destroy) t.destroy() }
}

module.exports = { SplitTree }

'use strict'
// B+tree for numbers only. All keys sit in one typed array: node number b owns places b to b + CAP.
// Used as a part of trees/split.js, which sends every key type to a tree that suits it
const { scan, collect, walk, CAP } = require('./plain')
const FILL = CAP - (CAP >> 2)

class Node {
  constructor (base, leaf) {
    this.base = base
    this.n = 0
    this.leaf = leaf
    this.refs = new Array(leaf ? CAP : CAP + 1)
    this.prev = null
    this.next = null
  }
}

class NumTree {
  constructor () { this.clear() }

  clear () {
    this.pool = new Float64Array(CAP * 8)
    this.used = 0
    this.free = []
    this.size = 0
    this.root = this.tail = this._node(true) // tail is the last leaf
  }

  _node (leaf) {
    if (this.free.length) return new Node(this.free.pop(), leaf)
    if (this.used + CAP > this.pool.length) { const old = this.pool; this.pool = new Float64Array(old.length * 2); this.pool.set(old) }
    const x = new Node(this.used, leaf)
    this.used += CAP
    return x
  }

  get (key, otherwise) {
    const pool = this.pool
    let x = this.root
    while (!x.leaf) x = x.refs[upper(pool, x.base, x.n, key)]
    const i = lower(pool, x.base, x.n, key)
    return i < x.n && pool[x.base + i] === key ? x.refs[i] : otherwise
  }

  insert (key, value) {
    // Keys that arrive in order go straight to the end
    const tail = this.tail; const n = tail.n
    if (n > 0 && n < CAP && key > this.pool[tail.base + n - 1]) {
      this.pool[tail.base + n] = key; tail.refs[n] = value; tail.n++; this.size++
      return true
    }
    if (this.root.n === CAP) {
      const root = this._node(false)
      root.refs[0] = this.root
      this._split(root, 0, key, true)
      this.root = root
    }
    let x = this.root; let last = true
    while (!x.leaf) {
      let i = upper(this.pool, x.base, x.n, key)
      if (x.refs[i].n === CAP) {
        this._split(x, i, key, last && i === x.n)
        if (key >= this.pool[x.base + i]) i++
      }
      last = last && i === x.n
      x = x.refs[i]
    }
    const pool = this.pool; const b = x.base; const refs = x.refs
    const i = lower(pool, b, x.n, key)
    if (i < x.n && pool[b + i] === key) return false
    for (let j = x.n; j > i; j--) { pool[b + j] = pool[b + j - 1]; refs[j] = refs[j - 1] }
    pool[b + i] = key
    refs[i] = value
    x.n++
    this.size++
    return true
  }

  _split (p, i, key, last) {
    const l = p.refs[i]; const r = this._node(l.leaf)
    const pool = this.pool; const lb = l.base; const rb = r.base
    const edge = last && key > pool[lb + CAP - 1]
    let h, sep
    if (l.leaf) {
      h = edge ? CAP - 1 : CAP >> 1
      for (let j = h; j < CAP; j++) { pool[rb + j - h] = pool[lb + j]; r.refs[j - h] = l.refs[j]; l.refs[j] = undefined }
      r.n = CAP - h
      sep = pool[rb]
      r.next = l.next; r.prev = l
      if (r.next) r.next.prev = r; else this.tail = r
      l.next = r
    } else {
      h = edge ? CAP - 2 : CAP >> 1
      sep = pool[lb + h]
      for (let j = h + 1; j < CAP; j++) pool[rb + j - h - 1] = pool[lb + j]
      for (let j = h + 1; j <= CAP; j++) { r.refs[j - h - 1] = l.refs[j]; l.refs[j] = undefined }
      r.n = CAP - h - 1
    }
    l.n = h
    for (let j = p.n; j > i; j--) { pool[p.base + j] = pool[p.base + j - 1]; p.refs[j + 1] = p.refs[j] }
    pool[p.base + i] = sep
    p.refs[i + 1] = r
    p.n++
  }

  delete (key) {
    const pool = this.pool
    const path = []; const at = []
    let x = this.root
    while (!x.leaf) { const i = upper(pool, x.base, x.n, key); path.push(x); at.push(i); x = x.refs[i] }
    const i = lower(pool, x.base, x.n, key)
    if (i === x.n || pool[x.base + i] !== key) return false
    const n = --x.n
    for (let j = i; j < n; j++) { pool[x.base + j] = pool[x.base + j + 1]; x.refs[j] = x.refs[j + 1] }
    x.refs[n] = undefined
    if (--this.size === 0) this.clear()
    else if (n === 0) this._drop(x, path, at)
    return true
  }

  _drop (x, path, at) {
    const pool = this.pool
    if (x.prev) x.prev.next = x.next
    if (x.next) x.next.prev = x.prev; else this.tail = x.prev
    this.free.push(x.base)
    let d = path.length - 1
    while (path[d].n === 0) this.free.push(path[d--].base)
    const p = path[d]; const i = at[d]
    for (let j = i > 0 ? i - 1 : 0; j < p.n - 1; j++) pool[p.base + j] = pool[p.base + j + 1]
    for (let j = i; j < p.n; j++) p.refs[j] = p.refs[j + 1]
    p.refs[p.n--] = undefined
    while (!this.root.leaf && this.root.n === 0) { this.free.push(this.root.base); this.root = this.root.refs[0] }
  }

  _seek (key, above) {
    const pool = this.pool
    let x = this.root
    while (!x.leaf) x = x.refs[upper(pool, x.base, x.n, key)]
    return { leaf: x, i: above ? upper(pool, x.base, x.n, key) : lower(pool, x.base, x.n, key) }
  }

  entries (keys, values) {
    let x = this.root
    while (!x.leaf) x = x.refs[0]
    for (; x; x = x.next) for (let i = 0; i < x.n; i++) { keys.push(this.pool[x.base + i]); values.push(x.refs[i]) }
  }

  // Replaces everything by sorted keys without doubles, see plain.js
  build (keys, values) {
    this.clear()
    if (!keys.length) return
    this._room(Math.ceil(keys.length / FILL * 1.1) + 8)
    this.size = keys.length
    let level = []; let firsts = []; let before = null
    for (let at = 0; at < keys.length; at += FILL) {
      const x = at ? this._node(true) : this.root
      x.n = Math.min(FILL, keys.length - at)
      for (let j = 0; j < x.n; j++) { this.pool[x.base + j] = keys[at + j]; x.refs[j] = values[at + j] }
      if (before) { before.next = x; x.prev = before }
      before = x
      level.push(x); firsts.push(keys[at])
    }
    this.tail = before
    while (level.length > 1) {
      const up = []; const upFirsts = []
      for (let at = 0; at < level.length; at += FILL) {
        const x = this._node(false); const c = Math.min(FILL, level.length - at)
        x.n = c - 1
        for (let j = 0; j < c; j++) { x.refs[j] = level[at + j]; if (j) this.pool[x.base + j - 1] = firsts[at + j] }
        up.push(x); upFirsts.push(firsts[at])
      }
      level = up; firsts = upFirsts
    }
    this.root = level[0]
  }

  // Makes the block big enough for this many nodes at once, instead of doubling it time after time
  _room (nodes) { if (nodes * CAP > this.pool.length) { const old = this.pool; this.pool = new Float64Array(nodes * CAP); this.pool.set(old) } }

  // Gives a key that is there another value
  replace (key, value) { const { leaf, i } = this._seek(key, false); leaf.refs[i] = value }
  _key (x, i) { return this.pool[x.base + i] }
  // See plain.js
  _end (x, high, include) {
    const pool = this.pool; const b = x.base
    if (x.n === 0 || pool[b + x.n - 1] < high) return -1
    return include ? upper(pool, b, x.n, high) : lower(pool, b, x.n, high)
  }

  _start (x, low, after) { return after ? upper(this.pool, x.base, x.n, low) : lower(this.pool, x.base, x.n, low) }
  collect (low, lowMode, high, highMode, reverse, limit, keys, values) { collect(this, low, lowMode, high, highMode, reverse, limit, keys, values) }
  range (b, out) { return scan(this, b, out) }
  walk (fn) { walk(this, fn) }
}

function lower (pool, b, n, key) {
  let lo = b; let hi = b + n
  while (lo < hi) { const m = (lo + hi) >> 1; if (pool[m] < key) lo = m + 1; else hi = m }
  return lo - b
}
function upper (pool, b, n, key) {
  let lo = b; let hi = b + n
  while (lo < hi) { const m = (lo + hi) >> 1; if (key < pool[m]) hi = m; else lo = m + 1 }
  return lo - b
}

module.exports = { NumTree }

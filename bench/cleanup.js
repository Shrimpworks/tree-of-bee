'use strict'
// How much longer does a full memory cleanup take because of a tree? node --expose-gc bench/cleanup.js
// A forced cleanup stops everything until it is done. One that the engine starts itself does part of the work on the side
const { make } = require('../trees')
const { data } = require('./data')
const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1]
const pause = () => { const ts = []; for (let i = 0; i < 15; i++) { const t = process.hrtime.bigint(); global.gc(); ts.push(Number(process.hrtime.bigint() - t) / 1e6) } return median(ts.slice(4)) }
const n = 1000000
for (const kind of ['id', 'num']) {
  const { keys } = data(kind, n)
  const docs = keys.map(k => ({ _id: k }))
  const line = []
  for (const name of [null, 'avl', 'sorted', 'plain', 'heads', 'flat', 'wasm', null]) {
    const t = name && make(name)
    if (t) for (let i = 0; i < n; i++) t.insert(keys[i], docs[i])
    line.push((name || 'no tree') + ' ' + pause().toFixed(0))
    if (t && t.size !== undefined && t.size !== n) throw new Error('wrong size')
  }
  console.log(kind + ', full cleanup in ms: ' + line.join(', '))
}

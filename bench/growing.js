'use strict'
// How long is the pause when `auto` moves to another version, and how much faster is building in one go?
// node --expose-gc bench/growing.js
const { make } = require('../trees')
const { data } = require('./data')
const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1]
const now = () => Number(process.hrtime.bigint()) / 1e6
const by = (a, b) => a < b ? -1 : a > b ? 1 : 0
for (const kind of ['num', 'id', 'path']) {
  const { keys } = data(kind, 1000000)
  console.log('\n' + kind)
  for (const size of [501, 100001]) {
    const pauses = []
    for (let r = 0; r < 9; r++) {
      const t = make('auto')
      for (let i = 0; i < size - 1; i++) t.insert(keys[i], i)
      global.gc()
      const from = now(); t.insert(keys[size - 1], 1); pauses.push(now() - from)
    }
    console.log('  the insert that switches, at key ' + size.toLocaleString('en') + ': ' + median(pauses).toFixed(2) + ' ms, longest ' + Math.max(...pauses).toFixed(2) + ' ms')
  }
  for (const n of [100000, 1000000]) {
    const sorted = keys.slice(0, n).sort(by)
    const row = ['plain', 'heads', 'flat'].map(name => {
      const one = []; const go = []
      for (let r = 0; r < 5; r++) {
        global.gc(); let a = now(); const t = make(name); for (let i = 0; i < n; i++) t.insert(sorted[i], i); one.push(now() - a)
        global.gc(); a = now(); make(name).build(sorted, sorted); go.push(now() - a)
      }
      return name + ' ' + median(one).toFixed(0) + ' -> ' + median(go).toFixed(0) + ' ms'
    })
    console.log('  ' + n.toLocaleString('en') + ' sorted keys, one by one -> in one go: ' + row.join(', '))
  }
}

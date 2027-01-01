'use strict'
// Quick look at the spots where others were faster. node --expose-gc bench/small.js [tree,tree]   SIZES=1000,100000
const { make } = require('../trees')
const { data } = require('./data')
const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1]
const now = () => Number(process.hrtime.bigint())
const names = (process.argv[2] || 'bee,sorted-as-is,sdsl').split(',')
for (const n of (process.env.SIZES || '100,1000,100000').split(',').map(Number)) {
  for (const kind of ['num', 'id']) {
    const { keys, r } = data(kind, n); const sorted = keys.slice().sort((a, b) => a < b ? -1 : 1)
    const reps = Math.max(1, Math.floor(100000 / n)); const count = 20000
    const bounds = Array.from({ length: count }, () => { const i = Math.floor(r() * (n - 11)); return { $gte: sorted[i], $lt: sorted[i + 10] } })
    for (const name of names) {
      const res = { fill: [], inOrder: [], range10: [] }
      for (let round = 0; round < 9; round++) {
        for (const [what, list] of [['fill', keys], ['inOrder', sorted]]) {
          global.gc(); const a = now()
          for (let j = 0; j < reps; j++) { const t = make(name); for (let i = 0; i < n; i++) t.insert(list[i], i) }
          res[what].push((now() - a) / n / reps)
        }
        const t = make(name); for (let i = 0; i < n; i++) t.insert(keys[i], i)
        global.gc(); const a = now(); let sum = 0
        for (let i = 0; i < count; i++) sum += t.range(bounds[i], []).length
        res.range10.push((now() - a) / count)
        if (sum !== count * 10) throw new Error('wrong')
      }
      console.log(String(n).padStart(7), kind.padEnd(4), name.padEnd(13), Object.entries(res).map(([k, v]) => k + ' ' + median(v.slice(2)).toFixed(0).padStart(5)).join('   '))
    }
  }
}

'use strict'
// Only for the experiments and tests, for instance BEE_CAP=4 to test with tiny nodes. There is no `process` in a browser
const env = typeof process === 'undefined' || !process.env ? {} : process.env
module.exports = {
  CAP: +env.BEE_CAP || 32, // keys per node
  BIG_FROM: +env.BEE_BIG_FROM || 100000, // above this many keys `auto` moves from `fast` to `big`
  SEARCH: env.BEE_SEARCH || 'jump'
}

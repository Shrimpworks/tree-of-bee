'use strict'
// Shows browser results as tables: node browser/table.js measured/browsers.jsonl
const rows = require('fs').readFileSync(process.argv[2], 'utf8').trim().split('\n').map(l => JSON.parse(l))
const ops = { add: 'add', get: 'look up', del: 'delete', ten: 'read 10', all: 'go through all' }
for (const r of rows) {
  console.log(`\n**${r.browser} ${r.version}, ${r.system.startsWith('darwin') ? 'Mac' : 'Linux'}, ${r.n.toLocaleString('en')} ${r.kind === 'id' ? 'text' : 'number'} keys**\n`)
  console.log('| | ' + Object.values(ops).join(' | ') + ' |\n|---' + '|---:'.repeat(5) + '|')
  for (const [name, t] of Object.entries(r.result)) console.log(`| ${name} | ${Object.keys(ops).map(o => t[o] === undefined ? '–' : t[o].toLocaleString('en')).join(' | ')} |`)
}

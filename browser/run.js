'use strict'
// node browser/run.js test|bench [chromium,firefox,webkit]
//   test   runs test-api.js in each browser
//   bench  measures, and adds the results to browser/results.jsonl (or the file in OUT)
const fs = require('fs'); const os = require('os'); const path = require('path')
const esbuild = require('esbuild')
const playwright = require('playwright')
const [, , what = 'test', list = 'chromium,firefox,webkit'] = process.argv

const bundle = file => esbuild.buildSync({ entryPoints: [path.join(__dirname, file)], bundle: true, write: false, format: 'iife', target: 'es2022', alias: { assert: path.join(__dirname, 'assert.js') } }).outputFiles[0].text

async function main () {
  for (const name of list.split(',')) {
    const browser = await playwright[name].launch(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : {})
    try {
      // A fresh page for every measurement, so that one doesn't influence the next
      const open = async script => {
        const page = await browser.newPage(); const errors = []; const said = []
        page.on('pageerror', e => errors.push(e.message)); page.on('console', m => said.push(m.text()))
        await page.addScriptTag({ content: script })
        if (errors.length) throw new Error(name + ': ' + errors.join('\n'))
        return { page, said }
      }
      if (what === 'test') {
        const { page, said } = await open(bundle('../test-api.js'))
        if (!said.includes('The public API works')) throw new Error(name + ' did not finish the test')
        console.log(`${name} ${browser.version()}: the public API works`)
        await page.close()
      } else {
        const script = bundle('bench.js')
        for (const n of (process.env.SIZES || '1000,100000,1000000').split(',').map(Number)) {
          for (const kind of ['id', 'num']) {
            const { page } = await open(script)
            page.setDefaultTimeout(0)
            const result = await page.evaluate(([kind, n, rounds]) => window.measure(kind, n, rounds), [kind, n, n >= 1e6 ? 3 : 7])
            const line = JSON.stringify({ browser: name, version: browser.version(), system: `${os.platform()} ${os.arch()}`, kind, n, result })
            console.log('RESULT ' + line)
            fs.appendFileSync(process.env.OUT || path.join(__dirname, 'results.jsonl'), line + '\n')
            await page.close()
          }
        }
      }
    } finally { await browser.close() }
  }
}
main().catch(e => { console.error(e); process.exit(1) })

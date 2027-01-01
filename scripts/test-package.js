'use strict'
// Packs the package, installs it in an empty project like a user would, and runs the API tests and the type check there
const { execFileSync } = require('child_process')
const fs = require('fs'); const os = require('os'); const path = require('path')
const root = path.join(__dirname, '..')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tree-of-bee-'))
const run = (cmd, args, cwd = dir) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim()
try {
  run('node', ['scripts/release.js', dir], root)
  const file = fs.readdirSync(dir).find(f => f.endsWith('.tgz'))
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "private": true }')
  run('npm', ['install', '--no-audit', '--no-fund', './' + file])
  const installed = fs.readdirSync(path.join(dir, 'node_modules')).filter(f => !f.startsWith('.'))
  if (installed.join() !== 'tree-of-bee') throw new Error('More was installed than the package itself: ' + installed.join(', '))
  const test = fs.readFileSync(path.join(root, 'test-api.js'), 'utf8').replace("'./index'", "'tree-of-bee'").replace("'./compare'", "'tree-of-bee/compare.js'")
  fs.writeFileSync(path.join(dir, 'test.js'), test)
  console.log(run('node', ['test.js']))
  fs.writeFileSync(path.join(dir, 'import.mjs'), "import { TreeOfBee } from 'tree-of-bee'\nif (new TreeOfBee([[1, 2]]).get(1) !== 2) throw new Error('import')\n")
  run('node', ['import.mjs'])
  fs.copyFileSync(path.join(root, 'test-types.ts'), path.join(dir, 'types.ts'))
  run('node', [path.join(root, 'node_modules', 'typescript', 'bin', 'tsc'), '--strict', '--noEmit', '--module', 'nodenext', '--target', 'es2022', '--lib', 'es2022', 'types.ts'])
  console.log('The package installs, imports and has the right types')
} finally { fs.rmSync(dir, { recursive: true, force: true }) }

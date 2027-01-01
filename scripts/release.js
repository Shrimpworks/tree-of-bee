'use strict'
// Checks that everything for a release is in order, and puts the file for npm in a folder. See docs/releasing.md
// node scripts/release.js <folder> [tag]
const { execFileSync } = require('child_process')
const fs = require('fs'); const path = require('path')
const root = path.join(__dirname, '..')

function problems (pkg, changelog, tag) {
  const found = []
  const { version } = pkg
  if (!/^\d+\.\d+\.\d+(-[a-z]+\.\d+)?$/.test(version)) found.push(`${version} isn't a version such as 0.1.0 or 0.2.0-beta.1.`)
  if (!changelog.split('\n').includes(`## ${version}`)) found.push(`CHANGELOG.md has no part called "## ${version}".`)
  if (tag !== undefined && tag !== 'v' + version) found.push(`The tag is ${tag}, but package.json says ${version}.`)
  if (pkg.private) found.push('The package is private, so npm would refuse it.')
  // Beta versions are only for those who ask for them
  const channel = version.includes('-') ? 'beta' : 'latest'
  if (pkg.publishConfig.tag !== channel) found.push(`publishConfig needs "tag": "${channel}".`)
  // npm compares this with where the release comes from
  if (pkg.repository.url !== 'git+https://github.com/Shrimpworks/tree-of-bee.git') found.push('The repository in package.json is wrong.')
  return found
}

if (require.main === module) {
  const [folder, tag] = process.argv.slice(2)
  if (!folder) throw new Error('Use: node scripts/release.js <folder> [tag]')
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const found = problems(pkg, fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8'), tag)
  if (found.length) { console.error(found.join('\n')); process.exit(1) }
  fs.mkdirSync(folder, { recursive: true })
  console.log(execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', path.resolve(folder)], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim())
}
module.exports = { problems }

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'vite'

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8')
const {version} = JSON.parse(read('package.json'))
const tag = 'v'+version

test('the built game shows the package version beside the title and in the pause dialog', async () => {
  const result = await build({logLevel:'error', build:{write:false, minify:false}})
  const html = result.output.find(file => file.fileName === 'index.html').source
  const board = html.match(/<main id="board"[\s\S]*?<\/main>/)?.[0]
  assert.ok(board?.includes('id="hud-version">'+tag+'<'), 'Expected '+tag+' on the game board')
  const panel = html.match(/<section id="shade"[\s\S]*?<\/section>/)?.[0]
  assert.ok(panel?.includes('id="version">'+tag+'<'), 'Expected '+tag+' in the pause dialog')
})

test('the lockfile, README and latest changelog entry agree on the release', () => {
  const lock = JSON.parse(read('package-lock.json'))
  assert.equal(lock.version, version)
  assert.equal(lock.packages[''].version, version)
  const status = read('README.md').split('## Status')[1]?.split('## ')[0]
  assert.ok(status?.includes('**Version** '+tag), 'README must show '+tag)
  assert.match(status, /\*\*Last verified\*\* \d{4}-\d{2}-\d{2}/)
  const latest = read('CHANGELOG.md').match(/^## \[([\d.]+)\] - \d{4}-\d{2}-\d{2}$/m)
  assert.equal(latest?.[1], version)
})

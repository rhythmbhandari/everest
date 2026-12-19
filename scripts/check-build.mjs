// Checks the built site after `pnpm build`: each page preloads only its own
// chunk, and the terrain data ships with its licence.
import { existsSync, readFileSync } from 'node:fs'

const failures = []
const read = (file) => readFileSync(new URL(`../dist/${file}`, import.meta.url), 'utf8')
const expect = (ok, message) => ok || failures.push(message)

const home = read('index.html')
const downhill = read('downhill/index.html')
expect(/modulepreload[^>]*EverestPage-/.test(home), 'index.html should preload the Everest chunk')
expect(!home.includes('DownhillPage-'), 'index.html should not load Downhill code')
expect(/modulepreload[^>]*DownhillPage-/.test(downhill), 'downhill/index.html should preload the Downhill chunk')
expect(!downhill.includes('EverestPage-'), 'downhill/index.html should not load the expedition')
for (const file of ['404.html', 'heightmap.png', 'heightmap@1x.png', 'terrain-license.txt', 'fonts/OFL.txt']) {
  expect(existsSync(new URL(`../dist/${file}`, import.meta.url)), `dist/${file} is missing`)
}

if (failures.length) {
  console.error(failures.map((line) => `✗ ${line}`).join('\n'))
  process.exit(1)
}
console.log('Build checks passed.')

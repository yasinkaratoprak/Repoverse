// Writes one generated install script per manager (whole catalog selected)
// into the given folder, so CI can run shellcheck over them.
import { mkdirSync, writeFileSync } from 'node:fs'
import { tools } from '../../src/data/catalog/index.js'
import { managers } from '../../src/data/managers.js'
import { generate, defaultOptions } from '../../src/lib/generator.js'

const dir = process.argv[2] || 'out'
mkdirSync(dir, { recursive: true })
for (const m of managers) {
  if (m.platform === 'windows') continue
  for (const resilient of [true, false]) {
    const { text } = generate({ manager: m, tools, custom: [], options: { ...defaultOptions, resilient, upgrade: true }, format: 'script' })
    writeFileSync(`${dir}/${m.id}-${resilient ? 'resilient' : 'bulk'}.sh`, text)
  }
}
console.log('written to', dir)

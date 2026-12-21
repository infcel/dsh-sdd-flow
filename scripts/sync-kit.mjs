#!/usr/bin/env node
// Keep the client-embedded SDD kit snapshot in sync with kit/.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BEGIN = '    // sdd-flow-kit:begin\n'
const END = '    // sdd-flow-kit:end\n'
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')
const manifest = JSON.parse(read('kit/manifest.json'))
const pkg = JSON.parse(read('package.json'))

if (manifest.kit !== 1 || manifest.version !== pkg.version) {
  throw new Error(`kit version mismatch: manifest ${manifest.version} vs package ${pkg.version}`)
}

const kit = {
  version: manifest.version,
  readme: read('kit/sdd/README.md'),
  design: read('kit/docs/sdd-flow-lite-v0.1.md'),
  agents: read('kit/AGENTS.rules.md'),
  templates: {
    proposal: read('kit/sdd/templates/proposal.md'),
    spec: read('kit/sdd/templates/spec.md'),
    tasks: read('kit/sdd/templates/tasks.md'),
    design: read('kit/sdd/templates/design.md'),
  },
}

const generated = BEGIN + '    const KIT = ' + JSON.stringify(kit) + ';\n' + END
const clientPath = path.join(ROOT, 'client.js')
const client = fs.readFileSync(clientPath, 'utf8')
const start = client.indexOf(BEGIN)
const end = client.indexOf(END, start)
if (start < 0 || end < 0) throw new Error('sdd-flow-kit markers not found in client.js')
const current = client.slice(start, end + END.length)
const check = process.argv.includes('--check')

if (check) {
  if (current !== generated) {
    throw new Error('client.js KIT snapshot is out of date — run node scripts/sync-kit.mjs')
  }
  console.log(`kit ${manifest.version}: in sync (${kit.readme.length + kit.design.length + kit.agents.length + Object.values(kit.templates).reduce((n, v) => n + v.length, 0)} chars)`)
} else {
  const next = client.slice(0, start) + generated + client.slice(end + END.length)
  if (next !== client) {
    fs.writeFileSync(clientPath, next)
    console.log(`kit ${manifest.version}: embedded into client.js (${generated.length} chars)`)
  } else {
    console.log(`kit ${manifest.version}: already up to date`)
  }
}

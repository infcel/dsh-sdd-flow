#!/usr/bin/env node
// kit/ is the single source of truth. When this plugin sits in an SDD-Flow
// workspace (the directory two levels above this plugin has an sdd/ directory),
// the root copies sdd/README.md, sdd/validate.mjs, docs/sdd-flow-lite-v0.1.md,
// docs/sdd-superpowers.md and the four sdd/templates/*.md files are generated
// from kit/ by this script. Do not edit the root copies directly: edit the
// files in kit/, run `node scripts/sync-kit.mjs`, then verify with
// `node scripts/sync-kit.mjs --check`. kit/AGENTS.rules.md is maintained by
// hand (it is a transformed form of root AGENTS.md) and is not part of the
// generated root-copy mapping.
//
// The client-embedded SDD kit snapshot in client.js is kept in sync from kit/.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const WORKSPACE = path.resolve(ROOT, '..', '..')
const DOC_FILES = [
  'sdd/README.md',
  'sdd/validate.mjs',
  'docs/sdd-flow-lite-v0.1.md',
  'docs/sdd-superpowers.md',
  'sdd/templates/proposal.md',
  'sdd/templates/spec.md',
  'sdd/templates/tasks.md',
  'sdd/templates/design.md',
]
const BEGIN = '    // sdd-flow-kit:begin\n'
const END = '    // sdd-flow-kit:end\n'
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8')
const manifest = JSON.parse(read('kit/manifest.json'))
const pkg = JSON.parse(read('package.json'))

if (manifest.kit !== 1 || manifest.version !== pkg.version) {
  throw new Error(`kit version mismatch: manifest ${manifest.version} vs package ${pkg.version}`)
}

const missingSources = DOC_FILES.filter(file => {
  try {
    return !fs.statSync(path.join(ROOT, 'kit', file)).isFile()
  } catch {
    return true
  }
})
if (missingSources.length > 0) {
  console.error(`missing kit source: ${missingSources.map(file => `kit/${file}`).join(', ')}`)
  process.exit(1)
}

const docContents = new Map(DOC_FILES.map(file => [file, read(`kit/${file}`)]))
const kit = {
  version: manifest.version,
  readme: docContents.get('sdd/README.md'),
  design: docContents.get('docs/sdd-flow-lite-v0.1.md'),
  agents: read('kit/AGENTS.rules.md'),
  templates: {
    proposal: docContents.get('sdd/templates/proposal.md'),
    spec: docContents.get('sdd/templates/spec.md'),
    tasks: docContents.get('sdd/templates/tasks.md'),
    design: docContents.get('sdd/templates/design.md'),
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

let inWorkspace = false
try {
  inWorkspace = fs.statSync(path.join(WORKSPACE, 'sdd')).isDirectory()
} catch {
  inWorkspace = false
}

if (check) {
  if (inWorkspace) {
    const stale = []
    for (const file of DOC_FILES) {
      let currentDoc = null
      try {
        currentDoc = fs.readFileSync(path.join(WORKSPACE, file), 'utf8')
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      if (currentDoc === null) stale.push(`  ${file} (missing)`)
      else if (currentDoc !== docContents.get(file)) stale.push(`  ${file} (out of date)`)
    }
    if (stale.length > 0) {
      throw new Error(`root copies out of sync with kit/:\n${stale.join('\n')}\nrun node scripts/sync-kit.mjs`)
    }
  }
  if (current !== generated) {
    throw new Error('client.js KIT snapshot is out of date — run node scripts/sync-kit.mjs')
  }
  const chars = kit.readme.length + kit.design.length + kit.agents.length + Object.values(kit.templates).reduce((n, v) => n + v.length, 0)
  console.log(`kit ${manifest.version}: in sync (${chars} chars${inWorkspace ? `, ${DOC_FILES.length} root docs in sync` : ''})`)
} else {
  if (inWorkspace) {
    const changed = []
    for (const file of DOC_FILES) {
      const nextDoc = docContents.get(file)
      const target = path.join(WORKSPACE, file)
      let currentDoc = null
      try {
        currentDoc = fs.readFileSync(target, 'utf8')
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
      }
      if (currentDoc === nextDoc) continue
      fs.mkdirSync(path.dirname(target), { recursive: true })
      fs.writeFileSync(target, nextDoc)
      changed.push(file)
    }
    if (changed.length > 0) {
      console.log(`kit ${manifest.version}: wrote root docs from kit (${changed.join(', ')})`)
    } else {
      console.log(`kit ${manifest.version}: root docs already up to date (${DOC_FILES.length} files)`)
    }
  }

  const next = client.slice(0, start) + generated + client.slice(end + END.length)
  if (next !== client) {
    fs.writeFileSync(clientPath, next)
    console.log(`kit ${manifest.version}: embedded into client.js (${generated.length} chars)`)
  } else {
    console.log(`kit ${manifest.version}: already up to date`)
  }
}

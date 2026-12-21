import { randomUUID } from 'node:crypto'
import { constants as fsConstants, readFileSync } from 'node:fs'
import { access, mkdir, stat } from 'node:fs/promises'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url))
const CREATE_CHANGE_SKILL_PATH = join(PLUGIN_ROOT, 'skills', 'sdd-create-change', 'SKILL.md')
const CREATE_CHANGE_SKILL = readFileSync(CREATE_CHANGE_SKILL_PATH, 'utf8')
const TOKEN_TTL_MS = 10 * 60 * 1000
const KIT_BEGIN = '<!-- SDD-FLOW:BEGIN -->'
const KIT_END = '<!-- SDD-FLOW:END -->'

const DIRECTORIES = ['sdd', 'sdd/templates', 'sdd/changes', 'sdd/specs', 'sdd/archive', 'docs']

const KIT_FILES = [
  ['sdd/README.md', 'sdd/README.md'],
  ['docs/sdd-flow-lite-v0.1.md', 'docs/sdd-flow-lite-v0.1.md'],
  ['sdd/templates/proposal.md', 'sdd/templates/proposal.md'],
  ['sdd/templates/spec.md', 'sdd/templates/spec.md'],
  ['sdd/templates/tasks.md', 'sdd/templates/tasks.md'],
  ['sdd/templates/design.md', 'sdd/templates/design.md'],
]

const AGENTS_PATH = 'AGENTS.md'
const AGENTS_RULES = 'AGENTS.rules.md'
export const INIT_ROUTE_PATH = '/api/sdd-flow/init'
const MAX_INIT_BODY_BYTES = 16 * 1024

export const inject = ['fs', 'workspaceFiles']
export const name = 'sdd-flow'

let kitCache = null

async function loadKit() {
  if (kitCache) return kitCache
  const pairs = await Promise.all(
    KIT_FILES.map(async ([source, target]) => [target, await readFile(join(PLUGIN_ROOT, 'kit', source), 'utf8')]),
  )
  const files = Object.fromEntries(pairs)
  files['AGENTS.md'] = await readFile(join(PLUGIN_ROOT, 'kit', AGENTS_RULES), 'utf8')
  kitCache = files
  return files
}

function jsonResult(payload) {
  return { kind: 'success', text: JSON.stringify(payload) }
}

function errorResult(payload) {
  return { kind: 'error', text: JSON.stringify(payload) }
}

function errorCode(error) {
  if (error && typeof error.code === 'string') return error.code
  if (error && typeof error.name === 'string') return error.name
  return 'unknown-error'
}

function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(JSON.stringify(payload))
}

async function readInitBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.byteLength
    if (size > MAX_INIT_BODY_BYTES) {
      req.resume()
      return null
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

function parseInitBody(text) {
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return { error: 'request body must be JSON' }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { error: 'request body must be a JSON object' }
  if (body.v !== 1) return { error: 'unsupported request version' }
  if (body.op !== 'preview' && body.op !== 'apply') return { error: 'op must be preview or apply' }
  if (typeof body.sessionId !== 'string' || body.sessionId.length === 0 || body.sessionId.length > 512) {
    return { error: 'sessionId must be a non-empty string' }
  }
  if (body.op === 'apply' && (typeof body.token !== 'string' || body.token.length === 0 || body.token.length > 256)) {
    return { error: 'apply requires a preview token' }
  }
  return { body }
}

async function handleInitRequest(ctx, tokens, req, res, peer) {
  if (peer?.principal?.kind !== 'owner') {
    sendJson(res, 403, { v: 1, ok: false, code: 'forbidden', message: 'owner access required' })
    return
  }
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    sendJson(res, 405, { v: 1, ok: false, code: 'method-not-allowed', message: 'method not allowed' })
    return
  }
  const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase()
  if (essence !== 'application/json') {
    sendJson(res, 415, { v: 1, ok: false, code: 'unsupported-media-type', message: 'content-type must be application/json' })
    return
  }

  let text
  try {
    text = await readInitBody(req)
  } catch {
    sendJson(res, 400, { v: 1, ok: false, code: 'bad-request', message: 'request body unreadable' })
    return
  }
  if (text === null) {
    sendJson(res, 413, { v: 1, ok: false, code: 'payload-too-large', message: 'request body is too large' })
    return
  }
  const parsed = parseInitBody(text)
  if (parsed.error) {
    sendJson(res, 400, { v: 1, ok: false, code: 'bad-request', message: parsed.error })
    return
  }

  const body = parsed.body
  let result
  try {
    result = body.op === 'preview'
      ? await preview(ctx, tokens, body.sessionId)
      : await applyInit(ctx, tokens, body.sessionId, body.token)
  } catch (error) {
    result = errorResult({
      v: 1,
      op: body.op === 'preview' ? 'init-preview' : 'init-apply',
      ok: false,
      code: body.op === 'preview' ? 'preview-failed' : 'apply-failed',
      message: messageOf(error),
    })
  }

  let payload
  try {
    payload = JSON.parse(result.text)
  } catch {
    sendJson(res, 500, { v: 1, ok: false, code: 'invalid-result', message: 'initialization returned an invalid result' })
    return
  }
  sendJson(res, 200, payload)
}

function safeRelative(rel) {
  return rel.split('/').every((part) => part.length > 0 && part !== '.' && part !== '..')
}

function hasCompleteRulesBlock(text) {
  const begin = text.indexOf(KIT_BEGIN)
  const end = text.indexOf(KIT_END)
  return begin >= 0 && end > begin
}

function hasAnyRulesMarker(text) {
  return text.includes(KIT_BEGIN) || text.includes(KIT_END)
}

function appendRules(existing, rules) {
  if (existing.length === 0) return rules
  const gap = existing.endsWith('\n') ? '\n' : '\n\n'
  return existing + gap + rules
}

function publicEntry(entry) {
  const out = { path: entry.path, kind: entry.kind, action: entry.action }
  if (entry.reason) out.reason = entry.reason
  return out
}

function countEntries(entries) {
  const counts = { create: 0, skip: 0, append: 0, blocked: 0 }
  for (const entry of entries) counts[entry.action] += 1
  return counts
}

async function ensureWritableWorkspace(workspaceRoot) {
  if (typeof workspaceRoot !== 'string' || workspaceRoot.length === 0) return 'no-workspace'
  try {
    const info = await stat(workspaceRoot)
    if (!info.isDirectory()) return 'no-workspace'
    await access(workspaceRoot, fsConstants.W_OK)
    return null
  } catch {
    return 'not-writable'
  }
}

async function buildPlan(ctx, workspaceRoot, signal) {
  const kit = await loadKit()
  const statCache = new Map()
  const lstat = async (rel) => {
    if (!statCache.has(rel)) {
      statCache.set(rel, await ctx.fs.lstat(rel, { cwd: workspaceRoot }, signal))
    }
    return statCache.get(rel)
  }
  const readFileText = async (rel) => {
    const target = await ctx.fs.resolve(rel, { cwd: workspaceRoot, signal })
    return ctx.fs.readText(target, signal)
  }

  const blockedAncestor = async (rel) => {
    const parts = rel.split('/')
    for (let i = 1; i < parts.length; i += 1) {
      const prefix = parts.slice(0, i).join('/')
      const info = await lstat(prefix)
      if (info === undefined) return null
      if (info.type !== 'directory') return { path: prefix, type: info.type }
    }
    return null
  }

  const entries = []

  for (const rel of DIRECTORIES) {
    if (!safeRelative(rel)) throw new Error(`invalid target path: ${rel}`)
    const ancestor = await blockedAncestor(rel)
    if (ancestor) {
      entries.push({ path: rel, kind: 'dir', action: 'blocked', reason: ancestor.type === 'symlink' ? 'symlink' : 'not-directory' })
      continue
    }
    const info = await lstat(rel)
    if (info === undefined) entries.push({ path: rel, kind: 'dir', action: 'create' })
    else if (info.type === 'directory') entries.push({ path: rel, kind: 'dir', action: 'skip' })
    else entries.push({ path: rel, kind: 'dir', action: 'blocked', reason: info.type === 'symlink' ? 'symlink' : 'not-directory' })
  }

  for (const [rel] of KIT_FILES) {
    if (!safeRelative(rel)) throw new Error(`invalid target path: ${rel}`)
    const ancestor = await blockedAncestor(rel)
    if (ancestor) {
      entries.push({ path: rel, kind: 'file', action: 'blocked', reason: ancestor.type === 'symlink' ? 'symlink' : 'not-directory' })
      continue
    }
    const info = await lstat(rel)
    if (info === undefined) entries.push({ path: rel, kind: 'file', action: 'create', content: kit[rel] })
    else if (info.type === 'file') entries.push({ path: rel, kind: 'file', action: 'skip' })
    else entries.push({ path: rel, kind: 'file', action: 'blocked', reason: info.type === 'symlink' ? 'symlink' : 'not-directory' })
  }

  {
    const rel = AGENTS_PATH
    const info = await lstat(rel)
    if (info === undefined) {
      entries.push({ path: rel, kind: 'file', action: 'create', content: kit[AGENTS_PATH] })
    } else if (info.type !== 'file') {
      entries.push({ path: rel, kind: 'file', action: 'blocked', reason: info.type === 'symlink' ? 'symlink' : 'not-directory' })
    } else {
      let existing
      try {
        existing = await readFileText(rel)
      } catch (error) {
        entries.push({ path: rel, kind: 'file', action: 'blocked', reason: errorCode(error) })
      }
      if (existing !== undefined) {
        if (hasCompleteRulesBlock(existing)) {
          entries.push({ path: rel, kind: 'file', action: 'skip' })
        } else if (hasAnyRulesMarker(existing)) {
          entries.push({ path: rel, kind: 'file', action: 'blocked', reason: 'incomplete-agents-block' })
        } else {
          entries.push({
            path: rel,
            kind: 'file',
            action: 'append',
            content: appendRules(existing, kit[AGENTS_PATH]),
            expectedVersion: info.version,
          })
        }
      }
    }
  }

  return { entries, counts: countEntries(entries) }
}

function publicEntries(entries) {
  return entries.map(publicEntry)
}

async function preview(ctx, tokens, sessionId, signal) {
  const scope = await ctx.workspaceFiles.scopeOf(sessionId, signal)
  if (!scope) {
    return errorResult({ v: 1, op: 'init-preview', ok: false, code: 'no-workspace', message: 'no workspace for this session' })
  }
  const writeProblem = await ensureWritableWorkspace(scope.workspaceRoot)
  if (writeProblem) {
    return errorResult({
      v: 1, op: 'init-preview', ok: false, code: writeProblem,
      message: writeProblem === 'no-workspace' ? 'workspace root is missing or not a directory' : 'workspace is not writable',
    })
  }

  let plan
  try {
    plan = await buildPlan(ctx, scope.workspaceRoot, signal)
  } catch (error) {
    return errorResult({ v: 1, op: 'init-preview', ok: false, code: 'preview-failed', message: messageOf(error) })
  }

  const token = randomUUID()
  const expiresAt = Date.now() + TOKEN_TTL_MS
  tokens.set(sessionId, { token, expiresAt, workspaceRoot: scope.workspaceRoot })

  return jsonResult({
    v: 1,
    op: 'init-preview',
    ok: true,
    token,
    expiresAt: new Date(expiresAt).toISOString(),
    workspaceRoot: scope.workspaceRoot,
    kitVersion: (await loadManifestVersion()),
    counts: plan.counts,
    canApply: plan.counts.blocked === 0,
    entries: publicEntries(plan.entries),
  })
}

async function loadManifestVersion() {
  try {
    const manifest = JSON.parse(await readFile(join(PLUGIN_ROOT, 'kit', 'manifest.json'), 'utf8'))
    return typeof manifest.version === 'string' ? manifest.version : null
  } catch {
    return null
  }
}

async function applyInit(ctx, tokens, sessionId, token, signal) {
  const saved = tokens.get(sessionId)
  tokens.delete(sessionId)
  if (!saved || saved.token !== token) {
    return errorResult({ v: 1, op: 'init-apply', ok: false, code: 'invalid-token', message: 'unknown, used, or mismatched preview token' })
  }
  if (Date.now() > saved.expiresAt) {
    return errorResult({ v: 1, op: 'init-apply', ok: false, code: 'token-expired', message: 'preview token expired; run init preview again' })
  }

  const scope = await ctx.workspaceFiles.scopeOf(sessionId, signal)
  if (!scope || scope.workspaceRoot !== saved.workspaceRoot) {
    return errorResult({ v: 1, op: 'init-apply', ok: false, code: 'workspace-changed', message: 'workspace changed after preview; run init preview again' })
  }
  const writeProblem = await ensureWritableWorkspace(scope.workspaceRoot)
  if (writeProblem) {
    return errorResult({
      v: 1, op: 'init-apply', ok: false, code: writeProblem,
      message: writeProblem === 'no-workspace' ? 'workspace root is missing or not a directory' : 'workspace is not writable',
    })
  }

  let plan
  try {
    plan = await buildPlan(ctx, scope.workspaceRoot, signal)
  } catch (error) {
    return errorResult({ v: 1, op: 'init-apply', ok: false, code: 'plan-failed', message: messageOf(error) })
  }
  if (plan.counts.blocked > 0) {
    return errorResult({
      v: 1, op: 'init-apply', ok: false, code: 'blocked',
      message: 'initialization was blocked by a path conflict; no files were written',
      counts: plan.counts,
      entries: publicEntries(plan.entries),
    })
  }

  const outcomes = []
  for (const entry of plan.entries) {
    if (entry.action === 'skip') {
      outcomes.push({ path: entry.path, kind: entry.kind, outcome: 'skipped' })
      continue
    }
    try {
      if (entry.kind === 'dir') {
        const target = await ctx.fs.resolve(entry.path, { cwd: scope.workspaceRoot, signal })
        await mkdir(ctx.fs.processPath(target), { recursive: true })
        outcomes.push({ path: entry.path, kind: 'dir', outcome: 'created' })
        continue
      }

      const target = await ctx.fs.resolve(entry.path, { cwd: scope.workspaceRoot, signal })
      if (entry.action === 'create') {
        await ctx.fs.writeText(target, entry.content, { kind: 'createIfAbsent' }, signal)
        outcomes.push({ path: entry.path, kind: 'file', outcome: 'created' })
      } else if (entry.action === 'append') {
        await ctx.fs.writeText(target, entry.content, { kind: 'replaceIfVersion', version: entry.expectedVersion }, signal)
        outcomes.push({ path: entry.path, kind: 'file', outcome: 'appended' })
      }
    } catch (error) {
      outcomes.push({ path: entry.path, kind: entry.kind, outcome: 'failed', reason: errorCode(error) })
    }
  }

  const counts = { created: 0, skipped: 0, appended: 0, failed: 0 }
  for (const outcome of outcomes) counts[outcome.outcome] += 1
  return jsonResult({ v: 1, op: 'init-apply', ok: counts.failed === 0, counts, entries: outcomes })
}

export function apply(ctx) {
  const tokens = new Map()

  // Optional dependency: keep the workbench and init command working on hosts
  // that do not mount a skills service, but register the change-creation skill
  // whenever one is available.
  ctx.inject(['skills'], (skillCtx) => {
    skillCtx.effect(() => skillCtx.skills.register({
      name: 'sdd-create-change',
      description: 'Create an SDD change: propose 2–3 verb-led kebab-case change-id candidates first, then build proposal/spec and stop at Gate 1.',
      whenToUse: '当用户要求新建或创建一个 SDD change、开一个 change、给 change 起名，或要从需求开始整理 proposal 与 spec 时使用。',
      source: 'bundled',
      content: CREATE_CHANGE_SKILL,
      invocation: { modelInvocable: true, userInvocable: true },
    }), 'sdd-flow: create-change skill')
  })

  // Optional dependency: keep the workbench available on hosts without a
  // web server. The client command calls this route only inside the current
  // session's authenticated workbench request.
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: INIT_ROUTE_PATH,
      auth: 'required',
      handler: async (req, res, peer) => {
        await handleInitRequest(ctx, tokens, req, res, peer)
      },
    }), 'sdd-flow: initialization route')
  })
}

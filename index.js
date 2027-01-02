import { randomUUID } from 'node:crypto'
import { constants as fsConstants } from 'node:fs'
import { access, mkdir, stat } from 'node:fs/promises'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN_ROOT = dirname(fileURLToPath(import.meta.url))
const TOKEN_TTL_MS = 10 * 60 * 1000
const KIT_BEGIN = '<!-- SDD-FLOW:BEGIN -->'
const KIT_END = '<!-- SDD-FLOW:END -->'

const DIRECTORIES = ['sdd', 'sdd/templates', 'sdd/changes', 'sdd/specs', 'sdd/archive', 'docs']

const KIT_FILES = [
  ['sdd/README.md', 'sdd/README.md'],
  ['sdd/validate.mjs', 'sdd/validate.mjs'],
  ['docs/sdd-flow-lite-v0.1.md', 'docs/sdd-flow-lite-v0.1.md'],
  ['docs/sdd-superpowers.md', 'docs/sdd-superpowers.md'],
  ['sdd/templates/proposal.md', 'sdd/templates/proposal.md'],
  ['sdd/templates/spec.md', 'sdd/templates/spec.md'],
  ['sdd/templates/tasks.md', 'sdd/templates/tasks.md'],
  ['sdd/templates/design.md', 'sdd/templates/design.md'],
]

const AGENTS_PATH = 'AGENTS.md'
const AGENTS_RULES = 'AGENTS.rules.md'
export const INIT_ROUTE_PATH = '/api/sdd-flow/init'
const MAX_INIT_BODY_BYTES = 16 * 1024

export const inject = ['commands', 'fs', 'workspaceFiles']
export const name = 'sdd-flow'

const CHANGE_COMMAND_NAME = 'sdd-change'
const CHANGE_GUIDANCE_TEXT = '请按 SDD-Flow 流程，在当前项目创建一个 M/L 档 SDD change。先读当前项目工作目录里的 sdd/README.md。第一回合只做两件事：复述你对「谁、遇到什么问题、想要什么」的理解，并列出真正阻塞的问题（没有就写「无阻塞问题」）；如果有带选项的提问工具（DSH 里是决策框），就用它来问，没有就用正文问，然后停下等我的回复；不要在这一回合写任何 change 文件，也不要先列 change-id 候选。等我回复后，再按现行流程给 2–3 个动词开头的小写 kebab-case change-id 候选；选定后只写 proposal.md 与 spec.md（含澄清记录），补全可验证的验收，停在 Gate 1 前，不要先写实现。'
const CHANGE_DEDUPE_MS = 1200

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
  if (body.op !== 'preview' && body.op !== 'apply' && body.op !== 'take-change') return { error: 'op must be preview, apply, or take-change' }
  if (typeof body.sessionId !== 'string' || body.sessionId.length === 0 || body.sessionId.length > 512) {
    return { error: 'sessionId must be a non-empty string' }
  }
  if (body.op === 'apply' && (typeof body.token !== 'string' || body.token.length === 0 || body.token.length > 256)) {
    return { error: 'apply requires a preview token' }
  }
  return { body }
}

async function handleInitRequest(ctx, tokens, pendingChanges, req, res, peer) {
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
  if (body.op === 'take-change') {
    const saved = pendingChanges.get(body.sessionId)
    pendingChanges.delete(body.sessionId)
    const requirement = saved && saved.expiresAt > Date.now() ? saved.requirement : null
    sendJson(res, 200, { v: 1, op: 'change-requirement', ok: true, requirement })
    return
  }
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

// DSH 0.4 replaced WorkspaceFileScope.workspaceRoot with per-host `roots`.
// The SDD host operations only touch the local workspace, so pick the local
// root binding; DSH 0.3 scopes still expose `workspaceRoot`.
function workspaceRootOf(scope) {
  if (!scope) return ''
  if (typeof scope.workspaceRoot === 'string' && scope.workspaceRoot.length > 0) return scope.workspaceRoot
  const roots = Array.isArray(scope.roots) ? scope.roots : []
  for (const binding of roots) {
    if (!binding) continue
    if (binding.host && binding.host.kind !== 'local') continue
    if (typeof binding.rootDir === 'string' && binding.rootDir.length > 0) return binding.rootDir
  }
  return ''
}

async function preview(ctx, tokens, sessionId, signal) {
  const scope = await ctx.workspaceFiles.scopeOf(sessionId, signal)
  const workspaceRoot = workspaceRootOf(scope)
  if (workspaceRoot.length === 0) {
    return errorResult({ v: 1, op: 'init-preview', ok: false, code: 'no-workspace', message: 'no workspace for this session' })
  }
  const writeProblem = await ensureWritableWorkspace(workspaceRoot)
  if (writeProblem) {
    return errorResult({
      v: 1, op: 'init-preview', ok: false, code: writeProblem,
      message: writeProblem === 'no-workspace' ? 'workspace root is missing or not a directory' : 'workspace is not writable',
    })
  }

  let plan
  try {
    plan = await buildPlan(ctx, workspaceRoot, signal)
  } catch (error) {
    return errorResult({ v: 1, op: 'init-preview', ok: false, code: 'preview-failed', message: messageOf(error) })
  }

  const token = randomUUID()
  const expiresAt = Date.now() + TOKEN_TTL_MS
  tokens.set(sessionId, { token, expiresAt, workspaceRoot })

  return jsonResult({
    v: 1,
    op: 'init-preview',
    ok: true,
    token,
    expiresAt: new Date(expiresAt).toISOString(),
    workspaceRoot,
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
  const workspaceRoot = workspaceRootOf(scope)
  if (!scope || workspaceRoot.length === 0 || workspaceRoot !== saved.workspaceRoot) {
    return errorResult({ v: 1, op: 'init-apply', ok: false, code: 'workspace-changed', message: 'workspace changed after preview; run init preview again' })
  }
  const writeProblem = await ensureWritableWorkspace(workspaceRoot)
  if (writeProblem) {
    return errorResult({
      v: 1, op: 'init-apply', ok: false, code: writeProblem,
      message: writeProblem === 'no-workspace' ? 'workspace root is missing or not a directory' : 'workspace is not writable',
    })
  }

  let plan
  try {
    plan = await buildPlan(ctx, workspaceRoot, signal)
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
        const target = await ctx.fs.resolve(entry.path, { cwd: workspaceRoot, signal })
        await mkdir(ctx.fs.processPath(target), { recursive: true })
        outcomes.push({ path: entry.path, kind: 'dir', outcome: 'created' })
        continue
      }

      const target = await ctx.fs.resolve(entry.path, { cwd: workspaceRoot, signal })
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

function changeGuidanceMessage(requirement) {
  return CHANGE_GUIDANCE_TEXT + '\n\n我的需求：' + requirement
}

function deliverChangeGuidance(agent, requirement) {
  // DSH agents expose followup on the Agent itself; `agent.inbox` only holds
  // the pending lists and their append/remove primitives.
  if (!agent || typeof agent.followup !== 'function') throw new Error('agent followup unavailable')
  const message = Object.freeze({
    id: randomUUID(),
    role: 'user',
    content: Object.freeze([Object.freeze({ type: 'text', text: changeGuidanceMessage(requirement) })]),
    source: Object.freeze({ kind: 'user' }),
  })
  agent.followup(message)
}

async function handleChangeCommand(ctx, pendingChanges, recentDeliveries, invocation) {
  const agent = invocation && invocation.agent
  const requirement = String(invocation && invocation.rawInput !== undefined && invocation.rawInput !== null ? invocation.rawInput : '').trim()
  if (requirement.length === 0) {
    return { kind: 'error', text: '请补充需求描述后再执行，例如：/sdd-change 给规格清单增加 CSV 导出' }
  }
  const sessionId = agent && agent.id !== undefined && agent.id !== null ? String(agent.id) : ''
  if (sessionId.length === 0) return { kind: 'error', text: '当前会话不可用，无法创建 change。' }

  let scope
  try {
    scope = await ctx.workspaceFiles.scopeOf(sessionId, invocation.signal)
  } catch (error) {
    scope = undefined
  }
  const workspaceRoot = workspaceRootOf(scope)
  if (workspaceRoot.length === 0) {
    return { kind: 'error', text: '当前会话没有可用的工作目录，无法创建 change。' }
  }

  let sddInfo
  try {
    sddInfo = await ctx.fs.lstat('sdd', { cwd: workspaceRoot }, invocation.signal)
  } catch (error) {
    return { kind: 'error', text: '无法读取当前项目的 sdd/ 目录，请检查工作目录权限。' }
  }

  if (sddInfo === undefined) {
    // Not initialized yet: the SDD workbench (client) takes this requirement and
    // continues after the user confirms initialization preview.
    pendingChanges.set(sessionId, { requirement, expiresAt: Date.now() + TOKEN_TTL_MS })
    return { kind: 'success' }
  }

  const now = Date.now()
  const previous = recentDeliveries.get(sessionId)
  if (previous !== undefined && now - previous < CHANGE_DEDUPE_MS) return { kind: 'success' }
  try {
    deliverChangeGuidance(agent, requirement)
  } catch (error) {
    try {
      ctx.logger?.warn?.(`sdd-flow: deliver change guidance failed: ${error instanceof Error ? error.message : String(error)}`)
    } catch (logError) {
      // logging must never change the command result
    }
    return { kind: 'error', text: '创建 change 的引导发送失败，请重试。' }
  }
  recentDeliveries.set(sessionId, now)
  return { kind: 'success' }
}

export function apply(ctx) {
  const tokens = new Map()
  const pendingChanges = new Map()
  const recentDeliveries = new Map()

  ctx.effect(() => ctx.commands.register({
    name: CHANGE_COMMAND_NAME,
    description: '创建 SDD change：输入需求后按 SDD-Flow 引导；Gate 1 前只写提案与规格',
    input: { hint: '需求描述，例如：给规格清单增加 CSV 导出' },
    handler: (invocation) => handleChangeCommand(ctx, pendingChanges, recentDeliveries, invocation),
  }), 'sdd-flow: sdd-change command')

  // Optional dependency: keep the workbench available on hosts without a
  // web server. The client command calls this route only inside the current
  // session's authenticated workbench request.
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: INIT_ROUTE_PATH,
      auth: 'required',
      handler: async (req, res, peer) => {
        await handleInitRequest(ctx, tokens, pendingChanges, req, res, peer)
      },
    }), 'sdd-flow: initialization route')
  })
}

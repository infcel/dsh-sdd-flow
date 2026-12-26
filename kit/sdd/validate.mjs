#!/usr/bin/env node
// SDD-Flow 结构校验：只读，不写文件。
// 用法（在项目根目录运行）：
//   node sdd/validate.mjs                 校验 sdd/changes/ 下所有进行中的 change
//   node sdd/validate.mjs <change-id>     只校验一个 change
// 检查通过只表示结构没问题，不等于 Gate 1 / Gate 2 的用户确认。

import fs from 'node:fs'
import path from 'node:path'

const STATUSES = ['draft', 'spec-confirmed', 'awaiting-acceptance', 'done']
const USAGE = '用法：node sdd/validate.mjs [change-id]（在项目根目录运行）'

const normalize = text => text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
const escapeRe = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const isPlaceholder = value => /^<.*>$/s.test(value.trim())

function field(text, name) {
  const re = new RegExp(`^[ \\t]*-[ \\t]*${escapeRe(name)}[ \\t]*[：:][ \\t]*(.*)$`, 'm')
  const match = normalize(text).match(re)
  return match ? match[1].trim() : null
}

function section(text, name) {
  const lines = normalize(text).split('\n')
  const heading = new RegExp(`^##[ \\t]+${escapeRe(name)}[ \\t]*$`)
  const start = lines.findIndex(line => heading.test(line))
  if (start === -1) return null
  let end = lines.length
  for (let i = start + 1; i < lines.length; i++) {
    if (/^##[ \t]+/.test(lines[i])) {
      end = i
      break
    }
  }
  return lines.slice(start + 1, end)
}

function readText(file, label, errors) {
  try {
    return normalize(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT') {
      errors.push(`${label}：文件缺失`)
      return null
    }
    throw error
  }
}

function parseRequirements(spec, errors) {
  const lines = section(spec, '需求')
  if (lines === null) {
    errors.push('spec.md：缺少「## 需求」段')
    return []
  }

  const requirements = []
  let current = null
  for (const raw of lines) {
    const line = raw.trimEnd()
    if (/^###[ \t]+/.test(line)) {
      const match = line.match(/^###[ \t]+(R\d+)[ \t]+\[(ADDED|MODIFIED|REMOVED)\][ \t]+(.+)$/)
      if (!match) {
        errors.push(`spec.md：需求标题格式不对（应为「### R# [ADDED|MODIFIED|REMOVED] <一句话需求>」）：${line.trim()}`)
        current = null
        continue
      }
      current = { id: match[1], kind: match[2], bullets: 0 }
      if (requirements.some(req => req.id === match[1])) errors.push(`spec.md：需求编号 ${match[1]} 重复`)
      requirements.push(current)
    } else if (current && /^[-*][ \t]+/.test(line)) {
      current.bullets += 1
    }
  }

  if (requirements.length === 0) {
    errors.push('spec.md：没有找到带 [ADDED|MODIFIED|REMOVED] 标记的需求（应为「### R1 [ADDED] …」）')
  }
  for (const req of requirements) {
    if (req.kind === 'REMOVED') continue
    if (req.bullets !== 1) {
      errors.push(`spec.md：${req.id} 的验收要恰好一条（现在 ${req.bullets} 条）`)
    }
  }
  return requirements
}

function checkClarification(spec, confirmed, errors) {
  const lines = section(spec, '澄清记录')
  if (lines === null) {
    errors.push('spec.md：缺少「## 澄清记录」段（有阻塞问题写「- 问：<问题> → 答：<回答>」；没有写「- 无阻塞问题」）')
    return
  }

  const content = lines.map(line => line.trim()).filter(Boolean)
  if (content.length === 0) {
    errors.push('spec.md：澄清记录为空（写问答，或写「- 无阻塞问题」）')
    return
  }

  let noBlocker = false
  let answered = 0
  let unresolved = 0
  for (const line of content) {
    if (/^(?:[-*][ \t]*)?无阻塞问题[。.]?$/.test(line)) {
      noBlocker = true
      continue
    }
    const match = line.match(/^(?:[-*][ \t]*)?问\s*[：:]\s*(.*?)\s*(?:→|->)\s*答\s*[：:]\s*(.*)$/)
    if (match) {
      const question = match[1].trim()
      const answer = match[2].trim()
      if (!question || !answer || isPlaceholder(question) || isPlaceholder(answer)) unresolved += 1
      else answered += 1
      continue
    }
    if (/^(?:[-*][ \t]*)?问\s*[：:]/.test(line)) {
      unresolved += 1
      continue
    }
    errors.push(`spec.md：澄清记录有一行格式不对（应为「- 问：… → 答：…」或「- 无阻塞问题」）：${line}`)
  }

  if (noBlocker && content.length > 1) {
    errors.push('spec.md：写了「无阻塞问题」就不要再列问题')
  }
  if (!noBlocker && answered === 0 && unresolved === 0) {
    errors.push('spec.md：澄清记录要有问答或「- 无阻塞问题」')
  }
  if (confirmed && unresolved > 0) {
    errors.push(`spec.md：还有 ${unresolved} 个未回答的问题，不能写 confirmed:（先补答）`)
  }
}

function checkTasks(tasks, requirements, status, errors) {
  const lines = normalize(tasks).split('\n')
  const requirementIds = new Set(requirements.map(req => req.id))
  const taskIds = new Set()
  let taskCount = 0
  let unchecked = 0

  for (const raw of lines) {
    if (!/^[ \t]*-[ \t]*\[[ xX]\]/.test(raw)) continue
    taskCount += 1
    const line = raw.trimEnd()
    const match = line.match(/^[ \t]*-[ \t]*\[([ xX])\][ \t]+(?:\*\*)?(T\d+)(?:\*\*)?[ \t]+\[([^\]]+)\][ \t]+(.*)$/)
    if (!match) {
      errors.push(`tasks.md：task 行格式不对（应为「- [ ] T1 [R1] … —— 验证：…」）：${line.trim()}`)
      continue
    }
    const [, mark, taskId, refsRaw, rest] = match
    if (mark === ' ') unchecked += 1
    if (taskIds.has(taskId)) errors.push(`tasks.md：${taskId} 重复`)
    taskIds.add(taskId)

    const refs = refsRaw.split(/[ \t]*[,，、][ \t]*/).filter(Boolean)
    if (refs.length === 0) errors.push(`tasks.md：${taskId} 没有写挂在哪个 R# 上`)
    for (const ref of refs) {
      if (!/^R\d+$/.test(ref)) errors.push(`tasks.md：${taskId} 的引用「${ref}」不是 R# 编号`)
      else if (!requirementIds.has(ref)) errors.push(`tasks.md：${taskId} 引用的 ${ref} 不在 spec.md 的需求里`)
    }

    const verify = rest.match(/——[ \t]*验证[ \t]*[：:][ \t]*(.*)$/)
    if (!verify) errors.push(`tasks.md：${taskId} 缺少「—— 验证：…」`)
    else if (!verify[1].trim() || isPlaceholder(verify[1].trim())) errors.push(`tasks.md：${taskId} 的「验证：」是空的`)
  }

  if (taskCount === 0) errors.push('tasks.md：没有找到 task（应为「- [ ] T1 [R1] … —— 验证：…」）')

  const recordLines = section(tasks, '验收记录')
  const evidence = new Map()
  if (recordLines !== null) {
    for (const raw of recordLines) {
      const line = raw.trim()
      const match = line.match(/^-[ \t]*(?:\*\*)?(R\d+)(?:\*\*)?[ \t]*[：:][ \t]*(.*)$/)
      if (match) evidence.set(match[1], match[2].trim())
    }
  }

  if (status === 'awaiting-acceptance' || status === 'done') {
    if (unchecked > 0) errors.push(`tasks.md：状态是 ${status}，还有 ${unchecked} 条 task 没勾`)
    if (recordLines === null) {
      errors.push('tasks.md：缺少「## 验收记录」段')
    } else {
      for (const req of requirements) {
        if (req.kind === 'REMOVED') continue
        const proof = evidence.get(req.id)
        if (!proof || isPlaceholder(proof)) {
          errors.push(`tasks.md：${req.id} 没有验收记录（验收记录里一行一个 R#，写证据）`)
        }
      }
    }
  }
}

function validateChange(dir) {
  const errors = []
  const proposal = readText(path.join(dir, 'proposal.md'), 'proposal.md', errors)
  const spec = readText(path.join(dir, 'spec.md'), 'spec.md', errors)
  const tasksFile = path.join(dir, 'tasks.md')
  const tasks = fs.existsSync(tasksFile) ? readText(tasksFile, 'tasks.md', errors) : null

  if (proposal === null) return errors

  const statusRaw = field(proposal, '状态')
  let status = ''
  if (statusRaw === null) {
    errors.push('proposal.md：缺少「- 状态：…」行')
  } else if (!STATUSES.includes(statusRaw)) {
    errors.push(`proposal.md：状态「${statusRaw}」不认识（可用：${STATUSES.join(' / ')}）`)
  } else {
    status = statusRaw
  }

  const tierRaw = field(proposal, '分档')
  if (tierRaw === null) {
    errors.push('proposal.md：缺少「- 分档：…」行')
  } else if (!/^[SML](?:[ \t]|$|（|\()/.test(tierRaw)) {
    errors.push(`proposal.md：分档「${tierRaw}」不认识（应为 S / M / L）`)
  }

  if (spec === null) return errors

  const confirmed = field(spec, 'confirmed')
  if (confirmed === null) {
    errors.push('spec.md：缺少「- confirmed: …」行')
  } else if (confirmed) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(confirmed)) errors.push('spec.md：confirmed 要写 YYYY-MM-DD 日期')
    if (status === 'draft') errors.push('spec.md：已写 confirmed，但 proposal 状态还是 draft（Gate 1 后应改为 spec-confirmed 或更后）')
  } else if (status && status !== 'draft') {
    errors.push(`spec.md：confirmed 为空，但 proposal 状态是 ${status}（只有 draft 能留空）`)
  }

  const isS = tierRaw !== null && /^S(?:[ \t]|$|（|\()/.test(tierRaw)
  if (!isS) checkClarification(spec, confirmed !== null && confirmed !== '', errors)

  const requirements = parseRequirements(spec, errors)

  if (tasks !== null) {
    checkTasks(tasks, requirements, status, errors)
  } else if (status !== '' && status !== 'draft') {
    errors.push('tasks.md：Gate 1 后必须有 tasks.md')
  }

  return errors
}

function usageError(message) {
  if (message) console.error(message)
  console.error(USAGE)
  process.exit(2)
}

const args = process.argv.slice(2)
if (args[0] === '-h' || args[0] === '--help') {
  console.log(USAGE)
  process.exit(0)
}
if (args.length > 1) usageError('只能带一个 change-id（或不带，校验全部）。')
const explicit = args[0]
if (explicit !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(explicit)) {
  usageError('change-id 要用小写 kebab-case。')
}

const changesDir = path.join(process.cwd(), 'sdd', 'changes')
if (!fs.existsSync(changesDir) || !fs.statSync(changesDir).isDirectory()) {
  console.error('找不到 sdd/changes/：请在项目根目录运行。')
  process.exit(1)
}

let ids = []
if (explicit !== undefined) {
  if (!fs.existsSync(path.join(changesDir, explicit)) || !fs.statSync(path.join(changesDir, explicit)).isDirectory()) {
    console.error(`找不到 change：sdd/changes/${explicit}`)
    process.exit(1)
  }
  ids = [explicit]
} else {
  ids = fs.readdirSync(changesDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
    .map(entry => entry.name)
    .sort()
}

if (ids.length === 0) {
  console.log('sdd/changes/ 下没有进行中的 change。')
  process.exit(0)
}

let passed = 0
let failed = 0
for (const id of ids) {
  const errors = validateChange(path.join(changesDir, id))
  if (errors.length === 0) {
    passed += 1
    console.log(`✅ ${id}：结构校验通过`)
  } else {
    failed += 1
    console.log(`❌ ${id}`)
    for (const error of errors) console.log(`   - ${error}`)
  }
}

if (failed > 0) {
  console.log(`\n${failed} 个 change 有结构问题（${passed} 个通过）。修好后再跑；校验只是结构检查，不等于 Gate 1 / Gate 2。`)
  process.exit(1)
}
console.log(`\n${passed} 个 change 结构校验通过。只读校验，不等于 Gate 1 / Gate 2 的用户确认。`)

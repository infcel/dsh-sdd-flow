# SDD-Flow Lite · 一页流程

> **3 份文档、2 个关口、按边界并行变更。**
> 完整设计见 [docs/sdd-flow-lite-v0.1.md](../docs/sdd-flow-lite-v0.1.md)。

## 30 秒定档

| 档 | 判据 | 产物 |
|---|---|---|
| **S · 快速** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改，commit 说明白 |
| **M · 标准**（默认） | 改用户可见行为，或动 2+ 文件；1–3 天 | [proposal](templates/proposal.md) + [spec](templates/spec.md) + [tasks](templates/tasks.md) |
| **L · 重点** | 数据模型 / 公共 API / 架构 / 迁移 / 外部契约；≥2 人日或多人 | M + [design](templates/design.md) |

拿不准 → 按 M。S 的条件必须同时满足。做一半发现跨了边界 → 升档。

## 流程

1. **Proposal** — `proposal.md`：为什么 / 范围（做 / 不做）/ 成功标准。≤10 分钟，不写实现。
2. **Spec** — 写本次的 Δ：需求 `R1…` + 每条至少 1 条可验证的验收（Given-When-Then 或 EARS）。最多问 3 个真正阻塞的问题，其余写成「假设」。
   - **Gate 1 · Spec Ready** — 1–5 分钟。读 spec 的三件事：**要做什么？怎样算完？不做什么？** 通过后在 spec 头写 `confirmed: <date>`。
3. **Build** — 仅 L 档写 `design.md`；`tasks.md` 写 3–10 条，格式 `- [ ] T1 [R1] … —— 验证：…`；逐条做、勾掉、留证据。
4. **Verify & Close** — 每条验收有证据；跑测试 / 构建；看 diff 只含 spec 里的事；把逐条证据交给用户，等用户明确确认（Agent 不得自行判通过）。
   - **Gate 2 · Done（用户确认）** — 用户确认通过 → 把 Δ 合入 `sdd/specs/<capability>.md` → 归档 change；用户提出修改 → 回到 Build。确认前不得回写 specs、归档或把状态改为 `done`。
   - proposal 状态：`draft` → `spec-confirmed` → `awaiting-acceptance`（等用户确认）→ `done`（用户确认通过后）。

```
0 分诊 → 1 Proposal → 2 Spec → Gate 1 → 3 Build → 4 Verify → Gate 2 → 回写 specs → 归档
```

## 多需求、分阶段与并行

- **一个 change 可以有多条需求**：同一交付单元写同一份 spec，`R1…Rn`，一起过 Gate。经验上 3–5 条相关需求、3–10 条任务、一周内能交付 → 一个 change；互不相干或超过一周 → 拆 change。
- **分阶段 = 多个 change 接力**：每阶段交付一个端到端可用的增量；阶段结束 Δ 合入 `sdd/specs/`。下一阶段只写新的 Δ：新需求接着用下一个 `R#`，改旧 `[MODIFIED]`，删旧 `[REMOVED]`；`T#` 每个 change 从 T1 重来。
- **并行按边界**：默认一次推进一个 change；用户明确要求并行时，无依赖且「影响面」不重叠的 change 可以同时 Build，否则排队。每个 change 仍独立过 Gate 1 / Gate 2；proposal 的「依赖」「影响面」两行写清边界。
- **可选索引**：多阶段看全局用 [sdd/roadmap.md](roadmap.md)（≤1 页，只是索引）；跨 change 依赖写在 proposal 的「依赖」一行，参与并行时再写「影响面」一行。
- 详细判据和例子见[设计文档 §2.9](../docs/sdd-flow-lite-v0.1.md)。

## 开一个新 change

change-id：动词开头的小写 kebab-case，不带日期（如 `add-csv-export`）。创建日期写在 `proposal.md` 的 `- 创建：YYYY-MM-DD`；需要按日期看活动 change 时读这个字段，不用文件系统时间，缺它就排在有日期的之后（同日按 change-id 排）。

UI 相关 change 有设计图时，`proposal.md` 与 `spec.md` 头部都写 `- 设计图：<链接>`。链接要能打开对应画布页面 / 原型 / 设计图，可用 Markdown 链接或仓库相对路径；没有设计图就不写。

```bash
mkdir -p sdd/changes/add-csv-export
cp sdd/templates/proposal.md sdd/templates/spec.md sdd/templates/tasks.md sdd/changes/add-csv-export/
# 仅 L 档再 cp design.md
```

写完 `proposal.md` + `spec.md` → 过 Gate 1 → 写 `tasks.md` → 逐条做 → 自验并把证据交给用户过 Gate 2。用户确认通过后回写并归档：在 change-id 前加归档日期。

```bash
mv sdd/changes/add-csv-export sdd/archive/2026-12-19-add-csv-export/
```

## 目录

```
sdd/
├─ README.md         ← 本页
├─ templates/        ← 4 个模板
├─ roadmap.md        ← 可选：跨阶段索引（≤1 页）
├─ specs/            ← 当前事实（长期）：只放需求与验收
├─ changes/          ← 正在做：<change-id>/
└─ archive/          ← 已交付：<YYYY-MM-DD>-<change-id>/
```

- 完整样例：[archive/2026-12-19-repo-readme/](archive/2026-12-19-repo-readme/)
- 长期 spec 示例：[specs/onboarding.md](specs/onboarding.md)
- 多需求、分阶段与并行 spec：[specs/planning.md](specs/planning.md)

## 别做

- 把 spec 写成 PRD / 实现文档 → 设计放 `design.md`。
- 写完 spec 不回写 → 长期 specs 会腐烂。
- 每个动作都设卡 → 只有 Gate 1、Gate 2，中间交给 agent。
- 规则写成 100 条 → `AGENTS.md` 只留 ≤1 页的硬规则。

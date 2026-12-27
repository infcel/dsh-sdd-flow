# SDD-Flow Lite · 一页流程

> **3 份文档、2 个关口、按边界并行变更。**
> 完整设计见 [docs/sdd-flow-lite-v0.1.md](../docs/sdd-flow-lite-v0.1.md)。
> 默认做法是内建的，不装 skill 也能用（下面六条）。可选加强：装了 Superpowers 时可再借它的 skill，见 [SDD-Flow × Superpowers 约定](../docs/sdd-superpowers.md)（不改本页规则）。

## 默认做法（六条）

1. **问清意图** — 用一句话说清谁、遇到什么问题、想要什么；会改验收的歧义要问清。收到 `/sdd-change` 或需求后的**第一回合**只复述对「谁、什么问题、想要什么」的理解，并列出真正阻塞的问题（没有就写「无阻塞问题」），停下等用户回复；同一回合不写任何 `sdd/changes/` 文件，也不列 change-id 候选。用户回复后才给 2–3 个 change-id 候选，选定后写 proposal / spec，停在 Gate 1。问阻塞问题时，当前环境有带选项的提问工具（如 DSH 的决策框）就用它；没有就用正文问。
2. **先列选项** — 多个合理做法时，列 2–3 个、代价、推荐与原因。
3. **先定验证** — 每条 task 先写验证；能自动测的先看到预期失败再实现。
4. **小步对账** — 一次做一个 `T#`，做完验证留证据再勾；每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），按两者分批；执行前让用户选「按批次执行」还是「全量执行」：按批次每批做完汇报并停下，等用户说「继续」再做下一批；全量连续做完所有 `T#`（仍逐条验证）。
5. **先复现再修** — 修 bug 先复现、找根因，修后重跑。
6. **验证后断言、交付前自审** — 送 Gate 2 前跑验证、记证据、对照 spec 看 diff。

怎么做的细节见[设计文档 §2.10 · 内建执行方法](../docs/sdd-flow-lite-v0.1.md)。

## 30 秒定档

| 档 | 判据 | 产物 |
|---|---|---|
| **S · 快速** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改，commit 说明白 |
| **M · 标准**（默认） | 改用户可见行为，或动 2+ 文件；1–3 天 | [proposal](templates/proposal.md) + [spec](templates/spec.md) + [tasks](templates/tasks.md) |
| **L · 重点** | 数据模型 / 公共 API / 架构 / 迁移 / 外部契约；≥2 人日或多人 | M + [design](templates/design.md) |

拿不准 → 按 M。S 的条件必须同时满足。做一半发现跨了边界 → 升档。

## 流程

1. **Proposal** — `proposal.md`：为什么 / 范围（做 / 不做）/ 成功标准。≤10 分钟，不写实现。
2. **Spec** — 写本次的 Δ：需求 `R1…`，一条需求一个验收项——每条需求只有一条能判真假的验收（Given-When-Then 或 EARS）；一条 `R#` 只写一个用户可见结果，多个结果就拆成多条 `R#`，不拆验收项；同一结果的不同场景、边界、测试写进验证方式 / 证据。只问真正阻塞的问题，不设数量上限；其余有合理默认的写成「假设」，没有合理默认或会影响验收的要问清。
   - **澄清记录（必填）** — `spec.md` 里有 `## 澄清记录`：每个阻塞问题写成一行 `- 问：<问题> → 答：<用户回答>`；没有阻塞问题写 `- 无阻塞问题`。还有未回答的问题时不得写 `confirmed:`。
   - **Gate 1 · Spec Ready** — 1–5 分钟。读 spec 的三件事：**要做什么？怎样算完？不做什么？** 通过后在 spec 头写 `confirmed: <date>`。交 Gate 1 前在项目根跑 `node sdd/validate.mjs <change-id>`（见下「结构校验」）；校验通过不等于 Gate 1 通过。
3. **Build** — 仅 L 档写 `design.md`；`tasks.md` 写成可逐条对账的小步：每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），格式 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`，按 `## 批次 N · 复杂度 <低 / 中 / 高> · 预计 <N> 分钟` 分组；写完 `tasks.md` 在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），再让用户选「按批次执行」还是「全量执行」（有带选项的提问工具就用它，没有就用正文问），等用户选择后再开始：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批（分批停顿不是 Gate）；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据），最后照旧送 Gate 2；没选不开始；逐条验证、勾掉、留证据。
4. **Verify & Close** — 每条验收有证据；跑测试 / 构建；看 diff 只含 spec 里的事；交付消息最前面给**验收项表**（一行一个需求 `R#`：结果 · 编号 · 怎样算通过 · 证据 / 你要做的，标题带统计，格式见[设计文档 §2.3](../docs/sdd-flow-lite-v0.1.md)）；把逐条证据交给用户，等用户明确确认（Agent 不得自行判通过）。
   - **Gate 2 · Done（用户确认）** — 用户确认通过 → 把 Δ 合入 `sdd/specs/<capability>.md` → 归档 change；用户提出修改 → 回到 Build。确认前不得回写 specs、归档或把状态改为 `done`。
   - **Gate 2 后停住** — Gate 2 的确认只授权当前 change 的收口（回写 specs、归档、报告）；收口完停下，不自动开始下一份 change，不论它是否已过 Gate 1 或在排队。下一份要等用户明确说开始。
   - proposal 状态：`draft` → `spec-confirmed` → `awaiting-acceptance`（等用户确认）→ `done`（用户确认通过后）。

```
0 分诊 → 1 Proposal → 2 Spec → Gate 1 → 3 Build（先选按批次 / 全量；按批次每批停下等「继续」） → 4 Verify → Gate 2 → 回写 specs → 归档 → 停住（下一份等用户说开始）
```

## 结构校验

交 Gate 1 前、送 Gate 2 前，在项目根跑一遍只读校验（不写文件）：

```bash
node sdd/validate.mjs                # 检查 sdd/changes/ 下的全部 change
node sdd/validate.mjs <change-id>    # 只检查一个
```

它检查：状态与 `confirmed:` 是否一致、每条 `R#` 是否恰好一条验收、task 是否挂在存在的 `R#` 上并带「—— 验证：」、`awaiting-acceptance` 时 task 是否全勾且每条 `R#` 有验收记录、`澄清记录` 是否已填且没有未回答的问题。失败时退出码非 0，并逐条写「文件 → 原因」。**校验通过只是结构没问题，不等于 Gate 1 或 Gate 2 通过**；Gate 仍要用户确认。S 档不强制。

## 多需求、分阶段与并行

- **一个 change 可以有多条需求**：同一交付单元写同一份 spec，`R1…Rn`，一起过 Gate。拆不拆看意图与可独立验证：能否用一句话说清一个意图；是否很多「and also」；scope 是否像互不相关的功能清单；slice 能否独立验证 / 交付；有没有一半任务能单独上线；两个人是否无法同时做而不冲突。太大了先试更轻的办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆成多个 change；每个 slice 写清 in scope / deferred，按依赖排序。3–5 条需求、3–10 条任务、一周内能交付只是经验参考，不是硬上限。
- **分阶段 = 多个 change 接力**：每阶段交付一个端到端可用的增量；阶段结束 Δ 合入 `sdd/specs/`。下一阶段只写新的 Δ：新需求接着用下一个 `R#`，改旧 `[MODIFIED]`，删旧 `[REMOVED]`；`T#` 每个 change 从 T1 重来。
- **并行按边界**：默认一次推进一个 change；用户明确要求并行时，无依赖且「影响面」不重叠的 change 可以同时 Build，否则排队。排队只定顺序，不会自动开工：一份 change 收口后停下，等用户明确说开始再开下一份。每个 change 仍独立过 Gate 1 / Gate 2；proposal 的「依赖」「影响面」两行写清边界。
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

写完 `proposal.md` + `spec.md` + 澄清记录 → 跑 `node sdd/validate.mjs <change-id>` → 过 Gate 1 → 写 `tasks.md` → 给分批建议并让用户选按批次 / 全量 → 逐条做 → 自验、跑校验并把证据交给用户过 Gate 2。用户确认通过后回写并归档：在 change-id 前加归档日期。

```bash
mv sdd/changes/add-csv-export sdd/archive/2026-12-19-add-csv-export/
```

## 目录

```
sdd/
├─ README.md         ← 本页
├─ validate.mjs      ← 只读结构校验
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
- 每个动作都设卡 → 只有 Gate 1、Gate 2 两个 Gate；分批停顿只是批次之间的汇报，「全量执行」也不是 Gate。
- 规则写成 100 条 → `AGENTS.md` 只留 ≤1 页的硬规则。

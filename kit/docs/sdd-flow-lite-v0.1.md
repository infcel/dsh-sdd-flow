# SDD-Flow Lite v0.1 设计

> 面向中小团队与个人项目的轻量 Spec-Driven Development 流程
> 2026-12-18 · SDD-Flow 工作区

## 0. 摘要

**3 份文档、2 个关口、按边界并行变更。**

一份变更一个文件夹，只写 `proposal.md`（为什么/范围）、`spec.md`（要什么/怎样算完）、`tasks.md`（怎么干）；只有大改才加 `design.md`。人只在两个 Gate 停一下：**开工前确认 spec**、**交付前由用户确认验收**；Build 开始前让用户选「按批次执行」还是「全量执行」：按批次每批做完停下等用户说「继续」再做下一批，全量连续做完（仍逐条验证），两者都不新增 Gate。做完把改动回写进长期 `sdd/specs/`，change 归档。

不要求新工具：全程 Markdown，任何 AI 编程助手（DSH、Claude Code、Codex、Cursor、Trae 等）都能照做。

---

## 1. 横向对比

### 1.1 海外四条主线

| 工作流 | 主线 | 产物 | 核心机制 | 主要门槛 |
|---|---|---|---|---|
| GitHub Spec Kit（v1.5.1） | constitution → specify → clarify → plan → checklist → tasks → analyze → implement → converge | `specs/<feature>/`（spec、plan、tasks 等）、`.specify/` | clarify 澄清；analyze 只读一致性检查；converge 是 append-only 闭环（只写 tasks.md）；43 个集成与扩展生态 | 9 段命令全走一遍偏重，适合有工程纪律的团队 |
| AWS Kiro Specs | requirements → design → tasks（可 requirements-first 或 design-first） | `requirements.md`（EARS 句式）、`design.md`、`tasks.md` | 验收标准用 EARS；steering 给全局约束；任务按依赖分 wave 并行；quick spec / bugfix spec；属性测试 | 绑定 Kiro IDE；文档齐全、流程偏正式 |
| OpenSpec（v2.4.1） | explore → propose → apply → archive | `specs/`（当前事实）+ `changes/<change>/`（proposal、design、tasks、delta spec） | 以变更为中心的 Δ spec（ADDED / MODIFIED / REMOVED）；archive 时归档回长期 specs | 对存量项目最合适；前提是长期 specs 不腐烂 |
| Akka Specify | specify → clarify → plan → tasks → implement → build → inspect → deploy | `constitution.md`、spec、conformance 结果 | conformance（合规）；enforced 模式用 exit conditions 预先定义"完成"，不满足不能交付 | 重，绑定 Akka SDK / 部署链 |

**社区流派**：BMAD 走多角色（分析、产品、架构、故事）；Tessl 用 spec 内的 `[@test]` 链接绑测试；Agent OS 把 spec 写作交给 Plan Mode；Spec Kitty 按 worktree 分 lane 并行。它们适合更重的组织化场景，对个人项目偏重。

### 1.2 国内：厂商的 Spec 模式

- **华为云码道（CodeArts）** SDD：需求规格设计 → 实现方案创建 → 编码任务规划 → 任务执行，每个任务带验收标准，强调可追溯可审计。
- **阿里 通义灵码** Spec 驱动模式：生成 Spec（需求、设计、任务拆分、验收标准）→ 审核 → 执行与监控，中途可追加需求；Qoder 的 Quest-SDD 同路。
- **字节 Trae SOLO**：Spec 工作流生成 `spec.md` / `tasks.md` / `checklist.md` 三件套，放 `.trae/specs/`；另有 Plan 工作流。
- **腾讯 CodeBuddy**：规约编程 + Skills/Hooks，可直接用 SpecKit / OpenSpec 作为流程定义。
- **京东 JoyCode**：规约编程三阶段（需求 → 设计 → 实施），生成 `requirements.md` / `design.md` / `tasks.md`。
- **百度 Comate**：Spec Mode，「先规划，再执行」。
- **网易 CodeWave**：Spec 不只是文档，而是可执行的应用蓝图。
- **淘宝闪购**：Rules + Spec + Skills 三位一体，比 OpenSpec 更轻量。

国内做法的共同特征：**更靠前的人审 Spec、验收标准、上下文规则（Rules / CSR 上下文）、可审计**，多数绑定自家 IDE 或平台。

### 1.3 共性（跨中外）

1. **规格先行**：写代码前先明确「做什么、怎样算完」。
2. **同一条产物链**：意图 → spec（what）→ design（how，可选）→ tasks → code → verify；各家只是命名不同。
3. **验收标准前置**：EARS / Given-When-Then / checklist —— 把「完成」变成可判断的东西。
4. **项目级规则常驻**：constitution / steering / AGENTS.md / Rules / CSR。
5. **以变更为单位**：一个 change 一个范围，做完归档或回写长期 specs（OpenSpec 的 Δ + archive 最清晰）。
6. **写成可执行指令**：slash command、模板、prompt，让 agent 能照着跑。
7. **可追溯 + 收口**：任务对需求、验收有证据（checklist / converge / conformance）。
8. **有分档快路**：Kiro 的 quick / bugfix spec、OpenSpec 的 explore、Trae 的 Plan —— 小改动可以走短路。

### 1.4 中小 / 个人项目用不起全套

- 9 段命令 + 多份文档：正常功能耗不起，30 分钟的小改动更不值得。
- 独立 constitution：重复了建库自带的 `AGENTS.md` / 项目规则。
- 单独的 analyze、checklist 步骤：可以合进验收环节。
- enforced / 合规引擎、多 agent 角色、worktree 并行：团队规模还没到。
- 产品绑定：很多 Spec 模式只在自家 IDE 里可用。

**SDD-Flow 的取舍：取 OpenSpec 的变更模型（Δ + archive）、Kiro 的验收标准、Spec Kit 的澄清与闭环、国内产品的人审 Spec；砍掉其余所有流程。**

---

## 2. SDD-Flow Lite 设计

### 2.1 设计原则

1. **3 份文档就够** —— proposal、spec、tasks；design 只在 L 档加。
2. **2 个关口** —— 开工前确认 spec；交付前由用户确认验收。Build 开始前让用户选「按批次执行」还是「全量执行」：按批次每批做完汇报并停下，等用户说「继续」再做下一批；全量连续做完所有 `T#`（仍逐条验证）；两者都不新增 Gate。
3. **按边界并行** —— 默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队；收口后等用户说开始下一份。
4. **先定档** —— S 直接做；M 走标准；L 加设计。
5. **需求有编号，任务能对账** —— `R#` ↔ 验收 ↔ 任务。
6. **spec 是活文档** —— 做完把 Δ 回写；对不上就改 spec，不许悄悄漂移。
7. **规矩一页纸** —— 用现成 `AGENTS.md`，不另写宪法。
8. **不绑工具** —— 流程与模板是纯 Markdown，任何 agent 都能执行；随 kit 的 `sdd/validate.mjs` 只读结构校验只依赖 Node 内置模块。

### 2.2 分档

| 档 | 判据 | 做什么 | 文档 |
|---|---|---|---|
| **S · 快速** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改、跑现有测试、commit 说明白 | 无（commit 即记录） |
| **M · 标准** | 改变用户可见行为，或动 2+ 文件；1–3 天 | 走完整流程，design 可省 | proposal + spec + tasks |
| **L · 重点** | 改数据模型 / 公共 API / 架构 / 迁移 / 外部契约；≥2 人日或多人协作 | M + 设计 + 设计看一眼 | proposal + spec + design + tasks |

拿不准 → 按 M 走。M 做到一半发现跨了边界 → 升档、停一下、补 design 再继续。S 的条件必须**同时**满足，否则至少 M。

### 2.3 流程

> 默认执行方法：§2.10 的六条内建做法，不装 skill 也能用。可选加强：装了 Superpowers 时可再借它的 skill，见 [SDD-Flow × Superpowers 约定](sdd-superpowers.md)；不改本流程的 Gate、模板和硬规则。

```
0 分诊        1 Proposal          2 Spec                3 Build                      4 Verify & Close
一句话 →   →  proposal.md   →   spec.md（Δ 需求）  →   design（仅 L）+ tasks.md   →   验收证据 → 回写 specs → 归档 → 停住（下一份等用户说开始）
定 S/M/L     为什么 / 范围        需求 + 验收             逐条实现、勾掉、留证据         diff 对照 spec
                                   ═ Gate 1 确认 ═                                   ═ Gate 2 用户确认 ═
                                  （不通过就退回 Build 改 spec）
```

**0 · 分诊（30 秒）**：一句话说清「谁、遇到什么问题、想要什么」，按 2.2 定档。不是改动就别开 change（想法记 backlog / issue）。

**开始前先问清（M/L）**：收到 `/sdd-change <需求>` 或需求后的**第一回合**只复述对「谁、遇到什么问题、想要什么」的理解，并列出真正阻塞的问题（没有就写「无阻塞问题」），停下等用户回复。同一回合不写任何 `sdd/changes/` 文件、不列 change-id 候选。用户回复后才给 2–3 个 change-id 候选，选定后写 proposal / spec，停在 Gate 1。问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问。S 档照旧直接改。

**1 · Proposal（≤10 分钟）**：`proposal.md` —— 头部写 `创建：YYYY-MM-DD`，正文写为什么做、做什么 / 不做什么、成功标准。不写实现。UI 相关 change 有设计图时，`proposal.md` 与 `spec.md` 头部都写可访问的 `- 设计图：<链接>`（画布页面 / 原型 / 设计稿）；没有设计图就不写。

**2 · Spec（≤30–60 分钟）**：
- 到 `sdd/specs/` 找对应能力，在 `spec.md` 写本次的**需求变更**：`[ADDED]` / `[MODIFIED]` / `[REMOVED]`；
- 每条需求有编号 `R1…`，**一条需求一个验收项**：每条需求只有一条能判真假的验收（Given/When/Then 或 EARS 句式）；**一条 `R#` 只写一个用户可见结果**，多个结果就拆成多条 `R#`，不拆验收项；同一结果的不同场景、边界、测试写进验证方式 / 证据，不另立验收项；
- 有歧义：只问真正阻塞的问题，不设数量上限；其余有合理默认的写成「假设」，没有合理默认或会影响验收的要问清，不空转；
- 在 `spec.md` 写 `## 澄清记录`：每个阻塞问题一行 `- 问：<问题> → 答：<用户回答>`，没有阻塞问题写 `- 无阻塞问题`；还有未回答的问题不得写 `confirmed:`；
- 需求不是实现文档；技术约束另列。

**Gate 1 · Spec Ready（1–5 分钟）**：读 `spec.md` 的三件事 —— ① 要做什么？② 怎样算做成？③ 不做什么？通过就在 spec 头写 `confirmed: <date>`。交 Gate 1 前在项目根跑 `node sdd/validate.mjs <change-id>`（见下「结构校验」）；通过只是结构没问题，不是 Gate 1 批准。个人项目自己读一遍；小团队 L 档找另一个人过一眼。通过后先让用户选「按批次执行」还是「全量执行」，再按所选做到 Gate 2：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始。

**3 · Build**：
- 仅 L 档写 `design.md`（≤1–2 页：方案取舍、接口 / 数据、兼容 / 回滚、验证策略）；
- 写 `tasks.md`：写成可逐条对账的小步，每条 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`（复杂度低 / 中 / 高，预计执行时间以分钟计）+ 一条验证方式（命令或人工检查）；按 `## 批次 N · 复杂度 <低 / 中 / 高> · 预计 <N> 分钟` 分组，按依赖排序；写完在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），再让用户选「按批次执行」还是「全量执行」（有带选项的提问工具就用它，没有就用正文问），等用户选择后再开始：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批（分批停顿不是 Gate）；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据），最后照旧送 Gate 2；没选不开始；
- 逐条做，做完勾掉并留证据；发现 spec 有问题 → 改 spec + 记一行偏差，再继续。不要默默改范围；
- 默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队。排队只定顺序，不会自动开工。拆不拆看 §2.9：先试更轻办法，仍太大才拆。

**4 · Verify & Close**：
- 每条验收有证据（测试命令与输出、手工走查、截图均可）；
- 跑相关测试 / 构建；
- 看 diff：只做 spec 里的事，多出来的先写回 spec；
- 自验完把逐条证据交给用户：交付会话消息最前面给**验收项表**（见下），proposal 状态改为 `awaiting-acceptance`，等待用户明确确认；
- **Gate 2 · Done（用户确认）**：用户明确回复「验收通过」或等价文字 → 把 Δ 合入 `sdd/specs/<capability>.md`，把 change 目录移到 `sdd/archive/YYYY-MM-DD-<change-id>/`，再把 proposal 状态改为 `done`；用户提出修改 → 回到 Build，状态回到 `spec-confirmed`。Agent 不得自行判通过；沉默、无关回复或自己的测试通过都不算用户确认；用户确认前不得回写 specs、归档或把状态改为 `done`。Gate 2 的确认只授权当前 change 的收口（回写、归档、报告）；收口完停住，不自动开始下一份 change，即使它已经过 Gate 1 或在排队。下一份要等用户明确说开始。

**交 Gate 2 的验收项表**（放在交付会话消息的最前面，改动摘要之前）：

```md
## 验收项（2 通过 · 1 待你手查）

| 结果 | 编号 | 怎样算通过 | 证据 / 你要做的 |
| --- | --- | --- | --- |
| ✅ 通过 | R1 | <验收句，能判断真假> | <怎么验的 → 看到了什么>；见 tasks.md |
| ⚠️ 待你手查 | R2 | <验收句> | <照做就能验的一步动作> |
```

- 验收项就是需求 `R#`：一行一个 `R#`，编号直接用 `R#`（`R1`、`R2`…），不拆 `R1-1`；和 `spec.md` 的 `R#` 一一对应。
- 「怎样算通过」写用户看得懂的结果句（能判断真假），不写「见 spec」，不写任务或实现步骤。
- 「证据 / 你要做的」只写一行：`✅ 通过` 的写「怎么验的 → 看到了什么」（命令与关键结果、文件:行、截图），细节指向 `tasks.md` 验收记录；`⚠️ 待你手查` 的写成一步能照做的动作（如「用空列表账号点『导出』，应看到这句提示」），不写「请人工确认」。
- 结果只有三种：`✅ 通过`（Agent 已验、有证据）、`⚠️ 待你手查`（需要用户手工确认或无法自动证）、`❌ 不通过`。拿不到证据不能写通过；有 `❌ 不通过` 先修，不送 Gate 2；`⚠️ 待你手查` 照实标出，不冒充通过。标题带统计：`## 验收项（N 通过 · M 待你手查）`。
- 表后写改动 / 没做的简短摘要，最后一行 `` `awaiting-acceptance` · 等你确认 ``；不得自判通过，用户确认后按现有规则收口。

proposal 状态约定：`draft`（Gate 1 前）→ `spec-confirmed`（Gate 1 后实施 / 自验中）→ `awaiting-acceptance`（证据齐备，等用户 Gate 2）→ `done`（用户确认通过后）。

**何时可以跳过流程**：S 档；探索 spike 限时 ≤2 小时，有结论再写 spec 正式做。

**结构校验（只读，不写文件）**：在项目根运行 `node sdd/validate.mjs` 检查 `sdd/changes/` 下全部 change，或 `node sdd/validate.mjs <change-id>` 只检查一个。它查状态与 `confirmed:` 是否一致、每条 `R#` 是否恰好一条验收、task 是否挂在存在的 `R#` 上并带「—— 验证：」、`awaiting-acceptance` 时 task 是否全勾且每个 `R#` 有验收记录、澄清记录是否已填且没有未回答的问题。失败退出码非 0，逐条给「文件 → 原因」；全对退出 0 并打印通过。**校验通过不等于 Gate 1 / Gate 2**，Gate 仍要用户确认；S 档不强制。

### 2.4 目录结构

```
<repo>/
├─ AGENTS.md                          # 现有项目规则，复用，≤ 1 页
└─ sdd/
   ├─ README.md                       # 一页流程图 + 模板入口
   ├─ validate.mjs                    # 只读结构校验（Node 内置模块）
   ├─ templates/                      # proposal / spec / tasks / design
   ├─ roadmap.md                      # 可选：跨阶段索引（≤ 1 页）
   ├─ specs/<capability>.md           # 当前事实（长期）
   ├─ changes/<change-id>/            # 正在做
   │   ├─ proposal.md
   │   ├─ spec.md
   │   ├─ design.md                   # 可选，仅 L 档
   │   └─ tasks.md
   └─ archive/<YYYY-MM-DD>-<change-id>/    # 做完的 change
```

`<change-id>` 用动词开头的小写 kebab-case（如 `add-csv-export`），不带日期。创建日期记在 `proposal.md` 的 `- 创建：YYYY-MM-DD`；需要按日期排序时读这个字段（缺字段排在有日期的之后，同日按 change-id 排）。归档日期加在 change-id 前：`sdd/archive/YYYY-MM-DD-<change-id>/`。**`specs/<capability>.md` 只放需求与验收，不写实现。**

`specs/` 里的条目长这样（编号在 capability 内唯一，不重复使用）：

```
## R1 导出当前筛选结果
当用户点击「导出 CSV」时，系统应把当前筛选结果下载为 CSV（含表头）。
- Given 筛选结果有 3 条, When 点击导出, Then CSV 含表头 + 3 行数据。
- Given 筛选结果为空, When 点击导出, Then CSV 只有表头，不报错。
```

### 2.5 四个模板

可直接复制的文件在 [`sdd/templates/`](../sdd/templates/)；下面是同一份内容。

**`proposal.md`**

```md
# <标题>

- 创建：<YYYY-MM-DD>
- 分档：M（S / M / L）
- 状态：draft | spec-confirmed | awaiting-acceptance | done
- 阶段：<可选，如 v0.2 / 阶段 1>
- 依赖：<可选，前置 change-id；没有就写「无」>
- 影响面：<可选；并行 change 必填，写会碰到的文件或目录>
- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>

## 为什么
……

## 范围
**做：** ……
**不做：** ……

## 成功标准
- ……
```

**`spec.md`（本次的 Δ）**

```md
# <标题> · Spec Δ
- confirmed: 2026-12-18
- 对应 capability：sdd/specs/<capability>.md
- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>

## 澄清记录

- 问：<阻塞问题> → 答：<用户回答>
（没有阻塞问题就改成 `- 无阻塞问题`）

## 需求

### R1 [ADDED] <一句话需求>
- Given …… When …… Then ……

### R2 [MODIFIED] <原 R#，调整 ……>
……
### R3 [REMOVED] <删除原 R#>

## 约束 / 非功能
## 假设（未确认，按此实现）
- ……
```

**`tasks.md`**

```md
# <标题> · Tasks

## 批次 1 · 复杂度 低 · 预计 20 分钟

- [ ] **T1** [R1] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：<命令或检查>
- [ ] **T2** [R1,R2] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：……

## 批次 2 · 复杂度 中 · 预计 35 分钟

- [ ] **T3** [R2] <任务> —— 复杂度：中 · 预计：35 分钟 —— 验证：……

> 分批：同一批复杂度相近、合计预计约 15–30 分钟（最多 60 分钟）；单条预计超过 30 分钟就先拆小。写完 `tasks.md` 在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），然后让用户选「按批次执行」还是「全量执行」：按批次时每批做完停下等「继续」；全量时连续做完所有 `T#`（仍逐条验证），最后照旧送 Gate 2；没选不开始；只分一批时做完直接送 Gate 2。
> Gate 2 用户确认通过后再把 Δ 回写 specs 并归档（这是收口动作，不是 T#）；交 Gate 2 前不要把未做的收口预先列成 task。

## 验收记录

- Gate 1 · Spec Ready：<日期 / 谁确认>
- Gate 2 · Done：<待用户验收 / 用户确认的日期与回复>
- **R1**：<证据（命令或检查结果）>
- **R2**：<证据>

## 偏差记录

- ……
```

**`design.md`（仅 L 档）**

```md
# <标题> · Design

## 方案取舍
- 选 A，因为 ……；否掉 B：……

## 影响面
- 接口 / 数据：……
- 兼容 / 迁移 / 回滚：……

## 验证策略
- ……
```

### 2.6 个人 vs 小团队

- **个人**：两个关口都由用户本人确认（Agent 不得自判）；`proposal.md` 可以并进 spec 顶部（solo 模式不单独建），design 仅 L 档写。
- **小团队（2–10 人）**：同一套文件。M 档找一个人异步看下 Gate 1，L 档必须有人看一眼 design；PR 描述写 `change: <change-id>` + 验收结果，reviewer 只读 spec 与 diff；每人同时手上 ≤1 个 change。
- **别做**：多角色 / 多代理、强制工作流工具、把 spec 写成 PRD 或实现方案。

### 2.7 反模式

- 把 spec 写成 PRD / 设计文档 → 只写行为与验收，设计进 `design.md`。
- 写了 spec 不回写 → 长期 specs 腐烂；同一次 change 里把 Δ 合回去。
- 每个命令都设卡 → 只剩 Gate 1、Gate 2，中间交给 agent；分批停顿和「全量执行」都不是 Gate。
- 规则写成 100 条 → `AGENTS.md` 只留「agent 不知道、又会犯错」的一页。
- 大 change 当小 → 按 2.2 定档；先试更轻办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆，判据见 §2.9。
- 让 AI 生成 spec 但人不读 → Gate 1 必须真的读那三件事。

### 2.8 怎么知道它有用

- spec 阶段耗时 ≤ 整个 change 的 10–15%；
- 交付之后的需求返工少了；
- 每个已交付变更都能对着一条验收找到证据；
- 3 次迭代后看：长期 specs 有没有被回写？有没有超时未见效的 change？

### 2.9 多需求、分阶段与并行

**一个 change 可以装多条需求。** 同一个交付单元里的多条需求写在同一份 `spec.md` 里：`R1…Rn`，每条各有验收，`tasks.md` 用 `[R1,R2]` 对账，一起过 Gate 2。拆不拆不看需求条数，看意图与可独立验证：能否用一句话说清一个意图；描述里是否出现很多「and also」；scope 是否像互不相关的功能清单；slice 能否独立验证 / 交付；有没有一半任务能单独上线；两个人是否无法同时做而不冲突。太大了先试更轻的办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆成多个 change；每个 slice 写清 in scope / deferred，按依赖排序。满足并行边界可同时做，否则排好先后。经验上 3–5 条相关需求、3–10 条任务、一周内能交付多半合适，只是经验参考，不是硬上限。没开工的想法留在 backlog / issue，不提前写 spec。

**分阶段 = 多个 change 接力。** 一个阶段就是一个 change，每阶段交付一个端到端可用的增量（不做「先把数据库全建好」这种横向阶段）。

- 阶段结束把 Δ 合入 `sdd/specs/<capability>.md`，它始终是「现在的事实」。
- 下一阶段只写新的 Δ：新需求用下一个 `R#`，改旧写 `R5 [MODIFIED]`，删旧写 `[REMOVED]`。`R#` 在 capability 内持续、不复用；`T#` 每个 change 从 T1 重新开始。
- 下一阶段的 spec 不提前写，等上一阶段 Gate 2 收口后、用户明确说开始，才写并动手 —— 避免越写越像 PRD。
- Gate 2 的确认只授权上一阶段的收口（回写、归档、报告）；收口完停住，不自动开始下一阶段。下一阶段等用户明确说开始再动手，即使 spec 已过 Gate 1 或已在排队。

**并行按边界。** 默认一次推进一个 change。用户明确要求并行时，若 change 之间无依赖，且 proposal 的「影响面」没有相同的文件或目录，就可以同时 Build；有依赖或重叠就排队。排队只表示先后，不会自动开工：一个 change 收口后停下，等用户明确说开始再开下一份。并行 change 各自独立过 Gate 1 / Gate 2，独立验收和归档。

**跨阶段索引（可选）。** 需要看全局时，在本目录加一份 ≤1 页的 `sdd/roadmap.md`，它只是索引，不是规格：

| 阶段 | 交付（用户能看到什么） | change-id | 状态 |
|---|---|---|---|
| 1 | 文章可以打一个标签 | add-tag-schema | 已归档 |
| 2 | 按标签筛选文章 | add-tag-filter | 进行中 |

跨 change 依赖写在 `proposal.md` 的「依赖」一行（前置 change-id，没有写「无」）；参与并行的 change 还要写「影响面」一行（会触碰的文件或目录）；阶段名写在「阶段」一行。

### 2.10 内建执行方法（不依赖 Superpowers）

下面六条是 SDD-Flow 的默认做法，写在流程里，不安装任何 skill 也能照做。装了 Superpowers 可再借它的 skill 加强（见 [SDD-Flow × Superpowers 约定](sdd-superpowers.md)）；两者冲突时以本流程和 `AGENTS.md` 硬规则为准。它们不新增 Gate：Gate 1 只确认 spec，Gate 2 仍等用户确认。

1. **先问清意图**（Proposal / Spec）— 用一句话说清「谁、遇到什么问题、想要什么」；会改变验收的歧义要问清（沿用现行提问与假设规则）；问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问；不把猜测当事实。
2. **有多个合理做法先列选项**（Proposal / Spec）— 列出 2–3 个做法、各自代价和推荐及原因；L 档的取舍写进 `design.md`，M 档放 `proposal.md` 或 `spec.md`。不要闷头选一个。
3. **先定验证再实现**（Build）— 每条 task 先写验证方式。能自动化验证的，先写检查并看到预期失败，再实现到通过；不能自动化的（文档、视觉、手工行为）先写清人工检查或对照物。不要为了通过而改验收标准。
4. **小步做、逐条对账**（Build）— 一次只做一个 `T#`，做完立刻验证并把证据写进 `tasks.md`，再勾掉；task 太大就拆成小步。每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），按两者分批；写完 `tasks.md` 在对话里给一条分批建议；执行前让用户选「按批次执行」还是「全量执行」——按批次：每批做完汇报并停下，等用户说「继续」再做下一批；全量：不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始。分批停顿与「全量执行」都不是 Gate。不顺手扩大范围；spec 必须变就按「不偷偷改范围」改 spec，并在偏差记录写一行。
5. **先复现再修**（遇到 bug）— 先写能重复失败的最小复现或检查（命令或步骤），确认失败后再找根因；不凭猜改。修后重跑原复现与相关检查；几轮没解决就停下回看假设。
6. **验证后才说完成、交付前自审**（Verify）— 送 Gate 2 前跑验证，把命令 / 输出 / 文件行 / 截图证据写进「验收记录」，不能凭记忆说通过。自审 diff 对照每条 `R#` 和 spec，看漏做、多做、回归。自审通过仍不是 Gate 2，等用户确认。

---

## 3. 落地路线（SDD-Flow 仓库）

- **v0.1**：在本仓库建 `sdd/` 目录 + 4 个模板 + 一页 README；可以拿「写这份 SDD-Flow README」自己当第一个 change 试跑。
- **v0.2**：做成 agent 可调用的 5 条指令（propose / spec / build / verify / archive），仍然纯 Markdown；配 `sdd new <slug>` / `sdd archive <slug>` 脚本。
- **v0.3**：加 `sdd lint`（每个 R 有验收、每个 task 引用 R#、无空档）+ 轻量状态显示；先跑 2–3 个真实变更再决定要不要。

---

## 4. 来源

- GitHub Spec Kit：<https://github.com/github/spec-kit> · <https://github.com/github/spec-kit/releases/tag/v1.5.1>
- AWS Kiro Specs：<https://kiro.dev/docs/specs/>
- OpenSpec：<https://github.com/Fission-AI/OpenSpec> · <https://openspec.dev/> · <https://www.thoughtworks.com/radar/techniques/spec-driven-development>
- Akka Specify：<https://doc.akka.io/sdk/spec-driven-development.html> · <https://doc.akka.io/sdk/concepts/spec-driven-development.html>
- 华为云码道 SDD：<https://www.huaweicloud.com/lab/paas/codearts-spec.html>
- 通义灵码 Spec 驱动模式：<https://www.alibabacloud.com/help/zh/lingma/lingma-quest-spec>
- Trae Spec & Plan：<https://docs.trae.ai/solo/spec-and-plan-as-different-workflows>
- CodeBuddy 规约编程：<https://www.codebuddy.cn/blog/6> · <https://www.workbuddy.cn/blog/9>
- JoyCode 2.0：<https://mp.weixin.qq.com/s/O5JHKWJuxQlTPMvU8hwqdQ>
- 百度 Comate Spec Mode：<https://cloud.baidu.com/article/6272437>
- 网易 CodeWave Spec 驱动：<https://codewave.163.com/info/netease-spec-driven-development-methodology.html>
- 淘宝闪购 Rules + Spec + Skills：<https://www.infoq.cn/article/4wNXLbIeHGEWrGNUwOjc>

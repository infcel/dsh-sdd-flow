window.__ModuleLoader__.load({
  id: 'dsh-sdd-flow',
  factory(require) {
    'use strict';
    const React = require('react');
    const h = React.createElement;
    const NS = 'dsh-sdd-flow';
    const PAGE_LINES = 5000;
    // sdd-flow-kit:begin
    const KIT = {"version":"0.4.0","readme":"# SDD-Flow Lite · 一页流程\n\n> **3 份文档、2 个关口、按边界并行变更。**\n> 完整设计见 [docs/sdd-flow-lite-v0.1.md](../docs/sdd-flow-lite-v0.1.md)。\n> 默认做法是内建的，不装 skill 也能用（下面六条）。可选加强：装了 Superpowers 时可再借它的 skill，见 [SDD-Flow × Superpowers 约定](../docs/sdd-superpowers.md)（不改本页规则）。\n\n## 默认做法（六条）\n\n1. **问清意图** — 用一句话说清谁、遇到什么问题、想要什么；会改验收的歧义要问清。收到 `/sdd-change` 或需求后的**第一回合**只复述对「谁、什么问题、想要什么」的理解，并列出真正阻塞的问题（没有就写「无阻塞问题」），停下等用户回复；同一回合不写任何 `sdd/changes/` 文件，也不列 change-id 候选。用户回复后才给 2–3 个 change-id 候选，选定后写 proposal / spec，停在 Gate 1。问阻塞问题时，当前环境有带选项的提问工具（如 DSH 的决策框）就用它；没有就用正文问。\n2. **先列选项** — 多个合理做法时，列 2–3 个、代价、推荐与原因。\n3. **先定验证** — 每条 task 先写验证；能自动测的先看到预期失败再实现。\n4. **小步对账** — 一次做一个 `T#`，做完验证留证据再勾；每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），按两者分批；执行前让用户选「按批次执行」还是「全量执行」：按批次每批做完汇报并停下，等用户说「继续」再做下一批；全量连续做完所有 `T#`（仍逐条验证）。\n5. **先复现再修** — 修 bug 先复现、找根因，修后重跑。\n6. **验证后断言、交付前自审** — 送 Gate 2 前跑验证、记证据、对照 spec 看 diff。\n\n怎么做的细节见[设计文档 §2.10 · 内建执行方法](../docs/sdd-flow-lite-v0.1.md)。\n\n## 30 秒定档\n\n| 档 | 判据 | 产物 |\n|---|---|---|\n| **S · 快速** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改，commit 说明白 |\n| **M · 标准**（默认） | 改用户可见行为，或动 2+ 文件；1–3 天 | [proposal](templates/proposal.md) + [spec](templates/spec.md) + [tasks](templates/tasks.md) |\n| **L · 重点** | 数据模型 / 公共 API / 架构 / 迁移 / 外部契约；≥2 人日或多人 | M + [design](templates/design.md) |\n\n拿不准 → 按 M。S 的条件必须同时满足。做一半发现跨了边界 → 升档。\n\n## 流程\n\n1. **Proposal** — `proposal.md`：为什么 / 范围（做 / 不做）/ 成功标准。≤10 分钟，不写实现。\n2. **Spec** — 写本次的 Δ：需求 `R1…`，一条需求一个验收项——每条需求只有一条能判真假的验收（Given-When-Then 或 EARS）；一条 `R#` 只写一个用户可见结果，多个结果就拆成多条 `R#`，不拆验收项；同一结果的不同场景、边界、测试写进验证方式 / 证据。只问真正阻塞的问题，不设数量上限；其余有合理默认的写成「假设」，没有合理默认或会影响验收的要问清。\n   - **澄清记录（必填）** — `spec.md` 里有 `## 澄清记录`：每个阻塞问题写成一行 `- 问：<问题> → 答：<用户回答>`；没有阻塞问题写 `- 无阻塞问题`。还有未回答的问题时不得写 `confirmed:`。\n   - **Gate 1 · Spec Ready** — 1–5 分钟。读 spec 的三件事：**要做什么？怎样算完？不做什么？** 通过后在 spec 头写 `confirmed: <date>`。交 Gate 1 前在项目根跑 `node sdd/validate.mjs <change-id>`（见下「结构校验」）；校验通过不等于 Gate 1 通过。\n3. **Build** — 仅 L 档写 `design.md`；`tasks.md` 写成可逐条对账的小步：每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），格式 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`，按 `## 批次 N · 复杂度 <低 / 中 / 高> · 预计 <N> 分钟` 分组；写完 `tasks.md` 在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），再让用户选「按批次执行」还是「全量执行」（有带选项的提问工具就用它，没有就用正文问），等用户选择后再开始：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批（分批停顿不是 Gate）；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据），最后照旧送 Gate 2；没选不开始；逐条验证、勾掉、留证据。\n4. **Verify & Close** — 每条验收有证据；跑测试 / 构建；看 diff 只含 spec 里的事；交付消息最前面给**验收项表**（一行一个需求 `R#`：结果 · 编号 · 怎样算通过 · 证据 / 你要做的，标题带统计，格式见[设计文档 §2.3](../docs/sdd-flow-lite-v0.1.md)）；把逐条证据交给用户，等用户明确确认（Agent 不得自行判通过）。\n   - **Gate 2 · Done（用户确认）** — 用户确认通过 → 把 Δ 合入 `sdd/specs/<capability>.md` → 归档 change；用户提出修改 → 回到 Build。确认前不得回写 specs、归档或把状态改为 `done`。\n   - **Gate 2 后停住** — Gate 2 的确认只授权当前 change 的收口（回写 specs、归档、报告）；收口完停下，不自动开始下一份 change，不论它是否已过 Gate 1 或在排队。下一份要等用户明确说开始。\n   - proposal 状态：`draft` → `spec-confirmed` → `awaiting-acceptance`（等用户确认）→ `done`（用户确认通过后）。\n\n```\n0 分诊 → 1 Proposal → 2 Spec → Gate 1 → 3 Build（先选按批次 / 全量；按批次每批停下等「继续」） → 4 Verify → Gate 2 → 回写 specs → 归档 → 停住（下一份等用户说开始）\n```\n\n## 结构校验\n\n交 Gate 1 前、送 Gate 2 前，在项目根跑一遍只读校验（不写文件）：\n\n```bash\nnode sdd/validate.mjs                # 检查 sdd/changes/ 下的全部 change\nnode sdd/validate.mjs <change-id>    # 只检查一个\n```\n\n它检查：状态与 `confirmed:` 是否一致、每条 `R#` 是否恰好一条验收、task 是否挂在存在的 `R#` 上并带「—— 验证：」、`awaiting-acceptance` 时 task 是否全勾且每条 `R#` 有验收记录、`澄清记录` 是否已填且没有未回答的问题。失败时退出码非 0，并逐条写「文件 → 原因」。**校验通过只是结构没问题，不等于 Gate 1 或 Gate 2 通过**；Gate 仍要用户确认。S 档不强制。\n\n## 多需求、分阶段与并行\n\n- **一个 change 可以有多条需求**：同一交付单元写同一份 spec，`R1…Rn`，一起过 Gate。拆不拆看意图与可独立验证：能否用一句话说清一个意图；是否很多「and also」；scope 是否像互不相关的功能清单；slice 能否独立验证 / 交付；有没有一半任务能单独上线；两个人是否无法同时做而不冲突。太大了先试更轻的办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆成多个 change；每个 slice 写清 in scope / deferred，按依赖排序。3–5 条需求、3–10 条任务、一周内能交付只是经验参考，不是硬上限。\n- **分阶段 = 多个 change 接力**：每阶段交付一个端到端可用的增量；阶段结束 Δ 合入 `sdd/specs/`。下一阶段只写新的 Δ：新需求接着用下一个 `R#`，改旧 `[MODIFIED]`，删旧 `[REMOVED]`；`T#` 每个 change 从 T1 重来。\n- **并行按边界**：默认一次推进一个 change；用户明确要求并行时，无依赖且「影响面」不重叠的 change 可以同时 Build，否则排队。排队只定顺序，不会自动开工：一份 change 收口后停下，等用户明确说开始再开下一份。每个 change 仍独立过 Gate 1 / Gate 2；proposal 的「依赖」「影响面」两行写清边界。\n- **可选索引**：多阶段看全局用 [sdd/roadmap.md](roadmap.md)（≤1 页，只是索引）；跨 change 依赖写在 proposal 的「依赖」一行，参与并行时再写「影响面」一行。\n- 详细判据和例子见[设计文档 §2.9](../docs/sdd-flow-lite-v0.1.md)。\n\n## 开一个新 change\n\nchange-id：动词开头的小写 kebab-case，不带日期（如 `add-csv-export`）。创建日期写在 `proposal.md` 的 `- 创建：YYYY-MM-DD`；需要按日期看活动 change 时读这个字段，不用文件系统时间，缺它就排在有日期的之后（同日按 change-id 排）。\n\nUI 相关 change 有设计图时，`proposal.md` 与 `spec.md` 头部都写 `- 设计图：<链接>`。链接要能打开对应画布页面 / 原型 / 设计图，可用 Markdown 链接或仓库相对路径；没有设计图就不写。\n\n```bash\nmkdir -p sdd/changes/add-csv-export\ncp sdd/templates/proposal.md sdd/templates/spec.md sdd/templates/tasks.md sdd/changes/add-csv-export/\n# 仅 L 档再 cp design.md\n```\n\n写完 `proposal.md` + `spec.md` + 澄清记录 → 跑 `node sdd/validate.mjs <change-id>` → 过 Gate 1 → 写 `tasks.md` → 给分批建议并让用户选按批次 / 全量 → 逐条做 → 自验、跑校验并把证据交给用户过 Gate 2。用户确认通过后回写并归档：在 change-id 前加归档日期。\n\n```bash\nmv sdd/changes/add-csv-export sdd/archive/2026-12-19-add-csv-export/\n```\n\n## 目录\n\n```\nsdd/\n├─ README.md         ← 本页\n├─ validate.mjs      ← 只读结构校验\n├─ templates/        ← 4 个模板\n├─ roadmap.md        ← 可选：跨阶段索引（≤1 页）\n├─ specs/            ← 当前事实（长期）：只放需求与验收\n├─ changes/          ← 正在做：<change-id>/\n└─ archive/          ← 已交付：<YYYY-MM-DD>-<change-id>/\n```\n\n- 完整样例：[archive/2026-12-19-repo-readme/](archive/2026-12-19-repo-readme/)\n- 长期 spec 示例：[specs/onboarding.md](specs/onboarding.md)\n- 多需求、分阶段与并行 spec：[specs/planning.md](specs/planning.md)\n\n## 别做\n\n- 把 spec 写成 PRD / 实现文档 → 设计放 `design.md`。\n- 写完 spec 不回写 → 长期 specs 会腐烂。\n- 每个动作都设卡 → 只有 Gate 1、Gate 2 两个 Gate；分批停顿只是批次之间的汇报，「全量执行」也不是 Gate。\n- 规则写成 100 条 → `AGENTS.md` 只留 ≤1 页的硬规则。\n","design":"# SDD-Flow Lite v0.1 设计\n\n> 面向中小团队与个人项目的轻量 Spec-Driven Development 流程\n> 2026-12-18 · SDD-Flow 工作区\n\n## 0. 摘要\n\n**3 份文档、2 个关口、按边界并行变更。**\n\n一份变更一个文件夹，只写 `proposal.md`（为什么/范围）、`spec.md`（要什么/怎样算完）、`tasks.md`（怎么干）；只有大改才加 `design.md`。人只在两个 Gate 停一下：**开工前确认 spec**、**交付前由用户确认验收**；Build 开始前让用户选「按批次执行」还是「全量执行」：按批次每批做完停下等用户说「继续」再做下一批，全量连续做完（仍逐条验证），两者都不新增 Gate。做完把改动回写进长期 `sdd/specs/`，change 归档。\n\n不要求新工具：全程 Markdown，任何 AI 编程助手（DSH、Claude Code、Codex、Cursor、Trae 等）都能照做。\n\n---\n\n## 1. 横向对比\n\n### 1.1 海外四条主线\n\n| 工作流 | 主线 | 产物 | 核心机制 | 主要门槛 |\n|---|---|---|---|---|\n| GitHub Spec Kit（v1.5.1） | constitution → specify → clarify → plan → checklist → tasks → analyze → implement → converge | `specs/<feature>/`（spec、plan、tasks 等）、`.specify/` | clarify 澄清；analyze 只读一致性检查；converge 是 append-only 闭环（只写 tasks.md）；43 个集成与扩展生态 | 9 段命令全走一遍偏重，适合有工程纪律的团队 |\n| AWS Kiro Specs | requirements → design → tasks（可 requirements-first 或 design-first） | `requirements.md`（EARS 句式）、`design.md`、`tasks.md` | 验收标准用 EARS；steering 给全局约束；任务按依赖分 wave 并行；quick spec / bugfix spec；属性测试 | 绑定 Kiro IDE；文档齐全、流程偏正式 |\n| OpenSpec（v2.4.1） | explore → propose → apply → archive | `specs/`（当前事实）+ `changes/<change>/`（proposal、design、tasks、delta spec） | 以变更为中心的 Δ spec（ADDED / MODIFIED / REMOVED）；archive 时归档回长期 specs | 对存量项目最合适；前提是长期 specs 不腐烂 |\n| Akka Specify | specify → clarify → plan → tasks → implement → build → inspect → deploy | `constitution.md`、spec、conformance 结果 | conformance（合规）；enforced 模式用 exit conditions 预先定义\"完成\"，不满足不能交付 | 重，绑定 Akka SDK / 部署链 |\n\n**社区流派**：BMAD 走多角色（分析、产品、架构、故事）；Tessl 用 spec 内的 `[@test]` 链接绑测试；Agent OS 把 spec 写作交给 Plan Mode；Spec Kitty 按 worktree 分 lane 并行。它们适合更重的组织化场景，对个人项目偏重。\n\n### 1.2 国内：厂商的 Spec 模式\n\n- **华为云码道（CodeArts）** SDD：需求规格设计 → 实现方案创建 → 编码任务规划 → 任务执行，每个任务带验收标准，强调可追溯可审计。\n- **阿里 通义灵码** Spec 驱动模式：生成 Spec（需求、设计、任务拆分、验收标准）→ 审核 → 执行与监控，中途可追加需求；Qoder 的 Quest-SDD 同路。\n- **字节 Trae SOLO**：Spec 工作流生成 `spec.md` / `tasks.md` / `checklist.md` 三件套，放 `.trae/specs/`；另有 Plan 工作流。\n- **腾讯 CodeBuddy**：规约编程 + Skills/Hooks，可直接用 SpecKit / OpenSpec 作为流程定义。\n- **京东 JoyCode**：规约编程三阶段（需求 → 设计 → 实施），生成 `requirements.md` / `design.md` / `tasks.md`。\n- **百度 Comate**：Spec Mode，「先规划，再执行」。\n- **网易 CodeWave**：Spec 不只是文档，而是可执行的应用蓝图。\n- **淘宝闪购**：Rules + Spec + Skills 三位一体，比 OpenSpec 更轻量。\n\n国内做法的共同特征：**更靠前的人审 Spec、验收标准、上下文规则（Rules / CSR 上下文）、可审计**，多数绑定自家 IDE 或平台。\n\n### 1.3 共性（跨中外）\n\n1. **规格先行**：写代码前先明确「做什么、怎样算完」。\n2. **同一条产物链**：意图 → spec（what）→ design（how，可选）→ tasks → code → verify；各家只是命名不同。\n3. **验收标准前置**：EARS / Given-When-Then / checklist —— 把「完成」变成可判断的东西。\n4. **项目级规则常驻**：constitution / steering / AGENTS.md / Rules / CSR。\n5. **以变更为单位**：一个 change 一个范围，做完归档或回写长期 specs（OpenSpec 的 Δ + archive 最清晰）。\n6. **写成可执行指令**：slash command、模板、prompt，让 agent 能照着跑。\n7. **可追溯 + 收口**：任务对需求、验收有证据（checklist / converge / conformance）。\n8. **有分档快路**：Kiro 的 quick / bugfix spec、OpenSpec 的 explore、Trae 的 Plan —— 小改动可以走短路。\n\n### 1.4 中小 / 个人项目用不起全套\n\n- 9 段命令 + 多份文档：正常功能耗不起，30 分钟的小改动更不值得。\n- 独立 constitution：重复了建库自带的 `AGENTS.md` / 项目规则。\n- 单独的 analyze、checklist 步骤：可以合进验收环节。\n- enforced / 合规引擎、多 agent 角色、worktree 并行：团队规模还没到。\n- 产品绑定：很多 Spec 模式只在自家 IDE 里可用。\n\n**SDD-Flow 的取舍：取 OpenSpec 的变更模型（Δ + archive）、Kiro 的验收标准、Spec Kit 的澄清与闭环、国内产品的人审 Spec；砍掉其余所有流程。**\n\n---\n\n## 2. SDD-Flow Lite 设计\n\n### 2.1 设计原则\n\n1. **3 份文档就够** —— proposal、spec、tasks；design 只在 L 档加。\n2. **2 个关口** —— 开工前确认 spec；交付前由用户确认验收。Build 开始前让用户选「按批次执行」还是「全量执行」：按批次每批做完汇报并停下，等用户说「继续」再做下一批；全量连续做完所有 `T#`（仍逐条验证）；两者都不新增 Gate。\n3. **按边界并行** —— 默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队；收口后等用户说开始下一份。\n4. **先定档** —— S 直接做；M 走标准；L 加设计。\n5. **需求有编号，任务能对账** —— `R#` ↔ 验收 ↔ 任务。\n6. **spec 是活文档** —— 做完把 Δ 回写；对不上就改 spec，不许悄悄漂移。\n7. **规矩一页纸** —— 用现成 `AGENTS.md`，不另写宪法。\n8. **不绑工具** —— 流程与模板是纯 Markdown，任何 agent 都能执行；随 kit 的 `sdd/validate.mjs` 只读结构校验只依赖 Node 内置模块。\n\n### 2.2 分档\n\n| 档 | 判据 | 做什么 | 文档 |\n|---|---|---|---|\n| **S · 快速** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改、跑现有测试、commit 说明白 | 无（commit 即记录） |\n| **M · 标准** | 改变用户可见行为，或动 2+ 文件；1–3 天 | 走完整流程，design 可省 | proposal + spec + tasks |\n| **L · 重点** | 改数据模型 / 公共 API / 架构 / 迁移 / 外部契约；≥2 人日或多人协作 | M + 设计 + 设计看一眼 | proposal + spec + design + tasks |\n\n拿不准 → 按 M 走。M 做到一半发现跨了边界 → 升档、停一下、补 design 再继续。S 的条件必须**同时**满足，否则至少 M。\n\n### 2.3 流程\n\n> 默认执行方法：§2.10 的六条内建做法，不装 skill 也能用。可选加强：装了 Superpowers 时可再借它的 skill，见 [SDD-Flow × Superpowers 约定](sdd-superpowers.md)；不改本流程的 Gate、模板和硬规则。\n\n```\n0 分诊        1 Proposal          2 Spec                3 Build                      4 Verify & Close\n一句话 →   →  proposal.md   →   spec.md（Δ 需求）  →   design（仅 L）+ tasks.md   →   验收证据 → 回写 specs → 归档 → 停住（下一份等用户说开始）\n定 S/M/L     为什么 / 范围        需求 + 验收             逐条实现、勾掉、留证据         diff 对照 spec\n                                   ═ Gate 1 确认 ═                                   ═ Gate 2 用户确认 ═\n                                  （不通过就退回 Build 改 spec）\n```\n\n**0 · 分诊（30 秒）**：一句话说清「谁、遇到什么问题、想要什么」，按 2.2 定档。不是改动就别开 change（想法记 backlog / issue）。\n\n**开始前先问清（M/L）**：收到 `/sdd-change <需求>` 或需求后的**第一回合**只复述对「谁、遇到什么问题、想要什么」的理解，并列出真正阻塞的问题（没有就写「无阻塞问题」），停下等用户回复。同一回合不写任何 `sdd/changes/` 文件、不列 change-id 候选。用户回复后才给 2–3 个 change-id 候选，选定后写 proposal / spec，停在 Gate 1。问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问。S 档照旧直接改。\n\n**1 · Proposal（≤10 分钟）**：`proposal.md` —— 头部写 `创建：YYYY-MM-DD`，正文写为什么做、做什么 / 不做什么、成功标准。不写实现。UI 相关 change 有设计图时，`proposal.md` 与 `spec.md` 头部都写可访问的 `- 设计图：<链接>`（画布页面 / 原型 / 设计稿）；没有设计图就不写。\n\n**2 · Spec（≤30–60 分钟）**：\n- 到 `sdd/specs/` 找对应能力，在 `spec.md` 写本次的**需求变更**：`[ADDED]` / `[MODIFIED]` / `[REMOVED]`；\n- 每条需求有编号 `R1…`，**一条需求一个验收项**：每条需求只有一条能判真假的验收（Given/When/Then 或 EARS 句式）；**一条 `R#` 只写一个用户可见结果**，多个结果就拆成多条 `R#`，不拆验收项；同一结果的不同场景、边界、测试写进验证方式 / 证据，不另立验收项；\n- 有歧义：只问真正阻塞的问题，不设数量上限；其余有合理默认的写成「假设」，没有合理默认或会影响验收的要问清，不空转；\n- 在 `spec.md` 写 `## 澄清记录`：每个阻塞问题一行 `- 问：<问题> → 答：<用户回答>`，没有阻塞问题写 `- 无阻塞问题`；还有未回答的问题不得写 `confirmed:`；\n- 需求不是实现文档；技术约束另列。\n\n**Gate 1 · Spec Ready（1–5 分钟）**：读 `spec.md` 的三件事 —— ① 要做什么？② 怎样算做成？③ 不做什么？通过就在 spec 头写 `confirmed: <date>`。交 Gate 1 前在项目根跑 `node sdd/validate.mjs <change-id>`（见下「结构校验」）；通过只是结构没问题，不是 Gate 1 批准。个人项目自己读一遍；小团队 L 档找另一个人过一眼。通过后先让用户选「按批次执行」还是「全量执行」，再按所选做到 Gate 2：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始。\n\n**3 · Build**：\n- 仅 L 档写 `design.md`（≤1–2 页：方案取舍、接口 / 数据、兼容 / 回滚、验证策略）；\n- 写 `tasks.md`：写成可逐条对账的小步，每条 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`（复杂度低 / 中 / 高，预计执行时间以分钟计）+ 一条验证方式（命令或人工检查）；按 `## 批次 N · 复杂度 <低 / 中 / 高> · 预计 <N> 分钟` 分组，按依赖排序；写完在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），再让用户选「按批次执行」还是「全量执行」（有带选项的提问工具就用它，没有就用正文问），等用户选择后再开始：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批（分批停顿不是 Gate）；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据），最后照旧送 Gate 2；没选不开始；\n- 逐条做，做完勾掉并留证据；发现 spec 有问题 → 改 spec + 记一行偏差，再继续。不要默默改范围；\n- 默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队。排队只定顺序，不会自动开工。拆不拆看 §2.9：先试更轻办法，仍太大才拆。\n\n**4 · Verify & Close**：\n- 每条验收有证据（测试命令与输出、手工走查、截图均可）；\n- 跑相关测试 / 构建；\n- 看 diff：只做 spec 里的事，多出来的先写回 spec；\n- 自验完把逐条证据交给用户：交付会话消息最前面给**验收项表**（见下），proposal 状态改为 `awaiting-acceptance`，等待用户明确确认；\n- **Gate 2 · Done（用户确认）**：用户明确回复「验收通过」或等价文字 → 把 Δ 合入 `sdd/specs/<capability>.md`，把 change 目录移到 `sdd/archive/YYYY-MM-DD-<change-id>/`，再把 proposal 状态改为 `done`；用户提出修改 → 回到 Build，状态回到 `spec-confirmed`。Agent 不得自行判通过；沉默、无关回复或自己的测试通过都不算用户确认；用户确认前不得回写 specs、归档或把状态改为 `done`。Gate 2 的确认只授权当前 change 的收口（回写、归档、报告）；收口完停住，不自动开始下一份 change，即使它已经过 Gate 1 或在排队。下一份要等用户明确说开始。\n\n**交 Gate 2 的验收项表**（放在交付会话消息的最前面，改动摘要之前）：\n\n```md\n## 验收项（2 通过 · 1 待你手查）\n\n| 结果 | 编号 | 怎样算通过 | 证据 / 你要做的 |\n| --- | --- | --- | --- |\n| ✅ 通过 | R1 | <验收句，能判断真假> | <怎么验的 → 看到了什么>；见 tasks.md |\n| ⚠️ 待你手查 | R2 | <验收句> | <照做就能验的一步动作> |\n```\n\n- 验收项就是需求 `R#`：一行一个 `R#`，编号直接用 `R#`（`R1`、`R2`…），不拆 `R1-1`；和 `spec.md` 的 `R#` 一一对应。\n- 「怎样算通过」写用户看得懂的结果句（能判断真假），不写「见 spec」，不写任务或实现步骤。\n- 「证据 / 你要做的」只写一行：`✅ 通过` 的写「怎么验的 → 看到了什么」（命令与关键结果、文件:行、截图），细节指向 `tasks.md` 验收记录；`⚠️ 待你手查` 的写成一步能照做的动作（如「用空列表账号点『导出』，应看到这句提示」），不写「请人工确认」。\n- 结果只有三种：`✅ 通过`（Agent 已验、有证据）、`⚠️ 待你手查`（需要用户手工确认或无法自动证）、`❌ 不通过`。拿不到证据不能写通过；有 `❌ 不通过` 先修，不送 Gate 2；`⚠️ 待你手查` 照实标出，不冒充通过。标题带统计：`## 验收项（N 通过 · M 待你手查）`。\n- 表后写改动 / 没做的简短摘要，最后一行 `` `awaiting-acceptance` · 等你确认 ``；不得自判通过，用户确认后按现有规则收口。\n\nproposal 状态约定：`draft`（Gate 1 前）→ `spec-confirmed`（Gate 1 后实施 / 自验中）→ `awaiting-acceptance`（证据齐备，等用户 Gate 2）→ `done`（用户确认通过后）。\n\n**何时可以跳过流程**：S 档；探索 spike 限时 ≤2 小时，有结论再写 spec 正式做。\n\n**结构校验（只读，不写文件）**：在项目根运行 `node sdd/validate.mjs` 检查 `sdd/changes/` 下全部 change，或 `node sdd/validate.mjs <change-id>` 只检查一个。它查状态与 `confirmed:` 是否一致、每条 `R#` 是否恰好一条验收、task 是否挂在存在的 `R#` 上并带「—— 验证：」、`awaiting-acceptance` 时 task 是否全勾且每个 `R#` 有验收记录、澄清记录是否已填且没有未回答的问题。失败退出码非 0，逐条给「文件 → 原因」；全对退出 0 并打印通过。**校验通过不等于 Gate 1 / Gate 2**，Gate 仍要用户确认；S 档不强制。\n\n### 2.4 目录结构\n\n```\n<repo>/\n├─ AGENTS.md                          # 现有项目规则，复用，≤ 1 页\n└─ sdd/\n   ├─ README.md                       # 一页流程图 + 模板入口\n   ├─ validate.mjs                    # 只读结构校验（Node 内置模块）\n   ├─ templates/                      # proposal / spec / tasks / design\n   ├─ roadmap.md                      # 可选：跨阶段索引（≤ 1 页）\n   ├─ specs/<capability>.md           # 当前事实（长期）\n   ├─ changes/<change-id>/            # 正在做\n   │   ├─ proposal.md\n   │   ├─ spec.md\n   │   ├─ design.md                   # 可选，仅 L 档\n   │   └─ tasks.md\n   └─ archive/<YYYY-MM-DD>-<change-id>/    # 做完的 change\n```\n\n`<change-id>` 用动词开头的小写 kebab-case（如 `add-csv-export`），不带日期。创建日期记在 `proposal.md` 的 `- 创建：YYYY-MM-DD`；需要按日期排序时读这个字段（缺字段排在有日期的之后，同日按 change-id 排）。归档日期加在 change-id 前：`sdd/archive/YYYY-MM-DD-<change-id>/`。**`specs/<capability>.md` 只放需求与验收，不写实现。**\n\n`specs/` 里的条目长这样（编号在 capability 内唯一，不重复使用）：\n\n```\n## R1 导出当前筛选结果\n当用户点击「导出 CSV」时，系统应把当前筛选结果下载为 CSV（含表头）。\n- Given 筛选结果有 3 条, When 点击导出, Then CSV 含表头 + 3 行数据。\n- Given 筛选结果为空, When 点击导出, Then CSV 只有表头，不报错。\n```\n\n### 2.5 四个模板\n\n可直接复制的文件在 [`sdd/templates/`](../sdd/templates/)；下面是同一份内容。\n\n**`proposal.md`**\n\n```md\n# <标题>\n\n- 创建：<YYYY-MM-DD>\n- 分档：M（S / M / L）\n- 状态：draft | spec-confirmed | awaiting-acceptance | done\n- 阶段：<可选，如 v0.2 / 阶段 1>\n- 依赖：<可选，前置 change-id；没有就写「无」>\n- 影响面：<可选；并行 change 必填，写会碰到的文件或目录>\n- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>\n\n## 为什么\n……\n\n## 范围\n**做：** ……\n**不做：** ……\n\n## 成功标准\n- ……\n```\n\n**`spec.md`（本次的 Δ）**\n\n```md\n# <标题> · Spec Δ\n- confirmed: 2026-12-18\n- 对应 capability：sdd/specs/<capability>.md\n- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>\n\n## 澄清记录\n\n- 问：<阻塞问题> → 答：<用户回答>\n（没有阻塞问题就改成 `- 无阻塞问题`）\n\n## 需求\n\n### R1 [ADDED] <一句话需求>\n- Given …… When …… Then ……\n\n### R2 [MODIFIED] <原 R#，调整 ……>\n……\n### R3 [REMOVED] <删除原 R#>\n\n## 约束 / 非功能\n## 假设（未确认，按此实现）\n- ……\n```\n\n**`tasks.md`**\n\n```md\n# <标题> · Tasks\n\n## 批次 1 · 复杂度 低 · 预计 20 分钟\n\n- [ ] **T1** [R1] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：<命令或检查>\n- [ ] **T2** [R1,R2] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：……\n\n## 批次 2 · 复杂度 中 · 预计 35 分钟\n\n- [ ] **T3** [R2] <任务> —— 复杂度：中 · 预计：35 分钟 —— 验证：……\n\n> 分批：同一批复杂度相近、合计预计约 15–30 分钟（最多 60 分钟）；单条预计超过 30 分钟就先拆小。写完 `tasks.md` 在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），然后让用户选「按批次执行」还是「全量执行」：按批次时每批做完停下等「继续」；全量时连续做完所有 `T#`（仍逐条验证），最后照旧送 Gate 2；没选不开始；只分一批时做完直接送 Gate 2。\n> Gate 2 用户确认通过后再把 Δ 回写 specs 并归档（这是收口动作，不是 T#）；交 Gate 2 前不要把未做的收口预先列成 task。\n\n## 验收记录\n\n- Gate 1 · Spec Ready：<日期 / 谁确认>\n- Gate 2 · Done：<待用户验收 / 用户确认的日期与回复>\n- **R1**：<证据（命令或检查结果）>\n- **R2**：<证据>\n\n## 偏差记录\n\n- ……\n```\n\n**`design.md`（仅 L 档）**\n\n```md\n# <标题> · Design\n\n## 方案取舍\n- 选 A，因为 ……；否掉 B：……\n\n## 影响面\n- 接口 / 数据：……\n- 兼容 / 迁移 / 回滚：……\n\n## 验证策略\n- ……\n```\n\n### 2.6 个人 vs 小团队\n\n- **个人**：两个关口都由用户本人确认（Agent 不得自判）；`proposal.md` 可以并进 spec 顶部（solo 模式不单独建），design 仅 L 档写。\n- **小团队（2–10 人）**：同一套文件。M 档找一个人异步看下 Gate 1，L 档必须有人看一眼 design；PR 描述写 `change: <change-id>` + 验收结果，reviewer 只读 spec 与 diff；每人同时手上 ≤1 个 change。\n- **别做**：多角色 / 多代理、强制工作流工具、把 spec 写成 PRD 或实现方案。\n\n### 2.7 反模式\n\n- 把 spec 写成 PRD / 设计文档 → 只写行为与验收，设计进 `design.md`。\n- 写了 spec 不回写 → 长期 specs 腐烂；同一次 change 里把 Δ 合回去。\n- 每个命令都设卡 → 只剩 Gate 1、Gate 2，中间交给 agent；分批停顿和「全量执行」都不是 Gate。\n- 规则写成 100 条 → `AGENTS.md` 只留「agent 不知道、又会犯错」的一页。\n- 大 change 当小 → 按 2.2 定档；先试更轻办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆，判据见 §2.9。\n- 让 AI 生成 spec 但人不读 → Gate 1 必须真的读那三件事。\n\n### 2.8 怎么知道它有用\n\n- spec 阶段耗时 ≤ 整个 change 的 10–15%；\n- 交付之后的需求返工少了；\n- 每个已交付变更都能对着一条验收找到证据；\n- 3 次迭代后看：长期 specs 有没有被回写？有没有超时未见效的 change？\n\n### 2.9 多需求、分阶段与并行\n\n**一个 change 可以装多条需求。** 同一个交付单元里的多条需求写在同一份 `spec.md` 里：`R1…Rn`，每条各有验收，`tasks.md` 用 `[R1,R2]` 对账，一起过 Gate 2。拆不拆不看需求条数，看意图与可独立验证：能否用一句话说清一个意图；描述里是否出现很多「and also」；scope 是否像互不相关的功能清单；slice 能否独立验证 / 交付；有没有一半任务能单独上线；两个人是否无法同时做而不冲突。太大了先试更轻的办法（缩小一次实现的任务量，或交给子 agent），仍太大才拆成多个 change；每个 slice 写清 in scope / deferred，按依赖排序。满足并行边界可同时做，否则排好先后。经验上 3–5 条相关需求、3–10 条任务、一周内能交付多半合适，只是经验参考，不是硬上限。没开工的想法留在 backlog / issue，不提前写 spec。\n\n**分阶段 = 多个 change 接力。** 一个阶段就是一个 change，每阶段交付一个端到端可用的增量（不做「先把数据库全建好」这种横向阶段）。\n\n- 阶段结束把 Δ 合入 `sdd/specs/<capability>.md`，它始终是「现在的事实」。\n- 下一阶段只写新的 Δ：新需求用下一个 `R#`，改旧写 `R5 [MODIFIED]`，删旧写 `[REMOVED]`。`R#` 在 capability 内持续、不复用；`T#` 每个 change 从 T1 重新开始。\n- 下一阶段的 spec 不提前写，等上一阶段 Gate 2 收口后、用户明确说开始，才写并动手 —— 避免越写越像 PRD。\n- Gate 2 的确认只授权上一阶段的收口（回写、归档、报告）；收口完停住，不自动开始下一阶段。下一阶段等用户明确说开始再动手，即使 spec 已过 Gate 1 或已在排队。\n\n**并行按边界。** 默认一次推进一个 change。用户明确要求并行时，若 change 之间无依赖，且 proposal 的「影响面」没有相同的文件或目录，就可以同时 Build；有依赖或重叠就排队。排队只表示先后，不会自动开工：一个 change 收口后停下，等用户明确说开始再开下一份。并行 change 各自独立过 Gate 1 / Gate 2，独立验收和归档。\n\n**跨阶段索引（可选）。** 需要看全局时，在本目录加一份 ≤1 页的 `sdd/roadmap.md`，它只是索引，不是规格：\n\n| 阶段 | 交付（用户能看到什么） | change-id | 状态 |\n|---|---|---|---|\n| 1 | 文章可以打一个标签 | add-tag-schema | 已归档 |\n| 2 | 按标签筛选文章 | add-tag-filter | 进行中 |\n\n跨 change 依赖写在 `proposal.md` 的「依赖」一行（前置 change-id，没有写「无」）；参与并行的 change 还要写「影响面」一行（会触碰的文件或目录）；阶段名写在「阶段」一行。\n\n### 2.10 内建执行方法（不依赖 Superpowers）\n\n下面六条是 SDD-Flow 的默认做法，写在流程里，不安装任何 skill 也能照做。装了 Superpowers 可再借它的 skill 加强（见 [SDD-Flow × Superpowers 约定](sdd-superpowers.md)）；两者冲突时以本流程和 `AGENTS.md` 硬规则为准。它们不新增 Gate：Gate 1 只确认 spec，Gate 2 仍等用户确认。\n\n1. **先问清意图**（Proposal / Spec）— 用一句话说清「谁、遇到什么问题、想要什么」；会改变验收的歧义要问清（沿用现行提问与假设规则）；问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问；不把猜测当事实。\n2. **有多个合理做法先列选项**（Proposal / Spec）— 列出 2–3 个做法、各自代价和推荐及原因；L 档的取舍写进 `design.md`，M 档放 `proposal.md` 或 `spec.md`。不要闷头选一个。\n3. **先定验证再实现**（Build）— 每条 task 先写验证方式。能自动化验证的，先写检查并看到预期失败，再实现到通过；不能自动化的（文档、视觉、手工行为）先写清人工检查或对照物。不要为了通过而改验收标准。\n4. **小步做、逐条对账**（Build）— 一次只做一个 `T#`，做完立刻验证并把证据写进 `tasks.md`，再勾掉；task 太大就拆成小步。每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），按两者分批；写完 `tasks.md` 在对话里给一条分批建议；执行前让用户选「按批次执行」还是「全量执行」——按批次：每批做完汇报并停下，等用户说「继续」再做下一批；全量：不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始。分批停顿与「全量执行」都不是 Gate。不顺手扩大范围；spec 必须变就按「不偷偷改范围」改 spec，并在偏差记录写一行。\n5. **先复现再修**（遇到 bug）— 先写能重复失败的最小复现或检查（命令或步骤），确认失败后再找根因；不凭猜改。修后重跑原复现与相关检查；几轮没解决就停下回看假设。\n6. **验证后才说完成、交付前自审**（Verify）— 送 Gate 2 前跑验证，把命令 / 输出 / 文件行 / 截图证据写进「验收记录」，不能凭记忆说通过。自审 diff 对照每条 `R#` 和 spec，看漏做、多做、回归。自审通过仍不是 Gate 2，等用户确认。\n\n---\n\n## 3. 落地路线（SDD-Flow 仓库）\n\n- **v0.1**：在本仓库建 `sdd/` 目录 + 4 个模板 + 一页 README；可以拿「写这份 SDD-Flow README」自己当第一个 change 试跑。\n- **v0.2**：做成 agent 可调用的 5 条指令（propose / spec / build / verify / archive），仍然纯 Markdown；配 `sdd new <slug>` / `sdd archive <slug>` 脚本。\n- **v0.3**：加 `sdd lint`（每个 R 有验收、每个 task 引用 R#、无空档）+ 轻量状态显示；先跑 2–3 个真实变更再决定要不要。\n\n---\n\n## 4. 来源\n\n- GitHub Spec Kit：<https://github.com/github/spec-kit> · <https://github.com/github/spec-kit/releases/tag/v1.5.1>\n- AWS Kiro Specs：<https://kiro.dev/docs/specs/>\n- OpenSpec：<https://github.com/Fission-AI/OpenSpec> · <https://openspec.dev/> · <https://www.thoughtworks.com/radar/techniques/spec-driven-development>\n- Akka Specify：<https://doc.akka.io/sdk/spec-driven-development.html> · <https://doc.akka.io/sdk/concepts/spec-driven-development.html>\n- 华为云码道 SDD：<https://www.huaweicloud.com/lab/paas/codearts-spec.html>\n- 通义灵码 Spec 驱动模式：<https://www.alibabacloud.com/help/zh/lingma/lingma-quest-spec>\n- Trae Spec & Plan：<https://docs.trae.ai/solo/spec-and-plan-as-different-workflows>\n- CodeBuddy 规约编程：<https://www.codebuddy.cn/blog/6> · <https://www.workbuddy.cn/blog/9>\n- JoyCode 2.0：<https://mp.weixin.qq.com/s/O5JHKWJuxQlTPMvU8hwqdQ>\n- 百度 Comate Spec Mode：<https://cloud.baidu.com/article/6272437>\n- 网易 CodeWave Spec 驱动：<https://codewave.163.com/info/netease-spec-driven-development-methodology.html>\n- 淘宝闪购 Rules + Spec + Skills：<https://www.infoq.cn/article/4wNXLbIeHGEWrGNUwOjc>\n","agents":"<!-- SDD-FLOW:BEGIN -->\n## SDD-Flow Lite\n\n本仓库按 **SDD-Flow Lite** 运作。动手前先读 `sdd/README.md`（一页流程）；完整设计见 `docs/sdd-flow-lite-v0.1.md`。\n\n### 硬规则\n\n1. **先建 change**：除 S 档外，动代码前在 `sdd/changes/<change-id>/` 放 `proposal.md` + `spec.md`；change-id 用动词开头的小写 kebab-case（如 `add-csv-export`），proposal 记「创建」日期。收到 `/sdd-change` 或需求后的第一回合只复述意图、列真正阻塞的问题（没有写「无阻塞问题」），等用户回复后才写 change 文件；不先写文件、不先列 change-id 候选。问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问。\n2. **先定档**：S / M / L（判据见 `sdd/README.md`）；拿不准按 M。跨了边界就升档补 design。\n3. **Gate 1 前不写实现**：`spec.md` 没写 `confirmed:` 就不开工；写 `confirmed:` 前必须有已填的「澄清记录」（`- 问：… → 答：…` 或 `- 无阻塞问题`），还有未回答的问题不得写；交 Gate 1 前跑 `node sdd/validate.mjs <change-id>`（结构校验，不等于 Gate 1 通过）。\n4. **并行按边界**：默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队。排队只定顺序，不会自动开工；不做 spec 之外的事。\n5. **任务能对账**：tasks 写成可逐条对账的小步，每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），格式 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`；按复杂度与预计时间分批（`## 批次 N`），写完 `tasks.md` 给一条分批建议，执行前让用户选「按批次执行」还是「全量执行」——按批次：每批做完汇报并停下，等用户说「继续」再做下一批；全量：不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始，分批停顿与「全量执行」都不是 Gate；做完打勾，在「验收记录」留证据。\n6. **验收有证据，Gate 2 等用户**：跑测试 / 构建，逐条对照 Given / When / Then；把证据交给用户，等用户明确确认通过。Agent 不得自行判通过；确认前状态保持 `awaiting-acceptance`，不得回写 `sdd/specs/`、归档或把状态改为 `done`。\n7. **收口**：Gate 2 的确认只授权当前 change 的收口（Δ 合入 `sdd/specs/<capability>.md`、change 移到 `sdd/archive/YYYY-MM-DD-<change-id>/`）；收口后停住，不自动开始下一份，等用户明确说开始。\n8. **不偷偷改范围**：spec 有问题就改 spec，并在 `tasks.md`「偏差记录」写一行。\n9. **提交前先请示**：commit / push 先给改动摘要，等用户确认。\n10. **UI 图要带链接**：UI 相关 change 有设计图时，proposal 与 spec 头部都必须写 `- 设计图：<链接>`；链接要能打开对应画布页面 / 原型 / 设计图。没有设计图就不写。\n\n### 规则在哪里改\n\n流程或模板的改动也走一个 change，并同步 `docs/sdd-flow-lite-v0.1.md`。\n<!-- SDD-FLOW:END -->\n","templates":{"proposal":"# <标题>\n\n> 做法：先问清「谁、遇到什么问题、想要什么」；有多个合理做法时，列选项、取舍和推荐（见设计文档 §2.10）。\n\n- 创建：<YYYY-MM-DD>\n- 分档：<S / M / L>（拿不准按 M）\n- 状态：draft | spec-confirmed | awaiting-acceptance | done\n- 阶段：<可选，如 v0.2 / 阶段 1>\n- 依赖：<可选，前置 change-id；没有就写「无」>\n- 影响面：<可选；并行 change 必填，写会碰到的文件或目录>\n- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>\n\n## 为什么\n\n……\n\n## 范围\n\n**做：** ……\n**不做：** ……\n\n## 成功标准\n\n- ……\n","spec":"# <标题> · Spec Δ\n\n> 做法：每条需求一条能判真假的验收；一条 `R#` 只写一个用户可见结果，多个结果就拆成多条 `R#`，不拆验收项；阻塞的问题要问清，有合理默认的才写假设（见设计文档 §2.10）。\n\n- confirmed: <YYYY-MM-DD，Gate 1 通过后填；空着就是还没过 Gate 1>\n- 对应 capability：sdd/specs/<capability>.md\n- 设计图：<可选；UI 相关且有设计图时必填，Markdown 链接或仓库相对路径>\n\n## 澄清记录\n\n- 问：<阻塞问题> → 答：<用户回答>\n（没有阻塞问题就改成 `- 无阻塞问题`）\n\n## 需求\n\n### R1 [ADDED] <一句话需求>\n- Given …… When …… Then ……\n\n### R2 [MODIFIED] <原 R#，调整 ……>\n……\n\n### R3 [REMOVED] <删除原 R#>\n……\n\n## 约束 / 非功能\n\n……\n\n## 假设（未确认，按此实现）\n\n- ……\n","tasks":"# <标题> · Tasks\n\n> 做法：每条先把验证写清楚；能自动测的，先看到预期失败，再实现到通过；做完一条勾一条、留证据（见设计文档 §2.10）。\n> 每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），按两者分批。执行前让用户选「按批次执行」还是「全量执行」：按批次 → 每批做完汇报并停下，等用户说「继续」再做下一批；全量 → 不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）。两者都不新增 Gate。\n> 验收记录按需求编号一行一个 `R#`（`R1`、`R2`…），和 `spec.md` 的每条需求、交付消息里的验收项表一一对应；同一需求的多个场景 / 检查写在同一行证据里。\n\n## 批次 1 · 复杂度 低 · 预计 20 分钟\n\n- [ ] **T1** [R1] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：<命令或检查>\n- [ ] **T2** [R1,R2] <任务> —— 复杂度：低 · 预计：10 分钟 —— 验证：……\n\n## 批次 2 · 复杂度 中 · 预计 35 分钟\n\n- [ ] **T3** [R2] <任务> —— 复杂度：中 · 预计：35 分钟 —— 验证：……\n\n> 分批：同一批复杂度相近、合计预计约 15–30 分钟（最多 60 分钟）；单条预计超过 30 分钟就先拆小。写完 `tasks.md` 在对话里给一条分批建议（每批 `T#`、复杂度、预计时间、顺序），然后让用户选「按批次执行」还是「全量执行」：按批次时每批做完停下等「继续」；全量时连续做完所有 `T#`（仍逐条验证），最后照旧送 Gate 2；没选不开始；只分一批时做完直接送 Gate 2。\n> Gate 2 用户确认通过后再把 Δ 回写 specs 并归档（这是收口动作，不是 T#）；交 Gate 2 前不要把未做的收口预先列成 task。\n\n## 验收记录\n\n- Gate 1 · Spec Ready：<日期 / 谁确认>\n- Gate 2 · Done：<待用户验收 / 用户确认的日期与回复>\n- **R1**：<证据（命令或检查结果）>\n- **R2**：<证据>\n\n## 偏差记录\n\n- ……\n","design":"# <标题> · Design\n\n> 做法：至少写一个考虑过并否掉的方案及原因；影响面、回滚、验证策略写清楚（见设计文档 §2.10）。\n\n## 方案取舍\n\n- 选 A，因为 ……；否掉 B：……\n\n## 影响面\n\n- 接口 / 数据：……\n- 兼容 / 迁移 / 回滚：……\n\n## 验证策略\n\n- ……\n"}};
    // sdd-flow-kit:end
    const STYLE = ".sddw {\n  --font-sans: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif;\n  --font-display: \"SF Pro Display\", \"Avenir Next\", -apple-system, BlinkMacSystemFont, \"PingFang SC\", sans-serif;\n  --font-mono: \"SF Mono\", ui-monospace, Menlo, Consolas, monospace;\n  --dsw-bg-base: var(--dsw-alias-bg-base);\n  --bg: color-mix(in srgb, var(--dsw-alias-label-primary) 3%, var(--dsw-alias-bg-base));\n  --surface: var(--dsw-alias-bg-layer-1);\n  --surface-soft: var(--dsw-alias-bg-layer-2, color-mix(in srgb, var(--dsw-alias-bg-layer-1) 70%, var(--dsw-alias-bg-base)));\n  --ink: var(--dsw-alias-label-primary);\n  --ink-soft: color-mix(in srgb, var(--dsw-alias-label-primary) 84%, var(--dsw-alias-label-secondary));\n  --muted: var(--dsw-alias-label-secondary);\n  --faint: color-mix(in srgb, var(--dsw-alias-label-secondary) 68%, var(--dsw-alias-bg-base));\n  --line: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));\n  --line-soft: var(--dsw-alias-border-l1, rgba(0, 0, 0, 0.04));\n  --line-strong: color-mix(in srgb, var(--dsw-alias-label-primary) 22%, var(--surface));\n  --track: color-mix(in srgb, var(--dsw-alias-label-primary) 11%, var(--surface));\n  --accent: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary, #4c63f6));\n  --accent-strong: color-mix(in srgb, var(--accent) 78%, var(--ink));\n  --accent-btn: var(--accent);\n  --accent-soft: color-mix(in srgb, var(--accent) 10%, var(--surface));\n  --accent-line: color-mix(in srgb, var(--accent) 27%, var(--surface));\n  --green: var(--dsw-alias-state-success-primary, #22c55e);\n  --green-deep: color-mix(in srgb, var(--green) 80%, var(--ink));\n  --green-soft: color-mix(in srgb, var(--green) 14%, var(--surface));\n  --on-accent: var(--dsw-alias-label-on-color, #ffffff);\n  --shadow-card: 0 22px 52px -40px color-mix(in srgb, var(--ink) 38%, transparent), 0 2px 4px color-mix(in srgb, var(--ink) 3%, transparent);\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  flex: 1 1 0;\n  min-height: 0;\n  overflow: hidden;\n  position: relative;\n  isolation: isolate;\n  z-index: 1;\n  margin-block: 1px calc(-1 * var(--dsh-composer-height, 152px));\n  color: var(--ink);\n  background: var(--bg);\n  font-family: var(--font-sans);\n  font-size: 14px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n  text-rendering: optimizeLegibility;\n}\n.sddw, .sddw *, .sddw *::before, .sddw *::after { box-sizing: border-box; }\n.sddw:not([data-sdd-ready=\"1\"]) .shell { overflow-y: auto; overscroll-behavior: contain; }\n.sddw::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  z-index: -1;\n  pointer-events: none;\n  background:\n    radial-gradient(980px 460px at 88% -120px, color-mix(in srgb, var(--accent) 14%, transparent), transparent 70%),\n    radial-gradient(760px 460px at -8% 22%, color-mix(in srgb, var(--surface) 80%, transparent), transparent 70%);\n}\n\n@scope (.sddw) {\n\n* { box-sizing: border-box; }\nhtml { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }\nbody {\n  margin: 0;\n  color: var(--ink);\n  background: var(--bg);\n  font-family: var(--font-sans);\n  font-size: 14px;\n  line-height: 1.55;\n  -webkit-font-smoothing: antialiased;\n  text-rendering: optimizeLegibility;\n}\nbutton { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }\nbutton:focus-visible { outline: 2px solid color-mix(in srgb, var(--accent) 66%, transparent); outline-offset: 3px; border-radius: 7px; }\n[hidden] { display: none !important; }\nsvg { display: block; flex: none; }\n.ico { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\ncode { font-family: var(--font-mono); font-size: 0.94em; }\n::selection { background: var(--accent-line); }\n.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }\n\n/* Page heading */\n.sddw-content { display: flex; flex-direction: column; flex: 1 1 0; min-height: 0; }\n.shell { display: flex; flex-direction: column; flex: 1 1 0; min-height: 0; width: 100%; max-width: 1240px; margin: 0 auto; padding: 30px 40px 46px; }\n.project-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 22px; flex-wrap: wrap; flex: none; margin-bottom: 28px; }\n.eyebrow { margin: 0 0 9px; font-family: var(--font-mono); font-size: 10px; font-weight: 600; line-height: 1.4; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent-strong); }\n.project-title-line { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }\nh1 { margin: 0; font-family: var(--font-display); font-size: clamp(16.8px, 1.68vw, 21.28px); line-height: 1.05; letter-spacing: -0.035em; font-weight: 680; }\n.version-pill { display: inline-flex; align-items: center; min-height: 24px; padding: 0 9px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--surface) 66%, transparent); color: var(--ink-soft); font-size: 10.5px; font-weight: 550; }\n.project-path { display: flex; align-items: center; flex-wrap: wrap; gap: 4px; margin: 10px 0 0; font-family: var(--font-mono); font-size: 11.5px; line-height: 1.5; color: var(--muted); }\n.project-path .ico { margin-right: 3px; color: var(--faint); }\n.path-sep { margin: 0 2px; color: var(--faint); }\n.project-side { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }\n.read-state { display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 11px; border: 1px solid var(--line-soft); border-radius: 999px; background: color-mix(in srgb, var(--surface) 55%, transparent); color: var(--ink-soft); font-size: 11px; white-space: nowrap; }\n.read-state .ico { color: var(--green); }\n.refresh { display: grid; place-items: center; width: 34px; height: 34px; border: 1px solid var(--line); border-radius: 50%; background: color-mix(in srgb, var(--surface) 74%, transparent); color: var(--muted); transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease; }\n.refresh:hover { background: var(--surface); color: var(--accent-strong); border-color: var(--accent-line); }\n.refresh.is-spinning .ico { animation: sddw-spin 0.65s ease both; }\n@keyframes sddw-spin { to { transform: rotate(360deg); } }\n\n/* Workspace layout */\n.workspace { display: grid; grid-template-columns: 208px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 40px; align-items: stretch; flex: 1 1 0; min-height: 0; }\n.rail { padding-top: 6px; min-width: 0; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }\n.rail::-webkit-scrollbar { display: none; }\n.rail-label { margin: 0 0 10px 10px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.13em; text-transform: uppercase; color: var(--faint); }\n.rail-nav { display: flex; flex-direction: column; gap: 2px; }\n.rail-btn { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 38px; padding: 0 10px; border-radius: 10px; color: var(--ink-soft); font-size: 13px; font-weight: 500; text-align: left; transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease; }\n.rail-btn:hover { color: var(--ink); background: color-mix(in srgb, var(--surface) 52%, transparent); }\n.rail-btn.is-active { color: var(--ink); font-weight: 600; background: var(--surface); box-shadow: inset 3px 0 0 var(--accent), 0 1px 2px color-mix(in srgb, var(--ink) 4%, transparent), 0 8px 20px -16px color-mix(in srgb, var(--ink) 30%, transparent); }\n.rail-btn .ico { width: 16px; height: 16px; color: var(--faint); transition: color 0.18s ease; }\n.rail-btn.is-active .ico { color: var(--accent); }\n.rail-count { margin-left: auto; font-family: var(--font-mono); font-size: 10px; font-weight: 500; line-height: 1; padding: 3px 6px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 9%, transparent); color: var(--muted); }\n.rail-btn.is-active .rail-count { background: var(--accent-soft); color: var(--accent-strong); }\n.rail-note { margin-top: 26px; padding: 16px 10px 0; border-top: 1px solid var(--line); color: var(--faint); font-size: 10.5px; line-height: 1.65; }\n.rail-note p { margin: 0; display: flex; align-items: center; gap: 6px; }\n.rail-note p + p { margin-top: 5px; }\n.rail-note code { color: var(--muted); }\n.pane { min-width: 0; min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; }\n.view:not([hidden]) { animation: sddw-view-in 0.26s cubic-bezier(0.2, 0.7, 0.3, 1); }\n@keyframes sddw-view-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }\n\n/* Section heads */\n.section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; margin-bottom: 15px; }\n.section-head .eyebrow { margin-bottom: 7px; }\n.section-title { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0; font-family: var(--font-display); font-size: 25px; line-height: 1.2; font-weight: 650; letter-spacing: -0.025em; color: var(--ink); }\n.section-head--page { margin-bottom: 24px; }\n.section-desc { max-width: 40ch; margin: 0; font-size: 12px; line-height: 1.6; color: var(--muted); text-align: right; text-wrap: balance; }\n.count-chip { display: inline-flex; align-items: center; min-height: 22px; padding: 0 7px; border: 1px solid var(--line); border-radius: 999px; background: color-mix(in srgb, var(--surface) 55%, transparent); font-family: var(--font-mono); font-size: 10px; font-weight: 500; color: var(--muted); letter-spacing: 0; }\n\n/* Chips */\n.chips { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; }\n.chip { display: inline-flex; align-items: center; gap: 5px; min-height: 24px; padding: 0 9px; border: 1px solid transparent; border-radius: 999px; font-size: 10.5px; font-weight: 550; line-height: 1; white-space: nowrap; }\n.chip.status { color: var(--green-deep); background: var(--green-soft); border-color: color-mix(in srgb, var(--green) 10%, transparent); }\n.chip.status::before { content: \"\"; width: 5px; height: 5px; border-radius: 50%; background: var(--green); }\n.chip.neutral { color: var(--ink-soft); background: var(--surface-soft); border-color: var(--line-soft); }\n.chip.demo { margin-left: auto; color: var(--faint); background: transparent; border: 1px dashed var(--line); font-weight: 500; }\n\n/* Overview */\n.spotlight {\n  position: relative; display: grid; grid-template-columns: minmax(0, 1fr) 192px; overflow: hidden;\n  background: var(--surface); border: 1px solid var(--line); border-radius: 22px; box-shadow: var(--shadow-card);\n}\n.spotlight::after {\n  content: \"\"; position: absolute; inset: 0; pointer-events: none;\n  background: radial-gradient(470px 230px at 100% 0%, color-mix(in srgb, var(--accent) 8%, transparent), transparent 70%);\n}\n.spotlight-main { position: relative; z-index: 1; padding: 28px 30px 26px; }\n.spotlight-main .chips { margin-bottom: 16px; }\n.spotlight h3 { margin: 0; font-family: var(--font-display); font-size: clamp(25px, 2.5vw, 31px); line-height: 1.15; font-weight: 660; letter-spacing: -0.03em; color: var(--ink); }\n.spotlight-desc { max-width: 55ch; margin: 10px 0 0; font-size: 13.5px; line-height: 1.68; color: var(--ink-soft); }\n.spotlight-foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 24px; }\n.path { display: inline-flex; align-items: center; gap: 7px; min-width: 0; font-family: var(--font-mono); font-size: 10.5px; line-height: 1.5; color: var(--muted); overflow-wrap: anywhere; }\n.path .ico { color: var(--faint); }\n.btn-primary { display: inline-flex; align-items: center; gap: 7px; height: 36px; padding: 0 14px; border-radius: 10px; background: var(--accent-btn); color: var(--on-accent); font-size: 12px; font-weight: 600; letter-spacing: 0.01em; white-space: nowrap; box-shadow: 0 9px 22px -14px color-mix(in srgb, var(--accent) 95%, transparent); transition: background 0.18s ease, transform 0.18s ease, box-shadow 0.18s ease; }\n.btn-primary:hover { background: var(--accent-strong); transform: translateY(-1px); box-shadow: 0 12px 26px -14px color-mix(in srgb, var(--accent) 90%, transparent); }\n.btn-primary .ico { transition: transform 0.18s ease; }\n.btn-primary:hover .ico { transform: translateX(2px); }\n.spotlight-aside { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; padding: 26px 24px; border-left: 1px solid var(--line-soft); background: linear-gradient(180deg, color-mix(in srgb, var(--surface) 78%, transparent), color-mix(in srgb, var(--surface) 30%, transparent)); }\n.progress-kicker { font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.12em; color: var(--muted); }\n.progress-number { display: flex; align-items: baseline; gap: 5px; margin-top: 8px; font-family: var(--font-display); font-size: 38px; line-height: 1; letter-spacing: -0.04em; font-weight: 650; color: var(--ink); }\n.progress-number span { font-family: var(--font-mono); font-size: 11px; font-weight: 500; letter-spacing: 0; color: var(--faint); }\n.progress-bars { display: flex; gap: 5px; margin-top: 15px; }\n.progress-bars i { flex: 1; height: 6px; border-radius: 99px; background: var(--track); }\n.progress-bars i.on { background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 65%, var(--surface))); }\n.progress-note { margin-top: 10px; font-size: 10.5px; color: var(--muted); }\n\n.overview-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 38px; margin-top: 35px; }\n.collection { min-width: 0; }\n.collection-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin-bottom: 6px; }\n.collection-head h3 { margin: 0; font-size: 14px; font-weight: 640; letter-spacing: -0.01em; color: var(--ink); }\n.collection-head span { font-family: var(--font-mono); font-size: 10px; color: var(--faint); }\n.collection-head .collection-all { display: inline-flex; align-items: center; flex: none; gap: 4px; margin-top: 0; padding: 0; font-size: 10.5px; line-height: 1.6; white-space: nowrap; }\n.collection-head .collection-all .ico { color: currentColor; }\n.doc-list { display: flex; flex-direction: column; border-bottom: 1px solid var(--line-soft); }\n.doc-row { display: flex; align-items: center; gap: 11px; width: 100%; padding: 12px 2px; border-top: 1px solid var(--line-soft); text-align: left; transition: background 0.18s ease; }\n.doc-row:hover { background: color-mix(in srgb, var(--surface) 45%, transparent); }\n.doc-ico { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border: 1px solid var(--line-soft); border-radius: 10px; background: color-mix(in srgb, var(--surface) 72%, transparent); color: var(--muted); transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease; }\n.doc-row:hover .doc-ico { color: var(--accent); background: var(--accent-soft); border-color: var(--accent-line); }\n.doc-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }\n.doc-title { font-size: 13px; font-weight: 600; line-height: 1.45; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.doc-sub { font-size: 11px; line-height: 1.5; color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\n.doc-meta { flex: none; font-family: var(--font-mono); font-size: 10px; color: var(--faint); white-space: nowrap; }\n.doc-arrow { flex: none; color: var(--faint); transition: color 0.18s ease, transform 0.18s ease; }\n.doc-row:hover .doc-arrow { color: var(--accent); transform: translateX(2px); }\n.flow-link { display: flex; align-items: center; gap: 13px; width: 100%; margin-top: 32px; padding: 13px 16px; border: 1px solid var(--accent-line); border-radius: 16px; background: linear-gradient(95deg, var(--accent-soft) 0%, color-mix(in srgb, var(--surface) 70%, transparent) 72%); text-align: left; transition: border-color 0.18s ease, box-shadow 0.18s ease; }\n.flow-link:hover { border-color: var(--accent-line); box-shadow: 0 12px 30px -24px color-mix(in srgb, var(--accent) 65%, transparent); }\n.flow-icon { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 11px; background: var(--surface); color: var(--accent); box-shadow: 0 1px 3px color-mix(in srgb, var(--ink) 6%, transparent); }\n.flow-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; }\n.flow-copy .eyebrow { margin: 0; font-size: 9px; color: var(--accent-strong); }\n.flow-copy strong { font-size: 12.5px; line-height: 1.55; font-weight: 600; color: var(--ink); }\n.flow-cta { display: inline-flex; align-items: center; gap: 5px; flex: none; font-size: 11px; font-weight: 600; color: var(--accent-strong); white-space: nowrap; }\n\n/* Change detail */\n.crumbs { display: flex; align-items: center; flex-wrap: wrap; gap: 7px; margin-bottom: 20px; font-family: var(--font-mono); font-size: 10.5px; line-height: 1.5; color: var(--faint); }\n.crumb-btn { color: var(--muted); transition: color 0.18s ease; }\n.crumb-btn:hover { color: var(--accent-strong); }\n.crumb-sep { color: var(--faint); }\n.crumb-current { color: var(--faint); overflow-wrap: anywhere; }\n.detail-head .chips { margin-bottom: 14px; }\n.detail-head .section-title { font-size: clamp(27px, 2.7vw, 32px); }\n.detail-desc { max-width: 64ch; margin: 10px 0 0; font-size: 13.5px; line-height: 1.68; color: var(--ink-soft); }\n.doc-tabbar-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin-top: 23px; margin-bottom: 12px; }\n.segmented { display: inline-flex; align-items: center; gap: 2px; max-width: 100%; padding: 3px; border-radius: 12px; background: var(--track); overflow-x: auto; scrollbar-width: none; }\n.segmented::-webkit-scrollbar { display: none; }\n.seg-btn { display: inline-flex; align-items: center; gap: 6px; min-height: 30px; padding: 0 12px; border-radius: 9px; font-size: 12px; font-weight: 550; color: var(--muted); white-space: nowrap; transition: color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease; }\n.seg-btn:hover { color: var(--ink); }\n.seg-btn[aria-selected=\"true\"] { color: var(--ink); font-weight: 600; background: var(--surface); box-shadow: 0 1px 3px color-mix(in srgb, var(--ink) 10%, transparent); }\n.seg-count { font-family: var(--font-mono); font-size: 9.5px; font-weight: 500; color: var(--faint); }\n.seg-btn[aria-selected=\"true\"] .seg-count { color: var(--accent-strong); }\n.tab-note { display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; color: var(--faint); }\n.doc-card { margin-top: 15px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); box-shadow: 0 18px 42px -38px color-mix(in srgb, var(--ink) 32%, transparent); }\n.doc-inner { padding: 30px 38px 32px; }\n.doc-path-row { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; margin-bottom: 13px; }\n.doc-path { font-family: var(--font-mono); font-size: 10px; line-height: 1.5; color: var(--faint); overflow-wrap: anywhere; }\n.doc-card h3 { margin: 0 0 12px; font-family: var(--font-display); font-size: 22px; line-height: 1.25; font-weight: 650; letter-spacing: -0.025em; color: var(--ink); }\n.doc-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 0; margin: -2px 0 21px; font-size: 10.5px; color: var(--muted); }\n.doc-meta span + span::before { content: \"·\"; margin: 0 8px; color: var(--faint); }\n.doc-card h4 { display: flex; align-items: center; gap: 8px; margin: 25px 0 8px; font-size: 13.5px; font-weight: 650; line-height: 1.4; color: var(--ink); }\n.doc-card h4::before { content: \"\"; width: 4px; height: 4px; border-radius: 50%; background: var(--accent); flex: none; }\n.doc-card p { max-width: 72ch; margin: 0; font-size: 13px; line-height: 1.8; color: var(--ink-soft); }\n.doc-card p + p { margin-top: 9px; }\n.doc-cols { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px; margin-top: 3px; }\n.doc-subhead { margin: 0 0 5px; font-size: 10px; font-weight: 650; font-family: var(--font-mono); letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }\n.clean-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\n.clean-list li { position: relative; padding-left: 14px; font-size: 12.5px; line-height: 1.65; color: var(--ink-soft); }\n.clean-list li::before { content: \"\"; position: absolute; left: 1px; top: 0.74em; width: 4px; height: 4px; border-radius: 50%; background: var(--faint); }\n.clean-list.not li::before { border-radius: 1px; background: var(--faint); }\n.check-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 7px; }\n.check-list li { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; line-height: 1.65; color: var(--ink-soft); }\n.check-list .ico { margin-top: 4px; color: var(--green); }\n.doc-footnote { display: flex; align-items: flex-start; gap: 6px; margin-top: 25px; padding-top: 13px; border-top: 1px solid var(--line-soft); font-size: 10px; line-height: 1.6; color: var(--faint); }\n.doc-footnote .ico { margin-top: 2px; color: var(--faint); }\n.reader-intro { max-width: 66ch; margin: 0 0 4px; padding-left: 15px; border-left: 2px solid var(--accent); font-size: 12.5px; line-height: 1.72; color: var(--ink-soft); }\n.req-list { display: flex; flex-direction: column; margin-top: 5px; }\n.req { display: grid; grid-template-columns: 38px minmax(0, 1fr); gap: 13px; padding: 15px 0; border-top: 1px solid var(--line-soft); }\n.req:first-child { border-top: 0; padding-top: 7px; }\n.req-id { display: grid; place-items: center; width: 34px; height: 25px; border-radius: 7px; background: var(--accent-soft); color: var(--accent-strong); font-family: var(--font-mono); font-size: 10px; font-weight: 600; letter-spacing: 0.02em; }\n.req h5 { margin: 1px 0 4px; font-size: 13px; line-height: 1.45; font-weight: 600; color: var(--ink); }\n.req p { margin: 0; max-width: 68ch; font-size: 12px; line-height: 1.72; color: var(--muted); }\n.task-summary { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin: 0 0 15px; }\n.task-summary-text { font-size: 11px; color: var(--muted); white-space: nowrap; }\n.task-summary-text strong { font-family: var(--font-display); font-size: 17px; font-weight: 650; color: var(--ink); }\n.task-bar { flex: 1; min-width: 120px; height: 5px; border-radius: 99px; background: var(--track); overflow: hidden; }\n.task-bar i { display: block; width: 66.666%; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--accent), color-mix(in srgb, var(--accent) 65%, var(--surface))); }\n.readonly-tag { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; color: var(--faint); white-space: nowrap; }\n.task-list { display: flex; flex-direction: column; }\n.task { display: grid; grid-template-columns: 17px minmax(0, 1fr); gap: 10px; padding: 11px 0; border-top: 1px solid var(--line-soft); }\n.task:first-child { border-top: 0; padding-top: 1px; }\n.task-box { display: grid; place-items: center; width: 16px; height: 16px; margin-top: 3px; border: 1.5px solid var(--line-strong); border-radius: 5px; background: var(--surface); color: var(--on-accent); }\n.task.done .task-box { border-color: var(--accent); background: var(--accent); }\n.task-text { display: block; font-size: 12.5px; line-height: 1.6; color: var(--ink); }\n.task.done .task-text { color: var(--ink-soft); }\n.task-code { font-family: var(--font-mono); font-size: 10px; letter-spacing: 0.01em; color: var(--muted); margin-right: 3px; }\n.req-badge { display: inline-block; margin-right: 3px; padding: 1px 5px; border-radius: 5px; background: var(--surface-soft); color: var(--muted); font-family: var(--font-mono); font-size: 9px; vertical-align: 1px; }\n.task-verify { display: block; margin-top: 3px; font-size: 10px; line-height: 1.55; color: var(--faint); }\n.next-step { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; margin: 16px 0 0; font-size: 12.5px; line-height: 1.5; }\n.next-step-label { display: inline-flex; align-items: center; height: 22px; padding: 0 9px; border-radius: 999px; background: var(--accent-soft); border: 1px solid var(--accent-line); color: var(--accent-strong); font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.08em; }\n.next-step-text { font-weight: 600; color: var(--ink); }\n.task-meta { display: block; margin-top: 3px; font-family: var(--font-mono); font-size: 9.5px; line-height: 1.5; color: var(--muted); }\n.task-meta b { font-weight: 600; color: var(--ink-soft); }\n\n/* Library: specs and archive */\n.library { display: grid; grid-template-columns: 230px minmax(0, 1fr); gap: 24px; align-items: start; }\n.index-panel { min-width: 0; }\n.index-head { display: flex; align-items: center; justify-content: space-between; padding: 0 4px 8px; font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--faint); }\n.index-list { display: flex; flex-direction: column; gap: 7px; }\n.index-item { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; width: 100%; padding: 13px 13px 12px; border: 1px solid transparent; border-radius: 14px; text-align: left; transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease; }\n.index-item:hover { background: color-mix(in srgb, var(--surface) 55%, transparent); }\n.index-item[aria-selected=\"true\"] { background: var(--surface); border-color: var(--line); box-shadow: 0 12px 30px -27px color-mix(in srgb, var(--ink) 40%, transparent); }\n.index-kicker { font-family: var(--font-mono); font-size: 9px; font-weight: 600; line-height: 1.5; letter-spacing: 0.1em; text-transform: uppercase; color: var(--faint); }\n.index-item[aria-selected=\"true\"] .index-kicker { color: var(--accent-strong); }\n.index-item strong { font-size: 12.5px; line-height: 1.4; font-weight: 600; color: var(--ink-soft); }\n.index-item[aria-selected=\"true\"] strong { color: var(--ink); }\n.index-file { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--font-mono); font-size: 9.5px; line-height: 1.5; color: var(--faint); }\n.index-foot { display: inline-flex; align-items: center; min-height: 20px; margin-top: 2px; font-size: 10px; line-height: 1.5; color: var(--muted); }\n.library-reader { min-width: 0; }\n.library-reader .doc-card { margin-top: 0; }\n\n/* Flow view */\n.flow-hero { max-width: 760px; }\n.flow-hero h2 { margin: 0; font-family: var(--font-display); font-size: clamp(29px, 3vw, 40px); line-height: 1.18; letter-spacing: -0.035em; font-weight: 660; color: var(--ink); }\n.flow-hero h2 span { color: var(--accent-strong); }\n.flow-hero > p:last-child { max-width: 58ch; margin: 13px 0 0; font-size: 13px; line-height: 1.7; color: var(--muted); }\n.timeline-wrap { margin-top: 27px; padding: 5px 2px 6px; overflow-x: auto; scrollbar-width: none; }\n.timeline-wrap::-webkit-scrollbar { display: none; }\n.timeline { list-style: none; position: relative; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(104px, 1fr); min-width: 760px; margin: 0; padding: 0; }\n.timeline::before { content: \"\"; position: absolute; top: 8px; left: 7px; right: 12px; height: 1px; background: linear-gradient(90deg, var(--line) 0%, var(--accent-line) 55%, var(--line) 100%); }\n.tl-node { position: relative; padding: 32px 10px 2px 0; }\n.tl-dot { position: absolute; top: 1px; left: 0; width: 15px; height: 15px; border: 2px solid var(--line-strong); border-radius: 50%; background: var(--surface); box-shadow: 0 0 0 4px var(--bg); }\n.tl-node.is-gate .tl-dot { border-radius: 4px; border-color: var(--accent); background: var(--accent-soft); transform: rotate(45deg); }\n.tl-index { display: block; margin-bottom: 5px; font-family: var(--font-mono); font-size: 9px; font-weight: 600; line-height: 1.4; letter-spacing: 0.08em; text-transform: uppercase; color: var(--faint); }\n.tl-node.is-gate .tl-index { color: var(--accent-strong); }\n.tl-node strong { display: block; font-size: 12px; line-height: 1.42; font-weight: 600; color: var(--ink); }\n.tl-node small { display: block; margin-top: 4px; font-size: 10px; line-height: 1.55; color: var(--faint); }\n.flow-grid { display: grid; grid-template-columns: minmax(0, 1.13fr) minmax(0, 0.87fr); gap: 32px; align-items: start; margin-top: 35px; }\n.flow-section { min-width: 0; }\n.flow-section > h3 { margin: 0 0 11px; font-size: 13.5px; font-weight: 650; color: var(--ink); }\n.level-stack { display: flex; flex-direction: column; border-top: 1px solid var(--line-soft); }\n.level-row { display: grid; grid-template-columns: 38px minmax(0, 1fr); gap: 13px; align-items: start; padding: 14px 0; border-bottom: 1px solid var(--line-soft); }\n.level-mark { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 11px; background: color-mix(in srgb, var(--surface) 70%, transparent); color: var(--ink-soft); font-family: var(--font-display); font-size: 16px; font-weight: 700; }\n.level-row.is-default .level-mark { border-color: var(--accent-btn); background: var(--accent-btn); color: var(--on-accent); box-shadow: 0 10px 20px -13px color-mix(in srgb, var(--accent) 85%, transparent); }\n.level-main strong { display: inline-flex; align-items: center; flex-wrap: wrap; gap: 7px; font-size: 12.5px; font-weight: 600; color: var(--ink); }\n.badge-default { display: inline-flex; align-items: center; min-height: 19px; padding: 0 6px; border-radius: 999px; background: var(--accent-soft); color: var(--accent-strong); font-size: 9px; font-weight: 600; letter-spacing: 0.04em; }\n.level-main p { margin: 3px 0 0; font-size: 11.5px; line-height: 1.65; color: var(--muted); }\n.level-out { display: block; margin-top: 2px; font-family: var(--font-mono); font-size: 9.5px; color: var(--faint); }\n.roadmap { display: flex; flex-direction: column; border-top: 1px solid var(--line-soft); }\n.road { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 14px 0; border-bottom: 1px solid var(--line-soft); }\n.road-version { font-family: var(--font-mono); font-size: 10px; font-weight: 600; color: var(--muted); }\n.road strong { display: block; font-size: 11.5px; font-weight: 600; line-height: 1.5; color: var(--ink-soft); }\n.road small { display: block; margin-top: 2px; font-size: 10px; line-height: 1.55; color: var(--faint); }\n.road-state { display: inline-flex; align-items: center; padding: 2px 8px; border: 1px solid var(--line); border-radius: 999px; background: color-mix(in srgb, var(--surface) 55%, transparent); font-size: 9px; line-height: 1.6; color: var(--faint); white-space: nowrap; }\n.road-state.done { border-color: color-mix(in srgb, var(--green) 10%, transparent); background: var(--green-soft); color: var(--green-deep); }\n.flow-source { margin: 24px 0 0; font-size: 10px; line-height: 1.6; color: var(--faint); }\n.flow-source code { color: var(--muted); }\n\n/* Global footer */\n.footnote { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px 14px; margin-top: 28px; padding-top: 15px; border-top: 1px solid var(--line); font-size: 10px; line-height: 1.65; color: var(--faint); }\n\n/* Toast */\n.toast { position: fixed; left: 50%; bottom: 26px; z-index: 50; display: inline-flex; align-items: center; gap: 8px; max-width: calc(100vw - 32px); padding: 9px 15px; border-radius: 999px; background: var(--ink); color: var(--bg); font-size: 11.5px; line-height: 1.5; box-shadow: 0 16px 36px -12px color-mix(in srgb, var(--ink) 55%, transparent); opacity: 0; transform: translate(-50%, 10px); pointer-events: none; transition: opacity 0.22s ease, transform 0.22s ease; }\n.toast.is-visible { opacity: 1; transform: translate(-50%, 0); }\n.toast-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }\n\n/* Responsive */\n@media (max-width: 1020px) {\n  .workspace { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr); gap: 20px; }\n  .rail { position: static; padding-top: 0; overflow: visible; }\n  .rail-label { display: none; }\n  .rail-nav { flex-direction: row; flex-wrap: nowrap; gap: 6px; padding: 2px 0 4px; overflow-x: auto; scrollbar-width: none; }\n  .rail-nav::-webkit-scrollbar { display: none; }\n  .rail-btn { width: auto; flex: none; min-height: 34px; padding: 0 11px; border: 1px solid var(--line-soft); background: color-mix(in srgb, var(--surface) 38%, transparent); }\n  .rail-btn.is-active { border-color: var(--line); box-shadow: none; }\n  .rail-note { display: none; }\n  .library { grid-template-columns: 1fr; gap: 14px; }\n  .index-head { padding: 0 0 6px; }\n  .index-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }\n  .index-item { padding: 11px 12px 10px; border-color: var(--line-soft); background: color-mix(in srgb, var(--surface) 42%, transparent); }\n  .index-item[aria-selected=\"true\"] { border-color: var(--line); background: var(--surface); }\n}\n@media (max-width: 860px) {\n  .overview-grid { grid-template-columns: 1fr; gap: 26px; }\n  .flow-grid { grid-template-columns: 1fr; gap: 26px; }\n  .section-desc { max-width: none; text-align: left; }\n}\n@media (max-width: 640px) {\n  .chrome-inner { padding: 0 18px; }\n  .shell { padding: 22px 18px 36px; }\n  .brand-name { display: none; }\n  .chrome-top { gap: 10px; }\n  .session-ctx { margin-left: 0; padding-left: 0; border-left: 0; }\n  .session-slash { display: none; }\n  .chrome-side { gap: 8px; }\n  .view-tabs { height: 38px; margin-left: -8px; gap: 0; }\n  .view-tab { padding: 0 10px; font-size: 12.5px; }\n  .view-tab[aria-selected=\"true\"]::after { left: 10px; right: 10px; }\n  .view-tab-meta { font-size: 9.5px; gap: 4px; }\n  .project-head { align-items: flex-start; gap: 15px; margin-bottom: 23px; }\n  .project-side { width: 100%; justify-content: flex-start; }\n  .read-state { min-height: 30px; font-size: 10.5px; }\n  .refresh { width: 30px; height: 30px; }\n  .section-title { font-size: 23px; }\n  .section-head--page { margin-bottom: 20px; }\n  .spotlight { grid-template-columns: 1fr; }\n  .spotlight-main { padding: 22px 20px 22px; }\n  .spotlight::after { background: radial-gradient(360px 190px at 95% 0%, color-mix(in srgb, var(--accent) 7%, transparent), transparent 70%); }\n  .spotlight h3 { font-size: 26px; }\n  .spotlight-foot { margin-top: 20px; align-items: flex-start; }\n  .spotlight-aside { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: 17px; row-gap: 7px; padding: 16px 20px 18px; border-top: 1px solid var(--line-soft); border-left: 0; background: color-mix(in srgb, var(--surface) 65%, transparent); }\n  .progress-kicker { grid-column: 1 / -1; }\n  .progress-number { margin-top: 0; font-size: 30px; }\n  .progress-bars { margin-top: 0; }\n  .progress-note { grid-column: 1 / -1; margin-top: 0; }\n  .chip.demo { margin-left: 0; }\n  .doc-title { white-space: normal; }\n  .doc-meta { display: none; }\n  .doc-row { padding: 11px 1px; gap: 10px; }\n  .doc-ico { width: 33px; height: 33px; border-radius: 9px; }\n  .flow-link { align-items: flex-start; gap: 11px; padding: 12px 13px; margin-top: 26px; }\n  .flow-cta { align-self: center; font-size: 10px; }\n  .flow-cta .ico { display: none; }\n  .crumb-current { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .doc-tabbar-row { align-items: flex-start; margin-top: 20px; }\n  .tab-note { display: none; }\n  .doc-inner { padding: 22px 18px 24px; }\n  .doc-card h3 { font-size: 20px; }\n  .doc-card h4 { margin-top: 22px; }\n  .doc-cols { grid-template-columns: 1fr; gap: 17px; }\n  .req { grid-template-columns: 34px minmax(0, 1fr); gap: 10px; }\n  .req-id { width: 31px; height: 24px; }\n  .flow-hero h2 { font-size: 30px; }\n  .flow-grid { margin-top: 28px; }\n  .index-kicker, .index-file { display: none; }\n  .index-item { min-height: 74px; justify-content: center; }\n  .index-foot { margin-top: 0; }\n  .library-reader .doc-card { margin-top: 4px; }\n  .footnote { flex-direction: column; margin-top: 24px; }\n}\n@media (max-width: 420px) {\n  .doc-path { font-size: 9.5px; }\n  .doc-meta span + span::before { margin: 0 6px; }\n  .flow-link .flow-icon { width: 30px; height: 30px; border-radius: 9px; }\n  .road { grid-template-columns: 34px minmax(0, 1fr); }\n  .road-state { grid-column: 2; justify-self: start; margin-top: -5px; }\n}\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }\n}\n\n\n/* Plugin additions: read-only view states and rendered Markdown */\n.state-wrap { max-width: 760px; margin: 20px auto 0; }\n.state-card { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 44px 30px 42px; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow-card); text-align: center; }\n.state-icon { display: grid; place-items: center; width: 46px; height: 46px; border-radius: 14px; background: var(--accent-soft); color: var(--accent-strong); margin-bottom: 3px; }\n.state-title { margin: 0; font-family: var(--font-display); font-size: 23px; line-height: 1.3; font-weight: 650; letter-spacing: -0.025em; color: var(--ink); }\n.state-desc { max-width: 48ch; margin: 0; font-size: 12.5px; line-height: 1.75; color: var(--muted); }\n.state-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; margin-top: 9px; }\n.state-code { margin: 2px 0 0; font-family: var(--font-mono); font-size: 10px; color: var(--faint); }\n.notice { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 0 0 16px; padding: 10px 13px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface-soft); font-size: 11px; line-height: 1.6; color: var(--muted); }\n.notice strong { color: var(--ink-soft); font-weight: 600; }\n.notice .text-link { color: var(--accent-strong); font-size: 11px; text-decoration: underline; text-underline-offset: 2px; }\n.collection-empty { margin: 0; padding: 14px 2px; border-top: 1px solid var(--line-soft); border-bottom: 1px solid var(--line-soft); font-size: 12px; line-height: 1.7; color: var(--faint); }\n.more-link { display: inline-flex; align-items: center; gap: 4px; margin-top: 13px; font-size: 11px; font-weight: 600; color: var(--accent-strong); }\n.more-link:hover { text-decoration: underline; text-underline-offset: 2px; }\n.loading-card { display: flex; align-items: center; justify-content: center; min-height: 210px; border: 1px solid var(--line-soft); border-radius: 20px; background: var(--surface-soft); color: var(--muted); font-size: 12px; }\n.loading-card::before { content: \"\"; width: 12px; height: 12px; margin-right: 9px; border: 2px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: sddw-spin 0.8s linear infinite; }\n.error-card { border-color: var(--line); }\n.btn-ghost { display: inline-flex; align-items: center; height: 34px; padding: 0 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface); color: var(--ink-soft); font-size: 12px; font-weight: 600; }\n.btn-ghost:hover { border-color: var(--accent-line); color: var(--accent-strong); }\n.doc-md > :first-child { margin-top: 0; }\n.md h1, .md h2, .md h3, .md h4, .md h5 { margin: 24px 0 8px; line-height: 1.45; font-weight: 650; color: var(--ink); }\n.md h1 { font-family: var(--font-display); font-size: 21px; letter-spacing: -0.02em; }\n.md h2 { display: flex; align-items: center; gap: 8px; font-size: 13.5px; }\n.md h2::before { content: \"\"; width: 4px; height: 4px; border-radius: 50%; background: var(--accent); flex: none; }\n.md h3 { font-size: 14px; }\n.md h4, .md h5 { font-size: 13px; }\n.md p { max-width: 72ch; margin: 0; font-size: 13px; line-height: 1.8; color: var(--ink-soft); }\n.md p + p { margin-top: 9px; }\n.doc-md p { max-width: none; }\n.md ul, .md ol { margin: 8px 0 0; padding-left: 1.35em; font-size: 12.5px; line-height: 1.72; color: var(--ink-soft); }\n.md li { margin: 2px 0; padding-left: 1px; }\n.md li > p { margin: 0; font-size: inherit; line-height: inherit; color: inherit; }\n.md li > ul, .md li > ol { margin-top: 2px; }\n.md blockquote { margin: 12px 0; padding: 3px 0 3px 14px; border-left: 2px solid var(--accent); font-size: 12.5px; line-height: 1.72; color: var(--ink-soft); }\n.md blockquote p { font-size: inherit; line-height: inherit; color: inherit; }\n.md code { font-family: var(--font-mono); font-size: 0.92em; }\n.md :not(pre) > code { padding: 1px 5px; border: 1px solid var(--line-soft); border-radius: 5px; background: var(--surface-soft); color: var(--ink-soft); }\n.md pre { margin: 12px 0 0; padding: 13px 14px; overflow-x: auto; border: 1px solid var(--line-soft); border-radius: 11px; background: var(--surface-soft); color: var(--ink-soft); font-family: var(--font-mono); font-size: 11px; line-height: 1.65; }\n.md pre code { font-size: inherit; white-space: pre; }\n.md a { color: var(--accent-strong); text-decoration: underline; text-underline-offset: 2px; }\n.md hr { height: 1px; margin: 20px 0; border: 0; background: var(--line-soft); }\n.md table { width: 100%; margin: 12px 0 0; border-collapse: collapse; font-size: 11.5px; line-height: 1.65; color: var(--ink-soft); }\n.md th, .md td { padding: 8px 10px; border-bottom: 1px solid var(--line-soft); text-align: left; vertical-align: top; }\n.md th { font-weight: 600; color: var(--ink); background: var(--surface-soft); }\n.md-check { display: inline-block; min-width: 16px; font-family: var(--font-mono); color: var(--muted); }\n.md td code, .md th code { font-size: 0.94em; }\n.task-md { margin-top: 0; }\n.doc-card .md h2:first-child, .doc-card .md h3:first-child { margin-top: 20px; }\n.raw-docs { margin-top: 28px; display: flex; flex-direction: column; gap: 12px; }\n.raw-docs > h3 { margin: 0; font-family: var(--font-display); font-size: 19px; font-weight: 650; letter-spacing: -0.02em; color: var(--ink); }\n.raw-docs details { border: 1px solid var(--line); border-radius: 16px; background: var(--surface); }\n.raw-docs summary { padding: 13px 16px; cursor: pointer; font-size: 12.5px; font-weight: 600; color: var(--ink-soft); }\n.raw-docs details[open] summary { border-bottom: 1px solid var(--line-soft); }\n.raw-docs .raw-inner { padding: 18px 20px 22px; }\n.raw-docs .doc-path-row { margin-bottom: 8px; }\n.raw-docs .md h2 { margin-top: 18px; }\n.raw-docs .md h3 { margin-top: 17px; }\n.raw-docs .md h4 { margin-top: 15px; }\n.raw-docs .md p, .raw-docs .md li { font-size: 12px; }\n.raw-docs .md p { line-height: 1.72; max-width: none; }\n.raw-docs .md ul, .raw-docs .md ol { font-size: 12px; }\n.raw-docs .md table { font-size: 11px; }\n.raw-docs .md th, .raw-docs .md td { padding: 6px 8px; }\n.overview-empty { padding: 24px 24px 22px; border: 1px solid var(--line-soft); border-radius: 18px; background: var(--surface-soft); color: var(--muted); font-size: 12.5px; line-height: 1.7; }\n.overview-empty strong { display: block; margin-bottom: 3px; color: var(--ink-soft); font-weight: 600; }\n.flow-absent { margin-top: 24px; padding: 16px 18px; border: 1px dashed var(--line); border-radius: 16px; font-size: 12px; line-height: 1.7; color: var(--muted); }\n.flow-absent code { color: var(--ink-soft); }\n.overview-more { margin-top: 16px; }\n.changes-list { margin-top: 22px; }\n.doc-more { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 20px; padding-top: 14px; border-top: 1px dashed var(--line); font-size: 10.5px; line-height: 1.6; color: var(--faint); }\n.all-link { align-self: flex-start; margin-top: 10px; padding: 4px 2px; font-size: 11px; font-weight: 600; color: var(--accent-strong); }\n.all-link:hover { text-decoration: underline; text-underline-offset: 2px; }\n@media (prefers-reduced-motion: reduce) {\n  .sddw, .sddw *, .sddw *::before, .sddw *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }\n}\n\n/* Top navigation redesign: project brand, tabs above the reading panel, and a\n * compact document outline beside Markdown readers. */\n.shell { padding: 20px 40px 38px; }\n.project-head { align-items: center; justify-content: flex-start; gap: 12px 24px; margin-bottom: 12px; }\n.project-head .eyebrow { margin: 0 0 4px; }\n.project-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }\n.project-brand-text { min-width: 0; }\n.brand-logo { display: block; flex: none; width: 36px; height: 36px; filter: drop-shadow(0 7px 14px rgba(47, 83, 183, 0.2)); }\n.project-path { margin-top: 5px; }\n.top-tabs { display: flex; align-items: center; gap: 2px; min-width: 0; margin-right: auto; padding: 3px; border: 1px solid var(--line); border-radius: 12px; background: color-mix(in srgb, var(--surface) 50%, transparent); overflow-x: auto; scrollbar-width: none; }\n.top-tabs::-webkit-scrollbar { display: none; }\n.top-tab { position: relative; display: inline-flex; flex: 0 0 auto; align-items: center; gap: 7px; height: 30px; padding: 0 12px; color: var(--muted); font-size: 12.5px; font-weight: 530; white-space: nowrap; border: 1px solid transparent; border-radius: 8px; transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease; }\n.top-tab .ico { width: 14px; height: 14px; color: var(--faint); transition: color 0.18s ease; }\n.top-tab:hover { color: var(--ink); background: color-mix(in srgb, var(--surface) 56%, transparent); }\n.top-tab.is-active { color: var(--ink); font-weight: 640; background: var(--surface); z-index: 1; box-shadow: 0 1px 4px color-mix(in srgb, var(--ink) 14%, transparent); }\n.top-tab.is-active .ico { color: var(--accent); }\n.top-tab .tab-count { font-family: var(--font-mono); font-size: 10px; line-height: 1; padding: 3px 6px; border-radius: 999px; background: color-mix(in srgb, var(--ink) 9%, transparent); color: var(--muted); }\n.top-tab.is-active .tab-count { background: var(--accent-soft); color: var(--accent-strong); }\n.tabs-shell { display: flex; flex-direction: column; flex: 1 1 0; min-height: 0; min-width: 0; }\n.tab-panel { display: flex; flex-direction: column; flex: 1 1 0; min-width: 0; min-height: 0; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: 20px 30px 26px; box-shadow: var(--shadow-card); }\n.tab-panel > .view { flex: none; }\n\n.doc-layout { display: grid; grid-template-columns: minmax(0, 1fr) 162px; gap: 26px; align-items: start; margin-top: 14px; }\n.doc-layout .doc-card { margin-top: 0; }\n.doc-toc { position: sticky; top: 0; z-index: 1; min-width: 0; padding-left: 17px; border-left: 1px solid var(--line-soft); background: var(--surface); }\n.toc-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; color: var(--faint); font-family: var(--font-mono); font-size: 9.5px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; }\n.toc-count, .toc-mobile-count { color: var(--faint); font-size: 9.5px; font-weight: 400; letter-spacing: 0; text-transform: none; }\n.toc-list { display: flex; flex-direction: column; gap: 1px; margin-left: 1px; border-left: 1px solid var(--line); }\n.toc-link { display: block; width: 100%; padding: 6px 0 6px 11px; margin-left: -1px; border-left: 2px solid transparent; color: var(--muted); font-size: 10.5px; line-height: 1.55; text-align: left; overflow-wrap: anywhere; transition: color 0.16s ease, border-color 0.16s ease; }\n.toc-link:hover { color: var(--ink); }\n.toc-link.is-current { border-left-color: var(--accent); color: var(--ink); font-weight: 600; }\n.toc-top { display: inline-flex; align-items: center; gap: 4px; margin-top: 13px; color: var(--faint); font-size: 10px; }\n.toc-top:hover { color: var(--accent-strong); }\n.toc-top .ico { width: 12px; height: 12px; }\n.toc-mobile { display: none; margin-bottom: 10px; border: 1px solid var(--line-soft); border-radius: 10px; background: var(--surface); }\n.toc-mobile summary { display: flex; align-items: center; gap: 7px; padding: 10px 12px; color: var(--ink-soft); font-size: 11.5px; font-weight: 560; cursor: pointer; list-style: none; }\n.toc-mobile summary::-webkit-details-marker { display: none; }\n.toc-mobile summary::before { content: \"▸\"; color: var(--accent); font-size: 11px; }\n.toc-mobile[open] summary::before { content: \"▾\"; }\n.toc-mobile .toc-list { margin: 0 12px 12px; }\n.toc-mobile .toc-mobile-count { margin-left: auto; }\n.doc-card h2 { scroll-margin-top: 12px; }\n\n.library-layout { display: grid; grid-template-columns: 230px minmax(0, 1fr) 162px; grid-template-areas: \"index stage toc\"; gap: 24px; align-items: start; }\n.library-layout > .index-panel { grid-area: index; }\n.library-layout > .doc-stage { grid-area: stage; min-width: 0; }\n.library-layout > .doc-toc { grid-area: toc; }\n.library-layout .library-reader .doc-card { margin-top: 0; }\n\n@media (min-width: 1121px) {\n  .library-layout > .index-panel { position: sticky; top: 0; z-index: 1; display: flex; flex-direction: column; max-height: var(--sdd-index-max, 100%); background: var(--surface); }\n  .library-layout > .index-panel > .index-head { flex: none; }\n  .library-layout > .index-panel > .index-list { flex: 1 1 auto; min-height: 0; margin: -5px; padding: 5px; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; }\n}\n\n@media (max-width: 1120px) {\n  .shell { padding-left: 28px; padding-right: 28px; }\n  .library-layout { grid-template-columns: minmax(0, 1fr) 162px; grid-template-areas: \"index index\" \"stage toc\"; row-gap: 17px; }\n  .library-layout .index-head { padding-bottom: 0; }\n  .library-layout .index-list { flex-direction: row; gap: 7px; padding-bottom: 3px; overflow-x: auto; scrollbar-width: none; }\n  .library-layout .index-list::-webkit-scrollbar { display: none; }\n  .library-layout .index-item { flex: 0 0 auto; width: auto; min-width: 178px; max-width: 250px; border-color: var(--line-soft); background: color-mix(in srgb, var(--surface) 44%, transparent); padding: 9px 12px; }\n}\n@media (max-width: 900px) {\n  .doc-toc { display: none; }\n  .toc-mobile { display: block; }\n  .doc-layout { grid-template-columns: minmax(0, 1fr); gap: 0; }\n  .library-layout { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"index\" \"stage\"; row-gap: 14px; }\n}\n@media (max-width: 720px) {\n  .shell { padding: 14px 20px 30px; }\n  .project-head { align-items: flex-start; gap: 12px 16px; }\n  .top-tabs { width: 100%; margin-right: 0; box-sizing: border-box; }\n  .top-tab { flex: 1 1 0; justify-content: center; padding: 0 10px; height: 32px; font-size: 12px; gap: 5px; }\n  .tab-panel { padding: 16px 20px 22px; border-radius: 16px; }\n  .tab-note { display: none; }\n  .section-head { flex-direction: column; align-items: flex-start; gap: 6px; margin-bottom: 10px; }\n  .section-head h2 { font-size: 22px; }\n  .section-desc { text-align: left; max-width: 55ch; }\n  .flow-grid { margin-top: 24px; }\n}\n@media (max-width: 520px) {\n  .shell { padding: 14px 16px 26px; }\n  .tab-panel { padding: 15px 14px 20px; border-radius: 14px; }\n  .top-tab { padding: 0 6px; font-size: 12px; gap: 4px; }\n  .top-tab .ico { display: none; }\n  .top-tab .tab-count { font-size: 9px; padding: 3px 5px; }\n  .section-head h2 { font-size: 21px; }\n}\n\n/* SDD Flow kit: bundled rules and templates, available before any sdd/ data exists. */\n.missing-kit { flex: none; width: 100%; margin: 16px auto 0; border: 1px solid var(--line); border-radius: 14px; background: var(--surface); overflow: hidden; }\n.missing-kit > summary { display: flex; align-items: center; gap: 8px; padding: 12px 16px; color: var(--ink-soft); font-size: 12.5px; font-weight: 600; cursor: pointer; list-style: none; }\n.missing-kit > summary::-webkit-details-marker { display: none; }\n.missing-kit > summary::before { content: \"▸\"; color: var(--accent); font-size: 11px; }\n.missing-kit[open] > summary::before { content: \"▾\"; }\n.missing-kit-body { padding: 0 16px 15px; border-top: 1px solid var(--line-soft); }\n.kit-section { margin: 18px 0 4px; }\n.kit-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }\n.kit-title { margin: 2px 0 0; font-family: var(--font-display); font-size: 20px; line-height: 1.25; font-weight: 650; letter-spacing: -0.025em; color: var(--ink); }\n.kit-desc { max-width: 60ch; margin: 8px 0 15px; color: var(--muted); font-size: 12px; line-height: 1.7; }\n.kit-version, .init-kit-version { flex: none; padding: 4px 9px; border: 1px solid var(--line); border-radius: 999px; background: color-mix(in srgb, var(--surface) 72%, transparent); color: var(--muted); font-family: var(--font-mono); font-size: 10px; line-height: 1.4; white-space: nowrap; }\n.kit-group { margin-top: 13px; }\n.kit-group h4 { margin: 0 0 6px; color: var(--ink); font-size: 11.5px; font-weight: 650; }\n.kit-docs { border-top: 1px solid var(--line-soft); }\n.kit-doc { border-bottom: 1px solid var(--line-soft); }\n.kit-doc > summary { display: flex; align-items: center; gap: 10px; padding: 8px 0; cursor: pointer; list-style: none; }\n.kit-doc > summary::-webkit-details-marker { display: none; }\n.kit-doc > summary::before { content: \"▸\"; color: var(--accent); font-size: 10px; }\n.kit-doc[open] > summary::before { content: \"▾\"; }\n.kit-doc-label { color: var(--ink-soft); font-size: 12px; font-weight: 560; }\n.kit-doc-path { margin-left: auto; color: var(--faint); font-family: var(--font-mono); font-size: 10px; overflow-wrap: anywhere; text-align: right; }\n.kit-doc-body { max-height: 420px; margin: 0 0 12px; padding: 2px 0 2px 12px; border-left: 1px solid var(--line); overflow: auto; }\n.kit-doc-body.md { font-size: 12px; }\n\n/* SDD Flow init: preview, confirmation, results and errors all stay inside the empty-state card. */\n.init-lead { margin-top: 2px; max-width: 55ch; }\n.init-state-card { padding-top: 30px; padding-bottom: 30px; }\n.init-panel { width: 100%; max-width: 660px; margin-top: 5px; text-align: left; }\n.init-panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }\n.init-title { margin: 0; font-family: var(--font-display); font-size: 17px; line-height: 1.35; font-weight: 650; letter-spacing: -0.015em; color: var(--ink); }\n.init-message, .init-hint, .init-warning { margin: 8px 0 0; color: var(--muted); font-size: 12px; line-height: 1.7; }\n.init-hint { color: var(--faint); }\n.init-warning { color: var(--warn, #9a6700); }\n.init-panel .init-list { margin: 12px 0 0; }\n.init-list { margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--line-soft); }\n.init-row { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 4px 10px; align-items: baseline; padding: 9px 0; border-bottom: 1px solid var(--line-soft); }\n.init-badge { display: inline-flex; justify-content: center; align-items: center; min-height: 22px; padding: 2px 7px; border-radius: 6px; background: color-mix(in srgb, var(--ink) 7%, transparent); color: var(--ink-soft); font-size: 10.5px; font-weight: 600; white-space: nowrap; }\n.init-row.is-create .init-badge, .init-row.is-created .init-badge { background: var(--accent-soft); color: var(--accent-strong); }\n.init-row.is-blocked .init-badge, .init-row.is-failed .init-badge, .init-row.is-error .init-badge { background: color-mix(in srgb, var(--danger, #b42318) 11%, transparent); color: var(--danger, #b42318); }\n.init-path { min-width: 0; color: var(--ink-soft); font-family: var(--font-mono); font-size: 11px; line-height: 1.55; overflow-wrap: anywhere; }\n.init-kind { color: var(--faint); font-size: 10.5px; white-space: nowrap; }\n.init-reason { grid-column: 2 / -1; color: var(--faint); font-size: 11px; line-height: 1.55; }\n.init-actions { display: flex; flex-wrap: wrap; gap: 9px; margin-top: 14px; }\n.init-busy { display: inline-flex; align-items: center; gap: 9px; color: var(--muted); font-size: 12.5px; }\n.init-spinner { display: inline-block; width: 15px; height: 15px; border: 2px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: sddSpin 0.9s linear infinite; }\n@keyframes sddSpin { to { transform: rotate(360deg); } }\n.init-state-card .state-actions { margin-top: 2px; }\n.init-state-card .init-panel .state-actions { margin-top: 0; }\n\n@media (max-width: 520px) {\n  .state-card { padding-left: 20px; padding-right: 20px; }\n  .init-row { grid-template-columns: 58px minmax(0, 1fr); }\n  .init-kind { grid-column: 2; }\n  .kit-doc > summary { align-items: flex-start; flex-wrap: wrap; }\n  .kit-doc-path { margin-left: 16px; width: 100%; text-align: left; }\n}\n\n}\n\n/* The SDD workbench fills the conversation page instead of sharing it with the chat composer. */\n[data-conversation-content]:has(.sddw) [data-composer-seat] { display: none !important; }\n";

    const ICONS = [
      '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">',
      '<symbol id="sddw-i-layers" viewBox="0 0 24 24"><path d="M12 3 21 8l-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></symbol>',
      '<symbol id="sddw-i-grid" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></symbol>',
      '<symbol id="sddw-i-branch" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10M18 9c0 3.5-2.8 5-6.5 5H8"/></symbol>',
      '<symbol id="sddw-i-file" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 17h5"/></symbol>',
      '<symbol id="sddw-i-archive" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></symbol>',
      '<symbol id="sddw-i-steps" viewBox="0 0 24 24"><path d="M4 19h5v-5h5V9h6"/><circle cx="20" cy="9" r="1.3" fill="currentColor" stroke="none"/></symbol>',
      '<symbol id="sddw-i-arrow-right" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>',
      '<symbol id="sddw-i-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></symbol>',
      '<symbol id="sddw-i-chevron" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>',
      '<symbol id="sddw-i-folder" viewBox="0 0 24 24"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/></symbol>',
      '<symbol id="sddw-i-refresh" viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M18 2v5h-5"/><path d="M6 22v-5h5"/></symbol>',
      '<symbol id="sddw-i-lock" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M12 14v2.5"/></symbol>',
      '<symbol id="sddw-i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.3 4.3L19 7"/></symbol>',
      '<symbol id="sddw-i-arrow-up" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></symbol>',
      '<symbol id="sddw-i-more" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.3" fill="currentColor" stroke="none"/></symbol>',
      '</svg>',
    ].join('');

    const LOGO_SVG =
      '<svg class="brand-logo" viewBox="0 0 36 36" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="sddw-brand-grad" x1="4" y1="2" x2="30" y2="34" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#4f7dfa"/><stop offset="1" stop-color="#3358e8"/></linearGradient></defs>' +
      '<rect width="36" height="36" rx="10" fill="url(#sddw-brand-grad)"/>' +
      '<path d="m18 6.5 10.5 6.1L18 18.7 7.5 12.6 18 6.5Z" fill="#fff" fill-opacity=".96"/>' +
      '<path d="m7.5 12.6 10.5 6.1 10.5-6.1v5.4L18 24.1 7.5 18Z" fill="#fff" fill-opacity=".56"/>' +
      '<path d="m7.5 18 10.5 6.1L28.5 18v5.3L18 29.4 7.5 24.1Z" fill="#fff" fill-opacity=".28"/>' +
      '</svg>';

    const ZH = {
      'tab.label': 'SDD',
      'view.aria': 'SDD 工作台',
      'command.requirement': '我的需求：{requirement}',
      'command.guidance': '请按 SDD-Flow 流程，在当前项目创建一个 SDD change。先读当前项目工作目录里的 sdd/README.md；信息不足先问我。先给我 2–3 个动词开头的小写 kebab-case change-id 候选；等我选定后，只写 proposal.md 与 spec.md，补全可验证的验收，然后停在 Gate 1 前，不要先写实现。',
      'command.error.session': '当前会话不可用，无法创建 change。',
      'command.error.workspace': '无法读取当前项目的 sdd/，未创建 change。',
      'command.error.send': '无法发送创建 change 的引导消息，请重试。',
      'init.unavailable': 'SDD 初始化服务当前不可用。工作台仍可只读使用。',
      'nav.aria': 'SDD 视图导航',
      'toc.title': '本页目录',
      'toc.mobile': '本文目录',
      'toc.count': '{n} 节',
      'toc.top': '回到顶部',
      'nav.overview': '概览', 'nav.changes': 'Change', 'nav.specs': 'Spec', 'nav.archive': '归档', 'nav.flow': '流程',
      'rail.browse': 'BROWSE',
      'rail.readonly': '只读，不改写项目',
      'rail.source': '数据来自',
      'project.eyebrow': 'CURRENT PROJECT',
      'project.fallback': '当前项目',
      'project.badge': 'Lite v0.1',
      'project.readonly': '只读 · 本地文件',
      'project.refresh': '刷新 SDD 数据',
      'count.specs': '{n} 份',
      'count.archives': '{n} 份',
      'count.reqs': '{n} 条需求',
      'count.docs': '{n} 份文档',
      'chip.confirmed': 'spec 已确认',
      'chip.unconfirmed': 'spec 未确认',
      'chip.tier': '{tier} 档',
      'chip.stage': '阶段 · {stage}',
      'chip.created': '创建 {date}',
      'chip.currentSpec': '当前 spec',
      'chip.archived': '已归档',
      'meta.created': '创建 {date}',
      'meta.tier': '分档 {tier}',
      'meta.status': '状态 {status}',
      'meta.stage': '阶段 {stage}',
      'overview.eyebrow': 'IN PROGRESS',
      'overview.title': '进行中的 change',
      'overview.progress': 'task 进度',
      'overview.remaining': '还有 {n} 项待完成',
      'overview.allDone': 'task 已全部完成',
      'overview.noTasks': '还没有 task',
      'overview.partialTasks': 'task 文件尚未读完',
      'next.label': '下一步',
      'next.draft': '确认 spec（Gate 1）',
      'next.writeTasks': '写 tasks.md',
      'next.batch': '做批次 {n} · {codes}',
      'next.task': '做 {code}',
      'next.gate2': '送 Gate 2 验收',
      'next.awaiting': '等用户确认验收（Gate 2）',
      'next.done': '已收口',
      'doc.taskComplexity': '复杂度',
      'doc.taskEstimate': '预计',
      'doc.taskMinutes': '{n} 分钟',
      'complexity.low': '低',
      'complexity.medium': '中',
      'complexity.high': '高',
      'overview.open': '打开 change',
      'overview.specs': '当前 spec',
      'overview.archives': '最近归档',
      'overview.emptyTitle': '这个项目还没有进行中的 change',
      'overview.emptyHint': '在 sdd/changes/ 中新建一个 change 后，它会出现在这里。',
      'overview.noSpecs': '还没有当前 spec',
      'overview.noArchives': '还没有归档',
      'overview.flowKicker': 'SDD-FLOW LITE',
      'overview.flowLine': '3 份文档、2 个关口，按边界并行推进 change',
      'overview.flowCta': '查看一页流程',
      'overview.allSpecs': '查看全部 {n} 份',
      'overview.allArchives': '查看全部 {n} 份',
      'specs.eyebrow': 'SPECS',
      'specs.title': '当前 spec',
      'specs.desc': '需求与验收的长期事实。归档的 Δ 合入这里，原文不改。',
      'specs.index': 'spec 索引',
      'specs.emptyTitle': '还没有当前 spec',
      'specs.emptyHint': '过完 Gate 2 的 Δ 会沉淀到 sdd/specs/。',
      'specs.kicker': 'SPEC {n}',
      'archive.eyebrow': 'ARCHIVE',
      'archive.title': '已归档的 change',
      'archive.desc': '已交付的 change 原件，按日期保留。随时回来读。',
      'archive.index': '归档索引',
      'archive.emptyTitle': '还没有归档',
      'archive.emptyHint': '完成 Gate 2 的 change 会归档到 sdd/archive/。',
      'archive.noProposal': '这个归档里没有 proposal.md。',
      'changes.eyebrow': 'CHANGES',
      'changes.title': '进行中的 change',
      'changes.desc': '当前在 sdd/changes/ 中的 change，按创建日期倒序。',
      'changes.emptyTitle': '还没有进行中的 change',
      'changes.emptyHint': '在 sdd/changes/ 下新建 change 后，这里会看到它。',
      'changes.missingTitle': '这个 change 已经不在进行中',
      'changes.missingDesc': '它可能已经归档，或者被移走了。',
      'changes.back': '返回 change 列表',
      'crumbs.aria': '面包屑',
      'crumbs.changes': 'Change',
      'change.docsEmptyTitle': '这个 change 还没有可读的文档',
      'change.docsEmptyDesc': '在 change 目录放入 proposal.md、spec.md 或 tasks.md 后，这里会出现文档 tab。',
      'change.docsAria': 'change 文档',
      'change.tier.noDesign': '{tier} 档：无需 design.md',
      'change.tier.hasDesign': '{tier} 档：含 design.md',
      'change.tier.missingDesign': '{tier} 档：缺少 design.md',
      'change.tier.unknown': '只读文档',
      'doc.tab.proposal': '提案',
      'doc.tab.spec': 'Spec',
      'doc.tab.tasks': 'Tasks',
      'doc.tab.design': 'Design',
      'doc.readonly': '只读',
      'doc.footnote': '只读展示 · 来自当前会话工作目录的 sdd/',
      'doc.tasksNote': '只读 tasks · 勾选状态来自 tasks.md',
      'doc.tasksCompleted': '已完成',
      'doc.taskVerify': '验证',
      'doc.taskDoneLabel': '已完成：',
      'doc.taskOpenLabel': '未完成：',
      'doc.loadMore': '加载更多',
      'doc.loadingMore': '加载中…',
      'doc.partial': '已显示前 {n} 行',
      'doc.loadMoreError': '加载更多失败：{code}',
      'doc.retry': '重试',
      'doc.confirmedAt': '已确认 {date}',
      'doc.fileEmpty': '这份文档是空的。',
      'doc.noTasks': '还没有 task。',
      'doc.readError': '读取失败：{code}',
      'doc.readErrorDesc': '请检查文件权限，或稍后再试。',
      'state.loading': '正在读取 sdd/…',
      'state.missingTitle': '还没有 SDD 目录',
      'state.missingDesc': '这个项目还没有 sdd/。可以直接初始化，或先看看 SDD-Flow 的规则与模板。',
      'state.errorTitle': '读取 SDD 失败',
      'state.errorDesc': '无法读取当前会话工作目录里的 sdd/。请确认文件权限，或稍后再试。',
      'state.errorCode': '错误代码：{code}',
      'state.retry': '重试',
      'state.noSessionTitle': '没有可用的会话',
      'state.noSessionDesc': '请在一个会话中打开 SDD 视图。',
      'init.action': '初始化 SDD',
      'init.desc': '将写入 SDD-Flow 的规则、模板与目录；只补缺失文件，不覆盖已有内容。',
      'init.previewing': '正在检查当前工作区…',
      'init.planTitle': '初始化 SDD · 写入清单',
      'init.summary': '创建 {create} 项 · 跳过 {skip} 项 · 追加 {append} 项 · 阻止 {blocked} 项',
      'init.confirm': '确认写入',
      'init.applying': '正在写入…',
      'init.cancel': '取消',
      'init.retry': '重新检查',
      'init.confirmHint': '确认前不会写入任何文件。',
      'init.blockedHint': '有被阻止的路径。修好冲突后重新检查。',
      'init.emptyPlan': '当前工作区已经包含这套 SDD 内容，无需写入。',
      'init.errorTitle': '初始化 SDD 失败',
      'init.errorDesc': '错误：{message}',
      'init.partialTitle': '部分写入失败',
      'init.partialDesc': '已写入的内容保留。修正问题后点「重新检查」，只会补缺失的部分。',
      'init.failedCount': '失败 {n} 项',
      'init.successToast': 'SDD 初始化成功',
      'init.action.create': '创建',
      'init.action.skip': '跳过',
      'init.action.append': '追加',
      'init.action.blocked': '阻止',
      'init.outcome.created': '已创建',
      'init.outcome.appended': '已追加',
      'init.outcome.skipped': '已存在',
      'init.outcome.failed': '失败',
      'init.kind.file': '文件',
      'init.kind.dir': '目录',
      'init.reason': '原因：{reason}',
      'init.kitTitle': '规则与模板',
      'kit.title': 'SDD Kit',
      'kit.desc': '规则、模板与完整 design 文档随插件分发，可在初始化前先读。',
      'kit.version': 'v{version}',
      'kit.rules': '规则',
      'kit.templates': '模板',
      'kit.doc.readme': '一页流程',
      'kit.doc.design': '完整 design 文档',
      'kit.doc.agents': 'AGENTS 规则片段',
      'kit.doc.proposal': '提案模板',
      'kit.doc.spec': 'spec 模板',
      'kit.doc.tasks': 'tasks 模板',
      'kit.doc.designTemplate': 'design 模板',
      'notice.reloadFailed': '刷新失败（{code}），当前显示的是上次成功读取的内容。',
      'notice.issuesTitle': '部分文件没有完整读取：',
      'notice.issues': '{n} 个文件读取失败或列表被截断。',
      'toast.reloaded': '已刷新 SDD 数据',
      'flow.eyebrow': 'ONE-PAGE FLOW',
      'flow.titleA': '3 份文档、2 个关口，',
      'flow.titleB': '按边界并行推进 change。',
      'flow.lead': '先想清楚为什么做，再写清「怎样算完」。一页能读完的流程，才有机会被真的用起来。',
      'flow.timelineAria': 'SDD-Flow Lite 流程，可横向滚动',
      'flow.rawTitle': '原始文档',
      'flow.missingReadme': '没有 sdd/README.md。',
      'flow.missingRoadmap': '没有 sdd/roadmap.md（可选索引）。',
      'flow.levels': '30 秒定档',
      'flow.roadmap': '路线图',
      'flow.default': '默认',
      'flow.output': '产物',
      'flow.emptyTitle': '还没有可读的流程文档',
      'flow.emptyDesc': 'sdd/README.md 和 sdd/roadmap.md 都还没有可读内容。',
      'flow.step.proposal.index': '01', 'flow.step.proposal.title': 'Proposal', 'flow.step.proposal.desc': '为什么 / 范围 / 成功标准',
      'flow.step.spec.index': '02', 'flow.step.spec.title': 'Spec', 'flow.step.spec.desc': '本次 Δ + 可验证的验收',
      'flow.step.gate1.index': 'G1', 'flow.step.gate1.title': 'Gate 1 · Spec Ready', 'flow.step.gate1.desc': '确认要做什么、怎样算完',
      'flow.step.build.index': '03', 'flow.step.build.title': 'Build', 'flow.step.build.desc': '3–10 条 task，逐条留证据',
      'flow.step.verify.index': '04', 'flow.step.verify.title': 'Verify & Close', 'flow.step.verify.desc': '跑测试、看 diff、逐条验收',
      'flow.step.gate2.index': 'G2', 'flow.step.gate2.title': 'Gate 2 · Done', 'flow.step.gate2.desc': '通过后把 Δ 回写 specs',
      'flow.step.archive.index': 'END', 'flow.step.archive.title': '归档', 'flow.step.archive.desc': '原件留在 sdd/archive/',
      'footer.left': '只读 · 数据来自当前会话的 sdd/',
      'footer.right': '按当前会话工作目录读取',
    };

    const EN = {
      'tab.label': 'SDD',
      'view.aria': 'SDD workbench',
      'command.requirement': 'My requirement: {requirement}',
      'command.guidance': 'Create an SDD change in the current project using the SDD-Flow process. First read sdd/README.md in the current workspace, and ask me if information is missing. Propose 2–3 verb-led, lowercase kebab-case change-id candidates; once I choose one, write only proposal.md and spec.md with verifiable acceptance criteria, then stop before Gate 1 — do not write implementation first.',
      'command.error.session': 'The current session is unavailable, so the SDD change cannot be started.',
      'command.error.workspace': 'The current project sdd/ could not be read. No change was created.',
      'command.error.send': 'The SDD change guidance could not be sent. Please try again.',
      'init.unavailable': 'SDD initialization is unavailable right now. The workbench remains available in read-only mode.',
      'nav.aria': 'SDD view navigation',
      'toc.title': 'On this page',
      'toc.mobile': 'Contents',
      'toc.count': '{n} sections',
      'toc.top': 'Back to top',
      'nav.overview': 'Overview', 'nav.changes': 'Changes', 'nav.specs': 'Specs', 'nav.archive': 'Archive', 'nav.flow': 'Flow',
      'rail.browse': 'BROWSE',
      'rail.readonly': 'Read only — never writes to the project',
      'rail.source': 'Source',
      'project.eyebrow': 'CURRENT PROJECT',
      'project.fallback': 'Current project',
      'project.badge': 'Lite v0.1',
      'project.readonly': 'Read only · local files',
      'project.refresh': 'Refresh SDD data',
      'count.specs': '{n} specs',
      'count.archives': '{n} archived',
      'count.reqs': '{n} requirements',
      'count.docs': '{n} docs',
      'chip.confirmed': 'Spec confirmed',
      'chip.unconfirmed': 'Spec unconfirmed',
      'chip.tier': 'Tier {tier}',
      'chip.stage': 'Stage · {stage}',
      'chip.created': 'Created {date}',
      'chip.currentSpec': 'Current spec',
      'chip.archived': 'Archived',
      'meta.created': 'Created {date}',
      'meta.tier': 'Tier {tier}',
      'meta.status': 'Status {status}',
      'meta.stage': 'Stage {stage}',
      'overview.eyebrow': 'IN PROGRESS',
      'overview.title': 'Changes in progress',
      'overview.progress': 'Task progress',
      'overview.remaining': '{n} left to finish',
      'overview.allDone': 'All tasks are complete',
      'overview.noTasks': 'No tasks yet',
      'overview.partialTasks': 'Task file is not fully loaded',
      'next.label': 'Next step',
      'next.draft': 'Confirm spec (Gate 1)',
      'next.writeTasks': 'Write tasks.md',
      'next.batch': 'Do batch {n} · {codes}',
      'next.task': 'Do {code}',
      'next.gate2': 'Hand off to Gate 2',
      'next.awaiting': 'Waiting for user acceptance (Gate 2)',
      'next.done': 'Closed',
      'doc.taskComplexity': 'Complexity',
      'doc.taskEstimate': 'Estimate',
      'doc.taskMinutes': '{n} min',
      'complexity.low': 'Low',
      'complexity.medium': 'Medium',
      'complexity.high': 'High',
      'overview.open': 'Open change',
      'overview.specs': 'Current specs',
      'overview.archives': 'Recently archived',
      'overview.emptyTitle': 'No change is in progress',
      'overview.emptyHint': 'Create a change in sdd/changes/ and it will appear here.',
      'overview.noSpecs': 'No current specs yet',
      'overview.noArchives': 'No archive yet',
      'overview.flowKicker': 'SDD-FLOW LITE',
      'overview.flowLine': '3 documents, 2 gates, parallelize within boundaries',
      'overview.flowCta': 'Read the one-page flow',
      'overview.allSpecs': 'View all {n} specs',
      'overview.allArchives': 'View all {n} archives',
      'specs.eyebrow': 'SPECS',
      'specs.title': 'Current specs',
      'specs.desc': 'Long-lived requirements and acceptance. Archived deltas land here.',
      'specs.index': 'SPEC INDEX',
      'specs.emptyTitle': 'No current specs',
      'specs.emptyHint': 'A delta that passes Gate 2 lands in sdd/specs/.',
      'specs.kicker': 'SPEC {n}',
      'archive.eyebrow': 'ARCHIVE',
      'archive.title': 'Archived changes',
      'archive.desc': 'Delivered change originals, kept by date.',
      'archive.index': 'ARCHIVE INDEX',
      'archive.emptyTitle': 'No archived changes',
      'archive.emptyHint': 'A change that completes Gate 2 is archived under sdd/archive/.',
      'archive.noProposal': 'This archive has no proposal.md.',
      'changes.eyebrow': 'CHANGES',
      'changes.title': 'Changes in progress',
      'changes.desc': 'Changes under sdd/changes/, newest creation date first.',
      'changes.emptyTitle': 'No changes in progress',
      'changes.emptyHint': 'Create a change under sdd/changes/ and it will appear here.',
      'changes.missingTitle': 'This change is no longer in progress',
      'changes.missingDesc': 'It may have been archived or moved.',
      'changes.back': 'Back to changes',
      'crumbs.aria': 'Breadcrumb',
      'crumbs.changes': 'Changes',
      'change.docsEmptyTitle': 'No readable documents in this change',
      'change.docsEmptyDesc': 'Add proposal.md, spec.md or tasks.md to the change directory.',
      'change.docsAria': 'Change documents',
      'change.tier.noDesign': 'Tier {tier}: no design.md needed',
      'change.tier.hasDesign': 'Tier {tier}: includes design.md',
      'change.tier.missingDesign': 'Tier {tier}: design.md is missing',
      'change.tier.unknown': 'Read-only docs',
      'doc.tab.proposal': 'Proposal',
      'doc.tab.spec': 'Spec',
      'doc.tab.tasks': 'Tasks',
      'doc.tab.design': 'Design',
      'doc.readonly': 'Read only',
      'doc.footnote': 'Read-only · from sdd/ in the current session workspace',
      'doc.tasksNote': 'Read-only tasks · checked state comes from tasks.md',
      'doc.tasksCompleted': 'done',
      'doc.taskVerify': 'Verify',
      'doc.taskDoneLabel': 'Done: ',
      'doc.taskOpenLabel': 'Open: ',
      'doc.loadMore': 'Load more',
      'doc.loadingMore': 'Loading…',
      'doc.partial': 'Showing the first {n} lines',
      'doc.loadMoreError': 'Could not load more: {code}',
      'doc.retry': 'Retry',
      'doc.confirmedAt': 'Confirmed {date}',
      'doc.fileEmpty': 'This document is empty.',
      'doc.noTasks': 'No tasks yet.',
      'doc.readError': 'Read failed: {code}',
      'doc.readErrorDesc': 'Check file permissions or try again later.',
      'state.loading': 'Reading sdd/…',
      'state.missingTitle': 'No SDD directory yet',
      'state.missingDesc': 'This project has no sdd/ yet. Initialize it directly, or read the SDD-Flow rules and templates first.',
      'state.errorTitle': 'Could not read SDD',
      'state.errorDesc': 'Could not read sdd/ in the current session workspace. Check permissions and try again.',
      'state.errorCode': 'Error code: {code}',
      'state.retry': 'Retry',
      'state.noSessionTitle': 'No session available',
      'state.noSessionDesc': 'Open the SDD view from a session.',
      'init.action': 'Initialize SDD',
      'init.desc': 'Write the SDD-Flow rules, templates and directories into this workspace. Only missing files are added; existing content stays untouched.',
      'init.previewing': 'Checking the current workspace…',
      'init.planTitle': 'Initialize SDD · write plan',
      'init.summary': '{create} to create · {skip} to skip · {append} to append · {blocked} blocked',
      'init.confirm': 'Write these files',
      'init.applying': 'Writing…',
      'init.cancel': 'Cancel',
      'init.retry': 'Check again',
      'init.confirmHint': 'Nothing is written until you confirm.',
      'init.blockedHint': 'Some paths are blocked. Resolve the conflict and check again.',
      'init.emptyPlan': 'This workspace already contains SDD-Flow. Nothing to write.',
      'init.errorTitle': 'SDD initialization failed',
      'init.errorDesc': 'Error: {message}',
      'init.partialTitle': 'Some writes failed',
      'init.partialDesc': 'Completed writes were kept. Fix the problem, then check again; only missing pieces will be added.',
      'init.failedCount': '{n} failed',
      'init.successToast': 'SDD initialized',
      'init.action.create': 'create',
      'init.action.skip': 'skip',
      'init.action.append': 'append',
      'init.action.blocked': 'blocked',
      'init.outcome.created': 'created',
      'init.outcome.appended': 'appended',
      'init.outcome.skipped': 'exists',
      'init.outcome.failed': 'failed',
      'init.kind.file': 'file',
      'init.kind.dir': 'directory',
      'init.reason': 'Reason: {reason}',
      'init.kitTitle': 'Rules and templates',
      'kit.title': 'SDD Kit',
      'kit.desc': 'Rules, templates and the full design document ship with the plugin. Read them before initializing.',
      'kit.version': 'v{version}',
      'kit.rules': 'Rules',
      'kit.templates': 'Templates',
      'kit.doc.readme': 'One-page flow',
      'kit.doc.design': 'Full design document',
      'kit.doc.agents': 'AGENTS rules excerpt',
      'kit.doc.proposal': 'Proposal template',
      'kit.doc.spec': 'Spec template',
      'kit.doc.tasks': 'Tasks template',
      'kit.doc.designTemplate': 'Design template',
      'notice.reloadFailed': 'Refresh failed ({code}). Showing the last successful read.',
      'notice.issuesTitle': 'Some files could not be read completely:',
      'notice.issues': '{n} files failed to load or a listing was truncated.',
      'toast.reloaded': 'SDD data refreshed',
      'flow.eyebrow': 'ONE-PAGE FLOW',
      'flow.titleA': '3 documents, 2 gates,',
      'flow.titleB': 'parallelize within boundaries.',
      'flow.lead': 'Know why you are doing it, then write what done means. A flow that fits on one page gets used.',
      'flow.timelineAria': 'SDD-Flow Lite flow, horizontally scrollable',
      'flow.rawTitle': 'Source documents',
      'flow.missingReadme': 'No sdd/README.md.',
      'flow.missingRoadmap': 'No sdd/roadmap.md (optional index).',
      'flow.levels': '30-second sizing',
      'flow.roadmap': 'Roadmap',
      'flow.default': 'default',
      'flow.output': 'Output',
      'flow.emptyTitle': 'No readable flow documents yet',
      'flow.emptyDesc': 'Neither sdd/README.md nor sdd/roadmap.md is readable.',
      'flow.step.proposal.index': '01', 'flow.step.proposal.title': 'Proposal', 'flow.step.proposal.desc': 'Why / Scope / Success criteria',
      'flow.step.spec.index': '02', 'flow.step.spec.title': 'Spec', 'flow.step.spec.desc': 'The delta + verifiable acceptance',
      'flow.step.gate1.index': 'G1', 'flow.step.gate1.title': 'Gate 1 · Spec Ready', 'flow.step.gate1.desc': 'Agree what to build and what done means',
      'flow.step.build.index': '03', 'flow.step.build.title': 'Build', 'flow.step.build.desc': '3–10 tasks, evidence for each',
      'flow.step.verify.index': '04', 'flow.step.verify.title': 'Verify & Close', 'flow.step.verify.desc': 'Run tests, inspect the diff, verify each',
      'flow.step.gate2.index': 'G2', 'flow.step.gate2.title': 'Gate 2 · Done', 'flow.step.gate2.desc': 'Write the delta back to specs',
      'flow.step.archive.index': 'END', 'flow.step.archive.title': 'Archive', 'flow.step.archive.desc': 'Originals stay in sdd/archive/',
      'footer.left': 'Read only · data from sdd/ in the current session',
      'footer.right': 'Resolved from the current session workspace',
    };

    function formatText(text, params) {
      if (!params) return text;
      return String(text).replace(/\{(\w+)\}/g, function (match, name) {
        return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match;
      });
    }

    function makeRuntime(ctx) {
      const locale = ctx.locale;
      let bound = null;
      try { bound = locale && typeof locale.bind === 'function' ? locale.bind(NS) : null; } catch (error) { bound = null; }
      const runtime = {
        remote: ctx.remote,
        sessions: ctx.sessions,
        translate(key, params) {
          let text = '';
          try { if (bound) text = bound(key, params); } catch (error) { text = ''; }
          if (!text || text === key) text = ZH[key] || key;
          return formatText(text, params);
        },
        subscribeLocale(listener) {
          if (locale && typeof locale.subscribe === 'function') return locale.subscribe(listener);
          return function () {};
        },
        getLocaleSnapshot() {
          if (locale && typeof locale.getSnapshot === 'function') return locale.getSnapshot();
          return { active: 'zh', revision: 0 };
        },
      };
      return runtime;
    }

    const INIT_ROUTE = '/api/sdd-flow/init';
    const INIT_REQUEST_EVENT = 'sdd-flow:init-request';
    const pendingInitSessions = new Set();
    const pendingCreateAfterInit = new Set();
    const pendingChangeRequirements = new Map();
    const createCommandsInFlight = new Set();
    const lastChangeGuidanceAt = new Map();

    function findSddConversationTab(runtime) {
      const label = runtime.translate('tab.label');
      const tabs = document.querySelectorAll('[data-conversation-tabs] [role="tab"], [role="tablist"] [role="tab"]');
      for (let index = 0; index < tabs.length; index += 1) {
        if (String(tabs[index].textContent || '').trim() === label) return tabs[index];
      }
      return null;
    }

    function notifyPendingInit(sessionId) {
      try {
        window.dispatchEvent(new CustomEvent(INIT_REQUEST_EVENT, { detail: { sessionId } }));
      } catch (error) {}
    }

    function clearPendingCreate(key) {
      const id = String(key);
      pendingCreateAfterInit.delete(id);
      pendingChangeRequirements.delete(id);
    }

    async function takePendingRequirement(key) {
      try {
        const response = await window.fetch(INIT_ROUTE, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ v: 1, op: 'take-change', sessionId: String(key) }),
        });
        if (!response || !response.ok) return '';
        const payload = await response.json();
        return payload && payload.ok === true && typeof payload.requirement === 'string' ? payload.requirement : '';
      } catch (error) {
        return '';
      }
    }

    function requestInitFromCommand(runtime, session) {
      const raw = session && session.sessionId;
      if (raw === undefined || raw === null) return;
      const key = String(raw);
      if (!key) return;
      pendingInitSessions.add(key);
      const tab = findSddConversationTab(runtime);
      if (tab && tab.getAttribute('aria-selected') !== 'true') {
        try { tab.click(); } catch (error) {}
      }
      const notify = function notify() {
        if (!pendingInitSessions.has(key)) return;
        notifyPendingInit(key);
      };
      try {
        window.setTimeout(notify, 0);
        window.setTimeout(notify, 80);
      } catch (error) {
        notify();
      }
    }

    function conversationScopeFor(runtime, key) {
      if (!key || !runtime.sessions || typeof runtime.sessions.scope !== 'function') return null;
      try {
        return runtime.sessions.scope(key) || null;
      } catch (error) {
        return null;
      }
    }

    function conversationFor(scope) {
      if (!scope) return null;
      try {
        const conversation = typeof scope.get === 'function' ? scope.get('conversation') : undefined;
        if (conversation) return conversation;
      } catch (error) {
        // Fall through to the direct service access below.
      }
      try { return scope.conversation || null; } catch (error) { return null; }
    }

    function showCommandNotice(text) {
      try {
        if (typeof document === 'undefined' || !document.body) return;
        let el = document.getElementById('sdd-flow-command-notice');
        if (!el) {
          el = document.createElement('div');
          el.id = 'sdd-flow-command-notice';
          el.setAttribute('role', 'alert');
          el.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483647;max-width:calc(100vw - 32px);padding:9px 15px;border-radius:999px;background:#141c33;color:#fff;font-size:12px;line-height:1.5;box-shadow:0 16px 36px -12px rgba(0,0,0,.35);';
          document.body.appendChild(el);
        }
        el.textContent = text;
        el.hidden = false;
        window.setTimeout(function removeCommandNotice() {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 4000);
      } catch (error) {}
    }

    function notifyCommandError(runtime, key, messageKey) {
      const message = runtime.translate(messageKey);
      let delivered = false;
      try {
        const scope = conversationScopeFor(runtime, key);
        const conversation = conversationFor(scope);
        const input = conversation && conversation.input;
        if (input && typeof input.for === 'function' && typeof input.for(scope).notify === 'function') {
          input.for(scope).notify('error', message);
          delivered = true;
        }
      } catch (error) {}
      if (!delivered) showCommandNotice(message);
      try {
        if (typeof window !== 'undefined' && window.console && typeof window.console.warn === 'function') {
          window.console.warn('[SDD Flow] ' + message);
        }
      } catch (error) {}
    }

    async function sendChangeGuidance(runtime, key, requirement) {
      const now = Date.now();
      const previous = lastChangeGuidanceAt.get(key);
      if (previous !== undefined && now - previous < 1200) return true;
      lastChangeGuidanceAt.set(key, now);
      try {
        const scope = conversationScopeFor(runtime, key);
        const conversation = conversationFor(scope);
        if (!conversation || typeof conversation.send !== 'function') {
          lastChangeGuidanceAt.delete(key);
          notifyCommandError(runtime, key, 'command.error.session');
          return false;
        }
        const wanted = typeof requirement === 'string' ? requirement.trim() : '';
        const text = wanted
          ? runtime.translate('command.guidance') + '\n\n' + runtime.translate('command.requirement', { requirement: wanted })
          : runtime.translate('command.guidance');
        await conversation.send(text);
        return true;
      } catch (error) {
        lastChangeGuidanceAt.delete(key);
        notifyCommandError(runtime, key, 'command.error.send');
        return false;
      }
    }

    async function continueChangeAfterCommand(runtime, key) {
      if (createCommandsInFlight.has(key)) return;
      createCommandsInFlight.add(key);
      try {
        if (!conversationFor(conversationScopeFor(runtime, key))) {
          notifyCommandError(runtime, key, 'command.error.session');
          return;
        }
        let listed;
        try {
          let state = null;
          try {
            state = runtime.sessions && runtime.sessions.list && typeof runtime.sessions.list.getSnapshot === 'function'
              ? runtime.sessions.list.getSnapshot()
              : null;
          } catch (error) { state = null; }
          const workspace = workspaceFromSessions(state, key);
          listed = workspace.root
            ? await listSdd(runtime.remote, key, workspace, 'sdd')
            : { ok: false, error: { code: 'sdd/no-workspace' } };
        } catch (error) {
          listed = { ok: false, error: error };
        }
        if (listed && !listed.ok && isMissing(listed.error)) {
          const requirement = await takePendingRequirement(key);
          if (requirement) pendingChangeRequirements.set(key, requirement);
          pendingCreateAfterInit.add(key);
          requestInitFromCommand(runtime, { sessionId: key });
          return;
        }
        if (!listed || !listed.ok) {
          notifyCommandError(runtime, key, 'command.error.workspace');
          return;
        }
        // The host already delivered the guidance for an initialized project.
        clearPendingCreate(key);
      } finally {
        createCommandsInFlight.delete(key);
      }
    }

    function esc(value) {
      return String(value === null || value === undefined ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function icon(name, size, cls) {
      return '<svg class="' + (cls || 'ico') + '" width="' + (size || 16) + '" height="' + (size || 16) + '" aria-hidden="true" focusable="false"><use href="#sddw-i-' + name + '"></use></svg>';
    }

    function codeOf(error) {
      if (!error) return 'error';
      if (typeof error === 'string') return error;
      if (error.code) return String(error.code);
      if (error.message) return String(error.message).slice(0, 140);
      return 'error';
    }

    function isMissing(error) {
      const code = codeOf(error);
      return code === 'workspace-file/not-found' || code === 'gateway/lookup-not-found' || /(^|\/)not-found$/.test(code);
    }

    function isAbort(error) {
      return !!error && (error.name === 'AbortError' || /abort/i.test(String(error.message || '')));
    }

    function basename(value) {
      const text = String(value || '').replace(/[\\/]+$/, '');
      const at = Math.max(text.lastIndexOf('/'), text.lastIndexOf('\\'));
      return at >= 0 ? text.slice(at + 1) : text;
    }

    function plainInline(text) {
      return String(text || '')
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[`*_~]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function stripFirstH1(text) {
      const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      const at = lines.findIndex(function (line) { return /^#\s+/.test(line); });
      if (at < 0) return { title: '', body: lines.join('\n') };
      const title = plainInline(lines[at].replace(/^#\s+/, ''));
      lines.splice(at, 1);
      if (at < lines.length && !lines[at].trim()) lines.splice(at, 1);
      return { title: title, body: lines.join('\n') };
    }

    function getField(text, label) {
      const source = String(text || '').replace(/\r\n?/g, '\n');
      const re = new RegExp('^[ \\t]*[-*][ \\t]*' + label + '[ \\t]*[:：][ \\t]*(.*?)[ \\t]*$', 'm');
      const match = re.exec(source);
      return match ? match[1].trim() : '';
    }

    function getSection(text, label) {
      const source = String(text || '').replace(/\r\n?/g, '\n');
      const re = new RegExp('^#{1,6}[ \\t]+' + label + '[ \\t]*$', 'm');
      const match = re.exec(source);
      if (!match) return '';
      const rest = source.slice(match.index + match[0].length);
      const next = rest.search(/^#{1,6}[ \t]+\S/m);
      return next < 0 ? rest : rest.slice(0, next);
    }

    function firstParagraph(section) {
      const blocks = String(section || '').split(/\n\s*\n/);
      for (let i = 0; i < blocks.length; i++) {
        let block = blocks[i].trim();
        if (!block) continue;
        if (/^```|^#{1,6}\s|^>\s?/.test(block)) continue;
        block = block.replace(/^[-*+]\s+/gm, '').replace(/\n+/g, ' ');
        const value = plainInline(block);
        if (value) return value;
      }
      return '';
    }

    function parseProposal(text) {
      const head = stripFirstH1(text);
      return {
        title: head.title,
        created: getField(text, '创建'),
        tier: (getField(text, '分档').match(/^[SML]/i) || [''])[0].toUpperCase(),
        status: getField(text, '状态'),
        stage: getField(text, '阶段'),
        summary: firstParagraph(getSection(text, '为什么')),
      };
    }

    function parseSpec(text) {
      const head = stripFirstH1(text);
      const confirmed = text.match(/^[ \t]*(?:[-*][ \t]*)?confirmed[ \t]*:[ \t]*(\d{4}-\d{2}-\d{2})/mi);
      const quote = text.match(/^\s*>\s?(.+)$/m);
      return {
        title: head.title.replace(/\s*[·・]\s*(?:当前规格|Current spec)\s*$/i, '').trim(),
        confirmed: confirmed ? confirmed[1] : '',
        reqCount: (text.match(/^#{2,6}\s+R\d+\b/gm) || []).length,
        summary: quote ? plainInline(quote[1]) : firstParagraph(text.slice(text.indexOf('\n#') >= 0 ? text.indexOf('\n#') : 0)),
      };
    }

    function parseTasks(text, eof) {
      const source = String(text || '').replace(/\r\n?/g, '\n');
      const lines = source.split('\n');
      const stop = lines.findIndex(function (line) { return /^##\s+(验收记录|偏差记录)\b/.test(line); });
      const end = stop < 0 ? lines.length : stop;
      const items = [];
      const batches = [];
      let batch = null;
      let done = 0;
      for (let i = 0; i < end; i++) {
        const batchMatch = lines[i].match(/^##[ \t]+批次[ \t]*(\d+)\b/);
        if (batchMatch) {
          batch = { n: batchMatch[1], open: 0, unchecked: [] };
          batches.push(batch);
          continue;
        }
        const match = lines[i].match(/^\s*[-*]\s+\[([ xX])\]\s+(.*\S)\s*$/);
        if (!match) continue;
        const checked = match[1].toLowerCase() === 'x';
        if (checked) done++;
        let body = match[2];
        let verify = '';
        const marker = /[—–-]{2,}\s*验证[：:]\s*/.exec(body);
        if (marker) {
          verify = body.slice(marker.index + marker[0].length).trim();
          body = body.slice(0, marker.index).trim();
        }
        let complexity = '';
        let estimate = '';
        const metaMatch = /[ \t]*[—–-]{2,}[ \t]*复杂度[ \t]*[：:][ \t]*(低|中|高)[ \t]*[·・][ \t]*预计[ \t]*[：:][ \t]*(\d+)[ \t]*分钟[ \t]*$/.exec(body);
        if (metaMatch) {
          complexity = metaMatch[1];
          estimate = metaMatch[2];
          body = body.slice(0, metaMatch.index).trim();
        }
        let code = '';
        let reqs = [];
        let title = body;
        const codeMatch = body.match(/^(?:[*_`]{0,2})(T\d+)(?:[*_`]{0,2})\s*(.*)$/i);
        if (codeMatch) {
          code = codeMatch[1].toUpperCase();
          title = codeMatch[2];
          const reqMatch = title.match(/^\[([^\]]+)\]\s*(.*)$/);
          if (reqMatch) {
            reqs = reqMatch[1].split(/[,\s]+/).filter(Boolean);
            title = reqMatch[2];
          }
        }
        items.push({ done: checked, code: code, reqs: reqs, title: title.trim(), verify: verify, complexity: complexity, estimate: estimate });
        if (!checked && batch) {
          batch.open += 1;
          if (code) batch.unchecked.push(code);
        }
      }
      return { items: items, batches: batches, total: items.length, done: done, partial: !eof };
    }

    function countTasks(text) {
      return parseTasks(text, true);
    }

    function getChangeInfo(change) {
      const proposal = change.docs.proposal && !change.docs.proposal.error ? parseProposal(change.docs.proposal.text) : null;
      const spec = change.docs.spec && !change.docs.spec.error ? parseSpec(change.docs.spec.text) : null;
      const tasks = change.docs.tasks && !change.docs.tasks.error
        ? parseTasks(change.docs.tasks.text, change.docs.tasks.eof)
        : { items: [], total: 0, done: 0, partial: false };
      return {
        proposal: proposal,
        spec: spec,
        tasks: tasks,
        hasTasks: !!(change.docs.tasks && !change.docs.tasks.error),
        title: (proposal && proposal.title) || (spec && spec.title) || change.id,
        desc: (proposal && proposal.summary) || '',
        confirmed: spec ? spec.confirmed : '',
        reqCount: spec ? spec.reqCount : null,
      };
    }

    const DOC_TAB_DEFS = [
      { key: 'proposal', file: 'proposal.md' },
      { key: 'spec', file: 'spec.md' },
      { key: 'design', file: 'design.md' },
      { key: 'tasks', file: 'tasks.md' },
    ];

    function docTabsOf(change) {
      return DOC_TAB_DEFS.map(function (def) { return def.key; }).filter(function (key) {
        return !!(change.docs && change.docs[key]);
      });
    }

    function isDirEntry(entry) {
      if (!entry) return false;
      if (entry.isDirectory) return true;
      const kind = String(entry.type || entry.kind || '').toLowerCase();
      return kind === 'directory' || kind === 'dir';
    }

    function isFileEntry(entry) {
      if (!entry || isDirEntry(entry)) return false;
      if (entry.isFile) return true;
      const kind = String(entry.type || entry.kind || '').toLowerCase();
      return kind === 'file';
    }

    function entryName(entry) {
      return entry && typeof entry.name === 'string' ? entry.name : '';
    }

    function safeName(name) {
      return !!name && name !== '.' && name !== '..' && name.indexOf('/') < 0 && name.indexOf('\\') < 0 && name.indexOf('\u0000') < 0;
    }

    function isBlankLine(line) {
      return !line || !line.trim();
    }

    function listMatch(line) {
      const match = /^([ \t]*)([-+*]|\d+[.)])[ \t]+(.*)$/.exec(line);
      if (!match) return null;
      const ordered = /\d/.test(match[2]);
      return {
        indent: match[1].replace(/\t/g, '    ').length,
        ordered: ordered,
        number: ordered ? (parseInt(match[2], 10) || 1) : 0,
        text: match[3],
      };
    }

    function splitTableRow(line) {
      let text = String(line).trim();
      if (text.charAt(0) === '|') text = text.slice(1);
      if (text.charAt(text.length - 1) === '|') text = text.slice(0, -1);
      return text.split('|').map(function (cell) { return cell.trim(); });
    }

    function isTableDelimiter(line) {
      const text = String(line).trim();
      if (!text || text.indexOf('-') < 0 || !/[|:]/.test(text)) return false;
      return /^[\s|:\-]+$/.test(text);
    }

    function renderInlineMarkdown(value) {
      const stash = [];
      function hold(html) {
        stash.push(html);
        return '\u0000' + (stash.length - 1) + '\u0000';
      }
      let text = esc(value === null || value === undefined ? '' : value);
      text = text.replace(/`([^`\n]+)`/g, function (_, code) {
        return hold('<code>' + code + '</code>');
      });
      text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, function (_, alt) {
        return alt;
      });
      text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, function (_, label, target) {
        const href = target.trim().split(/\s+/)[0];
        if (!/^(https?:|mailto:)/i.test(href)) return label;
        return hold('<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + label + '</a>');
      });
      text = text.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
      text = text.replace(/__([^_\n]+)__/g, '<strong>$1</strong>');
      text = text.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
      text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
      for (let pass = 0; pass < 4; pass++) {
        if (text.indexOf('\u0000') < 0) break;
        text = text.replace(/\u0000(\d+)\u0000/g, function (_, index) {
          return stash[Number(index)] || '';
        });
      }
      return text;
    }

    function isBlockStart(lines, index) {
      const line = lines[index];
      if (line === undefined) return true;
      if (/^\s{0,3}(`{3,}|~{3,})/.test(line)) return true;
      if (/^ {0,3}#{1,6}[ \t]+\S/.test(line)) return true;
      if (/^\s{0,3}>/.test(line)) return true;
      if (/^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line)) return true;
      if (listMatch(line)) return true;
      if (line.indexOf('|') >= 0 && index + 1 < lines.length && isTableDelimiter(lines[index + 1])) return true;
      return false;
    }

    function renderMdBlocks(input, toc) {
      const lines = String(input === null || input === undefined ? '' : input).replace(/\r\n?/g, '\n').split('\n');
      let output = '';
      let i = 0;
      while (i < lines.length) {
        const line = lines[i];
        if (isBlankLine(line)) { i++; continue; }

        const fence = /^\s{0,3}(`{3,}|~{3,})(.*)$/.exec(line);
        if (fence) {
          const marks = fence[1];
          const closeRe = new RegExp('^\\s{0,3}' + (marks.charAt(0) === '`' ? '`' : '~') + '{' + marks.length + ',}\\s*$');
          let j = i + 1;
          while (j < lines.length && !closeRe.test(lines[j])) j++;
          output += '<pre><code>' + esc(lines.slice(i + 1, j).join('\n')) + '</code></pre>';
          i = j + 1;
          continue;
        }

        const heading = /^ {0,3}(#{1,6})[ \t]+(.*)$/.exec(line);
        if (heading) {
          const level = heading[1].length;
          const text = heading[2].replace(/[ \t]+#+[ \t]*$/, '');
          let idAttr = '';
          if (level === 2 && toc && toc.items) {
            const id = 'sdd-' + toc.prefix + '-h' + (toc.items.length + 1);
            toc.items.push({ id: id, title: plainInline(text) });
            idAttr = ' id="' + esc(id) + '"';
          }
          output += '<h' + level + idAttr + '>' + renderInlineMarkdown(text) + '</h' + level + '>';
          i++;
          continue;
        }

        if (/^\s{0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/.test(line)) {
          output += '<hr>';
          i++;
          continue;
        }

        if (/^\s{0,3}>/.test(line)) {
          const inner = [];
          let j = i;
          while (j < lines.length && /^\s{0,3}>/.test(lines[j])) {
            inner.push(lines[j].replace(/^\s{0,3}>\s?/, ''));
            j++;
          }
          output += '<blockquote>' + renderMdBlocks(inner.join('\n'), toc) + '</blockquote>';
          i = j;
          continue;
        }

        if (line.indexOf('|') >= 0 && i + 1 < lines.length && isTableDelimiter(lines[i + 1])) {
          const header = splitTableRow(line);
          let j = i + 2;
          const rows = [];
          while (j < lines.length && !isBlankLine(lines[j]) && lines[j].indexOf('|') >= 0) {
            if (!isTableDelimiter(lines[j])) rows.push(splitTableRow(lines[j]));
            j++;
          }
          let table = '<table><thead><tr>' + header.map(function (cell) {
            return '<th>' + renderInlineMarkdown(cell) + '</th>';
          }).join('') + '</tr></thead>';
          if (rows.length) {
            table += '<tbody>' + rows.map(function (row) {
              return '<tr>' + header.map(function (_, index) {
                return '<td>' + renderInlineMarkdown(row[index] || '') + '</td>';
              }).join('') + '</tr>';
            }).join('') + '</tbody>';
          }
          output += table + '</table>';
          i = j;
          continue;
        }

        const firstList = listMatch(line);
        if (firstList) {
          const base = firstList.indent;
          const ordered = firstList.ordered;
          const items = [];
          let current = null;
          let j = i;
          while (j < lines.length) {
            if (isBlankLine(lines[j])) {
              let k = j + 1;
              while (k < lines.length && isBlankLine(lines[k])) k++;
              if (k < lines.length) {
                const next = listMatch(lines[k]);
                if (next && next.indent >= base) {
                  if (current) current.push('');
                  j = k;
                  continue;
                }
              }
              break;
            }
            const match = listMatch(lines[j]);
            if (match && match.indent < base) break;
            if (match && match.indent === base) {
              current = [match.text];
              items.push(current);
              j++;
              continue;
            }
            if (!current) break;
            const whitespace = /^[ \t]*/.exec(lines[j])[0].replace(/\t/g, '    ');
            const remove = Math.min(whitespace.length, base + 2);
            current.push(whitespace.slice(remove) + lines[j].replace(/^[ \t]*/, ''));
            j++;
          }
          let list = ordered
            ? '<ol' + (firstList.number !== 1 ? ' start="' + firstList.number + '"' : '') + '>'
            : '<ul>';
          for (let n = 0; n < items.length; n++) {
            const item = items[n];
            let check = '';
            const task = /^\[([ xX])\]\s+(.*)$/.exec(item[0] || '');
            if (task) {
              check = '<span class="md-check" aria-hidden="true">' + (task[1].toLowerCase() === 'x' ? '☑' : '☐') + '</span> ';
              item[0] = task[2];
            }
            let content = renderMdBlocks(item.join('\n'), toc);
            if (check) {
              if (content.indexOf('<p>') === 0) content = '<p>' + check + content.slice(3);
              else content = check + content;
            }
            list += '<li>' + content + '</li>';
          }
          list += ordered ? '</ol>' : '</ul>';
          output += list;
          i = j;
          continue;
        }

        let j = i + 1;
        while (j < lines.length && !isBlankLine(lines[j]) && !isBlockStart(lines, j)) j++;
        output += '<p>' + renderInlineMarkdown(lines.slice(i, j).join('\n')) + '</p>';
        i = j;
      }
      return output;
    }

    function sddSafe(path) {
      if (path === 'sdd') return true;
      if (typeof path !== 'string' || path.indexOf('sdd/') !== 0) return false;
      if (path.charAt(0) === '/' || path.indexOf('\\') >= 0) return false;
      return path.slice(4).split('/').every(function (part) {
        return !!part && part !== '.' && part !== '..';
      });
    }

    // DSH 0.4 takes a WorkspaceLocation ({ path, hostId? }) with an absolute
    // path instead of a session-relative path string. The session's working
    // directory and optional exec host come from the session list snapshot
    // (workingDirectoryHost / workingDirectory projections).
    function workspaceFromSessions(state, sessionId) {
      if (!state || !state.byId || sessionId === undefined || sessionId === null) return { root: '', hostId: '' };
      const session = state.byId[sessionId];
      if (!session) return { root: '', hostId: '' };
      const snapshot = state.projectionsBySession && state.projectionsBySession[sessionId];
      const values = snapshot && snapshot.values ? snapshot.values : null;
      const host = values && values.workingDirectoryHost;
      const hostId = host && typeof host.id === 'string' ? host.id : '';
      let root = '';
      if (host && typeof host.cwd === 'string' && host.cwd.length > 0) root = host.cwd;
      else if (values && typeof values.workingDirectory === 'string' && values.workingDirectory.length > 0) root = values.workingDirectory;
      else if (typeof session.cwd === 'string') root = session.cwd;
      return { root: root, hostId: hostId };
    }

    function sddLocation(workspace, path) {
      if (!workspace || typeof workspace.root !== 'string' || workspace.root.length === 0) return null;
      const base = workspace.root.replace(/[\\/]+$/, '');
      const sep = workspace.root.indexOf('\\') >= 0 && workspace.root.indexOf('/') < 0 ? '\\' : '/';
      const rel = String(path).replace(/\//g, sep);
      const location = { path: base.length > 0 ? base + sep + rel : sep + rel };
      if (workspace.hostId) location.hostId = workspace.hostId;
      return location;
    }

    async function listSdd(remote, sessionId, workspace, path, signal) {
      if (!sddSafe(path)) return { ok: false, error: { code: 'sdd/invalid-path' } };
      const location = sddLocation(workspace, path);
      if (!location) return { ok: false, error: { code: 'sdd/no-workspace' } };
      return remote.workspaceFiles.list(sessionId, location, signal);
    }

    async function readSddPage(remote, sessionId, workspace, path, offset, limit, signal) {
      if (!sddSafe(path)) return { ok: false, error: { code: 'sdd/invalid-path' } };
      const location = sddLocation(workspace, path);
      if (!location) return { ok: false, error: { code: 'sdd/no-workspace' } };
      try {
        return await remote.workspaceFiles.read(sessionId, location, {
          offset: offset || 1,
          limit: limit || PAGE_LINES,
        }, signal);
      } catch (error) {
        if (isAbort(error)) throw error;
        return { ok: false, error: { code: 'sdd/transport', message: String((error && error.message) || error) } };
      }
    }

    function docFromRead(path, result) {
      if (!result || !result.ok) {
        return { path: path, error: (result && result.error) || { code: 'error' } };
      }
      const value = result.value || {};
      return {
        path: path,
        text: String(value.text || ''),
        offset: Number(value.offset) || 1,
        lines: Number(value.lines) || 0,
        eof: !!value.eof,
        version: value.version,
        bytes: value.bytes,
      };
    }

    async function loadSddData(remote, sessionId, workspace, signal) {
      if (!remote || !remote.workspaceFiles) {
        return { ok: false, error: { code: 'sdd/workspace-files-unavailable' } };
      }
      const rootResult = await listSdd(remote, sessionId, workspace, 'sdd', signal);
      if (!rootResult.ok) {
        if (isMissing(rootResult.error)) {
          return {
            ok: true,
            value: {
              exists: false,
              changes: [], specs: [], archives: [],
              readme: null, roadmap: null,
              issues: [], hasChanges: false, hasSpecs: false, hasArchive: false,
            },
          };
        }
        return { ok: false, error: rootResult.error };
      }

      const issues = [];
      const root = rootResult.value || {};
      if (root.truncated) issues.push({ path: 'sdd', code: 'list-truncated' });
      const rootEntries = Array.isArray(root.entries) ? root.entries : [];
      const rootByName = Object.create(null);
      rootEntries.forEach(function (entry) {
        const name = entryName(entry);
        if (safeName(name)) rootByName[name] = entry;
      });
      const hasChanges = !!(rootByName.changes && isDirEntry(rootByName.changes));
      const hasSpecs = !!(rootByName.specs && isDirEntry(rootByName.specs));
      const hasArchive = !!(rootByName.archive && isDirEntry(rootByName.archive));

      async function listChild(path) {
        const result = await listSdd(remote, sessionId, workspace, path, signal);
        if (!result.ok) {
          if (!isMissing(result.error)) issues.push({ path: path, code: codeOf(result.error) });
          return null;
        }
        if (result.value && result.value.truncated) issues.push({ path: path, code: 'list-truncated' });
        return result.value || null;
      }

      async function readDoc(path) {
        const result = await readSddPage(remote, sessionId, workspace, path, 1, PAGE_LINES, signal);
        const doc = docFromRead(path, result);
        if (doc.error) issues.push({ path: path, code: codeOf(doc.error) });
        return doc;
      }

      async function readIfPresent(path, entry) {
        return entry && isFileEntry(entry) ? readDoc(path) : null;
      }

      const readme = await readIfPresent('sdd/README.md', rootByName['README.md']);
      const roadmap = await readIfPresent('sdd/roadmap.md', rootByName['roadmap.md']);

      const changes = [];
      if (hasChanges) {
        const listing = await listChild('sdd/changes');
        const entries = listing && Array.isArray(listing.entries) ? listing.entries : [];
        for (const entry of entries) {
          if (!isDirEntry(entry)) continue;
          const id = entryName(entry);
          if (!safeName(id)) continue;
          const path = 'sdd/changes/' + id;
          const detail = await listChild(path);
          const files = detail && Array.isArray(detail.entries) ? detail.entries : [];
          const docs = {};
          for (const def of DOC_TAB_DEFS) {
            const fileEntry = files.find(function (candidate) {
              return entryName(candidate) === def.file && isFileEntry(candidate);
            });
            if (fileEntry) docs[def.key] = await readDoc(path + '/' + fileEntry.name);
          }
          changes.push({ id: id, path: path, docs: docs });
        }
      }
      changes.sort(function (a, b) {
        const aText = a.docs.proposal && !a.docs.proposal.error ? a.docs.proposal.text : '';
        const bText = b.docs.proposal && !b.docs.proposal.error ? b.docs.proposal.text : '';
        const aDate = getField(aText, '创建');
        const bDate = getField(bText, '创建');
        return (bDate || '').localeCompare(aDate || '') || a.id.localeCompare(b.id);
      });

      const specs = [];
      if (hasSpecs) {
        const listing = await listChild('sdd/specs');
        const entries = listing && Array.isArray(listing.entries) ? listing.entries : [];
        const files = entries
          .filter(function (entry) { return isFileEntry(entry) && /\.md$/i.test(entryName(entry)) && safeName(entryName(entry)); })
          .sort(function (a, b) { return entryName(a).localeCompare(entryName(b)); });
        for (const fileEntry of files) {
          const file = entryName(fileEntry);
          const path = 'sdd/specs/' + file;
          specs.push({ name: file, path: path, doc: await readDoc(path) });
        }
      }

      const archives = [];
      if (hasArchive) {
        const listing = await listChild('sdd/archive');
        const entries = listing && Array.isArray(listing.entries) ? listing.entries : [];
        const directories = entries
          .filter(function (entry) { return isDirEntry(entry) && safeName(entryName(entry)); })
          .sort(function (a, b) { return entryName(b).localeCompare(entryName(a)); });
        for (const entry of directories) {
          const name = entryName(entry);
          const path = 'sdd/archive/' + name;
          const detail = await listChild(path);
          const files = detail && Array.isArray(detail.entries) ? detail.entries : [];
          const docNames = files
            .filter(function (file) { return isFileEntry(file) && /\.md$/i.test(entryName(file)) && safeName(entryName(file)); })
            .map(function (file) { return entryName(file); })
            .sort();
          const proposalEntry = files.find(function (file) { return entryName(file) === 'proposal.md' && isFileEntry(file); });
          const proposal = proposalEntry ? await readDoc(path + '/proposal.md') : null;
          const dateMatch = /^(\d{4}-\d{2}-\d{2})-(.+)$/.exec(name);
          archives.push({
            name: name,
            path: path,
            date: dateMatch ? dateMatch[1] : '',
            slug: dateMatch ? dateMatch[2] : name,
            docsCount: docNames.length,
            proposal: proposal,
          });
        }
      }
      archives.sort(function (a, b) { return b.name.localeCompare(a.name); });

      return {
        ok: true,
        value: {
          exists: true,
          readme: readme,
          roadmap: roadmap,
          changes: changes,
          specs: specs,
          archives: archives,
          issues: issues,
          hasChanges: hasChanges,
          hasSpecs: hasSpecs,
          hasArchive: hasArchive,
        },
      };
    }

    function findDocByPath(data, path) {
      if (!data) return null;
      if (data.readme && data.readme.path === path) return data.readme;
      if (data.roadmap && data.roadmap.path === path) return data.roadmap;
      for (const change of data.changes) {
        for (const key of Object.keys(change.docs)) {
          if (change.docs[key] && change.docs[key].path === path) return change.docs[key];
        }
      }
      for (const spec of data.specs) if (spec.doc && spec.doc.path === path) return spec.doc;
      for (const archive of data.archives) if (archive.proposal && archive.proposal.path === path) return archive.proposal;
      return null;
    }

    function appendPageToData(data, path, page) {
      function merge(doc) {
        if (!doc || doc.path !== path || doc.error) return doc;
        return {
          ...doc,
          text: doc.text + (doc.text && page.text ? '\n' : '') + page.text,
          lines: (doc.lines || 0) + (page.lines || 0),
          eof: !!page.eof,
          version: page.version,
          bytes: page.bytes,
        };
      }
      return {
        ...data,
        readme: merge(data.readme),
        roadmap: merge(data.roadmap),
        changes: data.changes.map(function (change) {
          const docs = { ...change.docs };
          for (const key of Object.keys(docs)) if (docs[key] && docs[key].path === path) docs[key] = merge(docs[key]);
          return { ...change, docs: docs };
        }),
        specs: data.specs.map(function (spec) { return { ...spec, doc: merge(spec.doc) }; }),
        archives: data.archives.map(function (archive) { return { ...archive, proposal: merge(archive.proposal) }; }),
      };
    }

    function collectWatchPaths(data) {
      const paths = ['sdd'];
      if (data.hasChanges) {
        paths.push('sdd/changes');
        for (const change of data.changes) paths.push(change.path);
      }
      if (data.hasSpecs) paths.push('sdd/specs');
      if (data.hasArchive) {
        paths.push('sdd/archive');
        for (const archive of data.archives) paths.push(archive.path);
      }
      return paths.filter(function (path, index, all) { return all.indexOf(path) === index; });
    }

    function watchSddPath(remote, sessionId, workspace, path, onEvent) {
      if (!remote || typeof remote.$stream !== 'function') return function () {};
      const location = sddLocation(workspace, path);
      if (!location) return function () {};
      let stream = null;
      try {
        stream = remote.$stream({
          name: 'sdd watch: ' + path,
          open: function (lifetime) { return remote.workspaceFiles.changes(sessionId, location, lifetime); },
          ended: function () { return new Error('sdd watch ended: ' + path); },
        });
      } catch (error) {
        return function () {};
      }
      let closed = false;
      (async function () {
        try {
          for await (const item of stream) {
            if (closed) break;
            const value = item && item.value;
            if (!value) continue;
            if (value.kind === 'ready') {
              if (item && typeof item.accept === 'function') item.accept();
              continue;
            }
            if (value.kind === 'change') onEvent();
          }
        } catch (error) {
          /* A watch ending is not a read failure: the next manual refresh still works. */
        }
      })();
      return function () {
        closed = true;
        try {
          const disposed = stream && stream.dispose ? stream.dispose() : null;
          if (disposed && typeof disposed.catch === 'function') disposed.catch(function () {});
        } catch (error) {}
      };
    }

    const FLOW_STEPS = ['proposal', 'spec', 'gate1', 'build', 'verify', 'gate2', 'archive'];

    function stateCardHtml(iconName, title, desc, extra) {
      return '<div class="state-wrap"><div class="state-card"><div class="state-icon">' + icon(iconName, 24) +
        '</div><h2 class="state-title">' + esc(title) + '</h2><p class="state-desc">' + esc(desc) + '</p>' +
        (extra || '') + '</div></div>';
    }

    function retryButtonHtml(t, focusAfter) {
      return '<button class="btn-ghost" type="button" data-sdd-action="refresh"' +
        (focusAfter ? ' data-sdd-focus-after="' + esc(focusAfter) + '"' : '') +
        '>' + esc(t('state.retry')) + '</button>';
    }

    function renderKitDocHtml(t, doc) {
      return '<details class="kit-doc"><summary><span class="kit-doc-label">' + esc(t(doc.key)) +
        '</span><span class="kit-doc-path">' + esc(doc.path) + '</span></summary>' +
        '<div class="kit-doc-body md">' + renderMdBlocks(doc.text) + '</div></details>';
    }

    function renderKitHtml(t) {
      const rules = [
        { key: 'kit.doc.readme', path: 'sdd/README.md', text: KIT.readme },
        { key: 'kit.doc.design', path: 'docs/sdd-flow-lite-v0.1.md', text: KIT.design },
        { key: 'kit.doc.agents', path: 'AGENTS.md', text: KIT.agents },
      ];
      const templates = [
        { key: 'kit.doc.proposal', path: 'sdd/templates/proposal.md', text: KIT.templates.proposal },
        { key: 'kit.doc.spec', path: 'sdd/templates/spec.md', text: KIT.templates.spec },
        { key: 'kit.doc.tasks', path: 'sdd/templates/tasks.md', text: KIT.templates.tasks },
        { key: 'kit.doc.designTemplate', path: 'sdd/templates/design.md', text: KIT.templates.design },
      ];
      function groupHtml(title, list) {
        let html = '<div class="kit-group"><h4>' + esc(title) + '</h4><div class="kit-docs">';
        for (const doc of list) html += renderKitDocHtml(t, doc);
        return html + '</div></div>';
      }
      return '<section class="kit-section" aria-labelledby="sdd-kit-title"><div class="kit-head"><div>' +
        '<p class="eyebrow">SDD KIT</p><h3 class="kit-title" id="sdd-kit-title">' + esc(t('kit.title')) +
        '</h3></div><span class="kit-version">' + esc(t('kit.version', { version: KIT.version })) + '</span></div>' +
        '<p class="kit-desc">' + esc(t('kit.desc')) + '</p>' +
        groupHtml(t('kit.rules'), rules) + groupHtml(t('kit.templates'), templates) + '</section>';
    }

    function initSummaryText(t, counts) {
      const source = counts || {};
      return t('init.summary', {
        create: Number(source.create) || 0,
        skip: Number(source.skip) || 0,
        append: Number(source.append) || 0,
        blocked: Number(source.blocked) || 0,
      });
    }

    function initEntryHtml(t, entry, outcomeMode) {
      const state = String(outcomeMode ? entry.outcome : entry.action) || '';
      const labelKey = (outcomeMode ? 'init.outcome.' : 'init.action.') + state;
      let label = t(labelKey);
      if (label === labelKey) label = state || '—';
      let html = '<li class="init-row is-' + esc(state) + '"><span class="init-badge">' + esc(label) + '</span>' +
        '<span class="init-path">' + esc(entry.path || '') + '</span>' +
        '<span class="init-kind">' + esc(entry.kind === 'dir' ? t('init.kind.dir') : t('init.kind.file')) + '</span>';
      if (entry.reason) html += '<span class="init-reason">' + esc(t('init.reason', { reason: entry.reason })) + '</span>';
      return html + '</li>';
    }

    function initListHtml(t, entries, outcomeMode) {
      if (!entries || !entries.length) return '';
      let html = '<ul class="init-list" aria-label="' + esc(t('init.planTitle')) + '">';
      for (const entry of entries) html += initEntryHtml(t, entry, outcomeMode);
      return html + '</ul>';
    }

    function renderInitPanelHtml(t, init) {
      const status = init && init.status ? init.status : 'idle';
      if (status === 'previewing' || status === 'applying') {
        const text = status === 'applying' ? t('init.applying') : t('init.previewing');
        return '<div class="init-panel" role="status" aria-live="polite"><div class="init-busy"><span class="init-spinner" aria-hidden="true"></span>' +
          esc(text) + '</div></div>';
      }
      if (status === 'error') {
        return '<div class="init-panel" role="alert"><h3 class="init-title">' + esc(t('init.errorTitle')) +
          '</h3><p class="init-message">' + esc(t('init.errorDesc', { message: init.message || t('state.retry') })) +
          '</p><div class="state-actions"><button class="btn-primary" type="button" data-sdd-action="init-preview" data-sdd-focus="init-retry">' +
          esc(t('init.retry')) + '</button><button class="btn-ghost" type="button" data-sdd-action="init-cancel">' +
          esc(t('init.cancel')) + '</button></div></div>';
      }
      const payload = init && init.payload ? init.payload : {};
      if (status === 'preview') {
        const counts = payload.counts || {};
        const blocked = Number(counts.blocked) || 0;
        const canApply = payload.canApply !== false && blocked === 0 && !!payload.token;
        let html = '<div class="init-panel"><div class="init-panel-head"><h3 class="init-title">' + esc(t('init.planTitle')) +
          '</h3><span class="init-kit-version">SDD Kit ' + esc(t('kit.version', { version: payload.kitVersion || KIT.version })) +
          '</span></div><p class="init-message">' + esc(initSummaryText(t, counts)) + '</p>';
        if ((Number(counts.create) || 0) + (Number(counts.append) || 0) === 0 && blocked === 0) {
          html += '<p class="init-message init-empty">' + esc(t('init.emptyPlan')) + '</p>';
        }
        html += initListHtml(t, payload.entries, false);
        if (blocked > 0) html += '<p class="init-warning">' + esc(t('init.blockedHint')) + '</p>';
        html += '<p class="init-hint">' + esc(t('init.confirmHint')) + '</p><div class="init-actions">';
        if (canApply) {
          html += '<button class="btn-primary" type="button" data-sdd-action="init-apply" data-sdd-focus="init-confirm">' +
            esc(t('init.confirm')) + '</button>';
        }
        html += '<button class="btn-ghost" type="button" data-sdd-action="init-preview" data-sdd-focus="init-retry">' +
          esc(t('init.retry')) + '</button><button class="btn-ghost" type="button" data-sdd-action="init-cancel">' +
          esc(t('init.cancel')) + '</button></div></div>';
        return html;
      }
      if (status === 'applied') {
        const failed = Number(payload.counts && payload.counts.failed) || 0;
        const ok = payload.ok === true;
        let html = '<div class="init-panel"><div class="init-panel-head"><h3 class="init-title">' +
          esc(ok ? t('init.successToast') : t('init.partialTitle')) + '</h3>';
        if (failed) html += '<span class="init-kit-version">' + esc(t('init.failedCount', { n: failed })) + '</span>';
        html += '</div>';
        if (!ok) {
          html += '<p class="init-message">' + esc(t('init.partialDesc')) + '</p>';
          if (payload.message) html += '<p class="init-message">' + esc(t('init.errorDesc', { message: payload.message })) + '</p>';
        }
        html += initListHtml(t, payload.entries, true) + '<div class="state-actions">' +
          '<button class="btn-primary" type="button" data-sdd-action="init-preview" data-sdd-focus="init-retry">' +
          esc(t('init.retry')) + '</button><button class="btn-ghost" type="button" data-sdd-action="init-cancel">' +
          esc(t('init.cancel')) + '</button></div></div>';
        return html;
      }
      return '';
    }

    function missingStateHtml(t, init) {
      const status = init && init.status ? init.status : 'idle';
      const kitFold = '<details class="missing-kit"><summary>' + esc(t('init.kitTitle')) +
        '</summary><div class="missing-kit-body">' + renderKitHtml(t) + '</div></details>';
      if (status === 'idle') {
        return stateCardHtml('layers', t('state.missingTitle'), t('state.missingDesc'),
          '<p class="state-desc init-lead">' + esc(t('init.desc')) + '</p><div class="state-actions">' +
          '<button class="btn-primary" type="button" data-sdd-action="init-preview" data-sdd-focus="init-open">' +
          esc(t('init.action')) + '</button>' + retryButtonHtml(t, 'init-open') + '</div>') + kitFold;
      }
      return '<div class="state-wrap"><div class="state-card init-state-card"><div class="state-icon">' + icon('layers', 24) +
        '</div><h2 class="state-title">' + esc(t('state.missingTitle')) + '</h2>' + renderInitPanelHtml(t, init) +
        '</div></div>' + kitFold;
    }

    function loadingStateHtml(t) {
      return '<div class="loading-card" role="status">' + esc(t('state.loading')) + '</div>';
    }

    function errorStateHtml(t, error) {
      const code = codeOf(error);
      return stateCardHtml('file', t('state.errorTitle'), t('state.errorDesc'),
        '<p class="state-code">' + esc(t('state.errorCode', { code: code })) + '</p>' +
        '<div class="state-actions">' + retryButtonHtml(t, 'nav-overview') + '</div>');
    }

    function noSessionStateHtml(t) {
      return stateCardHtml('layers', t('state.noSessionTitle'), t('state.noSessionDesc'), '');
    }

    function chipsForChange(t, info) {
      const proposal = info.proposal || {};
      const chips = [];
      chips.push('<span class="chip ' + (info.confirmed ? 'status' : 'neutral') + '">' +
        esc(info.confirmed ? t('chip.confirmed') : t('chip.unconfirmed')) + '</span>');
      if (proposal.tier) chips.push('<span class="chip neutral">' + esc(t('chip.tier', { tier: proposal.tier })) + '</span>');
      if (proposal.stage) chips.push('<span class="chip neutral">' + esc(t('chip.stage', { stage: proposal.stage })) + '</span>');
      if (proposal.created) chips.push('<span class="chip neutral">' + esc(t('chip.created', { date: proposal.created })) + '</span>');
      return chips.join('');
    }

    function taskProgressNote(t, tasks) {
      if (!tasks || !tasks.total) return t('overview.noTasks');
      if (tasks.partial) return t('overview.partialTasks');
      if (tasks.done >= tasks.total) return t('overview.allDone');
      return t('overview.remaining', { n: tasks.total - tasks.done });
    }

    function changeStatusOf(info) {
      const raw = info.proposal && info.proposal.status ? String(info.proposal.status).trim().toLowerCase() : '';
      if (raw) return raw;
      return info.confirmed ? 'spec-confirmed' : 'draft';
    }

    function formatTaskCodes(codes) {
      const list = (codes || []).slice();
      if (!list.length) return '';
      const number = function (code) { return parseInt(String(code).replace(/^T/i, ''), 10); };
      if (list.every(function (code) { return !isNaN(number(code)); })) {
        list.sort(function (a, b) { return number(a) - number(b); });
      }
      const nums = list.map(number);
      let consecutive = list.length > 1 && nums.every(function (n) { return !isNaN(n); });
      if (consecutive) {
        for (let i = 1; i < nums.length; i++) if (nums[i] !== nums[i - 1] + 1) consecutive = false;
      }
      return consecutive ? list[0] + '–' + list[list.length - 1] : list.join(', ');
    }

    function nextStepOf(info) {
      const status = changeStatusOf(info);
      if (status === 'draft') return { key: 'next.draft' };
      if (status === 'awaiting-acceptance') return { key: 'next.awaiting' };
      if (status === 'done') return { key: 'next.done' };
      if (status !== 'spec-confirmed') return null;
      const tasks = info.tasks || { items: [], batches: [], total: 0, done: 0 };
      if (!info.hasTasks || !tasks.total) return { key: 'next.writeTasks' };
      if (tasks.done >= tasks.total) return { key: 'next.gate2' };
      const batches = tasks.batches || [];
      for (let i = 0; i < batches.length; i++) {
        if (batches[i].open > 0) {
          const codes = formatTaskCodes(batches[i].unchecked);
          if (codes) return { key: 'next.batch', params: { n: batches[i].n, codes: codes } };
          break;
        }
      }
      const next = (tasks.items || []).find(function (item) { return !item.done; });
      if (next && next.code) return { key: 'next.task', params: { code: next.code } };
      return null;
    }

    function nextStepHtml(t, info) {
      const step = nextStepOf(info);
      if (!step) return '';
      return '<p class="next-step"><span class="next-step-label">' + esc(t('next.label')) + '</span>' +
        '<span class="next-step-text">' + esc(t(step.key, step.params)) + '</span></p>';
    }

    function taskMetaHtml(t, item) {
      const bits = [];
      const complexityKeys = { '低': 'low', '中': 'medium', '高': 'high' };
      if (item.complexity) {
        bits.push(esc(t('doc.taskComplexity')) + ' <b>' + esc(t('complexity.' + (complexityKeys[item.complexity] || 'low'))) + '</b>');
      }
      if (item.estimate) {
        bits.push(esc(t('doc.taskEstimate')) + ' <b>' + esc(t('doc.taskMinutes', { n: item.estimate })) + '</b>');
      }
      return bits.length ? '<span class="task-meta">' + bits.join(' · ') + '</span>' : '';
    }

    function progressBarsHtml(tasks) {
      const total = tasks ? tasks.total : 0;
      const done = tasks ? tasks.done : 0;
      const count = total > 0 ? Math.min(total, 8) : 1;
      const filled = total > 0 ? Math.round((done / total) * count) : 0;
      let html = '<div class="progress-bars" aria-hidden="true">';
      for (let i = 0; i < count; i++) html += i < filled ? '<i class="on"></i>' : '<i></i>';
      return html + '</div>';
    }

    function getSpecInfo(spec) {
      const parsed = spec.doc && !spec.doc.error ? parseSpec(spec.doc.text) : { title: '', summary: '', reqCount: 0, confirmed: '' };
      return {
        name: spec.name,
        title: parsed.title || spec.name.replace(/\.md$/i, ''),
        summary: parsed.summary || '',
        reqCount: parsed.reqCount || 0,
        confirmed: parsed.confirmed || '',
      };
    }

    function getArchiveInfo(archive) {
      const proposal = archive.proposal && !archive.proposal.error ? parseProposal(archive.proposal.text) : null;
      return {
        title: (proposal && proposal.title) || archive.slug || archive.name,
        tier: proposal ? proposal.tier : '',
        status: proposal ? proposal.status : '',
        stage: proposal ? proposal.stage : '',
        created: proposal ? proposal.created : '',
      };
    }

    function getLevelCards(text) {
      const levels = [];
      const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      for (const line of lines) {
        if (line.indexOf('|') < 0) continue;
        const cells = splitTableRow(line);
        if (cells.length < 3) continue;
        const first = plainInline(cells[0]);
        const match = /^([SML])\s*[·・]\s*(.+)$/.exec(first);
        if (!match) continue;
        let name = match[2].trim();
        const isDefault = /(?:默认|default)/i.test(name);
        name = name.replace(/\s*[（(]\s*(?:默认|default)\s*[）)]\s*/i, '').trim();
        levels.push({ mark: match[1], name: name, criteria: cells[1], output: cells[2], isDefault: isDefault });
      }
      return levels;
    }

    function getRoadmapRows(text) {
      const rows = [];
      const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      for (const line of lines) {
        if (line.indexOf('|') < 0) continue;
        const cells = splitTableRow(line);
        if (cells.length < 4) continue;
        if (!/^v?\d/i.test(plainInline(cells[0]))) continue;
        rows.push({ version: cells[0], deliver: cells[1], changeId: cells[2], status: cells[3] });
      }
      return rows;
    }

    function prettyCwd(value) {
      const text = String(value || '');
      if (!text) return '';
      return text.replace(/^\/Users\/[^/]+/, '~').replace(/^\/home\/[^/]+/, '~');
    }

    function renderProjectHeadHtml(t, cwd, refreshing, data, view) {
      const shownCwd = prettyCwd(cwd);
      const projectName = 'SDD-Flow';
      const pathHtml = shownCwd
        ? '<p class="project-path">' + icon('folder', 13) + esc(shownCwd) +
          '<span class="path-sep" aria-hidden="true">/</span><span>sdd</span></p>'
        : '<p class="project-path">' + icon('folder', 13) + esc(t('rail.source')) + ' <code>sdd/</code></p>';
      const tabs = data && data.exists ? renderTopTabsHtml(t, data, view) : '';
      return '<header class="project-head"><div class="project-id"><div class="project-brand">' + LOGO_SVG +
        '<div class="project-brand-text"><p class="eyebrow">' + esc(t('project.eyebrow')) + '</p>' +
        '<div class="project-title-line"><h1>' + esc(projectName) + '</h1><span class="version-pill">' +
        esc(t('project.badge')) + '</span></div>' + pathHtml + '</div></div></div>' + tabs +
        '<div class="project-side"><span class="read-state">' + icon('lock', 12) +
        esc(t('project.readonly')) + '</span><button class="refresh' + (refreshing ? ' is-spinning' : '') +
        '" type="button" data-sdd-action="refresh" data-sdd-focus="refresh" aria-label="' + esc(t('project.refresh')) +
        '" title="' + esc(t('project.refresh')) + '">' + icon('refresh', 15) + '</button></div></header>';
    }

    function renderTopTabsHtml(t, data, view) {
      const active = view === 'change' || view === 'changes' ? 'changes' : view;
      const defs = [
        { key: 'overview', icon: 'grid', count: null },
        { key: 'changes', icon: 'branch', count: data.changes.length },
        { key: 'specs', icon: 'file', count: data.specs.length },
        { key: 'archive', icon: 'archive', count: data.archives.length },
        { key: 'flow', icon: 'steps', count: null },
      ];
      let html = '<div class="top-tabs" role="tablist" aria-label="' + esc(t('nav.aria')) + '">';
      for (const def of defs) {
        const on = active === def.key;
        html += '<button class="top-tab' + (on ? ' is-active' : '') + '" type="button" role="tab" id="sdd-top-tab-' +
          def.key + '" aria-selected="' + (on ? 'true' : 'false') + '" aria-controls="sdd-flow-' + def.key +
          '" tabindex="' + (on ? '0' : '-1') + '" data-sdd-action="nav" data-sdd-target="' + def.key +
          '" data-sdd-focus="nav-' + def.key + '">' + icon(def.icon, 15) + '<span>' + esc(t('nav.' + def.key)) + '</span>';
        if (def.count !== null) html += '<span class="tab-count">' + def.count + '</span>';
        html += '</button>';
      }
      return html + '</div>';
    }

    function renderRailHtml(t, data, view) {
      const active = view === 'change' || view === 'changes' ? 'changes' : view;
      const defs = [
        { key: 'overview', icon: 'grid', count: null },
        { key: 'changes', icon: 'branch', count: data.changes.length },
        { key: 'specs', icon: 'file', count: data.specs.length },
        { key: 'archive', icon: 'archive', count: data.archives.length },
        { key: 'flow', icon: 'steps', count: null },
      ];
      let html = '<aside class="rail" aria-label="' + esc(t('view.aria')) + '"><p class="rail-label">' + esc(t('rail.browse')) + '</p>' +
        '<nav class="rail-nav" aria-label="' + esc(t('nav.aria')) + '">';
      for (const def of defs) {
        html += '<button class="rail-btn' + (active === def.key ? ' is-active' : '') + '" type="button" data-sdd-action="nav" data-sdd-target="' +
          def.key + '" data-sdd-focus="nav-' + def.key + '"' + (active === def.key ? ' aria-current="page"' : '') + '>' +
          icon(def.icon, 16) + '<span>' + esc(t('nav.' + def.key)) + '</span>';
        if (def.count !== null) html += '<span class="rail-count">' + def.count + '</span>';
        html += '</button>';
      }
      html += '</nav><div class="rail-note"><p>' + icon('lock', 11) + '<span>' + esc(t('rail.readonly')) + '</span></p><p>' +
        esc(t('rail.source')) + ' <code>sdd/</code></p></div></aside>';
      return html;
    }

    function renderNoticesHtml(t, data, reloadError) {
      let html = '';
      if (data && data.issues && data.issues.length) {
        html += '<div class="notice" role="status" aria-live="polite"><span><strong>' + esc(t('notice.issuesTitle')) + '</strong> ' +
          esc(t('notice.issues', { n: data.issues.length })) + '</span><button class="text-link" type="button" data-sdd-action="refresh" data-sdd-focus-after="refresh">' +
          esc(t('doc.retry')) + '</button></div>';
      }
      if (reloadError) {
        html += '<div class="notice" role="alert"><span>' + esc(t('notice.reloadFailed', { code: codeOf(reloadError) })) +
          '</span><button class="text-link" type="button" data-sdd-action="refresh" data-sdd-focus-after="refresh">' +
          esc(t('doc.retry')) + '</button></div>';
      }
      return html;
    }

    function makeToc(prefix) {
      return { prefix: String(prefix || 'doc'), items: [] };
    }

    function tocCountText(t, toc) {
      return t('toc.count', { n: toc.items.length });
    }

    function tocLinkListHtml(t, toc) {
      let html = '';
      for (const item of toc.items) {
        html += '<button class="toc-link" type="button" data-sdd-action="toc" data-sdd-target="' + esc(item.id) + '">' +
          esc(item.title) + '</button>';
      }
      return html;
    }

    function renderTocAsideHtml(t, toc) {
      return '<aside class="doc-toc" aria-label="' + esc(t('toc.title')) + '"><div class="toc-head"><span>' + esc(t('toc.title')) +
        '</span><span class="toc-count">' + esc(tocCountText(t, toc)) + '</span></div><nav class="toc-list" aria-label="' +
        esc(t('toc.title')) + '">' + tocLinkListHtml(t, toc) + '</nav><button class="toc-top" type="button" data-sdd-action="toc-top">' +
        icon('arrow-up', 12) + esc(t('toc.top')) + '</button></aside>';
    }

    function renderTocMobileHtml(t, toc) {
      return '<details class="toc-mobile"><summary>' + esc(t('toc.mobile')) + '<span class="toc-mobile-count">' +
        esc(tocCountText(t, toc)) + '</span></summary><nav class="toc-list" aria-label="' + esc(t('toc.title')) + '">' +
        tocLinkListHtml(t, toc) + '</nav></details>';
    }

    function changeRowHtml(t, change, focusAfter) {
      const info = getChangeInfo(change);
      const proposal = info.proposal || {};
      const subBits = [];
      if (proposal.created) subBits.push(proposal.created);
      if (proposal.tier) subBits.push(t('chip.tier', { tier: proposal.tier }));
      if (info.tasks.total) subBits.push(info.tasks.done + ' / ' + info.tasks.total);
      return '<button class="doc-row" type="button" data-sdd-action="open-change" data-sdd-change="' + esc(change.id) +
        '" data-sdd-focus-after="' + esc(focusAfter) + '"><span class="doc-ico" aria-hidden="true">' + icon('branch', 16) +
        '</span><span class="doc-body"><span class="doc-title">' + esc(info.title) + '</span>' +
        (subBits.length ? '<span class="doc-sub">' + esc(subBits.join(' · ')) + '</span>' : '') +
        '</span>' + (info.confirmed ? '<span class="doc-meta">' + esc(t('chip.confirmed')) + '</span>' : '') +
        icon('chevron', 14, 'ico doc-arrow') + '</button>';
    }

    function renderOverviewHtml(t, data, ui) {
      const first = data.changes[0];
      let html = '<section class="view" id="sdd-flow-overview" role="tabpanel" aria-labelledby="sdd-top-tab-overview" data-view="overview" aria-label="' + esc(t('nav.overview')) + '">' +
        '<div class="section-head"><div><p class="eyebrow">' + esc(t('overview.eyebrow')) + '</p>' +
        '<h2 class="section-title">' + esc(t('overview.title')) + ' <span class="count-chip">' + data.changes.length + '</span></h2></div></div>';
      if (!first) {
        html += '<div class="overview-empty"><strong>' + esc(t('overview.emptyTitle')) + '</strong><br><span>' +
          esc(t('overview.emptyHint')) + '</span></div>';
      } else {
        const info = getChangeInfo(first);
        const tabs = docTabsOf(first);
        const focusAfter = tabs[0] ? 'doc-' + tabs[0] : 'crumb-overview';
        const total = info.tasks.total;
        const done = info.tasks.done;
        html += '<article class="spotlight"><div class="spotlight-main"><div class="chips">' + chipsForChange(t, info) + '</div>' +
          '<h3>' + esc(info.title) + '</h3>' + (info.desc ? '<p class="spotlight-desc">' + esc(info.desc) + '</p>' : '') + nextStepHtml(t, info) +
          '<div class="spotlight-foot"><span class="path">' + icon('folder', 12) + esc(first.path + '/') + '</span>' +
          '<button class="btn-primary" type="button" data-sdd-action="open-change" data-sdd-change="' + esc(first.id) +
          '" data-sdd-focus-after="' + esc(focusAfter) + '">' + esc(t('overview.open')) + icon('arrow-right', 14) + '</button></div></div>' +
          '<aside class="spotlight-aside" aria-label="' + esc(t('overview.progress') + ': ' + done + ' / ' + total) + '">' +
          '<span class="progress-kicker">' + esc(t('overview.progress')) + '</span><div class="progress-number">' + done +
          '<span>/ ' + total + '</span></div>' + progressBarsHtml(info.tasks) +
          '<span class="progress-note">' + esc(taskProgressNote(t, info.tasks)) + '</span></aside></article>';
        if (data.changes.length > 1) {
          html += '<div class="doc-list overview-more">';
          for (let i = 1; i < data.changes.length; i++) {
            const change = data.changes[i];
            const changeTabs = docTabsOf(change);
            html += changeRowHtml(t, change, changeTabs[0] ? 'doc-' + changeTabs[0] : 'crumb-overview');
          }
          html += '</div>';
        }
      }

      const recentSpecs = data.specs.slice(0, 3);
      html += '<div class="overview-grid"><section class="collection" aria-labelledby="sdd-specs-collection">' +
        '<div class="collection-head"><h3 id="sdd-specs-collection">' + esc(t('overview.specs')) + '</h3>' +
        (recentSpecs.length
          ? '<button class="all-link collection-all" type="button" data-sdd-action="open-view" data-sdd-target="specs" data-sdd-focus-after="spec-index-0">' +
            esc(t('overview.allSpecs', { n: data.specs.length })) + icon('arrow-right', 12) + '</button>'
          : '<span>' + esc(t('count.specs', { n: 0 })) + '</span>') +
        '</div><div class="doc-list">';
      if (!data.specs.length) {
        html += '<p class="collection-empty">' + esc(t('overview.noSpecs')) + '</p>';
      } else {
        for (let i = 0; i < recentSpecs.length; i++) {
          const spec = recentSpecs[i];
          const specInfo = getSpecInfo(spec);
          html += '<button class="doc-row" type="button" data-sdd-action="open-view" data-sdd-target="specs" data-sdd-spec="' +
            esc(spec.name) + '" data-sdd-focus-after="spec-index-' + i + '"><span class="doc-ico" aria-hidden="true">' +
            icon('file', 16) + '</span><span class="doc-body"><span class="doc-title">' + esc(specInfo.title) + '</span>' +
            (specInfo.summary ? '<span class="doc-sub">' + esc(specInfo.summary) + '</span>' : '') +
            '</span><span class="doc-meta">' + esc(t('count.reqs', { n: specInfo.reqCount })) + '</span>' +
            icon('chevron', 14, 'ico doc-arrow') + '</button>';
        }
      }
      html += '</div></section><section class="collection" aria-labelledby="sdd-archive-collection">' +
        '<div class="collection-head"><h3 id="sdd-archive-collection">' + esc(t('overview.archives')) + '</h3>' +
        (data.archives.length
          ? '<button class="all-link collection-all" type="button" data-sdd-action="open-view" data-sdd-target="archive" data-sdd-focus-after="archive-index-0">' +
            esc(t('overview.allArchives', { n: data.archives.length })) + icon('arrow-right', 12) + '</button>'
          : '<span>' + esc(t('count.archives', { n: 0 })) + '</span>') +
        '</div><div class="doc-list">';
      if (!data.archives.length) {
        html += '<p class="collection-empty">' + esc(t('overview.noArchives')) + '</p>';
      } else {
        const recent = data.archives.slice(0, 3);
        for (let i = 0; i < recent.length; i++) {
          const archive = recent[i];
          const archiveInfo = getArchiveInfo(archive);
          const bits = [];
          if (archive.date) bits.push(archive.date);
          bits.push(t('count.docs', { n: archive.docsCount }));
          if (archiveInfo.tier) bits.push(t('chip.tier', { tier: archiveInfo.tier }));
          html += '<button class="doc-row" type="button" data-sdd-action="open-view" data-sdd-target="archive" data-sdd-archive="' +
            esc(archive.name) + '" data-sdd-focus-after="archive-index-' + i + '"><span class="doc-ico" aria-hidden="true">' +
            icon('archive', 16) + '</span><span class="doc-body"><span class="doc-title">' + esc(archiveInfo.title) +
            '</span><span class="doc-sub">' + esc(bits.join(' · ')) + '</span></span>' +
            icon('chevron', 14, 'ico doc-arrow') + '</button>';
        }
      }
      html += '</div></section></div>' +
        '<button class="flow-link" type="button" data-sdd-action="open-view" data-sdd-target="flow" data-sdd-focus-after="nav-flow">' +
        '<span class="flow-icon" aria-hidden="true">' + icon('steps', 17) + '</span><span class="flow-copy"><span class="eyebrow">' +
        esc(t('overview.flowKicker')) + '</span><strong>' + esc(t('overview.flowLine')) + '</strong></span>' +
        '<span class="flow-cta">' + esc(t('overview.flowCta')) + icon('arrow-right', 13) + '</span></button></section>';
      return html;
    }

    function renderChangesHtml(t, data) {
      let html = '<section class="view" id="sdd-flow-changes" role="tabpanel" aria-labelledby="sdd-top-tab-changes" data-view="changes" aria-label="' + esc(t('nav.changes')) + '">' +
        '<div class="section-head section-head--page"><div><p class="eyebrow">' + esc(t('changes.eyebrow')) + '</p>' +
        '<h2 class="section-title">' + esc(t('changes.title')) + ' <span class="count-chip">' + data.changes.length +
        '</span></h2></div><p class="section-desc">' + esc(t('changes.desc')) + '</p></div>';
      if (!data.changes.length) {
        html += stateCardHtml('branch', t('changes.emptyTitle'), t('changes.emptyHint'), '');
      } else {
        html += '<div class="doc-list changes-list">';
        for (let i = 0; i < data.changes.length; i++) {
          const change = data.changes[i];
          const tabs = docTabsOf(change);
          html += changeRowHtml(t, change, tabs[0] ? 'doc-' + tabs[0] : 'crumb-overview');
        }
        html += '</div>';
      }
      return html + '</section>';
    }

    function readerMetaHtml(items) {
      const shown = items.filter(function (item) { return !!item; });
      if (!shown.length) return '';
      return '<div class="doc-meta">' + shown.map(function (item) { return '<span>' + item + '</span>'; }).join('') + '</div>';
    }

    function readerFootHtml(t, text) {
      return '<div class="doc-footnote">' + icon('lock', 11) + '<span>' + esc(text) + '</span></div>';
    }

    function readerErrorHtml(t, doc) {
      const code = codeOf(doc.error);
      return '<div class="notice" role="alert"><span><strong>' + esc(t('doc.readError', { code: code })) + '</strong> ' +
        esc(t('doc.readErrorDesc')) + '</span><button class="text-link" type="button" data-sdd-action="refresh" data-sdd-focus-after="refresh">' +
        esc(t('doc.retry')) + '</button></div>';
    }

    function docMoreHtml(t, doc, ui) {
      if (!doc || doc.error || doc.eof) return '';
      let html = '';
      if (ui && ui.moreError && ui.moreError.path === doc.path) {
        html += '<div class="notice" role="alert"><span>' + esc(t('doc.loadMoreError', { code: codeOf(ui.moreError) })) + '</span></div>';
      }
      html += '<div class="doc-more"><span>' + esc(t('doc.partial', { n: doc.lines })) +
        '</span><button class="btn-ghost" type="button" data-sdd-action="more" data-sdd-path="' + esc(doc.path) +
        '" data-sdd-focus="load-more">' + esc(ui && ui.moreBusy ? t('doc.loadingMore') : t('doc.loadMore')) + '</button></div>';
      return html;
    }

    function renderDocMetaForChange(t, key, info) {
      if (key === 'proposal') {
        const p = info.proposal || {};
        return readerMetaHtml([
          p.created ? esc(t('meta.created', { date: p.created })) : '',
          p.tier ? esc(t('meta.tier', { tier: p.tier })) : '',
          p.status ? esc(t('meta.status', { status: p.status })) : '',
          p.stage ? esc(t('meta.stage', { stage: p.stage })) : '',
        ]);
      }
      if (key === 'spec') {
        const s = info.spec || {};
        return readerMetaHtml([
          s.reqCount ? esc(t('count.reqs', { n: s.reqCount })) : '',
          s.confirmed ? esc(t('doc.confirmedAt', { date: s.confirmed })) : '',
          esc(t('doc.readonly')),
        ]);
      }
      if (key === 'design') return readerMetaHtml([esc(t('doc.readonly'))]);
      return '';
    }

    function taskListHtml(t, items) {
      const doneLabel = t('doc.taskDoneLabel').replace(/[：:]\s*$/, '');
      const openLabel = t('doc.taskOpenLabel').replace(/[：:]\s*$/, '');
      let html = '<div class="task-list" role="list">';
      for (const item of items) {
        html += '<div class="task' + (item.done ? ' done' : '') + '" role="listitem"><span class="task-box" aria-hidden="true">' +
          (item.done ? icon('check', 11) : '') + '</span><div><span class="task-text">' +
          (item.code ? '<span class="task-code">' + esc(item.code) + '</span>' : '') +
          (item.reqs && item.reqs.length ? '<span class="req-badge">' + esc(item.reqs.join(', ')) + '</span>' : '') +
          renderInlineMarkdown(item.title) + '</span>' +
          taskMetaHtml(t, item) +
          (item.verify ? '<span class="task-verify">' + esc(t('doc.taskVerify')) + ': ' + renderInlineMarkdown(item.verify) +
            ' <span class="sr-only">' + esc(item.done ? doneLabel : openLabel) + '</span></span>' : '') + '</div></div>';
      }
      return html + '</div>';
    }

    function renderChangeDocCard(t, change, key, doc, info, ui, toc) {
      const docId = 'sdd-doc-' + key;
      let html = '<article class="doc-card" id="' + docId + '" role="tabpanel" aria-labelledby="sdd-doctab-' + key + '"><div class="doc-inner">' +
        '<div class="doc-path-row"><span class="doc-path">' + esc(doc.path) + '</span><span class="chip neutral">' + esc(t('doc.readonly')) + '</span></div>';
      if (doc.error) return html + readerErrorHtml(t, doc) + '</div></article>';
      const head = stripFirstH1(doc.text);
      html += '<h3>' + esc(head.title || (key === 'tasks' ? change.id + ' · ' + t('doc.tab.tasks') : basename(doc.path))) + '</h3>';
      if (key === 'proposal' || key === 'spec' || key === 'design') {
        html += renderDocMetaForChange(t, key, info);
      } else if (key !== 'tasks') {
        html += readerMetaHtml([esc(t('doc.readonly'))]);
      }
      if (key === 'tasks') {
        const tasks = info.tasks || { items: [], total: 0, done: 0, partial: false };
        if (tasks.total > 0) {
          const pct = Math.round((tasks.done / tasks.total) * 100);
          html += '<div class="task-summary"><span class="task-summary-text"><strong>' + tasks.done + '</strong> / ' + tasks.total +
            ' ' + esc(t('doc.tasksCompleted')) + '</span><span class="task-bar" aria-hidden="true"><i style="width:' + pct +
            '%"></i></span><span class="readonly-tag">' + icon('lock', 11) + esc(t('doc.readonly')) + '</span></div>' +
            taskListHtml(t, tasks.items) +
            '<div class="raw-docs"><details><summary>' + esc(t('flow.rawTitle')) + '</summary><div class="raw-inner">' +
            '<div class="md">' + renderMdBlocks(doc.text, toc) + '</div></div></details></div>';
        } else {
          if (tasks.partial) {
            html += '<p class="reader-intro">' + esc(t('doc.partial', { n: doc.lines || 0 })) + '</p>';
          }
          html += '<div class="doc-md md">' + renderMdBlocks(head.body, toc) + '</div>';
        }
        html += readerFootHtml(t, t('doc.tasksNote'));
      } else {
        if (head.body.trim()) html += '<div class="doc-md md">' + renderMdBlocks(head.body, toc) + '</div>';
        else html += '<p class="reader-intro">' + esc(t('doc.fileEmpty')) + '</p>';
        html += readerFootHtml(t, t('doc.footnote'));
      }
      html += docMoreHtml(t, doc, ui);
      return html + '</div></article>';
    }

    function renderChangeViewHtml(t, data, change, route, ui) {
      const info = getChangeInfo(change);
      const tabs = docTabsOf(change);
      let html = '<section class="view" id="sdd-flow-changes" role="tabpanel" aria-labelledby="sdd-top-tab-changes" data-view="change" aria-label="' + esc(t('nav.changes')) + '"><nav class="crumbs" aria-label="' +
        esc(t('crumbs.aria')) + '"><button class="crumb-btn" type="button" data-sdd-action="open-view" data-sdd-target="overview" data-sdd-focus-after="nav-overview">' +
        esc(t('nav.overview')) + '</button><span class="crumb-sep" aria-hidden="true">/</span>';
      if (data.changes.length > 1) {
        html += '<button class="crumb-btn" type="button" data-sdd-action="open-view" data-sdd-target="changes" data-sdd-focus-after="nav-changes">' +
          esc(t('crumbs.changes')) + '</button>';
      } else {
        html += '<span>' + esc(t('crumbs.changes')) + '</span>';
      }
      html += '<span class="crumb-sep" aria-hidden="true">/</span><span class="crumb-current">' + esc(change.id) + '</span></nav>' +
        '<div class="detail-head"><div class="chips">' + chipsForChange(t, info) + '</div><h2 class="section-title">' + esc(info.title) + '</h2>' +
        (info.desc ? '<p class="detail-desc">' + esc(info.desc) + '</p>' : '') + nextStepHtml(t, info) + '</div>';
      if (!tabs.length) {
        return html + stateCardHtml('file', t('change.docsEmptyTitle'), t('change.docsEmptyDesc'), '') + '</section>';
      }
      const activeTab = tabs.indexOf(route.docTab) >= 0 ? route.docTab : tabs[0];
      const tier = info.proposal && info.proposal.tier;
      let note = '';
      if (tier === 'L') note = change.docs.design ? t('change.tier.hasDesign', { tier: tier }) : t('change.tier.missingDesign', { tier: tier });
      else if (tier) note = t('change.tier.noDesign', { tier: tier });
      else note = t('change.tier.unknown');
      let tabbar = '<div class="doc-tabbar-row"><div class="segmented" role="tablist" aria-label="' + esc(t('change.docsAria')) + '">';
      for (const tab of tabs) {
        const label = t('doc.tab.' + tab) + (tab === 'tasks' && info.tasks.total ? ' <span class="seg-count">' + info.tasks.done + ' / ' + info.tasks.total + '</span>' : '');
        tabbar += '<button class="seg-btn" type="button" role="tab" id="sdd-doctab-' + tab + '" aria-selected="' +
          (activeTab === tab ? 'true' : 'false') + '" aria-controls="sdd-doc-' + tab + '" data-sdd-action="select-doc" data-sdd-doc="' +
          tab + '" data-sdd-focus="doc-' + tab + '">' + label + '</button>';
      }
      tabbar += '</div><span class="tab-note">' + icon('lock', 11) + esc(note) + '</span></div>';
      const doc = change.docs[activeTab];
      const toc = makeToc('change-' + change.id + '-' + activeTab);
      const card = renderChangeDocCard(t, change, activeTab, doc, info, ui, toc);
      html += '<div class="doc-layout"><div class="doc-stage">' + tabbar + renderTocMobileHtml(t, toc) + card + '</div>' +
        renderTocAsideHtml(t, toc) + '</div>';
      return html + '</section>';
    }

    function renderSpecsViewHtml(t, data, selectedName, ui) {
      let html = '<section class="view" id="sdd-flow-specs" role="tabpanel" aria-labelledby="sdd-top-tab-specs" data-view="specs" aria-label="' + esc(t('nav.specs')) + '">' +
        '<div class="section-head section-head--page"><div><p class="eyebrow">' + esc(t('specs.eyebrow')) + '</p>' +
        '<h2 class="section-title">' + esc(t('specs.title')) + ' <span class="count-chip">' + data.specs.length + '</span></h2></div>' +
        '<p class="section-desc">' + esc(t('specs.desc')) + '</p></div>';
      if (!data.specs.length) {
        return html + stateCardHtml('file', t('specs.emptyTitle'), t('specs.emptyHint'), '') + '</section>';
      }
      let selectedIndex = 0;
      for (let i = 0; i < data.specs.length; i++) if (data.specs[i].name === selectedName) selectedIndex = i;
      const selected = data.specs[selectedIndex];
      const info = getSpecInfo(selected);
      html += '<div class="library-layout"><aside class="index-panel"><div class="index-head"><span>' + esc(t('specs.index')) +
        '</span><span>' + esc(t('doc.readonly')) + '</span></div><div class="index-list" role="tablist" aria-label="' + esc(t('nav.specs')) + '">';
      for (let i = 0; i < data.specs.length; i++) {
        const spec = data.specs[i];
        const sInfo = getSpecInfo(spec);
        html += '<button class="index-item" type="button" role="tab" id="sdd-spec-tab-' + i + '" aria-selected="' +
          (i === selectedIndex ? 'true' : 'false') + '" aria-controls="sdd-spec-reader" data-sdd-action="select-spec" data-sdd-spec="' +
          esc(spec.name) + '" data-sdd-focus="spec-index-' + i + '"><span class="index-kicker">' +
          esc(t('specs.kicker', { n: (i + 1 < 10 ? '0' : '') + (i + 1) })) + '</span><strong>' + esc(sInfo.title) +
          '</strong><span class="index-file">' + esc(spec.name) + '</span><span class="index-foot">' +
          esc(t('count.reqs', { n: sInfo.reqCount })) + '</span></button>';
      }
      html += '</div></aside>';
      const toc = makeToc('spec-' + selectedIndex);
      let card = '<article class="doc-card" id="sdd-spec-reader" role="tabpanel" aria-labelledby="sdd-spec-tab-' +
        selectedIndex + '"><div class="doc-inner"><div class="doc-path-row"><span class="doc-path">' + esc(selected.path) +
        '</span><span class="chip neutral">' + esc(t('chip.currentSpec')) + '</span></div>';
      if (selected.doc && selected.doc.error) card += readerErrorHtml(t, selected.doc);
      else {
        card += '<h3>' + esc(info.title) + '</h3>' + readerMetaHtml([
          esc(t('count.reqs', { n: info.reqCount })),
          info.confirmed ? esc(t('doc.confirmedAt', { date: info.confirmed })) : '',
          esc(t('doc.readonly')),
        ]);
        if (selected.doc) {
          const head = stripFirstH1(selected.doc.text);
          if (head.body.trim()) card += '<div class="doc-md md">' + renderMdBlocks(head.body, toc) + '</div>';
          else card += '<p class="reader-intro">' + esc(t('doc.fileEmpty')) + '</p>';
          card += readerFootHtml(t, t('doc.footnote'));
          card += docMoreHtml(t, selected.doc, ui);
        }
      }
      card += '</div></article>';
      html += '<div class="doc-stage library-reader">' + renderTocMobileHtml(t, toc) + card + '</div>' +
        renderTocAsideHtml(t, toc) + '</div></section>';
      return html;
    }

    function renderArchiveViewHtml(t, data, selectedName, ui) {
      let html = '<section class="view" id="sdd-flow-archive" role="tabpanel" aria-labelledby="sdd-top-tab-archive" data-view="archive" aria-label="' + esc(t('nav.archive')) + '">' +
        '<div class="section-head section-head--page"><div><p class="eyebrow">' + esc(t('archive.eyebrow')) + '</p>' +
        '<h2 class="section-title">' + esc(t('archive.title')) + ' <span class="count-chip">' + data.archives.length + '</span></h2></div>' +
        '<p class="section-desc">' + esc(t('archive.desc')) + '</p></div>';
      if (!data.archives.length) {
        return html + stateCardHtml('archive', t('archive.emptyTitle'), t('archive.emptyHint'), '') + '</section>';
      }
      let selectedIndex = 0;
      for (let i = 0; i < data.archives.length; i++) if (data.archives[i].name === selectedName) selectedIndex = i;
      const selected = data.archives[selectedIndex];
      const info = getArchiveInfo(selected);
      html += '<div class="library-layout"><aside class="index-panel"><div class="index-head"><span>' + esc(t('archive.index')) +
        '</span><span>' + esc(t('doc.readonly')) + '</span></div><div class="index-list" role="tablist" aria-label="' + esc(t('nav.archive')) + '">';
      for (let i = 0; i < data.archives.length; i++) {
        const archive = data.archives[i];
        const aInfo = getArchiveInfo(archive);
        const foot = t('count.docs', { n: archive.docsCount }) + (aInfo.tier ? ' · ' + t('chip.tier', { tier: aInfo.tier }) : '');
        html += '<button class="index-item" type="button" role="tab" id="sdd-archive-tab-' + i + '" aria-selected="' +
          (i === selectedIndex ? 'true' : 'false') + '" aria-controls="sdd-archive-reader" data-sdd-action="select-archive" data-sdd-archive="' +
          esc(archive.name) + '" data-sdd-focus="archive-index-' + i + '"><span class="index-kicker">' + esc(archive.date || 'ARCHIVE') +
          '</span><strong>' + esc(aInfo.title) + '</strong><span class="index-file">' + esc(archive.slug) +
          '</span><span class="index-foot">' + esc(foot) + '</span></button>';
      }
      html += '</div></aside>';
      const toc = makeToc('archive-' + selectedIndex);
      let card = '<article class="doc-card" id="sdd-archive-reader" role="tabpanel" aria-labelledby="sdd-archive-tab-' +
        selectedIndex + '"><div class="doc-inner">';
      if (!selected.proposal) {
        card += '<div class="doc-path-row"><span class="doc-path">' + esc(selected.path) + '</span><span class="chip status">' +
          esc(t('chip.archived')) + '</span></div><div class="notice" role="status"><span>' + esc(t('archive.noProposal')) + '</span></div>';
      } else if (selected.proposal.error) {
        card += '<div class="doc-path-row"><span class="doc-path">' + esc(selected.proposal.path) + '</span><span class="chip status">' +
          esc(t('chip.archived')) + '</span></div>' + readerErrorHtml(t, selected.proposal);
      } else {
        const doc = selected.proposal;
        card += '<div class="doc-path-row"><span class="doc-path">' + esc(doc.path) + '</span><span class="chip status">' +
          esc(t('chip.archived')) + '</span></div><h3>' + esc(info.title) + '</h3>' +
          readerMetaHtml([
            info.tier ? esc(t('meta.tier', { tier: info.tier })) : '',
            info.status ? esc(t('meta.status', { status: info.status })) : '',
            info.stage ? esc(t('meta.stage', { stage: info.stage })) : '',
            info.created ? esc(t('meta.created', { date: info.created })) : '',
          ]);
        const head = stripFirstH1(doc.text);
        if (head.body.trim()) card += '<div class="doc-md md">' + renderMdBlocks(head.body, toc) + '</div>';
        else card += '<p class="reader-intro">' + esc(t('doc.fileEmpty')) + '</p>';
        card += readerFootHtml(t, t('doc.footnote'));
        card += docMoreHtml(t, doc, ui);
      }
      card += '</div></article>';
      html += '<div class="doc-stage library-reader">' + renderTocMobileHtml(t, toc) + card + '</div>' +
        renderTocAsideHtml(t, toc) + '</div></section>';
      return html;
    }

    function renderFlowViewHtml(t, data) {
      const readme = data.readme;
      const roadmap = data.roadmap;
      const readmeOk = !!(readme && !readme.error && String(readme.text || '').trim());
      const roadmapOk = !!(roadmap && !roadmap.error && String(roadmap.text || '').trim());
      let html = '<section class="view" id="sdd-flow-flow" role="tabpanel" aria-labelledby="sdd-top-tab-flow" data-view="flow" aria-label="' + esc(t('nav.flow')) + '">';
      if (!readmeOk && !roadmapOk) {
        return html + stateCardHtml('file', t('flow.emptyTitle'), t('flow.emptyDesc'), '') + renderKitHtml(t) + '</section>';
      }
      html += '<div class="flow-hero"><p class="eyebrow">' + esc(t('flow.eyebrow')) + '</p><h2>' + esc(t('flow.titleA')) +
        '<br><span>' + esc(t('flow.titleB')) + '</span></h2><p>' + esc(t('flow.lead')) + '</p></div>' +
        '<div class="timeline-wrap" tabindex="0" aria-label="' + esc(t('flow.timelineAria')) + '"><ol class="timeline">';
      for (const step of FLOW_STEPS) {
        const gate = step === 'gate1' || step === 'gate2';
        html += '<li class="tl-node' + (gate ? ' is-gate' : '') + '"><span class="tl-dot" aria-hidden="true"></span><span class="tl-index">' +
          esc(t('flow.step.' + step + '.index')) + '</span><strong>' + esc(t('flow.step.' + step + '.title')) +
          '</strong><small>' + esc(t('flow.step.' + step + '.desc')) + '</small></li>';
      }
      html += '</ol></div><div class="flow-grid">';
      const levels = readmeOk ? getLevelCards(readme.text) : [];
      if (levels.length) {
        html += '<section class="flow-section" aria-labelledby="sdd-flow-levels"><h3 id="sdd-flow-levels">' + esc(t('flow.levels')) +
          '</h3><div class="level-stack">';
        for (const level of levels) {
          html += '<div class="level-row' + (level.isDefault ? ' is-default' : '') + '"><span class="level-mark">' + esc(level.mark) +
            '</span><div class="level-main"><strong>' + esc(level.name) + (level.isDefault ? ' <span class="badge-default">' +
            esc(t('flow.default')) + '</span>' : '') + '</strong><p>' + renderInlineMarkdown(level.criteria) +
            '<span class="level-out">' + esc(t('flow.output')) + ' · ' + renderInlineMarkdown(level.output) + '</span></p></div></div>';
        }
        html += '</div></section>';
      }
      const roads = roadmapOk ? getRoadmapRows(roadmap.text) : [];
      if (roads.length) {
        html += '<section class="flow-section" aria-labelledby="sdd-flow-roadmap"><h3 id="sdd-flow-roadmap">' + esc(t('flow.roadmap')) +
          '</h3><div class="roadmap">';
        for (const road of roads) {
          const done = /已归档|archived|done/i.test(plainInline(road.status));
          html += '<div class="road"><span class="road-version">' + esc(plainInline(road.version)) + '</span><div><strong>' +
            renderInlineMarkdown(road.deliver) + '</strong>' + (plainInline(road.changeId) ? '<small>' + esc(plainInline(road.changeId)) + '</small>' : '') +
            '</div><span class="road-state' + (done ? ' done' : '') + '">' + esc(plainInline(road.status)) + '</span></div>';
        }
        html += '</div></section>';
      }
      html += '</div>';
      if (!readmeOk) html += '<div class="flow-absent">' + esc(t('flow.missingReadme')) + '</div>';
      if (!roadmapOk) html += '<div class="flow-absent">' + esc(t('flow.missingRoadmap')) + '</div>';
      let raw = '';
      if (readmeOk) raw += '<details><summary>sdd/README.md</summary><div class="raw-inner"><div class="md">' + renderMdBlocks(readme.text) + '</div></div></details>';
      if (roadmapOk) raw += '<details><summary>sdd/roadmap.md</summary><div class="raw-inner"><div class="md">' + renderMdBlocks(roadmap.text) + '</div></div></details>';
      if (raw) html += '<div class="raw-docs"><h3>' + esc(t('flow.rawTitle')) + '</h3>' + raw + '</div>';
      return html + renderKitHtml(t) + '</section>';
    }

    function renderFlowMissingHtml(t) {
      return stateCardHtml('file', t('flow.emptyTitle'), t('flow.emptyDesc'), '');
    }

    function renderActiveViewHtml(t, data, route, ui) {
      if (route.view === 'change') {
        const change = data.changes.find(function (candidate) { return candidate.id === route.changeId; });
        if (!change) {
          return '<section class="view" id="sdd-flow-changes" role="tabpanel" aria-labelledby="sdd-top-tab-changes" aria-label="' + esc(t('nav.changes')) + '"><nav class="crumbs" aria-label="' + esc(t('crumbs.aria')) +
            '"><button class="crumb-btn" type="button" data-sdd-action="open-view" data-sdd-target="overview" data-sdd-focus-after="nav-overview">' +
            esc(t('nav.overview')) + '</button><span class="crumb-sep" aria-hidden="true">/</span><span>' + esc(t('crumbs.changes')) +
            '</span></nav>' + stateCardHtml('branch', t('changes.missingTitle'), t('changes.missingDesc'),
            '<div class="state-actions"><button class="btn-ghost" type="button" data-sdd-action="open-view" data-sdd-target="changes" data-sdd-focus-after="nav-changes">' +
            esc(t('changes.back')) + '</button></div>') + '</section>';
        }
        return renderChangeViewHtml(t, data, change, route, ui);
      }
      if (route.view === 'changes') return renderChangesHtml(t, data);
      if (route.view === 'specs') return renderSpecsViewHtml(t, data, route.specName, ui);
      if (route.view === 'archive') return renderArchiveViewHtml(t, data, route.archiveName, ui);
      if (route.view === 'flow') return renderFlowViewHtml(t, data);
      return renderOverviewHtml(t, data, ui);
    }

    function renderSddFooterHtml(t) {
      return '<footer class="footnote"><span>' + esc(t('footer.left')) + '</span><span>' + esc(t('footer.right')) + '</span></footer>';
    }

    function scrollSddRootTop(root) {
      if (!root || typeof window === 'undefined' || typeof document === 'undefined') return;
      try {
        const pane = root.querySelector('.pane');
        if (pane) {
          const paneStyle = window.getComputedStyle(pane);
          if (/(auto|scroll)/.test(paneStyle.overflowY)) {
            pane.scrollTop = 0;
            return;
          }
        }
      } catch (error) {}
      try {
        const rootStyle = window.getComputedStyle(root);
        if (/(auto|scroll)/.test(rootStyle.overflowY) && root.scrollHeight > root.clientHeight + 1) {
          root.scrollTop = 0;
          return;
        }
      } catch (error) {}
      let node = root.parentElement;
      while (node && node !== document.body) {
        let style = null;
        try { style = window.getComputedStyle(node); } catch (error) { style = null; }
        if (style && /(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) {
          node.scrollTop = 0;
          return;
        }
        node = node.parentElement;
      }
      try { root.scrollIntoView({ block: 'start' }); } catch (error) {}
    }

    function updateSddTocCurrent(root) {
      if (!root) return;
      let headings = [];
      try { headings = root.querySelectorAll('.doc-toc .toc-link[data-sdd-target]'); } catch (error) { return; }
      if (!headings.length) return;
      const pane = root.querySelector('.pane');
      if (!pane) return;
      const threshold = pane.getBoundingClientRect().top + 84;
      let activeId = headings[0].getAttribute('data-sdd-target');
      for (let i = 0; i < headings.length; i++) {
        const id = headings[i].getAttribute('data-sdd-target');
        let heading = null;
        try { heading = document.getElementById(id); } catch (error) { heading = null; }
        if (!heading) continue;
        if (heading.getBoundingClientRect().top <= threshold) activeId = id;
        else break;
      }
      let links = [];
      try { links = root.querySelectorAll('.toc-link[data-sdd-target]'); } catch (error) { links = []; }
      for (let i = 0; i < links.length; i++) {
        const on = links[i].getAttribute('data-sdd-target') === activeId;
        links[i].classList.toggle('is-current', on);
        if (on) links[i].setAttribute('aria-current', 'location');
        else links[i].removeAttribute('aria-current');
      }
    }

    function createSddView(runtime) {
      return function SddView(props) {
        const sessionId = props.sessionId;
        const useSessionsHook = typeof props.useSessions === 'function'
          ? props.useSessions
          : function useNoSessionsStore() { return undefined; };
        const workspaceRoot = useSessionsHook(function selectWorkspaceRoot(state) {
          return workspaceFromSessions(state, sessionId).root;
        });
        const workspaceHostId = useSessionsHook(function selectWorkspaceHostId(state) {
          return workspaceFromSessions(state, sessionId).hostId;
        });
        const cwd = workspaceRoot;
        const viewKey = String(sessionId === undefined ? '' : sessionId) + '|' + String(cwd === undefined ? '' : cwd) + '|' + String(workspaceHostId === undefined ? '' : workspaceHostId);
        const workspace = { root: cwd || '', hostId: workspaceHostId || undefined };

        const [phase, setPhase] = React.useState('loading');
        const [data, setData] = React.useState(null);
        const [loadError, setLoadError] = React.useState(null);
        const [reloadError, setReloadError] = React.useState(null);
        const [refreshing, setRefreshing] = React.useState(false);
        const [refreshNonce, setRefreshNonce] = React.useState(0);
        const [route, setRoute] = React.useState({ view: 'overview' });
        const [ui, setUi] = React.useState({ moreBusy: false, moreError: null });
        const [toast, setToast] = React.useState(false);
        const [toastMessage, setToastMessage] = React.useState('toast.reloaded');
        const [init, setInit] = React.useState({ status: 'idle' });
        const [localeTick, setLocaleTick] = React.useState(0);

        const rootRef = React.useRef(null);
        const dataRef = React.useRef(null);
        const loadKeyRef = React.useRef(null);
        const dataEpochRef = React.useRef(0);
        const moreAbortRef = React.useRef(null);
        const moreBusyRef = React.useRef(false);
        const manualRefreshRef = React.useRef(false);
        const pendingFocusRef = React.useRef(null);
        const indexScrollRef = React.useRef({ view: '', top: 0 });
        const lastViewKeyRef = React.useRef('');
        const toastTimerRef = React.useRef(null);
        const initSeqRef = React.useRef(0);
        const initBusyRef = React.useRef(false);

        const localeSnapshot = runtime.getLocaleSnapshot() || { active: 'zh' };
        const language = String(localeSnapshot.active || 'zh').toLowerCase();
        const dictionary = language.indexOf('en') === 0 ? EN : ZH;
        const t = function translate(key, params) {
          const text = Object.prototype.hasOwnProperty.call(dictionary, key)
            ? dictionary[key]
            : (Object.prototype.hasOwnProperty.call(ZH, key) ? ZH[key] : key);
          return formatText(text, params);
        };
        void localeTick;

        function showToast(key) {
          setToastMessage(key || 'toast.reloaded');
          setToast(true);
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(function hideToast() {
            toastTimerRef.current = null;
            setToast(false);
          }, 2200);
        }

        React.useEffect(function ignoreLocaleTick() {
          void localeTick;
        }, [localeTick]);

        React.useEffect(function subscribeLocale() {
          const unsubscribe = runtime.subscribeLocale(function onLocaleChange() {
            setLocaleTick(function bump(value) { return value + 1; });
          });
          return typeof unsubscribe === 'function' ? unsubscribe : undefined;
        }, []);

        React.useEffect(function cleanupToastTimer() {
          return function onUnmount() {
            initSeqRef.current += 1;
            initBusyRef.current = false;
            if (toastTimerRef.current) {
              clearTimeout(toastTimerRef.current);
              toastTimerRef.current = null;
            }
          };
        }, []);

        function saveIndexScroll(root, top) {
          const scope = root || rootRef.current;
          if (!scope) return;
          const view = scope.querySelector('.view[data-view]');
          const list = scope.querySelector('.library-layout .index-list');
          if (!view || !list) return;
          const viewName = view.getAttribute('data-view') || '';
          if (viewName !== 'specs' && viewName !== 'archive') return;
          indexScrollRef.current = {
            view: viewName,
            top: typeof top === 'number' ? top : list.scrollTop,
          };
        }

        React.useEffect(function loadSdd() {
          let active = true;
          const controller = new AbortController();
          dataEpochRef.current += 1;
          const epoch = dataEpochRef.current;
          moreBusyRef.current = false;
          if (moreAbortRef.current) {
            try { moreAbortRef.current.abort(); } catch (error) {}
            moreAbortRef.current = null;
          }
          setUi({ moreBusy: false, moreError: null });

          if (loadKeyRef.current !== viewKey) {
            loadKeyRef.current = viewKey;
            dataRef.current = null;
            manualRefreshRef.current = false;
            setData(null);
            setPhase('loading');
            setLoadError(null);
            setReloadError(null);
            setRefreshing(false);
            setRoute({ view: 'overview' });
            lastViewKeyRef.current = '';
            initSeqRef.current += 1;
            initBusyRef.current = false;
            setInit({ status: 'idle' });
            setToast(false);
            setToastMessage('toast.reloaded');
            if (toastTimerRef.current) {
              clearTimeout(toastTimerRef.current);
              toastTimerRef.current = null;
            }
          }

          if (sessionId === undefined) {
            setPhase('no-session');
            return function cancel() { active = false; controller.abort(); };
          }
          if (!runtime.remote || !runtime.remote.workspaceFiles) {
            setLoadError({ code: 'sdd/workspace-files-unavailable' });
            setPhase('error');
            return function cancel() { active = false; controller.abort(); };
          }

          if (dataRef.current) setRefreshing(true);
          else setPhase('loading');
          setLoadError(null);

          (async function beginLoad() {
            try {
              const result = await loadSddData(runtime.remote, sessionId, workspace, controller.signal);
              if (!active || epoch !== dataEpochRef.current) return;
              if (!result || !result.ok) {
                const issue = (result && result.error) || { code: 'error' };
                if (dataRef.current) setReloadError(issue);
                else {
                  setLoadError(issue);
                  setPhase('error');
                }
              } else {
                const value = result.value;
                dataRef.current = value;
                setData(value);
                setReloadError(null);
                setLoadError(null);
                if (value.exists) {
                  setInit({ status: 'idle' });
                  setPhase('ready');
                } else {
                  setPhase('missing');
                  setRoute({ view: 'overview' });
                }
                if (manualRefreshRef.current) {
                  showToast('toast.reloaded');
                }
              }
            } catch (error) {
              if (!active || epoch !== dataEpochRef.current || isAbort(error)) return;
              if (dataRef.current) setReloadError({ code: codeOf(error) });
              else {
                setLoadError(error);
                setPhase('error');
              }
            } finally {
              if (active && epoch === dataEpochRef.current) {
                setRefreshing(false);
                manualRefreshRef.current = false;
              }
            }
          })();

          return function cancelLoad() {
            active = false;
            controller.abort();
          };
        }, [sessionId, cwd, viewKey, refreshNonce]);

        React.useEffect(function consumePendingInit() {
          if (sessionId === undefined) return;
          const key = String(sessionId);
          if (!pendingInitSessions.has(key) || !dataRef.current) return;
          if (phase === 'missing') {
            pendingInitSessions.delete(key);
            if (initBusyRef.current) return;
            if (init && (init.status === 'preview' || init.status === 'previewing' || init.status === 'applying' || init.status === 'applied')) return;
            beginInitPreview();
          } else if (phase === 'ready' || phase === 'error' || phase === 'no-session') {
            pendingInitSessions.delete(key);
          }
        }, [phase, sessionId, viewKey, init]);

        React.useEffect(function continueCreateAfterInit() {
          if (sessionId === undefined) return;
          const key = String(sessionId);
          if (!pendingCreateAfterInit.has(key)) return;
          if (phase !== 'ready' || !data || !data.exists) return;
          const requirement = pendingChangeRequirements.get(key) || '';
          clearPendingCreate(key);
          void sendChangeGuidance(runtime, key, requirement);
        }, [phase, sessionId, data]);

        React.useEffect(function listenForInitRequest() {
          if (sessionId === undefined) return undefined;
          const key = String(sessionId);
          function onInitRequest(event) {
            if (!event || !event.detail || String(event.detail.sessionId) !== key) return;
            if (!pendingInitSessions.has(key)) return;
            if (phase === 'ready' || phase === 'error' || phase === 'no-session') {
              pendingInitSessions.delete(key);
              return;
            }
            if (phase !== 'missing' || !dataRef.current) return;
            pendingInitSessions.delete(key);
            if (initBusyRef.current) return;
            if (init && (init.status === 'preview' || init.status === 'previewing' || init.status === 'applying' || init.status === 'applied')) return;
            beginInitPreview();
          }
          window.addEventListener(INIT_REQUEST_EVENT, onInitRequest);
          return function removeInitRequestListener() {
            window.removeEventListener(INIT_REQUEST_EVENT, onInitRequest);
          };
        }, [sessionId, phase, init, viewKey]);

        const watchPaths = data ? collectWatchPaths(data) : [];
        const watchKey = watchPaths.join('\n');
        React.useEffect(function watchSdd() {
          if (!data) return undefined;
          if (sessionId === undefined || !runtime.remote || typeof runtime.remote.$stream !== 'function') return undefined;
          let stopped = false;
          let timer = null;
          function scheduleReload() {
            if (stopped) return;
            if (timer) clearTimeout(timer);
            timer = setTimeout(function reloadAfterWatch() {
              timer = null;
              if (!stopped) setRefreshNonce(function next(value) { return value + 1; });
            }, 220);
          }
          const disposers = watchPaths.map(function watchPath(path) {
            return watchSddPath(runtime.remote, sessionId, workspace, path, scheduleReload);
          });
          return function stopWatching() {
            stopped = true;
            if (timer) clearTimeout(timer);
            for (const dispose of disposers) {
              try { dispose(); } catch (error) {}
            }
          };
        }, [sessionId, watchKey, workspaceRoot, workspaceHostId]);

        const viewKeyId = route.view === 'change'
          ? 'change:' + route.changeId + ':' + (route.docTab || '')
          : route.view === 'specs'
            ? 'specs:' + (route.specName || '')
            : route.view === 'archive'
              ? 'archive:' + (route.archiveName || '')
              : route.view;
        React.useEffect(function scrollOnViewChange() {
          if (!lastViewKeyRef.current) {
            lastViewKeyRef.current = viewKeyId;
            return;
          }
          if (lastViewKeyRef.current === viewKeyId) return;
          lastViewKeyRef.current = viewKeyId;
          scrollSddRootTop(rootRef.current);
        }, [viewKeyId]);

        React.useEffect(function listenSddScroll() {
          const root = rootRef.current;
          if (!root) return undefined;
          function onSddScroll(event) {
            const target = event && event.target;
            if (target && target.classList && target.classList.contains('index-list')) {
              saveIndexScroll(root, target.scrollTop);
            }
            updateSddTocCurrent(root);
          }
          root.addEventListener('scroll', onSddScroll, true);
          updateSddTocCurrent(root);
          return function stopSddScroll() { root.removeEventListener('scroll', onSddScroll, true); };
        }, []);

        React.useEffect(function syncTocCurrent() {
          updateSddTocCurrent(rootRef.current);
        });

        React.useLayoutEffect(function restoreFocus() {
          const wanted = pendingFocusRef.current;
          if (!wanted) return;
          const root = rootRef.current;
          if (!root) return;
          const nodes = root.querySelectorAll('[data-sdd-focus]');
          let target = null;
          for (let i = 0; i < nodes.length; i++) {
            if (nodes[i].getAttribute('data-sdd-focus') === wanted) {
              target = nodes[i];
              break;
            }
          }
          if (!target) return;
          pendingFocusRef.current = null;
          try { target.focus({ preventScroll: true }); }
          catch (error) { try { target.focus(); } catch (ignored) {} }
        });

        React.useLayoutEffect(function syncIndexScroll() {
          const root = rootRef.current;
          if (!root) return undefined;
          const view = root.querySelector('.view[data-view]');
          const list = root.querySelector('.library-layout .index-list');
          const viewName = view ? view.getAttribute('data-view') || '' : '';
          if (!list || (viewName !== 'specs' && viewName !== 'archive')) {
            if (indexScrollRef.current.view || indexScrollRef.current.top) {
              indexScrollRef.current = { view: '', top: 0 };
            }
          } else {
            const saved = indexScrollRef.current;
            if (!saved || saved.view !== viewName) {
              indexScrollRef.current = { view: viewName, top: 0 };
              if (list.scrollTop !== 0) list.scrollTop = 0;
            } else if (list.scrollTop !== saved.top) {
              list.scrollTop = saved.top;
            }
          }
          const pane = root.querySelector('.pane');
          if (!pane) {
            root.style.removeProperty('--sdd-index-max');
            return undefined;
          }
          function fitIndex() {
            const layout = root.querySelector('.library-layout');
            let below = 0;
            if (layout) {
              const paneRect = pane.getBoundingClientRect();
              const layoutRect = layout.getBoundingClientRect();
              const layoutBottom = layoutRect.bottom - paneRect.top - pane.clientTop + pane.scrollTop;
              below = Math.max(0, pane.scrollHeight - layoutBottom);
            }
            const padTop = parseFloat(getComputedStyle(pane).paddingTop) || 0;
            root.style.setProperty('--sdd-index-max', Math.max(0, pane.clientHeight - 12 - padTop - below) + 'px');
          }
          fitIndex();
          if (typeof ResizeObserver === 'function') {
            const observer = new ResizeObserver(fitIndex);
            observer.observe(pane);
            return function stopFit() { observer.disconnect(); };
          }
          window.addEventListener('resize', fitIndex);
          return function stopFit() { window.removeEventListener('resize', fitIndex); };
        });

        async function handleLoadMore(path) {
          if (!path || moreBusyRef.current) return;
          const currentData = dataRef.current;
          const doc = findDocByPath(currentData, path);
          if (!doc || doc.error || doc.eof) return;
          const epoch = dataEpochRef.current;
          moreBusyRef.current = true;
          pendingFocusRef.current = 'load-more';
          setUi({ moreBusy: true, moreError: null });
          let controller = null;
          try {
            if (moreAbortRef.current) {
              try { moreAbortRef.current.abort(); } catch (error) {}
            }
            controller = new AbortController();
            moreAbortRef.current = controller;
            const result = await readSddPage(
              runtime.remote,
              sessionId,
              workspace,
              path,
              (doc.offset || 1) + (doc.lines || 0),
              PAGE_LINES,
              controller.signal
            );
            if (epoch !== dataEpochRef.current || controller.signal.aborted) return;
            if (!result || !result.ok) {
              pendingFocusRef.current = 'load-more';
              setUi({ moreBusy: false, moreError: (result && result.error) || { code: 'error' } });
              return;
            }
            const page = docFromRead(path, result);
            if (!page.lines && !page.eof) {
              pendingFocusRef.current = 'load-more';
              setUi({ moreBusy: false, moreError: { code: 'sdd/empty-page' } });
              return;
            }
            pendingFocusRef.current = page.eof ? null : 'load-more';
            setData(function applyPage(previous) {
              const next = appendPageToData(previous, path, page);
              dataRef.current = next;
              return next;
            });
            setUi({ moreBusy: false, moreError: null });
          } catch (error) {
            if (isAbort(error) || epoch !== dataEpochRef.current) return;
            pendingFocusRef.current = 'load-more';
            setUi({ moreBusy: false, moreError: { code: codeOf(error) } });
          } finally {
            if (moreAbortRef.current === controller) moreAbortRef.current = null;
            moreBusyRef.current = false;
          }
        }

        async function decodeInitResponse(response) {
          let payload = null;
          let parsed = true;
          try { payload = await response.json(); } catch (error) { parsed = false; }
          if (!response.ok) {
            if (response.status === 404) return { ok: false, message: t('init.unavailable') };
            const message = parsed && payload && typeof payload === 'object'
              ? (payload.message || payload.code || '')
              : '';
            return {
              ok: false,
              payload: parsed && payload && typeof payload === 'object' ? payload : null,
              message: message || ('HTTP ' + response.status),
            };
          }
          if (!parsed || !payload || typeof payload !== 'object') return { ok: false, message: 'invalid response' };
          if (payload.ok === true) return { ok: true, payload: payload };
          return { ok: false, payload: payload, message: payload.message || payload.code || 'operation failed' };
        }

        async function requestInit(body) {
          let response;
          try {
            response = await fetch(INIT_ROUTE, {
              method: 'POST',
              credentials: 'same-origin',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify(body),
            });
          } catch (error) {
            return { ok: false, message: t('init.unavailable') };
          }
          return await decodeInitResponse(response);
        }

        async function beginInitPreview() {
          if (initBusyRef.current) return;
          const current = dataRef.current;
          if (current && current.exists) return;
          if (sessionId === undefined) return;
          initBusyRef.current = true;
          const seq = initSeqRef.current + 1;
          initSeqRef.current = seq;
          setInit({ status: 'previewing' });
          try {
            const decoded = await requestInit({ v: 1, op: 'preview', sessionId: String(sessionId) });
            if (seq !== initSeqRef.current) return;
            if (!decoded.ok) {
              clearPendingCreate(String(sessionId));
              pendingFocusRef.current = 'init-retry';
              setInit({ status: 'error', message: decoded.message || 'preview failed' });
              return;
            }
            const payload = decoded.payload;
            const blocked = Number(payload.counts && payload.counts.blocked) || 0;
            const canApply = payload.canApply !== false && blocked === 0 && !!payload.token;
            if (!canApply) clearPendingCreate(String(sessionId));
            pendingFocusRef.current = canApply ? 'init-confirm' : 'init-retry';
            setInit({ status: 'preview', payload });
          } catch (error) {
            if (seq !== initSeqRef.current) return;
            clearPendingCreate(String(sessionId));
            pendingFocusRef.current = 'init-retry';
            setInit({ status: 'error', message: codeOf(error) });
          } finally {
            if (seq === initSeqRef.current) initBusyRef.current = false;
          }
        }

        async function beginInitApply() {
          if (initBusyRef.current) return;
          if (!init || init.status !== 'preview' || !init.payload || !init.payload.token) return;
          if (sessionId === undefined) return;
          initBusyRef.current = true;
          const seq = initSeqRef.current + 1;
          initSeqRef.current = seq;
          setInit({ status: 'applying' });
          try {
            const decoded = await requestInit({
              v: 1,
              op: 'apply',
              sessionId: String(sessionId),
              token: init.payload.token,
            });
            if (seq !== initSeqRef.current) return;
            if (decoded.ok) {
              pendingFocusRef.current = 'nav-overview';
              setInit({ status: 'applied', payload: decoded.payload });
              showToast('init.successToast');
              setRefreshNonce(function next(value) { return value + 1; });
            } else if (decoded.payload && Array.isArray(decoded.payload.entries)) {
              clearPendingCreate(String(sessionId));
              pendingFocusRef.current = 'init-retry';
              setInit({ status: 'applied', payload: decoded.payload });
            } else {
              clearPendingCreate(String(sessionId));
              pendingFocusRef.current = 'init-retry';
              setInit({ status: 'error', message: decoded.message || 'apply failed' });
            }
          } catch (error) {
            if (seq !== initSeqRef.current) return;
            clearPendingCreate(String(sessionId));
            pendingFocusRef.current = 'init-retry';
            setInit({ status: 'error', message: codeOf(error) });
          } finally {
            if (seq === initSeqRef.current) initBusyRef.current = false;
          }
        }

        function handleClick(event) {
          const eventTarget = event.target;
          if (!eventTarget || typeof eventTarget.closest !== 'function') return;
          const el = eventTarget.closest('[data-sdd-action]');
          if (!el || !rootRef.current || !rootRef.current.contains(el)) return;
          const action = el.getAttribute('data-sdd-action') || '';
          const after = el.getAttribute('data-sdd-focus-after') || el.getAttribute('data-sdd-focus') || null;
          const current = dataRef.current;

          if (action === 'more') {
            const path = el.getAttribute('data-sdd-path') || '';
            handleLoadMore(path);
            return;
          }
          if (action === 'init-preview') {
            beginInitPreview();
            return;
          }
          if (action === 'init-apply') {
            beginInitApply();
            return;
          }
          if (action === 'init-cancel') {
            initSeqRef.current += 1;
            initBusyRef.current = false;
            if (sessionId !== undefined) clearPendingCreate(String(sessionId));
            pendingFocusRef.current = 'init-open';
            setInit({ status: 'idle' });
            return;
          }
          if (action === 'toc' || action === 'toc-top') {
            const root = rootRef.current;
            const pane = root ? root.querySelector('.pane') : null;
            if (!pane) return;
            let top = 0;
            if (action === 'toc') {
              const targetId = el.getAttribute('data-sdd-target') || '';
              let heading = null;
              try { heading = targetId ? document.getElementById(targetId) : null; } catch (error) { heading = null; }
              if (!heading || !pane.contains(heading)) return;
              top = Math.max(0, pane.scrollTop + heading.getBoundingClientRect().top - pane.getBoundingClientRect().top - 18);
            }
            try { pane.scrollTo({ top: top, behavior: 'smooth' }); }
            catch (error) { pane.scrollTop = top; }
            return;
          }
          if (action === 'refresh') {
            manualRefreshRef.current = true;
            pendingFocusRef.current = after;
            setRefreshNonce(function next(value) { return value + 1; });
            return;
          }
          if (action === 'nav') {
            const view = el.getAttribute('data-sdd-target') || '';
            pendingFocusRef.current = after;
            setRoute(function routeFromNav(previous) {
              if (view === 'overview') return { view: 'overview' };
              if (view === 'flow') return { view: 'flow' };
              if (view === 'specs') return { view: 'specs', specName: previous.specName || null };
              if (view === 'archive') return { view: 'archive', archiveName: previous.archiveName || null };
              if (view === 'changes') {
                if (current && current.changes.length === 1) {
                  const change = current.changes[0];
                  return { view: 'change', changeId: change.id, docTab: docTabsOf(change)[0] || null };
                }
                return { view: 'changes' };
              }
              return previous;
            });
            return;
          }
          if (action === 'open-view') {
            const view = el.getAttribute('data-sdd-target') || '';
            pendingFocusRef.current = after;
            if (view === 'overview') setRoute({ view: 'overview' });
            else if (view === 'specs') setRoute({ view: 'specs', specName: el.getAttribute('data-sdd-spec') || null });
            else if (view === 'archive') setRoute({ view: 'archive', archiveName: el.getAttribute('data-sdd-archive') || null });
            else if (view === 'flow') setRoute({ view: 'flow' });
            else if (view === 'changes') setRoute({ view: 'changes' });
            return;
          }
          if (action === 'open-change') {
            const changeId = el.getAttribute('data-sdd-change');
            const change = current && current.changes.find(function findChange(item) { return item.id === changeId; });
            if (!change) return;
            pendingFocusRef.current = after;
            setRoute({ view: 'change', changeId: change.id, docTab: docTabsOf(change)[0] || null });
            return;
          }
          if (action === 'select-doc') {
            pendingFocusRef.current = after;
            setRoute(function changeDocTab(previous) {
              return { ...previous, view: 'change', docTab: el.getAttribute('data-sdd-doc') || null };
            });
            return;
          }
          if (action === 'select-spec') {
            pendingFocusRef.current = after;
            saveIndexScroll(rootRef.current);
            setRoute(function changeSpec(previous) {
              return { ...previous, view: 'specs', specName: el.getAttribute('data-sdd-spec') || null };
            });
            return;
          }
          if (action === 'select-archive') {
            pendingFocusRef.current = after;
            saveIndexScroll(rootRef.current);
            setRoute(function changeArchive(previous) {
              return { ...previous, view: 'archive', archiveName: el.getAttribute('data-sdd-archive') || null };
            });
          }
        }

        function handleKeyDown(event) {
          if (!event) return;
          const key = event.key;
          if (key !== 'ArrowLeft' && key !== 'ArrowRight' && key !== 'Home' && key !== 'End') return;
          const target = event.target;
          if (!target || typeof target.closest !== 'function') return;
          const tab = target.closest('.top-tab');
          const root = rootRef.current;
          if (!tab || !root) return;
          const tabs = root.querySelectorAll('.top-tab');
          if (!tabs.length) return;
          let index = -1;
          for (let i = 0; i < tabs.length; i++) if (tabs[i] === tab) index = i;
          if (index < 0) return;
          let next = index;
          if (key === 'ArrowRight') next = (index + 1) % tabs.length;
          else if (key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
          else if (key === 'Home') next = 0;
          else if (key === 'End') next = tabs.length - 1;
          if (next === index) return;
          event.preventDefault();
          tabs[next].click();
        }

        const sameSession = loadKeyRef.current === viewKey;
        let contentHtml = '';
        if (!sameSession || phase === 'loading') {
          contentHtml = '<div class="shell">' + renderProjectHeadHtml(t, cwd, false) + loadingStateHtml(t) + '</div>';
        } else if (phase === 'no-session') {
          contentHtml = '<div class="shell">' + renderProjectHeadHtml(t, cwd, false) + noSessionStateHtml(t) + '</div>';
        } else if (phase === 'error' || !data) {
          contentHtml = '<div class="shell">' + renderProjectHeadHtml(t, cwd, refreshing) + errorStateHtml(t, loadError) + '</div>';
        } else if (!data.exists) {
          contentHtml = '<div class="shell">' + renderProjectHeadHtml(t, cwd, refreshing) +
            renderNoticesHtml(t, data, reloadError) + missingStateHtml(t, init) + '</div>';
        } else {
          contentHtml = '<div class="shell">' + renderProjectHeadHtml(t, cwd, refreshing, data, route.view) +
            '<div class="tabs-shell"><div class="tab-panel pane">' + renderNoticesHtml(t, data, reloadError) +
            renderActiveViewHtml(t, data, route, ui) + renderSddFooterHtml(t) + '</div></div></div>';
        }
        const toastHtml = toast && sameSession && (phase === 'ready' || phase === 'missing')
          ? '<div class="toast is-visible" role="status" aria-live="polite"><span class="toast-dot"></span>' + esc(t(toastMessage || 'toast.reloaded')) + '</div>'
          : '';

        return h('div', {
          ref: rootRef,
          className: 'sddw',
          'data-sdd-root': '1',
          'data-sdd-ready': sameSession && phase === 'ready' && data && data.exists ? '1' : undefined,
          'aria-busy': refreshing ? 'true' : undefined,
          style: { flex: '1 1 0', minHeight: 0 },
          onClick: handleClick,
          onKeyDown: handleKeyDown,
        },
          h('style', { dangerouslySetInnerHTML: { __html: STYLE } }),
          h('div', { className: 'sddw-content', dangerouslySetInnerHTML: { __html: ICONS + contentHtml + toastHtml } })
        );
      };
    }

    return {
      inject: ['slots', 'locale', 'remote', 'remote.workspaceFiles', 'sessions'],
      apply: function apply(ctx) {
        const runtime = makeRuntime(ctx);
        if (ctx.locale && typeof ctx.locale.register === 'function') {
          try {
            ctx.effect(function registerLocale() {
              return ctx.locale.register(NS, { zh: ZH, en: EN });
            }, 'dsh-sdd-flow: locale');
          } catch (error) {}
        }
        const SddView = createSddView(runtime);
        ctx.effect(function registerSddView() {
          return ctx.slots.inject('conversation.view', function injectConversationView() {
            return ctx.slots.register({
              name: 'conversation.view',
              id: 'sdd',
              order: 11,
              label: function sddTabLabel() { return runtime.translate('tab.label'); },
            }, SddView);
          });
        }, 'dsh-sdd-flow: conversation.view');
        ctx.effect(function listenSddCommandExecuted() {
          if (typeof ctx.on !== 'function') return function noEventBus() {};
          return ctx.on('command/executed', function onSddCommandExecuted(sessionId, commandName, result) {
            if (commandName !== 'sdd-change') return;
            if (!result || result.kind !== 'success') return;
            if (sessionId === undefined || sessionId === null || String(sessionId) === '') return;
            void continueChangeAfterCommand(runtime, String(sessionId));
          });
        }, 'dsh-sdd-flow: sdd-change executed listener');
      },
    };
  },
});

# 创建 SDD change

把一个需求整理成符合 SDD-Flow Lite 的新 change。流程是：**名称候选 → 用户选定后创建 proposal/spec → Gate 1 确认**。不要在 Gate 1 前写实现。

## 先读目标项目的规则

1. 确认当前会话工作目录里有 `sdd/README.md`，以及 `sdd/templates/proposal.md`、`sdd/templates/spec.md`。没有 `sdd/` 就停下来，告诉用户先通过 SDD 工作台的「初始化 SDD」或 `/sdd-flow` 指令接入；不要代写或复制模板。
2. 读目标项目自己的 `sdd/README.md` 和 `sdd/templates/proposal.md`、`spec.md`。以项目内的版本为准，不照搬插件自带的 kit。
3. 查看 `sdd/changes/` 与 `sdd/archive/` 的目录名。若已有活动 change，默认不并行；只有用户明确要求并行、且影响面不重叠时才一起推进，否则先问是否排队。

## 步骤 1 — 只给名称候选

先理解需求，不要写文件。按 `sdd/README.md` 判断 S / M / L：S 档只说明可以直接改、无需建 change；拿不准按 M；涉及数据模型、公共 API、架构、迁移或外部契约按 L。

给出 **2–3 个 change-id 候选**（默认 3 个）：

- 动词开头的小写 kebab-case，不带日期，动作 + 对象，如 `add-csv-export`、`fix-archive-order`、`refactor-config-quality`。
- 不得与 `sdd/changes/` 或 `sdd/archive/` 中已有目录重名；候选彼此也不能重复。
- 每个候选一行：候选名 + 一句话范围说明；最后推荐一个并说明理由。
- 输出后请用户选择，或让用户自己起名。**这一步不创建目录、不写文件、不替用户选。**

最多问 3 个真正阻塞的问题；其余不确定的事实写进 proposal/spec 的「假设」，不要每个细节都停下来问。

## 步骤 2 — 用户选定后创建 proposal 与 spec

收到用户明确选定的名称（或用户自己给的名字；同样要校验规则与重名）后：

1. 取当前本地日期作为创建日期（YYYY-MM-DD）。
2. 新建 `sdd/changes/<change-id>/`；从目标项目的 `sdd/templates/` 复制并填写 `proposal.md`、`spec.md`。**只写这两个文件。**
3. `proposal.md`：填写创建日期、分档（M 或 L）、状态 `draft`、阶段、依赖、影响面；UI 相关且有设计图时写 `- 设计图：<链接>`，没有就不写。
4. `spec.md`：`confirmed:` 留空；把 `对应 capability` 写成目标 `sdd/specs/<capability>.md`；用 R1… 写需求与 Given-When-Then 验收；写清「要做什么 / 怎样算完 / 不做什么」。未确认的事实写进「假设」。
5. 同名目录或文件已存在时不要覆盖：请用户换名；若它已经是活动 change，按流程继续它，不要另建。
6. 不创建 `tasks.md`，不写 `design.md`，不写实现代码，不回写 `sdd/specs/`，不归档，不提交 git，不改 profile。

## 步骤 3 — Gate 1 · Spec Ready

向用户简报三件事：

- 要做什么（一句话）
- 怎样算完（主要可验证结果）
- 不做什么（边界）

然后等用户明确确认。

- 用户还没明确确认：`confirmed:` 保持为空，proposal 状态保持 `draft`，不得开始实现。
- 用户明确确认 Gate 1 后：才在 `spec.md` 填 `confirmed: <YYYY-MM-DD>`，把 proposal 状态改为 `spec-confirmed`；然后按 `sdd/README.md` 创建 `tasks.md`（3–10 条，`- [ ] T1 [R1] … —— 验证：…`）并进入 Build。若用户同一句话里已经明确授权实现，可以继续；否则先停在 tasks。
- 用户要求改 spec：改完后重新等确认；用户取消：结束，不创建任何文件。
- 不自行判 Gate 2 通过，不自动回写 `sdd/specs/`，不归档（这些要等用户明确验收）。

## 边界

- 只操作当前会话工作目录；写入限定在 `sdd/changes/<change-id>/`。
- 不初始化 SDD——`sdd/` 缺失时让用户用 SDD 工作台或 `/sdd-flow` 接入。
- 不改目标项目的 SDD 规则或模板，不引用其它项目路径。
- 不编造用户的选择或确认；引用用户原话必须准确。

# SDD-Flow × Superpowers：可选执行约定

> 默认做法是 SDD-Flow 内建的六条（见[设计文档 §2.10 · 内建执行方法](sdd-flow-lite-v0.1.md)）；这份约定只是可选的加强：只借方法，不改流程。入口仍是 `/sdd-change`，模板仍是 `sdd/templates/` 的四个文件。

这份约定写给装了 [Superpowers](https://github.com/obra/superpowers) 的 Agent：用它补 SDD-Flow 中间的执行方法（怎么问清、怎么拆步骤、怎么验），但 **Gate、文档、提交与收尾仍按 SDD-Flow 和 `AGENTS.md` 的硬规则**。没装 Superpowers 时，按设计文档 §2.10 的内建做法照常推进；这份约定只是可选补充。

## 阶段 → skill 映射

| SDD-Flow 阶段 | 可借用的 Superpowers skill | 产出 / 对账 |
|---|---|---|
| Proposal / Spec（做什么） | **brainstorming**（先问清意图与选项，再收设计） | 产出落进 SDD 的 `proposal.md` / `spec.md`（L 档另有 `design.md`）；不另起设计文档 |
| Build（怎么做） | **writing-plans**（拆细步骤）、**subagent-driven-development / executing-plans**（执行）、**test-driven-development**（先写会失败的测试再实现） | 细计划是 `tasks.md` 里 `T#` 的实现步骤展开；对账仍以 `tasks.md` 的 `T#` 为准 |
| Verify（怎么证明） | **systematic-debugging**（定位问题）、**verification-before-completion**（改完先验证）、**requesting-code-review**（找问题） | 证据写进 `tasks.md` 的「验收记录」 |
| Gate 2 用户确认后收尾 | **finishing-a-development-branch** | 仅在仓库有 git 且用户同意时；先回写 `sdd/specs/` 再归档 |
| **S 档** | 不强制 | 直接改，约定不适用 |

skill 名字以「对应阶段」的描述为主；上游以后改名，不影响这份约定。

## Gate 1 是唯一的批准点

- 用 brainstorming 或 writing-plans 时，**不再向用户要一次「设计 / 计划批准」**。用户确认 spec（写 `confirmed: <date>`）= 设计获批；之后按 `tasks.md` 推进：每条 `T#` 标复杂度与预计执行时间、按两者分批，写完 `tasks.md` 给一条分批建议；执行前让用户选「按批次执行」还是「全量执行」——按批次：每批做完汇报并停下，等用户说「继续」再做下一批；全量：不按批停下，连续做完所有 `T#`（仍逐条验证）；最后送 Gate 2。这个选择不是新 Gate。
- spec 还没写 `confirmed:` → 不进入 Build、不跑 TDD。
- 用户没在 SDD 的 Gate 1 明确确认，skill 自带的「批准」字样不算确认。
- Gate 2 仍要用户明确确认；verification 或 code review 给出「通过」只是证据。

## 文档只放在 SDD change 里

- Superpowers skill 要写 `docs/superpowers/specs/…` 或 `docs/superpowers/plans/…` 时，**不写这些文件**。内容并入 `sdd/changes/<change-id>/`：设计放 `proposal.md` / `spec.md`（L 档另有 `design.md`），细任务写 `tasks.md`。
- skill 的落盘位置改不了时，**只借它的方法**（怎么问、怎么拆、怎么验），不让它落盘。
- 仓库里不应出现 `docs/superpowers/` 目录。

## 自动动作受 SDD 硬规则约束

- skill 要求每个 TDD 循环后自动 commit → **不自动 commit**；commit / push 只在给用户改动摘要并获同意后做。
- SDD-Flow 目录没有 `.git`，或用户没要求 → 不用 `using-git-worktrees`，不建分支 / worktree，不跑 `finishing-a-development-branch`。
- 验证 / 评审「通过」后，**仍要用户明确确认 Gate 2**；Agent 不得自行把状态改成 `done`、回写 `sdd/specs/` 或归档。
- 不做 spec 之外的事（不偷偷改范围）。

## 冲突时以 SDD-Flow 硬规则为准

- 两者冲突（额外确认、落盘位置、自动提交、做 spec 之外的事）→ 以 `AGENTS.md` 的硬规则和当前 change 的 `spec.md` 为准；skill 只借方法。
- 不新增 SDD 入口和模板：入口仍是 `/sdd-change`，模板仍是 `sdd/templates/` 的四个文件。
- 用户没装 Superpowers → 用设计文档 §2.10 的内建做法，流程完整可用；这份约定只是可选补充。

## 为什么可选、以及不做什么

- 只补「做什么 / 怎么拆 / 怎么验」的方法，不改变 SDD-Flow 的分档、Gate、文档位置、模板和单一批准点。
- 不写安装步骤；装了可选加强用，没装就用 SDD-Flow 的内建方法。
- 不新增确认关卡，不新增文档，不自动提交，不替用户判 Gate 2 通过。

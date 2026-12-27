<!-- SDD-FLOW:BEGIN -->
## SDD-Flow Lite

本仓库按 **SDD-Flow Lite** 运作。动手前先读 `sdd/README.md`（一页流程）；完整设计见 `docs/sdd-flow-lite-v0.1.md`。

### 硬规则

1. **先建 change**：除 S 档外，动代码前在 `sdd/changes/<change-id>/` 放 `proposal.md` + `spec.md`；change-id 用动词开头的小写 kebab-case（如 `add-csv-export`），proposal 记「创建」日期。收到 `/sdd-change` 或需求后的第一回合只复述意图、列真正阻塞的问题（没有写「无阻塞问题」），等用户回复后才写 change 文件；不先写文件、不先列 change-id 候选。问阻塞问题时，有带选项的提问工具（如 DSH 的决策框）就用它，没有就用正文问。
2. **先定档**：S / M / L（判据见 `sdd/README.md`）；拿不准按 M。跨了边界就升档补 design。
3. **Gate 1 前不写实现**：`spec.md` 没写 `confirmed:` 就不开工；写 `confirmed:` 前必须有已填的「澄清记录」（`- 问：… → 答：…` 或 `- 无阻塞问题`），还有未回答的问题不得写；交 Gate 1 前跑 `node sdd/validate.mjs <change-id>`（结构校验，不等于 Gate 1 通过）。
4. **并行按边界**：默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队。排队只定顺序，不会自动开工；不做 spec 之外的事。
5. **任务能对账**：tasks 写成可逐条对账的小步，每条 `T#` 标复杂度（低 / 中 / 高）与预计执行时间（分钟），格式 `- [ ] T1 [R1] … —— 复杂度：低 · 预计：10 分钟 —— 验证：…`；按复杂度与预计时间分批（`## 批次 N`），写完 `tasks.md` 给一条分批建议，执行前让用户选「按批次执行」还是「全量执行」——按批次：每批做完汇报并停下，等用户说「继续」再做下一批；全量：不按批停下，连续做完所有 `T#`（仍逐条验证、勾掉、留证据）；没选不开始，分批停顿与「全量执行」都不是 Gate；做完打勾，在「验收记录」留证据。
6. **验收有证据，Gate 2 等用户**：跑测试 / 构建，逐条对照 Given / When / Then；把证据交给用户，等用户明确确认通过。Agent 不得自行判通过；确认前状态保持 `awaiting-acceptance`，不得回写 `sdd/specs/`、归档或把状态改为 `done`。
7. **收口**：Gate 2 的确认只授权当前 change 的收口（Δ 合入 `sdd/specs/<capability>.md`、change 移到 `sdd/archive/YYYY-MM-DD-<change-id>/`）；收口后停住，不自动开始下一份，等用户明确说开始。
8. **不偷偷改范围**：spec 有问题就改 spec，并在 `tasks.md`「偏差记录」写一行。
9. **提交前先请示**：commit / push 先给改动摘要，等用户确认。
10. **UI 图要带链接**：UI 相关 change 有设计图时，proposal 与 spec 头部都必须写 `- 设计图：<链接>`；链接要能打开对应画布页面 / 原型 / 设计图。没有设计图就不写。

### 规则在哪里改

流程或模板的改动也走一个 change，并同步 `docs/sdd-flow-lite-v0.1.md`。
<!-- SDD-FLOW:END -->

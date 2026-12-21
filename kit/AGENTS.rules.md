<!-- SDD-FLOW:BEGIN -->
## SDD-Flow Lite

本仓库按 **SDD-Flow Lite** 运作。动手前先读 `sdd/README.md`（一页流程）；完整设计见 `docs/sdd-flow-lite-v0.1.md`。

### 硬规则

1. **先建 change**：除 S 档外，动代码前在 `sdd/changes/<change-id>/` 放 `proposal.md` + `spec.md`；change-id 用动词开头的小写 kebab-case（如 `add-csv-export`），proposal 记「创建」日期。
2. **先定档**：S / M / L（判据见 `sdd/README.md`）；拿不准按 M。跨了边界就升档补 design。
3. **Gate 1 前不写实现**：`spec.md` 没写 `confirmed:` 就不开工。
4. **并行按边界**：默认一次一个 change；用户明确要求并行时，无依赖且影响面不重叠的 change 可并行，否则排队。大需求拆 change；不做 spec 之外的事。
5. **任务能对账**：tasks 3–10 条，格式 `- [ ] T1 [R1] … —— 验证：…`；做完打勾，在「验收记录」留证据。
6. **验收有证据，Gate 2 等用户**：跑测试 / 构建，逐条对照 Given / When / Then；把证据交给用户，等用户明确确认通过。Agent 不得自行判通过；确认前状态保持 `awaiting-acceptance`，不得回写 `sdd/specs/`、归档或把状态改为 `done`。
7. **收口**：Δ 合入 `sdd/specs/<capability>.md`，change 移到 `sdd/archive/YYYY-MM-DD-<change-id>/`。
8. **不偷偷改范围**：spec 有问题就改 spec，并在 `tasks.md`「偏差记录」写一行。
9. **提交前先请示**：commit / push 先给改动摘要，等用户确认。
10. **UI 图要带链接**：UI 相关 change 有设计图时，proposal 与 spec 头部都必须写 `- 设计图：<链接>`；链接要能打开对应画布页面 / 原型 / 设计图。没有设计图就不写。

### 规则在哪里改

流程或模板的改动也走一个 change，并同步 `docs/sdd-flow-lite-v0.1.md`。
<!-- SDD-FLOW:END -->

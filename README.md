![SDD Flow 插件海报](docs/hero.png)

<h1 align="center">dsh-sdd-flow</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="#安装"><img src="https://img.shields.io/badge/DSH-0.3.0--rc.3%2B-4f7cff" alt="DSH 0.3.0-rc.3+"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22a06b" alt="MIT License"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/infcel/dsh-sdd-flow" alt="Version"></a>
</p>

**SDD Flow** 把「先写清楚，再做；交付前由用户验收」的 SDD-Flow 流程搬进 DeepSeek Harness：一份规则、一套模板、一个只读工作台，再加一个 `/sdd-change` 入口。

它适合这样的你：想让 agent 动手前先把「要做什么、怎样算完、不做什么」写清楚，并在每次交付前有据可查地验收；而不是聊完就改、改完就算完。

> 三份文档、两个关口、按边界并行变更。

## 目录

- [安装](#安装)
- [快速开始](#快速开始)
- [工作流程](#工作流程)
- [界面示例](#界面示例)
- [包含什么](#包含什么)
- [初始化会写什么](#初始化会写什么)
- [项目结构](#项目结构)
- [许可证](#许可证)

## 安装

**要求**：DeepSeek Harness（DSH）`0.3.0-rc.3` 或兼容版本。插件是纯 JavaScript，无依赖、无需构建。

### 在 DSH 里安装（推荐）

1. 打开 **插件 → 添加插件**。
2. 填入 npm 包名 `dsh-sdd-flow`（也可以填本仓库地址 `https://github.com/infcel/dsh-sdd-flow`，或克隆后的本地目录路径），确认安装。
3. 在插件列表确认 **SDD Flow** 已启用。

之后打开任意会话，顶部会出现 **SDD** 入口。它注册在 DSH 的 `conversation.view` 槽位（`id: sdd`，`order: 11`）。

### 用命令行安装

```bash
# 桌面版 profile 名为 desktop；其他环境换成你的 profile
# 从 npm 安装
dsh plugin --profile desktop add dsh-sdd-flow

# 或直接从 GitHub 安装
dsh plugin --profile desktop add github:infcel/dsh-sdd-flow
```

## 快速开始

1. 打开任意会话，点顶部的 **SDD**。
2. 项目还没有 `sdd/` 时，点 **初始化 SDD**：先看「写入清单」，确认后才会写入（只补缺失文件，不覆盖已有内容）。已有 `sdd/` 的项目跳过这一步。
3. 发送 `/sdd-change <一句需求>`：

   ```text
   /sdd-change 给规格清单增加 CSV 导出
   ```

   助手先复述意图、问清真正阻塞的问题；你回复后它给出 2–3 个 change-id 候选，选定后写 `proposal.md` 与 `spec.md`，停在 **Gate 1**。
4. 你确认 spec 后，助手写 `tasks.md`、逐条实现，并在交付前把每条验收的证据交给你过 **Gate 2**。你确认通过后，它才回写 `sdd/specs/` 并归档这次 change。

> `/sdd-change` 后面不写需求时只会提示补充，不会发送消息；项目还没接入 SDD 时会先打开初始化预览，写入成功后接着发送引导。

## 工作流程

![SDD-Flow 流程图：写清楚 → Gate 1 → 做出来 → Gate 2 → 收口](docs/flow.png)

一次 change 只走一条线，中间只有两个关口需要你点头：

| 步骤 | 产出 | 谁来做 |
| --- | --- | --- |
| 1. 写清楚 | `proposal.md`（为什么、范围、成功标准）+ `spec.md`（需求 `R#`、一条需求一条可验证验收、澄清记录） | 助手 |
| 2. **Gate 1 · Spec Ready** | 确认「要做什么、怎样算完、不做什么」；通过后 spec 写入 `confirmed: <日期>` | **你** |
| 3. 做出来 | `tasks.md` 把每条需求拆成可对账的小步；逐条实现、逐条留证据 | 助手 |
| 4. **Gate 2 · Done** | 对照每条验收看证据；你明确说通过才算过 | **你** |
| 5. 收口 | 把 Δ 合入 `sdd/specs/`，change 移到 `sdd/archive/YYYY-MM-DD-<change-id>/`，然后停住 | 助手 |

### 分档：不是每件事都要走全程

| 档位 | 什么时候用 | 要写什么 |
| --- | --- | --- |
| **S** | 单文件、≤30 分钟、不改对外行为 / 接口 / 数据 | 直接改 |
| **M**（默认） | 改用户可见行为，或动 2+ 个文件，1–3 天 | `proposal.md` + `spec.md` + `tasks.md` |
| **L** | 数据模型、公共 API、架构、迁移、外部契约；≥2 人日或多人 | M + `design.md` |

拿不准就按 M；跨了边界就升档补 `design.md`。

### 状态与校验

一个 change 的状态只会向前走：`draft` → `spec-confirmed` → `awaiting-acceptance` → `done`。

- **Gate 1 之前不写实现**：spec 没有 `confirmed:` 就不动代码。
- **Gate 2 之前不回写、不归档**：`awaiting-acceptance` 时只等用户验收。
- 结构校验通过不等于关口通过：

  ```bash
  node sdd/validate.mjs                 # 检查所有进行中的 change
  node sdd/validate.mjs <change-id>     # 只检查一个
  ```

完整规则见 [`kit/sdd/README.md`](kit/sdd/README.md)（初始化后会写进项目的 `sdd/README.md`），设计文档见 [`kit/docs/sdd-flow-lite-v0.1.md`](kit/docs/sdd-flow-lite-v0.1.md)。

## 界面示例

| 变更详情 | 规格阅读 |
| --- | --- |
| ![变更详情](docs/feature-change.png) | ![规格阅读](docs/feature-spec.png) |
| 在一个 change 里切换提案、spec、design 与 tasks，右侧目录直达本页章节。 | 长期规格与验收条目，右侧目录随阅读定位。 |

| 初始化预览 | 流程与 SDD Kit |
| --- | --- |
| ![初始化预览](docs/feature-init.png) | ![流程与 SDD Kit](docs/feature-flow.png) |
| 还没接入 SDD 的项目，先看清将创建与跳过的文件，确认后才写入。 | 一页流程、两个 Gate 与随包规则模板，在工作台里直接打开。 |

## 包含什么

- **SDD kit**：一页流程、完整设计文档、4 个模板、`AGENTS.md` 规则片段和只读结构校验脚本，随插件包分发（版本与插件版本一致）。
- **只读工作台**：概览、变更、规格、归档、流程五个视图；Markdown 阅读、本页目录、左侧独立滚动的文档索引。
- **初始化 SDD**：在当前会话工作目录创建 `sdd/` 骨架和 `docs/sdd-flow-lite-v0.1.md`，并在 `AGENTS.md` 追加带标记的规则段。只补缺失文件，不覆盖已有内容。
- **规则与模板入口**：空状态和「流程」视图里都能打开 kit，初始化前就能先读。
- **统一的 `/sdd-change <需求描述>` 入口**：Host 指令，需求写在引导消息的 `我的需求：…` 里；助手第一回合只复述意图、列真正阻塞的问题（没有就写「无阻塞问题」），等用户回复后才给 change-id 候选。
- **结构校验**：`sdd/validate.mjs` 只读、零依赖（只用 Node 内置模块），失败时退出码非 0 并逐条给出文件与原因。**校验通过只是结构没问题，不等于 Gate 1 或 Gate 2 通过。**

## 初始化会写什么

- `sdd/` 骨架：`README.md`、`templates/`、`changes/`、`specs/`、`archive/`
- `sdd/validate.mjs`：只读结构校验脚本
- `sdd/templates/`：`proposal.md`、`spec.md`、`tasks.md`、`design.md`
- `docs/sdd-flow-lite-v0.1.md`
- `AGENTS.md`：只追加 `<!-- SDD-FLOW:BEGIN -->` … `<!-- SDD-FLOW:END -->` 之间的规则段

已有文件不会被覆盖；已有规则标记段不会重复追加。初始化写入只发生在当前会话工作目录内。

## 项目结构

```text
dsh-sdd-flow/
├── client.js              # conversation.view 客户端：工作台界面、初始化交互、/sdd-change 事件监听
├── index.js               # Host：/sdd-change 指令、/api/sdd-flow/init 初始化接口
├── style.css              # 工作台样式源文件（client.js 内嵌同一份）
├── kit/                   # 随包的规则、模板与设计文档
├── scripts/sync-kit.mjs   # 把 kit 同步进 client.js，--check 校验一致
├── locale/                # 插件列表与说明文案
├── cordis.patch.yml       # DSH 本地 bundle 入口
├── icon.svg
└── docs/                  # README 海报、界面截图与流程图
```

- `client.js` — React 由运行时提供；包含工作台界面、初始化交互、`/sdd-change` 执行事件监听和初始化后继续发送。
- `index.js` — 注册 `/sdd-change` 指令（校验需求、投递引导、暂存未接入项目的需求）与 `/api/sdd-flow/init` 初始化接口（会话鉴权、令牌校验、写盘、`take-change` 取走需求）；不注册 skill。

## 许可证

[MIT](./LICENSE) © 2026 infcel

项目地址：<https://github.com/infcel/dsh-sdd-flow>

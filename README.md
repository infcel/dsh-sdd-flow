# SDD Flow

![SDD Flow 插件海报](docs/hero.png)

[English](README.en.md)

SDD Flow 是 SDD-Flow 的 DSH 插件：把规则、模板和一个只读工作台放进会话顶部。

打开会话顶部的 **SDD**，可以查看当前项目工作目录下的进行中的变更、当前规格、归档和流程。
项目还没有 `sdd/` 时，可以从空状态初始化 SDD。初始化前先显示将创建 / 跳过 / 阻止的清单，确认后才写入。

## 包含什么

- **SDD kit**：一页流程、完整设计文档、4 个模板、`AGENTS.md` 规则片段和只读结构校验脚本，随插件包分发（版本与插件版本一致）。
- **只读工作台**：概览、变更、规格、归档、流程五个视图；支持 Markdown 阅读和右侧本页目录。
- **初始化 SDD**：在当前会话工作目录创建 `sdd/` 骨架和 `docs/sdd-flow-lite-v0.1.md`，并在 `AGENTS.md` 追加带标记的规则段。只补缺失文件，不覆盖已有内容。
- **规则与模板入口**：空状态和「流程」视图里都能打开 kit。
- **统一的 `/sdd-change <需求描述>` 入口**：Host 指令，输入 `/sdd-change` 后会提示补充需求，例如 `/sdd-change 给规格清单增加 CSV 导出`。需求为空时会提示补充、不发送任何消息。已有 `sdd/` 时，Host 立即在当前会话发送创建 change 的 SDD-Flow 引导消息，并把需求写在 `我的需求：…` 里：助手第一回合只复述意图、列真正阻塞的问题（没有写「无阻塞问题」；有带选项的提问工具（DSH 的决策框）就用它，没有就用正文问），等用户回复后才给 2–3 个动词开头的 change-id 候选，选定后写 proposal/spec（含澄清记录）并停在 Gate 1；工作目录尚未接入 SDD 时，先打开 SDD 空态的初始化预览，确认写入成功并刷新为已接入后，再通过当前会话发送同一条带需求的引导消息。取消、阻断或失败都不会发送引导。
- **结构校验**：初始化生成的 `sdd/validate.mjs` 是只读检查（只用 Node 内置模块，无依赖）。在项目根运行 `node sdd/validate.mjs` 检查所有进行中的 change，或 `node sdd/validate.mjs <change-id>` 只检查一个；失败时退出码非 0，并逐条给出文件与原因。**校验通过只是结构没问题，不等于 Gate 1 或 Gate 2 通过。**

## 界面示例

### 变更详情

![变更详情](docs/feature-change.png)

在一个 change 里切换提案、spec、design 与 tasks，右侧目录直达本页章节。

### 规格阅读

![规格阅读](docs/feature-spec.png)

长期规格与验收条目，右侧目录随阅读定位。

### 初始化预览

![初始化预览](docs/feature-init.png)

还没接入 SDD 的项目，先看清将创建与跳过的文件，确认后才写入。

### 流程与 SDD Kit

![流程与 SDD Kit](docs/feature-flow.png)

一页流程、两个 Gate 与随包规则模板，在工作台里直接打开。

## 安装与升级

需要 DSH 0.3.0-rc.3 或兼容版本。本仓库的 `plugins/dsh-sdd-flow/` 就是可安装的本地 bundle；安装和停用都通过 DSH 插件管理（`plugin_manager`）进行，不要直接改 profile。

从旧插件 `dsh-sdd-view` 升级时，先停用旧插件，再安装本目录。两者使用同一个 `SDD` 会话入口，不要同时启用。
安装后，DSH 的 `conversation.view` 槽位会多出一个 `SDD` 入口（`id: sdd`，`order: 11`）。

## 初始化会写什么

- `sdd/` 骨架：`README.md`、`templates/`、`changes/`、`specs/`、`archive/`
- `sdd/validate.mjs`：只读结构校验脚本
- `sdd/templates/`：`proposal.md`、`spec.md`、`tasks.md`、`design.md`
- `docs/sdd-flow-lite-v0.1.md`
- `AGENTS.md`：只追加 `<!-- SDD-FLOW:BEGIN -->` … `<!-- SDD-FLOW:END -->` 之间的规则段

已有文件不会被覆盖；已有规则标记段不会重复追加。初始化写入只发生在当前会话工作目录内。

## 目录

- `client.js` — `conversation.view` 客户端产物（React 由运行时提供）；包含工作台界面、初始化交互、`/sdd-change` 执行事件监听和初始化后继续发送
- `index.js` — Host 侧：注册 `/sdd-change` 指令（校验需求、投递引导、暂存未接入项目的需求）与 `/api/sdd-flow/init` 初始化接口（会话鉴权、令牌校验、写盘、`take-change` 取走需求）；不注册 skill
- `kit/` — 随包分发的规则、模板和设计文档
- `scripts/sync-kit.mjs` — 把 kit 同步进 `client.js`，`--check` 校验一致
- `locale/*.json` — 插件列表和说明文案
- `style.css` — 工作台样式源文件（`client.js` 内嵌同一份样式）
- `cordis.patch.yml`、`icon.svg` — DSH 本地 bundle 入口与图标

## 开发检查

```bash
node scripts/sync-kit.mjs --check
node --check index.js
node --check client.js
```

## 许可证

[MIT](./LICENSE) © 2026 infcel

项目地址：<https://github.com/infcel/dsh-sdd-flow>

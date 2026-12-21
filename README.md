# SDD Flow

SDD Flow 是 SDD-Flow 的 DSH 插件：把规则、模板和一个只读工作台放进会话顶部。

打开会话顶部的 **SDD**，可以查看当前项目工作目录下的进行中的变更、当前规格、归档和流程。
项目还没有 `sdd/` 时，可以从空状态初始化 SDD。初始化前先显示将创建 / 跳过 / 阻止的清单，确认后才写入。

## 包含什么

- **SDD kit**：一页流程、完整设计文档、4 个模板和 `AGENTS.md` 规则片段，随插件包分发（版本与插件版本一致）。
- **只读工作台**：概览、变更、规格、归档、流程五个视图；支持 Markdown 阅读和右侧本页目录。
- **初始化 SDD**：在当前会话工作目录创建 `sdd/` 骨架和 `docs/sdd-flow-lite-v0.1.md`，并在 `AGENTS.md` 追加带标记的规则段。只补缺失文件，不覆盖已有内容。
- **规则与模板入口**：空状态和「流程」视图里都能打开 kit。
- **创建 change 的 skill**：`sdd-create-change`（模型与用户都可调用），先给出 2–3 个动词开头的 change-id 候选，选定后再建 proposal/spec 并停在 Gate 1。
- **`/sdd-flow` 入口**：输入框的指令菜单里显示 SDD 图标和本地化说明；执行后打开 SDD 工作台，工作目录尚未接入 SDD 时先发起初始化预览（确认前不写文件）。

## 安装与升级

需要 DSH 0.3.0-rc.3 或兼容版本。本仓库的 `plugins/dsh-sdd-flow/` 就是可安装的本地 bundle；安装和停用都通过 DSH 插件管理（`plugin_manager`）进行，不要直接改 profile。

从旧插件 `dsh-sdd-view` 升级时，先停用旧插件，再安装本目录。两者使用同一个 `SDD` 会话入口，不要同时启用。
安装后，DSH 的 `conversation.view` 槽位会多出一个 `SDD` 入口（`id: sdd`，`order: 11`）。

## 初始化会写什么

- `sdd/` 骨架：`README.md`、`templates/`、`changes/`、`specs/`、`archive/`
- `sdd/templates/`：`proposal.md`、`spec.md`、`tasks.md`、`design.md`
- `docs/sdd-flow-lite-v0.1.md`
- `AGENTS.md`：只追加 `<!-- SDD-FLOW:BEGIN -->` … `<!-- SDD-FLOW:END -->` 之间的规则段

已有文件不会被覆盖；已有规则标记段不会重复追加。初始化写入只发生在当前会话工作目录内。

## 目录

- `client.js` — `conversation.view` 客户端产物（React 由运行时提供）；包含工作台界面、初始化交互和 `/sdd-flow` 客户端指令
- `index.js` — Host 侧：`/api/sdd-flow/init` 初始化接口（会话鉴权、令牌校验、写盘）与 `sdd-create-change` skill 注册；不注册同名的 Host 指令
- `kit/` — 随包分发的规则、模板和设计文档
- `skills/sdd-create-change/SKILL.md` — 创建 change 的 skill 指令；插件加载时通过 Host 的 `skills` 服务注册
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

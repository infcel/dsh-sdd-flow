![SDD Flow plugin poster](docs/hero.png)

<h1 align="center">dsh-sdd-flow</h1>

<p align="center">
  <a href="README.md">简体中文</a> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="#install"><img src="https://img.shields.io/badge/DSH-0.4.0--rc.2%2B-4f7cff" alt="DSH 0.4.0-rc.2+"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-22a06b" alt="MIT License"></a>
  <a href="./package.json"><img src="https://img.shields.io/github/package-json/v/infcel/dsh-sdd-flow" alt="Version"></a>
</p>

**SDD Flow** brings SDD-Flow — write it down first, build second, and let the user accept before done — into DeepSeek Harness: one set of rules, a set of templates, a read-only workbench, and a `/sdd-change` entry point.

It's for you if you want the agent to write down what to build, how you'll know it's done, and what's out of scope before touching code — and to back every delivery with evidence you can check. Not chat → change → call it done.

> Three documents, two gates, parallel changes along boundaries.

## Contents

- [Install](#install)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [Screenshots](#screenshots)
- [What's included](#whats-included)
- [What initialization writes](#what-initialization-writes)
- [Project layout](#project-layout)
- [License](#license)

## Install

**Requirement**: DeepSeek Harness (DSH) `0.4.0-rc.2` or a compatible version. The plugin is plain JavaScript — no dependencies, no build step.

### Install from DSH (recommended)

1. Open **Plugins → Add plugin**.
2. Enter the npm package name `dsh-sdd-flow` (or the repository URL `https://github.com/infcel/dsh-sdd-flow`, or the path to a local clone), then confirm the install.
3. Check that **SDD Flow** is enabled in the plugin list.

Afterwards, open any conversation and **SDD** appears in the top bar. It is registered in DSH's `conversation.view` slot (`id: sdd`, `order: 11`).

### Install from the command line

```bash
# The desktop profile is named "desktop"; use your own profile elsewhere
# Install from npm
dsh plugin --profile desktop add dsh-sdd-flow

# Or install straight from GitHub
dsh plugin --profile desktop add github:infcel/dsh-sdd-flow
```

## Quick start

1. Open any conversation and click **SDD** in the top bar.
2. If the project has no `sdd/` yet, click **Initialize SDD**: review the write plan and confirm. Only missing files are added; existing content stays untouched. Skip this step if `sdd/` already exists.
3. Send `/sdd-change <one-line requirement>`:

   ```text
   /sdd-change add CSV export to the specs list
   ```

   The assistant restates the intent and asks the truly blocking questions; once you reply it offers 2–3 change-id candidates. After you pick one it writes `proposal.md` and `spec.md` and stops at **Gate 1**.
4. Once you confirm the spec, the assistant writes `tasks.md`, builds task by task, and hands you the evidence for every acceptance item at **Gate 2**. Only after you accept does it merge the Δ into `sdd/specs/` and archive the change.

> `/sdd-change` without a requirement only prompts for one and sends nothing. If the project has not onboarded SDD yet, it opens the initialization preview first and sends the guidance once the write succeeds.

## How it works

![SDD-Flow flow diagram: write it down → Gate 1 → build → Gate 2 → close](docs/flow.en.png)

Each change follows one line, and only two gates need your sign-off:

| Step | Output | Who |
| --- | --- | --- |
| 1. Write it down | `proposal.md` (why, scope, success criteria) + `spec.md` (requirements `R#`, one verifiable acceptance per requirement, clarification record) | assistant |
| 2. **Gate 1 · Spec Ready** | Confirm what to build, how it's done, what's out; on approval the spec gets `confirmed: <date>` | **you** |
| 3. Build | `tasks.md` breaks every requirement into reconcilable steps; implement and record evidence step by step | assistant |
| 4. **Gate 2 · Done** | Review the evidence for every acceptance item; only your explicit acceptance counts | **you** |
| 5. Close | Merge the Δ into `sdd/specs/`, move the change to `sdd/archive/YYYY-MM-DD-<change-id>/`, then stop | assistant |

### Tiers: not everything needs the full loop

| Tier | When | What to write |
| --- | --- | --- |
| **S** | One file, ≤30 minutes, no external behavior / API / data change | edit directly |
| **M** (default) | User-visible behavior change, or 2+ files, 1–3 days | `proposal.md` + `spec.md` + `tasks.md` |
| **L** | Data model, public API, architecture, migration, external contract; ≥2 person-days or several people | M + `design.md` |

When in doubt, pick M; when you cross a boundary, step up and add `design.md`.

### Status and validation

A change only moves forward: `draft` → `spec-confirmed` → `awaiting-acceptance` → `done`.

- **No implementation before Gate 1**: no code without `confirmed:` in the spec.
- **No merge or archive before Gate 2**: `awaiting-acceptance` only waits for the user.
- Passing structure validation is not a gate approval:

  ```bash
  node sdd/validate.mjs                 # check every in-progress change
  node sdd/validate.mjs <change-id>     # check one
  ```

Full rules: [`kit/sdd/README.md`](kit/sdd/README.md) (written to the project's `sdd/README.md` on initialization). Design doc: [`kit/docs/sdd-flow-lite-v0.1.md`](kit/docs/sdd-flow-lite-v0.1.md).

## Screenshots

| Change detail | Spec reading |
| --- | --- |
| ![Change detail](docs/feature-change.png) | ![Spec reading](docs/feature-spec.png) |
| Switch between the proposal, spec, design, and tasks of a change; the right-hand outline jumps to sections on this page. | Long-lived specs and acceptance items, with the right-hand outline tracking where you are reading. |

| Initialization preview | Process and SDD Kit |
| --- | --- |
| ![Initialization preview](docs/feature-init.png) | ![Process and SDD Kit](docs/feature-flow.png) |
| For a project not yet onboarded to SDD: see exactly which files will be created or skipped, and confirm before anything is written. | The one-page process, its two Gates, and the bundled rules and templates, opened directly in the workbench. |

## What's included

- **SDD kit**: a one-page process, the full design document, 4 templates, the `AGENTS.md` rules snippet, and a read-only structure validation script, shipped with the plugin (its version matches the plugin version).
- **Read-only workbench**: five views — Overview, Change, Spec, Archive, and Process; Markdown reading, a page outline, and a left-hand document index that scrolls on its own.
- **Initialize SDD**: creates the `sdd/` skeleton and `docs/sdd-flow-lite-v0.1.md` in the current session's working directory, and appends a marked rules section to `AGENTS.md`. Only missing files are added; existing content is never overwritten.
- **Rules and template entry points**: open the kit from both the empty state and the Process view — read it before initializing.
- **One entry point, `/sdd-change <requirement>`**: a Host command; the requirement is carried in the guidance message. In the first turn the assistant only restates the intent and lists the truly blocking questions (or says there are none); only after your reply does it offer change-id candidates.
- **Structure validation**: `sdd/validate.mjs` is read-only and dependency-free (Node built-ins only). On failure it exits non-zero and lists each file and reason. **Passing means the structure is valid only; it is not Gate 1 or Gate 2 approval.**

## What initialization writes

- `sdd/` skeleton: `README.md`, `templates/`, `changes/`, `specs/`, `archive/`
- `sdd/validate.mjs`: read-only structure validation script
- `sdd/templates/`: `proposal.md`, `spec.md`, `tasks.md`, `design.md`
- `docs/sdd-flow-lite-v0.1.md`
- `AGENTS.md`: appends only the rules section between `<!-- SDD-FLOW:BEGIN -->` and `<!-- SDD-FLOW:END -->`

Existing files are never overwritten, and an existing marker block is never appended again. Initialization writes only inside the current session's working directory.

## Project layout

```text
dsh-sdd-flow/
├── client.js              # conversation.view client: workbench UI, initialization, /sdd-change listener
├── index.js               # Host: /sdd-change command, /api/sdd-flow/init endpoint
├── style.css              # workbench style source (client.js embeds the same styles)
├── kit/                   # bundled rules, templates, and design docs
├── scripts/sync-kit.mjs   # syncs kit into client.js; --check verifies consistency
├── locale/                # plugin list and description copy
├── cordis.patch.yml       # DSH local bundle entry
├── icon.svg
└── docs/                  # README poster, screenshots, and flow diagram
```

- `client.js` — React is provided by the runtime; contains the workbench UI, initialization interactions, the `/sdd-change` execution-event listener, and post-initialization delivery continuation.
- `index.js` — registers the `/sdd-change` command (validates the requirement, delivers guidance, holds requirements for projects not yet onboarded) and the `/api/sdd-flow/init` initialization endpoint (session auth, token checks, writes, `take-change` reads the requirement); registers no skill.

## License

[MIT](./LICENSE) © 2026 infcel

Project: <https://github.com/infcel/dsh-sdd-flow>

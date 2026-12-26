# SDD Flow

![SDD Flow plugin poster](docs/hero.png)

[简体中文](README.md)

SDD Flow is the DSH plugin for SDD-Flow: it puts the rules, templates, and a read-only workbench in a conversation's top tab.

Open **SDD** at the top of a conversation to view in-progress changes, current specs, archive, and the process for the project's working directory.
When a project has no `sdd/` yet, initialize SDD from the empty state. Before anything is written, initialization shows what will be created, skipped, or blocked; it writes only after you confirm.

## What's included

- **SDD kit**: a one-page process, the full design document, 4 templates, the `AGENTS.md` rules snippet, and a read-only structure validation script, shipped with the plugin (its version matches the plugin version).
- **Read-only workbench**: five views — Overview, Change, Spec, Archive, and Process; Markdown reading and a right-hand outline of the current page.
- **Initialize SDD**: creates the `sdd/` skeleton and `docs/sdd-flow-lite-v0.1.md` in the current session's working directory, and appends a marked rules section to `AGENTS.md`. Only missing files are added; existing content is never overwritten.
- **Rules and template entry points**: open the kit both from the empty state and from the Process view.
- **One entry point, `/sdd-change <requirement>`**: a Host command. Entering `/sdd-change` prompts for a requirement, for example `/sdd-change add CSV export to the specs list`. An empty requirement shows a prompt and sends no message. When `sdd/` exists, the Host immediately sends the SDD-Flow change-creation guidance into the current conversation, with the requirement included in the guidance message: in the first turn the assistant only restates the intent and lists the truly blocking questions (or says there are no blocking questions; if a multiple-choice question tool such as the DSH decision box is available, it uses it, otherwise it asks in text), then waits for the user's reply; only after that does it offer 2–3 verb-led change-id candidates, and once one is chosen it writes the proposal/spec (including the clarification record) and stops at Gate 1. When the working directory has not onboarded SDD yet, it first opens the SDD empty-state initialization preview; once the write succeeds and the project refreshes as onboarded, the same requirement-carrying guidance message is sent through the current conversation. Cancel, block, or failure never sends guidance.
- **Structure validation**: the initialized `sdd/validate.mjs` is a read-only check (Node built-ins only, no dependencies). From the project root, run `node sdd/validate.mjs` to check every in-progress change, or `node sdd/validate.mjs <change-id>` for one. On failure it exits non-zero and lists each file and reason. **Passing means the structure is valid only; it is not Gate 1 or Gate 2 approval.**

## Interface examples

### Change detail

![Change detail](docs/feature-change.png)

Switch between the proposal, spec, design, and tasks of a change; the right-hand outline jumps to sections on this page.

### Spec reading

![Spec reading](docs/feature-spec.png)

Long-lived specs and acceptance items, with the right-hand outline tracking where you are reading.

### Initialization preview

![Initialization preview](docs/feature-init.png)

For a project not yet onboarded to SDD: see exactly which files will be created or skipped, and confirm before anything is written.

### Process and SDD Kit

![Process and SDD Kit](docs/feature-flow.png)

The one-page process, its two Gates, and the bundled rules and templates, opened directly in the workbench.

## Install and upgrade

Requires DSH 0.3.0-rc.3 or a compatible version. `plugins/dsh-sdd-flow/` in this repository is an installable local bundle; install and disable it through DSH plugin management (`plugin_manager`), without editing the profile directly.

When upgrading from the old `dsh-sdd-view` plugin, disable it before installing this directory. Both use the same `SDD` conversation entry; do not enable them together.
After installation, the DSH `conversation.view` slot gains an `SDD` entry (`id: sdd`, `order: 11`).

## What initialization writes

- `sdd/` skeleton: `README.md`, `templates/`, `changes/`, `specs/`, `archive/`
- `sdd/validate.mjs`: read-only structure validation script
- `sdd/templates/`: `proposal.md`, `spec.md`, `tasks.md`, `design.md`
- `docs/sdd-flow-lite-v0.1.md`
- `AGENTS.md`: appends only the rules section between `<!-- SDD-FLOW:BEGIN -->` and `<!-- SDD-FLOW:END -->`

Existing files are never overwritten, and an existing marker block is never appended again. Initialization writes only inside the current session's working directory.

## Layout

- `client.js` — `conversation.view` client bundle (React is provided by the runtime); contains the workbench UI, initialization interactions, the `/sdd-change` execution-event listener, and post-initialization delivery continuation
- `index.js` — Host side: registers the `/sdd-change` command (validates the requirement, delivers guidance, holds requirements for projects not yet onboarded) and the `/api/sdd-flow/init` initialization endpoint (session auth, token checks, writes, `take-change` reads the requirement); registers no skill
- `kit/` — rules, templates, and design document shipped with the plugin
- `scripts/sync-kit.mjs` — syncs the kit into `client.js`; `--check` verifies consistency
- `locale/*.json` — plugin list and description copy
- `style.css` — workbench style source (`client.js` embeds the same styles)
- `cordis.patch.yml`, `icon.svg` — DSH local bundle entry and icon

## Development checks

```bash
node scripts/sync-kit.mjs --check
node --check index.js
node --check client.js
```

## License

[MIT](./LICENSE) © 2026 infcel

Project: <https://github.com/infcel/dsh-sdd-flow>

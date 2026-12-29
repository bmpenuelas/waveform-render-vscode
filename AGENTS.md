# AGENTS.md

## Branches

- Work directly on the `master` branch of this repository. Do not create a new branch unless you find a good reason not to.
- If you find such a reason, ask the user before you create a branch, and say what the reason is. Do not start the branch on your own.

## Working with subagents

When the user asks for work to be done with subagents, the main session orchestrates and the subagents implement. Usage is driven by context size × model price, so:

1. **Orchestrator keeps the design.** Explore only what you need, make the architecture decisions, and write the shared foundation yourself before spawning: conventions doc, shared code (API client, theme/UI kit, stores), registries and the route/module map. Agents that start from a foundation write consistent code; agents that each invent one do not.
2. **Pick the agent type for the job.** `Explore` for read-only searches that should return conclusions, not file dumps. `general-purpose` to write code. `Plan` for weighing architecture options. `web-fetch` to read one page. `fork` only when the task truly needs this conversation; it inherits your whole (expensive) context.
3. **Pick the cheapest model that can do it well.** The main session (Opus 5.6) analyses, decides and integrates; Sonnet 5.6 subagents (`model: 'sonnet'`) carry out well-defined tasks. Sonnet 5.6 by default: implementation, refactors, research and doc synthesis. `haiku` only for mechanical work with no judgment, such as running a command and summarizing, a rename, a format conversion or a simple grep sweep. Inherit the main model (Opus 5.6) only for design-heavy, cross-cutting work the orchestrator cannot do itself, or when the user asks. If this is a Codex session, use gpt-6.2 Sol instead of Sonnet 5.6 or haiku; everything else applies equally.
4. **Keep each agent's context small.**
   - Put what all agents share (conventions to read, rules, verification, report format) in one brief file and have each prompt say "read it first". The prompt itself carries only the task-specific delta.
   - Name the exact files to read and say "grep, don't read whole files" for large ones.
   - For fast-moving APIs, have ONE research agent write a cheat sheet to `docs/notes/` and point everyone at it, instead of every agent re-fetching docs.
   - Ask for short reports (≤ 15 lines). The report lands in your context.
   - Never read an agent's transcript/output file.
5. **Parallelize by ownership.**
   - Split work by directory, roughly 500–1,000 source lines per agent, at most ~6 concurrent writers.
   - List the exact paths each agent may edit. Shared files (registries, layouts, UI kit, API, stores) stay with the orchestrator; agents request changes in their report.
   - Tell agents how to verify only their own files (e.g. filter `tsc` output by path) and forbid installs, dev servers, deploys and commits.
6. **Run agents in the background and don't poll.** Do non-overlapping work meanwhile (docs, tooling, shared changes) and react to completion notifications.
7. **Integrate and verify yourself.** Agent reports are claims. Run lint, typecheck, tests and a build or bundle. Apply the requested shared changes. Send fix-ups to the same agent with `SendMessage` (it keeps its context) instead of spawning a new one.

## npm script conventions

Use npm script names as a predictable, self-documenting API.

### Naming

- Scripts use `development:<target>:<action>[:<variant>]` or `production:<target>:<action>[:<variant>]`. The extension is the only target: `extension`.
- All lowercase; `:` separates segments; kebab-case joins words inside a segment (`generate-secrets`, `start-adb`).
- The action segment opens with a verb (`build`, `serve`, `check`, `package`, `publish`, `update`). Variants refine the action and follow it (`:tests`, `:marketplace`, `:openvsx`, `:bump`).
- Compose by extending the full existing name, not by replacing its tail: `development:extension:build` -> `development:extension:build:tests`.
- Use one vocabulary across projects: equivalent actions and variants share names (`build`, `serve`, `check:lint`, `package`, `publish:marketplace`, `publish:openvsx`, `publish:bump`).
- Work unrelated to developing or releasing the extension uses standalone top-level groups, `<group>[:<action>[:<variant>]]`, instead of lifecycle prefixes (for example `vendor:`, `test:`).

### Ordering

- Group scripts in workflow order, not alphabetically.
- Section order: `development`, `production`, then standalone groups.
- Within a target or standalone group: build -> package -> publish -> maintenance (`update`, `check`). Keep variants immediately after the script they extend, and put the base alias first in standalone groups.
- Reserve unnamespaced top-level aliases for external entry points (such as `vscode:prepublish` and `test`); keep them thin wrappers.

### Keeping references in sync

- Every script rename or move updates all references in the same change: other script values calling `npm run`, `.vscode/tasks.json` and `.vscode/launch.json` (`npm: <script>` task labels), docs, and tests asserting script names or command strings.
- Leave no stale old script names in tracked files. Run the relevant checks and tests after changes.
- If a legacy or CI/infrastructure exception is necessary, ask for confirmation and document it; do not normalize it into a new pattern.

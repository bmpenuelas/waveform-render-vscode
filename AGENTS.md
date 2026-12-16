# AGENTS.md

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

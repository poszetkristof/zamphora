---
name: check-editor-errors-too
description: A file is not done when the CLI checks pass. Also read the editor's errors for every file you wrote, including config files with // @ts-check.
metadata:
  type: feedback
---

When you write or change a file, read the editor's errors for it (`mcp__ide__getDiagnostics`) before
you call it done. Green CLI checks do not prove the file is clean.

**Why:** on 2026-12-03, `eslint.config.js` passed `eslint .`, `pnpm lint` and every other check. But
its `// @ts-check` line made the editor type-check it, and `import.meta.dirname` was an error there,
because the repo has no `@types/node`. The owner found it, not the model.

**How to apply:**
- After writing a file, get the editor diagnostics for it. A config file with `// @ts-check` is
  checked by the editor and by nothing else today.
- If the editor is not connected, check the file with `pnpm exec tsc --noEmit --allowJs --checkJs`.
- Report every error you see, even one outside the task.

See [[verify-commands-before-giving-them]].

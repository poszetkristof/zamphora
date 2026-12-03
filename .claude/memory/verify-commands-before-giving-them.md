---
name: verify-commands-before-giving-them
description: Test a command for the owner's machine before handing it over, and say how long a slow step takes. Untested commands cost hours on 2026-12-03.
metadata:
  type: feedback
---

Before you give the owner a command to run on their machine, check that it works. Run it yourself
when that is safe, or read the tool's help or source. If you could not check it, say so in the
same message. Name the shell it is for (PowerShell or Git Bash), and give one line or a script
file, never several lines to paste.

**Why:** on 2026-12-03 the pnpm 12 move took hours. Several commands failed when the owner ran
them: a `--registry` flag that `pnpm self-update` does not have, a PowerShell line pasted into the
wrong shell, multi-line blocks that did not paste. A setting was also tested on the wrong command,
which hid a hang. Each failure cost a round trip and the owner's trust.

**How to apply:**
- Test the exact command the owner will run, not a similar one. `pnpm config` skips checks that
  `pnpm install` runs.
- The owner's machine has a company npm registry that hangs. Any tool that ignores the repo
  `.npmrc` will hang too. See the trap table in `docs/context/stack.md`.
- If a step is silent for minutes, say so before the owner runs it.
- Use a short timeout on your own runs, and stop and report at the first hang. Do not wait 5
  minutes.

See [[write-plain-b1-english]].

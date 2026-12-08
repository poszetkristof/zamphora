# Memory index

Project memory lives **in this repo**, not in a machine-global folder, so it travels with a clone.
`CLAUDE.md` imports this file, so it loads every session.

One memory is one file in `.claude/memory/`, with frontmatter (`name`, `description`,
`metadata.type`) and one index line here. Types: `user` · `feedback` · `project` · `reference`.

Before saving, check whether a file already covers it. Update that one rather than adding a
duplicate. Do not record what the repo already says — code structure, git history, or anything
already in `CLAUDE.md`.

- [Who the user is](user-profile.md) — senior frontend growing into backend and AWS; and why the private reasons stay out of the repo.
- [Write plain B1 English](write-plain-b1-english.md) — short sentences, common words, a banned-word list that applies to chat too, and docs readable at a glance.
- [Learning style](learning-style.md) — 80/20, context sentence then bullets, real values, the 6-month test.
- [Explain the concept, not only the decision](explain-concepts-not-only-decisions.md) — name the term, its parts, the question each part answers, and the real tool. The user's own format.
- [Be the copilot during a factory run](copilot-during-factory-runs.md) — explain the why before each role and the result after it. One role per session.
- [Keep the learning notes current](keep-learning-notes-current.md) — **paused until the app runs:** only fix facts that became wrong, add nothing new. Then: where each note goes.
- [What the app is](project-zamphora.md) — plant care, and why cost counts as correctness on the AWS free plan.
- [Decisions already made](decisions-made.md) — stack, roles, scope, two repositories. Do not re-ask these.
- [Use the latest versions](use-latest-versions.md) — newest stable release of everything, new majors too, at least 7 days old. Node stays on an even LTS line.
- [Verify commands before giving them](verify-commands-before-giving-them.md) — test the exact command, name the shell, one line or a script; the company registry hangs anything that ignores the repo .npmrc.
- [Answer at the owner's length](answer-at-the-users-length.md) — a "right?" question gets yes or no, plus the one point that matters most.
- [Short task reports](short-task-reports.md) — one-line commit message; the closing report says what was done, briefly.
- [Check editor errors too](check-editor-errors-too.md) — green CLI checks are not enough; read the editor's errors for every file written, config files included.
- [The factory is a plugin](factory-as-plugin.md) — how this repo turns it on, the trap that breaks a bundled script, and the one thing a plugin cannot do.
- [Where things are](where-things-are.md) — learning lives on the learning site, not in docs/learn/ (kept, never edited); the approved model page; where the pointers outside the repo live.

**Every file in this list is public.** Anything that belongs to the owner rather than to the
software goes in `../../PRIVATE-NOTES.md`, which is in `.gitignore`. Read that file at the start of
a session if it is there. Never copy a line out of it into a committed file.

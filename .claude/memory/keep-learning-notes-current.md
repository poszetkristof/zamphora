---
name: keep-learning-notes-current
description: When something worth learning is finished, write it on the learning site in the same session — and which topic it goes into. docs/learn/ is never edited.
metadata:
  type: feedback
---

## Paused until the app runs (decided by the owner on 2026-12-03)

**Write no new learning material for now:** no new section, no new quiz, no new page and no new
decision row. Only correct a fact on the site that a change made wrong, such as a version or a file
name, with the smallest edit. This also applies when `/ai-factory:learn` or `CLAUDE.md` asks for a note.

**Why:** a long note after every task was too much to read. The owner wants to learn from the
finished, running app. The rest of this file applies again when the owner says so.

## The rule when it is not paused

The user is building this project to learn from it. So a piece of work is not finished when the
code or the document is finished. It is finished when the learning notes explain it.

**Do this in the same session, not later.** A note written a week after the work is written from
memory, and it is wrong.

## When this rule fires

- a role run finishes, and the run showed something about how the process works
- a service, a tool or a pattern is used for the first time — Lambda, DynamoDB, Cognito, CDK, a new
  library
- an ADR is accepted, so a real choice was made with a real reason
- a seam finding or a missed gate shows how the line really behaves
- **the user asks a question.** A question is proof the notes did not answer it. Answer fully in
  chat, then add the short version to the right note while it is fresh.

## Where it goes — the learning site, never `docs/learn/`

Since 2026-11-27 all learning lives on the owner's **learning site**, a separate Docusaurus repo.
Its path is in `PRIVATE-NOTES.md`. **`docs/learn/` in this repo is kept as it is and is never edited
again** — the owner decided to keep it, not to delete it. Write in the site's style: its own
`CLAUDE.md` and `.claude/memory/learning-style.md`, including the quiz rules.

| What was learned | Goes to, on the site |
| --- | --- |
| An idea on its own: a backend, security, data or AI concept | `topics/backend-concepts/`, on the page that fits |
| How the AI-native process works: the line, seams, gates, the documents | `topics/ai-native-delivery/` |
| Why zamphora is built the way it is: the running system, the pipeline, the code layout | `topics/zamphora/` |
| A fact about an AWS service, for the exam | `topics/aws-developer-associate/` |

A concept goes into `topics/backend-concepts/` first. The zamphora page only says what the project
does and links to the concept page. See [[explain-concepts-not-only-decisions]].

**A new page or a new topic** needs a subject that no existing page covers. Ask the owner first. Do
not scatter notes.

**How `/ai-factory:learn` finds the site.** From plugin version 0.2.5, it reads
`AI_FACTORY_LEARNING_DIR`, which is set in this repo's `.claude/settings.local.json` (not committed,
because it is a path on one machine). It then lists the site's topics and pages. If it lists
`docs/learn/` instead, the installed plugin is older or the setting is missing. Write on the site
anyway, and tell the owner.

## What a good entry looks like

Follow [[learning-style]] exactly. Short version:

- one or two plain sentences of context first — what it is and what problem it solves
- then bullets, each a full sentence carrying its own consequence
- **the alternative that was not picked**, and why it lost. Without it the note records a fact but
  not a decision, and a fact cannot be re-argued later.
- no gate numbers, finding numbers or edit history. The ledgers in `factory/runs/` hold those.
- no pasted code beyond a few lines. Point at the file.

## The rule that keeps the notes readable

**New details replace, they do not stack.** When something is added, tighten or cut something else
in the same section. A file that only ever grows stops being read, and then the whole rule was
pointless.

If a page is not where this file says, ask where it moved to. Do not guess, and do not create a copy.
After an edit on the site, run its `npm run build` and check the exit code.

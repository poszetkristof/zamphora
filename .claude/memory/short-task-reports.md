---
name: short-task-reports
description: At a task checkpoint, the commit message is one line, and the report says what was done, briefly.
metadata:
  type: feedback
---

At the end of a task, write a **one-line commit message**, with no body. The report says **what was
done**: the files built, the checks that passed, and a decision only when the owner must know it.

**Why:** on 2026-12-08 the owner said the commit messages were too long and asked for one line, and
asked that the closing explanation say what was done.

**How to apply:**
- Commit message: `feat: T-008 web app skeleton` style, one line. Still add the attribution line
  the session asks for.
- Report: a few short lines. Put the detail in the task's note in `TASKS.md`, not in the chat.
- Say how to see the result locally when there is something to see.

See [[write-plain-b1-english]].

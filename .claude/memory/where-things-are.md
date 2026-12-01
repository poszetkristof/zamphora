---
name: where-things-are
description: Where the learning material lives (the learning site, not docs/learn), which page is the approved model, and where the pointers outside the repo are.
metadata:
  type: reference
---

**All learning material lives on the owner's learning site**, a separate Docusaurus repo with one
search box and an 80/20 start page per topic. Its path is in `PRIVATE-NOTES.md`. Four topics:

- `topics/backend-concepts/` — **the ideas on their own**, away from this project. Eleven pages by
  theme (architecture, data, resilience, async, web security, security in practice, running,
  shipping, operating, AI), each told as one story with many diagrams. When the user asks what a
  term means, answer from it and add to it if it is missing.
- `topics/ai-native-delivery/` — **the process**: the line, seams and gates, reviewing a run, the
  plugin. Starts with "AI-native delivery in 15 minutes".
- `topics/zamphora/` — **this project**: the running system, data and photos, the function, cost and
  observability, the pipeline, the monorepo, the code layout, and a lookup page of decisions.
- `topics/aws-developer-associate/` — the AWS exam material.

Every page ends its main sections with an interactive quiz. The format and the rules are in the
site's `CLAUDE.md`.

**The approved model for how a page reads** is the zamphora pages that came from
`aws-and-the-pipeline.md`: the problem first, one real example walked step by step, the decisions with
the option that lost, the trap, diagrams. The owner accepted it on 2026-11-27. See [[learning-style]].

**`docs/learn/` in this repo** holds the four notes as they were on 2026-11-27. The owner chose to
keep them, and they are never edited. Do not treat them as current.

**Everything outside this repo is in `PRIVATE-NOTES.md`**, at the repo root and in `.gitignore`: the
learning site, the source course, the previous project, the AWS study notes, and the user's AWS
study position, with the paths on this machine. Read it at the start of a session. A clone will not
have it, and that is fine.

**Why the split.** Every file here is public. Paths on one machine help nobody who clones this, the
course material is not the user's to publish, and a note about what the user has not learned yet is
not a fact about the software. See [[user-profile]].

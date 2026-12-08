# CLAUDE.md

@.claude/memory/MEMORY.md

The **hot layer**: loaded with every message, so it stays short. Detail lives in `docs/` and in
the skills.

## Before you write any code

**Load the `coding-standards` skill before writing any `.ts` or `.tsx` file, or any new file or
folder.** It holds the code rules: where a file goes, TypeScript, Zod 4, comments. Then read the spec
section that covers the change. Do not infer the design from the code around it; it may not exist
yet. The table below names the skill and the spec for each kind of work.

| Working on | Load this skill | Then, if you need the why |
| --- | --- | --- |
| Anything at all | — | `docs/context/stack.md` |
| **Any `.ts` / `.tsx`, or any new file or folder** | **`coding-standards`** | `docs/500-engineering/00-conventions.md` |
| Tests | **`testing-patterns`** | `docs/600-qa/<slug>/00-test-plan.md` says what is tested and which job runs it. `01-test-cases.md` is the case list |
| JSX, forms, dialogs, lists, ARIA | **`accessibility`** | `docs/300-design/03-tokens.md` |
| Auth, uploads, user input, AI calls, any response body | **`security`** | `docs/900-security/02-mitigations.md` §8 is the short list of "do not" instructions. Read it before the rule, not after |
| The web app | `coding-standards` | `docs/500-engineering/02-web-spec.md` |
| **A screen** | `coding-standards`, `accessibility` | `docs/300-design/<slug>/02-SPEC.md` is the contract. Then open `docs/design-preview.html` — the mockup is a **reference**, so where the two disagree the spec wins |
| The API | `coding-standards`, `security` | `docs/500-engineering/03-api-spec.md` |
| Anything crossing the wire | `coding-standards` | `docs/500-engineering/01-contracts.md` |
| Anything under `infra/` | — | `docs/800-infra/01-iac-plan.md` is the resource list. `02-cost-guardrails.md` before adding any service |
| "Why is it like this?" | — | `docs/ADR/` |

## Start here

**Run `/ai-factory:start` at the beginning of every session.** It reads the real state off disk and
names the one next action. Do not guess the state from this file. The line lives in the
**`ai-factory` plugin**, not in this repo, which is why every command carries the `ai-factory:`
prefix. `.claude/settings.json` turns it on.

**Two ways to work.** **Building?** Load `ai-factory:spec-driven-tasks`, open `TASKS.md`, work the
next unblocked task. `/ai-factory:next-task` is the short way in. Stop at every checkpoint.
**Writing specs?** That is a factory run: `/ai-factory:factory-run` shows the state,
`/ai-factory:run-role` runs one role. One role per invocation, then stop.

## What this is

`zamphora` — a plant-care companion. It remembers what each houseplant needs and when, and it can
assess a photo of a sick plant and turn the advice into a scheduled task. Phone first, several
languages.

**Files, not chats, are the unit of delivery.** If a decision mattered and is not in a file, it did
not happen.

```
docs/            The specs, one folder per role. docs/context/stack.md first
docs/ADR/        Decisions. Each ends in an instruction you must follow
factory/         feature.md (this run's one feature), the cost limits, and the owner's gates
apps/            web (Next.js) and api (Nest.js)
packages/        contracts (Zod) and llm (the model port)
infra/           CDK
TASKS.md         The implementation backlog
docs/learn/      Old learning notes, kept as they are and never edited
```

## The learning site

The learning notes live on the owner's learning site, a separate repo. Its path is in
`PRIVATE-NOTES.md`. The process is in its `topics/ai-native-delivery`, backend and infrastructure
terms in `topics/backend-concepts`, and this app in `topics/zamphora`.

**Paused until the app runs (owner, 2026-12-03):** write no new learning material. Only fix a fact
on the site that a change made wrong, then run the site's build. After the pause, a task is done
when the site explains it: `/ai-factory:learn` writes the note. See
`.claude/memory/keep-learning-notes-current.md`.

## Language — chat included

The user is not a native English speaker and reads at B1 level. Write every sentence for that
reader: chat, comments, commit messages, documents.

- Short sentences. One idea each. Common words. Explain a term the first time it appears.
- No idioms, no metaphors, no rhetorical questions. **Write "you", never "u".**
- **Simple phrasing never means less information.** Do not drop a fact to shorten a sentence — use
  two sentences.
- Be concise. Say the key thing and stop.

**Banned words**, in chat and in files:

> nuance · granular · resolvable · leverage · robust · salient · corollary · load-bearing ·
> falsifiable · plateau · stall · lineage · seed (as a verb) · artefact

**The 6-month test.** The user re-reads these files in six months having forgotten the conversation.
A list of correct facts with no opening sentence of context fails it. And a document never talks
**to** the user — no "as you asked", no "correct!".

## Hard rules

- **Do only what was asked.** No opportunistic refactoring. Spot a real problem outside scope? One
  sentence, then keep going.
- **An ADR outranks your judgement**, and so does every "do not" in
  `docs/900-security/02-mitigations.md` §8. If a change would break one, stop and name it — do not
  write the code and mention it after.
- **Update the doc in the same change that makes it necessary.** A stale `docs/` is worse than a
  thin one, because it is trusted.
- **Tests ship with the change.** CI fails a pull request that deletes a test file unless a commit
  message says `DELETE_TESTS: <reason>`.
- **Never change the line from this repo.** Roles and slot contracts live in the `ai-factory` plugin
  repo. Edit them there, run `derive-agents.mjs` there, bump the version, push.
- **The owner commits.** `git commit` and `git push` are blocked in `.claude/settings.json`. When
  asked to commit, give a one-line commit message.

## Decisions that are never yours

Stop and ask. Recording the question is the right outcome, not guessing well.

What gets built and when it ships · accepting any risk, security or architectural or cost · spending
money · deploying anything · owning the kill-switch · what counts as personal data and how long it
is kept · accepting a new dependency or a new tool the model may call · reversing an accepted ADR ·
the final merge and the release go/no-go.

**Open owner gates** are in `factory/runs/001-photo-assessment/human-gates.md`. Gates 69 and 71 must
be answered before the first deploy. None of the open gates blocks code.

## Cost is a correctness property

This runs on the AWS free account plan. It cannot send a surprise bill — it **closes the account**
instead and takes the resources with it. A runaway retry loop is an availability incident, not an
accounting one. See `docs/800-infra/02-cost-guardrails.md`.

## Commands

```
pnpm dev / build / test / lint / format / type-check
/ai-factory:start · factory-run · run-role · next-task · spec-check · learn
```

Before saying a change is done, run each of these and **check its exit code**:

```bash
pnpm format:check && pnpm lint && pnpm type-check && pnpm test
```

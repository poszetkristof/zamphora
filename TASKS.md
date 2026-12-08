# TASKS

This is the build backlog for run 1, the photo assessment (`factory/feature.md`). It was written from
the specs in `docs/` when the run closed. Every task points at the one spec section it must follow.
A task that cannot name its section is a task nobody agreed to.

The rules for working this file are in the `spec-driven-tasks` skill. They cover the loop, the
checkpoints and what counts as blocked. The short way in is `/ai-factory:next-task`.

**Status:** `[ ]` todo · `[~]` in progress · `[x]` done · `[!]` blocked (add a `> **Blocked:**` note)

## On one screen

**What this file decides:** the build order. It has 44 setup tasks and 10 feature epics, and every
story in run 1 except US-12 has an epic. The owner moved US-12 out (gate 30).

**What is still open, and whose it is:**

- **The order itself belongs to the owner.** The owner checks it before T-001 starts.
- **Gates 69 and 71 block the first deploy, T-033.** Sign-in cannot work without the `dev` Cognito
  pool, even on a laptop, so **F-1 and every epic after it wait for these two gates.** Phases 0 to 4
  (T-001 to T-029) need no AWS and can start now.
- **Gate 74 decides whether the golden set must pass before the first production deploy.** It
  blocks only T-044.
- **The wording of every sentence a person reads belongs to the owner** (`00-conventions.md` §12).
  Each epic writes drafts that follow `02-SPEC.md` §10, and the owner approves them at the epic's
  checkpoint.
- **Six small gaps were found while writing this file.** They are listed at the end, under "Gaps
  found while writing this file". None of them blocks T-001.

**What to do next:** the owner reads the Order table below. Then `/ai-factory:next-task` starts
T-001.

**The first slice is T-007:** one route, `GET /api/health`, through the Lambda bridge. The API spec
asks for this proof before any other route is written (`03-api-spec.md` §1).

**The riskiest work is F-4, the background run.** It decides how many paid model calls one photo
can make, and when a try is given back. Three ADRs set it (0014, 0016, 0018). Also, nobody has
checked yet whether Step Functions Local can run its workflow variable.

## How this is organised

**Setup tasks (`T-0NN`)** build the base, one layer at a time. They run in order, and each one is
checked on its own.

**Feature epics (`F-N`)** go from end to end. One epic delivers the API, the web screens and the
tests for one or more user stories. Sub-tasks (`F-N.M`) keep each step small. **An epic is done
only when its "Epic done when" sentence is true.**

**Where an epic is checked.** Until the whole system runs in `dev` (T-039), an epic is checked in the
`local` environment (`docs/800-infra/00-environments.md` §2), in a browser window of phone size,
390 × 844. The `test` job cases run in CI from T-010. The `e2e` and `perf-flow` cases run in `dev`
from T-039, and that is where a real phone is first used.

**Acceptance names test cases, and does not copy them.** "TC-07-x" means a case in
`docs/600-qa/001-photo-assessment/01-test-cases.md`. That file says which job runs each case. An
epic writes its `test` cases and they must pass. Its `e2e` cases are written in T-038.

## Checkpoints — when to stop for a human

| Where | Stop after |
| --- | --- |
| Setup tasks (`T-0NN`) | **every task**. A wrong choice in configuration spreads into everything after it |
| Feature epics (`F-N`) | **every epic**, at its last sub-task, not after each sub-task |
| Any `[!]` blocked task | immediately |
| A task marked **by hand, by the owner** | always. The model never runs it. It says what to do and waits |

The model never commits. It writes the commit message, and the owner commits.

## Order

| Phase | Tasks | What it builds | Needs AWS |
| --- | --- | --- | --- |
| 0 | T-001 – T-010 | Workspace, tooling, **CI green before any feature code** | No |
| 1 | T-011 – T-015 | `packages/contracts` | No |
| 2 | T-016 – T-017 | `packages/llm`: the port, the stub, the Anthropic adapter | No |
| 3 | T-018 – T-025 | API base: local environment, table, guard, errors, deadline, logs, `CONFIG` | No |
| 4 | T-026 – T-029 | Web base: tokens, two languages, fetch client, shared components | No |
| 5 | T-030 – T-033 | Data, photos and auth stacks, then **the first deploy, by the owner** | **Yes. Gates 69, 71** |
| F-1 | 4 sub-tasks | Sign in, and see only my own things (US-07, US-14) | `dev` Cognito pool |
| F-2 | 3 sub-tasks | Add a pot (US-15) | as F-1 |
| F-3 | 6 sub-tasks | Send one photo, inside the daily limit and the kill-switch (US-01, US-08, US-13) | as F-1 |
| F-4 | 5 sub-tasks | The background run: `assess`, the workflow, `watch`, `mark-failed` | as F-1 |
| F-5 | 4 sub-tasks | The result, band `likely`, and the AI notice (US-02, US-06) | as F-1 |
| F-6 | 3 sub-tasks | `unsure` and `cannot-tell` (US-04, US-05) | as F-1 |
| F-7 | 3 sub-tasks | Turn the next action into a care task (US-03) | as F-1 |
| F-8 | 3 sub-tasks | Failure messages that say whether trying again helps (US-09) | as F-1 |
| F-9 | 4 sub-tasks | How long photos are kept, and deleting one (US-10) | as F-1 |
| F-10 | 2 sub-tasks | The whole flow in Hungarian and in English (US-11) | as F-1 |
| 6 | T-034 – T-039 | API, web and edge stacks, CI roles, Playwright, `dev.yml` | Yes |
| 7 | T-040 – T-044 | Alarms, production workflows, golden set, **first production deploy, by the owner** | Yes. Gates 69, 71, 74 |

**Why the epics are in this order.** Each epic uses what the one before it built. A pot needs a
signed-in person. A photo needs a pot. A result needs the background run. F-6 to F-9 each need a
result, and they do not need each other, so the owner may change their order. F-10 comes last,
because it walks the whole flow in both languages.

**Why US-08 and US-13 are inside F-3.** The steps of `POST /api/assessments` are a fixed order, and
"the order is the specification" (`03-api-spec.md` §4). Building the send without the daily limit
and the kill-switch would make a path that spends money with no limit. So F-3 builds every step,
and the epic covers all three stories.

## Shapes that are fixed once and read by many tasks

A shape here is a type or a function that two or more tasks share. The task that writes it fixes it.
A later task that needs a different shape is a blocked task, not a quiet change.

- **T-011 to T-015** fix every schema that crosses the wire. Both `apps/api` and `apps/web` read
  them.
- **T-016** fixes `LlmProvider` and its named failures. F-4's `assess` handler and the stub both
  read them.
- **T-020** fixes the key builder and the branded `UserId`. Every repository after it uses them.
- **T-021** fixes the `Problem` answer. Every route and the web's fetch client (T-028) read it.
- **T-025** fixes the `CONFIG` reader. Step 6 of the send (F-3) and step 1 of `assess` (F-4) both
  read the kill-switch through it, and it must be the same code (ADR-0019).

---

# Phase 0 — Workspace, tooling and CI

> Checkpoint after **every** task in this phase.

### T-001 — Workspace root

- **Status:** `[x]`
- **Depends on:** —
- **Spec:** `docs/ADR/0012-run-the-workspace-on-pnpm-and-turborepo.md`, and
  `docs/500-engineering/00-conventions.md` §1
- **Files:** `package.json` · `pnpm-workspace.yaml` · `turbo.json` · `.nvmrc` · `.npmrc` ·
  `.gitignore` · `.prettierignore` · `tsconfig.base.json`
- **Acceptance:**
  - [x] `package.json` is private, sets `"type": "module"`, `packageManager` to pnpm 11 and
        `engines.node` to 26 (ADR-0020), and has the scripts `dev`, `build`, `test`, `lint`,
        `format`, `format:check` and `type-check`
  - [x] `pnpm-workspace.yaml` lists `apps/*`, `packages/*` and `infra`, holds the `catalog:` with the
        exact versions from `docs/context/stack.md` §1, and holds `allowBuilds`
  - [x] Every pnpm setting is in `pnpm-workspace.yaml`. `.npmrc` holds only the registry, the public
        npm one, so a machine's own registry setting does not apply to this repository
  - [x] `turbo.json` runs `build`, `test`, `lint` and `type-check` per package
  - [x] `.gitignore` also covers `.turbo/`, `cdk.out/` and `apps/web/out/`
  - [x] `.prettierignore` loses the Drizzle line and `package-lock.json`, which came from another
        project, and gains `pnpm-lock.yaml` and `cdk.out`
  - [x] `tsconfig.base.json` is checked against ADR-0012, and changed only where it disagrees
- **Verify:** `pnpm install` succeeds and writes `pnpm-lock.yaml`

> **Note:** `pnpm install` passed on pnpm 11.29.0 and Node 26.14.0, and wrote `pnpm-lock.yaml`.
> `tsconfig.base.json` needed no change. Three things outside the first plan, each written into the
> specs in the same change: Node moved to 26 (ADR-0020); every pin moved to the newest version
> inside its major, with `minimumReleaseAge` at 7 days (`stack.md` §1); and `.gitignore` now ignores
> `node_modules/`, `coverage/` and `.next/` at every level, because pnpm puts a `node_modules` in
> each package.

### T-002 — Prettier

- **Status:** `[x]`
- **Depends on:** T-001
- **Spec:** `docs/500-engineering/00-conventions.md` §1, and the existing `.prettierrc`
- **Files:** `package.json` (dev dependencies only) · `.prettierignore`
- **Acceptance:**
  - [x] `prettier` and `prettier-plugin-tailwindcss` come from the catalog
  - [x] `.prettierrc` is unchanged
  - [x] **Decided at this checkpoint: Markdown is listed in `.prettierignore`.** Prettier pads every
        table to align its columns. The specs hold paragraphs in table cells, so a padded row grows
        to thousands of characters, and a one-word fix becomes a whole-table diff. Formatting every
        file once lost on that test, on `seam-ledger.md` alone it changed 265 lines
- **Verify:** `pnpm format:check`

> **Note:** `pnpm format:check` passed. Two files outside the Files list: `pnpm-workspace.yaml`
> gained the two catalog entries the first box asks for, and `scripts/build-design-preview.mjs`
> lost one trailing comma, the only code file Prettier changed. The generated files and this
> machine's `.claude/settings.local.json` are ignored too.

### T-003 — ESLint and the import borders

- **Status:** `[x]`
- **Depends on:** T-002
- **Spec:** `docs/500-engineering/00-conventions.md` §3 and §4
- **Files:** `eslint.config.js` · `package.json` (dev dependencies only)
- **Acceptance:**
  - [x] `typescript-eslint` with type-aware rules, and TypeScript 6, never 7 (`stack.md` §1)
  - [x] Every line of the "What enforces each line" table in §3 that names `lint` is a rule here
  - [x] A second `no-restricted-imports` block keeps `@anthropic-ai/sdk` inside
        `packages/llm/src/adapters/`
  - [x] `no-restricted-globals` bans `localStorage` and `sessionStorage` in `apps/web` (NFR-33)
  - [x] No ESLint plugin outside `typescript-eslint` (§3, last paragraph)
- **Verify:** `pnpm lint`

> **Note:** ESLint 10.15.0 and typescript-eslint 8.74.0. ESLint 10.16.0 was 6 days old, so the
> 7-day rule refused it. `pnpm lint` passed but ran 0 tasks, because no package exists yet. Each
> package reaches the root config through its own `lint` script, `eslint .`. So the rules were
> proved with `eslint .` at the root, and with throwaway files under `apps/` and `packages/` that
> broke each rule once and were then deleted. The `no-explicit-any` and `enum` rules from §4 are
> here too, and are off in `*.test.ts(x)`. Outside the Files list: two catalog entries in
> `pnpm-workspace.yaml`, the lockfile, and a Lint row in `stack.md` §1.

### T-004 — Contracts package skeleton

- **Status:** `[x]`
- **Depends on:** T-003
- **Spec:** `docs/500-engineering/01-contracts.md` §1, and `docs/ADR/0013-run-every-test-on-vitest.md`
- **Files:** `packages/contracts/{package.json,tsconfig.json,vitest.config.ts,src/index.ts}`
- **Acceptance:**
  - [x] Name `@zamphora/contracts`, private, with an `exports` field
  - [x] `zod` is the only dependency, written as `"catalog:"`
  - [x] `type-check` and `test` scripts exist
- **Verify:** `pnpm --filter @zamphora/contracts type-check && pnpm --filter @zamphora/contracts test`

> **Note:** Both passed. **The owner chose a compiled package at this checkpoint:** `exports` points
> at `dist/index.js` and `dist/index.d.ts`, built by `tsc`, so `nest build` sees only types
> (`00-conventions.md` §1). That added three files outside the Files list: `tsconfig.build.json`
> (the build, without tests), `turbo.json` (`test`, `type-check`, `lint` and `dev` wait for
> `^build`) and `.gitignore` (`dist/`). The package uses `NodeNext`, so relative imports end in
> `.js`. It also has `build`, `dev` and `lint` scripts. `vitest.config.ts` sets
> `passWithNoTests`, because the package has no test until T-011.

### T-005 — Model package skeleton

- **Status:** `[x]`
- **Depends on:** T-004
- **Spec:** `docs/500-engineering/00-conventions.md` §1 and §3, and
  `docs/ADR/0005-one-model-call-behind-a-port-with-structured-output.md`
- **Files:** `packages/llm/{package.json,tsconfig.json,vitest.config.ts,src/index.ts}`
- **Acceptance:**
  - [x] Name `@zamphora/llm`, private, with an `exports` field
  - [x] Depends on `@zamphora/contracts` as `workspace:*`
  - [x] `@anthropic-ai/sdk` is not added yet. T-017 adds it
- **Verify:** `pnpm --filter @zamphora/llm type-check`

> **Note:** Passed. The same shape as `packages/contracts`, as `00-conventions.md` §1 asks, so
> `tsconfig.build.json` is here too. A file that was then deleted proved that
> `import "@zamphora/contracts"` resolves through `dist/`.

### T-006 — API app skeleton and the health route

- **Status:** `[x]`
- **Depends on:** T-004
- **Spec:** `docs/500-engineering/03-api-spec.md` §1 and §2 (the `GET /api/health` row), and
  `docs/context/stack.md` §5
- **Files:** `apps/api/{package.json,nest-cli.json,tsconfig.json,tsconfig.build.json,vitest.config.ts}`
  · `apps/api/src/{app.module.ts,local.ts}` · `apps/api/src/modules/health/presentation/{health.controller.ts,health.controller.test.ts}`
- **Acceptance:**
  - [x] Nest.js 12 with the Express adapter. The base path is `/api`
  - [x] `vitest.config.ts` sets `oxc.decorator` with `legacy` and `emitDecoratorMetadata`
        (`stack.md` §5)
  - [x] `GET /api/health` answers `200 { ok: true }`. The `@Anonymous()` decorator comes in T-024,
        and this route gets it then
  - [x] `nest start` serves the API on a local port
  - [x] **The owner confirms `supertest` at this checkpoint.** The `testing-patterns` skill names it,
        and no gate has accepted it (see the gaps at the end)
- **Verify:** `pnpm --filter @zamphora/api test`

> **Note:** 3 tests passed, and `nest start` answered `200 {"ok":true}` on port 3001 (`PORT`
> changes it). **The owner accepted** `supertest`, `@types/supertest`, `rxjs`, `reflect-metadata`,
> `@nestjs/testing`, `@nestjs/cli` and `@types/node`, all in the catalog. **The spec's key was
> wrong:** Vite 8 reads `oxc.decorator`, not `oxc.decorators`, and ignored the wrong key in
> silence. It is fixed in `stack.md` §5, ADR-0013 and the `testing-patterns` skill. A test that
> was then deleted showed that injection works with either key, because Vite 8 also reads
> `experimentalDecorators` and `emitDecoratorMetadata` from `tsconfig.json`. The `@/` alias
> (`00-conventions.md` §3) was proved in a test and in `nest build` output. `API_PREFIX` lives in
> `app.module.ts`. `GET /api/health` has no schema in `packages/contracts`, because no screen reads
> it.

### T-007 — The API as a Lambda bundle (the first slice)

- **Status:** `[x]`
- **Depends on:** T-006
- **Spec:** `docs/500-engineering/03-api-spec.md` §1 ("Prove it with a smoke test"), and
  `docs/context/stack.md` §4 (the two `esbuild` rows)
- **Files:** `apps/api/src/main.ts` · `apps/api/src/main.test.ts` · `apps/api/scripts/bundle.mjs` ·
  `apps/api/package.json`
- **Acceptance:**
  - [x] `main.ts` is the Lambda handler, through `@codegenie/serverless-express`
  - [x] The build runs in two steps: `nest build`, then esbuild bundles `dist/main.js`. esbuild never
        reads the `.ts` source
  - [x] A test sends an API Gateway HTTP API event for `GET /api/health` to the bundled handler, and
        gets `200 { ok: true }`. That proves the event reaches Nest.js
- **Verify:** `pnpm --filter @zamphora/api build && pnpm --filter @zamphora/api test`

> **Note:** 7 tests passed, on Node 26. The bundle is `dist/lambda/api/index.mjs`, 1.5 MB, with
> the settings of `01-iac-plan.md` §4.4. Two settings were missing from that plan and are now in
> it: five optional Nest.js packages are external, and a banner adds `require()` to the ES
> module. **The owner accepted** `@types/aws-lambda` and `@types/express`. Outside the Files
> list: `turbo.json` (the API's `test` waits for its own `build`, because the test reads the
> bundle), `pnpm-workspace.yaml` (catalog, and `allowBuilds: { esbuild: false }`, because pnpm 12
> stops on a script that is not listed), and `00-conventions.md` §1. **Not in scope, and noted:**
> every answer carries `x-powered-by: Express`, which tells a stranger the framework. No security
> document mentions it yet.

### T-008 — Web app skeleton

- **Status:** `[x]`
- **Depends on:** T-004
- **Spec:** `docs/500-engineering/02-web-spec.md` §1 and §2, and `docs/ADR/0010-serve-the-web-and-the-api-from-one-origin.md`
- **Files:** `apps/web/{package.json,next.config.ts,tsconfig.json,vitest.config.ts,postcss.config.mjs}`
  · `apps/web/src/app/{layout.tsx,page.tsx}` · `apps/web/src/app/[locale]/{layout.tsx,page.tsx}` ·
  `apps/web/src/package-rules.test.ts`
- **Acceptance:**
  - [x] Next.js 16 with `output: 'export'`. `generateStaticParams` returns exactly `hu` and `en`
  - [x] Tailwind is set up. The tokens arrive in T-026
  - [x] Vitest runs with `jsdom` and the React plugin (ADR-0013)
  - [x] `package-rules.test.ts` reads `apps/web/package.json` and fails on any `@aws-sdk/*` or
        `@anthropic-ai/sdk` (`00-conventions.md` §3)
  - [x] **The owner confirms React Testing Library at this checkpoint**, for the same reason as
        `supertest` in T-006
- **Verify:** `pnpm --filter @zamphora/web build && pnpm --filter @zamphora/web test`

> **Note:** The build prerendered exactly `/hu` and `/en`, with `<html lang="hu">` and
> `<html lang="en">`. 5 tests passed. **The owner accepted** React Testing Library,
> `@testing-library/dom` and `@testing-library/user-event`, installed now, and a test that was then
> deleted proved them with `jsdom` and the React plugin. Outside the Files list:
> `app/globals.css` (only the Tailwind import, T-026 adds the tokens), `app/not-found.tsx` (the
> 404 had no `<html>`, see `02-web-spec.md` §2), and `LOCALES` with `Locale` in
> `packages/contracts/src/common.ts` plus its test, copied from `01-contracts.md` §2, so the web app
> never holds a second copy. T-011 adds the rest of that file. `package-rules.test.ts` runs in the
> `node` environment, because it reads a file. Run `pnpm --filter @zamphora/contracts build` first
> when the Verify command runs alone, because the web build reads `LOCALES` from `dist/`.

### T-009 — Infrastructure app skeleton

- **Status:** `[x]`
- **Depends on:** T-003
- **Spec:** `docs/800-infra/01-iac-plan.md` §3 and §7
- **Files:** `infra/{package.json,tsconfig.json,cdk.json,vitest.config.ts}` · `infra/bin/zamphora.ts` ·
  `infra/test/app.test.ts`
- **Acceptance:**
  - [x] AWS CDK v2 in TypeScript. The app takes the environment name, `prod` or `dev`, and passes
        values between stacks as stack properties, not as exports
  - [x] The Region is `eu-central-1` (§7)
  - [x] `infra` imports no app or package source (`00-conventions.md` §3)
  - [x] A test runs `synth` with no AWS call
- **Verify:** `pnpm --filter infra test`
- **Cost:** none, nothing is deployed · **Learn:** paused until the app runs · **Interview answer:**
  one CDK app holds every stack, so values pass as typed properties and `cdk deploy --all` works.

> **Note:** 9 tests passed. The environment comes from `-c env=prod` or `-c env=dev`. Anything
> else stops the app with an error. There are no stacks yet. The comment in `bin/zamphora.ts` says
> how each one will get `env` and its inputs. Node 26 runs `bin/zamphora.ts` directly, with no
> `ts-node` or `tsx`, so `cdk.json` is `node bin/zamphora.ts`. A test checks that `infra/package.json`
> lists no `@zamphora/*` package. **Not installed yet:** the CDK command-line tool (`aws-cdk`).
> `synth` in the test needs only `aws-cdk-lib`. The owner decides the tool before the first deploy.

### T-010 — CI matches the pipeline spec

- **Status:** `[x]`
- **Depends on:** T-005, T-007, T-008, T-009
- **Spec:** `docs/800-infra/04-ci-cd.md` §5 and §6.1
- **Files:** `.github/workflows/ci.yml` · `.github/workflows/codeql.yml` ·
  `apps/api/test/workflow-files.test.ts`
- **Acceptance:**
  - [x] Every item in the "Work owed" box of §6.1 is done: pnpm everywhere, the pnpm store cache,
        an `infra-assert` job inside `ci-ok`, a `paths` filter, every `uses:` pinned to a full
        commit SHA
  - [x] **The `detect` job is deleted in this change**, because `package.json` now exists (§6.1)
  - [x] The `test` job is a matrix over `apps/web`, `apps/api` and `packages/contracts`, and runs
        `type-check` and then `test`
  - [x] A pull request that deletes a test file fails unless the commit message says
        `DELETE_TESTS: <reason>`
  - [x] `workflow-files.test.ts` asserts that every workflow names a `paths` filter (NFR-52)
- **Verify:** push the branch and read the result of `ci-ok` and CodeQL in GitHub. Both are green

> **Note:** The owner pushed the branch, saw `ci-ok` and CodeQL green, and merged it (2026-12-08). **The owner decided (2026-12-08):**
> the path filter is a `changes` job, not `on: paths`, because GitHub leaves a required check
> waiting for ever when `on: paths` skips its workflow. `codeql.yml` has no filter, because the code
> scanning rule blocks a pull request with no CodeQL result. The NFR-52 test checks this. It also
> checks the SHA pins and that `ci-ok` waits for every job. Each was proven by breaking `ci.yml` on
> purpose. On a pull request, Turborepo `--affected` skips a workspace that did not change
> (ADR-0001 rule 6, per app). That part is proven only by the first real pull request. So is the
> `deleted-tests` step: proving it locally needed `git commit`, which this project does not allow
> me. pnpm comes from `npm install -g`, because the allow-list accepts only GitHub's own actions.
> Outside the Files list: `.github/actions/setup/action.yml` (the shared setup steps) and `test` in
> `apps/api/tsconfig.json`. `pnpm audit` found 1 critical and 2 high in `cross-spawn`, under ESLint.
> The lock file now has `cross-spawn` 7.1.2 and `minimatch` 11.0.10, inside ESLint's own ranges,
> so no `package.json` changed. One low remains, from `@nestjs/cli`, and low does not fail. Not
> done: the Turborepo cache in the Actions cache (§5), which was not in this list.

---

# Phase 1 — Contracts

> Checkpoint after **every** task. Every value a test uses comes from here (QA entry rule 3,
> `00-test-plan.md` §5).

### T-011 — Primitives and ids

- **Status:** `[x]`
- **Depends on:** T-010
- **Spec:** `docs/500-engineering/01-contracts.md` §2, §2.1 and §2.2
- **Files:** `packages/contracts/src/{common.ts,common.test.ts,index.ts}`
- **Acceptance:**
  - [x] Every primitive in §2, with the two composite ids of §2.1
  - [x] A test shows an id with a `#` survives `encodeURIComponent` and back
  - [x] The two types of §2.2 are **not** here. They live in `apps/api`
- **Verify:** `pnpm --filter @zamphora/contracts test`

> **Note:** 34 tests passed. `PotId` is `z.uuid()`, not the `z.string().uuid()` that §2 shows,
> because §9a says to use the current Zod 4 spelling. A test also shows that an id sent without
> encoding is cut at the `#`. The test that a plain `string` is not a `PotId` runs in the
> type-check, and removing the brand made the type-check fail. `index.ts` needed no change: it
> already exports `common.js`. Started before T-010's CI run, which waits for the owner's push.

### T-012 — The words the model may use, and its answer

- **Status:** `[x]`
- **Depends on:** T-011
- **Spec:** `docs/500-engineering/01-contracts.md` §3, §4, §4.1, §4.2 and §9a
- **Files:** `packages/contracts/src/{verdicts.ts,verdicts.test.ts,model-answer.ts,model-answer.test.ts,index.ts}`
- **Acceptance:**
  - [x] The ten verdict codes and the three bands are `const` lists, and the schemas are built from
        them. **No meaning of a code is written here** (`stack.md` §5)
  - [x] Every cross-field rule of §4.1 has a passing and a failing test
  - [x] Custom messages use Zod 4's single `error` parameter (§9a)
- **Verify:** `pnpm --filter @zamphora/contracts test`

> **Note:** 94 tests passed in the package. **The owner decided (2026-12-08):** `followUpDays` set
> to `null` on a `likely` or `unsure` answer with a real verdict is not a failure. The answer is
> shown and no task is offered, like days outside 1 to 30. It is case 4 in `01-contracts.md` §4.1.
> `ModelAnswer` keeps the refinements, which `z.toJSONSchema` ignores, so the same object still
> gives the provider schema. A test checks that schema has every field in `required` and
> `additionalProperties: false`. The range check and the 400-character cut are a separate function,
> `normaliseModelAnswer`, because they never fail. It also returns which fields it fixed, so
> the API can log how often the model gets them wrong (owner, 2026-12-08). The field `band` is now
> `confidenceBand`, in the code and in `05-patterns.md` §4 and `01-contracts.md` §4 and §7 (owner). Also here, because §4.2 is in this task's spec
> and no other task builds it: `AssessmentRequest`, with `POT_NAME_MAX` in a new `pots.ts`. T-013
> adds the rest of `pots.ts`.

### T-013 — Photo and pots

- **Status:** `[x]`
- **Depends on:** T-011
- **Spec:** `docs/500-engineering/01-contracts.md` §5 and §6
- **Files:** `packages/contracts/src/{photo.ts,photo.test.ts,pots.ts,pots.test.ts,index.ts}`
- **Acceptance:**
  - [x] `ACCEPTED_PHOTO_TYPES` is JPEG, PNG and WebP, and not GIF (gate 68)
  - [x] The size limits of §5 are named constants, with tests at the edges
- **Verify:** `pnpm --filter @zamphora/contracts test`

> **Note:** 119 tests passed in the package. **The owner decided (2026-12-08):** a pot's room is
> required, 1 to 60 characters, as `01-contracts.md` assumed. It is no longer open in §11. The room
> limits are named constants, `POT_ROOM_MIN` and `POT_ROOM_MAX`, because the web form needs them too.

### T-014 — Assessments and care tasks

- **Status:** `[x]`
- **Depends on:** T-012, T-013
- **Spec:** `docs/500-engineering/01-contracts.md` §7
- **Files:** `packages/contracts/src/{assessments.ts,assessments.test.ts,care-tasks.ts,care-tasks.test.ts,index.ts}`
- **Acceptance:**
  - [x] Every schema in §7, including `AssessmentAccepted` and `AssessmentEvent`
  - [x] The states of an assessment are one `const` list
- **Verify:** `pnpm --filter @zamphora/contracts test`

> **Note:** 203 tests passed in the package (65 new). `care-tasks.ts` holds `CareTask` and
> `CreateCareTaskRequest`. `assessments.ts` holds the rest of §7, `PhotoUrlResponse` and
> `MeResponse` included, because both are about an assessment: its photo, and how many are left
> today. `PhotoStatus` is also built from a `const` list, `PHOTO_STATUSES`. `PhotoUrlResponse.url`
> is `z.url()`, not the deprecated `z.string().url()`, and §7 now shows the new spelling.
> `followUpDays` takes any whole number on the wire, as §7 says: days outside 1 to 30 are shown,
> and only the task route refuses them. **The owner decided (2026-12-08):** in `Assessment`,
> `failureCode` uses `.catch("unknown")` and `verdict` uses `.catch("other")`, like `Problem.code`.
> An old app version reads a newer code as one it knows, and still shows the result. `ModelAnswer`
> stays strict. §7 says this.

### T-015 — Failures

- **Status:** `[x]`
- **Depends on:** T-011
- **Spec:** `docs/500-engineering/01-contracts.md` §8, §8.1, §8.2, §10 and §11b
- **Files:** `packages/contracts/src/{problem.ts,problem.test.ts,index.ts}`
- **Acceptance:**
  - [x] `Problem` follows RFC 9457. Every failure code of §8.1 is in one named `const` list, which
        also closes finding 50 (`01-test-cases.md` §11b asks for that list)
  - [x] `retryHint` is `may-work` or `will-not-work`, and each code has exactly one
  - [x] ~~`Problem.detail` comes from the closed map of §11b~~ Moved to T-021 (owner, 2026-12-08)
  - [x] The codes of §8.2 are not in the list the API may send
- **Verify:** `pnpm --filter @zamphora/contracts test`

> **Note:** 138 tests passed in the package. `FAILURE_CODES` is the one list, built from
> `API_FAILURE_CODES` (24) and `CLIENT_FAILURE_CODES` (4). `Problem.code` takes only the API list.
> `RETRY_HINT` uses `satisfies Record<FailureCode, RetryHint>`, so a missing or extra code does not
> compile. **The owner decided (2026-12-08):** the `detail` map lives in the API, as §11b says,
> because only the API uses it. It moved to T-021. Done before T-014, because `Assessment` needs
> `FailureCode`. **Also the owner's choice:** `Problem.code` uses `.catch("unknown")`. A phone running
> an old app version reads a code added later as `unknown` and shows the general message, instead of
> refusing the whole error body.

---

# Phase 2 — The model port

> Checkpoint after **every** task.

### T-016 — `LlmProvider` port and the stub

- **Status:** `[x]`
- **Depends on:** T-012, T-015
- **Spec:** `docs/ADR/0005-one-model-call-behind-a-port-with-structured-output.md`,
  `docs/500-engineering/00-conventions.md` §5, and `docs/600-qa/001-photo-assessment/00-test-plan.md`
  §5 rule 4
- **Files:** `packages/llm/src/{port.ts,failures.ts,stub.ts,stub.test.ts,index.ts}`
- **Acceptance:**
  - [x] `assess()` returns a parsed answer or a named failure. It never throws a vendor error
  - [x] The stub can return any answer, fail with each retryable error a set number of times, return
        each failure, and wait a set number of milliseconds
  - [x] The stub counts its calls, so a test can assert NFR-04
- **Verify:** `pnpm --filter @zamphora/llm test`

> **Note:** 23 tests passed. The eight named failures are the list in `01-contracts.md` §9, and
> `RETRYABLE_LLM_FAILURES` names the three the workflow may try again. **A shape fixed here:** the
> outcome carries `usage`, the input and output token counts, because the API computes the cost from
> them (`03-api-spec.md` §4 step 5 and §11). A failure carries `usage` too, because a refused, cut
> off or unreadable answer is still paid for. It is `null` when no answer came back. The model id is
> not in the outcome: the API reads it from `CONFIG` and already knows it. **The stub returns a
> retryable failure as a value**, as the port does. The "throw" in `00-test-plan.md` §5 rule 4
> happens one level up: the `assess` handler throws those three names. The stub refuses an answer
> that breaks the `ModelAnswer` rules, because the real adapter would turn it into
> `answer-unreadable`. It also keeps each request, so a test can check what the API sends. Not
> changed, outside the Files list: the comment on `passWithNoTests` in `packages/llm/vitest.config.ts`
> says the package has no port yet, which is no longer true.

### T-017 — Anthropic adapter

- **Status:** `[x]`
- **Depends on:** T-016
- **Spec:** `docs/500-engineering/03-api-spec.md` §4c and "The three request numbers", and
  `docs/500-engineering/01-contracts.md` §9
- **Files:** `packages/llm/src/adapters/anthropic-{provider,prompt,cost,errors}.ts` and
  `anthropic-{provider,cost}.test.ts` · `packages/llm/package.json`
- **Acceptance:**
  - [x] `maxRetries: 0`, `timeout: 18_000` in milliseconds, `max_tokens: 1024`, structured output
  - [x] The model id is a parameter, never a constant in the adapter (ADR-0006, ADR-0017)
  - [x] The cost is computed from the `usage` block, in millionths of a dollar (NFR-10)
  - [x] Every provider error becomes the code that §9 names
  - [x] **No test calls the Anthropic API.** The tests use a fake HTTP layer
- **Verify:** `pnpm --filter @zamphora/llm test && pnpm lint`

> **Note:** 60 tests passed in the package, 37 of them new. **The owner decided (2026-12-08):** four files,
> one per topic. `anthropic-provider.ts` is the main one; the prompt, the cost and the error map each
> have their own. They sit flat in `adapters/`, because the lint border refuses `../../`. **The owner confirms
> `@anthropic-ai/sdk` 1.15.0 at this checkpoint.** ADR-0005 names the SDK, but no gate accepted a
> version. 1.16.0 was younger than 7 days. `zod` is now a dependency of `packages/llm` too,
> because the adapter turns `ModelAnswer` into the JSON schema, with the SDK's own
> `transformJSONSchema`. The tests replace `fetch`, so no test leaves the machine. One test waits
> 18 seconds on fake timers and gets `provider-timeout`. Every error test also checks that exactly
> one HTTP call was made, which proves `maxRetries: 0`. **The error map is now in
> `01-contracts.md` §9.** Anthropic's errors page names no code for an empty prepaid balance, so a
> 402 and the two 429 spend-limit codes are `no-credit`, and §11 says what to check when the
> balance first runs out. A `stop_reason` other than `end_turn`, `refusal` or `max_tokens` is
> `answer-unreadable`. **The price table lives in the adapter**, keyed by the three model ids, with
> `costMicroUsd()`, which rounds up. The prices are in cents per million tokens, the unit of
> Anthropic's price list. The allowed list stays in `apps/api` (`03-api-spec.md` §6):
> T-025 should write `ALLOWED_MODEL_IDS satisfies readonly AnthropicModelId[]`, so an id with no price
> does not compile. **The system prompt is a draft.** It takes the meanings from `00-prd.md` §5.2, and
> the golden set measures it. **A risk for the golden-set run:** Haiku 5.5 and Sonnet 5.5 think by
> default, and thinking tokens count against `max_tokens: 1024`, so they may return
> `answer-truncated` more often. Haiku 4.5, the default, does not think. **Outside the Files list:**
> the catalog line in `pnpm-workspace.yaml`, `pnpm-lock.yaml`, and `01-contracts.md` §9 and §11.
> **Not done:** `index.ts` does not export the adapter, because it is not in the Files list. F-4
> needs it. A subpath export such as `@zamphora/llm/anthropic` would keep the SDK out of the `api`
> Lambda, which never calls the model.

---

# Phase 3 — API foundation

> Checkpoint after **every** task.

### T-018 — Local environment

- **Status:** `[ ]`
- **Depends on:** T-010
- **Spec:** `docs/800-infra/00-environments.md` §2, the `local` part
- **Files:** `docker-compose.yml` · `scripts/local-table.mjs` · `README.md` (one section: running
  locally)
- **Acceptance:**
  - [ ] DynamoDB Local, MinIO and Step Functions Local start with one command (gate 51)
  - [ ] The script creates the local table with the key design of
        `docs/400-architecture/05-patterns.md` §1, and writes the three `CONFIG` rows with
        `enabled` as the boolean `true` (`00-test-plan.md` §4)
  - [ ] Nothing here touches the AWS account
- **Verify:** `docker compose up -d && node scripts/local-table.mjs` succeeds, and the table lists
  the three `CONFIG` rows

### T-019 — Configuration from the environment

- **Status:** `[ ]`
- **Depends on:** T-006
- **Spec:** `docs/800-infra/00-environments.md` §4 and §8, and `docs/500-engineering/00-conventions.md`
  §11 (the constants)
- **Files:** `apps/api/src/config/{env.ts,env.test.ts,constants.ts}`
- **Acceptance:**
  - [ ] The environment is read once and parsed with Zod. A missing value stops the start
  - [ ] A missing or misspelled `LLM_PROVIDER` gives the stub, never the real adapter (EV-16)
  - [ ] Every constant named in §11 for `apps/api` exists, with its unit in its name
- **Verify:** `pnpm --filter @zamphora/api test`

### T-020 — Table access and the owner key

- **Status:** `[ ]`
- **Depends on:** T-011, T-018, T-019
- **Spec:** `docs/400-architecture/05-patterns.md` §1 and §3, and `docs/500-engineering/03-api-spec.md`
  §8.1
- **Files:** `apps/api/src/shared/infrastructure/{dynamo-client.ts,keys.ts,keys.test.ts}` ·
  `apps/api/src/shared/domain/user-id.ts`
- **Acceptance:**
  - [ ] `UserId` is a branded type. Only the session code (T-024) can make one
  - [ ] `keyFor(userId, …)` cannot be called without a `UserId`, so a query with no owner does not
        compile (NFR-30)
  - [ ] Every key shape in §1 has a builder and a test
- **Verify:** `pnpm --filter @zamphora/api type-check && pnpm --filter @zamphora/api test`

### T-021 — The `Problem` filter

- **Status:** `[ ]`
- **Depends on:** T-006, T-015
- **Spec:** `docs/500-engineering/03-api-spec.md` §2, the last four paragraphs, and
  `docs/500-engineering/01-contracts.md` §11b
- **Files:** `apps/api/src/shared/presentation/{problem.filter.ts,problem.filter.test.ts}`
- **Acceptance:**
  - [ ] Every failure answers `application/problem+json`, built by this one filter
  - [ ] A test asserts `Problem.status` equals the real HTTP status
  - [ ] `type` is `https://zamphora.app/problems/<code>`
  - [ ] An unexpected exception answers `unknown` with `may-work`, and is logged
  - [ ] Nothing answers `403`
  - [ ] `title` and `detail` come from one closed map, one fixed English sentence per API failure
        code. A test asserts its keys are exactly `API_FAILURE_CODES` (moved from T-015)
- **Verify:** `pnpm --filter @zamphora/api test`

### T-022 — The request deadline

- **Status:** `[ ]`
- **Depends on:** T-021
- **Spec:** `docs/500-engineering/03-api-spec.md` §7
- **Files:** `apps/api/src/shared/presentation/{deadline.interceptor.ts,deadline.interceptor.test.ts}`
- **Acceptance:**
  - [ ] One interceptor answers `deadline-passed` at `REQUEST_DEADLINE_MS`, 20,000 ms (NFR-02)
- **Verify:** `pnpm --filter @zamphora/api test`

### T-023 — Log lines

- **Status:** `[ ]`
- **Depends on:** T-019
- **Spec:** `docs/500-engineering/03-api-spec.md` §11, and `docs/800-infra/03-observability.md` §2
  and §3
- **Files:** `apps/api/src/shared/infrastructure/{logger.ts,logger.test.ts}`
- **Acceptance:**
  - [ ] Every line has the fields and the shape of the two observability sections
  - [ ] Only `prod` adds the embedded metric block, decided by `ENV_NAME` (§11)
  - [ ] A test asserts no photo bytes, no token and no cookie value can reach a line
- **Verify:** `pnpm --filter @zamphora/api test`

### T-024 — Guard, decorators and the router test

- **Status:** `[ ]`
- **Depends on:** T-020, T-021
- **Spec:** `docs/500-engineering/03-api-spec.md` §3 ("The two reads", and "a missing profile is
  never defaulted"), and `docs/ADR/0004-refuse-every-route-by-default-and-key-data-by-owner.md`
- **Files:** `apps/api/src/modules/auth/presentation/{decorators.ts,session.guard.ts,session.guard.test.ts}`
  · `apps/api/src/modules/auth/infrastructure/{session.repository.ts,profile.repository.ts}` ·
  `apps/api/test/router.test.ts`
- **Acceptance:**
  - [ ] `@Anonymous()`, `@Roles('USER')` and `@Roles('ADMIN')` exist. A route with none of them runs
        for nobody. The health route gets `@Anonymous()`
  - [ ] The guard reads the session, checks the 30-day expiry **in code** (NFR-35), then reads the
        profile. A session with no profile answers `not-signed-in`, and is logged
  - [ ] The account type comes from the profile on every request, and is never cached
  - [ ] `router.test.ts` walks every route and fails on one with no decorator (NFR-32)
- **Verify:** `pnpm --filter @zamphora/api test`

### T-025 — The `CONFIG` reader

- **Status:** `[ ]`
- **Depends on:** T-020, T-023
- **Spec:** `docs/500-engineering/03-api-spec.md` §6, all of it
- **Files:** `apps/api/src/modules/config/application/{config.reader.ts,config.reader.test.ts}` ·
  `apps/api/src/modules/config/infrastructure/config.repository.ts`
- **Acceptance:**
  - [ ] One 30-second memory cache, `CONFIG_CACHE_MS` (NFR-34)
  - [ ] **Only the boolean `true` turns the feature on.** A missing row, a missing field and the
        string `"true"` all mean off (ADR-0019, NFR-39)
  - [ ] `DAILY_LIMIT` is a whole number from 1 to 20, and `MODEL_ID` is one of the three ids. A
        refused value uses its default
  - [ ] Every refusal writes one `config-value-refused` warn line with the fields §6 lists
  - [ ] A failed read keeps the last known value. With no known value, the model call does not run
  - [ ] Every test in "The tests for this section" of §6 exists and passes
- **Verify:** `pnpm --filter @zamphora/api test`

---

# Phase 4 — Web foundation

> Checkpoint after **every** task.

### T-026 — Tokens and the theme

- **Status:** `[ ]`
- **Depends on:** T-008
- **Spec:** `docs/500-engineering/02-web-spec.md` §6, and `docs/300-design/03-tokens.md`
- **Files:** `apps/web/src/app/globals.css` · `apps/web/scripts/tokens.mjs` ·
  `apps/web/src/tokens.test.ts`
- **Acceptance:**
  - [ ] The tokens come from `scripts/design-tokens.mjs`, which already turns `03-tokens.md` into CSS.
        No value is typed twice
  - [ ] Tailwind's `@theme` uses the same token names as `03-tokens.md`
  - [ ] Under `prefers-reduced-motion: reduce`, every duration token is `0ms`
  - [ ] A test fails on any hex value in a component file (criterion 29)
- **Verify:** `pnpm --filter @zamphora/web test`

### T-027 — Message files in two languages

- **Status:** `[ ]`
- **Depends on:** T-008, T-012
- **Spec:** `docs/500-engineering/02-web-spec.md` §7, and `docs/500-engineering/00-conventions.md` §8
- **Files:** `apps/web/src/messages/{hu.json,en.json,messages.test.ts}` · `apps/web/src/lib/i18n.ts`
- **Acceptance:**
  - [ ] A key in one file and not in the other fails the test, and the test prints the difference
        (US-11 AC-4)
  - [ ] A key exists for every code in `VERDICT_CODES`, in both files (US-11 AC-5)
  - [ ] No i18n library. `i18n.ts` imports the JSON for the route's locale (see the gaps at the end)
  - [ ] The sentences are drafts. The owner approves the wording at each epic's checkpoint
- **Verify:** `pnpm --filter @zamphora/web test`

### T-028 — The fetch client

- **Status:** `[ ]`
- **Depends on:** T-008, T-015
- **Spec:** `docs/500-engineering/02-web-spec.md` §3 and §8
- **Files:** `apps/web/src/lib/{api-client.ts,api-client.test.ts}`
- **Acceptance:**
  - [ ] Every answer is parsed with its schema from `@zamphora/contracts`, and never cast
  - [ ] A parse failure becomes the `retry-may-work` failure state
  - [ ] A `Problem` answer becomes its code and its `retryHint`
  - [ ] Same origin, so there is no CORS setting and no base URL setting
- **Verify:** `pnpm --filter @zamphora/web test`

### T-029 — Base UI, shadcn and the shared components

- **Status:** `[ ]`
- **Depends on:** T-026, T-027
- **Spec:** `docs/ADR/0011-build-the-components-on-base-ui.md`, `docs/500-engineering/02-web-spec.md`
  §5 and §10, and `docs/300-design/001-photo-assessment/02-SPEC.md` §3.1, §3.2, §3.6 and §3.7
- **Files:** `apps/web/components.json` ·
  `apps/web/src/components/{app-frame,screen-heading,primary-button,quiet-button,danger-button}.tsx`
  and a test file for each
- **Acceptance:**
  - [ ] The package is `@base-ui/react`, never `@base-ui-components/react` (`stack.md` §4)
  - [ ] Each copied file gets its edit pass in this task: 44 × 44 targets, a focus ring at 3:1,
        motion behind `prefers-reduced-motion`, and only `--radius-card` or `--radius-pill`
  - [ ] `AppFrame` has the states `02-SPEC.md` §3.1 lists. `signed-out` is wired in F-1
- **Verify:** `pnpm --filter @zamphora/web test && pnpm lint`

---

# Phase 5 — The first deploy, for sign-in

> Checkpoint after **every** task. Sign-in needs the `dev` Cognito pool, even on the owner's laptop
> (`00-environments.md` §2, `local`). So the first deploy comes before F-1.

### T-030 — Data stack

- **Status:** `[ ]`
- **Depends on:** T-009
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.1
- **Files:** `infra/lib/data-stack.ts` · `infra/test/data-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] Provisioned capacity: 20/20 in `prod` and 5/5 in `dev`. Never on-demand
  - [ ] An assertion fails if the total across both tables passes 25/25 (gate 43)
  - [ ] Every other setting §4.1 lists
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-031 — Photos stack

- **Status:** `[ ]`
- **Depends on:** T-030
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.2
- **Files:** `infra/lib/photos-stack.ts` · `infra/test/photos-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] An assertion: the lifecycle rule expires objects at exactly 180 days (NFR-40)
  - [ ] The bucket is private, and every other setting §4.2 lists
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-032 — Auth stack

- **Status:** `[ ]`
- **Depends on:** T-030
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.3
- **Files:** `infra/lib/auth-stack.ts` · `infra/test/auth-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] Self sign-up is off (gate 49)
  - [ ] The client is confidential, and the callback addresses are the ones §4.3 lists
  - [ ] Every other setting §4.3 lists
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-033 — First deploy to `dev` — by hand, by the owner

- **Status:** `[!]`
- **Depends on:** T-030, T-031, T-032
- **Spec:** `docs/800-infra/00-environments.md` §10, steps 1, 3, 5, 6 and 12
- **Files:** none. The owner does this on their own machine
- **Acceptance:**
  - [ ] Multi-factor sign-in is on for the AWS account (step 12, gate 71)
  - [ ] `cdk bootstrap` in `eu-central-1`, then the `dev` Data, Photos and Auth stacks deployed
  - [ ] The `dev` Cognito client secret is in Parameter Store as a `SecureString`
  - [ ] Test accounts A and B exist in the `dev` pool
  - [ ] The three `CONFIG` rows are in the `dev` table, with `enabled` as a **Boolean**
- **Verify:** the owner signs in to the `dev` Cognito pool's own page as account A

> **Blocked:** gates 69 and 71 are hard stops before the first deploy
> (`factory/runs/001-photo-assessment/human-gates.md`). Gate 71 is multi-factor sign-in. Gate 69 is
> a named contact for every residual risk. Only the owner can answer them.
>
> **Only three of the seven `dev` stacks deploy here.** Step 1 of §10 says the `dev` stacks, and the
> other four need code that F-4 builds. They deploy in Phase 6.

---

# F-1 — Sign in, and see only my own things (US-07, US-14)

> Checkpoint at the end of the epic.
>
> **Epic done when:** in the local environment, in a phone-sized window, a person who is not signed
> in sees `AppFrame` signed out, signs in as account A on Cognito's own page, and lands on `/hu` or
> `/en` signed in. Account B's things never show. Sign-out ends the session at once.

### F-1.1 — Sign-in and the callback

- **Status:** `[ ]`
- **Depends on:** T-024, T-033
- **Spec:** `docs/500-engineering/03-api-spec.md` §3, and `docs/ADR/0003-sign-in-with-openid-connect-and-keep-tokens-on-the-server.md`
- **Files:** `apps/api/src/modules/auth/presentation/{auth.controller.ts,auth.controller.test.ts}` ·
  `apps/api/src/modules/auth/application/{sign-in.ts,callback.ts}` and a test file for each ·
  `apps/api/src/modules/auth/infrastructure/oidc.client.ts`
- **Acceptance:**
  - [ ] Authorization code with PKCE. `__Host-oauth` is `Lax`, 10 minutes, and holds the verifier,
        the `state` and the locale
  - [ ] The callback compares the `state` in the query with the cookie before anything else
        (S-901-2)
  - [ ] The profile is written with `attribute_not_exists(PK)` and `accountType = 'USER'`, and only
        here
  - [ ] `__Host-session` is `Strict`, 30 days, and holds an opaque id. No token reaches the browser
- **Verify:** `pnpm --filter @zamphora/api test`

### F-1.2 — Sign-out and `GET /api/me`

- **Status:** `[ ]`
- **Depends on:** F-1.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §2 (the two rows) and §3 ("Sign-out is a row
  delete")
- **Files:** `apps/api/src/modules/auth/presentation/auth.controller.ts` ·
  `apps/api/src/modules/me/presentation/{me.controller.ts,me.controller.test.ts}`
- **Acceptance:**
  - [ ] Sign-out deletes the session row and clears the cookie, and answers `204`
  - [ ] `GET /api/me` answers `MeResponse`, parsed with its schema
- **Verify:** `pnpm --filter @zamphora/api test`

### F-1.3 — Signed in and signed out on screen

- **Status:** `[ ]`
- **Depends on:** F-1.2, T-028, T-029
- **Spec:** `docs/500-engineering/02-web-spec.md` §2 ("Sign-in is not a route in this app") and §3
- **Files:** `apps/web/src/components/app-frame.tsx` · `apps/web/src/features/session/{use-me.ts,use-me.test.ts}`
- **Acceptance:**
  - [ ] A `401` from `GET /api/me` puts `AppFrame` in `signed-out`, and no plant data is asked for
        (US-07 AC-1)
  - [ ] Sign-in is a full page navigation to `/api/auth/sign-in?locale=<locale>`. No sign-in screen
        is built here
- **Verify:** `pnpm --filter @zamphora/web test`

### F-1.4 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-1.3
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §8 and §14
- **Files:** the test files of F-1.1 to F-1.3
- **Acceptance:**
  - [ ] Every `test` case in TC-07-x and TC-14-x passes
  - [ ] The security cases of §18 that name US-07 or US-14 pass
  - [ ] The "Epic done when" sentence is true
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-2 — Add a pot (US-15)

> **Epic done when:** a signed-in person adds a pot on SC-8, sees it in the pot list, and a pot name
> is shown as typed, in both languages.

### F-2.1 — The pot routes

- **Status:** `[ ]`
- **Depends on:** F-1.4
- **Spec:** `docs/500-engineering/03-api-spec.md` §2 (the two `pots` rows)
- **Files:** `apps/api/src/modules/pots/{domain,application,infrastructure,presentation}/` with a test
  beside each file
- **Acceptance:**
  - [ ] `GET /api/pots` and `POST /api/pots`, with `@Roles('USER')`
  - [ ] The owner id comes from the session only. Another account's pot answers like a pot that
        does not exist
- **Verify:** `pnpm --filter @zamphora/api test`

### F-2.2 — SC-8 and the pot picker

- **Status:** `[ ]`
- **Depends on:** F-2.1
- **Spec:** `docs/500-engineering/02-web-spec.md` §9, and `docs/300-design/001-photo-assessment/02-SPEC.md`
  §3.3 and SC-8
- **Files:** `apps/web/src/app/[locale]/pots/new/page.tsx` · `apps/web/src/features/pots/` with a test
  beside each component · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] Every state of SC-8 in `02-SPEC.md` §4 is built
  - [ ] A pot name is never translated and has no key (US-11 AC-3)
- **Verify:** `pnpm --filter @zamphora/web test`

### F-2.3 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-2.2
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §15
- **Files:** the test files of F-2.1 and F-2.2
- **Acceptance:**
  - [ ] Every `test` case in TC-15-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording on SC-8
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-3 — Send one photo, inside the daily limit and the kill-switch (US-01, US-08, US-13)

> **Epic done when:** a signed-in person picks a pot, adds a photo with the camera or from the
> gallery, taps send once, and sees the waiting screen confirmed with a `202` inside 30 seconds.
> The eleventh send of the day is refused before any photo is written. With `AI_ENABLED` off, the
> send is refused and no try is counted.

### F-3.1 — Re-encode and store the photo

- **Status:** `[ ]`
- **Depends on:** F-2.3
- **Spec:** `docs/500-engineering/03-api-spec.md` §4b and §9
- **Files:** `apps/api/src/modules/photos/{domain,application,infrastructure}/` with a test beside
  each file
- **Acceptance:**
  - [ ] `sharp` decodes and re-encodes to JPEG. EXIF is gone, rotation is fixed, and bytes that are
        not an image give `wrong-format`
  - [ ] `PhotoRepository.put()` is the one write path for an image (NFR-42). The key is
        `photos/<userId>/<potId>/<createdAt>.jpg`
- **Verify:** `pnpm --filter @zamphora/api test`

### F-3.2 — The request id

- **Status:** `[ ]`
- **Depends on:** F-3.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §4a
- **Files:** `apps/api/src/modules/assessments/infrastructure/{idempotency.repository.ts,idempotency.repository.test.ts}`
- **Acceptance:**
  - [ ] A conditional `PutItem` on `IDEM#<requestId>`. A resend gets the answer the stored row holds
  - [ ] The cases of §4a for a resend after a failure (gate 76)
- **Verify:** `pnpm --filter @zamphora/api test`

### F-3.3 — The daily limit

- **Status:** `[ ]`
- **Depends on:** F-3.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §5, and `docs/ADR/0008-count-the-daily-limit-with-an-atomic-conditional-write.md`
- **Files:** `apps/api/src/modules/quota/{application,infrastructure}/` with a test beside each file
- **Acceptance:**
  - [ ] `QuotaRepository.increment()` is one `UpdateItem` with a condition, per UTC day (NFR-12)
  - [ ] The limit comes from the `CONFIG` reader (T-025). The count is never cached
- **Verify:** `pnpm --filter @zamphora/api test`

### F-3.4 — `POST /api/assessments`

- **Status:** `[ ]`
- **Depends on:** F-3.2, F-3.3, T-016, T-022, T-025
- **Spec:** `docs/500-engineering/03-api-spec.md` §4 and §4f
- **Files:** `apps/api/src/modules/assessments/{domain,application,infrastructure,presentation}/` with
  a test beside each file
- **Acceptance:**
  - [ ] Steps 1 to 11 run in the order of the §4 table, and each failure is the code the table names
  - [ ] Step 6 reads the kill-switch through T-025. Step 6b reads the breaker row. Both come before
        step 7, so no try is counted
  - [ ] Step 10 starts the workflow through a port, so the local environment can use Step Functions
        Local. A failed start marks the row `failed` and gives the try back (§4f)
  - [ ] The answer is `202 AssessmentAccepted`
- **Verify:** `pnpm --filter @zamphora/api test`

### F-3.5 — SC-1, the send screen

- **Status:** `[ ]`
- **Depends on:** F-3.4
- **Spec:** `docs/500-engineering/02-web-spec.md` §4.1, §4.2 and §4.3, and
  `docs/300-design/001-photo-assessment/02-SPEC.md` §3.4, §3.5, §3.19, SC-1 and §5
- **Files:** `apps/web/src/app/[locale]/page.tsx` · `apps/web/src/features/assess/` with a test beside
  each file · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] Exactly two ways to add a photo: the camera and the gallery
  - [ ] The browser shrinks the photo to at most 1,000 px on the longer side before sending
  - [ ] One timer, `CLIENT_DEADLINE_MS` at 30,000, covers the resize, the upload and the `202`
  - [ ] A second tap on send does not send twice. A new `requestId` is made only as §4.2 says
  - [ ] `LimitNote` and the `feature-off` state are built
- **Verify:** `pnpm --filter @zamphora/web test`

### F-3.6 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-3.5
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §2, §9 and §13
- **Files:** the test files of F-3.1 to F-3.5
- **Acceptance:**
  - [ ] Every `test` case in TC-01-x, TC-08-x and TC-13-x passes, including the race in TC-08-2
  - [ ] The security cases of §18 that name US-01, US-08 or US-13 pass
  - [ ] The "Epic done when" sentence is true
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-4 — The background run (the server half of US-02)

> The riskiest epic. It decides how many paid calls one photo can make and when a try is given back.
>
> **Epic done when:** in the local environment, a sent photo moves from `queued` to `running` to
> `done` through Step Functions Local and the stub, and the waiting browser gets one `state` event.
> With the stub timing out three times, the run makes exactly three calls, ends `failed`, and the
> try is not given back.

### F-4.1 — The `assess` handler

- **Status:** `[ ]`
- **Depends on:** F-3.6, T-017
- **Spec:** `docs/500-engineering/03-api-spec.md` §4c and §4d
- **Files:** `apps/api/src/assess.ts` · `apps/api/src/assess.test.ts` · `apps/api/scripts/bundle.mjs`
- **Acceptance:**
  - [ ] Step 1 reads the switch and the breaker through T-025, and returns a refusal value
  - [ ] **One** call to `LlmProvider.assess()` on one line, with an 18,000 ms abort
  - [ ] Only `provider-timeout`, `provider-throttled` and `provider-unavailable` are thrown, with
        those names, after the breaker row is updated. Every other outcome is returned
  - [ ] Nothing from §4c's "may never reach it" list reaches the model
- **Verify:** `pnpm --filter @zamphora/api test`

### F-4.2 — The `mark-failed` handler

- **Status:** `[ ]`
- **Depends on:** F-4.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §1 (the `mark-failed` row)
- **Files:** `apps/api/src/mark-failed.ts` · `apps/api/src/mark-failed.test.ts`
- **Acceptance:**
  - [ ] A run that ended `FAILED`, `TIMED_OUT` or `ABORTED` leaves its row `failed`, never `running`
- **Verify:** `pnpm --filter @zamphora/api test`

### F-4.3 — The workflow stack

- **Status:** `[ ]`
- **Depends on:** F-4.2, T-030
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.4b, and
  `docs/ADR/0018-refund-only-when-the-run-made-no-model-call.md`
- **Files:** `infra/lib/workflow-stack.ts` · `infra/test/workflow-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] Standard type. No machine-level timeout. `retryOnServiceExceptions: false`
  - [ ] The five state machine assertions of §4.4b pass (NFR-05, NFR-38)
  - [ ] The `api` function's role cannot read the model key parameter
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### F-4.4 — The `watch` handler

- **Status:** `[ ]`
- **Depends on:** F-4.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §4e, and
  `docs/ADR/0015-deliver-the-result-over-one-server-sent-events-stream.md`
- **Files:** `apps/api/src/watch.ts` · `apps/api/src/watch.test.ts`
- **Acceptance:**
  - [ ] The session is checked exactly as the guard checks it
  - [ ] It reads the row every 500 ms, sends a heartbeat every 5 seconds, sends one `state` event on
        `done` or `failed`, and closes. It closes at 55 seconds in any case
- **Verify:** `pnpm --filter @zamphora/api test`

### F-4.5 — Verify the epic, and the local run

- **Status:** `[ ]`
- **Depends on:** F-4.3, F-4.4
- **Spec:** `docs/800-infra/00-environments.md` §2, `local` ("Not verified: whether Step Functions
  Local can run the current state machine")
- **Files:** `scripts/local-workflow.mjs` · `README.md` (the running-locally section)
- **Acceptance:**
  - [ ] **Write down whether Step Functions Local runs the `callsMade` variable.** If it cannot, the
        retry and refund paths are checked by `infra-assert` and in `dev` only, as §2 says
  - [ ] The NFR-04, NFR-05 and NFR-38 cases pass in `test`
  - [ ] The "Epic done when" sentence is true
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-5 — The result, band `likely`, and the AI notice (US-02, US-06)

> **Epic done when:** after a send, the waiting screen shows its steps, and the result arrives as
> SC-3 with a verdict, a band, a next action, a follow-up date and the AI notice. Reloading the
> result page shows the same result.

### F-5.1 — Read one assessment

- **Status:** `[ ]`
- **Depends on:** F-4.5
- **Spec:** `docs/500-engineering/03-api-spec.md` §2 (the `GET /api/assessments/:assessmentId` row)
- **Files:** `apps/api/src/modules/assessments/presentation/` (the read route and its test)
- **Acceptance:**
  - [ ] Answered with `Cache-Control: no-store`
  - [ ] Another account's id answers like an id that does not exist
- **Verify:** `pnpm --filter @zamphora/api test`

### F-5.2 — SC-2, the waiting screen

- **Status:** `[ ]`
- **Depends on:** F-5.1
- **Spec:** `docs/500-engineering/02-web-spec.md` §4.2 and §4.3, and
  `docs/300-design/001-photo-assessment/02-SPEC.md` §3.8 and SC-2
- **Files:** `apps/web/src/features/assess/` (the waiting state and its tests)
- **Acceptance:**
  - [ ] Every state in the SC-2 table is built
  - [ ] One `EventSource`. `RESULT_DEADLINE_MS` at 60,000 is the give-up timer
- **Verify:** `pnpm --filter @zamphora/web test`

### F-5.3 — SC-3 and the notice

- **Status:** `[ ]`
- **Depends on:** F-5.2
- **Spec:** `docs/500-engineering/02-web-spec.md` §5.1, and
  `docs/300-design/001-photo-assessment/02-SPEC.md` §3.9, §3.10, §3.11, §3.15 and SC-3
- **Files:** `apps/web/src/app/[locale]/result/page.tsx` · `apps/web/src/features/result/` with a test
  beside each component · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] One `ResultLayout` renders `NoticeLines`, and every result screen uses it (NFR-37)
  - [ ] The id is read from the query string and decoded with `URLSearchParams`
  - [ ] The `loading` state is a skeleton with no fade-in
- **Verify:** `pnpm --filter @zamphora/web test`

### F-5.4 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-5.3
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §3 and §7
- **Files:** the test files of F-5.1 to F-5.3
- **Acceptance:**
  - [ ] Every `test` case in TC-02-x and TC-06-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-6 — `unsure` and `cannot-tell` (US-04, US-05)

> **Epic done when:** an `unsure` result shows SC-4 with its band said plainly, and a `cannot-tell`
> result shows SC-5 with a reason, retake advice and no verdict.

### F-6.1 — SC-4, band `unsure`

- **Status:** `[ ]`
- **Depends on:** F-5.4
- **Spec:** `docs/300-design/001-photo-assessment/02-SPEC.md` §3.12 and SC-4
- **Files:** `apps/web/src/features/result/` (SC-4 and its tests) · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] Every state of SC-4 is built. SC-6 is opened from here in F-7
- **Verify:** `pnpm --filter @zamphora/web test`

### F-6.2 — SC-5, band `cannot-tell`

- **Status:** `[ ]`
- **Depends on:** F-6.1
- **Spec:** `docs/300-design/001-photo-assessment/02-SPEC.md` §3.13, §3.14 and SC-5
- **Files:** `apps/web/src/features/result/` (SC-5 and its tests) · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] Every state of SC-5 is built. No verdict is shown
- **Verify:** `pnpm --filter @zamphora/web test`

### F-6.3 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-6.2
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §5 and §6
- **Files:** the test files of F-6.1 and F-6.2
- **Acceptance:**
  - [ ] Every `test` case in TC-04-x and TC-05-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-7 — Turn the next action into a care task (US-03)

> **Epic done when:** from a result, a person turns the next action into a dated care task for that
> pot, and can remove it. From an `unsure` result, the task is made only after the confirm sheet.

### F-7.1 — The care task routes

- **Status:** `[ ]`
- **Depends on:** F-5.4
- **Spec:** `docs/500-engineering/03-api-spec.md` §10
- **Files:** `apps/api/src/modules/care-tasks/{domain,application,infrastructure,presentation}/` with
  a test beside each file
- **Acceptance:**
  - [ ] `POST /api/care-tasks` refuses an `unsure` assessment unless `confirmedUnsure` is `true`
        (NFR-31)
  - [ ] `DELETE /api/care-tasks/:careTaskId` answers `204`. The id is URL-decoded
- **Verify:** `pnpm --filter @zamphora/api test`

### F-7.2 — SC-6, the confirm sheet

- **Status:** `[ ]`
- **Depends on:** F-7.1, F-6.3
- **Spec:** `docs/300-design/001-photo-assessment/02-SPEC.md` §3.17 and SC-6
- **Files:** `apps/web/src/features/care-tasks/` with a test beside each component ·
  `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] The sheet is the one place `--shadow-sheet` is used. Under reduced motion it appears in
        place
- **Verify:** `pnpm --filter @zamphora/web test`

### F-7.3 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-7.2
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §4
- **Files:** the test files of F-7.1 and F-7.2
- **Acceptance:**
  - [ ] Every `test` case in TC-03-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-8 — Failure messages that say whether trying again helps (US-09)

> **Epic done when:** every failure in `02-SPEC.md` §6 shows its message, each message ends with one
> of the two sentences, and "try again" sends a new request only where §4.2 of the web spec allows
> it.

### F-8.1 — Every failure state on screen

- **Status:** `[ ]`
- **Depends on:** F-5.4
- **Spec:** `docs/500-engineering/02-web-spec.md` §8, and `docs/300-design/001-photo-assessment/02-SPEC.md`
  §3.16 and §6
- **Files:** `apps/web/src/components/failure-note.tsx` and its test ·
  `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] One message for every failure code in §6, in both languages
  - [ ] Each message ends with exactly one of the two sentences, chosen by `retryHint` (US-09 AC-1)
- **Verify:** `pnpm --filter @zamphora/web test`

### F-8.2 — Try again

- **Status:** `[ ]`
- **Depends on:** F-8.1
- **Spec:** `docs/500-engineering/02-web-spec.md` §4.2
- **Files:** `apps/web/src/features/assess/` (the try-again path and its tests)
- **Acceptance:**
  - [ ] After the API answered with a failure, try again uses a new `requestId`. With no answer, it
        sends the same one again (gate 76). Finding 41 does not come back
- **Verify:** `pnpm --filter @zamphora/web test`

### F-8.3 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-8.2
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §10
- **Files:** the test files of F-8.1 and F-8.2
- **Acceptance:**
  - [ ] Every `test` case in TC-09-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-9 — How long photos are kept, and deleting one (US-10)

> **Epic done when:** a person opens a photo from a result, sees how long it is kept, and deletes it.
> The result still shows its text and says the photo was removed.

### F-9.1 — The signed photo address

- **Status:** `[ ]`
- **Depends on:** F-5.4
- **Spec:** `docs/500-engineering/03-api-spec.md` §9, and `docs/ADR/0007-keep-photos-in-one-private-bucket-with-a-lifecycle-rule.md`
- **Files:** `apps/api/src/modules/photos/presentation/` (the `photo-url` route and its test)
- **Acceptance:**
  - [ ] The address lives `PHOTO_URL_TTL_MS`, 300,000 ms (NFR-43), and is never served through a
        cache (NFR-42)
- **Verify:** `pnpm --filter @zamphora/api test`

### F-9.2 — Delete one photo

- **Status:** `[ ]`
- **Depends on:** F-9.1
- **Spec:** `docs/500-engineering/03-api-spec.md` §2 (the `DELETE …/photo` row) and §9
- **Files:** `apps/api/src/modules/photos/` (the delete path and its tests)
- **Acceptance:**
  - [ ] The object is deleted, and the row keeps its text and records that the photo was removed
  - [ ] **No `DELETE /api/me/photos`** in run 1 (§2)
- **Verify:** `pnpm --filter @zamphora/api test`

### F-9.3 — SC-7, the photo screen

- **Status:** `[ ]`
- **Depends on:** F-9.2
- **Spec:** `docs/300-design/001-photo-assessment/02-SPEC.md` §3.18 and SC-7
- **Files:** `apps/web/src/app/[locale]/photo/page.tsx` · `apps/web/src/features/photo/` with a test
  beside each component · `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] Every state of SC-7 is built. Deleting asks first
- **Verify:** `pnpm --filter @zamphora/web test`

### F-9.4 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-9.3
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §11
- **Files:** the test files of F-9.1 to F-9.3
- **Acceptance:**
  - [ ] Every `test` case in TC-10-x passes
  - [ ] The "Epic done when" sentence is true, and the owner approved the wording
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# F-10 — The whole flow in Hungarian and in English (US-11)

> **Epic done when:** the whole flow, from sign-in to a care task, works in each language, with no
> English in the Hungarian flow and no Hungarian in the English one, except a pot name.

### F-10.1 — Language across the flow

- **Status:** `[ ]`
- **Depends on:** F-6.3, F-7.3, F-8.3, F-9.4
- **Spec:** `docs/500-engineering/02-web-spec.md` §7, and `docs/300-design/001-photo-assessment/02-SPEC.md`
  §9
- **Files:** `apps/web/src/features/result/written-in-line.tsx` and its test ·
  `apps/web/src/messages/{hu.json,en.json}`
- **Acceptance:**
  - [ ] `WrittenInLine` renders only when the result was written in the other language
  - [ ] Every block of text carries its own `lang` attribute (criterion 35)
  - [ ] Every label and button stays readable at 30 characters, checked with the Hungarian string
- **Verify:** `pnpm --filter @zamphora/web test`

### F-10.2 — Verify the epic

- **Status:** `[ ]`
- **Depends on:** F-10.1
- **Spec:** `docs/600-qa/001-photo-assessment/01-test-cases.md` §12, §16 and §17
- **Files:** the test files of F-10.1
- **Acceptance:**
  - [ ] Every `test` case in TC-11-x passes
  - [ ] Every "must not" check (§16) and accessibility check (§17) whose job is `test` passes
  - [ ] The "Epic done when" sentence is true
- **Verify:** `pnpm format:check && pnpm lint && pnpm type-check && pnpm test`

---

# Phase 6 — The whole system in `dev`

> Checkpoint after **every** task.

### T-034 — API stack

- **Status:** `[ ]`
- **Depends on:** F-4.5
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.4
- **Files:** `infra/lib/api-stack.ts` · `infra/test/api-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] `nodejs26.x` (ADR-0020), pointed at the compiled entry of `apps/api`, never the `.ts` source
  - [ ] `sharp` is external and is copied in by an `afterBundling` hook, with `node_modules/@img`.
        `bundling.nodeModules` is not used
  - [ ] Every other setting §4.4 lists, including the alias that rollback level 2 uses
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-035 — Web stack

- **Status:** `[ ]`
- **Depends on:** T-009
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.5
- **Files:** `infra/lib/web-stack.ts` · `infra/test/web-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] Every setting §4.5 lists
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-036 — Edge stack

- **Status:** `[ ]`
- **Depends on:** T-034, T-035
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.6 and §5, and `docs/500-engineering/02-web-spec.md` §2
  ("The redirect from `/`")
- **Files:** `infra/lib/edge-stack.ts` · `infra/lib/edge/locale-redirect.js` ·
  `infra/test/edge-stack.test.ts` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] `/api/*` reaches the gateway with caching off. The one stream path reaches the `watch`
        Function URL. Everything else reaches the web bucket
  - [ ] The security headers of §5
  - [ ] The CloudFront function sends `/` to `/hu` when Hungarian is preferred, and to `/en` in every
        other case
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-037 — GitHub sign-in roles — by hand, by the owner

- **Status:** `[ ]`
- **Depends on:** T-033
- **Spec:** `docs/800-infra/04-ci-cd.md` §4, and `docs/800-infra/00-environments.md` §10, steps 2 and
  11
- **Files:** none. The owner does this in the AWS console
- **Acceptance:**
  - [ ] The three OpenID Connect roles exist for `poszetkristof/zamphora`
  - [ ] The owner read the `zamphora-github-dev` policy: no `Zamphora-Prod-*` stack, and no write to
        the `CONFIG` partition (step 11)
- **Verify:** the owner reads each role's trust policy and sees the claim pinned as §4 says

### T-038 — Playwright and the `e2e` and `perf-flow` cases

- **Status:** `[ ]`
- **Depends on:** F-10.2
- **Spec:** `docs/600-qa/001-photo-assessment/00-test-plan.md` §4.1, and
  `docs/600-qa/001-photo-assessment/01-test-cases.md` (every case whose job is `e2e` or `perf-flow`)
- **Files:** `e2e/{package.json,playwright.config.ts}` · `e2e/tests/` with one file per story ·
  `pnpm-workspace.yaml`
- **Acceptance:**
  - [ ] The seven sends on account A, in the order §4.1 lists, and at most one on account B
  - [ ] `perf-flow` has three journeys, one for each stub setting
  - [ ] Playwright does not retry a test in `dev`
  - [ ] No case writes a `CONFIG` row, and no case assumes an empty table
- **Verify:** `pnpm --filter e2e exec playwright test --list` lists every `e2e` and `perf-flow` case

### T-039 — `dev.yml` and the `dev-ok` gate

- **Status:** `[ ]`
- **Depends on:** T-036, T-037, T-038
- **Spec:** `docs/800-infra/04-ci-cd.md` §7 and §9, and `docs/500-engineering/00-conventions.md` §11
  (the NFR-50 row)
- **Files:** `.github/workflows/dev.yml` · `apps/web/.size-limit.json` · `apps/web/package.json`
- **Acceptance:**
  - [ ] `deploy-dev`, `bundle-budget`, `e2e`, `perf-flow` and `dev-ok`. Runs wait in a queue, and
        never run two at a time
  - [ ] `deploy-dev` deploys the seven `dev` stacks, and never the Ops or CloudFront alarm stacks
  - [ ] **`dev-ok` becomes a required check in the same change, never before** (QA entry rule 2)
  - [ ] The `size-limit` entry for SC-1 is the measured size, not the 170 KB guess (NFR-50)
- **Verify:** a pull request runs `dev.yml`, and `dev-ok` is green. Then the owner opens `dev` on a
  real phone and walks the flow once

---

# Phase 7 — Production

> Checkpoint after **every** task.

### T-040 — Ops stack and the CloudFront alarms stack

- **Status:** `[ ]`
- **Depends on:** T-036
- **Spec:** `docs/800-infra/01-iac-plan.md` §4.7, and `docs/800-infra/03-observability.md` §5 and §6
- **Files:** `infra/lib/{ops-stack.ts,cloudfront-alarms-stack.ts}` ·
  `infra/test/{ops-stack.test.ts,cloudfront-alarms-stack.test.ts}` · `infra/bin/zamphora.ts`
- **Acceptance:**
  - [ ] The twelve alarms of §5. The two CloudFront alarms are in `us-east-1`
  - [ ] The SNS topic has no subscriber in code. The owner adds the address by hand (gate 58)
- **Verify:** `pnpm --filter infra test`
- **Cost:** _filled in at the task_ · **Learn:** _filled in at the task_ · **Interview answer:**
  _filled in at the task_

### T-041 — `deploy-prod.yml` and `rollback.yml`

- **Status:** `[ ]`
- **Depends on:** T-039, T-040
- **Spec:** `docs/800-infra/04-ci-cd.md` §8 (the first two workflows), and
  `docs/800-infra/01-iac-plan.md` §9
- **Files:** `.github/workflows/{deploy-prod.yml,rollback.yml}`
- **Acceptance:**
  - [ ] Both start only when a person presses the button
  - [ ] `rollback.yml` takes a git SHA, as §8 says
- **Verify:** `pnpm --filter @zamphora/api test` (the workflow file test) and a read of both files
  against §8

### T-042 — `retention-audit.yml`

- **Status:** `[ ]`
- **Depends on:** T-031, T-037
- **Spec:** `docs/800-infra/04-ci-cd.md` §8 (`retention-audit.yml`)
- **Files:** `.github/workflows/retention-audit.yml` · `scripts/retention-audit.mjs`
- **Acceptance:**
  - [ ] Monthly. Read only. It fails on any object older than 182 days (NFR-41)
- **Verify:** `pnpm --filter @zamphora/api test` (the workflow file test)

### T-043 — Golden set and `ai-eval.yml`

- **Status:** `[ ]`
- **Depends on:** T-017
- **Spec:** `docs/600-qa/001-photo-assessment/02-ai-evals.md`, and `docs/800-infra/04-ci-cd.md` §8
  (`ai-eval.yml`)
- **Files:** `.github/workflows/ai-eval.yml` · `scripts/ai-eval.mjs` · the golden set's label file,
  where `02-ai-evals.md` puts it
- **Acceptance:**
  - [ ] It runs only on a button press. It prints the total cost and refuses a set larger than 50
        photos (NFR-11)
  - [ ] The first run compares the two Haiku models only (gate 85)
  - [ ] **The photos are the owner's job.** Licensed photos for groups A and B, the owner's own for C
        to E, and no photo of a real home in the public repository (gates 77, 78)
- **Verify:** the script runs against the stub with a set of two photos, and prints a total

### T-044 — Release checks and the first production deploy — by hand, by the owner

- **Status:** `[!]`
- **Depends on:** T-040, T-041, T-042, T-043
- **Spec:** `docs/600-qa/001-photo-assessment/00-test-plan.md` §7.2, `docs/800-infra/00-environments.md`
  §10, and `docs/800-infra/04-ci-cd.md` §10
- **Files:** none. The owner does this
- **Acceptance:**
  - [ ] Every release check of §7.2 is done by hand and written down
  - [ ] Every step of §10 for `prod` is done, including the three `CONFIG` rows, `MODEL_ID` as the
        dated Haiku 4.5 id, and the alarm email confirmed
  - [ ] The kill-switch was flipped once on purpose and the time written down (step 9)
  - [ ] Rollback level 3 was run once on purpose (step 10)
- **Verify:** after the first assessment in `prod`, alarm 1 stays quiet

> **Blocked:** gates 69 and 71 are hard stops before the first deploy. Gate 74 decides whether the
> golden set must pass first. All three are the owner's.

---

## Gaps found while writing this file

Each gap is a fact a task needs that no spec gives. None is guessed in a task: each task names what
it assumes, and the owner can change it at that task's checkpoint.

1. **No spec says which workspace holds the workflow-file test of NFR-52.** The `test` job runs over
   `apps/web`, `apps/api` and `packages/contracts`, and `packages/contracts` may import only `zod`.
   T-010 puts it in `apps/api/test/`.
2. **No spec names an i18n library**, and adding one is the owner's decision
   (`00-conventions.md` §12). T-027 imports the two JSON files directly, which a static export
   allows.
3. **Closed.** The owner accepted `supertest` at T-006, and React Testing Library with
   `@testing-library/dom` and `@testing-library/user-event` at T-008. `jsdom` is accepted by
   ADR-0013.
4. **Sign-in cannot be tried without a deploy**, because the local environment uses the `dev`
   Cognito pool (`00-environments.md` §2). So gates 69 and 71 stop F-1, not only the release.
5. **`00-environments.md` §10 step 1 deploys "the `dev` stacks" before CI exists.** Four of the seven
   need code that F-4 builds, so T-033 deploys only the Data, Photos and Auth stacks.
6. **The factory has no step that writes this file.** `/ai-factory:start` promises that
   `/ai-factory:factory-run` ends with `TASKS.md`, but the command has no such step and no template.
   This file was written by the orchestrator, from the specs, in the shape of the
   `spec-driven-tasks` skill. It is change 32 in `factory/runs/001-photo-assessment/run-record.md`.

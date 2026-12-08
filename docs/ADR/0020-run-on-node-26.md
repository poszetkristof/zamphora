# ADR-0020 — Run on Node 26

- **Status:** Accepted 2026-12-01 by the owner
- **Date:** 2026-12-01
- **Supersedes:** the Node version in [ADR-0012](0012-run-the-workspace-on-pnpm-and-turborepo.md),
  its "second cost". Everything else in ADR-0012 still stands.

## Context

ADR-0012 put the Lambda runtime, the CI image and the `engines` field on **Node 24**. The reason was
support length: on 2026-08-27, `nodejs24.x` was the Lambda runtime with the latest deprecation
date.

**That fact changed.** The AWS Lambda runtimes page, checked on 2026-12-01, lists a newer managed
runtime:

| Runtime identifier | Operating system | Deprecates |
| --- | --- | --- |
| **`nodejs26.x`** | Amazon Linux 2023 | **2029-04-30** |
| `nodejs24.x` | Amazon Linux 2023 | 2028-04-30 |
| `nodejs22.x` | Amazon Linux 2023 | 2027-05-30 |

Node 26 is a long-term support (LTS) release, so it gets security fixes until that date. The same
rule that chose 24 over 22 now chooses 26 over 24.

**The rest of the stack accepts it.** Checked on 2026-12-01 from the npm registry: pnpm `11.29.0`
needs Node `>=22.13`, Vitest `4.1.12` accepts `^20 || ^22 || >=24`, Vite `8.3.8` needs `>=22.12.0`,
Next.js `16.4.6` needs `>=20.9.0`, and Nest.js `11.2.11` needs `>= 20`. `aws-cdk-lib` `2.278.0` defines
`Runtime.NODEJS_26_X`.

**No code exists yet**, so the change is a number in six files today, and it costs more every week
from here.

## Decision

**Node 26 everywhere: the Lambda runtime (`nodejs26.x`), the CI image (`node-version: 26`), the
`engines` field, `.nvmrc`, and the developer's own machine.** One number in every place.

## Consequences

**What this buys.** One more year of a supported runtime: the decision comes back in early 2029, not
early 2028. The developer's machine, CI and Lambda run the same major version, so a test that passes
locally ran on the Node that production runs.

**What it costs.**

- **A younger runtime.** `nodejs26.x` has had less time in production use than `nodejs24.x`, so a
  bug in Node itself or in a native module is more likely to be found by this project first.
- **Native modules must ship a Node 26 binary.** `sharp` is the one native module here (ADR-0012).
  It uses Node-API, which keeps one binary working across Node versions, but the first `api` build
  for Lambda must prove it, not assume it.
- **Advice written for Node 24 may not match.** Most examples, tutorials and CDK snippets still say
  `NODEJS_24_X`. Copy the shape, never the number.

## Alternatives considered

**Stay on Node 24.** It lost on the rule that chose it: support ends a year earlier, and every
document was already written to repeat this decision when the runtime approaches its end.

**Node 25 on the developer's machine, 24 in Lambda.** Rejected. Node 25 is not an LTS release, its
support has ended, and Lambda has no `nodejs25.x` runtime. A test that passed on 25 would prove
nothing about the code that runs in production.

## Agent-Readable Summary

> Node is **26** everywhere: `nodejs26.x` in CDK (`Runtime.NODEJS_26_X`), `node-version: 26` in every
> workflow, and `>=26 <27` in `engines`. Do not use `NODEJS_24_X` or `node-version: 24`, even where
> an example or an older document shows it. Do not use an odd-numbered Node version anywhere — it is
> never LTS and Lambda never offers it.

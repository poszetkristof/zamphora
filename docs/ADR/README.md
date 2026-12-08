# Architecture Decision Records

Short records of the decisions that were not obvious, written at the time they were made.

An ADR captures the context, the decision, what it costs, and **what to do about it**. Two sections
carry the weight:

- **Consequences** — a decision with no downsides listed is a decision that was not thought about.
- **Agent-Readable Summary** — a plain instruction with an explicit _do not_ clause. Without it, a
  coding agent can read the whole record, agree with it, and still write code that reverses it,
  because "what to actually do" was never spelled out.

This table is a lookup table, one row per record.

| #   | Decision | Status |
| --- | -------- | ------ |
| [0001](0001-keep-one-product-repository.md) | Keep one product repository | Accepted. Package manager half superseded by 0012 |
| [0002](0002-run-the-api-on-lambda-and-store-data-in-dynamodb.md) | Run the API as a function, and put the data in DynamoDB | Accepted. Compute half superseded in part by 0014 |
| [0003](0003-sign-in-with-openid-connect-and-keep-tokens-on-the-server.md) | Sign in with OpenID Connect through Cognito, and keep every token on the server | Accepted |
| [0004](0004-refuse-every-route-by-default-and-key-data-by-owner.md) | Refuse every route by default, and put the owner in the partition key | Accepted |
| [0005](0005-one-model-call-behind-a-port-with-structured-output.md) | Make one model call, behind one port, with structured output | Accepted. "No retry" superseded in part by 0014 |
| [0006](0006-choose-the-model-by-measuring-it.md) | Choose the model by measuring it, and run on Haiku 4.5 until the measurement exists | Accepted. Model list, date rule and retirement table superseded by 0017 |
| [0007](0007-keep-photos-in-one-private-bucket-with-a-lifecycle-rule.md) | Keep photos in one private bucket, and let a lifecycle rule delete them | Accepted. Decision 1 superseded in part by 0014 |
| [0008](0008-count-the-daily-limit-with-an-atomic-conditional-write.md) | Count the daily limit with one atomic conditional write in the API | Accepted. Amended in part by 0016 and 0018 |
| [0009](0009-hold-the-kill-switch-in-the-table-and-cache-it-for-30-seconds.md) | Hold the kill-switch in the table, and cache it for 30 seconds | Accepted. Amended in part by 0016. The fallback for an `AI_ENABLED` row that cannot be used superseded by 0019 |
| [0010](0010-serve-the-web-and-the-api-from-one-origin.md) | Serve the web app and the API from one origin | Accepted. Amended in part by 0015 |
| [0011](0011-build-the-components-on-base-ui.md) | Build the components on Base UI, delivered by shadcn/ui | Accepted 2026-08-26 |
| [0012](0012-run-the-workspace-on-pnpm-and-turborepo.md) | Run the workspace on pnpm and Turborepo | Accepted 2026-08-26. Supersedes part of 0001. Node version superseded by 0020, pnpm major by 0021 |
| [0013](0013-run-every-test-on-vitest.md) | Run every test on Vitest, in all three packages | Accepted 2026-08-26. Vitest major superseded by 0021 |
| [0014](0014-run-the-assessment-as-a-step-functions-workflow.md) | Run the assessment as a Step Functions workflow | Accepted 2026-09-17. Supersedes part of 0002, 0005 and 0007. Retry and refund arrows superseded in part by 0018 |
| [0015](0015-deliver-the-result-over-one-server-sent-events-stream.md) | Deliver the result over one server-sent-events stream | Accepted 2026-09-17 |
| [0016](0016-refund-an-attempt-when-no-call-was-made.md) | Refund an attempt when no model call was made | Accepted 2026-09-17. Table of paths superseded in part by 0018 |
| [0017](0017-allow-three-model-ids-each-a-fixed-version.md) | Allow exactly three model ids, each one a fixed version | Accepted 2026-10-29 by the owner (gate 83). Supersedes part of 0006 |
| [0018](0018-refund-only-when-the-run-made-no-model-call.md) | Refund an attempt only when the whole run made no model call | Accepted 2026-10-29 by the owner (gate 84). Supersedes part of 0014 and 0016 |
| [0019](0019-treat-a-kill-switch-row-that-cannot-be-used-as-off.md) | Treat a kill-switch row that cannot be used as off | Accepted 2026-10-29 by the owner (gate 86). Supersedes part of 0009 |
| [0020](0020-run-on-node-26.md) | Run on Node 26 | Accepted 2026-12-01 by the owner. Supersedes the Node version in 0012 |
| [0021](0021-take-the-newest-version-of-every-tool.md) | Take the newest version of every tool | Accepted 2026-12-03 by the owner. Supersedes the pnpm major in 0012 and the Vitest major in 0013 |

**0001 to 0011** were written by the 400-architecture role on 2026-08-25, from the chosen direction
in `docs/400-architecture/00-options.md`. **0012** was written on 2026-08-26 after the owner chose
pnpm and Turborepo. **0014 to 0016** were written on 2026-09-17 after the owner chose Option E, the
background assessment, in `docs/400-architecture/00-options.md` §11. **0017 to 0019** were written
on 2026-10-29. 0017 records the owner's list of allowed model ids (gate 83). 0018 closes seam
ledger finding 58. 0019 records the owner's answer to gate 86: the kill-switch fails closed. All
three supersede rather than correct, because other roles' files were built on the earlier records.

**When to supersede and when to correct.** Supersede when the decision changed and something was
built on the old one. 0012 supersedes the package-manager half of 0001, because every other record
and both diagrams assume 0001's one repository. Correct in place when the record is simply wrong and
nothing was built on it. 0002 is the example: it named on-demand DynamoDB capacity, which sits
outside the free allowance, and it now says provisioned.

## Writing a new one

Number it sequentially, use these headings, keep it to one page.

```markdown
# ADR-00NN — Title in the imperative

- **Status:** Proposed | Accepted | Superseded by ADR-00MM
- **Date:** YYYY-MM-DD

## Context

What is true that makes this a decision. Include the evidence.

## Decision

What was chosen. Show the shape of it.

## Consequences

What this buys, and what it costs. Both.

## Alternatives considered

What else was on the table and why it lost.

## Agent-Readable Summary

One or two sentences an agent can act on, containing an explicit "do not".

> All model calls go through `LlmProvider`. Do not import the Anthropic SDK anywhere outside
> `packages/llm/src/adapters/`.
```

Two rules:

1. **Records are never edited to reflect a change of mind.** Write a new one and mark the old one
   **Superseded**, so the history of the reasoning stays readable.
2. **The Agent-Readable Summary is not optional.** A record without one is not finished.

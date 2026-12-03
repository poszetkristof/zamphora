# ADR-0021 — Take the newest version of every tool

- **Status:** Accepted 2026-12-03 by the owner
- **Date:** 2026-12-03
- **Supersedes:** in [ADR-0012](0012-run-the-workspace-on-pnpm-and-turborepo.md), the pnpm major
  ("pnpm 11 workspace" is now pnpm 12). In [ADR-0013](0013-run-every-test-on-vitest.md), the Vitest
  major ("Vitest 4" is now Vitest 5). Everything else in both records still stands.

## Context

Until today the rule in `docs/context/stack.md` §1 was: the newest version **inside the current
major**, and a new major only when the owner decides it each time. That rule kept the project one
major behind on three tools.

**Two facts changed the decision.**

- **The project exists to learn current tools.** A course project that starts on the previous
  major teaches the previous major.
- **Security fixes go to the newest patch of a supported line.** The Next.js support policy
  (nextjs.org/support-policy) lists 16.x as Active LTS (long-term support). Every 16.x security fix
  in the GitHub advisory list landed only on the newest 16.x patch. An older pin does not get it.

**What the npm registry showed on 2026-12-03:**

| Tool | Pinned | Newest stable | New major |
| --- | --- | --- | --- |
| pnpm | 11.29.0 | 12.25.1 (2026-11-29) | yes — the Rust rewrite, stable since 2026-08-26 |
| Nest.js | 11.2.11 | 12.6.3 (12.6.2 is the newest older than 7 days) | yes |
| Vitest | 4.1.12 | 5.1.2 (2026-11-25) | yes |
| TypeScript | 6.0.3 | 7.0.2 | yes — but see below |

pnpm 12 keeps pnpm 11's commands, settings and lockfile format (pnpm.io/blog/whats-different-in-pnpm-12).
Nest 12 and Vitest 5 both accept Node 26, and Vitest 5 accepts Vite 8.

**TypeScript 7 cannot be used yet.** `typescript-eslint` 8.74.0, the newest, declares
`typescript: ">=4.8.4 <6.1.0"`. TypeScript 7 ships no programmatic API until 7.1. Nest 12's code
generators need TypeScript 6 too.

**No code exists yet**, so a new major costs a few lines in the catalog today.

## Decision

1. **Take the newest stable release of every package and tool, new majors included.** "Stable"
   means the npm `latest` tag. Two limits stay:
   - **It must be at least 7 days old.** `minimumReleaseAge` in `pnpm-workspace.yaml` enforces it.
   - **Its peer ranges must fit the rest of the stack.** When one does not, the package stays on
     the newest version that fits. The conflict is named in a comment beside the pin.
2. **Node is the exception.** It stays on the newest even-numbered LTS line that Lambda offers
   (ADR-0020).
3. **An exact version is written in one place only:** the `catalog:` in `pnpm-workspace.yaml`. pnpm
   itself is pinned in `packageManager` in `package.json`, and Node in `.nvmrc`. Docs, skills and
   ADR summaries name the **major** only ("Nest.js 12"). A major changes how code is written; a
   patch does not.

Today this means **pnpm 12, Nest.js 12, Vitest 5**, and **TypeScript 6**. How pnpm itself is
installed on the developer's machine is a trap, listed in `docs/context/stack.md`.

## Consequences

**What this buys.**

- The project learns and uses the tools as they are now, not as they were a year ago.
- Security fixes arrive as patch updates inside the line we already use.
- An upgrade is a change to one file, because no doc repeats the exact number.

**What it costs.**

- **A new major has fewer users, so this project may find its bugs first.** Nest 12 packages are
  ESM only (the newer JavaScript module format), and nobody has yet shown Nest 12 running on Lambda
  with our esbuild bundle. The first `api` build for Lambda must prove it.
- **Most examples on the web are for the older major.** Copy the shape of an example, then check it
  against the current docs.
- **More upgrade work, more often.** Each new major needs its migration guide read before it lands.
- **"Newest" is up to a week behind.** The 7-day limit wins over the newest release.

## Alternatives considered

**Keep the newest version inside the current major.** It lost on the project's purpose. It also
only moves the work later: every major reaches its end of support, and the jump is then larger.

**Take the newest release with no age limit.** It lost on safety. A new release is the usual way a
stolen npm account spreads bad code, and such a release is usually found and removed within days.

## Agent-Readable Summary

> Use the newest stable (`latest`) version of every package and tool, new majors included, if it is
> at least 7 days old and its peer ranges fit. Today that is **pnpm 12, Nest.js 12, Vitest 5,
> Next.js 16, React 19, Zod 4, Vite 8, and TypeScript 6**. Write an exact version only in the
> `catalog:` in `pnpm-workspace.yaml` (pnpm in `packageManager`, Node in `.nvmrc`). Do not write an
> exact version number into a doc, a skill or an ADR summary — name the major. Do not hold a package
> on an older major without a named peer-range conflict in a comment beside the pin. Do not install
> TypeScript 7 until `typescript-eslint` accepts it in its `typescript` peer range. Do not install a
> version younger than 7 days, and do not lower `minimumReleaseAge` to get one.

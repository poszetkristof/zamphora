---
name: use-latest-versions
description: The owner wants the newest stable version of every package and tool, new majors included, unless it breaks something.
metadata:
  type: feedback
---

Use the newest stable version of every package and tool, including a new major. Do not hold a
package on an older major "to be safe". The only limits: it must not break the build or a peer
range, and it must be at least 7 days old (`minimumReleaseAge`).

**Why:** the project exists to learn and try current tools (said on 2026-12-03, "we are here to try
out latest packages, not legacy ones"). Newer lines also get the security fixes first — Next.js is
the example the owner gave.

**How to apply:** when choosing or reviewing a version, check `dist-tags.latest` on
registry.npmjs.org first. If you must stay older, name the exact conflict (for example a peer range)
in one sentence. Node is the exception: use an even-numbered LTS line, never an odd one. See
[[decisions-made]].

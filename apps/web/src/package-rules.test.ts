// @vitest-environment node
// This test reads a file and needs no browser. Under jsdom, import.meta.url is not a file path.
import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

type PackageJson = Partial<
  Record<
    "dependencies" | "devDependencies" | "peerDependencies" | "optionalDependencies",
    Record<string, string>
  >
>

// The web app runs in a stranger's browser, so it may hold no credentials and no cloud SDK.
const FORBIDDEN = [/^@aws-sdk\//, /^@anthropic-ai\/sdk$/]

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8")
) as PackageJson

const declared = Object.keys({
  ...packageJson.dependencies,
  ...packageJson.devDependencies,
  ...packageJson.peerDependencies,
  ...packageJson.optionalDependencies,
})

describe("apps/web/package.json", () => {
  it.each(FORBIDDEN)("declares no package matching %s", (pattern) => {
    expect(declared.filter((name) => pattern.test(name))).toEqual([])
  })

  it.each(["@aws-sdk/client-s3", "@aws-sdk/client-dynamodb", "@anthropic-ai/sdk"])(
    "would catch %s if it were declared",
    (name) => {
      expect(FORBIDDEN.some((pattern) => pattern.test(name))).toBe(true)
    }
  )
})

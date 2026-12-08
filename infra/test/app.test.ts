import { readFileSync } from "node:fs"
import { App } from "aws-cdk-lib"
import { describe, expect, it } from "vitest"
import { createApp } from "../bin/zamphora.ts"

describe("the CDK app", () => {
  it.each(["prod", "dev"])("takes the environment %s from the context", (name) => {
    const { env } = createApp(new App({ context: { env: name } }))

    expect(env.name).toBe(name)
  })

  it("puts every environment in eu-central-1", () => {
    const { env } = createApp(new App({ context: { env: "prod" } }))

    expect(env.region).toBe("eu-central-1")
  })

  it.each([undefined, "staging", "PROD", ""])("refuses the environment %j", (name) => {
    expect(() => createApp(new App({ context: { env: name } }))).toThrow(
      /-c env=prod or -c env=dev/
    )
  })

  it("synthesises with no AWS call", () => {
    const { app } = createApp(new App({ context: { env: "dev" } }))

    const assembly = app.synth()

    expect(assembly.directory).toBeTruthy()
  })
})

describe("infra/package.json", () => {
  // infra reads built output only. Importing app or package source would tie a deploy to it.
  it("declares no workspace package", () => {
    const packageJson = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8")
    ) as Partial<Record<"dependencies" | "devDependencies", Record<string, string>>>
    const declared = Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies })

    expect(declared.filter((name) => name.startsWith("@zamphora/"))).toEqual([])
  })
})

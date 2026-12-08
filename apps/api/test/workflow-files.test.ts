import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const GITHUB_DIR = new URL("../../../.github/", import.meta.url)
const WORKFLOW_DIR = new URL("workflows/", GITHUB_DIR)
const ACTION_DIR = new URL("actions/", GITHUB_DIR)

// CodeQL must analyse every pull request, because the code scanning rule blocks one with no result.
const NO_CHANGES_JOB = ["codeql.yml"]

const workflows = readdirSync(WORKFLOW_DIR)
  .filter((name) => name.endsWith(".yml"))
  .map((name) => ({ name, text: readFileSync(new URL(name, WORKFLOW_DIR), "utf8") }))

const actions = readdirSync(ACTION_DIR).map((name) => ({
  name: `actions/${name}/action.yml`,
  text: readFileSync(new URL(`${name}/action.yml`, ACTION_DIR), "utf8"),
}))

function topLevelBlock(text: string, key: string): string {
  const start = text.indexOf(`\n${key}:`)
  if (start === -1) return ""
  const rest = text.slice(start + key.length + 2)
  const end = rest.search(/\n\S/)
  return end === -1 ? rest : rest.slice(0, end)
}

function jobNames(text: string): string[] {
  return [...topLevelBlock(text, "jobs").matchAll(/^ {2}([\w-]+):\s*$/gm)].map(
    (match) => match[1] ?? ""
  )
}

function isPinned(ref: string): boolean {
  return ref.startsWith("./") || /^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/.test(ref)
}

function usesRefs(text: string): string[] {
  return [...text.matchAll(/^\s*-?\s*uses:\s*(\S+)/gm)].map((match) => match[1] ?? "")
}

describe("the workflow files", () => {
  it("finds the workflows", () => {
    expect(workflows.map((workflow) => workflow.name)).toEqual(
      expect.arrayContaining(["ci.yml", "codeql.yml"])
    )
  })

  // NFR-52. The filter is a job, because a workflow skipped by on: paths leaves ci-ok waiting.
  it.each(workflows.filter((workflow) => !NO_CHANGES_JOB.includes(workflow.name)))(
    "$name decides by the changed paths, in a changes job",
    ({ text }) => {
      expect(jobNames(text)).toContain("changes")
    }
  )

  it.each(workflows)("$name puts no paths filter under on:", ({ text }) => {
    expect(topLevelBlock(text, "on")).not.toMatch(/^\s+paths(-ignore)?:/m)
  })

  // Gate 57. A label like @v7 can be moved to other code. A commit SHA cannot.
  it.each([...workflows, ...actions])("$name pins every action to a commit SHA", ({ text }) => {
    expect(usesRefs(text).filter((ref) => !isPinned(ref))).toEqual([])
  })

  it.each(["actions/checkout@v7", "actions/checkout@main", "actions/checkout@3d3c42e"])(
    "refuses %s as a pin",
    (ref) => {
      expect(isPinned(ref)).toBe(false)
    }
  )

  // Gate 56. A job missing from ci-ok's needs would run, fail, and block nothing.
  it("ci-ok waits for every other job in ci.yml", () => {
    const ci = workflows.find((workflow) => workflow.name === "ci.yml")?.text ?? ""
    const ciOk = ci.slice(ci.indexOf("\n  ci-ok:"))
    const needs =
      /needs: \[(.*)\]/
        .exec(ciOk)?.[1]
        ?.split(",")
        .map((name) => name.trim()) ?? []

    expect(needs.sort()).toEqual(
      jobNames(ci)
        .filter((name) => name !== "ci-ok")
        .sort()
    )
  })
})

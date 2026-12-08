import { describe, expect, it } from "vitest"
import {
  API_FAILURE_CODES,
  ApiFailureCode,
  CLIENT_FAILURE_CODES,
  FAILURE_CODES,
  FailureCode,
  Problem,
  RETRY_HINT,
} from "./problem.js"

const NOT_FOUND = {
  type: "https://zamphora.app/problems/not-found",
  title: "Not found",
  status: 404,
  detail: "The item does not exist.",
  code: "not-found",
  retryHint: "will-not-work",
}

describe("the failure codes", () => {
  it("has the 24 codes the API may send and the 4 the browser makes, in one list", () => {
    expect(API_FAILURE_CODES).toHaveLength(24)
    expect(CLIENT_FAILURE_CODES).toEqual([
      "offline",
      "client-deadline",
      "file-unreadable",
      "upload-failed",
    ])
    expect(FAILURE_CODES).toEqual([...API_FAILURE_CODES, ...CLIENT_FAILURE_CODES])
    expect(new Set(FAILURE_CODES).size).toBe(FAILURE_CODES.length)
  })

  it.each(CLIENT_FAILURE_CODES)("never lets the API send %s", (code) => {
    expect(ApiFailureCode.safeParse(code).success).toBe(false)
    expect(FailureCode.safeParse(code).success).toBe(true)
  })

  it("has no 403 code, because another account's row answers as not found", () => {
    expect(FAILURE_CODES).not.toContain("forbidden")
  })
})

describe("RETRY_HINT", () => {
  it("gives every code exactly one hint", () => {
    expect(Object.keys(RETRY_HINT).sort()).toEqual([...FAILURE_CODES].sort())
  })

  it("says may-work only where trying again can help", () => {
    const mayWork = FAILURE_CODES.filter((code) => RETRY_HINT[code] === "may-work")

    expect(mayWork).toEqual([
      "request-in-flight",
      "workflow-not-started",
      "provider-timeout",
      "provider-throttled",
      "provider-unavailable",
      "answer-unreadable",
      "deadline-passed",
      "unknown",
      "offline",
      "client-deadline",
      "upload-failed",
    ])
  })
})

describe("Problem", () => {
  it("accepts an RFC 9457 body", () => {
    expect(Problem.safeParse(NOT_FOUND).success).toBe(true)
  })

  it("accepts extra details", () => {
    expect(Problem.safeParse({ ...NOT_FOUND, details: { field: "room" } }).success).toBe(true)
  })

  // RFC 9457: a reader must ignore members it does not know.
  it("drops a member it does not know, such as instance", () => {
    const parsed = Problem.parse({ ...NOT_FOUND, instance: "/api/pots/123" })

    expect(parsed).not.toHaveProperty("instance")
  })

  it.each(["photo-too-blurry", "offline"])(
    "reads the code %s, which the API never sends, as unknown",
    (code) => {
      expect(Problem.parse({ ...NOT_FOUND, code }).code).toBe("unknown")
    }
  )

  it("keeps the retry hint the API sent, even when the code is unknown", () => {
    const parsed = Problem.parse({ ...NOT_FOUND, code: "photo-too-blurry", retryHint: "may-work" })

    expect(parsed.code).toBe("unknown")
    expect(parsed.retryHint).toBe("may-work")
  })

  it.each([
    ["a status under 400", { ...NOT_FOUND, status: 399 }],
    ["a status over 599", { ...NOT_FOUND, status: 600 }],
    ["a status that is not a whole number", { ...NOT_FOUND, status: 404.5 }],
    ["a type that is not a URL", { ...NOT_FOUND, type: "not-found" }],
    ["a third retry hint", { ...NOT_FOUND, retryHint: "maybe" }],
    ["no detail", { ...NOT_FOUND, detail: undefined }],
  ])("refuses %s", (_name, body) => {
    expect(Problem.safeParse(body).success).toBe(false)
  })
})

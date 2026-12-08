import { describe, expect, it } from "vitest"
import { costMicroUsd } from "./anthropic-cost.js"

describe("costMicroUsd", () => {
  it.each([
    ["claude-haiku-4-5-20251001", 4000],
    ["claude-haiku-5-5", 400],
    ["claude-sonnet-5-5", 8000],
  ] as const)(
    "prices 2,000 input and 400 output tokens on %s at %i millionths of a dollar",
    (modelId, expected) => {
      expect(costMicroUsd(modelId, { inputTokens: 2000, outputTokens: 400 })).toBe(expected)
    }
  )

  it("rounds a part of a millionth up, so the stored cost is never too low", () => {
    expect(costMicroUsd("claude-haiku-5-5", { inputTokens: 1, outputTokens: 0 })).toBe(1)
  })

  it("is zero when no token was used", () => {
    expect(costMicroUsd("claude-sonnet-5-5", { inputTokens: 0, outputTokens: 0 })).toBe(0)
  })
})

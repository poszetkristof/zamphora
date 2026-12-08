import { describe, expect, it } from "vitest"
import {
  CANNOT_TELL_REASONS,
  CONFIDENCE_BANDS,
  CannotTellReason,
  ConfidenceBand,
  RETAKE_ADVICE,
  RetakeAdvice,
  VERDICT_CODES,
  VerdictCode,
} from "./verdicts.js"

const LISTS = [
  ["ConfidenceBand", ConfidenceBand, CONFIDENCE_BANDS],
  ["CannotTellReason", CannotTellReason, CANNOT_TELL_REASONS],
  ["RetakeAdvice", RetakeAdvice, RETAKE_ADVICE],
  ["VerdictCode", VerdictCode, VERDICT_CODES],
] as const

describe("the closed lists", () => {
  it("has the three bands", () => {
    expect(CONFIDENCE_BANDS).toEqual(["likely", "unsure", "cannot-tell"])
  })

  it("has the ten verdict codes of 00-prd.md §5.2, in its order", () => {
    expect(VERDICT_CODES).toEqual([
      "water-too-much",
      "water-too-little",
      "light-too-much",
      "light-too-little",
      "pest",
      "disease",
      "root-problem",
      "nutrient-problem",
      "nothing-wrong",
      "other",
    ])
  })

  it.each(LISTS)("%s accepts every value of its list", (_name, schema, values) => {
    for (const value of values) expect(schema.safeParse(value).success).toBe(true)
  })

  // A value outside a list is not a rare answer. It is an unreadable one.
  it.each(LISTS)("%s refuses a value outside its list", (_name, schema) => {
    for (const value of ["", "LIKELY", "maybe", "overwatered", 0.8, null]) {
      expect(schema.safeParse(value).success).toBe(false)
    }
  })
})

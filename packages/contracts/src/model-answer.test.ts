import { z } from "zod"
import { describe, expect, it } from "vitest"
import {
  AssessmentRequest,
  FOLLOW_UP_DAYS_MAX,
  FOLLOW_UP_DAYS_MIN,
  ModelAnswer,
  NEXT_ACTION_MAX,
  normaliseModelAnswer,
} from "./model-answer.js"
import { POT_NAME_MAX } from "./pots.js"

const LIKELY: ModelAnswer = {
  confidenceBand: "likely",
  verdict: "water-too-much",
  nextAction: "Let the top 3 cm of soil dry before you water again.",
  followUpDays: 7,
  cannotTellReason: null,
  retakeAdvice: [],
}

const UNSURE: ModelAnswer = { ...LIKELY, confidenceBand: "unsure", retakeAdvice: ["in-daylight"] }

const CANNOT_TELL: ModelAnswer = {
  confidenceBand: "cannot-tell",
  verdict: null,
  nextAction: null,
  followUpDays: null,
  cannotTellReason: "too-dark",
  retakeAdvice: ["in-daylight", "whole-plant"],
}

const NOTHING_WRONG: ModelAnswer = { ...LIKELY, verdict: "nothing-wrong", followUpDays: null }

function issuePaths(value: unknown): string[] {
  const result = ModelAnswer.safeParse(value)
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."))
}

describe("ModelAnswer, the shape", () => {
  it.each([
    ["likely", LIKELY],
    ["unsure", UNSURE],
    ["cannot-tell", CANNOT_TELL],
    ["nothing-wrong", NOTHING_WRONG],
  ])("accepts a good %s answer", (_name, answer) => {
    expect(issuePaths(answer)).toEqual([])
  })

  it("refuses a field nobody asked for, such as a confidence number", () => {
    expect(ModelAnswer.safeParse({ ...LIKELY, confidence: 0.92 }).success).toBe(false)
  })

  it.each([
    "confidenceBand",
    "verdict",
    "nextAction",
    "followUpDays",
    "cannotTellReason",
    "retakeAdvice",
  ])("refuses an answer with no %s, because every field is required", (field) => {
    const answer: Record<string, unknown> = { ...LIKELY }
    delete answer[field]
    expect(ModelAnswer.safeParse(answer).success).toBe(false)
  })

  it.each([
    ["an empty nextAction", { ...LIKELY, nextAction: "" }],
    ["followUpDays that is not a whole number", { ...LIKELY, followUpDays: 2.5 }],
    [
      "five pieces of retake advice",
      {
        ...UNSURE,
        retakeAdvice: [
          "in-daylight",
          "whole-plant",
          "underside-of-leaf",
          "soil-and-pot-bottom",
          "in-daylight",
        ],
      },
    ],
    ["retakeAdvice that is null", { ...LIKELY, retakeAdvice: null }],
  ])("refuses %s", (_name, answer) => {
    expect(ModelAnswer.safeParse(answer).success).toBe(false)
  })

  it("is sent to the provider with every field required and no extra field allowed", () => {
    const schema = z.toJSONSchema(ModelAnswer) as {
      required: string[]
      additionalProperties: boolean
    }

    expect(schema.required.sort()).toEqual([
      "cannotTellReason",
      "confidenceBand",
      "followUpDays",
      "nextAction",
      "retakeAdvice",
      "verdict",
    ])
    expect(schema.additionalProperties).toBe(false)
  })
})

// §4.1: each row of the table, once passing and once failing.
describe("ModelAnswer, the cross-field rules", () => {
  it.each([
    ["verdict", "null on cannot-tell", { ...CANNOT_TELL, verdict: "pest" }],
    ["verdict", "set on likely", { ...LIKELY, verdict: null }],
    ["verdict", "set on unsure", { ...UNSURE, verdict: null }],
    ["nextAction", "null on cannot-tell", { ...CANNOT_TELL, nextAction: "Water it." }],
    ["nextAction", "set on likely", { ...LIKELY, nextAction: null }],
    ["nextAction", "set on unsure", { ...UNSURE, nextAction: null }],
    ["followUpDays", "null on cannot-tell", { ...CANNOT_TELL, followUpDays: 7 }],
    ["followUpDays", "null on nothing-wrong", { ...NOTHING_WRONG, followUpDays: 7 }],
    ["cannotTellReason", "set on cannot-tell", { ...CANNOT_TELL, cannotTellReason: null }],
    ["cannotTellReason", "null on likely", { ...LIKELY, cannotTellReason: "too-dark" }],
    ["cannotTellReason", "null on unsure", { ...UNSURE, cannotTellReason: "too-dark" }],
  ])("%s must be %s", (field, _rule, answer) => {
    expect(issuePaths(answer)).toEqual([field])
  })

  it("names the broken rule with its own message, through Zod 4's error parameter", () => {
    const result = ModelAnswer.safeParse({ ...LIKELY, verdict: null })

    expect(result.error?.issues[0]?.message).toBe(
      "verdict must be null exactly when the band is cannot-tell"
    )
  })

  // Three cases look like failures and are not (§4.1).
  it("accepts nothing-wrong with no follow-up days", () => {
    expect(issuePaths(NOTHING_WRONG)).toEqual([])
  })

  it("accepts unsure with no retake advice. The screen shows its fixed line instead", () => {
    expect(issuePaths({ ...UNSURE, retakeAdvice: [] })).toEqual([])
  })

  it.each([0, -3, 31, 365])("accepts followUpDays %i, which is outside the range", (days) => {
    expect(issuePaths({ ...LIKELY, followUpDays: days })).toEqual([])
  })

  // Owner, 2026-12-08: the answer is still shown, and no care task is offered.
  it("accepts likely with a verdict and no follow-up days", () => {
    expect(issuePaths({ ...LIKELY, followUpDays: null })).toEqual([])
  })
})

describe("normaliseModelAnswer", () => {
  it.each([FOLLOW_UP_DAYS_MIN, 7, FOLLOW_UP_DAYS_MAX])(
    "keeps followUpDays %i, and changes nothing",
    (days) => {
      const result = normaliseModelAnswer({ ...LIKELY, followUpDays: days })

      expect(result.answer.followUpDays).toBe(days)
      expect(result.changed).toEqual([])
    }
  )

  it.each([0, -3, 31, 365])("turns followUpDays %i into null, and says so", (days) => {
    const result = normaliseModelAnswer({ ...LIKELY, followUpDays: days })

    expect(result.answer.followUpDays).toBeNull()
    expect(result.answer.verdict).toBe(LIKELY.verdict)
    expect(result.answer.nextAction).toBe(LIKELY.nextAction)
    expect(result.changed).toEqual(["followUpDays"])
  })

  it(`cuts nextAction to ${NEXT_ACTION_MAX} characters, and says so`, () => {
    const result = normaliseModelAnswer({ ...LIKELY, nextAction: "a".repeat(5000) })

    expect(result.answer.nextAction).toHaveLength(NEXT_ACTION_MAX)
    expect(result.changed).toEqual(["nextAction"])
  })

  it(`keeps a nextAction of exactly ${NEXT_ACTION_MAX} characters`, () => {
    const text = "a".repeat(NEXT_ACTION_MAX)

    expect(normaliseModelAnswer({ ...LIKELY, nextAction: text })).toEqual({
      answer: { ...LIKELY, nextAction: text },
      changed: [],
    })
  })

  it("never cuts an emoji in half", () => {
    const result = normaliseModelAnswer({ ...LIKELY, nextAction: "🌱".repeat(NEXT_ACTION_MAX + 5) })

    expect(result.answer.nextAction).toBe("🌱".repeat(NEXT_ACTION_MAX))
  })

  it("lists both fixes when both were needed", () => {
    const result = normaliseModelAnswer({
      ...LIKELY,
      nextAction: "a".repeat(5000),
      followUpDays: 99,
    })

    expect(result.changed).toEqual(["nextAction", "followUpDays"])
  })

  it("leaves a cannot-tell answer as it is", () => {
    expect(normaliseModelAnswer(CANNOT_TELL)).toEqual({ answer: CANNOT_TELL, changed: [] })
  })
})

describe("AssessmentRequest", () => {
  const REQUEST = {
    photoJpeg: new Uint8Array([0xff, 0xd8, 0xff]),
    plantName: "Fikusz",
    locale: "hu",
  }

  it("accepts the re-encoded bytes, a name and a locale", () => {
    expect(AssessmentRequest.safeParse(REQUEST).success).toBe(true)
  })

  it.each([
    [
      "a name longer than the pot name limit",
      { ...REQUEST, plantName: "x".repeat(POT_NAME_MAX + 1) },
    ],
    ["a photo sent as text", { ...REQUEST, photoJpeg: "/9j/4AAQ" }],
    ["a locale outside the list", { ...REQUEST, locale: "de" }],
    ["a field nobody asked for", { ...REQUEST, userId: "u-1" }],
  ])("refuses %s", (_name, request) => {
    expect(AssessmentRequest.safeParse(request).success).toBe(false)
  })
})

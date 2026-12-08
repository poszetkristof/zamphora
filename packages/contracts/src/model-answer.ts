import { z } from "zod"
import { Locale } from "./common.js"
import { POT_NAME_MAX } from "./pots.js"
import { CannotTellReason, ConfidenceBand, RetakeAdvice, VerdictCode } from "./verdicts.js"

export const NEXT_ACTION_MAX = 400
export const FOLLOW_UP_DAYS_MIN = 1
export const FOLLOW_UP_DAYS_MAX = 30

const RETAKE_ADVICE_MAX = 4

/** Anthropic cannot check rules between fields, so we check them when the answer arrives. */
export const ModelAnswer = z
  .strictObject({
    confidenceBand: ConfidenceBand,
    verdict: VerdictCode.nullable(),
    nextAction: z.string().min(1).nullable(),
    followUpDays: z.number().int().nullable(),
    cannotTellReason: CannotTellReason.nullable(),
    retakeAdvice: z.array(RetakeAdvice).max(RETAKE_ADVICE_MAX),
  })
  .refine((answer) => (answer.confidenceBand === "cannot-tell") === (answer.verdict === null), {
    error: "verdict must be null exactly when the band is cannot-tell",
    path: ["verdict"],
  })
  .refine((answer) => (answer.confidenceBand === "cannot-tell") === (answer.nextAction === null), {
    error: "nextAction must be null exactly when the band is cannot-tell",
    path: ["nextAction"],
  })
  .refine(
    (answer) => (answer.confidenceBand === "cannot-tell") === (answer.cannotTellReason !== null),
    {
      error: "cannotTellReason must be set exactly when the band is cannot-tell",
      path: ["cannotTellReason"],
    }
  )
  .refine(
    (answer) =>
      answer.followUpDays === null ||
      (answer.confidenceBand !== "cannot-tell" && answer.verdict !== "nothing-wrong"),
    {
      error:
        "followUpDays must be null when the band is cannot-tell or the verdict is nothing-wrong",
      path: ["followUpDays"],
    }
  )
export type ModelAnswer = z.infer<typeof ModelAnswer>

export const NORMALISED_FIELDS = ["nextAction", "followUpDays"] as const
export type NormalisedField = (typeof NORMALISED_FIELDS)[number]

export type NormalisedAnswer = {
  answer: ModelAnswer
  changed: NormalisedField[]
}

/**
 * Fixes two small mistakes instead of rejecting the answer: cuts a too long nextAction, and makes
 * followUpDays outside 1 to 30 null (no care task). `changed` lists the fixes, for the API's log.
 */
export function normaliseModelAnswer(answer: ModelAnswer): NormalisedAnswer {
  const changed: NormalisedField[] = []

  // Count characters, not UTF-16 units, so an emoji is never split.
  const characters = answer.nextAction === null ? [] : [...answer.nextAction]
  const tooLong = characters.length > NEXT_ACTION_MAX
  if (tooLong) changed.push("nextAction")

  const days = answer.followUpDays
  const outOfRange = days !== null && (days < FOLLOW_UP_DAYS_MIN || days > FOLLOW_UP_DAYS_MAX)
  if (outOfRange) changed.push("followUpDays")

  return {
    answer: {
      ...answer,
      nextAction: tooLong ? characters.slice(0, NEXT_ACTION_MAX).join("") : answer.nextAction,
      followUpDays: outOfRange ? null : days,
    },
    changed,
  }
}

/** The photo and the name come from the user, so both are untrusted. */
export const AssessmentRequest = z.strictObject({
  /** Never the uploaded file: it can hold the GPS position of the person's home. */
  photoJpeg: z.instanceof(Uint8Array),
  plantName: z.string().max(POT_NAME_MAX),
  locale: Locale,
})
export type AssessmentRequest = z.infer<typeof AssessmentRequest>

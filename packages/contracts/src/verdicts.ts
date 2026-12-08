import { z } from "zod"

// What each value means is written only in 00-prd.md §5.2.

export const CONFIDENCE_BANDS = ["likely", "unsure", "cannot-tell"] as const
export const ConfidenceBand = z.enum(CONFIDENCE_BANDS)
export type ConfidenceBand = z.infer<typeof ConfidenceBand>

export const CANNOT_TELL_REASONS = [
  "too-dark",
  "not-a-plant",
  "more-than-one-plant",
  "too-small-or-blurred",
] as const
export const CannotTellReason = z.enum(CANNOT_TELL_REASONS)
export type CannotTellReason = z.infer<typeof CannotTellReason>

export const RETAKE_ADVICE = [
  "in-daylight",
  "underside-of-leaf",
  "soil-and-pot-bottom",
  "whole-plant",
] as const
export const RetakeAdvice = z.enum(RETAKE_ADVICE)
export type RetakeAdvice = z.infer<typeof RetakeAdvice>

/** Add a code only after the review of the first 20 real answers. */
export const VERDICT_CODES = [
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
] as const
export const VerdictCode = z.enum(VERDICT_CODES)
export type VerdictCode = z.infer<typeof VerdictCode>

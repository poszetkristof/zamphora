import { z } from "zod"
import { AssessmentId, CareTaskId, IsoInstant, Locale, PotId } from "./common.js"
import { FailureCode } from "./problem.js"
import { CannotTellReason, ConfidenceBand, RetakeAdvice, VerdictCode } from "./verdicts.js"

/** A photo is gone when the person deleted it or after 180 days. The text of the result stays. */
export const PHOTO_STATUSES = ["present", "removed"] as const
export const PhotoStatus = z.enum(PHOTO_STATUSES)
export type PhotoStatus = z.infer<typeof PhotoStatus>

/** The model runs in the background, so a row moves through these states in this order. */
export const ASSESSMENT_STATES = ["queued", "running", "done", "failed"] as const
export const AssessmentState = z.enum(ASSESSMENT_STATES)
export type AssessmentState = z.infer<typeof AssessmentState>

/**
 * The answer fields stay null until the state is "done".
 * The model id and the cost never leave the API.
 */
export const Assessment = z.object({
  id: AssessmentId,
  potId: PotId,
  potName: z.string(),
  state: AssessmentState,
  /** An old app version may get a newer code. It reads it as "unknown", not as a crash. */
  failureCode: FailureCode.catch("unknown").nullable(),
  confidenceBand: ConfidenceBand.nullable(),
  /** A phone with an old app version may get a newer verdict. It reads it as "other". */
  verdict: VerdictCode.catch("other").nullable(),
  nextAction: z.string().nullable(),
  followUpDays: z.int().nullable(),
  cannotTellReason: CannotTellReason.nullable(),
  retakeAdvice: z.array(RetakeAdvice),
  writtenInLocale: Locale,
  photoStatus: PhotoStatus,
  careTaskId: CareTaskId.nullable(),
  createdAt: IsoInstant,
})
export type Assessment = z.infer<typeof Assessment>

/**
 * The 202 body. The number left is for display only.
 * The API decides with one conditional write.
 */
export const AssessmentAccepted = z.object({
  assessmentId: AssessmentId,
  assessmentsLeftToday: z.int().min(0),
  quotaResetsAt: IsoInstant,
})
export type AssessmentAccepted = z.infer<typeof AssessmentAccepted>

/** One event on the stream. The assessment is filled when the state is "done" or "failed". */
export const AssessmentEvent = z.object({
  state: AssessmentState,
  assessment: Assessment.nullable(),
})
export type AssessmentEvent = z.infer<typeof AssessmentEvent>

export const PhotoUrlResponse = z.object({
  url: z.url(),
  expiresAt: IsoInstant,
})
export type PhotoUrlResponse = z.infer<typeof PhotoUrlResponse>

/**
 * The answer of GET /api/me. The web asks it to know if the person is signed in (a 401 means no),
 * and shows how many assessments are left today. No account type: no screen in run 1 shows one.
 */
export const MeResponse = z.object({
  assessmentsLeftToday: z.int().min(0),
  quotaResetsAt: IsoInstant,
})
export type MeResponse = z.infer<typeof MeResponse>

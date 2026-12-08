import { z } from "zod"

export const LOCALES = ["hu", "en"] as const
export const Locale = z.enum(LOCALES)
export type Locale = z.infer<typeof Locale>

export const PotId = z.uuid().brand<"PotId">()
export type PotId = z.infer<typeof PotId>

export const IsoInstant = z.iso.datetime()
export type IsoInstant = z.infer<typeof IsoInstant>

export const CalendarDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export type CalendarDay = z.infer<typeof CalendarDay>

/** Both ids contain a "#". Encode them in a URL, because a raw "#" cuts the value in half. */
export const AssessmentId = z.string().min(1).brand<"AssessmentId">()
export type AssessmentId = z.infer<typeof AssessmentId>

/** Only apps/api creates these ids. The browser only sends them back. */
export const assessmentId = (potId: PotId, createdAt: string): AssessmentId =>
  `${potId}#${createdAt}` as AssessmentId

export const CareTaskId = z.string().min(1).brand<"CareTaskId">()
export type CareTaskId = z.infer<typeof CareTaskId>

export const careTaskId = (dueDate: string, taskUuid: string): CareTaskId =>
  `${dueDate}#${taskUuid}` as CareTaskId

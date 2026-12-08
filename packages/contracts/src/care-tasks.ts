import { z } from "zod"
import { AssessmentId, CalendarDay, CareTaskId, IsoInstant, PotId } from "./common.js"

export const CareTask = z.object({
  id: CareTaskId,
  potId: PotId,
  assessmentId: AssessmentId,
  dueDate: CalendarDay,
  action: z.string(),
  createdAt: IsoInstant,
})
export type CareTask = z.infer<typeof CareTask>

/**
 * On an "unsure" result the API writes a task only when confirmedUnsure is true.
 * A caller who forgets it is refused.
 */
export const CreateCareTaskRequest = z.strictObject({
  assessmentId: AssessmentId,
  confirmedUnsure: z.boolean().default(false),
})
export type CreateCareTaskRequest = z.infer<typeof CreateCareTaskRequest>

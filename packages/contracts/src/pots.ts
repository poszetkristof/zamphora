import { z } from "zod"
import { IsoInstant, PotId } from "./common.js"

export const POT_NAME_MIN = 1
export const POT_NAME_MAX = 60
export const POT_ROOM_MIN = 1
export const POT_ROOM_MAX = 60

const PotName = z.string().min(POT_NAME_MIN).max(POT_NAME_MAX)
const PotRoom = z.string().min(POT_ROOM_MIN).max(POT_ROOM_MAX)

export const Pot = z.object({
  id: PotId,
  name: PotName,
  room: PotRoom,
  createdAt: IsoInstant,
})
export type Pot = z.infer<typeof Pot>

export const CreatePotRequest = z.strictObject({
  name: PotName,
  room: PotRoom,
})
export type CreatePotRequest = z.infer<typeof CreatePotRequest>

export const PotListResponse = z.object({ pots: z.array(Pot) })
export type PotListResponse = z.infer<typeof PotListResponse>

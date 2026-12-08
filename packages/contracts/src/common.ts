import { z } from "zod"

export const LOCALES = ["hu", "en"] as const
export const Locale = z.enum(LOCALES)
export type Locale = z.infer<typeof Locale>

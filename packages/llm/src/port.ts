import type { AssessmentRequest, ModelAnswer } from "@zamphora/contracts"
import type { LlmFailure } from "./failures.js"

/** The token counts the provider reports. The API computes the cost from these, never a guess. */
export type TokenUsage = {
  inputTokens: number
  outputTokens: number
}

/** The model answered, and the answer passed every rule of ModelAnswer. */
export type AssessmentAnswered = {
  ok: true
  answer: ModelAnswer
  usage: TokenUsage
}

/**
 * A refused, cut off or unreadable answer still costs money, so it carries its usage.
 * The usage is null when no answer came back at all, such as a timeout.
 */
export type AssessmentFailed = {
  ok: false
  failure: LlmFailure
  usage: TokenUsage | null
}

/** What one model call ends with. Check `ok` first. */
export type AssessmentOutcome = AssessmentAnswered | AssessmentFailed

/**
 * The one way to call the model. A failure comes back as a value with a name, never as a throw,
 * so the screen can say whether trying again helps.
 */
export type LlmProvider = {
  assess(input: AssessmentRequest): Promise<AssessmentOutcome>
}

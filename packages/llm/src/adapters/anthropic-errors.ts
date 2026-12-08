import Anthropic from "@anthropic-ai/sdk"
import type { LlmFailure } from "../failures.js"

/** Sent with a 429 when the account may not spend more this month. */
const SPEND_LIMIT_CODES = new Set(["enforced_spend_limit_reached", "contract_spend_limit_reached"])

/** Turns an SDK error into our failure name. An unknown error becomes "provider-unavailable". */
export function failureFromError(error: unknown): LlmFailure {
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "provider-timeout"
  if (!(error instanceof Anthropic.APIError)) return "provider-unavailable"
  if (error.status === undefined) return "provider-unavailable"

  if (error.status === 402) return "no-credit"
  if (error.status === 429) {
    return SPEND_LIMIT_CODES.has(error.errorCode ?? "") ? "no-credit" : "provider-throttled"
  }
  if (error.status === 408 || error.status === 504 || error.type === "timeout_error") {
    return "provider-timeout"
  }
  if (error.status >= 500) return "provider-unavailable"
  return "provider-bad-request"
}

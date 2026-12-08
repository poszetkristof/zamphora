import type { ApiFailureCode } from "@zamphora/contracts"

/**
 * Every way a model call can fail.
 * The adapter turns each provider error into one of these names.
 */
export const LLM_FAILURES = [
  "provider-timeout",
  "provider-throttled",
  "provider-unavailable",
  "provider-bad-request",
  "provider-refused",
  "answer-truncated",
  "answer-unreadable",
  "no-credit",
] as const satisfies readonly ApiFailureCode[]
export type LlmFailure = (typeof LLM_FAILURES)[number]

/** Only the workflow may call the model again, and only after one of these three. */
export const RETRYABLE_LLM_FAILURES = [
  "provider-timeout",
  "provider-throttled",
  "provider-unavailable",
] as const satisfies readonly LlmFailure[]
export type RetryableLlmFailure = (typeof RETRYABLE_LLM_FAILURES)[number]

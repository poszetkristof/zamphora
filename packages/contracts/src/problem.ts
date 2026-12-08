import { z } from "zod"

export const RETRY_HINTS = ["may-work", "will-not-work"] as const
export const RetryHint = z.enum(RETRY_HINTS)
export type RetryHint = z.infer<typeof RetryHint>

export const API_FAILURE_CODES = [
  "not-signed-in",
  "not-found",
  "invalid-request",
  "no-pot-picked",
  "wrong-format",
  "photo-too-small",
  "photo-too-large",
  "daily-limit-reached",
  "feature-off",
  "no-credit",
  "request-in-flight",
  "workflow-not-started",
  "provider-timeout",
  "provider-throttled",
  "provider-unavailable",
  "provider-bad-request",
  "provider-refused",
  "answer-truncated",
  "answer-unreadable",
  "deadline-passed",
  "task-not-possible",
  "confirmation-required",
  "photo-already-removed",
  "unknown",
] as const
export const ApiFailureCode = z.enum(API_FAILURE_CODES)
export type ApiFailureCode = z.infer<typeof ApiFailureCode>

/** These happen in the browser, before or instead of a request, so the API never sends them. */
export const CLIENT_FAILURE_CODES = [
  "offline",
  "client-deadline",
  "file-unreadable",
  "upload-failed",
] as const

export const FAILURE_CODES = [...API_FAILURE_CODES, ...CLIENT_FAILURE_CODES] as const
export const FailureCode = z.enum(FAILURE_CODES)
export type FailureCode = z.infer<typeof FailureCode>

/**
 * Decides whether a try-again button is drawn.
 * A wrong hint can start a paid call for nothing.
 */
export const RETRY_HINT = {
  "not-signed-in": "will-not-work",
  "not-found": "will-not-work",
  "invalid-request": "will-not-work",
  "no-pot-picked": "will-not-work",
  "wrong-format": "will-not-work",
  "photo-too-small": "will-not-work",
  "photo-too-large": "will-not-work",
  "daily-limit-reached": "will-not-work",
  "feature-off": "will-not-work",
  "no-credit": "will-not-work",
  "request-in-flight": "may-work",
  "workflow-not-started": "may-work",
  "provider-timeout": "may-work",
  "provider-throttled": "may-work",
  "provider-unavailable": "may-work",
  "provider-bad-request": "will-not-work",
  "provider-refused": "will-not-work",
  "answer-truncated": "will-not-work",
  "answer-unreadable": "may-work",
  "deadline-passed": "may-work",
  "task-not-possible": "will-not-work",
  "confirmation-required": "will-not-work",
  "photo-already-removed": "will-not-work",
  unknown: "may-work",
  offline: "may-work",
  "client-deadline": "may-work",
  "file-unreadable": "will-not-work",
  "upload-failed": "may-work",
} as const satisfies Record<FailureCode, RetryHint>

/** The RFC 9457 error body. z.object, because the RFC says a reader must ignore unknown fields. */
export const Problem = z.object({
  type: z.url(),
  title: z.string(),
  status: z.int().min(400).max(599),
  detail: z.string(),
  /** An old app version may get a newer code. It reads it as "unknown", not as a crash. */
  code: ApiFailureCode.catch("unknown"),
  retryHint: RetryHint,
  details: z.record(z.string(), z.unknown()).optional(),
})
export type Problem = z.infer<typeof Problem>

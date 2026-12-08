import { ModelAnswer, type AssessmentRequest } from "@zamphora/contracts"
import type { RetryableLlmFailure } from "./failures.js"
import type { AssessmentOutcome, LlmProvider, TokenUsage } from "./port.js"

/** The usage the stub reports when a test gives none. */
export const STUB_USAGE: TokenUsage = { inputTokens: 1200, outputTokens: 150 }

/** The answer the stub returns when a test gives none: a "likely" result with a task in 14 days. */
export const STUB_ANSWER: ModelAnswer = {
  confidenceBand: "likely",
  verdict: "water-too-much",
  nextAction: "Let the soil dry out for two weeks before you water again.",
  followUpDays: 14,
  cannotTellReason: null,
  retakeAdvice: [],
}

export type StubLlmProviderOptions = {
  /** What every call returns once failFirst is used up. The default is STUB_ANSWER. */
  outcome?: AssessmentOutcome
  /** The first calls fail like a provider that recovers, to test the workflow's retry. */
  failFirst?: { failure: RetryableLlmFailure; times: number }
  /** How long each call waits before it answers, to test the clocks around the call. */
  delayMs?: number
}

/** Stands in for the real model in every test. No test ever calls a paid model. */
export class StubLlmProvider implements LlmProvider {
  readonly #outcome: AssessmentOutcome
  readonly #failFirst: { failure: RetryableLlmFailure; times: number } | null
  readonly #delayMs: number
  readonly #requests: AssessmentRequest[] = []

  constructor(options: StubLlmProviderOptions = {}) {
    const outcome = options.outcome ?? { ok: true, answer: STUB_ANSWER, usage: STUB_USAGE }
    // A test must not be able to give the code an answer the real adapter would never return.
    if (outcome.ok) ModelAnswer.parse(outcome.answer)

    this.#outcome = outcome
    this.#failFirst = options.failFirst ?? null
    this.#delayMs = options.delayMs ?? 0
  }

  /** Each call to assess() is one paid call in production, so tests assert on this number. */
  get callCount(): number {
    return this.#requests.length
  }

  /** What each call was given, in order, so a test can check what the API sends to the model. */
  get requests(): readonly AssessmentRequest[] {
    return this.#requests
  }

  async assess(input: AssessmentRequest): Promise<AssessmentOutcome> {
    this.#requests.push(input)
    const callNumber = this.#requests.length

    if (this.#delayMs > 0) await wait(this.#delayMs)

    const stillFailing = this.#failFirst !== null && callNumber <= this.#failFirst.times
    if (stillFailing) return { ok: false, failure: this.#failFirst.failure, usage: null }

    return this.#outcome
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

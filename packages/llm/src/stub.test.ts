import type { AssessmentRequest, ModelAnswer } from "@zamphora/contracts"
import { afterEach, describe, expect, it, vi } from "vitest"
import { LLM_FAILURES, RETRYABLE_LLM_FAILURES } from "./failures.js"
import { STUB_ANSWER, STUB_USAGE, StubLlmProvider } from "./stub.js"

const REQUEST: AssessmentRequest = {
  photoJpeg: new Uint8Array([0xff, 0xd8, 0xff]),
  plantName: "Fikusz",
  locale: "hu",
}

const CANNOT_TELL: ModelAnswer = {
  confidenceBand: "cannot-tell",
  verdict: null,
  nextAction: null,
  followUpDays: null,
  cannotTellReason: "too-dark",
  retakeAdvice: ["in-daylight"],
}

afterEach(() => {
  vi.useRealTimers()
})

describe("the named failures", () => {
  it("has the eight names a model call can end with", () => {
    expect(LLM_FAILURES).toEqual([
      "provider-timeout",
      "provider-throttled",
      "provider-unavailable",
      "provider-bad-request",
      "provider-refused",
      "answer-truncated",
      "answer-unreadable",
      "no-credit",
    ])
  })

  it("lets the workflow try again only after a timeout, a 429 or a 503", () => {
    expect(RETRYABLE_LLM_FAILURES).toEqual([
      "provider-timeout",
      "provider-throttled",
      "provider-unavailable",
    ])
  })
})

describe("StubLlmProvider", () => {
  it("answers with a likely answer and its usage when nothing is set", async () => {
    const provider = new StubLlmProvider()

    await expect(provider.assess(REQUEST)).resolves.toEqual({
      ok: true,
      answer: STUB_ANSWER,
      usage: STUB_USAGE,
    })
  })

  it("returns the answer it was given", async () => {
    const usage = { inputTokens: 900, outputTokens: 80 }
    const provider = new StubLlmProvider({ outcome: { ok: true, answer: CANNOT_TELL, usage } })

    await expect(provider.assess(REQUEST)).resolves.toEqual({
      ok: true,
      answer: CANNOT_TELL,
      usage,
    })
  })

  // The real adapter turns a broken answer into answer-unreadable, so the stub must not pass one on.
  it("refuses an answer the real adapter would never return", () => {
    const broken = { ...STUB_ANSWER, verdict: null }

    expect(
      () => new StubLlmProvider({ outcome: { ok: true, answer: broken, usage: STUB_USAGE } })
    ).toThrow()
  })

  it.each(LLM_FAILURES)("returns %s as a value, and does not throw", async (failure) => {
    const provider = new StubLlmProvider({ outcome: { ok: false, failure, usage: null } })

    await expect(provider.assess(REQUEST)).resolves.toEqual({ ok: false, failure, usage: null })
  })

  it("keeps the usage of a refused answer, because that call was paid for", async () => {
    const outcome = { ok: false, failure: "provider-refused", usage: STUB_USAGE } as const
    const provider = new StubLlmProvider({ outcome })

    await expect(provider.assess(REQUEST)).resolves.toEqual(outcome)
  })

  it.each(RETRYABLE_LLM_FAILURES)(
    "fails with %s a set number of times, then answers",
    async (failure) => {
      const provider = new StubLlmProvider({ failFirst: { failure, times: 2 } })

      await expect(provider.assess(REQUEST)).resolves.toEqual({ ok: false, failure, usage: null })
      await expect(provider.assess(REQUEST)).resolves.toEqual({ ok: false, failure, usage: null })
      await expect(provider.assess(REQUEST)).resolves.toMatchObject({ ok: true })
    }
  )

  it("fails three times in a row and still counts exactly three calls", async () => {
    const provider = new StubLlmProvider({
      failFirst: { failure: "provider-timeout", times: 3 },
    })

    const outcomes = [
      await provider.assess(REQUEST),
      await provider.assess(REQUEST),
      await provider.assess(REQUEST),
    ]

    expect(outcomes.map((outcome) => outcome.ok)).toEqual([false, false, false])
    expect(provider.callCount).toBe(3)
  })

  it("returns the given failure after the retryable ones are used up", async () => {
    const provider = new StubLlmProvider({
      failFirst: { failure: "provider-throttled", times: 1 },
      outcome: { ok: false, failure: "no-credit", usage: null },
    })

    await provider.assess(REQUEST)

    await expect(provider.assess(REQUEST)).resolves.toMatchObject({ failure: "no-credit" })
  })

  it("counts every call, from zero", async () => {
    const provider = new StubLlmProvider()
    expect(provider.callCount).toBe(0)

    await provider.assess(REQUEST)
    await provider.assess(REQUEST)

    expect(provider.callCount).toBe(2)
  })

  it("keeps what each call was given, in order", async () => {
    const provider = new StubLlmProvider()
    const second = { ...REQUEST, plantName: "Monstera", locale: "en" } as const

    await provider.assess(REQUEST)
    await provider.assess(second)

    expect(provider.requests).toEqual([REQUEST, second])
  })

  it("waits the set number of milliseconds before it answers", async () => {
    vi.useFakeTimers()
    const provider = new StubLlmProvider({ delayMs: 18_000 })
    const settled = vi.fn()

    const call = provider.assess(REQUEST).then(settled)
    await vi.advanceTimersByTimeAsync(17_999)
    expect(settled).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    await call
    expect(settled).toHaveBeenCalledOnce()
  })

  it("counts a call as soon as it starts, before the wait is over", async () => {
    vi.useFakeTimers()
    const provider = new StubLlmProvider({ delayMs: 5_000 })

    const call = provider.assess(REQUEST)
    expect(provider.callCount).toBe(1)

    await vi.advanceTimersByTimeAsync(5_000)
    await call
  })
})

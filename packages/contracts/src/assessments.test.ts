import { describe, expect, it } from "vitest"
import {
  ASSESSMENT_STATES,
  Assessment,
  AssessmentAccepted,
  AssessmentEvent,
  AssessmentState,
  MeResponse,
  PHOTO_STATUSES,
  PhotoStatus,
  PhotoUrlResponse,
} from "./assessments.js"

const POT_UUID = "3f1c2a4e-8b7d-4c3a-9e1f-2a6b5c4d3e2f"
const CREATED_AT = "2026-08-26T18:04:11.000Z"
const ASSESSMENT_ID = `${POT_UUID}#${CREATED_AT}`

const DONE = {
  id: ASSESSMENT_ID,
  potId: POT_UUID,
  potName: "Fikusz",
  state: "done",
  failureCode: null,
  confidenceBand: "likely",
  verdict: "water-too-much",
  nextAction: "Hagyd kiszáradni a földet két hétig.",
  followUpDays: 14,
  cannotTellReason: null,
  retakeAdvice: [],
  writtenInLocale: "hu",
  photoStatus: "present",
  careTaskId: null,
  createdAt: CREATED_AT,
}

const QUEUED = {
  ...DONE,
  state: "queued",
  confidenceBand: null,
  verdict: null,
  nextAction: null,
  followUpDays: null,
}

const FAILED = { ...QUEUED, state: "failed", failureCode: "provider-timeout" }

const CANNOT_TELL = {
  ...DONE,
  confidenceBand: "cannot-tell",
  verdict: null,
  nextAction: null,
  followUpDays: null,
  cannotTellReason: "too-dark",
  retakeAdvice: ["in-daylight", "whole-plant"],
  writtenInLocale: "en",
  photoStatus: "removed",
}

describe("the states of an assessment", () => {
  it("is one list, in the order a row moves through it", () => {
    expect(ASSESSMENT_STATES).toEqual(["queued", "running", "done", "failed"])
  })

  it.each(ASSESSMENT_STATES)("accepts %s", (state) => {
    expect(AssessmentState.safeParse(state).success).toBe(true)
  })

  it.each(["pending", "DONE", ""])("refuses %j", (state) => {
    expect(AssessmentState.safeParse(state).success).toBe(false)
  })
})

describe("PhotoStatus", () => {
  it("is present or removed, and nothing else", () => {
    expect(PHOTO_STATUSES).toEqual(["present", "removed"])
    expect(PhotoStatus.safeParse("deleted").success).toBe(false)
  })
})

describe("Assessment", () => {
  it.each([
    ["a likely result", DONE],
    ["a queued row, with every answer field null", QUEUED],
    ["a failed row with its code", FAILED],
    ["a cannot-tell result in English, with its photo removed", CANNOT_TELL],
    ["a result that already has a care task", { ...DONE, careTaskId: `2026-09-09#${POT_UUID}` }],
  ])("accepts %s", (_name, assessment) => {
    expect(Assessment.safeParse(assessment).success).toBe(true)
  })

  // The API keeps days outside 1 to 30 and offers no task, so the wire takes any whole number.
  it("accepts a number of days the task route would refuse", () => {
    expect(Assessment.safeParse({ ...DONE, followUpDays: 45 }).success).toBe(true)
  })

  // An older browser must keep working when a newer API adds a field.
  it("drops a field it does not know, such as the cost, instead of failing", () => {
    const parsed = Assessment.parse({ ...DONE, costMicroUsd: 4200, modelId: "some-model" })

    expect(parsed).toEqual(DONE)
  })

  // A phone with an old app version must still show a result when a newer API adds a code.
  it("reads a failure code it does not know as unknown", () => {
    const parsed = Assessment.parse({ ...FAILED, failureCode: "out-of-coffee" })

    expect(parsed.failureCode).toBe("unknown")
  })

  it("reads a verdict it does not know as other", () => {
    const parsed = Assessment.parse({ ...DONE, verdict: "too-cold" })

    expect(parsed.verdict).toBe("other")
  })

  it("keeps a missing failure code and a missing verdict as null", () => {
    const parsed = Assessment.parse(QUEUED)

    expect(parsed.failureCode).toBeNull()
    expect(parsed.verdict).toBeNull()
  })

  it("keeps a known failure code and a known verdict as they are", () => {
    expect(Assessment.parse(FAILED).failureCode).toBe("provider-timeout")
    expect(Assessment.parse(DONE).verdict).toBe("water-too-much")
  })

  it.each([
    ["a state outside the list", { ...DONE, state: "pending" }],
    ["a band outside the three", { ...DONE, confidenceBand: "certain" }],
    ["a confidence number instead of a band", { ...DONE, confidenceBand: 0.82 }],
    ["days that are not a whole number", { ...DONE, followUpDays: 2.5 }],
    ["retake advice outside the list", { ...CANNOT_TELL, retakeAdvice: ["use-flash"] }],
    ["a locale the app does not have", { ...DONE, writtenInLocale: "de" }],
    ["a photo status outside the two", { ...DONE, photoStatus: "deleted" }],
    ["a pot id that is not a UUID", { ...DONE, potId: "pot-1" }],
    ["a date that is not an instant", { ...DONE, createdAt: "2026-08-26" }],
  ])("refuses %s", (_name, assessment) => {
    expect(Assessment.safeParse(assessment).success).toBe(false)
  })

  it.each(["potName", "retakeAdvice", "writtenInLocale", "photoStatus"])(
    "refuses a row with no %s",
    (field) => {
      const assessment: Record<string, unknown> = { ...DONE }
      delete assessment[field]

      expect(Assessment.safeParse(assessment).success).toBe(false)
    }
  )
})

describe("AssessmentAccepted", () => {
  const ACCEPTED = {
    assessmentId: ASSESSMENT_ID,
    assessmentsLeftToday: 9,
    quotaResetsAt: "2026-08-27T00:00:00.000Z",
  }

  it.each([0, 9])("accepts %i assessments left today", (left) => {
    expect(AssessmentAccepted.safeParse({ ...ACCEPTED, assessmentsLeftToday: left }).success).toBe(
      true
    )
  })

  it.each([-1, 1.5])("refuses %d assessments left today", (left) => {
    expect(AssessmentAccepted.safeParse({ ...ACCEPTED, assessmentsLeftToday: left }).success).toBe(
      false
    )
  })

  it("refuses an empty assessment id", () => {
    expect(AssessmentAccepted.safeParse({ ...ACCEPTED, assessmentId: "" }).success).toBe(false)
  })
})

describe("AssessmentEvent", () => {
  it.each([
    ["a running event with no assessment yet", { state: "running", assessment: null }],
    ["a done event with the result", { state: "done", assessment: DONE }],
    ["a failed event with the failed row", { state: "failed", assessment: FAILED }],
  ])("accepts %s", (_name, event) => {
    expect(AssessmentEvent.safeParse(event).success).toBe(true)
  })

  it.each([
    ["an event with no assessment field", { state: "running" }],
    ["an event whose assessment is broken", { state: "done", assessment: { ...DONE, id: "" } }],
  ])("refuses %s", (_name, event) => {
    expect(AssessmentEvent.safeParse(event).success).toBe(false)
  })
})

describe("PhotoUrlResponse", () => {
  const PHOTO_URL = {
    url: "https://photos.example.test/abc.webp?X-Amz-Expires=300",
    expiresAt: "2026-08-26T18:09:11.000Z",
  }

  it("accepts a signed URL with its expiry", () => {
    expect(PhotoUrlResponse.safeParse(PHOTO_URL).success).toBe(true)
  })

  it.each(["not a url", ""])("refuses the url %j", (url) => {
    expect(PhotoUrlResponse.safeParse({ ...PHOTO_URL, url }).success).toBe(false)
  })
})

describe("MeResponse", () => {
  const ME = { assessmentsLeftToday: 2, quotaResetsAt: "2026-08-27T00:00:00.000Z" }

  it("accepts the counter and the time it resets", () => {
    expect(MeResponse.safeParse(ME).success).toBe(true)
  })

  it("drops an account type, because no run-1 screen draws one", () => {
    expect(MeResponse.parse({ ...ME, accountType: "FREE" })).toEqual(ME)
  })

  it("refuses a negative counter", () => {
    expect(MeResponse.safeParse({ ...ME, assessmentsLeftToday: -1 }).success).toBe(false)
  })
})

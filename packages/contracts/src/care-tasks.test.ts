import { describe, expect, it } from "vitest"
import { CareTask, CreateCareTaskRequest } from "./care-tasks.js"

const POT_UUID = "3f1c2a4e-8b7d-4c3a-9e1f-2a6b5c4d3e2f"
const ASSESSMENT_ID = `${POT_UUID}#2026-08-26T18:04:11.000Z`

const TASK = {
  id: "2026-09-09#9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d",
  potId: POT_UUID,
  assessmentId: ASSESSMENT_ID,
  dueDate: "2026-09-09",
  action: "Check whether the soil is dry before watering.",
  createdAt: "2026-08-26T18:05:02.000Z",
}

describe("CreateCareTaskRequest", () => {
  // A caller who forgets the yes gets a refusal on an unsure result, not a task.
  it("sets confirmedUnsure to false when the caller leaves it out", () => {
    const parsed = CreateCareTaskRequest.parse({ assessmentId: ASSESSMENT_ID })

    expect(parsed.confirmedUnsure).toBe(false)
  })

  it("keeps an explicit yes", () => {
    const parsed = CreateCareTaskRequest.parse({
      assessmentId: ASSESSMENT_ID,
      confirmedUnsure: true,
    })

    expect(parsed.confirmedUnsure).toBe(true)
  })

  it.each([
    ["a yes sent as text", { assessmentId: ASSESSMENT_ID, confirmedUnsure: "true" }],
    ["a yes sent as a number", { assessmentId: ASSESSMENT_ID, confirmedUnsure: 1 }],
    ["no assessment id", { confirmedUnsure: true }],
    ["an empty assessment id", { assessmentId: "" }],
    ["a due date chosen by the caller", { assessmentId: ASSESSMENT_ID, dueDate: "2026-09-01" }],
    ["an owner id", { assessmentId: ASSESSMENT_ID, userId: "someone-else" }],
  ])("refuses %s", (_name, request) => {
    expect(CreateCareTaskRequest.safeParse(request).success).toBe(false)
  })
})

describe("CareTask", () => {
  it("accepts a stored task", () => {
    expect(CareTask.safeParse(TASK).success).toBe(true)
  })

  // An older browser must keep working when a newer API adds a field.
  it("drops a field it does not know, instead of failing", () => {
    expect(CareTask.parse({ ...TASK, doneAt: null })).toEqual(TASK)
  })

  it.each([
    ["a due date with a time", { ...TASK, dueDate: "2026-09-09T08:00:00.000Z" }],
    ["a due date in another format", { ...TASK, dueDate: "09/09/2026" }],
    ["a pot id that is not a UUID", { ...TASK, potId: "pot-1" }],
    ["a created date that is not an instant", { ...TASK, createdAt: "2026-08-26" }],
    ["no action", { ...TASK, action: undefined }],
  ])("refuses %s", (_name, task) => {
    expect(CareTask.safeParse(task).success).toBe(false)
  })
})

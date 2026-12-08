import { describe, expect, expectTypeOf, it } from "vitest"
import {
  AssessmentId,
  CalendarDay,
  CareTaskId,
  IsoInstant,
  LOCALES,
  Locale,
  PotId,
  assessmentId,
  careTaskId,
} from "./common.js"
import * as contracts from "./index.js"

const POT_UUID = "3f1c2a4e-8b7d-4c3a-9e1f-2a6b5c4d3e2f"
const CREATED_AT = "2026-08-26T18:04:11.000Z"

describe("Locale", () => {
  it.each(LOCALES)("accepts %s", (locale) => {
    expect(Locale.safeParse(locale).success).toBe(true)
  })

  it.each(["de", "HU", "", "en-GB"])("refuses %j", (value) => {
    expect(Locale.safeParse(value).success).toBe(false)
  })

  it("lists exactly hu and en, in that order", () => {
    expect(LOCALES).toEqual(["hu", "en"])
  })
})

describe("PotId", () => {
  it("accepts a UUID", () => {
    expect(PotId.safeParse(POT_UUID).success).toBe(true)
  })

  it.each(["", "pot-1", "3f1c2a4e8b7d4c3a9e1f2a6b5c4d3e2f", 42])("refuses %j", (value) => {
    expect(PotId.safeParse(value).success).toBe(false)
  })

  it("is branded, so a plain string is not a PotId", () => {
    expectTypeOf<string>().not.toEqualTypeOf<PotId>()
  })
})

describe("IsoInstant", () => {
  it.each([CREATED_AT, "2026-08-26T18:04:11Z"])("accepts %s", (value) => {
    expect(IsoInstant.safeParse(value).success).toBe(true)
  })

  it.each(["2026-08-26", "2026-08-26T18:04:11+02:00", "26/08/2026", ""])("refuses %j", (value) => {
    expect(IsoInstant.safeParse(value).success).toBe(false)
  })
})

describe("CalendarDay", () => {
  it("accepts 2026-08-26", () => {
    expect(CalendarDay.safeParse("2026-08-26").success).toBe(true)
  })

  it.each(["2026-8-26", CREATED_AT, "26-08-2026", ""])("refuses %j", (value) => {
    expect(CalendarDay.safeParse(value).success).toBe(false)
  })
})

describe("the composite ids", () => {
  const potId = PotId.parse(POT_UUID)

  it("builds an AssessmentId as <potId>#<createdAt>", () => {
    const id = assessmentId(potId, CREATED_AT)

    expect(id).toBe(`${POT_UUID}#${CREATED_AT}`)
    expect(AssessmentId.safeParse(id).success).toBe(true)
  })

  it("builds a CareTaskId as <dueDate>#<uuid>", () => {
    const id = careTaskId("2026-09-01", POT_UUID)

    expect(id).toBe(`2026-09-01#${POT_UUID}`)
    expect(CareTaskId.safeParse(id).success).toBe(true)
  })

  it.each([AssessmentId, CareTaskId])("refuses an empty id", (schema) => {
    expect(schema.safeParse("").success).toBe(false)
  })

  // A "#" in a URL starts the fragment, so an id sent without encoding is cut in half.
  it.each([
    ["AssessmentId", assessmentId(potId, CREATED_AT)],
    ["CareTaskId", careTaskId("2026-09-01", POT_UUID)],
  ])("%s survives encodeURIComponent and back, in a path and a query", (_name, id) => {
    const url = new URL(
      `https://example.test/api/x/${encodeURIComponent(id)}?id=${encodeURIComponent(id)}`
    )

    expect(decodeURIComponent(url.pathname.split("/").at(-1) ?? "")).toBe(id)
    expect(url.searchParams.get("id")).toBe(id)
  })

  it("is cut at the # when it is not encoded", () => {
    const id = assessmentId(potId, CREATED_AT)
    const url = new URL(`https://example.test/api/x?id=${id}`)

    expect(url.searchParams.get("id")).toBe(POT_UUID)
  })
})

describe("what is not in this package", () => {
  // UserId and AccountType never cross the wire in run 1, so they live in apps/api (§2.2).
  it.each(["UserId", "AccountType", "ACCOUNT_TYPES"])("exports no %s", (name) => {
    expect(Object.keys(contracts)).not.toContain(name)
  })
})

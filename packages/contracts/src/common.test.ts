import { describe, expect, it } from "vitest"
import { LOCALES, Locale } from "./common.js"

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

import { describe, expect, it } from "vitest"
import {
  ACCEPTED_PHOTO_TYPES,
  MAX_LONG_SIDE_PX,
  MAX_PHOTO_BYTES,
  MIN_SHORT_SIDE_PX,
} from "./photo.js"

describe("the photo limits", () => {
  it("accepts JPEG, PNG and WebP", () => {
    expect(ACCEPTED_PHOTO_TYPES).toEqual(["image/jpeg", "image/png", "image/webp"])
  })

  it("never accepts GIF", () => {
    expect(ACCEPTED_PHOTO_TYPES).not.toContain("image/gif")
  })

  it("needs a short side of at least 200 px", () => {
    expect(MIN_SHORT_SIDE_PX).toBe(200)
  })

  it("resizes the long side to at most 1000 px", () => {
    expect(MAX_LONG_SIDE_PX).toBe(1000)
  })

  it("allows at most 2 MB, counted in binary", () => {
    expect(MAX_PHOTO_BYTES).toBe(2 * 1024 * 1024)
  })

  it("keeps the smallest photo smaller than the largest", () => {
    expect(MIN_SHORT_SIDE_PX).toBeLessThan(MAX_LONG_SIDE_PX)
  })
})

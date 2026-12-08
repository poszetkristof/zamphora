import { describe, expect, it } from "vitest"
import {
  CreatePotRequest,
  POT_NAME_MAX,
  POT_NAME_MIN,
  POT_ROOM_MAX,
  POT_ROOM_MIN,
  Pot,
  PotListResponse,
} from "./pots.js"

const POT = {
  id: "3f1c2a4e-8b7d-4c3a-9e1f-2a6b5c4d3e2f",
  name: "Fikusz",
  room: "Nappali",
  createdAt: "2026-08-26T18:04:11.000Z",
}

describe("CreatePotRequest", () => {
  it.each([
    ["name", POT_NAME_MIN],
    ["name", POT_NAME_MAX],
    ["room", POT_ROOM_MIN],
    ["room", POT_ROOM_MAX],
  ])("accepts a %s of %i characters", (field, length) => {
    const request = { name: "Fikusz", room: "Nappali", [field]: "x".repeat(length) }

    expect(CreatePotRequest.safeParse(request).success).toBe(true)
  })

  it.each([
    ["name", POT_NAME_MIN - 1],
    ["name", POT_NAME_MAX + 1],
    ["room", POT_ROOM_MIN - 1],
    ["room", POT_ROOM_MAX + 1],
  ])("refuses a %s of %i characters", (field, length) => {
    const request = { name: "Fikusz", room: "Nappali", [field]: "x".repeat(length) }

    expect(CreatePotRequest.safeParse(request).success).toBe(false)
  })

  it.each(["name", "room"])("refuses a request with no %s", (field) => {
    const request: Record<string, string> = { name: "Fikusz", room: "Nappali" }
    delete request[field]

    expect(CreatePotRequest.safeParse(request).success).toBe(false)
  })

  it("refuses a field nobody asked for, such as an owner id", () => {
    const request = { name: "Fikusz", room: "Nappali", userId: "someone-else" }

    expect(CreatePotRequest.safeParse(request).success).toBe(false)
  })

  it("keeps the name exactly as typed", () => {
    const request = { name: "  Kis Fikusz 🌱 ", room: "Nappali" }

    expect(CreatePotRequest.parse(request).name).toBe("  Kis Fikusz 🌱 ")
  })
})

describe("Pot and PotListResponse", () => {
  it("accepts a stored pot", () => {
    expect(Pot.safeParse(POT).success).toBe(true)
  })

  // An older browser must keep working when a newer API adds a field.
  it("drops a field it does not know, instead of failing", () => {
    const parsed = PotListResponse.parse({ pots: [{ ...POT, colour: "green" }], next: null })

    expect(parsed).toEqual({ pots: [POT] })
  })

  it("accepts two pots with the same name in different rooms", () => {
    const second = { ...POT, id: "9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d", room: "Konyha" }

    expect(PotListResponse.safeParse({ pots: [POT, second] }).success).toBe(true)
  })

  it.each([
    ["an id that is not a UUID", { ...POT, id: "pot-1" }],
    ["a date that is not an instant", { ...POT, createdAt: "2026-08-26" }],
  ])("refuses %s", (_name, pot) => {
    expect(Pot.safeParse(pot).success).toBe(false)
  })
})

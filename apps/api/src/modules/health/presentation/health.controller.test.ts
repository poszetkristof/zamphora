import type { Server } from "node:http"
import type { INestApplication } from "@nestjs/common"
import { Test } from "@nestjs/testing"
import request from "supertest"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { API_PREFIX, AppModule } from "@/app.module.js"

describe("GET /api/health", () => {
  let app: INestApplication<Server>

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleRef.createNestApplication()
    app.setGlobalPrefix(API_PREFIX)
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it("answers 200 with ok true", async () => {
    const response = await request(app.getHttpServer()).get("/api/health")

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ok: true })
  })

  it("answers 404 for the same path without the /api prefix", async () => {
    const response = await request(app.getHttpServer()).get("/health")

    expect(response.status).toBe(404)
  })

  it("answers 404 for a method the route does not have", async () => {
    const response = await request(app.getHttpServer()).post("/api/health")

    expect(response.status).toBe(404)
  })
})

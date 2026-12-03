import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
  Context,
  Handler,
} from "aws-lambda"
import { beforeAll, describe, expect, it } from "vitest"

type ApiHandler = Handler<APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2>

// The test runs the bundle that Lambda will run, so `pnpm build` must come first.
const BUNDLE_URL = new URL("../dist/lambda/api/index.mjs", import.meta.url).href

const lambdaContext = { callbackWaitsForEmptyEventLoop: true } as Context

function httpApiEvent(method: string, path: string): APIGatewayProxyEventV2 {
  return {
    version: "2.0",
    routeKey: "$default",
    rawPath: path,
    rawQueryString: "",
    headers: { host: "abc123.execute-api.eu-central-1.amazonaws.com" },
    isBase64Encoded: false,
    requestContext: {
      accountId: "123456789012",
      apiId: "abc123",
      domainName: "abc123.execute-api.eu-central-1.amazonaws.com",
      domainPrefix: "abc123",
      requestId: "test-request",
      routeKey: "$default",
      stage: "$default",
      time: "03/Dec/2026:10:00:00 +0000",
      timeEpoch: 1796292000000,
      http: { method, path, protocol: "HTTP/1.1", sourceIp: "203.0.113.10", userAgent: "vitest" },
    },
  }
}

describe("the bundled api handler", () => {
  let handler: ApiHandler

  beforeAll(async () => {
    const bundle = (await import(BUNDLE_URL)) as { handler: ApiHandler }
    handler = bundle.handler
  })

  it("answers GET /api/health with 200 and ok true", async () => {
    const result = await handler(httpApiEvent("GET", "/api/health"), lambdaContext, () => undefined)

    expect(result?.statusCode).toBe(200)
    expect(JSON.parse(result?.body ?? "null")).toEqual({ ok: true })
  })

  it.each([
    ["GET", "/health"],
    ["POST", "/api/health"],
    ["GET", "/api/no-such-route"],
  ])("answers %s %s with 404", async (method, path) => {
    const result = await handler(httpApiEvent(method, path), lambdaContext, () => undefined)

    expect(result?.statusCode).toBe(404)
  })
})
